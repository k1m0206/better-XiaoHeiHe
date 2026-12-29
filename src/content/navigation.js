// 路由监听、页面观察、全局事件绑定和启动流程。
// 本文件由原入口文件等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function removeLinkPageRelatedContent() {
    document.querySelectorAll(`#page-bbs-link .${RELATED_CONTENT_MOUNT_CLASS}`).forEach((mountPoint) => {
      mountPoint.remove();
    });
  }

  let observeCommentText;
  let routeRefreshTimer;

  function handlePage() {
    observeCommentText?.();
    const linkPage = isLinkPage();
    const currentLinkPagePath = linkPage
      ? `${window.location.pathname}${window.location.search}${window.location.hash}`
      : "";
    const isNewLinkPage = Boolean(currentLinkPagePath)
      && currentLinkPagePath !== lastHandledLinkPagePath;

    if (!isEnhancedPage()) {
      document.documentElement.classList.remove(HOME_LAYOUT_CLASS);
      document.documentElement.classList.remove(LINK_DETAIL_LAYOUT_CLASS);
      restoreLeftMenu();
      removeHotSearchSidebar();
      removeFavoriteEntry();
      removeSettingsEntry();
      removeHeaderMoreMenu();
      removeLinkPageToolbar();
      restoreNativeLinkPageActions();
      closeTopicBlockMenu();
      restoreLinkPageRelatedContent();
      resetBrowseHistoryRecordState();
      lastHandledLinkPagePath = "";
      return;
    }

    const wasLinkPage = document.documentElement.classList.contains(LINK_DETAIL_LAYOUT_CLASS);

    injectLayoutStyle();
    ensureHeaderMoreMenu();
    ensureFavoriteEntry();
    ensureBrowseHistoryEntry();
    ensureSettingsEntry();
    // 文章工具条挂在全局搜索框左侧；非文章页会自动移除。
    ensureLinkPageToolbar();

    document.documentElement.classList.add(HOME_LAYOUT_CLASS);
    document.documentElement.classList.toggle(LINK_DETAIL_LAYOUT_CLASS, linkPage);
    applyFeedLayoutSettings();
    moveLeftMenuToTop();
    moveSearchHotListToLeftSidebar();
    removeRightContent();
    if (linkPage) {
      if (isNewLinkPage) {
        removeLinkPageRelatedContent();
      }
      addFilterToBbsLink({ moveRelatedContent: !isNewLinkPage });
      lastHandledLinkPagePath = currentLinkPagePath;
    } else {
      restoreLinkPageRelatedContent();
      restoreNativeLinkPageActions();
      removeLinkPageToolbar();
      lastHandledLinkPagePath = "";
      resetBrowseHistoryRecordState();
      enhanceFeed();
      if (wasLinkPage && savedScrollY !== null) {
        const targetY = savedScrollY;
        savedScrollY = null;
        window.requestAnimationFrame(() => {
          window.scrollTo(0, targetY);
        });
      }
    }

  }

  function scheduleHandlePage() {
    if (scheduled) {
      return;
    }

    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      pendingFeedItems.clear();
      handlePage();
    });
  }

  function scheduleHandlePageAfterRoute() {
    scheduleHandlePage();
    window.clearTimeout(routeRefreshTimer);
    routeRefreshTimer = window.setTimeout(scheduleHandlePage, 120);
  }

  function scheduleLinkPageFilterRefresh() {
    if (!isLinkPage()) {
      return;
    }

    if (linkPageFilterRefreshTimer) {
      window.clearTimeout(linkPageFilterRefreshTimer);
    }
    if (!linkFilterFrame) {
      linkFilterFrame = window.requestAnimationFrame(() => {
        linkFilterFrame = 0;
        if (!isLinkPage()) return;
        moveLinkPageRelatedContent();
        updateLinkPageFilterControls();
      });
    }
    linkPageFilterRefreshTimer = window.setTimeout(() => {
      linkPageFilterRefreshTimer = null;
      if (!isLinkPage()) return;
      moveLinkPageRelatedContent();
      ensureLinkPageFilterControls();
      updateLinkPageFilterControls();
    }, 160);
  }

  function mutationNodeMatches(node, selector) {
    return node?.nodeType === Node.ELEMENT_NODE
      && (node.matches(selector) || Boolean(node.querySelector(selector)));
  }

  function mutationTargetMatches(mutation, selector) {
    const target = mutation.target?.nodeType === Node.ELEMENT_NODE
      ? mutation.target
      : mutation.target?.parentElement;
    return target?.matches(selector);
  }

  function shouldRefreshLinkPageForMutations(mutations) {
    const commentStructureSelector = [
      '.link-comment',
      '.link-comment__list',
      '.link-comment__comment-item',
      '.comment-children-item',
      '.comment-item__content',
      '.children-item__comment-content'
    ].join(', ');
    const setupStructureSelector = [
      '.link-comment .hb-cpt__pagination-inner',
      '.hb-bbs-link__header',
      '.scroll-list__no-more-desc',
      '.cpt-right-side .dynamic-content',
      '.cpt-right-side .bbs-link__related-recommend',
      `.${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content`,
      `.${RELATED_CONTENT_MOUNT_CLASS}`,
      `.${RELATED_TOPIC_ROW_CLASS}`
    ].join(', ');

    return mutations.some((mutation) => {
      if (
        mutationTargetMatches(mutation, commentStructureSelector)
        || mutationTargetMatches(mutation, setupStructureSelector)
      ) {
        return true;
      }

      const changedNodes = [...mutation.addedNodes, ...mutation.removedNodes];
      return changedNodes.some((node) => (
        mutationNodeMatches(node, commentStructureSelector)
        || mutationNodeMatches(node, setupStructureSelector)
      ));
    });
  }

  const pendingFeedItems = new Set();
  let feedFrame = 0;
  let linkFilterFrame = 0;
  const pageMountSelector = [
    ".hb-view-header .message-center__btn", ".nav-actions .publish-btn", ".nav .nav-links",
    ".link-comment", ".hb-bbs-home", ".bbs-home__content-list", ".hb-website__container", ".hb-view-catalog__button"
  ].join(", ");

  function collectFeedChanges(mutations) {
    for (const mutation of mutations) {
      const target = mutation.target;
      if (mutation.type === "attributes") {
        if (indexedFeedIds.has(target) || target.matches(FEED_ITEM_SELECTOR)) pendingFeedItems.add(target);
        continue;
      }
      // 视频、等级和图片可能比外层链接晚挂载。
      const owner = target.closest?.(FEED_ITEM_SELECTOR);
      if (owner) {
        if (!target.closest(".better-ai-summary-button, .better-feed-unfavourite-button, .better-link-publish-time, .better-feed-fallback-images")) {
          pendingFeedItems.add(owner);
        }
        continue;
      }
      if (target.closest?.(`.${PREVIEW_CLASS}`)) continue;
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches(FEED_ITEM_SELECTOR)) {
          if (!indexedFeedIds.has(node) || !node.closest(`.${ROW_CLASS}`)) pendingFeedItems.add(node);
          continue;
        }
        if (node.matches(`.${PREVIEW_CLASS}`)) continue;
        if (mutationNodeMatches(node, pageMountSelector)) scheduleHandlePage();
        node.querySelectorAll(FEED_ITEM_SELECTOR).forEach((item) => {
          if (!indexedFeedIds.has(item) || !item.closest(`.${ROW_CLASS}`)) pendingFeedItems.add(item);
        });
      }
    }

    if (feedFrame || !pendingFeedItems.size) return;
    feedFrame = window.requestAnimationFrame(() => {
      feedFrame = 0;
      const items = [...pendingFeedItems];
      pendingFeedItems.clear();
      if (!isEnhancedPage() || isLinkPage()) return;
      for (const item of items) if (item.isConnected) enhanceFeedItem(item);
    });
  }

  function observePage() {
    const observer = new MutationObserver((mutations) => {
      // Vue 移动现有节点时它仍在文档内，不能解除其索引。
      const previousSize = feedItemsById.size;
      for (const mutation of mutations) {
        if (mutation.target.closest?.(`.${PREVIEW_CLASS}`)) continue;
        for (const node of mutation.removedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE || node.isConnected) continue;
          if (indexedFeedIds.has(node)) detachFeedItem(node);
          if (feedItemsById.size && node.childElementCount) {
            node.querySelectorAll(FEED_ITEM_SELECTOR).forEach(detachFeedItem);
          }
        }
      }
      if (previousSize !== feedItemsById.size) {
        commentCache.trim();
        aiSummaryCache.trim();
      }
      if (!isEnhancedPage()) return;
      if (isLinkPage()) {
        if (mutations.some((m) => Array.from(m.addedNodes).some((node) => mutationNodeMatches(node, pageMountSelector)))) {
          scheduleHandlePage();
        }
        if (shouldRefreshLinkPageForMutations(mutations)) scheduleLinkPageFilterRefresh();
      } else {
        collectFeedChanges(mutations);
      }
    });
    observer.observe(document.documentElement, {
      childList: true, subtree: true, attributeFilter: ["href"]
    });
    // 只有详情评论需要监听纯文本变化。
    const textObserver = new MutationObserver(scheduleLinkPageFilterRefresh);
    return () => {
      textObserver.disconnect();
      const comments = isLinkPage() && document.querySelector(".link-comment");
      if (comments) textObserver.observe(comments, { characterData: true, subtree: true });
    };
  }

  function installRouteHooks() {
    window.addEventListener("popstate", () => {
      scheduleHandlePageAfterRoute();
    });

    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function (...args) {
      savedScrollY = window.scrollY;
      const result = originalPushState.apply(this, args);
      scheduleHandlePageAfterRoute();
      return result;
    };

    history.replaceState = function (...args) {
      const result = originalReplaceState.apply(this, args);
      scheduleHandlePageAfterRoute();
      return result;
    };
  }

  function installHomeFeedFocusRefreshGuard() {
    if (homeFeedFocusRefreshGuardBound) {
      return;
    }

    homeFeedFocusRefreshGuardBound = true;
    window.addEventListener("visibilitychange", (event) => {
      if (isCommunityHomePage() && document.visibilityState === "visible") {
        event.stopImmediatePropagation();
      }
    });
  }

  function installLocalSettingsStateSync() {
    window.addEventListener("storage", (event) => {
      if (!useLegacyLocalSettingsSync) {
        return;
      }

      if (event.key === HIDE_CY_COMMENTS_STORAGE_KEY) {
        syncLegacyHideCyCommentsState();
      }
      if (event.key === BLOCKED_KEYWORDS_STORAGE_KEY) {
        syncLegacyBlockedKeywordsState();
      }
      if (event.key === LEVEL_FILTERS_STORAGE_KEY) {
        syncLegacyLevelFiltersState();
      }
      if (event.key === COMMENT_PREVIEW_SORT_STORAGE_KEY) {
        syncCommentPreviewSortState(localStorage.getItem(COMMENT_PREVIEW_SORT_STORAGE_KEY));
      }
      if (event.key === VIDEO_POSTS_BLOCKED_STORAGE_KEY) {
        syncVideoPostsBlockedState(localStorage.getItem(VIDEO_POSTS_BLOCKED_STORAGE_KEY));
      }
      if (event.key === SIMILAR_CONTENT_DISABLED_STORAGE_KEY) {
        syncSimilarContentDisabledState(localStorage.getItem(SIMILAR_CONTENT_DISABLED_STORAGE_KEY));
      }
      if (event.key === RECOMMENDED_COMMUNITIES_DISABLED_STORAGE_KEY) {
        syncRecommendedCommunitiesDisabledState(localStorage.getItem(RECOMMENDED_COMMUNITIES_DISABLED_STORAGE_KEY));
      }
      if (event.key === BROWSE_HISTORY_STORAGE_KEY) {
        try {
          syncBrowseHistoryState(JSON.parse(localStorage.getItem(BROWSE_HISTORY_STORAGE_KEY) || "[]"));
        } catch {
          syncBrowseHistoryState([]);
        }
      }
    });

    const syncByKey = new Map([
      [HIDE_CY_COMMENTS_STORAGE_KEY, syncHideCyCommentsState],
      [BLOCKED_KEYWORDS_STORAGE_KEY, syncBlockedKeywordsState],
      [LEVEL_FILTERS_STORAGE_KEY, syncLevelFiltersState],
      [COMMENT_PREVIEW_SORT_STORAGE_KEY, syncCommentPreviewSortState],
      [VIDEO_POSTS_BLOCKED_STORAGE_KEY, syncVideoPostsBlockedState],
      [UI_STATE_STORAGE_KEY, syncUiState],
      [COMMENT_EMOJI_USAGE_STORAGE_KEY, syncEmojiUsageStats],
      [FEED_LAYOUT_SETTINGS_STORAGE_KEY, syncFeedLayoutSettings],
      [HOT_SEARCH_DISABLED_STORAGE_KEY, syncHotSearchDisabledState],
      [SIMILAR_CONTENT_DISABLED_STORAGE_KEY, syncSimilarContentDisabledState],
      [RECOMMENDED_COMMUNITIES_DISABLED_STORAGE_KEY, syncRecommendedCommunitiesDisabledState],
      [BROWSE_HISTORY_STORAGE_KEY, syncBrowseHistoryState]
    ]);
    window.addEventListener(LOCAL_SETTINGS_CHANGED_EVENT, (event) => {
      const { values } = parseEventDetail(event.detail);
      for (const [key, value] of Object.entries(values || {})) syncByKey.get(key)?.(value);
    });
  }

  function bindFeedAiCapture() {
    if (feedAiCaptureBound) {
      return;
    }

    feedAiCaptureBound = true;
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const aiButton = event.target.closest(".better-ai-summary-button");
      const item = aiButton?.closest(FEED_ITEM_SELECTOR);
      if (!aiButton || !item || !document.documentElement.classList.contains(HOME_LAYOUT_CLASS)) {
        return;
      }

      const linkId = getLinkIdFromItem(item);
      if (!linkId) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      summarizeFeedItem(item, linkId, aiButton);
    }, true);
  }

  function bindHeyboxWebLinkCapture() {
    if (heyboxWebLinkCaptureBound) {
      return;
    }

    heyboxWebLinkCaptureBound = true;
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const link = event.target.closest(
        ".better-comment-preview__text a, .better-comment-preview__reply-text a, .link-comment .comment-item__content a"
      );
      if (!link || !document.documentElement.classList.contains(HOME_LAYOUT_CLASS)) {
        return;
      }

      if (link.closest(".comment-item__image-box, .comment-item__image-wrapper") || link.querySelector("img")) {
        return;
      }

      const webHref = getHeyboxWebHref(link.getAttribute("href") || "");
      if (!webHref) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      window.location.href = webHref;
    }, true);
  }

  function bindReplyEmojiOutsideClick() {
    if (replyEmojiOutsideClickBound) {
      return;
    }

    replyEmojiOutsideClickBound = true;
    document.addEventListener("pointerdown", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const emojiOption = event.target.closest(".better-comment-preview__emoji-option");
      const emojiToggle = event.target.closest(".better-comment-preview__emoji-toggle");
      const form = emojiOption
        ? getOpenReplyEmojiForm()
        : emojiToggle?.closest(".better-comment-preview__reply-form");
      if (!form) {
        return;
      }

      // 点击表情按钮时保留编辑器的选区，避免按钮获得焦点后插入位置退回开头。
      saveReplyEditorSelection(form);
      event.preventDefault();
    }, true);
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        closeOtherReplyEmojiPanels();
        return;
      }

      const emojiOption = event.target.closest(".better-comment-preview__emoji-option");
      if (emojiOption) {
        const form = getOpenReplyEmojiForm();
        if (form) {
          event.preventDefault();
          event.stopPropagation();
          insertEmojiIntoReplyForm(form, emojiOption.dataset.emojiText || "");
        }
        return;
      }

      if (event.target.closest(".better-comment-preview__emoji-panel, .better-comment-preview__emoji-toggle")) {
        return;
      }

      closeOtherReplyEmojiPanels();
    });
    window.addEventListener("resize", () => {
      const form = getOpenReplyEmojiForm();
      if (form) {
        positionReplyEmojiPanel(form);
      }
    });
    window.addEventListener("scroll", (event) => {
      if (event.target instanceof Element && event.target.closest(".better-comment-preview__emoji-panel")) {
        return;
      }

      const form = getOpenReplyEmojiForm();
      if (form) {
        positionReplyEmojiPanel(form);
      }
    }, true);
  }

  function installAiSettingsSync() {
    window.addEventListener(OPEN_PAGE_SETTINGS_EVENT, handleOpenPageSettings);
    window.addEventListener(AI_CONNECTION_RESIZE_EVENT, repositionSettingsPanelIfOpen);
    window.addEventListener(AI_SETTINGS_EVENT, (event) => {
      const previous = aiSettings;
      aiSettings = normalizeAiSettings(parseEventDetail(event.detail));
      const connectionChanged = previous.connectionRevision !== aiSettings.connectionRevision;
      const changed = summaryConfigChanged(previous, aiSettings);
      // 保存偏好的回执无需重建面板，否则会销毁表单及正在显示的模型请求结果。
      if (!changed && previous.autoPopup === aiSettings.autoPopup) return;
      if (changed) aiSummaryCache.clear();
      const settingsPanel = document.querySelector(`.${SETTINGS_PANEL_CLASS}`);
      const isEditingAiSettings = activeSettingsTab === SETTINGS_TABS.AI
        && settingsPanel
        && !settingsPanel.hidden
        && settingsPanel.contains(document.activeElement);
      if (connectionChanged && settingsPanel?.querySelector(".better-settings__connection-host")) {
        // 保存后仅更新模型和状态，保留 iframe 内的反馈与面板滚动位置。
        syncAiConnectionDot("ai", aiSettings);
        fillAiModelOptions(settingsPanel, []);
        loadCachedAiModelOptions(settingsPanel);
        const status = settingsPanel.querySelector(".better-settings__message");
        status.textContent = aiSettings.model ? "可测试连通" : "请拉取或填写模型";
        status.style.color = "";
      } else if (!isEditingAiSettings) {
        renderSettingsPanel();
      }
      if (changed) syncAiSummaryButtons();
    });
    window.addEventListener(AI_CHAT_RESPONSE_EVENT, handleAiChatResponse);
    window.dispatchEvent(new CustomEvent(AI_SETTINGS_REQUEST_EVENT));
  }

  async function start() {
    installHomeFeedFocusRefreshGuard();
    installApiParamCapture();
    captureExistingApiEntries();
    bindFeedAiCapture();
    bindFeedActionCapture();
    bindFeedImageCapture();
    bindHeyboxWebLinkCapture();
    bindTopicSearchCapture();
    bindTopicBlockContextMenu();
    bindReplyEmojiOutsideClick();
    installLocalSettingsStateSync();
    await loadLocalSettingsState();
    installAiSettingsSync();
    scheduleHandlePage();
    observeCommentText = observePage();
    installRouteHooks();
  }

  if (document.documentElement) {
    start();
  } else {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  }
