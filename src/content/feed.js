// 信息流、评论操作和图片上传。
  function setHideCyComments(isHidden) {
    hideCyComments = isHidden;
    writeHideCyCommentsState(isHidden);
    syncCyToggleControls();
    refreshAllCommentFilters();
  }

  function setCommentPreviewSort(sort) {
    commentPreviewSort = normalizeCommentPreviewSort(sort);
    writeCommentPreviewSortState(commentPreviewSort);
    syncCommentSortControls();
    refreshAllCommentFilters();
  }

  function updateCachedComment(commentId, updater) {
    let changedLinkId = "";
    commentCache.forEach((state, linkId) => {
      if (!state?.commentGroups?.length) {
        return;
      }

      const changed = state.commentGroups.some((group) => {
        const comments = [group.root, ...(group.replies || [])];
        const comment = comments.find((item) => String(getCommentId(item)) === String(commentId));
        if (!comment) {
          return false;
        }

        updater(comment);
        return true;
      });

      if (changed) {
        changedLinkId = linkId;
      }
    });

    if (changedLinkId) {
      renderLinkedPreviews(changedLinkId);
    }

    return Boolean(changedLinkId);
  }

  function updateSupportButton(button, count, supported) {
    const countElement = button.querySelector("span");
    if (countElement) {
      countElement.textContent = String(count);
    }
    button.classList.toggle("better-comment-preview__up--active", supported);
    button.disabled = false;
    delete button.dataset.loading;
  }

  function supportComment(commentId, button) {
    if (!commentId || button.dataset.loading === "1") {
      return;
    }

    button.dataset.loading = "1";
    button.disabled = true;

    runAfterIdentityCookiesRestored(() => fetch(buildCommentSupportApiUrl(), {
      method: "POST",
      credentials: "include",
      headers: {
        accept: "application/json",
        "content-type": "application/x-www-form-urlencoded;charset=utf-8"
      },
      body: new URLSearchParams({
        comment_id: commentId,
        support_type: "1"
      }).toString()
    })).then((response) => response.json()).then((data) => {
      if (data?.status !== "ok") {
        delete button.dataset.loading;
        button.disabled = false;
        return;
      }

      const changed = updateCachedComment(commentId, (comment) => {
        if (!isCommentSupported(comment)) {
          comment.up = getCommentUpCount(comment) + 1;
        }
        comment.is_support = 1;
        comment.better_supported = true;
      });

      if (!changed) {
        updateSupportButton(button, getCommentUpCount({ up: button.querySelector("span")?.textContent }) + 1, true);
      }
    }).catch(() => {
      delete button.dataset.loading;
      button.disabled = false;
    });
  }

  function getLinkAwardCountElement(linkAwardButton) {
    return linkAwardButton.querySelector(LINK_AWARD_COUNT_SELECTOR);
  }

  function getLinkAwardCount(linkAwardButton) {
    const count = Number(getLinkAwardCountElement(linkAwardButton)?.textContent?.trim() || 0);
    return Number.isFinite(count) ? count : 0;
  }

  function updateLinkAwardButtons(linkId, updater) {
    forEachFeedItem(linkId, (item) => {
      const linkAwardButton = item.querySelector(LINK_AWARD_BUTTON_SELECTOR);
      if (linkAwardButton) {
        updater(linkAwardButton);
      }
    });
  }

  function awardLink(linkId, linkAwardButton) {
    if (!linkId || linkAwardButton.dataset.loading === "1") {
      return;
    }

    const state = commentCache.get(linkId) || { commentGroups: [] };
    if (state.linkAwarded) {
      return;
    }

    linkAwardButton.dataset.loading = "1";
    linkAwardButton.classList.add("better-link-award--loading");
    state.linkAwarding = true;
    commentCache.set(linkId, state);

    runAfterIdentityCookiesRestored(() => fetch(buildLinkAwardApiUrl(), {
      method: "POST",
      credentials: "include",
      headers: {
        accept: "application/json",
        "content-type": "application/x-www-form-urlencoded;charset=utf-8"
      },
      body: new URLSearchParams({
        link_id: linkId,
        award_type: "1"
      }).toString()
    })).then((response) => response.json()).then((data) => {
      const nextState = commentCache.get(linkId) || state;
      nextState.linkAwarding = false;
      if (data?.status === "ok") {
        nextState.linkAwarded = true;
        updateLinkAwardButtons(linkId, (button) => {
          delete button.dataset.loading;
          button.classList.remove("better-link-award--loading");
          button.classList.add("better-link-award--active");
          const countElement = getLinkAwardCountElement(button);
          if (countElement) {
            countElement.textContent = String(getLinkAwardCount(button) + 1);
          }
        });
      } else {
        updateLinkAwardButtons(linkId, (button) => {
          delete button.dataset.loading;
          button.classList.remove("better-link-award--loading");
        });
      }
      commentCache.set(linkId, nextState);
    }).catch(() => {
      const nextState = commentCache.get(linkId) || state;
      nextState.linkAwarding = false;
      commentCache.set(linkId, nextState);
      updateLinkAwardButtons(linkId, (button) => {
        delete button.dataset.loading;
        button.classList.remove("better-link-award--loading");
      });
    });
  }

  function updateExpandButton(textElement) {
    const expandButton = textElement.nextElementSibling;
    if (textElement.scrollHeight > textElement.clientHeight) {
      expandButton.style.display = "block";
    }
  }

  function toggleCommentExpansion(textElement) {
    const isExpanded = textElement.dataset.expanded === "true";
    const expandButton = textElement.nextElementSibling;
    if (isExpanded) {
      // collapse
      textElement.dataset.expanded = "false";
      textElement.style.webkitLineClamp = "3";
      expandButton.textContent = "展开";
      expandButton.classList.remove("is-expanded");
    } else {
      // expand
      textElement.dataset.expanded = "true";
      textElement.style.webkitLineClamp = "none";
      expandButton.textContent = "收起";
      expandButton.classList.add("is-expanded");
    }
  }

  function encodeCosComponent(value) {
    return encodeURIComponent(String(value))
      .replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
  }

  function encodeCosPath(path) {
    return `/${String(path || "").replace(/^\/+/, "").split("/").map(encodeCosComponent).join("/")}`;
  }

  function bytesToHex(bytes) {
    return Array.from(bytes)
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  function sha1Hex(input) {
    return crypto.subtle.digest("SHA-1", new TextEncoder().encode(input))
      .then((buffer) => bytesToHex(new Uint8Array(buffer)));
  }

  function hmacSha1Hex(key, input) {
    return crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(key),
      { name: "HMAC", hash: "SHA-1" },
      false,
      ["sign"]
    ).then((cryptoKey) => crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(input)))
      .then((buffer) => bytesToHex(new Uint8Array(buffer)));
  }

  async function buildCosPutAuthorization({ key, host, credentials, startTime, expiredTime }) {
    const signTime = `${startTime};${expiredTime}`;
    const method = "put";
    const canonicalUri = encodeCosPath(key);
    const httpString = `${method}\n${canonicalUri}\n\nhost=${encodeCosComponent(host).toLowerCase()}\n`;
    const stringToSign = `sha1\n${signTime}\n${await sha1Hex(httpString)}\n`;
    const signKey = await hmacSha1Hex(credentials.tmpSecretKey, signTime);
    const signature = await hmacSha1Hex(signKey, stringToSign);

    return [
      "q-sign-algorithm=sha1",
      `q-ak=${credentials.tmpSecretId}`,
      `q-sign-time=${signTime}`,
      `q-key-time=${signTime}`,
      "q-header-list=host",
      "q-url-param-list=",
      `q-signature=${signature}`
    ].join("&");
  }

  function postCommentApiForm(url, body) {
    return fetch(url, {
      method: "POST",
      credentials: "include",
      headers: {
        accept: "application/json",
        "content-type": "application/x-www-form-urlencoded;charset=utf-8"
      },
      body: new URLSearchParams(body).toString()
    }).then((response) => response.json());
  }

  function requestCommentUploadInfo(images) {
    return postCommentApiForm(buildCommentUploadInfoApiUrl(), {
      file_infos: JSON.stringify(images.map((image) => ({
        name: image.file.name || "image.png",
        mimetype: image.file.type || "image/png",
        fsize: image.file.size || 0,
        width: image.width || 0,
        height: image.height || 0
      }))),
      scope: "bbs",
      need_cache: "0"
    });
  }

  function requestCommentUploadToken(bucket, keys, images) {
    return postCommentApiForm(buildCommentUploadTokenApiUrl(), {
      bucket,
      keys: JSON.stringify(keys),
      mimetypes: JSON.stringify(images.map((image) => image.file.type || "image/png")),
      is_multipart_upload: "0"
    });
  }

  function requestCommentUploadCallback(keys) {
    return postCommentApiForm(buildCommentUploadCallbackApiUrl(), {
      keys: JSON.stringify(keys)
    });
  }

  async function uploadCommentImageToCos(image, key, uploadInfo, tokenInfo) {
    const credentials = tokenInfo?.credentials;
    if (!credentials?.tmpSecretId || !credentials?.tmpSecretKey || !credentials?.sessionToken) {
      throw new Error("图片上传凭证无效");
    }

    const host = `${uploadInfo.bucket}.cos.${uploadInfo.region}.myqcloud.com`;
    const url = `https://${host}${encodeCosPath(key)}`;
    const authorization = await buildCosPutAuthorization({
      key,
      host,
      credentials,
      startTime: tokenInfo.startTime || Math.floor(Date.now() / 1000),
      expiredTime: tokenInfo.expiredTime || Math.floor(Date.now() / 1000) + 600
    });
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        authorization,
        "content-type": image.file.type || "application/octet-stream",
        "x-cos-security-token": credentials.sessionToken
      },
      body: image.file
    });
    if (!response.ok) {
      throw new Error("图片上传失败");
    }
  }

  async function uploadReplyFormImages(images) {
    if (!images.length) {
      return [];
    }

    const infoData = await requestCommentUploadInfo(images);
    const uploadInfo = infoData?.result;
    const keys = uploadInfo?.keys || [];
    if (infoData?.status !== "ok" || !uploadInfo?.bucket || !uploadInfo?.region || keys.length !== images.length) {
      throw new Error(infoData?.msg || "获取图片上传信息失败");
    }

    const tokenData = await requestCommentUploadToken(uploadInfo.bucket, keys, images);
    const tokenInfo = tokenData?.result;
    if (tokenData?.status !== "ok" || !tokenInfo?.credentials) {
      throw new Error(tokenData?.msg || "获取图片上传凭证失败");
    }

    await Promise.all(images.map((image, index) => uploadCommentImageToCos(image, keys[index], uploadInfo, tokenInfo)));

    const callbackData = await requestCommentUploadCallback(keys);
    const previewUrls = callbackData?.result?.preview_urls || callbackData?.result?.thumbs || [];
    if (callbackData?.status !== "ok" || previewUrls.length !== images.length) {
      throw new Error(callbackData?.msg || "图片上传回调失败");
    }
    return previewUrls;
  }

  function getLinkIdFromItem(item) {
    const href = item.getAttribute("href") || "";
    return getLinkIdFromUrl(href);
  }

  function getCommentCountFromItem(item) {
    return item.querySelector(".content-list__comment-cnt")?.textContent?.trim() || "0";
  }

  function getFeedItemContentText(item) {
    return [
      item.querySelector(".bbs-content__title")?.textContent,
      item.querySelector(".bbs-content__content")?.textContent
    ].filter(Boolean).join("\n");
  }

  function isVideoFeedItem(item) {
    return Boolean(item?.querySelector(
      ".bbs-content__video_wrapper, .bbs-content__video-cover, .bbs-content__video-play-btn, video, source[type^=\"video/\"]"
    ));
  }

  function getFeedItemTopicText(item) {
    return Array.from(item.querySelectorAll(".content-tag-text, .bbs-new-style-bottom__rich-stack .bbs-new-style-bottom__rich-node"))
      .map((tag) => tag.textContent?.trim())
      .filter(Boolean)
      .join("\n");
  }

  function getFeedItemAuthorText(item) {
    return item.querySelector(".header__user .list-content__username, .header__user .name, .list-content__username")?.textContent?.trim() || "";
  }

  function normalizeSummaryImageUrl(url) {
    try {
      const parsedUrl = new URL(url, window.location.href);
      return /^https?:$/.test(parsedUrl.protocol) ? parsedUrl.href : "";
    } catch {
      return "";
    }
  }

  function getFeedItemImageUrls(item) {
    const ignoredContainers = ".header__user, .list-content__avatar, .hb-cpt-avatar, .better-comment-preview__images";
    return Array.from(item.querySelectorAll("img"))
      .filter((image) => !image.closest(ignoredContainers))
      .map((image) => normalizeSummaryImageUrl(image.currentSrc || image.src || image.getAttribute("data-src") || ""))
      .filter(Boolean)
      .filter((url, index, urls) => urls.indexOf(url) === index);
  }

  function getLevelFromElement(container) {
    const levelElement = container?.querySelector?.(
      '.hb-level-tag[class*="hb-level-"], .level-tag__wrapper[class*="level-"], .list-content__level .hb-level-tag, .list-content__level .level-tag__wrapper, .hb-cpt__level-tag .level-tag__wrapper'
    );
    if (!levelElement) {
      return null;
    }

    const classLevel = Array.from(levelElement.classList || [])
      .map((className) => className.match(/(?:hb-)?level-(\d+)/)?.[1])
      .find(Boolean);
    return parseUserLevelValue(classLevel || levelElement.textContent);
  }

  function getFeedItemUserLevel(item) {
    return getLevelFromElement(item);
  }

  function createDefaultLevelTagElement() {
    const normalizedLevel = String(DEFAULT_USER_LEVEL);
    const tag = document.createElement("div");
    tag.className = `hb-level-tag hb-level-${normalizedLevel} list-content__level better-default-level-tag`;

    const inner = document.createElement("div");
    inner.className = "hb-level-tag__inner";

    const text = document.createElement("div");
    text.className = "hb-level-tag__inner__text";
    text.textContent = ` Lv.${normalizedLevel}`;
    inner.appendChild(text);
    tag.appendChild(inner);
    return tag;
  }

  function ensureDefaultUserLevelTag(userContainer) {
    if (!userContainer) {
      return;
    }

    const nativeLevelTag = userContainer.querySelector(".hb-cpt__level-tag:not(.better-default-level-tag), .hb-level-tag");
    if (nativeLevelTag) {
      userContainer.querySelectorAll(".better-default-level-tag").forEach((tag) => tag.remove());
      return;
    }

    if (userContainer.querySelector(".better-default-level-tag, .hb-cpt__level-tag, .hb-level-tag, .level-tag__wrapper")) {
      return;
    }

    const nameElement = userContainer.matches?.(".list-content__username, .name, .info-box__username, .children-item__comment-creator")
      ? userContainer
      : userContainer.querySelector(".list-content__username, .name, .info-box__username, .children-item__comment-creator");
    if (!nameElement) {
      return;
    }

    nameElement.insertAdjacentElement("afterend", createDefaultLevelTagElement());
  }

  function ensureFeedItemUserLevel(item) {
    ensureDefaultUserLevelTag(item?.querySelector?.(".header__user"));
  }

  function ensureLinkPageCommentUserLevels() {
    if (!isLinkPage()) {
      return;
    }

    document.querySelectorAll(".link-comment .better-default-level-tag").forEach((tag) => {
      tag.remove();
    });
  }

  function moveLinkPageEmptyStateIntoCommentPanel() {
    if (!isLinkPage()) {
      return;
    }

    const commentPanel = document.querySelector(".hb-bbs-link .link-comment");
    const emptyState = document.querySelector(".hb-bbs-link__container > .hb-cpt__empty");
    if (!commentPanel) {
      return;
    }

    if (emptyState) {
      commentPanel.appendChild(emptyState);
    }

    document.querySelectorAll(".hb-bbs-link .scroll-list__no-more-desc").forEach((noMoreDesc) => {
      noMoreDesc.remove();
    });
  }

  function getTopicTextFromContextTarget(target) {
    const tag = target?.closest?.(
      ".content-list__tag-item, .hb-cpt__content-tag, .content-tag-text, .hb-view-catalog__button, .bbs-new-style-bottom__rich-stack, .bbs-new-style-bottom__rich-node"
    );
    if (!tag) {
      return "";
    }

    const textNode = tag.querySelector?.(".content-tag-text, .bbs-new-style-bottom__rich-node") || tag;
    return normalizeBlockedKeyword(textNode.textContent);
  }

  function getFeedTopicTextFromClickTarget(target) {
    const item = target?.closest?.(FEED_ITEM_SELECTOR);
    if (!item) {
      return "";
    }

    const richStack = target.closest(".bbs-new-style-bottom__rich-stack");
    if (richStack && item.contains(richStack)) {
      const backgroundColor = (richStack.style.backgroundColor || window.getComputedStyle(richStack).backgroundColor)
        .replace(/\s+/g, "")
        .toLowerCase();
      if (backgroundColor !== "rgba(0,75,150,0.1)") {
        return "";
      }

      return normalizeBlockedKeyword(richStack.querySelector(".bbs-new-style-bottom__rich-node")?.textContent);
    }

    const topicTag = target.closest(".content-list__tag-item, .hb-cpt__content-tag, .content-tag-text");
    if (!topicTag || !item.contains(topicTag)) {
      return "";
    }

    const textNode = topicTag.querySelector?.(".content-tag-text") || topicTag;
    return normalizeBlockedKeyword(textNode.textContent);
  }

  function getFeedItemBlockedTargetKey(item, scope) {
    return `${normalizeBlockedKeywordScope(scope)}:${getLinkIdFromItem(item) || item.getAttribute("href") || getFeedItemContentText(item)}`;
  }

  function shouldHideFeedItem(item) {
    const feedText = [
      getFeedItemContentText(item),
      getFeedItemTopicText(item)
    ].filter(Boolean).join("\n");

    return (videoPostsBlocked && isVideoFeedItem(item))
      || isBlockedTextByKeyword(
        feedText,
        BLOCKED_KEYWORD_SCOPES.FEED,
        getFeedItemBlockedTargetKey(item, BLOCKED_KEYWORD_SCOPES.FEED)
      )
      || shouldHideByLevel(getFeedItemUserLevel(item), BLOCKED_KEYWORD_SCOPES.FEED);
  }

  function getTopicEntryText(entry) {
    return normalizeBlockedKeyword(entry?.textContent);
  }

  function shouldHideTopicEntry(entry) {
    const topicText = getTopicEntryText(entry);
    if (!topicText) {
      return false;
    }

    return isBlockedTextByKeyword(
      topicText,
      BLOCKED_KEYWORD_SCOPES.FEED,
      `topic-entry:${topicText}`
    );
  }

  function applyFeedItemKeywordFilter(row, item) {
    if (!row || !item) {
      return;
    }

    if (row.dataset.removedFavoriteId && (!isUserFavourPage() || row.dataset.removedFavoriteId !== getLinkIdFromItem(item))) {
      delete row.dataset.removedFavoriteId;
    }
    const shouldHide = Boolean(row.dataset.removedFavoriteId) || shouldHideFeedItem(item);
    row.hidden = shouldHide;
    row.style.display = shouldHide ? "none" : "";
  }

  function refreshTopicEntryFilters() {
    document.querySelectorAll(".hb-view-catalog__button").forEach((entry) => {
      const shouldHide = shouldHideTopicEntry(entry);
      entry.hidden = shouldHide;
      entry.style.display = shouldHide ? "none" : "";
    });
  }

  function ensureFeedItemPublishTime(item) {
    const legacyBottomRight = item.querySelector(".content-list__bottom--right");
    const bottomMainRow = item.querySelector(".bbs-new-style-bottom__main-row");
    const actions = bottomMainRow?.querySelector(".bbs-new-style-bottom__actions");
    const mount = legacyBottomRight || bottomMainRow;
    if (!mount) {
      return null;
    }

    let timeElement = mount.querySelector(".better-link-publish-time");
    if (!timeElement) {
      timeElement = document.createElement("span");
      timeElement.className = "better-link-publish-time";
      if (actions && actions.parentElement === mount) {
        mount.insertBefore(timeElement, actions);
      } else {
        mount.insertBefore(timeElement, mount.firstChild);
      }
    }

    return timeElement;
  }

  function setFeedItemPublishTime(item, timestamp) {
    const timeElement = ensureFeedItemPublishTime(item);
    if (!timeElement) {
      return;
    }

    timeElement.textContent = timestamp ? formatCommentTime(timestamp) : "";
    timeElement.hidden = !timestamp;
  }

  function updateFeedItemPublishTime(linkId, timestamp) {
    if (timestamp) forEachFeedItem(linkId, (item) => setFeedItemPublishTime(item, timestamp));
  }

  function ensureAiSummaryButton(item) {
    const header = item.querySelector(".bbs-list-content__header");
    const operationButton = header?.querySelector(".list-cotent__operation-btn, .list-content__operation-btn");
    if (!header || !operationButton) {
      return;
    }

    header.classList.toggle("better-ai-summary-header", isAiFeatureEnabled());
    let button = header.querySelector(".better-ai-summary-button");
    if (!isAiFeatureEnabled()) {
      button?.remove();
      return;
    }

    if (!button) {
      button = document.createElement("button");
      button.className = "better-ai-summary-button";
      button.type = "button";
      button.title = "AI 总结";
      button.setAttribute("aria-label", "AI 总结");
      button.textContent = "AI";
      (header.querySelector(".better-feed-unfavourite-button") || operationButton).insertAdjacentElement("beforebegin", button);
    }
    const linkId = getLinkIdFromItem(item);
    setAiButtonComplete(button, Boolean(linkId && aiSummaryCache.has(linkId)));
  }

  function ensureFeedUnfavouriteButton(item, linkId) {
    let button = item.querySelector(".better-feed-unfavourite-button");
    if (!isUserFavourPage()) {
      button?.remove();
      return;
    }
    const header = item.querySelector(".bbs-list-content__header");
    const operationButton = header?.querySelector(".list-cotent__operation-btn, .list-content__operation-btn");
    if (!operationButton) {
      button?.remove();
      return;
    }

    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "better-favorite-remove better-feed-unfavourite-button";
      button.setAttribute("aria-label", "取消收藏");
      button.innerHTML = renderFavoriteRemoveIcon();
      operationButton.insertAdjacentElement("beforebegin", button);
    }
    button.dataset.favoriteRemove = linkId;
    setFavoriteRemoveBusy(button, pendingFavoriteRemovals.has(linkId));
  }

  function syncAiSummaryButtons() {
    document.querySelectorAll(FEED_ITEM_SELECTOR).forEach(ensureAiSummaryButton);
    ensureLinkPageAiSummaryButton();
  }
