// 评论预览加载、交互与分页。
  function requestCommentApiJson(buildUrl, includeIdentity) {
    return fetch(buildUrl({ includeHeyboxId: includeIdentity }), {
      credentials: "include",
      signal: AbortSignal.timeout(15000),
      headers: {
        accept: "*/*"
      }
    }).then((response) => response.json());
  }

  async function fetchCommentApiJson(buildUrl) {
    try {
      const data = await runWithSanitizedCommentCookie(() => requestCommentApiJson(buildUrl, false));
      if (data?.status === "ok") return data;
    } catch {
      // 临时规则不可用或匿名请求失败时，回退到登录态请求。
    }
    return requestCommentApiJson(buildUrl, true);
  }

  function fetchCommentApiJsonWithIdentity(buildUrl) {
    return requestCommentApiJson(buildUrl, true);
  }

  function retryFirstCommentPageWithIdentity(linkId) {
    return delay(COMMENT_IDENTITY_RETRY_DELAY)
      .then(() => fetchCommentPageData(linkId, 1, { identityOnly: true }));
  }

  async function fetchCommentPage(linkId, page) {
    let data = await fetchCommentPageData(linkId, page).catch(() => null);
    if (page === 1 && data?.status !== "ok") {
      data = await retryFirstCommentPageWithIdentity(linkId).catch(() => null);
    }
    if (data?.status === "ok") {
      const state = cacheCommentPageFromApiData(linkId, page, data);
      updateFeedItemPublishTime(linkId, state.linkCreateAt);
    } else {
      const state = commentCache.get(linkId) || { commentGroups: [] };
      state.failed = page === 1;
      state.loadingMore = false;
      state.loadMoreFailed = page > 1;
      state.hasMore = false;
      commentCache.set(linkId, state);
    }
    renderLinkedPreviews(linkId);
  }

  function getLastReplyValue(group) {
    const lastReply = group.replies?.at(-1);
    return getCommentId(lastReply) || getCommentId(group.root);
  }

  function findCommentGroup(linkId, rootCommentId) {
    const state = commentCache.get(linkId);
    const group = state?.commentGroups?.find((item) => {
      return String(getCommentId(item.root)) === String(rootCommentId);
    });

    return { state, group };
  }

  function mergeReplyComments(group, replies) {
    const existingIds = new Set((group.replies || []).map((reply) => String(getCommentId(reply))));
    const nextReplies = replies.filter((reply) => {
      const replyId = String(getCommentId(reply));
      if (!replyId || existingIds.has(replyId)) {
        return false;
      }
      existingIds.add(replyId);
      return true;
    });

    group.replies = (group.replies || []).concat(nextReplies);
    group.replyCount = Math.max(Number(group.replyCount) || 0, group.replies.length);
    group.repliesHasMore = nextReplies.length > 0
      && (nextReplies.length >= SUB_COMMENT_PAGE_LIMIT || group.replies.length < group.replyCount);
  }

  function loadMoreReplyComments(preview, rootCommentId) {
    const linkId = preview.dataset.linkId;
    const { state, group } = findCommentGroup(linkId, rootCommentId);
    if (!linkId || !state || !group || group.repliesLoading) {
      return;
    }

    group.repliesLoading = true;
    group.repliesFailed = false;
    commentCache.set(linkId, state);
    renderLinkedPreviews(linkId);

    Promise.all([
      loadEmojis(),
      fetchCommentApiJson((options) => buildSubCommentApiUrl(rootCommentId, getLastReplyValue(group), options))
    ]).then(([, data]) => {
      const { state: nextState, group: nextGroup } = findCommentGroup(linkId, rootCommentId);
      if (!nextState || !nextGroup) {
        return;
      }

      nextGroup.repliesLoading = false;
      if (data?.status !== "ok") {
        nextGroup.repliesFailed = true;
        commentCache.set(linkId, nextState);
        renderLinkedPreviews(linkId);
        return;
      }

      mergeReplyComments(nextGroup, normalizeSubComments(data, rootCommentId));
      nextGroup.repliesFailed = false;
      commentCache.set(linkId, nextState);
      renderLinkedPreviews(linkId);
    }).catch(() => {
      const { state: nextState, group: nextGroup } = findCommentGroup(linkId, rootCommentId);
      if (!nextState || !nextGroup) {
        return;
      }

      nextGroup.repliesLoading = false;
      nextGroup.repliesFailed = true;
      commentCache.set(linkId, nextState);
      renderLinkedPreviews(linkId);
    });
  }

  function renderLinkedPreviews(linkId) {
    const state = commentCache.get(linkId);
    forEachFeedItem(linkId, (item) => {
      const preview = item.closest(`.${ROW_CLASS}`)?.querySelector(`.${PREVIEW_CLASS}`);
      if (preview?.dataset.linkId === linkId) refreshPreview(preview, state);
    });
  }

  function refreshPreview(node, state) {
    const scrollTop = node.querySelector(".better-comment-preview__list")?.scrollTop || 0;
    renderPreview(node, state);
    const list = node.querySelector(".better-comment-preview__list");
    if (list) list.scrollTop = scrollTop;
  }

  function renderAllPreviews() {
    document.querySelectorAll(`.${PREVIEW_CLASS}`).forEach((node) => {
      const linkId = node.dataset.linkId || "";
      const state = commentCache.get(linkId);
      if (!state) {
        return;
      }

      refreshPreview(node, state);
    });
  }

  function bindPreviewActions(preview) {
    if (preview.dataset.actionsBound === "1") {
      return;
    }

    preview.dataset.actionsBound = "1";
    ["keyup", "mouseup", "input", "focusin"].forEach((eventName) => {
      preview.addEventListener(eventName, (event) => {
        const editor = event.target instanceof Element
          ? event.target.closest(".better-comment-preview__reply-input")
          : null;
        const form = editor?.closest(".better-comment-preview__reply-form");
        if (editor && form && preview.contains(editor)) {
          saveReplyEditorSelection(form);
        }
      });
    });

    preview.addEventListener("paste", (event) => {
      const editor = event.target instanceof Element
        ? event.target.closest(".better-comment-preview__reply-input")
        : null;
      const form = editor?.closest(".better-comment-preview__reply-form");
      if (!editor || !form || !preview.contains(editor)) {
        return;
      }

      const imageFiles = getClipboardImageFiles(event.clipboardData);
      if (!imageFiles.length) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      addReplyFormImageFiles(form, imageFiles);
    });

    preview.addEventListener("submit", (event) => {
      const form = event.target instanceof Element
        ? event.target.closest(".better-comment-preview__reply-form")
        : null;
      if (!form || !preview.contains(form)) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      submitPreviewReplyForm(preview, form);
    });

    preview.addEventListener("change", (event) => {
      const input = event.target instanceof Element
        ? event.target.closest(".better-comment-preview__reply-file-input")
        : null;
      const form = input?.closest(".better-comment-preview__reply-form");
      if (!input || !form || !preview.contains(input)) {
        return;
      }

      addReplyFormImageFiles(form, input.files);
      input.value = "";
    });

    preview.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const cancelButton = event.target.closest(".better-comment-preview__reply-cancel");
      if (cancelButton && preview.contains(cancelButton)) {
        event.preventDefault();
        event.stopPropagation();
        closePreviewReplyForm(preview);
        return;
      }

      const emojiToggle = event.target.closest(".better-comment-preview__emoji-toggle");
      if (emojiToggle && preview.contains(emojiToggle)) {
        const form = emojiToggle.closest(".better-comment-preview__reply-form");
        if (form) {
          event.preventDefault();
          event.stopPropagation();
          toggleReplyEmojiPanel(form);
          return;
        }
      }

      const emojiOption = event.target.closest(".better-comment-preview__emoji-option");
      if (emojiOption && (preview.contains(emojiOption) || activeReplyEmojiForm)) {
        const form = emojiOption.closest(".better-comment-preview__reply-form") || getOpenReplyEmojiForm();
        if (form) {
          event.preventDefault();
          event.stopPropagation();
          insertEmojiIntoReplyForm(form, emojiOption.dataset.emojiText || "");
          return;
        }
      }

      const imageUploadButton = event.target.closest(".better-comment-preview__image-upload");
      if (imageUploadButton && preview.contains(imageUploadButton)) {
        const form = imageUploadButton.closest(".better-comment-preview__reply-form");
        const input = form?.querySelector(".better-comment-preview__reply-file-input");
        if (input) {
          event.preventDefault();
          event.stopPropagation();
          input.click();
          return;
        }
      }

      const imageRemoveButton = event.target.closest(".better-comment-preview__reply-attachment-remove");
      if (imageRemoveButton && preview.contains(imageRemoveButton)) {
        const form = imageRemoveButton.closest(".better-comment-preview__reply-form");
        if (form) {
          event.preventDefault();
          event.stopPropagation();
          removeReplyFormImage(form, Number.parseInt(imageRemoveButton.dataset.imageIndex, 10));
          return;
        }
      }

      const imageLink = event.target.closest(".better-comment-preview__image-link");
      if (imageLink && preview.contains(imageLink)) {
        event.preventDefault();
        event.stopPropagation();
        openCommentImageViewer(imageLink);
        return;
      }

      const cyToggle = event.target.closest(".better-comment-preview__cy-toggle");
      if (cyToggle && preview.contains(cyToggle)) {
        event.preventDefault();
        event.stopPropagation();
        setHideCyComments(!hideCyComments);
        return;
      }

      const sortButton = event.target.closest(".better-comment-preview__sort-option");
      if (sortButton && preview.contains(sortButton)) {
        event.preventDefault();
        event.stopPropagation();
        setCommentPreviewSort(sortButton.dataset.sort);
        return;
      }

      const reloadButton = event.target.closest(".better-comment-preview__reload");
      if (reloadButton && preview.contains(reloadButton)) {
        event.preventDefault();
        event.stopPropagation();
        reloadPreviewComments(preview);
        return;
      }

      const replyMoreButton = event.target.closest(".better-comment-preview__reply-more");
      if (replyMoreButton && preview.contains(replyMoreButton)) {
        event.preventDefault();
        event.stopPropagation();
        loadMoreReplyComments(preview, replyMoreButton.dataset.rootCommentId);
        return;
      }

      const expandButton = event.target.closest(".better-comment-preview__expand-button");
      if (expandButton && preview.contains(expandButton)) {
        event.preventDefault();
        event.stopPropagation();
        toggleCommentExpansion(expandButton.previousElementSibling);
        return;
      }

      const commentLink = event.target.closest(".better-comment-preview__text a, .better-comment-preview__reply-text a");
      if (commentLink && preview.contains(commentLink)) {
        const webHref = getHeyboxWebHref(commentLink.getAttribute("href") || "");
        if (webHref) {
          event.preventDefault();
          event.stopPropagation();
          window.location.href = webHref;
          return;
        }
      }

      const supportButton = event.target.closest(".better-comment-preview__up");
      if (supportButton && preview.contains(supportButton)) {
        event.preventDefault();
        event.stopPropagation();
        supportComment(supportButton.dataset.commentId, supportButton);
        return;
      }

      const postCommentButton = event.target.closest(".better-comment-preview__post-comment");
      if (postCommentButton && preview.contains(postCommentButton)) {
        event.preventDefault();
        event.stopPropagation();
        openPreviewReplyForm(preview, {
          commentId: POST_COMMENT_TARGET_ID,
          rootCommentId: POST_COMMENT_TARGET_ID,
          username: "帖子正文"
        });
        return;
      }

      const replyButton = event.target.closest(".better-comment-preview__reply-action");
      if (replyButton && preview.contains(replyButton)) {
        event.preventDefault();
        event.stopPropagation();
        openPreviewReplyForm(preview, getPreviewReplyTargetFromElement(replyButton));
        return;
      }

      const replyTarget = getPreviewReplyClickTarget(event, preview);
      if (replyTarget) {
        event.preventDefault();
        event.stopPropagation();
        openPreviewReplyForm(preview, replyTarget);
      }
    });

  }

  function loadMorePreviewComments(preview) {
    const linkId = preview.dataset.linkId;
    const state = commentCache.get(linkId);
    if (!linkId || !state || state.loadingMore || !state.hasMore) {
      return;
    }

    state.loadingMore = true;
    commentCache.set(linkId, state);
    renderLinkedPreviews(linkId);
    fetchCommentPage(linkId, (state.page || 1) + 1);
  }

  function reloadPreviewComments(preview) {
    const linkId = preview.dataset.linkId;
    if (!linkId) {
      return;
    }

    const previousState = commentCache.get(linkId);
    const pending = {
      commentGroups: [],
      page: 0,
      hasMore: true,
      loadingMore: true,
      linkDetail: previousState?.linkDetail
    };
    commentCache.set(linkId, pending);
    renderLinkedPreviews(linkId);
    fetchCommentPage(linkId, 1);
  }

  function bindPreviewListScroll(preview) {
    const list = preview.querySelector(".better-comment-preview__list");
    if (!list) {
      return;
    }

    const loadMoreIfNearBottom = () => {
      const distanceToBottom = list.scrollHeight - list.scrollTop - list.clientHeight;
      if (distanceToBottom <= 80) {
        loadMorePreviewComments(preview);
      }
    };

    list.addEventListener("scroll", loadMoreIfNearBottom);
    window.requestAnimationFrame(loadMoreIfNearBottom);
  }

  function loadPreviewComments(preview) {
    const linkId = preview.dataset.linkId;
    if (!linkId) {
      return;
    }

    const state = commentCache.get(linkId);
    const hasCommentLoadState = Boolean(
      state
      && (Number(state.page) > 0 || state.loadingMore || state.failed)
    );
    if (hasCommentLoadState) {
      renderPreview(preview, state);
      return;
    }

    reloadPreviewComments(preview);
  }

  function observePreview(preview) {
    if (!previewObserver) {
      previewObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            loadPreviewComments(entry.target);
            previewObserver.unobserve(entry.target);
          }
        });
      }, {
        rootMargin: "300px"
      });
    }

    previewObserver.observe(preview);
  }
