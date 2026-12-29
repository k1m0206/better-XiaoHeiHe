// 后台安装、storage 和 message 监听。
// 本文件由原入口文件等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  const LEGACY_AI_BOT_STORAGE_KEYS = [
    "better-xiaoheihe-ai-bot-settings",
    "better-xiaoheihe-ai-bot-consent",
    "better-xiaoheihe-ai-bot-logs",
    "better-xiaoheihe-ai-bot-message-logs",
    "better-xiaoheihe-ai-bot-emoji-codes",
    "better-xiaoheihe-ai-bot-replied-records",
    "better-xiaoheihe-ai-bot-feed-comment-records",
    "better-xiaoheihe-ai-bot-reply-target-records",
    "better-xiaoheihe-ai-bot-reply-queue",
    "better-xiaoheihe-ai-bot-runtime"
  ];

  chrome.runtime.onInstalled?.addListener(() => {
    storageRemove(LEGACY_AI_BOT_STORAGE_KEYS);
  });

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (sender.id !== chrome.runtime.id || !/^https:\/\/(www\.)?xiaoheihe\.cn\//.test(sender.url || "")) return false;
    if (message?.type === "better-xiaoheihe-open-connection") {
      chrome.runtime.openOptionsPage(() => {
        sendResponse({ ok: !chrome.runtime.lastError });
      });
      return true;
    }

    if (message?.type === "better-xiaoheihe-ai-list-models") {
      listModels().then(sendResponse);
      return true;
    }

    if (message?.type === "better-xiaoheihe-ai-get-model-cache") {
      readAiSettings().then(getCachedModelList).then(sendResponse);
      return true;
    }

    if (message?.type === "better-xiaoheihe-activate-sanitized-comment-cookie") {
      changeCommentCookieRule(sender.tab?.id, message.detail, true).then(sendResponse);
      return true;
    }

    if (message?.type === "better-xiaoheihe-release-sanitized-comment-cookie") {
      changeCommentCookieRule(sender.tab?.id, message.detail, false).then(sendResponse);
      return true;
    }

    if (message?.type !== "better-xiaoheihe-ai-chat") {
      return false;
    }

    requestChat(message.detail).then(sendResponse);
    return true;
  });
