// 评论页数据读取和帖子详情缓存。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  const pendingCommentRequests = new Map();
  const queuedCommentRequests = [];
  const COMMENT_REQUEST_LIMIT = 4;
  let runningCommentRequests = 0;

  async function runCommentRequest(key, request) {
    if (runningCommentRequests >= COMMENT_REQUEST_LIMIT) {
      await new Promise((resume) => queuedCommentRequests.push(resume));
    } else {
      runningCommentRequests++;
    }
    try {
      return await request();
    } finally {
      pendingCommentRequests.delete(key);
      const resume = queuedCommentRequests.shift();
      if (resume) resume();
      else runningCommentRequests--;
    }
  }

  function fetchCommentPageData(linkId, page, options = {}) {
    const key = `${linkId}:${page}:${Boolean(options.identityOnly)}`;
    if (!pendingCommentRequests.has(key)) {
      const request = runCommentRequest(key, async () => {
        const fetchPage = options.identityOnly ? fetchCommentApiJsonWithIdentity : fetchCommentApiJson;
        const [, data] = await Promise.all([
          loadEmojis(),
          fetchPage((requestOptions) => buildCommentApiUrl(linkId, page, requestOptions))
        ]);
        if (data?.status === "ok") cacheLinkDetailFromApiData(linkId, data);
        return data;
      });
      pendingCommentRequests.set(key, request);
    }
    return pendingCommentRequests.get(key);
  }

  function parseLinkHtml(html) {
    const template = document.createElement("template");
    template.innerHTML = String(html || "");
    const blockTexts = Array.from(template.content.querySelectorAll("p, h1, h2, h3, h4, h5, h6, li, blockquote"))
      .map((node) => node.textContent?.replace(/\s+/g, " ").trim())
      .filter(Boolean);
    const text = blockTexts.length ? blockTexts.join("\n") : template.content.textContent;
    const imageUrls = Array.from(template.content.querySelectorAll("img"))
      .map((image) => image.getAttribute("data-original") || image.getAttribute("src") || "")
      .filter(Boolean);
    return { content: String(text || "").replace(/\u00a0/g, " ").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim(), imageUrls };
  }

  function uniqueStrings(values) {
    return Array.from(new Set((values || []).map((value) => String(value || "").trim()).filter(Boolean)));
  }

  function parseLinkRichText(rawText) {
    const result = { content: "", imageUrls: [] };
    if (!rawText) {
      return result;
    }

    try {
      const parts = JSON.parse(rawText);
      if (Array.isArray(parts)) {
        const textParts = [];
        const imageUrls = [];
        parts.forEach((part) => {
          if (!part || typeof part !== "object") {
            return;
          }

          if (part.type === "html" && part.text) {
            const html = parseLinkHtml(part.text);
            textParts.push(html.content);
            imageUrls.push(...html.imageUrls);
          } else if (part.type === "text" && part.text) {
            textParts.push(String(part.text).trim());
          } else if (part.type === "img" && part.url) {
            imageUrls.push(part.url);
          }
        });
        result.content = textParts.filter(Boolean).join("\n");
        result.imageUrls = uniqueStrings(imageUrls);
        return result;
      }
    } catch {
      // Fall back to treating the field as plain HTML/text.
    }

    const html = parseLinkHtml(rawText);
    return { content: html.content || String(rawText).trim(), imageUrls: html.imageUrls };
  }

  function getLinkDetailFromApiLink(link) {
    if (!link || typeof link !== "object") {
      return null;
    }

    const richText = parseLinkRichText(link.text);
    const videoThumbs = [link.video_thumb, link.video_info?.thumb].filter(Boolean);
    const feedImageUrls = uniqueStrings([
      ...(Array.isArray(link.imgs) ? link.imgs : []),
      ...videoThumbs
    ]);
    const feedThumbnailUrls = uniqueStrings([
      ...(Array.isArray(link.thumbs) ? link.thumbs : []),
      ...videoThumbs
    ]);
    const firstTopic = Array.isArray(link.topics) ? link.topics.find((topic) => topic && typeof topic === "object") : null;
    const authorLevel = link.user?.level_info?.level || link.user?.level || link.user?.user_level || "";
    return {
      title: String(link.title || "").trim(),
      author: String(link.user?.username || link.user?.nickname || "").trim(),
      authorLevel: authorLevel ? `Lv.${authorLevel}` : "",
      content: richText.content || String(link.description || "").trim(),
      imageUrls: uniqueStrings([...richText.imageUrls, ...feedImageUrls]),
      feedImageUrls,
      feedThumbnailUrls,
      topic: uniqueStrings([
        ...(Array.isArray(link.topics) ? link.topics.map((topic) => topic?.name) : []),
        ...(Array.isArray(link.tags) ? link.tags.map((tag) => tag?.text || tag?.name) : []),
        ...(Array.isArray(link.hashtags) ? link.hashtags.map((tag) => tag?.text || tag?.name) : [])
      ]).join("\n"),
      topicIcon: String(firstTopic?.pic_url || firstTopic?.icon || firstTopic?.img || firstTopic?.avatar || "").trim()
    };
  }

  function cacheLinkDetailFromApiData(linkId, data) {
    const detail = getLinkDetailFromApiLink(data?.result?.link);
    if (!detail) {
      return null;
    }

    const state = commentCache.get(linkId) || { commentGroups: [] };
    const previousDetail = state.linkDetail || {};
    state.linkDetail = {
      ...previousDetail,
      ...detail,
      content: detail.content || previousDetail.content || "",
      imageUrls: uniqueStrings([...(previousDetail.imageUrls || []), ...detail.imageUrls]),
      feedImageUrls: detail.feedImageUrls.length ? detail.feedImageUrls : (previousDetail.feedImageUrls || []),
      feedThumbnailUrls: detail.feedThumbnailUrls.length ? detail.feedThumbnailUrls : (previousDetail.feedThumbnailUrls || [])
    };
    const createTime = typeof getLinkCreateTime === "function" ? getLinkCreateTime(data?.result?.link) : "";
    if (createTime && !state.linkCreateAt) {
      state.linkCreateAt = Number(createTime) || createTime;
    }
    commentCache.set(linkId, state);
    updateFeedItemFallbackImages(linkId, state.linkDetail);
    return state.linkDetail;
  }

  function cacheCommentPageFromApiData(linkId, page, data, options = {}) {
    if (data?.status !== "ok") {
      return commentCache.get(linkId);
    }

    const state = commentCache.get(linkId) || { commentGroups: [] };
    // 同一响应可能同时被预览和 AI 总结消费，不能再次追加分页。
    if ((options.onlyIfEmpty && state.commentGroups?.length) || (page > 1 && state.page >= page)) {
      return state;
    }

    const pageGroups = normalizeCommentGroups(data);
    const originalIndexOffset = page === 1 ? 0 : (state.commentGroups?.length || 0);
    pageGroups.forEach((group, index) => {
      group.originalIndex = originalIndexOffset + index;
    });
    state.commentGroups = page === 1 ? pageGroups : (state.commentGroups || []).concat(pageGroups);
    state.commentCount = data.result?.link?.comment_num || data.result?.total_floor_num || state.commentCount;
    state.linkCreateAt = getLinkCreateTime(data.result?.link) || state.linkCreateAt;
    state.page = page;
    state.failed = false;
    state.loadMoreFailed = false;
    state.loadingMore = false;
    state.hasMore = pageGroups.length >= COMMENT_PAGE_LIMIT;
    commentCache.set(linkId, state);
    return state;
  }

  function delay(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }
