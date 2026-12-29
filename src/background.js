(function () {
  // Generated from module sources by scripts/build-source-bundles.ps1.
  // Do not edit this generated entry file directly; changes will be overwritten.
  // Edit module sources under src/background instead.
  // BEGIN src\shared\constants.js
// 跨 content、background、ai-bridge 共享的协议常量。
// 本文件会被 scripts/build-source-bundles.ps1 拼入各入口文件，请勿放入依赖具体运行环境的逻辑。
  const HIDE_CY_COMMENTS_STORAGE_KEY = "better-xiaoheihe-hide-cy-comments";
  const BLOCKED_KEYWORDS_STORAGE_KEY = "better-xiaoheihe-blocked-keywords";
  const LEVEL_FILTERS_STORAGE_KEY = "better-xiaoheihe-level-filters";
  const COMMENT_PREVIEW_SORT_STORAGE_KEY = "better-xiaoheihe-comment-preview-sort";
  const VIDEO_POSTS_BLOCKED_STORAGE_KEY = "better-xiaoheihe-video-posts-blocked";
  const AI_SETTINGS_STORAGE_KEY = "better-xiaoheihe-ai-settings";
  const AI_PREFERENCES_STORAGE_KEY = "better-xiaoheihe-ai-preferences";
  const AI_MODEL_CACHE_STORAGE_KEY = "better-xiaoheihe-ai-model-cache";
  const UI_STATE_STORAGE_KEY = "better-xiaoheihe-ui-state";
  const COMMENT_EMOJI_USAGE_STORAGE_KEY = "better-xiaoheihe-comment-emoji-usage";
  const FEED_LAYOUT_SETTINGS_STORAGE_KEY = "better-xiaoheihe-feed-layout-settings";
  const HOT_SEARCH_DISABLED_STORAGE_KEY = "better-xiaoheihe-hot-search-disabled";
  const SIMILAR_CONTENT_DISABLED_STORAGE_KEY = "better-xiaoheihe-similar-content-disabled";
  const RECOMMENDED_COMMUNITIES_DISABLED_STORAGE_KEY = "better-xiaoheihe-recommended-communities-disabled";
  // 浏览历史只保存在 chrome.storage.local，用于顶部“浏览历史”面板。
  const BROWSE_HISTORY_STORAGE_KEY = "better-xiaoheihe-browse-history";

  const LOCAL_SETTINGS_STORAGE_KEYS = [
    HIDE_CY_COMMENTS_STORAGE_KEY,
    BLOCKED_KEYWORDS_STORAGE_KEY,
    LEVEL_FILTERS_STORAGE_KEY,
    COMMENT_PREVIEW_SORT_STORAGE_KEY,
    VIDEO_POSTS_BLOCKED_STORAGE_KEY,
    UI_STATE_STORAGE_KEY,
    COMMENT_EMOJI_USAGE_STORAGE_KEY,
    FEED_LAYOUT_SETTINGS_STORAGE_KEY,
    HOT_SEARCH_DISABLED_STORAGE_KEY,
    SIMILAR_CONTENT_DISABLED_STORAGE_KEY,
    RECOMMENDED_COMMUNITIES_DISABLED_STORAGE_KEY,
    BROWSE_HISTORY_STORAGE_KEY
  ];

  const LOCAL_SETTINGS_READY_EVENT = "better-xiaoheihe-local-settings-ready";
  const LOCAL_SETTINGS_REQUEST_EVENT = "better-xiaoheihe-local-settings-request";
  const LOCAL_SETTINGS_RESPONSE_EVENT = "better-xiaoheihe-local-settings-response";
  const LOCAL_SETTINGS_SAVE_EVENT = "better-xiaoheihe-local-settings-save";
  const LOCAL_SETTINGS_CHANGED_EVENT = "better-xiaoheihe-local-settings-changed";
  const OPEN_PAGE_SETTINGS_EVENT = "better-xiaoheihe-open-page-settings";
  const AI_CONNECTION_MOUNT_EVENT = "better-xiaoheihe-connection-mount";
  const AI_CONNECTION_RESIZE_EVENT = "better-xiaoheihe-connection-resize";
  const AI_CONNECTION_INIT = "better-xiaoheihe-connection-init";
  const AI_CONNECTION_FRAME_STATE = "better-xiaoheihe-connection-frame-state";
  const AI_SETTINGS_EVENT = "better-xiaoheihe-ai-settings";
  const AI_SETTINGS_REQUEST_EVENT = "better-xiaoheihe-ai-settings-request";
  const AI_SETTINGS_SAVE_EVENT = "better-xiaoheihe-ai-settings-save";
  const AI_CHAT_REQUEST_EVENT = "better-xiaoheihe-ai-chat-request";
  const AI_CHAT_RESPONSE_EVENT = "better-xiaoheihe-ai-chat-response";
  const AI_MODEL_LIST_REQUEST_EVENT = "better-xiaoheihe-ai-model-list-request";
  const AI_MODEL_LIST_RESPONSE_EVENT = "better-xiaoheihe-ai-model-list-response";
  const SANITIZED_COOKIE_RULE_REQUEST_EVENT = "better-xiaoheihe-sanitized-cookie-rule-request";
  const SANITIZED_COOKIE_RULE_RESPONSE_EVENT = "better-xiaoheihe-sanitized-cookie-rule-response";

  const DEFAULT_SUMMARY_PROMPT = "你是社区帖子总结助手，请用中文简洁输出：\n帖子总结\n一句话概括帖子核心内容。\n评论区信息\n提取评论区里有价值的观点、经验、补充或避坑信息，没有则跳过。\nAI简评\n像真实网友一样补充观点，避免AI味。\n返回md格式。";

  const AI_PROVIDERS = {
    OPENAI_COMPATIBLE: "openai-compatible",
    OPENAI_RESPONSES: "openai-responses",
    ANTHROPIC: "anthropic",
    GEMINI: "gemini"
  };
  const DEFAULT_AI_PROVIDER = AI_PROVIDERS.OPENAI_COMPATIBLE;
  const AI_PROVIDER_DEFAULT_BASE_URLS = {
    [AI_PROVIDERS.OPENAI_COMPATIBLE]: "https://api.openai.com/v1",
    [AI_PROVIDERS.OPENAI_RESPONSES]: "https://api.openai.com/v1",
    [AI_PROVIDERS.ANTHROPIC]: "https://api.anthropic.com/v1",
    [AI_PROVIDERS.GEMINI]: "https://generativelanguage.googleapis.com/v1beta"
  };
  // END src\shared\constants.js
  // BEGIN src\shared\normalizers.js
// 跨入口复用的配置归一化逻辑。
// 依赖 src/shared/constants.js，生成入口时必须在 constants.js 之后拼入。
  function normalizeProvider(provider) {
    return Object.values(AI_PROVIDERS).includes(provider) ? provider : DEFAULT_AI_PROVIDER;
  }
  function normalizeBaseUrl(baseUrl, provider) {
    return String(baseUrl || AI_PROVIDER_DEFAULT_BASE_URLS[provider] || "").trim().replace(/\/+$/, "");
  }

  function normalizeAiSettings(settings = {}) {
    const provider = normalizeProvider(settings?.provider || settings?.endpointMode);
    return {
      enabled: settings?.enabled !== false,
      provider,
      endpointMode: provider,
      baseUrl: normalizeBaseUrl(settings?.baseUrl, provider),
      model: String(settings?.model || "").trim(),
      apiKey: String(settings?.apiKey || ""),
      hasApiKey: Boolean(settings?.apiKey || settings?.hasApiKey),
      connectionRevision: Number(settings?.connectionRevision) || 0,
      allowEmoji: settings?.allowEmoji !== false,
      autoPopup: settings?.autoPopup !== false,
      summaryPrompt: String(settings?.summaryPrompt || "").trim() || DEFAULT_SUMMARY_PROMPT
    };
  }

  // 网页仅可写入这五项偏好。接入地址、服务商与密钥由扩展选项页共同维护。
  function aiPreferences(settings) {
    const { enabled, model, allowEmoji, autoPopup, summaryPrompt } = normalizeAiSettings(settings);
    return { enabled, model, allowEmoji, autoPopup, summaryPrompt };
  }

  function mergeStoredAiSettings(values) {
    const connection = values?.[AI_SETTINGS_STORAGE_KEY];
    const preferences = values?.[AI_PREFERENCES_STORAGE_KEY];
    return normalizeAiSettings(preferences ? { ...connection, ...aiPreferences(preferences) } : connection);
  }

  function normalizeIdList(value) {
    return [...new Set((Array.isArray(value) ? value : String(value || "").split(/[\s,，;；]+/))
      .map((item) => String(item || "").trim())
      .filter(Boolean))];
  }

  function normalizeKeywordList(value) {
    const seen = new Set();
    return (Array.isArray(value) ? value : String(value || "").split(/[\r\n,，;；]+/))
      .map((item) => String(item || "").trim())
      .filter((item) => {
        const normalized = item.toLocaleLowerCase();
        if (!normalized || seen.has(normalized)) {
          return false;
        }
        seen.add(normalized);
        return true;
      });
  }

  // 收藏夹搜索和历史记录共用的纯文本工具：不执行正则、不区分英文大小写、压缩连续空白。
  function normalizeSearchText(value) {
    return String(value ?? "")
      .toLocaleLowerCase()
      .replace(/[\s\u3000]+/g, " ")
      .trim();
  }

  function splitSearchKeywords(query) {
    const normalized = normalizeSearchText(query);
    return normalized ? normalized.split(" ").filter(Boolean) : [];
  }

  function matchesSearchKeywords(haystack, keywords) {
    const list = Array.isArray(keywords) ? keywords : splitSearchKeywords(keywords);
    if (!list.length) {
      return true;
    }

    const text = normalizeSearchText(haystack);
    return list.every((keyword) => text.includes(keyword));
  }

  function truncateText(value, maxLength) {
    const text = String(value ?? "").trim();
    const limit = Math.max(0, Number(maxLength) || 0);
    if (!limit || text.length <= limit) {
      return text;
    }
    return `${text.slice(0, Math.max(1, limit - 1))}…`;
  }
  // END src\shared\normalizers.js
  // BEGIN src\shared\workshop-signing.js
// 网页端写接口的 _rnd 版本 16：以请求路径、时间戳和 nonce 生成 AES-GCM 签名。
// 本文件由 content 和 background 入口共同复用，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  const WORKSHOP_RND_VERSION = "16";
  const WORKSHOP_RND_KEY_BASE64 = "HFFSTsqmvG3uGxPNXDQW+1VARfqgG4nT6LS1PX7F8NQ=";

  async function createWorkshopRndParam(signedParams, pathname) {
    const nonce = String(signedParams?.nonce || "");
    const time = String(signedParams?._time || "");
    const path = String(pathname || "");
    if (!/^(0|[1-9]\d*)$/.test(time)
      || !Number.isSafeInteger(Number(time))
      || !/^[0-9A-F]{32}$/.test(nonce)
      || !path.startsWith("/")
      || /[\s?#\\]/.test(path)
      || /[^\x21-\x7e]/.test(path)
      || !globalThis.crypto?.subtle
      || !globalThis.crypto?.getRandomValues) {
      throw new Error("无法生成 Workshop 接口签名");
    }

    const keyBytes = Uint8Array.from(atob(WORKSHOP_RND_KEY_BASE64), (char) => char.charCodeAt(0));
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
    const encoder = new TextEncoder();
    const key = await globalThis.crypto.subtle.importKey("raw", keyBytes, { name: "AES-GCM" }, false, ["encrypt"]);
    const encrypted = await globalThis.crypto.subtle.encrypt({
      name: "AES-GCM",
      iv,
      additionalData: encoder.encode("heybox-rnd:v16"),
      tagLength: 128
    }, key, encoder.encode(JSON.stringify([time, nonce, path.endsWith("/") ? path : `${path}/`])));
    const payload = new Uint8Array(iv.length + encrypted.byteLength);
    payload.set(iv);
    payload.set(new Uint8Array(encrypted), iv.length);
    const encoded = btoa(Array.from(payload, (byte) => String.fromCharCode(byte)).join(""))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    return `${WORKSHOP_RND_VERSION}:${encoded}`;
  }
  // END src\shared\workshop-signing.js
  // BEGIN src\background\state.js
// 后台设置、模型缓存和 action 入口。
// 本文件由原入口文件等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  const WEB_ORIGIN = "https://www.xiaoheihe.cn";
  const COMMUNITY_HOME_URL = `${WEB_ORIGIN}/app/bbs/home`;
  function storageGet(keys) {
    return new Promise((resolve) => {
      chrome.storage.local.get(keys, (result) => resolve(result || {}));
    });
  }

  function storageSet(values) {
    return new Promise((resolve) => {
      chrome.storage.local.set(values, resolve);
    });
  }

  function storageRemove(keys) {
    return new Promise((resolve) => {
      chrome.storage.local.remove(keys, resolve);
    });
  }

  function normalizeModelList(models) {
    return [...new Set((Array.isArray(models) ? models : [])
      .map((model) => String(model || "").trim())
      .filter(Boolean))]
      .sort((left, right) => left.localeCompare(right));
  }

  function getModelCacheKey(settings) {
    const normalized = normalizeAiSettings(settings);
    return `${normalized.provider}:${normalized.baseUrl}`;
  }

  function getProviderModelCacheKey(settings) {
    return normalizeAiSettings(settings).provider;
  }

  function readModelListCache() {
    return new Promise((resolve) => {
      chrome.storage.local.get(AI_MODEL_CACHE_STORAGE_KEY, (result) => {
        const cache = result?.[AI_MODEL_CACHE_STORAGE_KEY];
        resolve(cache && typeof cache === "object" ? cache : {});
      });
    });
  }

  async function getCachedModelList(settings) {
    const cache = await readModelListCache();
    const provider = normalizeAiSettings(settings).provider;
    const exactCache = cache[getModelCacheKey(settings)];
    const providerCache = cache[getProviderModelCacheKey(settings)];
    const legacyProviderCache = Object.values(cache)
      .filter((item) => item?.provider === provider)
      .sort((left, right) => Number(right?.updatedAt || 0) - Number(left?.updatedAt || 0))[0];
    return {
      ok: true,
      models: normalizeModelList((exactCache || providerCache || legacyProviderCache)?.models)
    };
  }

  async function writeModelListCache(settings, models) {
    const normalizedSettings = normalizeAiSettings(settings);
    const normalizedModels = normalizeModelList(models);
    const cache = await readModelListCache();
    await new Promise((resolve) => {
      chrome.storage.local.set({
        [AI_MODEL_CACHE_STORAGE_KEY]: {
          ...cache,
          [getModelCacheKey(normalizedSettings)]: {
            provider: normalizedSettings.provider,
            baseUrl: normalizedSettings.baseUrl,
            models: normalizedModels,
            updatedAt: Date.now()
          },
          [getProviderModelCacheKey(normalizedSettings)]: {
            provider: normalizedSettings.provider,
            baseUrl: normalizedSettings.baseUrl,
            models: normalizedModels,
            updatedAt: Date.now()
          }
        }
      }, resolve);
    });
    return normalizedModels;
  }

  function openCommunityHomeFromAction(tab) {
    if (tab?.id && chrome.tabs?.update) {
      chrome.tabs.update(tab.id, { url: COMMUNITY_HOME_URL }, () => {
        void chrome.runtime.lastError;
      });
      return;
    }

    if (!chrome.tabs?.create) {
      return;
    }

    chrome.tabs.create({ url: COMMUNITY_HOME_URL }, () => {
      void chrome.runtime.lastError;
    });
  }

  // END src\background\state.js
  // BEGIN src\background\ai-service.js
// AI provider 请求、模型列表和响应解析。
// 本文件由原入口文件等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function buildProviderUrl(baseUrl, path) {
    const normalizedBaseUrl = String(baseUrl || "").trim().replace(/\/+$/, "");
    const normalizedPath = String(path || "").replace(/^\/+/, "");
    return normalizedPath ? `${normalizedBaseUrl}/${normalizedPath}` : normalizedBaseUrl;
  }

  function buildOpenAiChatUrl(baseUrl) {
    return /\/chat\/completions$/i.test(baseUrl) ? baseUrl : buildProviderUrl(baseUrl, "chat/completions");
  }

  function buildOpenAiResponsesUrl(baseUrl) {
    return /\/responses$/i.test(baseUrl) ? baseUrl : buildProviderUrl(baseUrl, "responses");
  }

  function buildModelsUrl(baseUrl) {
    return /\/models$/i.test(baseUrl) ? baseUrl : buildProviderUrl(baseUrl, "models");
  }

  function readAiSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.get([AI_SETTINGS_STORAGE_KEY, AI_PREFERENCES_STORAGE_KEY], (result) => {
        resolve(mergeStoredAiSettings(result));
      });
    });
  }

  function createJsonHeaders(settings) {
    const headers = {
      accept: "application/json",
      "content-type": "application/json"
    };
    if (settings.apiKey) {
      headers.authorization = `Bearer ${settings.apiKey}`;
    }
    return headers;
  }

  async function readJsonResponse(response) {
    const text = await response.text().catch(() => "");
    if (!text) {
      return {};
    }

    try {
      return JSON.parse(text);
    } catch {
      return { text };
    }
  }

  function getProviderError(data, response) {
    return data?.error?.message || data?.error || data?.message || data?.text || `请求失败：${response.status}`;
  }

  async function fetchJson(url, options) {
    // 不跟随跨地址重定向，避免将接入凭据带往未指定的目标。
    const response = await fetch(url, { ...options, redirect: "error", signal: AbortSignal.timeout(55000) });
    const data = await readJsonResponse(response);
    if (!response.ok) {
      throw new Error(String(getProviderError(data, response)));
    }
    return data;
  }

  function getTemperature(detail) {
    return Number.isFinite(detail?.temperature) ? detail.temperature : 0.2;
  }

  function splitSystemMessages(messages) {
    const system = [];
    const rest = [];
    (Array.isArray(messages) ? messages : []).forEach((message) => {
      const role = String(message?.role || "user");
      const content = String(message?.content || "");
      if (!content) {
        return;
      }
      if (role === "system") {
        system.push(content);
        return;
      }
      rest.push({ role, content });
    });
    return { system: system.join("\n\n"), messages: rest };
  }

  function parseOpenAiContent(data) {
    return data?.choices?.[0]?.message?.content || data?.choices?.[0]?.text || "";
  }

  function parseResponsesContent(data) {
    if (data?.output_text) {
      return data.output_text;
    }

    const parts = [];
    (data?.output || []).forEach((item) => {
      (item?.content || []).forEach((content) => {
        if (content?.text) {
          parts.push(content.text);
        }
      });
    });
    return parts.join("\n");
  }

  function parseAnthropicContent(data) {
    return (data?.content || [])
      .map((part) => part?.text || "")
      .filter(Boolean)
      .join("\n");
  }

  function parseGeminiContent(data) {
    return (data?.candidates?.[0]?.content?.parts || [])
      .map((part) => part?.text || "")
      .filter(Boolean)
      .join("\n");
  }

  async function requestOpenAiCompatibleChat(settings, detail) {
    const data = await fetchJson(buildOpenAiChatUrl(settings.baseUrl), {
      method: "POST",
      headers: createJsonHeaders(settings),
      body: JSON.stringify({
        model: settings.model,
        messages: Array.isArray(detail?.messages) ? detail.messages : [],
        temperature: getTemperature(detail)
      })
    });
    return parseOpenAiContent(data);
  }

  async function requestOpenAiResponses(settings, detail) {
    const data = await fetchJson(buildOpenAiResponsesUrl(settings.baseUrl), {
      method: "POST",
      headers: createJsonHeaders(settings),
      body: JSON.stringify({
        model: settings.model,
        input: Array.isArray(detail?.messages) ? detail.messages : [],
        temperature: getTemperature(detail)
      })
    });
    return parseResponsesContent(data);
  }

  async function requestAnthropicChat(settings, detail) {
    const { system, messages } = splitSystemMessages(detail?.messages);
    const headers = {
      accept: "application/json",
      "content-type": "application/json",
      "anthropic-version": "2023-06-01"
    };
    if (settings.apiKey) {
      headers["x-api-key"] = settings.apiKey;
    }

    const body = {
      model: settings.model,
      messages: messages.map((message) => ({
        role: message.role === "assistant" ? "assistant" : "user",
        content: message.content
      })),
      max_tokens: 2048,
      temperature: getTemperature(detail)
    };
    if (system) {
      body.system = system;
    }

    const data = await fetchJson(buildProviderUrl(settings.baseUrl, "messages"), {
      method: "POST",
      headers,
      body: JSON.stringify(body)
    });
    return parseAnthropicContent(data);
  }

  function appendGeminiApiKey(url, apiKey) {
    if (!apiKey) {
      return url;
    }

    const nextUrl = new URL(url);
    nextUrl.searchParams.set("key", apiKey);
    return nextUrl.toString();
  }

  async function requestGeminiChat(settings, detail) {
    const { system, messages } = splitSystemMessages(detail?.messages);
    const geminiMessages = messages.map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }]
    }));
    if (system) {
      const firstUserMessage = geminiMessages.find((message) => message.role === "user");
      if (firstUserMessage) {
        firstUserMessage.parts[0].text = `${system}\n\n${firstUserMessage.parts[0].text}`;
      } else {
        geminiMessages.unshift({
          role: "user",
          parts: [{ text: system }]
        });
      }
    }

    const body = {
      contents: geminiMessages,
      generationConfig: {
        temperature: getTemperature(detail)
      }
    };

    const url = appendGeminiApiKey(buildProviderUrl(settings.baseUrl, `models/${encodeURIComponent(settings.model)}:generateContent`), settings.apiKey);
    const data = await fetchJson(url, {
      method: "POST",
      headers: createJsonHeaders({ ...settings, apiKey: "" }),
      body: JSON.stringify(body)
    });
    return parseGeminiContent(data);
  }

  async function requestChat(detail) {
    const settings = await readAiSettings();
    if (!settings.enabled || !settings.baseUrl || !settings.model) {
      return { ok: false, error: "请先开启 AI，并填写 Base URL 和模型" };
    }

    try {
      const requesters = {
        [AI_PROVIDERS.OPENAI_COMPATIBLE]: requestOpenAiCompatibleChat,
        [AI_PROVIDERS.OPENAI_RESPONSES]: requestOpenAiResponses,
        [AI_PROVIDERS.ANTHROPIC]: requestAnthropicChat,
        [AI_PROVIDERS.GEMINI]: requestGeminiChat
      };
      const content = await requesters[settings.provider](settings, detail);
      return {
        ok: true,
        content: String(content || "").trim() || "模型没有返回内容"
      };
    } catch (error) {
      return {
        ok: false,
        error: error?.message || "AI 请求失败"
      };
    }
  }

  function parseOpenAiModels(data) {
    return (data?.data || [])
      .map((model) => model?.id)
      .filter(Boolean);
  }

  function parseAnthropicModels(data) {
    return (data?.data || [])
      .map((model) => model?.id)
      .filter(Boolean);
  }

  function parseGeminiModels(data) {
    return (data?.models || [])
      .filter((model) => !Array.isArray(model?.supportedGenerationMethods) || model.supportedGenerationMethods.includes("generateContent"))
      .map((model) => String(model?.name || "").replace(/^models\//, ""))
      .filter(Boolean);
  }

  async function listOpenAiModels(settings) {
    const data = await fetchJson(buildModelsUrl(settings.baseUrl), {
      method: "GET",
      headers: createJsonHeaders(settings)
    });
    return parseOpenAiModels(data);
  }

  async function listAnthropicModels(settings) {
    const headers = {
      accept: "application/json",
      "anthropic-version": "2023-06-01"
    };
    if (settings.apiKey) {
      headers["x-api-key"] = settings.apiKey;
    }
    const data = await fetchJson(buildProviderUrl(settings.baseUrl, "models"), {
      method: "GET",
      headers
    });
    return parseAnthropicModels(data);
  }

  async function listGeminiModels(settings) {
    const data = await fetchJson(appendGeminiApiKey(buildProviderUrl(settings.baseUrl, "models"), settings.apiKey), {
      method: "GET",
      headers: { accept: "application/json" }
    });
    return parseGeminiModels(data);
  }

  async function listModels() {
    const settings = await readAiSettings();
    if (!settings.baseUrl) {
      return { ok: false, error: "请先填写 Base URL" };
    }

    try {
      const listers = {
        [AI_PROVIDERS.OPENAI_COMPATIBLE]: listOpenAiModels,
        [AI_PROVIDERS.OPENAI_RESPONSES]: listOpenAiModels,
        [AI_PROVIDERS.ANTHROPIC]: listAnthropicModels,
        [AI_PROVIDERS.GEMINI]: listGeminiModels
      };
      const models = await listers[settings.provider](settings);
      const cachedModels = await writeModelListCache(settings, models);
      return {
        ok: true,
        models: cachedModels
      };
    } catch (error) {
      return {
        ok: false,
        error: error?.message || "模型列表拉取失败"
      };
    }
  }
  // END src\background\ai-service.js
  // BEGIN src\background\dnr-rules.js
// 每个标签页共用一条临时规则。后台重启时，清掉没有对应请求的遗留规则。
  const COMMENT_URL_FILTER = "^https://api\\.xiaoheihe\\.cn/bbs/app/(link/tree|comment/sub/comments)(\\?|$)";
  const activeCookieRequests = new Map();
  let cookieRuleQueue = Promise.resolve();

  function updateSessionRules(removeRuleIds, addRules = []) {
    return new Promise((resolve) => {
      if (!chrome.declarativeNetRequest?.updateSessionRules) {
        resolve({ ok: false, error: "当前浏览器不支持请求头规则" });
        return;
      }
      chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds, addRules }, () => {
        const error = chrome.runtime.lastError;
        resolve(error ? { ok: false, error: error.message } : { ok: true });
      });
    });
  }

  function enqueueCookieRule(task) {
    cookieRuleQueue = cookieRuleQueue.then(task, task).catch((error) => ({
      ok: false, error: String(error?.message || error)
    }));
    return cookieRuleQueue;
  }

  function buildCommentRule(tabId, cookieHeader) {
    return {
      id: tabId + 1,
      priority: 1,
      action: {
        type: "modifyHeaders",
        requestHeaders: [cookieHeader
          ? { header: "cookie", operation: "set", value: cookieHeader }
          : { header: "cookie", operation: "remove" }]
      },
      condition: {
        tabIds: [tabId],
        regexFilter: COMMENT_URL_FILTER,
        initiatorDomains: ["xiaoheihe.cn"],
        requestMethods: ["get"],
        resourceTypes: ["xmlhttprequest"]
      }
    };
  }

  function changeCommentCookieRule(tabId, detail, activate) {
    const id = String(detail?.id || "");
    if (!Number.isInteger(tabId) || tabId < 0 || !id) {
      return Promise.resolve({ ok: false, error: "缺少标签页或请求 ID" });
    }
    return enqueueCookieRule(async () => {
      const requests = activeCookieRequests.get(tabId) || new Map();
      const previous = Array.from(requests.values()).at(-1);
      if (activate) requests.set(id, String(detail.cookieHeader || ""));
      else requests.delete(id);
      const current = Array.from(requests.values()).at(-1);
      if (current !== previous) {
        const result = await updateSessionRules([tabId + 1],
          requests.size ? [buildCommentRule(tabId, current)] : []);
        if (!result.ok) {
          if (activate) requests.delete(id);
          else if (!requests.size) {
            activeCookieRequests.delete(tabId);
            return updateSessionRules([tabId + 1]);
          }
          return result;
        }
      }
      if (requests.size) activeCookieRequests.set(tabId, requests);
      else activeCookieRequests.delete(tabId);
      return { ok: true, id };
    });
  }

  function clearTabCommentRules(tabId) {
    return enqueueCookieRule(async () => {
      if (activeCookieRequests.delete(tabId)) await updateSessionRules([tabId + 1]);
    });
  }

  if (chrome.declarativeNetRequest?.getSessionRules) {
    enqueueCookieRule(async () => {
      const rules = await new Promise((resolve) => {
        chrome.declarativeNetRequest.getSessionRules((entries) => {
          resolve(chrome.runtime.lastError ? [] : entries);
        });
      });
      const ids = rules.filter((rule) => rule.condition.regexFilter === COMMENT_URL_FILTER).map((rule) => rule.id);
      if (ids.length) await updateSessionRules(ids);
    });
    chrome.tabs.onRemoved.addListener(clearTabCommentRules);
    chrome.tabs.onUpdated.addListener((tabId, change) => {
      if (change.status === "loading") clearTabCommentRules(tabId);
    });
  }

  const actionClickEvent = chrome.action?.onClicked || chrome.browserAction?.onClicked;
  actionClickEvent?.addListener((tab) => {
    openCommunityHomeFromAction(tab);
  });

  // END src\background\dnr-rules.js
  // BEGIN src\background\runtime.js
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
  // END src\background\runtime.js
})();
