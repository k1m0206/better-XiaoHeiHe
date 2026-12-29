// 评论回复表单与图片选择。
  function findCachedComment(linkId, commentId) {
    const state = commentCache.get(linkId);
    if (!state?.commentGroups?.length || !commentId) {
      return { state, group: null, comment: null };
    }

    for (const group of state.commentGroups) {
      if (String(getCommentId(group.root)) === String(commentId)) {
        return { state, group, comment: group.root };
      }

      const reply = (group.replies || []).find((item) => String(getCommentId(item)) === String(commentId));
      if (reply) {
        return { state, group, comment: reply };
      }
    }

    return { state, group: null, comment: null };
  }

  function getPreviewReplyTargetFromElement(element) {
    if (!element) {
      return null;
    }

    const commentId = element.dataset.commentId || "";
    if (!commentId) {
      return null;
    }

    return {
      commentId,
      rootCommentId: element.dataset.rootCommentId || commentId,
      username: element.dataset.commentUsername || ""
    };
  }

  function openPreviewReplyForm(preview, target) {
    const linkId = preview.dataset.linkId || "";
    if (!linkId || !target?.commentId) {
      return;
    }

    const state = commentCache.get(linkId);
    if (!state) {
      return;
    }

    const { comment } = target.commentId === POST_COMMENT_TARGET_ID
      ? { comment: null }
      : findCachedComment(linkId, target.commentId);
    state.activeReplyTarget = {
      commentId: String(target.commentId),
      rootCommentId: String(target.rootCommentId || target.commentId),
      username: target.username || getCommentUserName(comment)
    };
    commentCache.set(linkId, state);
    renderLinkedPreviews(linkId);

    window.requestAnimationFrame(() => {
      const form = preview.querySelector(".better-comment-preview__reply-form");
      form?.querySelector(".better-comment-preview__reply-input")?.focus();
      scheduleRowHeightSync(preview.closest(`.${ROW_CLASS}`));
    });
  }

  function closePreviewReplyForm(preview) {
    const linkId = preview.dataset.linkId || "";
    const state = commentCache.get(linkId);
    if (!state?.activeReplyTarget) {
      return;
    }

    delete state.activeReplyTarget;
    commentCache.set(linkId, state);
    renderLinkedPreviews(linkId);
  }

  function getPreviewReplyClickTarget(event, preview) {
    if (!(event.target instanceof Element)) {
      return null;
    }

    if (event.target.closest("a, button, input, textarea, select, label, .better-comment-preview__reply-form, .better-comment-preview__images")) {
      return null;
    }

    const targetElement = event.target.closest(".better-comment-preview__item[data-comment-id], .better-comment-preview__reply[data-comment-id]");
    if (!targetElement || !preview.contains(targetElement)) {
      return null;
    }

    return getPreviewReplyTargetFromElement(targetElement);
  }

  function getCreatedCommentFromResponse(data) {
    const candidates = [
      data?.result?.comment?.comment?.[0],
      data?.result?.comment?.[0],
      data?.result?.comment,
      data?.comment,
      data?.result
    ];

    return candidates.find((item) => item && typeof item === "object" && !Array.isArray(item)) || {};
  }

  function normalizeCreatedReplyComment(data, text, targetComment) {
    const created = { ...getCreatedCommentFromResponse(data) };
    if (!getCommentId(created)) {
      created.commentid = data?.commentid || data?.comment_id || Date.now();
    }
    if (!created.text) {
      created.text = text;
    }
    if (!created.create_at) {
      created.create_at = Math.floor(Date.now() / 1000);
    }
    if (!created.user || typeof created.user !== "object") {
      created.user = { username: "我" };
    }
    if ((!created.replyuser || typeof created.replyuser !== "object") && targetComment?.user) {
      created.replyuser = targetComment.user;
    }
    rememberCommentUserLevels(created);
    return created;
  }

  function prependCreatedPostComment(linkId, data, text) {
    const state = commentCache.get(linkId);
    if (!state) {
      return;
    }

    const createdComment = normalizeCreatedReplyComment(data, text, null);
    const createdCommentId = String(getCommentId(createdComment));
    const existingIds = new Set((state.commentGroups || []).map((group) => String(getCommentId(group.root))));
    if (!existingIds.has(createdCommentId)) {
      state.commentGroups = [{
        root: createdComment,
        replies: [],
        originalIndex: -1,
        replyCount: 0,
        repliesHasMore: false,
        repliesLoading: false,
        repliesFailed: false
      }].concat(state.commentGroups || []);
    }
    delete state.activeReplyTarget;
    state.commentCount = String((Number.parseInt(state.commentCount, 10) || 0) + 1);
    commentCache.set(linkId, state);
    renderLinkedPreviews(linkId);
  }

  function appendCreatedReplyComment(linkId, rootCommentId, replyCommentId, data, text) {
    const { state, group } = findCommentGroup(linkId, rootCommentId);
    if (!state || !group) {
      return;
    }

    const targetComment = findCachedComment(linkId, replyCommentId).comment || group.root;
    const createdComment = normalizeCreatedReplyComment(data, text, targetComment);
    const createdCommentId = String(getCommentId(createdComment));
    const existingIds = new Set((group.replies || []).map((reply) => String(getCommentId(reply))));
    if (!existingIds.has(createdCommentId)) {
      group.replies = (group.replies || []).concat(createdComment);
    }
    group.replyCount = Math.max(Number(group.replyCount) || 0, group.replies.length);
    delete state.activeReplyTarget;
    state.commentCount = String((Number.parseInt(state.commentCount, 10) || 0) + 1);
    commentCache.set(linkId, state);
    renderLinkedPreviews(linkId);
  }

  function setReplyFormSending(form, isSending) {
    form.dataset.submitting = isSending ? "true" : "false";
    const editor = form.querySelector(".better-comment-preview__reply-input");
    if (editor) {
      editor.setAttribute("contenteditable", isSending ? "false" : "true");
    }
    form.querySelectorAll("button").forEach((element) => {
      element.disabled = isSending;
    });
  }

  function setReplyFormStatus(form, message, isError = false) {
    const status = form.querySelector(".better-comment-preview__reply-status");
    if (!status) {
      return;
    }

    status.textContent = message;
    status.classList.toggle("is-error", isError);
  }

  function getReplyFormImages(form) {
    return Array.isArray(form._betterReplyImages) ? form._betterReplyImages : [];
  }

  function getClipboardImageFiles(clipboardData) {
    if (!clipboardData) {
      return [];
    }

    const itemFiles = Array.from(clipboardData.items || [])
      .filter((item) => item.kind === "file")
      .map((item) => item.getAsFile())
      .filter((file) => file?.type?.startsWith("image/"));
    if (itemFiles.length) {
      return itemFiles;
    }

    return Array.from(clipboardData.files || [])
      .filter((file) => file?.type?.startsWith("image/"));
  }

  function setReplyFormImages(form, images) {
    getReplyFormImages(form).forEach((image) => {
      if (!images.includes(image) && image.previewUrl) {
        URL.revokeObjectURL(image.previewUrl);
      }
    });
    form._betterReplyImages = images;
    renderReplyFormImages(form);
  }

  function renderReplyFormImages(form) {
    const container = form.querySelector(".better-comment-preview__reply-attachments");
    if (!container) {
      return;
    }

    const images = getReplyFormImages(form);
    container.hidden = !images.length;
    container.innerHTML = images.map((image, index) => `
      <span class="better-comment-preview__reply-attachment">
        <img class="better-comment-preview__reply-attachment-image" src="${escapeHtml(image.previewUrl)}" alt="待上传图片 ${escapeHtml(index + 1)}">
        <button class="better-comment-preview__reply-attachment-remove" type="button" data-image-index="${escapeHtml(index)}" aria-label="移除图片" title="移除图片">×</button>
      </span>
    `).join("");
    scheduleRowHeightSync(form.closest(`.${ROW_CLASS}`));
  }

  function getImageFileSize(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        const size = {
          width: image.naturalWidth || image.width || 0,
          height: image.naturalHeight || image.height || 0
        };
        URL.revokeObjectURL(url);
        resolve(size);
      };
      image.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({ width: 0, height: 0 });
      };
      image.src = url;
    });
  }

  function addReplyFormImageFiles(form, files) {
    const imageFiles = Array.from(files || []).filter((file) => file?.type?.startsWith("image/"));
    if (!imageFiles.length) {
      return;
    }

    const existingImages = getReplyFormImages(form);
    const availableCount = Math.max(0, COMMENT_REPLY_IMAGE_MAX_COUNT - existingImages.length);
    const nextFiles = imageFiles.slice(0, availableCount);
    if (!nextFiles.length) {
      setReplyFormStatus(form, `最多上传 ${COMMENT_REPLY_IMAGE_MAX_COUNT} 张图片`, true);
      return;
    }

    Promise.all(nextFiles.map(async (file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
      ...(await getImageFileSize(file))
    }))).then((items) => {
      setReplyFormImages(form, existingImages.concat(items));
      setReplyFormStatus(form, imageFiles.length > availableCount ? `最多上传 ${COMMENT_REPLY_IMAGE_MAX_COUNT} 张图片` : "");
    });
  }

  function removeReplyFormImage(form, index) {
    const images = getReplyFormImages(form);
    const nextImages = images.filter((_, imageIndex) => imageIndex !== index);
    setReplyFormImages(form, nextImages);
    setReplyFormStatus(form, "");
  }

  async function submitPreviewReplyForm(preview, form) {
    const linkId = preview.dataset.linkId || "";
    const replyCommentId = form.dataset.commentId || "";
    const rootCommentId = form.dataset.rootCommentId || replyCommentId;
    const isPostComment = replyCommentId === POST_COMMENT_TARGET_ID;
    const submitReplyCommentId = isPostComment ? "-1" : replyCommentId;
    const submitRootCommentId = isPostComment ? "-1" : rootCommentId;
    const editor = form.querySelector(".better-comment-preview__reply-input");
    const text = serializeReplyEditor(editor);
    const images = getReplyFormImages(form);
    if (!linkId || !submitReplyCommentId || !submitRootCommentId) {
      setReplyFormStatus(form, "缺少评论目标", true);
      return;
    }
    if (!text && !images.length) {
      setReplyFormStatus(form, "先写点内容或上传图片吧", true);
      editor?.focus();
      return;
    }
    if (text.length > COMMENT_REPLY_TEXT_MAX_LENGTH) {
      setReplyFormStatus(form, `最多 ${COMMENT_REPLY_TEXT_MAX_LENGTH} 字`, true);
      editor?.focus();
      return;
    }

    setReplyFormSending(form, true);
    setReplyFormStatus(form, images.length ? "图片上传中" : "发送中");

    runAfterIdentityCookiesRestored(async () => {
      const imageUrls = await uploadReplyFormImages(images);
      setReplyFormStatus(form, "发送中");
      return postCommentApiForm(await buildCommentCreateApiUrl(), {
        is_cy: "0",
        link_id: linkId,
        reply_id: submitReplyCommentId,
        root_id: submitRootCommentId,
        text,
        ...(imageUrls.length ? { imgs: imageUrls.join(",") } : {})
      });
    }).then((data) => {
      if (data?.status !== "ok") {
        throw new Error(data?.message || data?.msg || data?.error || "发送失败");
      }

      if (isPostComment) {
        prependCreatedPostComment(linkId, data, text);
      } else {
        appendCreatedReplyComment(linkId, rootCommentId, replyCommentId, data, text);
      }
    }).catch((error) => {
      setReplyFormSending(form, false);
      setReplyFormStatus(form, error?.message || "发送失败", true);
      editor?.focus();
    });
  }
