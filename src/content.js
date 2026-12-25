(function () {
  // Generated from module sources by scripts/build-source-bundles.ps1.
  // Do not edit this generated entry file directly; changes will be overwritten.
  // Edit module sources under src/content instead.
  // BEGIN src\shared\constants.js
// 跨 content、background、ai-bridge 共享的协议常量。
// 本文件会被 scripts/build-source-bundles.ps1 拼入各入口文件，请勿放入依赖具体运行环境的逻辑。
  const HIDE_CY_COMMENTS_STORAGE_KEY = "better-xiaoheihe-hide-cy-comments";
  const BLOCKED_KEYWORDS_STORAGE_KEY = "better-xiaoheihe-blocked-keywords";
  const LEVEL_FILTERS_STORAGE_KEY = "better-xiaoheihe-level-filters";
  const COMMENT_PREVIEW_SORT_STORAGE_KEY = "better-xiaoheihe-comment-preview-sort";
  const VIDEO_POSTS_BLOCKED_STORAGE_KEY = "better-xiaoheihe-video-posts-blocked";
  const AI_SETTINGS_STORAGE_KEY = "better-xiaoheihe-ai-settings";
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

  const LOCAL_SETTINGS_REQUEST_EVENT = "better-xiaoheihe-local-settings-request";
  const LOCAL_SETTINGS_RESPONSE_EVENT = "better-xiaoheihe-local-settings-response";
  const LOCAL_SETTINGS_SAVE_EVENT = "better-xiaoheihe-local-settings-save";
  const LOCAL_SETTINGS_CHANGED_EVENT = "better-xiaoheihe-local-settings-changed";
  const OPEN_PAGE_SETTINGS_EVENT = "better-xiaoheihe-open-page-settings";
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
      allowEmoji: settings?.allowEmoji !== false,
      autoPopup: settings?.autoPopup !== false,
      summaryPrompt: String(settings?.summaryPrompt || "").trim() || DEFAULT_SUMMARY_PROMPT
    };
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
  // BEGIN src\content\state.js
// 页面状态、配置归一化、本地设置同步。
// 本文件由原入口文件等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  const ENHANCED_PATH_PREFIXES = ["/app/bbs", "/app/topic/link", "/app/user/profile", "/app/user/favour", "/app/search"];
  const LINK_ID_REGEXP = /^[0-9A-Za-z_-]+$/;
  const LINK_PATH_REGEXP = /^\/app\/bbs\/link\/([0-9A-Za-z_-]+)(?:\/|$)/;
  const RIGHT_CONTENT_SELECTOR = [
    ".hb-layout__content--right",
    ".cpt-right-side",
    ".bbs-community-hot-topic",
    ".hot-search",
    ".search__hot-rank",
    ".right-side-default.default-content"
  ].join(", ");
  const STYLE_ID = "better-xiaoheihe-bbs-layout-style";
  const HOME_LAYOUT_CLASS = "better-xiaoheihe-home-layout";
  const LINK_DETAIL_LAYOUT_CLASS = "better-xiaoheihe-link-detail-layout";
  const TOP_MENU_CLASS = "better-xiaoheihe-top-menu";
  const TOP_MENU_OPEN_CLASS = "better-xiaoheihe-top-menu--open";
  const TOP_MENU_TOGGLE_CLASS = "better-xiaoheihe-top-menu__toggle";
  const TOP_MENU_PANEL_CLASS = "better-xiaoheihe-top-menu__panel";
  const FAVORITE_ENTRY_CLASS = "better-xiaoheihe-favorite-entry";
  const HEADER_SEARCH_CLASS = "better-xiaoheihe-header-search";
  const HEADER_SEARCH_HISTORY_CLASS = "better-header-search__history";
  const SEARCH_HISTORY_STORAGE_KEY = "website:bbs-search-history";
  const HEADER_MESSAGE_CLASS = "better-xiaoheihe-header-message";
  const HEADER_MORE_MENU_CLASS = "better-xiaoheihe-header-more-menu";
  const HEADER_MORE_MENU_OPEN_CLASS = "better-xiaoheihe-header-more-menu--open";
  const HEADER_MORE_MENU_TOGGLE_CLASS = "better-xiaoheihe-header-more-menu__toggle";
  const HEADER_MORE_MENU_PANEL_CLASS = "better-xiaoheihe-header-more-menu__panel";
  const HEADER_MORE_MENU_SOURCE_CLASS = "better-xiaoheihe-header-more-menu__source";
  const MESSAGE_POPOVER_CLASS = "better-xiaoheihe-message-popover";
  const FAVORITE_POPOVER_CLASS = "better-xiaoheihe-favorite-popover";
  const BROWSE_HISTORY_ENTRY_CLASS = "better-xiaoheihe-history-entry";
  const BROWSE_HISTORY_POPOVER_CLASS = "better-xiaoheihe-history-popover";
  const FAVORITE_ALL_FOLDER_ID = "__all__";
  const FAVORITE_SCHEMA_VERSION = 1;
  const FAVORITE_PAGE_LIMIT = 20;
  const FAVORITE_INITIAL_PAGE_COUNT = 5;
  const FAVORITE_MAX_PAGES = 12;
  const FAVORITE_MAX_ITEMS = 240;
  const FAVORITE_SEARCH_DEBOUNCE = 250;
  const FAVORITE_FOLDER_NAME_MAX_LENGTH = 30;
  const FAVORITE_FOLDER_COVER_LIMIT = 3;
  const FAVORITE_TAB_IDS = {
    CONTENT: "content",
    FOLDERS: "folders",
    CY: "cy"
  };
  const FAVORITE_TABS = [
    { id: FAVORITE_TAB_IDS.CONTENT, label: "内容" },
    { id: FAVORITE_TAB_IDS.FOLDERS, label: "收藏夹" },
    { id: FAVORITE_TAB_IDS.CY, label: "CY" }
  ];
  // 文章详情页顶部工具条（AI 总结 / 复制链接），挂在全局搜索框左侧的同一行。
  const LINK_PAGE_TOOLBAR_CLASS = "better-link-page-toolbar";
  const LINK_PAGE_TOOLBAR_SUMMARY_CLASS = "better-link-page-toolbar__summary";
  const LINK_PAGE_TOOLBAR_COPY_CLASS = "better-link-page-toolbar__copy";
  const HEADER_TOAST_CLASS = "better-xiaoheihe-toast";
  const TOAST_DURATION = 2000;
  const BROWSE_HISTORY_SCHEMA_VERSION = 1;
  const BROWSE_HISTORY_MAX_ENTRIES = 200;
  const BROWSE_HISTORY_PANEL_LIMIT = 50;
  const BROWSE_HISTORY_RECORD_TIMEOUT = 12000;
  const SETTINGS_ENTRY_CLASS = "better-xiaoheihe-settings-entry";
  const SETTINGS_PANEL_CLASS = "better-xiaoheihe-settings-panel";
  const AI_SUMMARY_MODAL_CLASS = "better-xiaoheihe-ai-summary-modal";
  const RELATED_CONTENT_MOUNT_CLASS = "better-link-related-content";
  const RELATED_TOPIC_ROW_CLASS = "better-link-related-topic-list";
  const RELATED_CONTENT_CLOSE_CLASS = "better-link-related-close";
  const TOPIC_BLOCK_MENU_CLASS = "better-xiaoheihe-topic-block-menu";
  const HOT_SEARCH_SIDEBAR_CLASS = "better-xiaoheihe-hot-search-sidebar";
  const HOT_SEARCH_SIDEBAR_OPEN_CLASS = "better-xiaoheihe-hot-search-sidebar--open";
  const HOT_SEARCH_SIDEBAR_TOGGLE_CLASS = "better-xiaoheihe-hot-search-sidebar__toggle";
  const HOT_SEARCH_SIDEBAR_PANEL_CLASS = "better-xiaoheihe-hot-search-sidebar__panel";
  const HOT_SEARCH_CLOSE_BUTTON_CLASS = "better-xiaoheihe-hot-search-close";
  const DEFAULT_USER_LEVEL = 6;
  const LEVEL_FILTER_MIN = 7;
  const LEVEL_FILTER_MAX = 25;
  const BLOCKED_KEYWORD_SCOPES = {
    COMMENT: "comment",
    FEED: "feed"
  };
  const SETTINGS_TABS = {
    BLOCKED: "blocked",
    FEED: "feed",
    COMMENT: "comment",
    GENERAL: "general",
    AI: "ai"
  };
  const COMMENT_PREVIEW_SORTS = {
    DEFAULT: "default",
    NEWEST: "newest",
    AUTHOR: "author"
  };
  const COMMENT_PREVIEW_SORT_LABELS = {
    [COMMENT_PREVIEW_SORTS.DEFAULT]: "默认",
    [COMMENT_PREVIEW_SORTS.NEWEST]: "最新",
    [COMMENT_PREVIEW_SORTS.AUTHOR]: "作者优先"
  };
  const BLOCKED_KEYWORD_SCOPE_LABELS = {
    [BLOCKED_KEYWORD_SCOPES.COMMENT]: "评论",
    [BLOCKED_KEYWORD_SCOPES.FEED]: "帖子"
  };
  const DEFAULT_FEED_LAYOUT = {
    totalWidth: 65,
    postWidth: 60
  };
  const FEED_LAYOUT_TOTAL_WIDTH_MIN = 60;
  const FEED_LAYOUT_TOTAL_WIDTH_MAX = 100;
  const FEED_LAYOUT_POST_WIDTH_MIN = 45;
  const FEED_LAYOUT_POST_WIDTH_MAX = 80;
  const ROW_CLASS = "better-xiaoheihe-feed-row";
  const PREVIEW_CLASS = "better-xiaoheihe-comment-preview";
  const IMAGE_VIEWER_CLASS = "better-xiaoheihe-image-viewer";
  const IMAGE_VIEWER_MIN_SCALE = 0.5;
  const IMAGE_VIEWER_MAX_SCALE = 5;
  const IMAGE_VIEWER_SCALE_STEP = 0.25;
  const FEED_ITEM_SELECTOR = 'a.hb-cpt__bbs-list-content[href*="/app/bbs/link/"], a.hb-cpt__bbs-content[href*="/app/bbs/link/"]';
  const LINK_AWARD_BUTTON_SELECTOR = ".content-list__like, .bbs-new-style-bottom__like";
  const LINK_AWARD_COUNT_SELECTOR = ".content-list__like-cnt, .bbs-new-style-bottom__like > span:last-child";
  const API_PATH = "/bbs/app/link/tree";
  const SUB_COMMENT_API_PATH = "/bbs/app/comment/sub/comments";
  const COMMENT_SUPPORT_API_PATH = "/bbs/app/comment/support";
  const COMMENT_CREATE_API_PATH = "/bbs/app/comment/create";
  const COMMENT_UPLOAD_INFO_API_PATH = "/bbs/app/api/qcloud/cos/upload/info/v2";
  const COMMENT_UPLOAD_TOKEN_API_PATH = "/bbs/app/api/qcloud/cos/upload/token/v2";
  const COMMENT_UPLOAD_CALLBACK_API_PATH = "/bbs/app/api/qcloud/cos/upload/callback/v2";
  const LINK_AWARD_API_PATH = "/bbs/app/profile/award/link";
  const FAVOUR_LIST_API_PATH = "/bbs/web/profile/favours";
  const FAVOUR_TOGGLE_API_PATH = "/bbs/app/link/favour";
  const MESSAGE_API_PATH = "/bbs/app/user/message";
  const EMOJI_API_PATH = "/bbs/app/api/emojis/list";
  const FEEDS_API_PATH = "/bbs/app/feeds";
  const PROFILE_EVENTS_API_PATH = "/bbs/app/profile/events";
  const SEARCH_WELCOME_API_PATH = "/bbs/app/api/search/welcome_page/v2";
  const API_ORIGIN = "https://api.xiaoheihe.cn";
  const WORKSHOP_API_ORIGIN = "https://workshopapi.xiaoheihe.cn";
  const COMMENT_PAGE_LIMIT = 20;
  const SUB_COMMENT_PAGE_LIMIT = 20;
  const COMMENT_REPLY_TEXT_MAX_LENGTH = 1000;
  const COMMENT_REPLY_IMAGE_MAX_COUNT = 9;
  const POST_COMMENT_TARGET_ID = "__post__";
  const COMMENT_IDENTITY_RETRY_DELAY = 1000;
  const SUMMARY_COMMENT_LIMIT = 10;
  const IDENTITY_COOKIE_NAMES = ["heybox_id", "user_heybox_id"];
  const CAPTURED_API_PARAM_KEYS = [
    "os_type",
    "app",
    "client_type",
    "version",
    "web_version",
    "x_client_type",
    "x_client_version",
    "x_app",
    "heybox_id",
    "x_os_type",
    "device_info",
    "device_id"
  ];

  const commentCache = new Map();
  const emojiCache = new Map();
  const userLevelCache = new Map();
  const aiSummaryCache = new Map();
  const aiSummaryChatSending = new Set();
  const blockedKeywordHitKeys = new Set();
  const linkPageCommentTimeCache = new WeakMap();
  const capturedApiParams = {};
  let hideCyComments = false;
  let commentPreviewSort = COMMENT_PREVIEW_SORTS.DEFAULT;
  let videoPostsBlocked = false;
  let blockedKeywords = [];
  let levelFilters = normalizeLevelFilters({});
  let aiSettings = normalizeAiSettings();
  let uiState = normalizeUiState();
  let feedLayoutSettings = normalizeFeedLayoutSettings();
  let feedLayoutPreviewFrame = 0;
  let emojiUsageStats = normalizeEmojiUsageStats();
  const aiConnectionStatus = {
    ai: { state: "idle", fingerprint: "" }
  };
  let useLegacyLocalSettingsSync = true;
  const aiPendingRequests = new Map();
  let activeBlockedKeywordScope = BLOCKED_KEYWORD_SCOPES.FEED;
  let activeSettingsTab = SETTINGS_TABS.GENERAL;
  let hotSearchPromise = null;
  let hotSearchDisabled = false;
  let similarContentDisabled = false;
  let recommendedCommunitiesDisabled = false;
  let leftMenuOriginalPosition = null;
  let emojiPromise = null;
  let scheduled = false;
  let handlingPage = false;
  let lastHandledLinkPagePath = "";
  let savedScrollY = null;
  let linkPageFilterRefreshTimer = null;
  let previewObserver = null;
  let rowResizeObserver = null;
  let topMenuOutsideClickBound = false;
  let hotSearchSidebarOutsideClickBound = false;
  let settingsPanelOutsideClickBound = false;
  let messagePopoverOutsideClickBound = false;
  let favoriteEntryClickBound = false;
  let favoriteEntryLastPointerHandledAt = 0;
  let favoritePopoverOutsideClickBound = false;
  let browseHistoryEntryClickBound = false;
  let browseHistoryEntryLastPointerHandledAt = 0;
  let browseHistoryPopoverOutsideClickBound = false;
  let favoriteSearchTimer = null;
  let favoriteBrowserRequestToken = 0;
  let favoriteFoldersCache = null;
  let favoriteAllItemsPromise = null;
  let favoriteInitialItemsPromise = null;
  const favoriteRemovingIds = new Set();
  let favoriteDialogOutsideClickBound = false;
  let headerToastTimer = null;
  let browseHistoryReady = false;
  let browseHistoryPromptRecordPath = "";
  let browseHistoryRecordTimer = null;
  let headerMessageClickBound = false;
  let headerSearchHistoryOutsideClickBound = false;
  let headerMoreMenuOutsideClickBound = false;
  let feedAiCaptureBound = false;
  let feedAwardCaptureBound = false;
  let feedUnfavouriteCaptureBound = false;
  let feedImageCaptureBound = false;
  let heyboxWebLinkCaptureBound = false;
  let homeFeedFocusRefreshGuardBound = false;
  let topicSearchCaptureBound = false;
  let topicBlockContextMenuBound = false;
  let imageViewerKeydownBound = false;
  let replyEmojiOutsideClickBound = false;
  let activeReplyEmojiForm = null;
  const messagePopoverState = {
    activeTab: "reply",
    tabs: {
      reply: { messages: [], offset: 0, hasMore: true, loading: false },
      award: { messages: [], offset: 0, hasMore: true, loading: false }
    }
  };
  // 收藏浏览器：tab 为“内容 / 收藏夹 / CY”三个标签；
  // 收藏夹标签内部再用 folderView 区分目录层（list）和某个分夹的内容层（items）。
  const favoriteBrowserState = {
    tab: FAVORITE_TAB_IDS.CONTENT,
    folderView: "list",
    folderId: "",
    folderName: "",
    query: "",
    folders: [],
    items: [],
    offset: 0,
    hasMore: true,
    loading: false,
    searching: false,
    foldersLoading: false,
    error: "",
    loaded: false,
    foldersLoaded: false,
    foldersScrollTop: 0,
    dialogOpen: false,
    dialogName: "",
    dialogError: "",
    dialogSubmitting: false,
    dialogUnsupported: false,
    dialogFocusPending: false,
    cy: {
      loaded: false,
      loading: false,
      error: "",
      unsupported: false,
      items: []
    }
  };
  // 收藏接口返回的帖子缓存；complete 表示已经翻到最后一页，搜索只依赖它。
  const favoriteItemStore = {
    items: [],
    offset: 0,
    complete: false,
    truncatedByLimit: false,
    loading: false
  };
  const browseHistoryState = {
    items: [],
    loading: false,
    error: ""
  };
  let browseHistoryItems = [];
  const pageScrollLockOwners = new Set();
  let pageScrollLockState = null;
  let activeImageViewerImages = [];
  let activeImageViewerIndex = 0;
  let imageViewerScale = 1;
  let imageViewerRotation = 0;
  let imageViewerOffsetX = 0;
  let imageViewerOffsetY = 0;
  let imageViewerDragState = null;
  let imageViewerLoadToken = 0;
  const imageViewerPreloadCache = new Map();

  function isEnhancedPage() {
    return ["xiaoheihe.cn", "www.xiaoheihe.cn"].includes(window.location.hostname)
      && ENHANCED_PATH_PREFIXES.some((prefix) => window.location.pathname.startsWith(prefix));
  }

  function isLinkPage() {
    return Boolean(getCurrentLinkId());
  }

  function getCurrentLinkId() {
    return getLinkIdFromUrl(window.location.href);
  }

  function getLinkIdFromUrl(value) {
    try {
      const url = new URL(value, window.location.href);
      return url.pathname.match(LINK_PATH_REGEXP)?.[1] || "";
    } catch {
      return "";
    }
  }

  function isSearchPage() {
    return window.location.pathname.startsWith("/app/search");
  }

  function isUserFavourPage() {
    return window.location.pathname.startsWith("/app/user/favour");
  }

  function isCommunityHomePage() {
    return window.location.pathname === "/app/bbs/home"
      || window.location.pathname === "/app/bbs/home/";
  }

  function clampFeedLayoutValue(value, min, max, fallback) {
    const parsed = Number.parseInt(value, 10);
    return Math.min(max, Math.max(min, Number.isFinite(parsed) ? parsed : fallback));
  }

  function normalizeFeedLayout(layout) {
    return {
      totalWidth: clampFeedLayoutValue(
        layout?.totalWidth,
        FEED_LAYOUT_TOTAL_WIDTH_MIN,
        FEED_LAYOUT_TOTAL_WIDTH_MAX,
        DEFAULT_FEED_LAYOUT.totalWidth
      ),
      postWidth: clampFeedLayoutValue(
        layout?.postWidth,
        FEED_LAYOUT_POST_WIDTH_MIN,
        FEED_LAYOUT_POST_WIDTH_MAX,
        DEFAULT_FEED_LAYOUT.postWidth
      )
    };
  }

  function normalizeFeedLayoutSettings(settings) {
    if (settings?.totalWidth !== undefined || settings?.postWidth !== undefined) {
      return normalizeFeedLayout(settings);
    }
    return normalizeFeedLayout(settings?.home);
  }

  function applyFeedLayoutSettings() {
    const layout = feedLayoutSettings;
    const commentRatio = (100 - layout.postWidth) / 100;
    const root = document.documentElement;
    root.style.setProperty("--better-feed-total-width", `${layout.totalWidth}vw`);
    root.style.setProperty("--better-feed-half-width", `${layout.totalWidth / 2}vw`);
    root.style.setProperty("--better-feed-post-column", `${layout.postWidth}fr`);
    root.style.setProperty("--better-feed-comment-column", `${100 - layout.postWidth}fr`);
    root.style.setProperty("--better-feed-detail-total-width", `${layout.totalWidth}%`);
    root.style.setProperty("--better-feed-detail-inset", `${(100 - layout.totalWidth) / 2}%`);
    root.style.setProperty(
      "--better-feed-detail-comment-width",
      `calc(${layout.totalWidth * commentRatio}% - ${16 * commentRatio}px)`
    );
  }

  function updateFeedLayoutSetting(nextLayout, options = {}) {
    feedLayoutSettings = normalizeFeedLayoutSettings({
      ...feedLayoutSettings,
      ...nextLayout
    });
    applyFeedLayoutSettings();
    if (options.persist !== false) {
      saveLocalSettings({
        [FEED_LAYOUT_SETTINGS_STORAGE_KEY]: feedLayoutSettings
      });
    }
    if (options.render === true) {
      renderSettingsPanel();
    }
  }

  function syncFeedLayoutSettings(savedSettings) {
    const normalizedSettings = normalizeFeedLayoutSettings(savedSettings);
    if (JSON.stringify(normalizedSettings) === JSON.stringify(feedLayoutSettings)) {
      applyFeedLayoutSettings();
      return;
    }
    feedLayoutSettings = normalizedSettings;
    applyFeedLayoutSettings();
    if (activeSettingsTab === SETTINGS_TABS.GENERAL) {
      renderSettingsPanel();
    }
  }

  function captureInlineStyle(element, property) {
    return {
      value: element.style.getPropertyValue(property),
      priority: element.style.getPropertyPriority(property)
    };
  }

  function restoreInlineStyle(element, property, savedStyle) {
    if (savedStyle?.value) {
      element.style.setProperty(property, savedStyle.value, savedStyle.priority || "");
      return;
    }
    element.style.removeProperty(property);
  }

  function lockPageScroll(owner) {
    if (!owner || pageScrollLockOwners.has(owner) || !document.body) {
      return;
    }

    pageScrollLockOwners.add(owner);
    if (pageScrollLockState) {
      return;
    }

    const root = document.documentElement;
    const body = document.body;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const scrollbarWidth = Math.max(0, window.innerWidth - root.clientWidth);
    pageScrollLockState = {
      scrollX,
      scrollY,
      rootOverflow: captureInlineStyle(root, "overflow"),
      bodyStyles: Object.fromEntries([
        "overflow",
        "position",
        "top",
        "left",
        "right",
        "width",
        "padding-right"
      ].map((property) => [property, captureInlineStyle(body, property)]))
    };

    root.style.setProperty("overflow", "hidden", "important");
    body.style.setProperty("overflow", "hidden", "important");
    body.style.setProperty("position", "fixed", "important");
    body.style.setProperty("top", `${-scrollY}px`, "important");
    body.style.setProperty("left", `${-scrollX}px`, "important");
    body.style.setProperty("right", "0", "important");
    body.style.setProperty("width", "100%", "important");
    if (scrollbarWidth > 0) {
      const paddingRight = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.setProperty("padding-right", `${paddingRight + scrollbarWidth}px`, "important");
    }
  }

  function unlockPageScroll(owner) {
    pageScrollLockOwners.delete(owner);
    if (pageScrollLockOwners.size || !pageScrollLockState || !document.body) {
      return;
    }

    const savedState = pageScrollLockState;
    pageScrollLockState = null;
    restoreInlineStyle(document.documentElement, "overflow", savedState.rootOverflow);
    Object.entries(savedState.bodyStyles).forEach(([property, savedStyle]) => {
      restoreInlineStyle(document.body, property, savedStyle);
    });
    window.scrollTo(savedState.scrollX, savedState.scrollY);
    window.requestAnimationFrame(() => {
      if (!pageScrollLockState) {
        window.scrollTo(savedState.scrollX, savedState.scrollY);
      }
    });
  }

  function parseEventDetail(detail) {
    if (typeof detail !== "string") {
      return detail || {};
    }

    try {
      return JSON.parse(detail) || {};
    } catch {
      return {};
    }
  }

  function stringifyEventDetail(detail) {
    return JSON.stringify(detail || {});
  }

  function readLegacyHideCyCommentsState() {
    try {
      const savedValue = localStorage.getItem(HIDE_CY_COMMENTS_STORAGE_KEY);
      return savedValue === "1" || savedValue === "true";
    } catch {
      return false;
    }
  }

  function hasLegacyLocalStorageValue(key) {
    try {
      return localStorage.getItem(key) !== null;
    } catch {
      return false;
    }
  }

  function writeHideCyCommentsState(isHidden) {
    saveLocalSettings({
      [HIDE_CY_COMMENTS_STORAGE_KEY]: isHidden
    });
  }

  function syncHideCyCommentsState(savedState) {
    const normalizedState = savedState === true || savedState === "1" || savedState === "true";
    if (normalizedState === hideCyComments) {
      syncCyToggleControls();
      return;
    }

    hideCyComments = normalizedState;
    syncCyToggleControls();
    refreshAllCommentFilters();
  }

  function syncLegacyHideCyCommentsState() {
    const savedState = readLegacyHideCyCommentsState();
    if (savedState === hideCyComments) {
      syncCyToggleControls();
      return;
    }

    hideCyComments = savedState;
    syncCyToggleControls();
    refreshAllCommentFilters();
  }

  function syncVideoPostsBlockedState(savedState) {
    const normalizedState = savedState === true || savedState === "1" || savedState === "true";
    if (normalizedState === videoPostsBlocked) {
      return;
    }

    videoPostsBlocked = normalizedState;
    renderSettingsPanel();
    refreshAllKeywordFilters();
  }

  function normalizeCommentPreviewSort(sort) {
    return Object.values(COMMENT_PREVIEW_SORTS).includes(sort)
      ? sort
      : COMMENT_PREVIEW_SORTS.DEFAULT;
  }

  function writeCommentPreviewSortState(sort) {
    saveLocalSettings({
      [COMMENT_PREVIEW_SORT_STORAGE_KEY]: normalizeCommentPreviewSort(sort)
    });
  }

  function syncCommentPreviewSortState(savedState) {
    const normalizedSort = normalizeCommentPreviewSort(savedState);
    if (normalizedSort === commentPreviewSort) {
      syncCommentSortControls();
      return;
    }

    commentPreviewSort = normalizedSort;
    syncCommentSortControls();
    refreshAllCommentFilters();
  }

  function normalizeEmojiUsageStats(value) {
    if (!value || typeof value !== "object") {
      return {};
    }

    return Object.entries(value).reduce((result, [token, count]) => {
      const normalizedToken = String(token || "").trim();
      const normalizedCount = Math.max(0, Number.parseInt(count, 10) || 0);
      if (normalizedToken && normalizedCount) {
        result[normalizedToken] = normalizedCount;
      }
      return result;
    }, {});
  }

  function persistEmojiUsageStats() {
    saveLocalSettings({
      [COMMENT_EMOJI_USAGE_STORAGE_KEY]: normalizeEmojiUsageStats(emojiUsageStats)
    });
  }

  function syncEmojiUsageStats(savedStats) {
    emojiUsageStats = normalizeEmojiUsageStats(savedStats);
  }

  function normalizeBlockedKeyword(keyword) {
    return String(keyword || "").trim();
  }

  function normalizeBlockedKeywordScope(scope) {
    if (scope === "content" || scope === "topic") {
      return BLOCKED_KEYWORD_SCOPES.FEED;
    }

    return Object.values(BLOCKED_KEYWORD_SCOPES).includes(scope)
      ? scope
      : BLOCKED_KEYWORD_SCOPES.COMMENT;
  }

  function normalizeBlockedKeywords(keywords) {
    const seen = new Set();
    return (Array.isArray(keywords) ? keywords : [])
      .map((item) => {
        const keyword = normalizeBlockedKeyword(typeof item === "string" ? item : item?.keyword);
        const count = Math.max(0, Number.parseInt(typeof item === "object" && item ? item.count : 0, 10) || 0);
        const scope = normalizeBlockedKeywordScope(typeof item === "object" && item ? item.scope : null);
        return { keyword, count, scope };
      })
      .filter((item) => {
        const key = `${item.scope}:${item.keyword.toLowerCase()}`;
        if (!item.keyword || seen.has(key)) {
          return false;
        }
        seen.add(key);
        return true;
      });
  }

  function serializeBlockedKeywordsState() {
    return blockedKeywords.map((item) => ({
      keyword: item.keyword,
      count: Math.max(0, Number.parseInt(item.count, 10) || 0),
      scope: normalizeBlockedKeywordScope(item.scope)
    }));
  }

  function persistBlockedKeywordsState() {
    saveLocalSettings({
      [BLOCKED_KEYWORDS_STORAGE_KEY]: serializeBlockedKeywordsState()
    });
  }

  function readLegacyBlockedKeywordsState() {
    try {
      return normalizeBlockedKeywords(JSON.parse(localStorage.getItem(BLOCKED_KEYWORDS_STORAGE_KEY) || "[]"));
    } catch {
      return [];
    }
  }

  function writeBlockedKeywordsState(keywords) {
    blockedKeywords = normalizeBlockedKeywords(keywords);
    persistBlockedKeywordsState();
  }

  function createDefaultLevelFilter() {
    return {
      enabled: false,
      maxLevel: LEVEL_FILTER_MIN
    };
  }

  function normalizeLevelFilter(filter) {
    const normalized = createDefaultLevelFilter();
    if (!filter || typeof filter !== "object") {
      return normalized;
    }

    const maxLevel = Number.parseInt(filter.maxLevel, 10);
    normalized.enabled = filter.enabled === true || filter.enabled === "1" || filter.enabled === "true";
    normalized.maxLevel = Math.min(LEVEL_FILTER_MAX, Math.max(LEVEL_FILTER_MIN, Number.isFinite(maxLevel) ? maxLevel : LEVEL_FILTER_MIN));
    return normalized;
  }

  function normalizeLevelFilters(filters) {
    return Object.values(BLOCKED_KEYWORD_SCOPES).reduce((result, scope) => {
      result[scope] = normalizeLevelFilter(filters?.[scope]);
      return result;
    }, {});
  }

  function normalizeUiState(state) {
    return {
      aiConnectionConfigOpen: state?.aiConnectionConfigOpen !== false,
      aiPromptSettingsOpen: state?.aiPromptSettingsOpen === true,
      aiSummaryWindowLeft: state?.aiSummaryWindowLeft !== null
        && state?.aiSummaryWindowLeft !== undefined
        && Number.isFinite(Number(state.aiSummaryWindowLeft))
        ? Math.max(0, Number(state.aiSummaryWindowLeft))
        : null,
      aiSummaryWindowTop: state?.aiSummaryWindowTop !== null
        && state?.aiSummaryWindowTop !== undefined
        && Number.isFinite(Number(state.aiSummaryWindowTop))
        ? Math.max(0, Number(state.aiSummaryWindowTop))
        : null
    };
  }

  function persistUiState() {
    saveLocalSettings({
      [UI_STATE_STORAGE_KEY]: uiState
    });
  }

  function setConnectionConfigOpen(isOpen) {
    uiState = normalizeUiState({
      ...uiState,
      aiConnectionConfigOpen: Boolean(isOpen)
    });
    persistUiState();
  }

  function syncUiState(savedState) {
    const normalizedState = normalizeUiState(savedState);
    if (JSON.stringify(normalizedState) === JSON.stringify(uiState)) {
      return;
    }
    uiState = normalizedState;
    renderSettingsPanel();
  }

  function readLegacyLevelFiltersState() {
    try {
      return normalizeLevelFilters(JSON.parse(localStorage.getItem(LEVEL_FILTERS_STORAGE_KEY) || "{}"));
    } catch {
      return normalizeLevelFilters({});
    }
  }


  function isAiFeatureEnabled() {
    return aiSettings.enabled;
  }

  function isAiConfigured() {
    return Boolean(aiSettings.baseUrl && aiSettings.model);
  }

  function persistLevelFiltersState() {
    saveLocalSettings({
      [LEVEL_FILTERS_STORAGE_KEY]: levelFilters
    });
  }

  function writeLevelFilterState(scope, nextFilter, options = {}) {
    const normalizedScope = normalizeBlockedKeywordScope(scope);
    levelFilters = normalizeLevelFilters({
      ...levelFilters,
      [normalizedScope]: {
        ...levelFilters[normalizedScope],
        ...nextFilter
      }
    });
    if (options.persist !== false) {
      persistLevelFiltersState();
    }
  }

  function syncLevelFiltersState(savedFilters) {
    const normalizedFilters = normalizeLevelFilters(savedFilters);
    if (JSON.stringify(normalizedFilters) === JSON.stringify(levelFilters)) {
      return;
    }

    levelFilters = normalizedFilters;
    renderSettingsPanel();
    refreshAllKeywordFilters();
  }

  function syncLegacyLevelFiltersState() {
    const savedFilters = readLegacyLevelFiltersState();
    if (JSON.stringify(savedFilters) === JSON.stringify(levelFilters)) {
      renderSettingsPanel();
      return;
    }

    levelFilters = savedFilters;
    renderSettingsPanel();
    refreshAllKeywordFilters();
  }

  function syncBlockedKeywordsState(savedKeywords) {
    const normalizedKeywords = normalizeBlockedKeywords(savedKeywords);
    if (JSON.stringify(normalizedKeywords) === JSON.stringify(blockedKeywords)) {
      return;
    }

    blockedKeywords = normalizedKeywords;
    renderSettingsPanel();
    refreshAllKeywordFilters();
  }

  function syncLegacyBlockedKeywordsState() {
    const savedKeywords = readLegacyBlockedKeywordsState();
    if (JSON.stringify(savedKeywords) === JSON.stringify(blockedKeywords)) {
      return;
    }

    blockedKeywords = savedKeywords;
    renderSettingsPanel();
    refreshAllKeywordFilters();
  }

  function saveLocalSettings(values) {
    window.dispatchEvent(new CustomEvent(LOCAL_SETTINGS_SAVE_EVENT, {
      detail: stringifyEventDetail({
        values
      })
    }));
  }

  function requestLocalSettingsState(timeout = 1200) {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        window.removeEventListener(LOCAL_SETTINGS_RESPONSE_EVENT, handleResponse);
        resolve({
          ok: false,
          values: {},
          keysPresent: {}
        });
      }, timeout);

      function handleResponse(event) {
        const detail = parseEventDetail(event.detail);
        if (detail.id !== id) {
          return;
        }

        window.clearTimeout(timer);
        window.removeEventListener(LOCAL_SETTINGS_RESPONSE_EVENT, handleResponse);
        resolve(detail);
      }

      window.addEventListener(LOCAL_SETTINGS_RESPONSE_EVENT, handleResponse);
      window.dispatchEvent(new CustomEvent(LOCAL_SETTINGS_REQUEST_EVENT, {
        detail: stringifyEventDetail({
          id,
          keys: LOCAL_SETTINGS_STORAGE_KEYS
        })
      }));
    });
  }

  function applyLocalSettingsValues(values = {}) {
    hideCyComments = values[HIDE_CY_COMMENTS_STORAGE_KEY] === true
      || values[HIDE_CY_COMMENTS_STORAGE_KEY] === "1"
      || values[HIDE_CY_COMMENTS_STORAGE_KEY] === "true";
    blockedKeywords = normalizeBlockedKeywords(values[BLOCKED_KEYWORDS_STORAGE_KEY]);
    levelFilters = normalizeLevelFilters(values[LEVEL_FILTERS_STORAGE_KEY]);
    commentPreviewSort = normalizeCommentPreviewSort(values[COMMENT_PREVIEW_SORT_STORAGE_KEY]);
    videoPostsBlocked = values[VIDEO_POSTS_BLOCKED_STORAGE_KEY] === true
      || values[VIDEO_POSTS_BLOCKED_STORAGE_KEY] === "1"
      || values[VIDEO_POSTS_BLOCKED_STORAGE_KEY] === "true";
    uiState = normalizeUiState(values[UI_STATE_STORAGE_KEY]);
    emojiUsageStats = normalizeEmojiUsageStats(values[COMMENT_EMOJI_USAGE_STORAGE_KEY]);
    feedLayoutSettings = normalizeFeedLayoutSettings(values[FEED_LAYOUT_SETTINGS_STORAGE_KEY]);
    hotSearchDisabled = values[HOT_SEARCH_DISABLED_STORAGE_KEY] === true;
    similarContentDisabled = values[SIMILAR_CONTENT_DISABLED_STORAGE_KEY] === true;
    recommendedCommunitiesDisabled = values[RECOMMENDED_COMMUNITIES_DISABLED_STORAGE_KEY] === true;
    browseHistoryReady = true;
    syncBrowseHistoryState(values[BROWSE_HISTORY_STORAGE_KEY]);
    applyFeedLayoutSettings();
  }

  async function loadLocalSettingsState() {
    let response = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      response = await requestLocalSettingsState(1200 + attempt * 800);
      if (response?.ok) {
        break;
      }
    }

    const values = response?.ok ? (response.values || {}) : {};
    const keysPresent = response?.ok ? (response.keysPresent || {}) : {};
    const nextValues = {};
    const migrationValues = {};
    useLegacyLocalSettingsSync = !response?.ok;

    if (keysPresent[HIDE_CY_COMMENTS_STORAGE_KEY]) {
      nextValues[HIDE_CY_COMMENTS_STORAGE_KEY] = values[HIDE_CY_COMMENTS_STORAGE_KEY];
    } else if (hasLegacyLocalStorageValue(HIDE_CY_COMMENTS_STORAGE_KEY)) {
      nextValues[HIDE_CY_COMMENTS_STORAGE_KEY] = readLegacyHideCyCommentsState();
      migrationValues[HIDE_CY_COMMENTS_STORAGE_KEY] = nextValues[HIDE_CY_COMMENTS_STORAGE_KEY];
    } else {
      nextValues[HIDE_CY_COMMENTS_STORAGE_KEY] = false;
    }

    if (keysPresent[BLOCKED_KEYWORDS_STORAGE_KEY]) {
      nextValues[BLOCKED_KEYWORDS_STORAGE_KEY] = normalizeBlockedKeywords(values[BLOCKED_KEYWORDS_STORAGE_KEY]);
    } else if (hasLegacyLocalStorageValue(BLOCKED_KEYWORDS_STORAGE_KEY)) {
      nextValues[BLOCKED_KEYWORDS_STORAGE_KEY] = readLegacyBlockedKeywordsState();
      migrationValues[BLOCKED_KEYWORDS_STORAGE_KEY] = nextValues[BLOCKED_KEYWORDS_STORAGE_KEY];
    } else {
      nextValues[BLOCKED_KEYWORDS_STORAGE_KEY] = [];
    }

    if (keysPresent[LEVEL_FILTERS_STORAGE_KEY]) {
      nextValues[LEVEL_FILTERS_STORAGE_KEY] = normalizeLevelFilters(values[LEVEL_FILTERS_STORAGE_KEY]);
    } else if (hasLegacyLocalStorageValue(LEVEL_FILTERS_STORAGE_KEY)) {
      nextValues[LEVEL_FILTERS_STORAGE_KEY] = readLegacyLevelFiltersState();
      migrationValues[LEVEL_FILTERS_STORAGE_KEY] = nextValues[LEVEL_FILTERS_STORAGE_KEY];
    } else {
      nextValues[LEVEL_FILTERS_STORAGE_KEY] = normalizeLevelFilters({});
    }

    if (keysPresent[COMMENT_PREVIEW_SORT_STORAGE_KEY]) {
      nextValues[COMMENT_PREVIEW_SORT_STORAGE_KEY] = normalizeCommentPreviewSort(values[COMMENT_PREVIEW_SORT_STORAGE_KEY]);
    } else {
      nextValues[COMMENT_PREVIEW_SORT_STORAGE_KEY] = COMMENT_PREVIEW_SORTS.DEFAULT;
    }

    nextValues[VIDEO_POSTS_BLOCKED_STORAGE_KEY] = keysPresent[VIDEO_POSTS_BLOCKED_STORAGE_KEY]
      ? values[VIDEO_POSTS_BLOCKED_STORAGE_KEY] === true
        || values[VIDEO_POSTS_BLOCKED_STORAGE_KEY] === "1"
        || values[VIDEO_POSTS_BLOCKED_STORAGE_KEY] === "true"
      : false;

    nextValues[UI_STATE_STORAGE_KEY] = keysPresent[UI_STATE_STORAGE_KEY]
      ? normalizeUiState(values[UI_STATE_STORAGE_KEY])
      : normalizeUiState();
    nextValues[COMMENT_EMOJI_USAGE_STORAGE_KEY] = keysPresent[COMMENT_EMOJI_USAGE_STORAGE_KEY]
      ? normalizeEmojiUsageStats(values[COMMENT_EMOJI_USAGE_STORAGE_KEY])
      : {};
    nextValues[FEED_LAYOUT_SETTINGS_STORAGE_KEY] = keysPresent[FEED_LAYOUT_SETTINGS_STORAGE_KEY]
      ? normalizeFeedLayoutSettings(values[FEED_LAYOUT_SETTINGS_STORAGE_KEY])
      : normalizeFeedLayoutSettings();
    nextValues[HOT_SEARCH_DISABLED_STORAGE_KEY] = keysPresent[HOT_SEARCH_DISABLED_STORAGE_KEY]
      ? values[HOT_SEARCH_DISABLED_STORAGE_KEY] === true
      : false;
    nextValues[SIMILAR_CONTENT_DISABLED_STORAGE_KEY] = keysPresent[SIMILAR_CONTENT_DISABLED_STORAGE_KEY]
      ? values[SIMILAR_CONTENT_DISABLED_STORAGE_KEY] === true
      : false;
    nextValues[RECOMMENDED_COMMUNITIES_DISABLED_STORAGE_KEY] = keysPresent[RECOMMENDED_COMMUNITIES_DISABLED_STORAGE_KEY]
      ? values[RECOMMENDED_COMMUNITIES_DISABLED_STORAGE_KEY] === true
      : false;
    nextValues[BROWSE_HISTORY_STORAGE_KEY] = keysPresent[BROWSE_HISTORY_STORAGE_KEY]
      ? values[BROWSE_HISTORY_STORAGE_KEY]
      : [];

    applyLocalSettingsValues(nextValues);

    if (Object.keys(migrationValues).length) {
      saveLocalSettings(migrationValues);
    }
  }

  // END src\content\state.js
  // BEGIN src\content\layout-style.js
// 页面布局样式注入。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function injectLayoutStyle() {
    if (document.getElementById(STYLE_ID)) {
      return;
    }

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .${HOME_LAYOUT_CLASS} body,
      .${HOME_LAYOUT_CLASS} #app,
      .${HOME_LAYOUT_CLASS} .app,
      .${HOME_LAYOUT_CLASS} .hb-website__app,
      .${HOME_LAYOUT_CLASS} .hb-page__app,
      .${HOME_LAYOUT_CLASS} .hb-page__app .hb-website__container,
      .${HOME_LAYOUT_CLASS} .hb-page__app .hb-layout__main,
      .${HOME_LAYOUT_CLASS} .hb-page__app .hb-layout-main__container,
      .${HOME_LAYOUT_CLASS} .hb-page__app .hb-layout__content,
      .${HOME_LAYOUT_CLASS} #page-bbs-community,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .content,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .content > main,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .content > main > .list,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .hb-cpt__scroll-list,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .hb-bbs-home,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .bbs-home__content-list,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .bbs-home__content-item {
        box-sizing: border-box !important;
        position: relative !important;
        left: auto !important;
        right: auto !important;
        transform: none !important;
        min-width: 0 !important;
        max-width: 100% !important;
        width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS} .hb-page__app .hb-website__container,
      .${HOME_LAYOUT_CLASS} .hb-page__app .hb-layout__main,
      .${HOME_LAYOUT_CLASS} .hb-page__app .hb-layout-main__container,
      .${HOME_LAYOUT_CLASS} .hb-page__app .hb-layout__content,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .content,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .content > main,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .content > main > .list {
        position: relative !important;
        left: auto !important;
        right: auto !important;
        transform: none !important;
        margin-right: 0 !important;
        margin-left: 0 !important;
        padding-left: clamp(12px, 4vw, 48px) !important;
        padding-right: clamp(12px, 4vw, 48px) !important;
      }

      .${HOME_LAYOUT_CLASS} .hb-page__app .hb-layout__content--left {
        flex: 1 1 0 !important;
        max-width: none !important;
        width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS} .hb-page__app .content,
      .${HOME_LAYOUT_CLASS} .hb-page__app .content > .list,
      .${HOME_LAYOUT_CLASS} .hb-page__app main.list,
      .${HOME_LAYOUT_CLASS} #page-topic-link,
      .${HOME_LAYOUT_CLASS} #page-topic-link .topic-link__content,
      .${HOME_LAYOUT_CLASS} #page-topic-link .topic-link__main,
      .${HOME_LAYOUT_CLASS} #page-topic-link .topic-link__panel {
        box-sizing: border-box !important;
        flex: 1 1 auto !important;
        min-width: 0 !important;
        max-width: none !important;
        width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS} .hb-page__app .hb-layout-main__container--main,
      .${HOME_LAYOUT_CLASS} .hb-view-header .hb-layout-main__container--main,
      .${HOME_LAYOUT_CLASS} .hb-cpt__scroll-list,
      .${HOME_LAYOUT_CLASS} .hb-bbs-home,
      .${HOME_LAYOUT_CLASS} .bbs-home__content-item,
      .${HOME_LAYOUT_CLASS} .bbs-home__content-list,
      .${HOME_LAYOUT_CLASS} .topic-link__item,
      .${HOME_LAYOUT_CLASS} .topic-link__list {
        box-sizing: border-box !important;
        flex: 1 1 auto !important;
        min-width: 0 !important;
        max-width: none !important;
        width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS} .hb-page__app .content > .list,
      .${HOME_LAYOUT_CLASS} .hb-page__app main.list,
      .${HOME_LAYOUT_CLASS} .hb-cpt__scroll-list.hb-bbs-home {
        position: relative !important;
        left: auto !important;
        right: auto !important;
        width: 100% !important;
        max-width: 100% !important;
        transform: none !important;
      }

      .${HOME_LAYOUT_CLASS} #page-topic-link .topic-link__list {
        position: relative !important;
        left: auto !important;
        width: 100% !important;
        max-width: 100% !important;
        transform: none !important;
      }

      .${HOME_LAYOUT_CLASS} #page-topic-link .topic-link__header,
      .${HOME_LAYOUT_CLASS} #page-topic-link .topic-link__filter-row {
        box-sizing: border-box !important;
        width: 100% !important;
        max-width: 100% !important;
        margin-right: 0 !important;
        margin-left: 0 !important;
      }

      .${HOME_LAYOUT_CLASS} .hb-cpt__scroll-list.hb-bbs-home,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .hb-cpt__scroll-list.hb-bbs-home {
        position: relative !important;
        left: calc(50% - 50vw) !important;
        width: var(--better-feed-total-width, 92vw) !important;
        max-width: calc(100vw - 24px) !important;
        flex: 0 1 var(--better-feed-total-width, 92vw) !important;
        margin-right: 0 !important;
        margin-left: max(12px, calc(50vw - var(--better-feed-half-width, 46vw))) !important;
        transform: none !important;
      }

      .${HOME_LAYOUT_CLASS} .hb-cpt__scroll-list.hb-bbs-home > .bbs-home__topic-list-wrapper,
      .${HOME_LAYOUT_CLASS} .hb-cpt__scroll-list.hb-bbs-home > .bbs-home__content-list {
        position: relative !important;
        left: auto !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        flex: 0 0 auto !important;
        margin-right: 0 !important;
        margin-left: 0 !important;
        transform: none !important;
      }

      .${HOME_LAYOUT_CLASS} #page-bbs-list > .content > .list {
        box-sizing: border-box !important;
        position: relative !important;
        left: calc(50% - 50vw) !important;
        width: var(--better-feed-total-width, 92vw) !important;
        min-width: 0 !important;
        max-width: calc(100vw - 24px) !important;
        flex: 0 1 var(--better-feed-total-width, 92vw) !important;
        margin-right: 0 !important;
        margin-left: max(12px, calc(50vw - var(--better-feed-half-width, 46vw))) !important;
        transform: none !important;
      }

      .${HOME_LAYOUT_CLASS} #page-bbs-list > .content > .list > .hb-search-result,
      .${HOME_LAYOUT_CLASS} #page-bbs-list .search-result__list.general {
        box-sizing: border-box !important;
        position: relative !important;
        left: auto !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        flex: 0 1 100% !important;
        margin-right: 0 !important;
        margin-left: 0 !important;
        transform: none !important;
      }

      .${HOME_LAYOUT_CLASS} #page-bbs-list .hb-search-result .search-result__tab-header {
        box-sizing: border-box !important;
        position: relative !important;
        top: auto !important;
        right: auto !important;
        bottom: auto !important;
        left: auto !important;
        z-index: 1;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        margin: 0 0 14px !important;
        transform: none !important;
      }

      .${HOME_LAYOUT_CLASS} #page-bbs-list .hb-search-result .search-result__tab-header .hb-cpt__pagination-outer,
      .${HOME_LAYOUT_CLASS} #page-bbs-list .hb-search-result .search-result__tab-header .hb-cpt__pagination-inner {
        box-sizing: border-box !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS} .hb-cpt__scroll-list.hb-bbs-home,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .hb-cpt__scroll-list.hb-bbs-home,
      .${HOME_LAYOUT_CLASS} #page-bbs-list > .content > .list {
        flex-shrink: 0 !important;
      }

      .${HOME_LAYOUT_CLASS} .bbs-home__topic-list-wrapper,
      .${HOME_LAYOUT_CLASS} .bbs-home__topic-list,
      .${HOME_LAYOUT_CLASS} .bbs-home__topic-list .hb-cpt__pagination-outer {
        min-width: 0 !important;
        max-width: 100% !important;
        width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS} .bbs-home__topic-list .hb-cpt__pagination-inner {
        display: flex !important;
        min-width: 0 !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        scrollbar-width: none;
      }

      .${HOME_LAYOUT_CLASS} .bbs-home__topic-list .hb-cpt__pagination-inner::-webkit-scrollbar {
        display: none;
      }

      .${HOME_LAYOUT_CLASS} .bbs-community__search-module {
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS} #page-bbs-community::before,
      .${HOME_LAYOUT_CLASS} #page-topic-link::before,
      .${HOME_LAYOUT_CLASS} #page-bbs-list::before {
        content: none !important;
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS} #page-bbs-community .list::before,
      .${HOME_LAYOUT_CLASS} #page-bbs-list > .content > .list::before {
        content: none !important;
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS} .bbs-home__topic-item {
        flex: 0 0 auto !important;
      }

      .${HOME_LAYOUT_CLASS} .hb-layout__content--right,
      .${HOME_LAYOUT_CLASS} .cpt-right-side,
      .${HOME_LAYOUT_CLASS} .bbs-community-hot-topic,
      .${HOME_LAYOUT_CLASS} .hot-search,
      .${HOME_LAYOUT_CLASS} .right-side-default.default-content,
      .${HOME_LAYOUT_CLASS} .hb-layout__content > [class*="right"],
      .${HOME_LAYOUT_CLASS} .hb-layout__content > [class*="side"],
      .${HOME_LAYOUT_CLASS} .hb-layout-main__container--left:empty,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .cpt-right-side,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .cpt-right-side.right,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .right-side-default,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .right-side-default.default-content,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .dynamic-content,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .bbs-community-hot-topic,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .qr-section,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .app-links,
      .${HOME_LAYOUT_CLASS} #page-bbs-community .footer-info {
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS} .hb-website__container > .hb-layout-main__container--left,
      .${HOME_LAYOUT_CLASS} .hb-layout__main > .hb-layout-main__container--left:has(.hb-websit__left-section),
      .${HOME_LAYOUT_CLASS} .hb-page__app .hb-layout-main__container--left:has(.hb-websit__left-section) {
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS} .${TOP_MENU_CLASS} {
        box-sizing: border-box;
        display: flex;
        position: relative;
        flex: 0 0 auto;
        min-width: 0;
        margin: 0 10px 0 0;
        order: -1;
      }

      .${HOME_LAYOUT_CLASS} .${TOP_MENU_TOGGLE_CLASS} {
        box-sizing: border-box;
        display: inline-flex;
        width: 36px;
        height: 36px;
        align-items: center;
        justify-content: center;
        border: 0;
        border-radius: 8px;
        background: #f3f4f5;
        color: #14191e;
        cursor: pointer;
        font-size: 20px;
      }

      .${HOME_LAYOUT_CLASS} .${TOP_MENU_TOGGLE_CLASS}:hover {
        background: #eceff2;
      }

      .${FAVORITE_ENTRY_CLASS} {
        box-sizing: border-box;
        display: inline-flex;
        position: relative;
        width: 36px;
        min-width: 36px;
        height: 36px;
        align-items: center;
        justify-content: center;
        margin-left: 6px;
        padding: 0;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: #14191e;
        cursor: pointer;
        font-size: 18px;
        font-weight: 600;
        line-height: 1;
        text-decoration: none;
        white-space: nowrap;
        transition: background 0.16s ease, color 0.16s ease;
      }

      .${FAVORITE_ENTRY_CLASS}:hover {
        background: #eceff2;
        color: #000;
      }

      .${FAVORITE_ENTRY_CLASS}[aria-expanded="true"] {
        background: #eceff2;
        color: #000;
      }

      .${FAVORITE_ENTRY_CLASS} .better-xiaoheihe-favorite-entry__icon {
        width: 18px;
        height: 18px;
        display: block;
        fill: currentColor;
      }

      .${HEADER_SEARCH_CLASS} {
        box-sizing: border-box;
        display: inline-flex;
        width: clamp(180px, 24vw, 320px);
        height: 36px;
        position: relative;
        min-width: 0;
        align-items: center;
        gap: 6px;
        margin-left: 8px;
        padding: 0 8px 0 12px;
        border: 1px solid #e2e6ea;
        border-radius: 8px;
        background: #f7f8f9;
        color: #14191e;
        transition: border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
      }

      .${HEADER_SEARCH_CLASS}:focus-within {
        border-color: #9dbde0;
        background: #fff;
        box-shadow: 0 0 0 3px rgba(39, 117, 209, 0.12);
      }

      .${HEADER_SEARCH_CLASS} .better-header-search__input {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        height: 100%;
        border: 0;
        outline: 0;
        background: transparent;
        color: #14191e;
        font-size: 13px;
        line-height: 36px;
      }

      .${HEADER_SEARCH_CLASS} .better-header-search__input::placeholder {
        color: #8a9299;
      }

      .${HEADER_SEARCH_CLASS} .better-header-search__submit {
        display: inline-flex;
        width: 24px;
        height: 24px;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        padding: 0;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: #59636e;
        cursor: pointer;
        font-size: 16px;
        line-height: 1;
      }

      .${HEADER_SEARCH_CLASS} .better-header-search__submit:hover {
        background: #e9edf1;
        color: #14191e;
      }

      .${HEADER_SEARCH_CLASS} .${HEADER_SEARCH_HISTORY_CLASS} {
        box-sizing: border-box;
        display: flex;
        position: absolute;
        top: calc(100% + 8px);
        left: 0;
        z-index: 10030;
        width: 100%;
        max-height: 280px;
        flex-direction: column;
        overflow-y: auto;
        padding: 6px;
        border: 1px solid #e4e8ec;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 10px 28px rgba(20, 25, 30, 0.14);
      }

      .${HEADER_SEARCH_CLASS} .${HEADER_SEARCH_HISTORY_CLASS}[hidden] {
        display: none;
      }

      .${HEADER_SEARCH_CLASS} .better-header-search__history-title {
        padding: 3px 8px 6px;
        color: #8a9299;
        font-size: 11px;
        line-height: 16px;
      }

      .${HEADER_SEARCH_CLASS} .better-header-search__history-item {
        display: block;
        width: 100%;
        min-height: 34px;
        overflow: hidden;
        padding: 0 8px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: #26313b;
        cursor: pointer;
        font-size: 13px;
        letter-spacing: 0;
        line-height: 34px;
        text-align: left;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${HEADER_SEARCH_CLASS} .better-header-search__history-item:hover,
      .${HEADER_SEARCH_CLASS} .better-header-search__history-item:focus-visible {
        background: #f1f5f9;
        color: #14191e;
        outline: 0;
      }

      .${HOME_LAYOUT_CLASS} .nav .nav-links {
        overflow: visible !important;
      }

      .${HOME_LAYOUT_CLASS} .nav .nav-links > .${HEADER_MORE_MENU_SOURCE_CLASS} {
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS} .${HEADER_MORE_MENU_CLASS} {
        display: inline-flex;
        position: relative;
        height: 100%;
        align-items: center;
      }

      .${HOME_LAYOUT_CLASS} .${HEADER_MORE_MENU_TOGGLE_CLASS} {
        display: inline-flex;
        height: 36px;
        align-items: center;
        gap: 4px;
        padding: 0 12px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: #8a9299;
        cursor: pointer;
        font-size: 15px;
        letter-spacing: 0;
        line-height: 36px;
        white-space: nowrap;
      }

      .${HOME_LAYOUT_CLASS} .${HEADER_MORE_MENU_TOGGLE_CLASS}:hover,
      .${HOME_LAYOUT_CLASS} .${HEADER_MORE_MENU_CLASS}.${HEADER_MORE_MENU_OPEN_CLASS} .${HEADER_MORE_MENU_TOGGLE_CLASS} {
        background: #f3f4f5;
        color: #14191e;
      }

      .${HOME_LAYOUT_CLASS} .${HEADER_MORE_MENU_TOGGLE_CLASS} .hb-icon {
        display: inline-flex;
        width: 16px;
        height: 16px;
        align-items: center;
        justify-content: center;
        transition: transform 0.16s ease;
      }

      .${HOME_LAYOUT_CLASS} .${HEADER_MORE_MENU_CLASS}.${HEADER_MORE_MENU_OPEN_CLASS} .${HEADER_MORE_MENU_TOGGLE_CLASS} .hb-icon {
        transform: rotate(180deg);
      }

      .${HOME_LAYOUT_CLASS} .${HEADER_MORE_MENU_PANEL_CLASS} {
        box-sizing: border-box;
        display: flex;
        position: absolute;
        top: calc(100% + 6px);
        left: 50%;
        z-index: 10020;
        width: 140px;
        flex-direction: column;
        padding: 4px;
        border: 1px solid #e6e9ed;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 8px 22px rgba(20, 25, 30, 0.12);
        opacity: 0;
        pointer-events: none;
        transform: translate(-50%, -4px);
        transition: opacity 0.14s ease, transform 0.14s ease, visibility 0.14s ease;
        visibility: hidden;
      }

      .${HOME_LAYOUT_CLASS} .${HEADER_MORE_MENU_CLASS}.${HEADER_MORE_MENU_OPEN_CLASS} .${HEADER_MORE_MENU_PANEL_CLASS} {
        opacity: 1;
        pointer-events: auto;
        transform: translate(-50%, 0);
        visibility: visible;
      }

      .${HOME_LAYOUT_CLASS} .${HEADER_MORE_MENU_PANEL_CLASS} > button {
        display: flex;
        width: 100%;
        height: 34px;
        align-items: center;
        justify-content: center;
        padding: 0 6px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: #4f5965;
        cursor: pointer;
        font-size: 13px;
        letter-spacing: 0;
        text-align: center;
        white-space: nowrap;
      }

      .${HOME_LAYOUT_CLASS} .${HEADER_MORE_MENU_PANEL_CLASS} > button:hover {
        background: #f3f6f9;
        color: #14191e;
      }

      .${HEADER_MESSAGE_CLASS} {
        box-sizing: border-box;
        display: inline-flex;
        position: relative;
        width: 36px;
        height: 36px;
        align-items: center;
        justify-content: center;
        margin-left: 6px;
        padding: 0;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: #14191e;
        cursor: pointer;
        font-size: 18px;
        line-height: 1;
        transition: background 0.16s ease, color 0.16s ease;
      }

      .${HEADER_MESSAGE_CLASS}:hover,
      .${HEADER_MESSAGE_CLASS}[aria-expanded="true"] {
        background: #eceff2;
        color: #000;
      }

      .${HEADER_MESSAGE_CLASS} i {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-style: normal;
        font-weight: 700;
        line-height: 1;
      }

      .${HEADER_MESSAGE_CLASS} .better-header-message__icon {
        width: 19px;
        height: 19px;
        fill: none;
        stroke: currentColor;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-width: 2;
      }

      .${MESSAGE_POPOVER_CLASS} {
        box-sizing: border-box;
        position: fixed;
        z-index: 2147483600;
        width: min(420px, calc(100vw - 24px));
        max-height: min(620px, calc(100vh - 24px));
        overflow: hidden;
        border: 1px solid #e5eaf0;
        border-radius: 10px;
        background: #fff;
        box-shadow: 0 18px 45px rgba(20, 25, 30, 0.18);
        color: #14191e;
      }

      .${MESSAGE_POPOVER_CLASS}[hidden] {
        display: none !important;
      }

      .${FAVORITE_POPOVER_CLASS} {
        box-sizing: border-box;
        position: fixed;
        z-index: 2147483600;
        width: min(420px, calc(100vw - 24px));
        max-height: min(620px, calc(100vh - 24px));
        overflow: hidden;
        border: 1px solid #e5eaf0;
        border-radius: 10px;
        background: #fff;
        box-shadow: 0 18px 45px rgba(20, 25, 30, 0.18);
        color: #14191e;
      }

      .${FAVORITE_POPOVER_CLASS}[hidden] {
        display: none !important;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 12px 10px;
        border-bottom: 1px solid #eef1f4;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__title {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 2px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__title strong {
        overflow: hidden;
        color: #14191e;
        font-size: 14px;
        font-weight: 800;
        line-height: 20px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${FAVORITE_POPOVER_CLASS} .better-favorite-popover__all-link {
        display: inline-flex;
        height: 26px;
        flex: 0 0 auto;
        align-items: center;
        gap: 3px;
        padding: 0 9px;
        border: 1px solid #d9e5f2;
        border-radius: 6px;
        background: #f7fbff;
        color: #2775d1;
        font-size: 12px;
        font-weight: 700;
        line-height: 24px;
        text-decoration: none;
        transition: border-color 0.16s ease, background-color 0.16s ease;
      }

      .${FAVORITE_POPOVER_CLASS} .better-favorite-popover__all-link:hover {
        border-color: #2775d1;
        background: #eef6ff;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__body {
        max-height: min(540px, calc(100vh - 112px));
        overflow-y: auto;
        padding: 10px;
        background: #f6f8fa;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__loading-state,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__loading-state {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__visually-hidden,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        clip-path: inset(50%);
        white-space: nowrap;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton-card,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton-card {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 9px;
        padding: 11px;
        border: 1px solid #e9edf1;
        border-radius: 9px;
        background: #fff;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton-author,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton-author,
      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton-content,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton-content,
      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton-footer,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton-footer {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 7px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton-copy,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton-copy {
        display: flex;
        min-width: 0;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 7px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton {
        display: block;
        border-radius: 999px;
        background: linear-gradient(90deg, #edf1f4 22%, #f8fafb 46%, #edf1f4 70%);
        background-size: 240% 100%;
        animation: better-popover-skeleton-shimmer 1.25s ease-in-out infinite;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton--avatar,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton--avatar {
        width: 20px;
        height: 20px;
        flex: 0 0 auto;
        border-radius: 50%;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton--name,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton--name {
        width: 88px;
        height: 10px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton--title,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton--title {
        width: 88%;
        height: 13px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton--text,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton--text {
        width: 100%;
        height: 9px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton--text-short,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton--text-short {
        width: 66%;
        height: 9px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton--thumbnail,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton--thumbnail {
        width: 84px;
        height: 68px;
        flex: 0 0 auto;
        border-radius: 7px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton--pill,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton--pill {
        width: 58px;
        height: 18px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton--pill-short,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton--pill-short {
        width: 42px;
        height: 18px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__item--enter,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__item--enter {
        animation: better-popover-card-enter 0.3s cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
        animation-delay: calc(var(--better-popover-enter-index, 0) * 36ms);
      }

      @keyframes better-popover-skeleton-shimmer {
        0% {
          background-position: 120% 0;
        }
        100% {
          background-position: -120% 0;
        }
      }

      @keyframes better-popover-card-enter {
        from {
          opacity: 0;
          transform: translateY(8px) scale(0.99);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .${FAVORITE_POPOVER_CLASS} .better-message-popover__skeleton,
        .${MESSAGE_POPOVER_CLASS} .better-message-popover__skeleton,
        .${FAVORITE_POPOVER_CLASS} .better-message-popover__item--enter,
        .${MESSAGE_POPOVER_CLASS} .better-message-popover__item--enter {
          animation: none;
        }
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__state {
        padding: 26px 14px;
        color: #6f7b87;
        font-size: 13px;
        line-height: 20px;
        text-align: center;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__item {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 12px;
        border: 1px solid #e9edf1;
        border-radius: 8px;
        background: #fff;
        color: inherit;
        text-decoration: none;
        transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__item + .better-message-popover__item {
        margin-top: 8px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__item:hover {
        border-color: #c8d7e8;
        box-shadow: 0 8px 22px rgba(20, 25, 30, 0.08);
        transform: translateY(-1px);
      }

      .${FAVORITE_POPOVER_CLASS} .better-post-browser__row {
        display: flex;
        min-width: 0;
        align-items: stretch;
        gap: 8px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-post-browser__row + .better-post-browser__row {
        margin-top: 8px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-post-browser__row > .better-message-popover__item {
        min-width: 0;
        flex: 1 1 auto;
      }

      .${FAVORITE_POPOVER_CLASS} .better-post-browser__remove {
        box-sizing: border-box;
        display: inline-flex;
        width: 58px;
        flex: 0 0 58px;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        padding: 8px 4px;
        border: 1px solid #f0d9d9;
        border-radius: 8px;
        background: #fffafa;
        color: #c24b4b;
        cursor: pointer;
        font-family: inherit;
        font-size: 11px;
        font-weight: 700;
        line-height: 1.2;
        transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease;
      }

      .${FAVORITE_POPOVER_CLASS} .better-post-browser__remove:hover:not(:disabled) {
        border-color: #e39a9a;
        background: #fff1f1;
        color: #b3261e;
      }

      .${FAVORITE_POPOVER_CLASS} .better-post-browser__remove:disabled {
        cursor: wait;
        opacity: 0.68;
      }

      .${FAVORITE_POPOVER_CLASS} .better-post-browser__remove:focus-visible {
        outline: 2px solid rgba(39, 117, 209, 0.72);
        outline-offset: 2px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-post-browser__remove-icon {
        width: 14px;
        height: 14px;
        flex: 0 0 auto;
        fill: none;
        stroke: currentColor;
        stroke-width: 2.4;
        stroke-linecap: round;
      }

      .${FAVORITE_POPOVER_CLASS} .better-post-browser__remove-label {
        display: block;
        white-space: nowrap;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__context {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 6px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-favorite-popover__author {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 6px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-favorite-popover__author-avatar {
        width: 18px;
        height: 18px;
        flex: 0 0 auto;
        border-radius: 50%;
        background: #eef1f4;
        color: #8a9299;
        font-size: 10px;
        font-weight: 800;
        line-height: 18px;
        text-align: center;
        object-fit: cover;
      }

      .${FAVORITE_POPOVER_CLASS} .better-favorite-popover__author-name {
        min-width: 0;
        overflow: hidden;
        color: #4f5965;
        font-size: 12px;
        font-weight: 800;
        line-height: 18px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${FAVORITE_POPOVER_CLASS} .better-comment-preview__level {
        display: inline-flex;
        flex: 0 0 auto;
        vertical-align: top;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__post-content-row,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__post-content-row {
        display: flex;
        min-width: 0;
        align-items: flex-start;
        gap: 10px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__post-copy,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__post-copy {
        display: flex;
        min-width: 0;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 6px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__post-thumbnail,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__post-thumbnail {
        position: relative;
        display: block;
        width: 84px;
        height: 68px;
        flex: 0 0 auto;
        overflow: hidden;
        border-radius: 7px;
        background: #eef1f4;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__post-thumbnail > img,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__post-thumbnail > img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__post-image-count,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__post-image-count {
        position: absolute;
        right: 4px;
        bottom: 4px;
        min-width: 20px;
        padding: 1px 5px;
        border-radius: 999px;
        background: rgba(20, 25, 30, 0.72);
        color: #fff;
        font-size: 11px;
        font-weight: 700;
        line-height: 16px;
        text-align: center;
      }

      .${FAVORITE_POPOVER_CLASS} [data-better-profile-id],
      .${MESSAGE_POPOVER_CLASS} [data-better-profile-id] {
        cursor: pointer;
      }

      .${FAVORITE_POPOVER_CLASS} [data-better-image-urls],
      .${MESSAGE_POPOVER_CLASS} [data-better-image-urls] {
        cursor: zoom-in;
      }

      .${FAVORITE_POPOVER_CLASS} [data-better-profile-id]:focus-visible,
      .${FAVORITE_POPOVER_CLASS} [data-better-image-urls]:focus-visible,
      .${MESSAGE_POPOVER_CLASS} [data-better-profile-id]:focus-visible,
      .${MESSAGE_POPOVER_CLASS} [data-better-image-urls]:focus-visible {
        outline: 2px solid rgba(39, 117, 209, 0.72);
        outline-offset: 2px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-favorite-popover__author-name[data-better-profile-id]:hover,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__user[data-better-profile-id]:hover,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__post-author-name[data-better-profile-id]:hover {
        text-decoration: underline;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__post-thumbnail[data-better-image-urls]:hover > img,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__post-thumbnail[data-better-image-urls]:hover > img,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__target-image[data-better-image-urls]:hover {
        opacity: 0.88;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__link-title {
        display: -webkit-box;
        overflow: hidden;
        color: #14191e;
        font-size: 14px;
        font-weight: 800;
        line-height: 20px;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__link-desc {
        display: -webkit-box;
        overflow: hidden;
        color: #6f7b87;
        font-size: 12px;
        line-height: 18px;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__link-title .better-comment-preview__emoji,
      .${FAVORITE_POPOVER_CLASS} .better-message-popover__link-desc .better-comment-preview__emoji {
        display: inline-block;
        width: 18px;
        height: 18px;
        margin: -2px 2px 0;
        border-radius: 4px;
        object-fit: contain;
        vertical-align: middle;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__link-title .better-comment-preview__emoji--big,
      .${FAVORITE_POPOVER_CLASS} .better-message-popover__link-desc .better-comment-preview__emoji--big {
        width: 20px;
        height: 20px;
        margin: -3px 2px 0;
        border-radius: 5px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__media-row {
        display: flex;
        min-width: 0;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__media-row .better-message-popover__topic {
        max-width: 55%;
        margin-left: auto;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__topic,
      .${FAVORITE_POPOVER_CLASS} .better-favorite-popover__meta {
        display: inline-flex;
        max-width: 100%;
        align-items: center;
        gap: 4px;
        overflow: hidden;
        padding: 2px 6px;
        border-radius: 999px;
        background: #f1f4f7;
        color: #6f7b87;
        font-size: 12px;
        line-height: 18px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__topic-icon {
        width: 16px;
        height: 16px;
        flex: 0 0 auto;
        border-radius: 50%;
        object-fit: cover;
      }

      .${FAVORITE_POPOVER_CLASS} .better-favorite-popover__stat {
        gap: 3px;
      }

      .${FAVORITE_POPOVER_CLASS} .better-favorite-popover__stat-icon {
        width: 14px;
        height: 14px;
        flex: 0 0 auto;
        fill: currentColor;
      }

      .${FAVORITE_POPOVER_CLASS} .better-message-popover__footer-state {
        padding: 10px 0 2px;
        color: #8a9299;
        font-size: 12px;
        line-height: 18px;
        text-align: center;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 12px 10px;
        border-bottom: 1px solid #eef1f4;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__title {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 2px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__title strong {
        overflow: hidden;
        color: #14191e;
        font-size: 14px;
        font-weight: 800;
        line-height: 20px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__body {
        max-height: min(540px, calc(100vh - 112px));
        overflow-y: auto;
        padding: 10px;
        background: #f6f8fa;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__tabs {
        display: inline-flex;
        flex: 0 0 auto;
        gap: 4px;
        padding: 3px;
        border-radius: 8px;
        background: #f1f4f7;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__tab {
        height: 26px;
        padding: 0 10px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: #6f7b87;
        cursor: pointer;
        font-size: 12px;
        font-weight: 800;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__tab[aria-selected="true"] {
        background: #fff;
        color: #2775d1;
        box-shadow: 0 1px 2px rgba(20, 25, 30, 0.08);
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__state {
        padding: 28px 16px;
        color: #8a9299;
        font-size: 13px;
        line-height: 20px;
        text-align: center;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__item {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 8px;
        padding: 11px;
        border: 1px solid #e5eaf0;
        border-radius: 9px;
        background: #fff;
        box-shadow: 0 1px 2px rgba(20, 25, 30, 0.04);
        color: inherit;
        text-decoration: none;
        transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__item + .better-message-popover__item {
        margin-top: 8px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__item:hover {
        border-color: #cfe0f4;
        box-shadow: 0 6px 18px rgba(39, 117, 209, 0.1);
        transform: translateY(-1px);
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__item--award-post {
        border-color: #d9e9fb;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__item--award-comment {
        border-color: #dbeee5;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__actor {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 8px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__avatar {
        width: 28px;
        height: 28px;
        flex: 0 0 auto;
        border-radius: 50%;
        background: linear-gradient(135deg, #e9f2ff, #f2f5f8);
        color: #2775d1;
        font-size: 12px;
        font-weight: 800;
        line-height: 28px;
        text-align: center;
        object-fit: cover;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__likers {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        padding-left: 4px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__liker-avatar {
        width: 28px;
        height: 28px;
        margin-left: -4px;
        border: 2px solid #fff;
        border-radius: 50%;
        background: linear-gradient(135deg, #e9f2ff, #f2f5f8);
        color: #2775d1;
        font-size: 11px;
        font-weight: 800;
        line-height: 24px;
        text-align: center;
        object-fit: cover;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__liker-more {
        display: inline-flex;
        min-width: 28px;
        height: 28px;
        align-items: center;
        justify-content: center;
        margin-left: -4px;
        padding: 0 6px;
        border: 2px solid #fff;
        border-radius: 999px;
        background: #edf4fb;
        color: #607083;
        font-size: 10px;
        font-weight: 800;
        line-height: 24px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__actor-main {
        display: flex;
        min-width: 0;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 2px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__actor-line {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        line-height: 16px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__user {
        min-width: 0;
        overflow: hidden;
        color: #2775d1;
        font-weight: 800;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__action {
        flex: 0 0 auto;
        color: #6f7b87;
        white-space: nowrap;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__time {
        color: #9aa3ad;
        font-size: 12px;
        line-height: 16px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__type {
        flex: 0 0 auto;
        margin-left: auto;
        padding: 1px 6px;
        border-radius: 999px;
        background: #eef5ff;
        color: #2775d1;
        font-size: 11px;
        font-weight: 800;
        line-height: 16px;
        white-space: nowrap;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__link-title {
        display: -webkit-box;
        overflow: hidden;
        color: #14191e;
        font-size: 14px;
        font-weight: 800;
        line-height: 20px;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__link-desc {
        display: -webkit-box;
        overflow: hidden;
        color: #6f7b87;
        font-size: 12px;
        font-weight: 400;
        line-height: 18px;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        text-overflow: ellipsis;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__content {
        display: -webkit-box;
        overflow: hidden;
        padding: 8px 10px;
        border-radius: 8px;
        background: #f4f7fa;
        color: #26313b;
        font-size: 13px;
        font-weight: 600;
        line-height: 20px;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__content .better-comment-preview__emoji {
        display: inline-block;
        width: 1.45em;
        height: 1.45em;
        margin: 0 1px;
        object-fit: contain;
        vertical-align: -0.32em;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__content .better-comment-preview__emoji--big {
        width: 2.2em;
        height: 2.2em;
        vertical-align: -0.58em;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__link-title .better-comment-preview__emoji,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__link-desc .better-comment-preview__emoji {
        display: inline-block;
        width: 18px;
        height: 18px;
        margin: -2px 2px 0;
        border-radius: 4px;
        object-fit: contain;
        vertical-align: middle;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__link-title .better-comment-preview__emoji--big,
      .${MESSAGE_POPOVER_CLASS} .better-message-popover__link-desc .better-comment-preview__emoji--big {
        width: 20px;
        height: 20px;
        margin: -3px 2px 0;
        border-radius: 5px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__comment-target {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 7px;
        padding: 8px 10px;
        border-radius: 8px;
        background: #f3faf6;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__comment-target-label {
        color: #5a8a70;
        font-size: 11px;
        font-weight: 800;
        line-height: 15px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__target-images {
        display: flex;
        min-width: 0;
        gap: 6px;
        overflow-x: auto;
        scrollbar-width: none;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__target-images::-webkit-scrollbar {
        display: none;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__target-image {
        width: 52px;
        height: 52px;
        flex: 0 0 auto;
        border-radius: 7px;
        background: #eef1f4;
        object-fit: cover;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__context {
        display: flex;
        min-width: 0;
        flex-direction: column;
        align-items: stretch;
        gap: 6px;
        padding: 10px;
        border: 1px solid #e9edf1;
        border-radius: 8px;
        background: #fff;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__post-author {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 6px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__post-author-avatar {
        width: 18px;
        height: 18px;
        flex: 0 0 auto;
        border-radius: 50%;
        background: #eef1f4;
        color: #8a9299;
        font-size: 10px;
        font-weight: 800;
        line-height: 18px;
        text-align: center;
        object-fit: cover;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__post-author-name {
        min-width: 0;
        overflow: hidden;
        color: #4f5965;
        font-size: 12px;
        font-weight: 800;
        line-height: 18px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${MESSAGE_POPOVER_CLASS} .better-comment-preview__level {
        display: inline-flex;
        flex: 0 0 auto;
        vertical-align: top;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__post {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 7px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__media-row {
        display: flex;
        min-width: 0;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__topic {
        display: inline-flex;
        flex: 0 0 auto;
        max-width: 55%;
        align-items: center;
        gap: 4px;
        overflow: hidden;
        margin-left: auto;
        padding: 2px 6px;
        border-radius: 999px;
        background: #f1f4f7;
        color: #6f7b87;
        font-size: 12px;
        line-height: 18px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__topic-icon {
        width: 16px;
        height: 16px;
        flex: 0 0 auto;
        border-radius: 50%;
        object-fit: cover;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__author {
        display: none;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__post-meta {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }

      .${MESSAGE_POPOVER_CLASS} .better-message-popover__footer-state {
        padding: 10px 8px 4px;
        color: #9aa3ad;
        font-size: 12px;
        line-height: 18px;
        text-align: center;
      }

      .${SETTINGS_ENTRY_CLASS} {
        box-sizing: border-box;
        display: inline-flex;
        width: 36px;
        height: 36px;
        align-items: center;
        justify-content: center;
        margin-left: 6px;
        margin-right: 0;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: #14191e;
        cursor: pointer;
        font-size: 20px;
        font-weight: 600;
        line-height: 1;
        transition: background 0.16s ease, color 0.16s ease;
      }

      .nav-actions > .${SETTINGS_ENTRY_CLASS}:has(+ .publish-btn),
      .nav-actions > .${SETTINGS_ENTRY_CLASS}.better-xiaoheihe-settings-entry--before-publish {
        margin-right: 8px;
        margin-left: 0;
      }

      .${SETTINGS_ENTRY_CLASS}:hover,
      .${SETTINGS_ENTRY_CLASS}[aria-expanded="true"] {
        background: #eceff2;
        color: #000;
      }

      .${SETTINGS_ENTRY_CLASS} i {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #000;
        font-size: 20px;
        font-style: normal;
        font-weight: 700;
        line-height: 1;
      }

      .${SETTINGS_PANEL_CLASS} {
        box-sizing: border-box;
        position: fixed;
        z-index: 10000;
        width: min(520px, calc(100vw - 24px));
        max-height: calc(100vh - 16px);
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 12px;
        border: 1px solid #eef0f2;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 10px 30px rgba(20, 25, 30, 0.14);
        color: #14191e;
        font-size: 13px;
        scrollbar-gutter: stable;
      }

      .${SETTINGS_PANEL_CLASS}[hidden] {
        display: none !important;
      }

      .${TOPIC_BLOCK_MENU_CLASS} {
        box-sizing: border-box;
        position: fixed;
        z-index: 10001;
        width: max-content;
        min-width: 0;
        max-width: calc(100vw - 16px);
        padding: 6px;
        border: 1px solid #eef0f2;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 10px 30px rgba(20, 25, 30, 0.16);
        color: #14191e;
        font-size: 13px;
      }

      .${TOPIC_BLOCK_MENU_CLASS}[hidden] {
        display: none !important;
      }

      .${TOPIC_BLOCK_MENU_CLASS} .better-topic-block-menu__button {
        box-sizing: border-box;
        display: inline-flex;
        width: auto;
        max-width: calc(100vw - 28px);
        min-width: 0;
        align-items: center;
        gap: 6px;
        justify-content: flex-start;
        padding: 8px 10px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: #14191e;
        cursor: pointer;
        font-size: 13px;
        line-height: 18px;
        text-align: left;
        white-space: nowrap;
      }

      .${TOPIC_BLOCK_MENU_CLASS} .better-topic-block-menu__button:hover {
        background: #f3f4f5;
      }

      .${TOPIC_BLOCK_MENU_CLASS} .better-topic-block-menu__icon {
        width: 15px;
        height: 15px;
        flex: 0 0 auto;
        color: #f04f5f;
      }

      .${TOPIC_BLOCK_MENU_CLASS} .better-topic-block-menu__label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__title {
        margin-bottom: 10px;
        color: #14191e;
        font-weight: 600;
        line-height: 18px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__desc {
        margin: -4px 0 10px;
        color: #8a9299;
        font-size: 12px;
        line-height: 18px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__form {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__section {
        margin-bottom: 10px;
        padding: 10px;
        border: 1px solid #eef0f2;
        border-radius: 8px;
        background: #fff;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__section:last-child {
        margin-bottom: 0;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__section-title {
        margin-bottom: 8px;
        color: #14191e;
        font-weight: 600;
        line-height: 18px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-section {
        overflow: hidden;
        margin-bottom: 12px;
        padding: 0;
        border: 1px solid #dfe7ef;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 1px 2px rgba(20, 32, 44, 0.04);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-section.is-model-menu-open {
        position: relative;
        z-index: 3;
        overflow: visible;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-summary {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        min-height: 40px;
        padding: 0 12px;
        border-bottom: 1px solid transparent;
        background: linear-gradient(180deg, #fbfdff, #f5f8fb);
        color: #14191e;
        cursor: pointer;
        font-weight: 600;
        line-height: 18px;
        list-style: none;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-summary::-webkit-details-marker {
        display: none;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-summary:hover {
        background: #eef5ff;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__connection-title {
        display: inline-flex;
        align-items: center;
        gap: 7px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__connection-dot {
        width: 8px;
        height: 8px;
        flex: 0 0 auto;
        border: 1px solid #c9d2dc;
        border-radius: 50%;
        background: #b8c1ca;
        box-shadow: 0 0 0 3px rgba(184, 193, 202, 0.12);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__connection-dot.is-ok {
        border-color: #1f9d7a;
        background: #13a97c;
        box-shadow: 0 0 0 3px rgba(19, 169, 124, 0.15);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__connection-dot.is-error {
        border-color: #d33b4a;
        background: #e54858;
        box-shadow: 0 0 0 3px rgba(229, 72, 88, 0.14);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-indicator {
        width: 24px;
        height: 24px;
        flex: 0 0 auto;
        border-radius: 6px;
        background: #edf3f8;
        color: #59636e;
        transition: background-color 0.16s ease, color 0.16s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-indicator::before {
        content: "";
        display: block;
        width: 7px;
        height: 7px;
        margin: 7px auto 0;
        border-right: 2px solid currentColor;
        border-bottom: 2px solid currentColor;
        transform: rotate(45deg);
        transition: transform 0.16s ease, margin-top 0.16s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-summary:hover .better-settings__collapsible-indicator {
        background: #dcecff;
        color: #1f66b8;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-section[open] .better-settings__collapsible-indicator {
        background: #e7f5ee;
        color: #0b806f;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-section[open] .better-settings__collapsible-indicator::before {
        margin-top: 9px;
        transform: rotate(225deg);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-section[open] .better-settings__collapsible-summary {
        border-bottom-color: #e8eef4;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-section > .better-settings__field {
        margin: 12px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__collapsible-section > .better-settings__field + .better-settings__field {
        margin-top: 0;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__feed-poll-section {
        margin-top: 8px;
        margin-bottom: 8px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__feed-poll-section .better-settings__compact-number-grid {
        grid-template-columns: minmax(112px, 0.45fr) minmax(168px, 1fr);
        padding: 12px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__config-actions {
        display: block;
        align-items: center;
        gap: 8px;
        margin-top: 4px;
        padding: 10px 12px;
        border-top: 1px solid #e8eef4;
        background: #f7fafc;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__level-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__level-value {
        color: #59636e;
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__level-toggle {
        display: inline-flex;
        align-items: center;
        cursor: pointer;
        user-select: none;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__level-enabled {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        clip-path: inset(50%);
        white-space: nowrap;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__level-switch {
        box-sizing: border-box;
        display: inline-flex;
        position: relative;
        width: 42px;
        height: 22px;
        align-items: center;
        border-radius: 999px;
        background: #d7dce1;
        transition: background 0.18s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__level-switch::after {
        content: "";
        position: absolute;
        top: 3px;
        left: 3px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 3px rgba(20, 25, 30, 0.2);
        transition: transform 0.18s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__level-enabled:checked + .better-settings__level-switch {
        background: #2775d1;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__level-enabled:checked + .better-settings__level-switch::after {
        transform: translateX(20px);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__level-enabled:focus-visible + .better-settings__level-switch {
        outline: 2px solid rgba(39, 117, 209, 0.35);
        outline-offset: 2px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__level-range {
        box-sizing: border-box;
        width: 100%;
        accent-color: #2775d1;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__level-range:disabled {
        opacity: 0.45;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__layout-control {
        margin-top: 16px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__layout-control-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        color: #3c4651;
        font-size: 12px;
        font-weight: 700;
        line-height: 18px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__layout-control-header output {
        flex: 0 0 auto;
        color: #2775d1;
        font-weight: 600;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__layout-range {
        box-sizing: border-box;
        width: 100%;
        margin: 8px 0 0;
        accent-color: #2775d1;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__layout-scale {
        display: flex;
        justify-content: space-between;
        margin-top: 2px;
        color: #a1a8b0;
        font-size: 11px;
        line-height: 16px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__layout-preview {
        box-sizing: border-box;
        display: flex;
        width: var(--better-layout-preview-total);
        height: 34px;
        overflow: hidden;
        margin: 16px auto 10px;
        border: 1px solid #dce3ea;
        border-radius: 7px;
        background: #f7f9fb;
        color: #59636e;
        font-size: 11px;
        line-height: 34px;
        text-align: center;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__layout-preview-post {
        width: var(--better-layout-preview-post);
        background: #eef5ff;
        color: #1f66b8;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__layout-preview-comment {
        width: var(--better-layout-preview-comment);
        border-left: 1px solid #dce3ea;
        background: #f7fafc;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__hot-search-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__visibility-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__visibility-item {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        min-width: 0;
        min-height: 50px;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 11px;
        border: 1px solid #e5ebf2;
        border-radius: 10px;
        background: linear-gradient(145deg, #fff 0%, #f8fafc 100%);
        box-shadow: 0 2px 7px rgba(31, 45, 61, 0.04);
        transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__visibility-item:hover {
        border-color: #cbdcf0;
        box-shadow: 0 5px 12px rgba(39, 117, 209, 0.08);
        transform: translateY(-1px);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__visibility-copy {
        min-width: 0;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__visibility-item .better-settings__section-title {
        margin: 0;
        overflow: hidden;
        color: #2d3a48;
        text-overflow: ellipsis;
        font-size: 13px;
        line-height: 18px;
        white-space: nowrap;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__visibility-item .better-settings__desc {
        margin: 0;
        line-height: 17px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__visibility-toggle {
        display: inline-flex;
        align-self: center;
        flex: 0 0 auto;
        padding: 0;
        border: 0;
        background: transparent;
        cursor: pointer;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__visibility-toggle[aria-checked="true"] .better-settings__level-switch {
        background: #2775d1;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__visibility-toggle[aria-checked="true"] .better-settings__level-switch::after {
        transform: translateX(20px);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__visibility-toggle:focus-visible {
        outline: none;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__visibility-toggle:focus-visible .better-settings__level-switch {
        outline: 2px solid rgba(39, 117, 209, 0.35);
        outline-offset: 2px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__hot-search-copy {
        min-width: 0;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__hot-search-toggle {
        display: inline-flex;
        flex: 0 0 auto;
        padding: 0;
        border: 0;
        background: transparent;
        cursor: pointer;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__hot-search-toggle[aria-checked="true"] .better-settings__level-switch {
        background: #2775d1;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__hot-search-toggle[aria-checked="true"] .better-settings__level-switch::after {
        transform: translateX(20px);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__hot-search-toggle:focus-visible {
        outline: none;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__hot-search-toggle:focus-visible .better-settings__level-switch {
        outline: 2px solid rgba(39, 117, 209, 0.35);
        outline-offset: 2px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__external-links {
        display: grid;
        gap: 8px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-link {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 76px;
        padding: 12px 14px;
        border: 1px solid #dce7f3;
        border-radius: 8px;
        background: linear-gradient(135deg, #f8fbff 0%, #f3f7fc 100%);
        color: #14191e;
        text-decoration: none;
        box-shadow: 0 1px 2px rgba(28, 55, 84, 0.04);
        transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-link:hover {
        border-color: #b8cfe8;
        box-shadow: 0 7px 18px rgba(31, 102, 184, 0.11);
        transform: translateY(-1px);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-link:focus-visible {
        outline: 2px solid rgba(39, 117, 209, 0.35);
        outline-offset: 2px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-link--community {
        border-color: #cfe5dc;
        background: linear-gradient(135deg, #f7fcfa 0%, #f0f8f5 100%);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-link--community:hover {
        border-color: #9bcdbb;
        box-shadow: 0 7px 18px rgba(35, 145, 105, 0.11);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-icon {
        display: inline-flex;
        width: 38px;
        height: 38px;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        border-radius: 10px;
        background: #24292f;
        color: #fff;
        box-shadow: 0 4px 10px rgba(36, 41, 47, 0.18);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-icon--community {
        overflow: hidden;
        background: #000;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.22);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-icon--community img {
        display: block;
        width: 30px;
        height: 30px;
        object-fit: contain;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-icon svg {
        width: 22px;
        height: 22px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-content {
        display: grid;
        min-width: 0;
        flex: 1;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: baseline;
        column-gap: 8px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-title {
        color: #14191e;
        font-weight: 700;
        line-height: 20px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-repo {
        min-width: 0;
        overflow: hidden;
        color: #2775d1;
        font-size: 12px;
        line-height: 20px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-desc {
        grid-column: 1 / -1;
        color: #7b858f;
        font-size: 12px;
        line-height: 18px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-arrow {
        display: inline-flex;
        width: 28px;
        height: 28px;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        border-radius: 7px;
        background: rgba(39, 117, 209, 0.08);
        color: #2775d1;
        transition: background-color 0.16s ease, transform 0.16s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-arrow svg {
        width: 17px;
        height: 17px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__project-link:hover .better-settings__project-arrow {
        background: rgba(39, 117, 209, 0.14);
        transform: translate(1px, -1px);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__tabs {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
        gap: 4px;
        margin-bottom: 10px;
        padding: 3px;
        border-radius: 8px;
        background: #f3f4f5;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__tab {
        box-sizing: border-box;
        height: 28px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: #59636e;
        cursor: pointer;
        font-size: 13px;
        line-height: 28px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__tab[aria-selected="true"] {
        background: #fff;
        color: #14191e;
        font-weight: 600;
        box-shadow: 0 1px 4px rgba(20, 25, 30, 0.08);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__scope-tabs {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 4px;
        margin-bottom: 10px;
        padding: 3px;
        border: 1px solid #e3e7eb;
        border-radius: 8px;
        background: #fbfcfd;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__scope-tab {
        height: 30px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: #59636e;
        cursor: pointer;
        font-size: 13px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__scope-tab[aria-selected="true"] {
        background: #eaf3ff;
        color: #1f66b8;
        font-weight: 600;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__input {
        box-sizing: border-box;
        min-width: 0;
        height: 32px;
        flex: 1 1 auto;
        padding: 0 10px;
        border: 1px solid #dde2e7;
        border-radius: 6px;
        outline: none;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__input:focus {
        border-color: #2775d1;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-section {
        overflow: hidden;
        padding: 0;
        background: #fbfcfd;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px;
        border-bottom: 1px solid #eef0f2;
        background: #fff;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-title {
        color: #14191e;
        font-size: 14px;
        font-weight: 700;
        line-height: 20px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-subtitle {
        margin-top: 2px;
        color: #8a9299;
        font-size: 12px;
        line-height: 17px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-master-toggle {
        display: inline-flex;
        flex: 0 0 auto;
        cursor: pointer;
        user-select: none;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-master-toggle > input {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        clip-path: inset(50%);
        white-space: nowrap;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-master-control {
        display: inline-flex;
        height: 30px;
        align-items: center;
        gap: 8px;
        padding: 0 2px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-status {
        min-width: 36px;
        color: #7b858f;
        font-size: 12px;
        font-weight: 600;
        line-height: 18px;
        text-align: right;
        white-space: nowrap;
        transition: color 0.18s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-master-track {
        box-sizing: border-box;
        display: inline-flex;
        position: relative;
        width: 46px;
        height: 26px;
        flex: 0 0 auto;
        align-items: center;
        padding: 3px;
        border: 1px solid #cfd5db;
        border-radius: 999px;
        background: #dce1e6;
        box-shadow: inset 0 1px 2px rgba(20, 25, 30, 0.08);
        transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-master-thumb {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 4px rgba(20, 25, 30, 0.24);
        transition: transform 0.2s cubic-bezier(.2, .8, .2, 1), box-shadow 0.2s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-master-toggle:hover .better-settings__ai-master-track {
        border-color: #b9c2cb;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-master-toggle > input:checked + .better-settings__ai-master-control .better-settings__ai-master-track {
        border-color: #2775d1;
        background: #2775d1;
        box-shadow: inset 0 1px 2px rgba(18, 79, 151, 0.18), 0 0 0 3px rgba(39, 117, 209, 0.08);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-master-toggle > input:checked + .better-settings__ai-master-control .better-settings__ai-status {
        color: #2775d1;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-master-toggle > input:checked + .better-settings__ai-master-control .better-settings__ai-master-thumb {
        box-shadow: 0 1px 4px rgba(18, 79, 151, 0.28);
        transform: translateX(20px);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-master-toggle > input:focus-visible + .better-settings__ai-master-control .better-settings__ai-master-track {
        outline: 2px solid rgba(39, 117, 209, 0.35);
        outline-offset: 2px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-body {
        padding: 12px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-section {
        margin-bottom: 0;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-summary {
        min-height: 40px;
        padding: 0 12px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-summary .better-settings__collapsible-indicator {
        flex: 0 0 auto;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-expand-body {
        padding: 12px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-guide {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        padding: 9px 10px;
        border: 1px solid #dceaf8;
        border-radius: 8px;
        background: #f2f8fe;
        color: #58718a;
        font-size: 11px;
        line-height: 17px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-guide-icon {
        display: inline-flex;
        width: 25px;
        height: 25px;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        border-radius: 7px;
        background: #2775d1;
        color: #fff;
        font-size: 9px;
        font-weight: 800;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-field {
        margin-bottom: 12px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-count {
        color: #8a949e;
        font-size: 11px;
        font-weight: 500;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-field .better-settings__ai-summary-prompt {
        min-height: 168px;
        max-height: 320px;
        padding: 12px;
        border-color: #d7e0e8;
        border-radius: 9px;
        background: #fff;
        line-height: 21px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-options {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
        gap: 8px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-option {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 40px;
        align-items: center;
        gap: 10px;
        padding: 10px;
        border: 1px solid #e3e8ed;
        border-radius: 9px;
        background: #fff;
        cursor: pointer;
        transition: border-color 0.16s ease, background 0.16s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-option:hover {
        border-color: #c9d9e9;
        background: #f9fbfd;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-option-copy {
        display: flex;
        min-width: 0;
        flex-direction: column;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-option-title {
        color: #34404b;
        font-size: 12px;
        font-weight: 700;
        line-height: 18px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-option-desc {
        margin-top: 1px;
        color: #89939d;
        font-size: 10px;
        line-height: 15px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-option > input {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        clip-path: inset(50%);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-option-switch {
        box-sizing: border-box;
        display: inline-flex;
        position: relative;
        width: 40px;
        height: 23px;
        align-items: center;
        padding: 3px;
        border-radius: 999px;
        background: #dce1e6;
        transition: background 0.18s ease, box-shadow 0.18s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-option-switch > span {
        width: 17px;
        height: 17px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 3px rgba(20, 25, 30, 0.22);
        transition: transform 0.18s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-option > input:checked + .better-settings__ai-prompt-option-switch {
        background: #2775d1;
        box-shadow: 0 0 0 3px rgba(39, 117, 209, 0.08);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-option > input:checked + .better-settings__ai-prompt-option-switch > span {
        transform: translateX(17px);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-option > input:focus-visible + .better-settings__ai-prompt-option-switch {
        outline: 2px solid rgba(39, 117, 209, 0.35);
        outline-offset: 2px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-top: 12px;
        padding-top: 11px;
        border-top: 1px solid #e9edf1;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-footer-note {
        color: #929aa3;
        font-size: 10px;
        line-height: 16px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-reset {
        height: 30px;
        padding: 0 10px;
        border: 1px solid #dce2e7;
        border-radius: 7px;
        background: #fff;
        color: #59636e;
        cursor: pointer;
        font-size: 11px;
        font-weight: 600;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-prompt-reset:hover {
        border-color: #bfcddd;
        background: #f5f8fb;
        color: #2775d1;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__field {
        display: block;
        margin-bottom: 12px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__field-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 7px;
        color: #3c4651;
        font-size: 12px;
        font-weight: 700;
        line-height: 18px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__field-title-actions {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-shrink: 0;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__prompt-toggle {
        display: inline-flex;
        height: 24px;
        flex: 0 0 auto;
        align-items: center;
        gap: 5px;
        margin-left: auto;
        color: #52606d;
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
        line-height: 24px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__prompt-toggle input {
        width: 14px;
        height: 14px;
        margin: 0;
        accent-color: #2775d1;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__compact-number-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
        align-items: end;
        margin-bottom: 8px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__field--compact-number {
        margin-bottom: 0;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__field--compact-number .better-settings__text-input {
        width: 88px;
        max-width: 100%;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__field--compact-number .better-settings__select {
        width: 100%;
        min-width: 168px;
        max-width: 100%;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__secret-input {
        position: relative;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__connection-input {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 8px;
        align-items: center;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__secret-input .better-settings__text-input {
        padding-right: 58px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__secret-toggle {
        position: absolute;
        top: 4px;
        right: 4px;
        height: 28px;
        padding: 0 9px;
        border: 0;
        border-radius: 6px;
        background: #edf5ff;
        color: #1f66b8;
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__secret-toggle:hover {
        background: #dcecff;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__secret-toggle[aria-pressed="true"] {
        background: #e7f5ee;
        color: #0b806f;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__rule-toggle {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 40px;
        margin-bottom: 8px;
        padding: 8px 10px;
        border: 1px solid #e1e8ef;
        border-radius: 8px;
        background: #fbfcfd;
        color: #26323c;
        cursor: pointer;
        font-size: 13px;
        font-weight: 700;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__rule-toggle:hover {
        border-color: #cbd9e6;
        background: #f5f9fc;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__rule-toggle input {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        clip-path: inset(50%);
        white-space: nowrap;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__rule-toggle-switch {
        position: relative;
        width: 42px;
        height: 22px;
        flex: 0 0 auto;
        border-radius: 999px;
        background: #cfd6dd;
        transition: background 0.18s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__rule-toggle-switch::after {
        content: "";
        position: absolute;
        top: 3px;
        left: 3px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 4px rgba(20, 25, 30, 0.22);
        transition: transform 0.18s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__rule-toggle input:checked + .better-settings__rule-toggle-switch {
        background: #2775d1;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__rule-toggle input:checked + .better-settings__rule-toggle-switch::after {
        transform: translateX(20px);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__rule-toggle input:focus-visible + .better-settings__rule-toggle-switch {
        outline: 2px solid rgba(39, 117, 209, 0.35);
        outline-offset: 2px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__rule-toggle-text {
        min-width: 0;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__text-input,
      .${SETTINGS_PANEL_CLASS} .better-settings__select,
      .${SETTINGS_PANEL_CLASS} .better-settings__textarea {
        box-sizing: border-box;
        width: 100%;
        border: 1px solid #dde2e7;
        border-radius: 7px;
        outline: none;
        background: #fbfcfd;
        color: #14191e;
        font-size: 13px;
        transition: border-color 0.16s ease, box-shadow 0.16s ease, background 0.16s ease;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__text-input,
      .${SETTINGS_PANEL_CLASS} .better-settings__select {
        height: 36px;
        padding: 0 11px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__select {
        appearance: none;
        padding-right: 34px;
        background-color: #fff;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23505b66' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 10px center;
        background-size: 14px;
        cursor: pointer;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-combobox {
        position: relative;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__field.is-model-menu-open,
      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-combobox.is-open {
        position: relative;
        z-index: 4;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model {
        border-color: #d3dbe3;
        background: #fff;
        padding-right: 42px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-dropdown {
        position: absolute;
        top: 0;
        right: 0;
        display: inline-flex;
        width: 36px;
        height: 36px;
        align-items: center;
        justify-content: center;
        padding: 0;
        border: 1px solid #d3dbe3;
        border-left-color: #e7ebef;
        border-radius: 0 7px 7px 0;
        background: linear-gradient(180deg, #ffffff 0%, #f1f5f8 100%);
        color: #3c4651;
        cursor: pointer;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-dropdown::before {
        width: 0;
        height: 0;
        border-top: 5px solid #505b66;
        border-right: 4px solid transparent;
        border-left: 4px solid transparent;
        content: "";
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-dropdown:hover {
        border-color: #b9c7d5;
        background: #eef5ff;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-dropdown:disabled,
      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-dropdown:disabled:hover {
        border-color: #dde2e7;
        background: #f3f6f8;
        cursor: default;
        opacity: 0.55;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-combobox:focus-within .better-settings__ai-model,
      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-combobox:focus-within .better-settings__ai-model-dropdown {
        border-color: #2775d1;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-menu {
        position: absolute;
        z-index: 2;
        top: 41px;
        left: 0;
        right: 0;
        max-height: 168px;
        overflow-y: auto;
        border: 1px solid #cfd9e3;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 14px 28px rgba(23, 31, 39, 0.18);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-option {
        display: block;
        width: 100%;
        height: auto;
        padding: 8px 11px;
        border: 0;
        border-radius: 0;
        background: #fff;
        color: #1d2730;
        cursor: pointer;
        overflow: hidden;
        text-align: left;
        text-overflow: ellipsis;
        font-size: 12px;
        font-weight: 500;
        line-height: 18px;
        white-space: nowrap;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-option[hidden] {
        display: none;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-option:hover,
      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-option.is-selected {
        background: #eef5ff;
        color: #1f66b8;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__ai-model-empty {
        padding: 10px 11px;
        color: #8a9299;
        font-size: 12px;
        line-height: 18px;
        text-align: center;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__textarea {
        min-height: 72px;
        max-height: 240px;
        overflow-y: hidden;
        padding: 10px 11px;
        resize: none;
        line-height: 20px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__text-input::placeholder,
      .${SETTINGS_PANEL_CLASS} .better-settings__textarea::placeholder {
        color: #a1aab3;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__text-input:focus,
      .${SETTINGS_PANEL_CLASS} .better-settings__select:focus,
      .${SETTINGS_PANEL_CLASS} .better-settings__textarea:focus {
        border-color: #2775d1;
        background: #fff;
        box-shadow: 0 0 0 3px rgba(39, 117, 209, 0.12);
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__add {
        height: 32px;
        flex: 0 0 auto;
        padding: 0 10px;
        border: 0;
        border-radius: 6px;
        background: #2775d1;
        color: #fff;
        cursor: pointer;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__text-button {
        height: auto;
        padding: 0;
        border: 0;
        background: transparent;
        color: #2775d1;
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
        line-height: 18px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__text-button:hover {
        text-decoration: underline;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__actions {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 12px -12px -12px;
        padding: 12px;
        border-top: 1px solid #eef0f2;
        background: #fff;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__primary {
        height: 34px;
        flex: 0 0 auto;
        padding: 0 14px;
        border: 0;
        border-radius: 7px;
        background: #2775d1;
        color: #fff;
        cursor: pointer;
        font-size: 13px;
        font-weight: 600;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__primary:hover {
        background: #1f66b8;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__primary:disabled {
        cursor: default;
        opacity: 0.65;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__connection-test {
        width: 78px;
        padding: 0 10px;
        white-space: nowrap;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__connection-test.is-ok {
        background: #13a97c;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__connection-test.is-ok:hover {
        background: #0b806f;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__connection-test.is-error {
        background: #e54858;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__connection-test.is-error:hover {
        background: #d33b4a;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__message {
        min-width: 0;
        overflow: hidden;
        color: #8a9299;
        font-size: 12px;
        line-height: 18px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__list {
        display: flex;
        max-height: var(--better-settings-list-max-height, 190px);
        overflow-y: auto;
        flex-direction: column;
        gap: 6px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__keyword {
        display: flex;
        min-width: 0;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 8px;
        border-radius: 6px;
        background: #f7f8f9;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__keyword-text {
        min-width: 0;
        flex: 1 1 auto;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__keyword-scope {
        flex: 0 0 auto;
        padding: 1px 6px;
        border-radius: 999px;
        background: #e9f2ff;
        color: #2775d1;
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__keyword-actions {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        gap: 6px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__keyword-count {
        color: #8a9299;
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__remove {
        flex: 0 0 auto;
        border: 0;
        background: transparent;
        color: #8a9299;
        cursor: pointer;
        font-size: 14px;
      }

      .${SETTINGS_PANEL_CLASS} .better-settings__empty {
        color: #a8afb7;
        line-height: 18px;
      }

      .${HOME_LAYOUT_CLASS} .${TOP_MENU_PANEL_CLASS} {
        box-sizing: border-box;
        display: none;
        position: absolute;
        top: calc(100% + 10px);
        left: 0;
        z-index: 9999;
        min-width: 220px;
        padding: 10px;
        border: 1px solid #eef0f2;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 10px 30px rgba(20, 25, 30, 0.12);
      }

      .${HOME_LAYOUT_CLASS} .${TOP_MENU_CLASS}.${TOP_MENU_OPEN_CLASS} .${TOP_MENU_PANEL_CLASS} {
        display: block;
      }

      .${HOME_LAYOUT_CLASS} .${TOP_MENU_CLASS} .hb-websit__left-section {
        box-sizing: border-box;
        display: flex !important;
        width: 100%;
        min-height: 0 !important;
        height: auto !important;
        max-height: none !important;
        align-items: stretch;
        flex-direction: column;
        gap: 10px;
      }

      .${HOME_LAYOUT_CLASS} .${TOP_MENU_CLASS} .hb-website__catalog {
        box-sizing: border-box;
        display: flex !important;
        min-width: 0;
        flex: 0 0 auto !important;
        height: auto !important;
        min-height: 0 !important;
        max-height: none !important;
        flex-direction: column;
        gap: 6px;
        padding: 0;
        overflow: hidden;
        background: transparent;
      }

      .${HOME_LAYOUT_CLASS} .${TOP_MENU_CLASS} .hb-view-catalog__button {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        height: 40px;
        margin: 0 !important;
        padding: 0 12px !important;
        justify-content: flex-start;
        border-radius: 6px;
      }

      .${HOME_LAYOUT_CLASS} .level-tag__wrapper.level-1,
      .${HOME_LAYOUT_CLASS} .level-tag__wrapper.level-2,
      .${HOME_LAYOUT_CLASS} .level-tag__wrapper.level-3,
      .${HOME_LAYOUT_CLASS} .level-tag__wrapper.level-4,
      .${HOME_LAYOUT_CLASS} .level-tag__wrapper.level-5,
      .${HOME_LAYOUT_CLASS} .level-tag__wrapper.level-6,
      .${HOME_LAYOUT_CLASS} .hb-level-tag.hb-level-1,
      .${HOME_LAYOUT_CLASS} .hb-level-tag.hb-level-2,
      .${HOME_LAYOUT_CLASS} .hb-level-tag.hb-level-3,
      .${HOME_LAYOUT_CLASS} .hb-level-tag.hb-level-4,
      .${HOME_LAYOUT_CLASS} .hb-level-tag.hb-level-5,
      .${HOME_LAYOUT_CLASS} .hb-level-tag.hb-level-6 {
        border-radius: 3px;
        background: #eef0f2 !important;
        color: #59636e !important;
      }

      .${HOME_LAYOUT_CLASS} .better-default-level-tag {
        display: inline-flex !important;
        vertical-align: middle;
        flex: 0 0 auto;
        align-items: center;
        width: auto !important;
        min-width: 0;
        margin: 0 5px;
      }

      .${HOME_LAYOUT_CLASS} .comment-children-item > .better-default-level-tag {
        position: relative;
        top: -1px;
      }

      .${HOME_LAYOUT_CLASS} .better-default-level-tag .level-tag__wrapper,
      .${HOME_LAYOUT_CLASS} .better-default-level-tag .hb-level-tag__inner {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        min-width: 28px;
        height: 17px;
        padding: 0 6px;
        border: 1px solid rgba(96, 117, 139, 0.2);
        border-radius: 999px !important;
        background: linear-gradient(180deg, #ffffff 0%, #eef3f8 100%) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.75), 0 1px 2px rgba(31, 41, 55, 0.08);
        color: #4f6477 !important;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0;
        line-height: 15px;
        white-space: nowrap;
      }

      .${HOME_LAYOUT_CLASS} .${TOP_MENU_CLASS} .hb-website__post-btn {
        display: inline-flex !important;
        width: 100% !important;
        height: 40px !important;
        min-width: 0;
        align-items: center !important;
        justify-content: center !important;
        margin: 0 !important;
        padding: 0 14px !important;
        border-radius: 6px !important;
      }

      .${HOT_SEARCH_SIDEBAR_CLASS} {
        box-sizing: border-box;
        position: fixed;
        top: 88px;
        bottom: 20px;
        left: 14px;
        z-index: 9998;
        width: min(354px, calc(100vw - 28px));
        max-width: calc(100vw - 24px);
        overflow: hidden;
        pointer-events: none;
        isolation: isolate;
      }

      .${HOT_SEARCH_SIDEBAR_TOGGLE_CLASS} {
        box-sizing: border-box;
        position: absolute;
        top: 50%;
        left: 0;
        z-index: 2;
        width: 34px;
        min-height: 92px;
        padding: 14px 5px;
        border: 1px solid #d7e4f1;
        border-radius: 0 14px 14px 0;
        background: linear-gradient(180deg, #ffffff 0%, #f5f9fd 100%);
        color: #2775d1;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(39, 78, 120, 0.14), 0 1px 2px rgba(20, 25, 30, 0.06);
        pointer-events: auto;
        transform: translateY(-50%);
        backface-visibility: hidden;
        writing-mode: vertical-rl;
        letter-spacing: 0;
        font-size: 13px;
        font-weight: 600;
        transition: left 0.2s ease;
      }

      .${HOT_SEARCH_SIDEBAR_CLASS}.${HOT_SEARCH_SIDEBAR_OPEN_CLASS} .${HOT_SEARCH_SIDEBAR_TOGGLE_CLASS} {
        left: min(320px, calc(100vw - 62px));
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} {
        box-sizing: border-box;
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        z-index: 1;
        width: 320px;
        max-width: calc(100vw - 62px);
        overflow: auto;
        padding: 16px;
        border: 1px solid #e4ebf2;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.98);
        box-shadow: 0 16px 40px rgba(20, 49, 79, 0.16), 0 2px 8px rgba(20, 25, 30, 0.06);
        pointer-events: auto;
        backface-visibility: hidden;
        transform: translate3d(-100%, 0, 0);
        transition: transform 0.2s ease;
      }

      .${HOT_SEARCH_SIDEBAR_CLASS}.${HOT_SEARCH_SIDEBAR_OPEN_CLASS} .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} {
        transform: translate3d(0, 0, 0);
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .game-rank__aside-hot-game {
        margin: 0 !important;
      }

      .${HOT_SEARCH_SIDEBAR_CLASS} .hot-search {
        display: block !important;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .aside-hot-gmae__header {
        margin-top: 0 !important;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__loading,
      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__empty,
      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__error {
        padding: 18px 8px;
        color: #8a9299;
        font-size: 13px;
        line-height: 20px;
        text-align: center;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__tabs {
        display: flex;
        gap: 14px;
        margin: 0 -2px 14px;
        padding: 0 2px;
        overflow-x: auto;
        border-bottom: 1px solid #edf1f5;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__tab {
        flex: 0 0 auto;
        min-height: 30px;
        padding: 0 0 8px;
        border: 0;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: #8a9299;
        cursor: pointer;
        font-size: 13px;
        line-height: 18px;
        transition: color 0.16s ease, border-color 0.16s ease;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__tab:hover {
        color: #2775d1;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__tab--active {
        border-bottom-color: #2775d1;
        color: #14191e;
        font-weight: 600;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__item {
        display: grid;
        grid-template-columns: 22px minmax(0, 1fr);
        gap: 8px;
        align-items: start;
        color: inherit;
        text-decoration: none;
        border-radius: 8px;
        padding: 5px 6px;
        margin: 0 -6px;
        transition: background 0.16s ease;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__item:hover {
        background: #f3f7fb;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__index {
        display: inline-flex;
        width: 22px;
        height: 22px;
        align-items: center;
        justify-content: center;
        border-radius: 6px;
        background: #f3f4f5;
        color: #59636e;
        font-size: 12px;
        font-weight: 600;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__item:nth-child(1) .better-hot-search__index {
        background: #fff0ed;
        color: #e45b47;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__item:nth-child(2) .better-hot-search__index {
        background: #fff6e5;
        color: #c98520;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__item:nth-child(3) .better-hot-search__index {
        background: #eef5ff;
        color: #4d78b8;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__name {
        overflow: hidden;
        color: #14191e;
        font-size: 13px;
        line-height: 20px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__desc {
        display: -webkit-box;
        overflow: hidden;
        margin-top: 2px;
        color: #8a9299;
        font-size: 12px;
        line-height: 17px;
        -webkit-box-orient: vertical;

      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__footer {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        margin-top: 16px;
        padding-top: 14px;
        border-top: 1px solid #edf1f5;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .${HOT_SEARCH_CLOSE_BUTTON_CLASS} {
        display: block;
        margin: 0;
        padding: 0;
        border: 0;
        background: transparent;
        color: #8a9299;
        cursor: pointer;
        font-size: 11px;
        font-weight: 400;
        line-height: 16px;
        transition: color 0.16s ease;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .${HOT_SEARCH_CLOSE_BUTTON_CLASS}:hover {
        color: #59636e;
        text-decoration: underline;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .${HOT_SEARCH_CLOSE_BUTTON_CLASS}:focus-visible {
        outline: 2px solid rgba(89, 99, 110, 0.25);
        outline-offset: 2px;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__footer-hint {
        display: flex;
        position: relative;
        width: 14px;
        height: 14px;
        margin: 0;
        align-items: center;
        justify-content: center;
        border: 1px solid #c7cdd3;
        border-radius: 50%;
        color: #a1a8b0;
        cursor: help;
        font-size: 11px;
        line-height: 14px;
        text-align: center;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__footer-hint::after {
        content: attr(data-tooltip);
        position: absolute;
        bottom: calc(100% + 7px);
        left: 50%;
        z-index: 4;
        width: max-content;
        max-width: 210px;
        padding: 5px 8px;
        border-radius: 5px;
        background: rgba(38, 43, 49, 0.94);
        color: #fff;
        box-shadow: 0 4px 12px rgba(20, 25, 30, 0.16);
        font-size: 11px;
        font-weight: 400;
        line-height: 16px;
        opacity: 0;
        pointer-events: none;
        transform: translate(-50%, 3px);
        transition: opacity 0.14s ease, transform 0.14s ease;
        white-space: nowrap;
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__footer-hint:hover::after,
      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__footer-hint:focus-visible::after {
        opacity: 1;
        transform: translate(-50%, 0);
      }

      .${HOT_SEARCH_SIDEBAR_PANEL_CLASS} .better-hot-search__footer-hint:focus-visible {
        outline: 2px solid rgba(89, 99, 110, 0.25);
        outline-offset: 2px;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} {
        --better-row-min-height: 0px;
        box-sizing: border-box;
        display: grid;
        position: relative;
        left: calc(50% - 50vw);
        grid-template-columns: minmax(0, var(--better-feed-post-column, 70fr)) minmax(0, var(--better-feed-comment-column, 30fr));
        gap: 0;
        align-items: start;
        width: var(--better-feed-total-width, 92vw) !important;
        max-width: calc(100vw - 24px) !important;
        margin: 0 0 14px max(12px, calc(50vw - var(--better-feed-half-width, 46vw)));
        border: 1px solid #eef0f2;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 1px 2px rgba(20, 25, 30, 0.04);
        overflow: hidden;
        transform: none;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS}.better-xiaoheihe-feed-row--no-images {
        --better-row-min-height: 360px;
      }

      .${HOME_LAYOUT_CLASS} #page-user-profile > .content > .list {
        box-sizing: border-box !important;
        position: relative !important;
        left: calc(50% - 50vw) !important;
        flex: 0 0 var(--better-feed-total-width, 92vw) !important;
        min-width: 0 !important;
        width: var(--better-feed-total-width, 92vw) !important;
        max-width: calc(100vw - 24px) !important;
        margin-right: 0 !important;
        margin-left: max(12px, calc(50vw - var(--better-feed-half-width, 46vw))) !important;
        transform: none !important;
      }

      .${HOME_LAYOUT_CLASS} #page-topic-link .topic-link__panel {
        box-sizing: border-box !important;
        position: relative !important;
        left: calc(50% - 50vw) !important;
        flex: 0 0 var(--better-feed-total-width, 92vw) !important;
        min-width: 0 !important;
        width: var(--better-feed-total-width, 92vw) !important;
        max-width: calc(100vw - 24px) !important;
        margin-right: 0 !important;
        margin-left: max(12px, calc(50vw - var(--better-feed-half-width, 46vw))) !important;
        transform: none !important;
      }

      .${HOME_LAYOUT_CLASS} #page-user-profile > .content > .list > .user-profile-page-header,
      .${HOME_LAYOUT_CLASS} #page-user-profile > .content > .list > .user-profile-wrapper,
      .${HOME_LAYOUT_CLASS} #page-user-profile > .content > .list > .post-link-wrapper,
      .${HOME_LAYOUT_CLASS} #page-user-profile .user-profile__list {
        box-sizing: border-box !important;
        min-width: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS} .hb-cpt__scroll-list.hb-bbs-home .${ROW_CLASS},
      .${HOME_LAYOUT_CLASS} .search-result__list.general > .search-result__link.${ROW_CLASS},
      .${HOME_LAYOUT_CLASS} #page-user-profile .user-profile__list > .${ROW_CLASS},
      .${HOME_LAYOUT_CLASS} #page-topic-link .topic-link__list .${ROW_CLASS} {
        left: auto;
        width: 100% !important;
        max-width: 100% !important;
        margin-right: 0;
        margin-left: 0;
        transform: none;
      }

      .${HOME_LAYOUT_CLASS} .search-result__link.${ROW_CLASS} {
        border-bottom: 1px solid #eef0f2;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-list-content,
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-content {
        box-sizing: border-box !important;
        min-height: var(--better-row-min-height) !important;
        min-width: 0 !important;
        max-width: 100% !important;
        width: 100% !important;
        overflow: hidden !important;
        border-bottom: 0 !important;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-list-content *,
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-content * {
        min-width: 0 !important;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-list-content img,
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-list-content video,
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-list-content canvas,
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-content img,
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-content video,
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-content canvas {
        max-width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-list-content [class*="image"],
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-list-content [class*="img"],
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-list-content [class*="media"],
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-list-content [class*="picture"],
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-content [class*="image"],
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-content [class*="img"],
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-content [class*="media"],
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} > .hb-cpt__bbs-content [class*="picture"] {
        max-width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS} .better-native-feed-images--row {
        display: grid !important;
        position: relative !important;
        height: auto !important;
        grid-template-columns: repeat(var(--better-native-image-count), minmax(0, 1fr));
        gap: 4px;
      }

      .${HOME_LAYOUT_CLASS} .better-native-feed-images--row > .bbs-content__image {
        width: auto !important;
        height: auto !important;
        aspect-ratio: 1;
        position: relative !important;
        top: auto !important;
        left: auto !important;
      }

      .${HOME_LAYOUT_CLASS} .better-native-feed-images--row > .bbs-content__image > .hb-cpt__image-elem {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover;
      }

      .${HOME_LAYOUT_CLASS} .better-native-feed-images--row > .bbs-content__image > .hb-cpt__image--default {
        height: 100% !important;
      }

      .${HOME_LAYOUT_CLASS} .better-native-feed-images--feature {
        display: grid !important;
        position: relative !important;
        height: 240px !important;
        grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
        grid-template-rows: repeat(2, minmax(0, 1fr));
        gap: 4px;
      }

      .${HOME_LAYOUT_CLASS} .better-native-feed-images--feature > .bbs-content__image {
        width: auto !important;
        height: auto !important;
        position: relative !important;
        top: auto !important;
        left: auto !important;
      }

      .${HOME_LAYOUT_CLASS} .better-native-feed-images--feature > .bbs-content__image:first-child {
        grid-row: 1 / -1;
      }

      .${HOME_LAYOUT_CLASS} .better-native-feed-images--feature > .bbs-content__image > .hb-cpt__image-elem {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover;
      }

      .${HOME_LAYOUT_CLASS} .better-native-feed-images--feature > .bbs-content__image > .hb-cpt__image--default {
        height: 100% !important;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .bbs-content__imgs-wrapper {
        position: relative !important;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .bbs-content__imgs-wrapper > .bbs-content__image-cnt {
        box-sizing: border-box;
        display: inline-flex !important;
        position: absolute !important;
        right: 8px !important;
        bottom: 8px !important;
        top: auto !important;
        left: auto !important;
        z-index: 2;
        min-width: 48px;
        height: 28px;
        align-items: center;
        justify-content: center;
        padding: 0 10px;
        border: 1px solid rgba(255, 255, 255, 0.24);
        border-radius: 999px !important;
        background: rgba(20, 25, 30, 0.68);
        box-shadow: 0 2px 8px rgba(20, 25, 30, 0.2);
        color: #fff;
        font-size: 13px;
        font-weight: 700;
        line-height: 26px;
        pointer-events: none;
      }

      .${HOME_LAYOUT_CLASS} .better-feed-fallback-images {
        display: grid;
        height: 240px;
        grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
        grid-template-rows: repeat(2, minmax(0, 1fr));
        gap: 4px;
        margin-top: 10px;
        overflow: hidden;
        border-radius: 6px;
        background: #f3f4f5;
      }

      .${HOME_LAYOUT_CLASS} .better-feed-fallback-images[data-visible-count="1"] {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(0, 1fr);
      }

      .${HOME_LAYOUT_CLASS} .better-feed-fallback-images[data-visible-count="2"] {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-template-rows: minmax(0, 1fr);
      }

      .${HOME_LAYOUT_CLASS} .better-feed-fallback-image-wrap:first-child {
        grid-row: 1 / -1;
      }

      .${HOME_LAYOUT_CLASS} .better-feed-fallback-images[data-visible-count="1"] .better-feed-fallback-image-wrap:first-child,
      .${HOME_LAYOUT_CLASS} .better-feed-fallback-images[data-visible-count="2"] .better-feed-fallback-image-wrap:first-child {
        grid-row: auto;
      }

      .${HOME_LAYOUT_CLASS} .better-feed-fallback-image {
        display: block;
        width: 100%;
        height: 100%;
        min-height: 0;
        object-fit: cover;
      }

      .${HOME_LAYOUT_CLASS} .better-feed-fallback-image-wrap {
        min-width: 0;
        min-height: 0;
        position: relative;
        overflow: hidden;
        background: #f3f4f5;
      }

      .${HOME_LAYOUT_CLASS} .better-feed-fallback-more {
        display: flex;
        position: absolute;
        inset: 0;
        align-items: center;
        justify-content: center;
        background: rgba(20, 25, 30, 0.52);
        color: #fff;
        font-size: 18px;
        font-weight: 600;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .content-list__like,
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .bbs-new-style-bottom__like {
        cursor: pointer;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .content-list__like.better-link-award--active,
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .bbs-new-style-bottom__like.better-link-award--active {
        color: #2775d1;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .content-list__like.better-link-award--loading,
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .bbs-new-style-bottom__like.better-link-award--loading {
        opacity: 0.75;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-ai-summary-button,
      .${HOME_LAYOUT_CLASS} .link-comment .better-ai-summary-button,
      .${HOME_LAYOUT_CLASS} .hb-bbs-link__header .better-ai-summary-button {
        display: inline-flex;
        width: 26px;
        height: 26px;
        align-items: center;
        justify-content: center;
        margin-left: auto;
        margin-right: 0;
        border: 1px solid #d8dfe6;
        border-radius: 50%;
        background: transparent;
        color: #2775d1;
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
        line-height: 1;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-ai-summary-button:hover,
      .${HOME_LAYOUT_CLASS} .link-comment .better-ai-summary-button:hover,
      .${HOME_LAYOUT_CLASS} .hb-bbs-link__header .better-ai-summary-button:hover {
        background: #e9f2ff;
        border-color: #9ec6f2;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-feed-unfavourite-button {
        box-sizing: border-box;
        display: inline-flex;
        height: 26px;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        gap: 4px;
        margin-left: 6px;
        margin-right: 2px;
        padding: 0 9px;
        border: 1px solid #f0cdcd;
        border-radius: 13px;
        background: #fff7f7;
        color: #c24b4b;
        cursor: pointer;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        line-height: 1;
        white-space: nowrap;
        transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .bbs-list-content__header:not(.better-ai-summary-header) .better-feed-unfavourite-button {
        margin-left: auto;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-feed-unfavourite-button:hover:not(:disabled) {
        border-color: #df9c9c;
        background: #fff0f0;
        color: #b3261e;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-feed-unfavourite-button:focus-visible {
        outline: 2px solid rgba(39, 117, 209, 0.72);
        outline-offset: 2px;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-feed-unfavourite-button:disabled {
        cursor: wait;
        opacity: 0.68;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-feed-unfavourite-button__icon {
        width: 13px;
        height: 13px;
        flex: 0 0 auto;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .bbs-list-content__header.better-ai-summary-header .list-cotent__operation-btn,
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .bbs-list-content__header.better-ai-summary-header .list-content__operation-btn {
        margin-left: 4px !important;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-feed-unfavourite-button + .list-cotent__operation-btn,
      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-feed-unfavourite-button + .list-content__operation-btn {
        margin-left: 4px !important;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-ai-summary-button.is-loading,
      .${HOME_LAYOUT_CLASS} .link-comment .better-ai-summary-button.is-loading,
      .${HOME_LAYOUT_CLASS} .hb-bbs-link__header .better-ai-summary-button.is-loading {
        position: relative;
        color: transparent;
        pointer-events: none;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-ai-summary-button.is-loading::after,
      .${HOME_LAYOUT_CLASS} .link-comment .better-ai-summary-button.is-loading::after,
      .${HOME_LAYOUT_CLASS} .hb-bbs-link__header .better-ai-summary-button.is-loading::after {
        content: "";
        box-sizing: border-box;
        position: absolute;
        width: 17px;
        height: 17px;
        border: 2px solid rgba(39, 117, 209, 0.22);
        border-top-color: #2775d1;
        border-radius: 50%;
        animation: better-ai-summary-spin 0.8s linear infinite;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-ai-summary-button.is-complete,
      .${HOME_LAYOUT_CLASS} .link-comment .better-ai-summary-button.is-complete,
      .${HOME_LAYOUT_CLASS} .hb-bbs-link__header .better-ai-summary-button.is-complete {
        border-color: #78c7a5;
        background: #eaf8f1;
        color: #0b806f;
        font-size: 0;
        animation: better-ai-summary-complete-pop 0.52s cubic-bezier(0.22, 1.35, 0.36, 1) both;
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-ai-summary-button.is-complete::after,
      .${HOME_LAYOUT_CLASS} .link-comment .better-ai-summary-button.is-complete::after,
      .${HOME_LAYOUT_CLASS} .hb-bbs-link__header .better-ai-summary-button.is-complete::after {
        content: "✓";
        font-size: 16px;
        font-weight: 800;
        line-height: 1;
        animation: better-ai-summary-check-in 0.42s 0.08s cubic-bezier(0.22, 1.35, 0.36, 1) both;
      }

      @keyframes better-ai-summary-complete-pop {
        0% {
          box-shadow: 0 0 0 0 rgba(11, 128, 111, 0);
          transform: scale(0.82);
        }
        55% {
          box-shadow: 0 0 0 7px rgba(11, 128, 111, 0.13);
          transform: scale(1.12);
        }
        100% {
          box-shadow: 0 0 0 0 rgba(11, 128, 111, 0);
          transform: scale(1);
        }
      }

      @keyframes better-ai-summary-check-in {
        0% {
          opacity: 0;
          transform: scale(0.35) rotate(-22deg);
        }
        70% {
          opacity: 1;
          transform: scale(1.18) rotate(4deg);
        }
        100% {
          opacity: 1;
          transform: scale(1) rotate(0);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .${HOME_LAYOUT_CLASS} .better-ai-summary-button.is-complete,
        .${HOME_LAYOUT_CLASS} .better-ai-summary-button.is-complete::after {
          animation: none;
        }
      }

      @keyframes better-ai-summary-spin {
        to {
          transform: rotate(360deg);
        }
      }

      .${HOME_LAYOUT_CLASS} .${ROW_CLASS} .better-link-publish-time {
        flex: 0 0 auto;
        margin-right: 8px;
        color: #a8afb7;
        font-size: 12px;
        line-height: 20px;
        white-space: nowrap;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} {
        box-sizing: border-box;
        display: flex;
        align-self: start;
        height: var(--better-row-height, auto);
        max-height: var(--better-row-height, none);
        min-height: var(--better-row-min-height);
        overflow: hidden;
        padding: 14px 16px;
        border-left: 1px solid #f1f2f4;
        background: #fff;
        color: #14191e;
        flex-direction: column;
        font-size: 13px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 10px;
        color: #59636e;
        font-size: 13px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__toolbar,
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__toolbar {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__filtered-count,
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__filtered-count {
        color: #8a9299;
        font-size: 12px;
        line-height: 16px;
        white-space: nowrap;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__sort-group,
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__sort-group {
        display: inline-flex;
        overflow: hidden;
        border: 1px solid #dde2e7;
        border-radius: 6px;
        background: #fff;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__sort-option,
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__sort-option {
        height: 22px;
        padding: 0 6px;
        border: 0;
        border-right: 1px solid #eef0f2;
        background: transparent;
        color: #59636e;
        cursor: pointer;
        font-size: 12px;
        line-height: 22px;
        white-space: nowrap;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__sort-option:last-child,
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__sort-option:last-child {
        border-right: 0;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__sort-option:hover,
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__sort-option:hover {
        background: #f5f8fb;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__sort-option[aria-pressed="true"],
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__sort-option[aria-pressed="true"] {
        background: #2775d1;
        color: #fff;
        font-weight: 600;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__cy-toggle,
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__cy-toggle {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 0;
        border: 0;
        background: transparent;
        color: #8a9299;
        cursor: pointer;
        font-size: 12px;
        white-space: nowrap;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__cy-toggle-switch,
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__cy-toggle-switch {
        position: relative;
        width: 28px;
        height: 16px;
        flex: 0 0 auto;
        border-radius: 999px;
        background: #d8dde2;
        transition: background 0.16s ease;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__cy-toggle-switch::after,
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__cy-toggle-switch::after {
        content: "";
        position: absolute;
        top: 2px;
        left: 2px;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 3px rgba(20, 25, 30, 0.18);
        transition: transform 0.16s ease;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__cy-toggle[aria-pressed="true"],
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__cy-toggle[aria-pressed="true"] {
        color: #2775d1;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__cy-toggle[aria-pressed="true"] .better-comment-preview__cy-toggle-switch,
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__cy-toggle[aria-pressed="true"] .better-comment-preview__cy-toggle-switch {
        background: #2775d1;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__cy-toggle[aria-pressed="true"] .better-comment-preview__cy-toggle-switch::after,
      .${HOME_LAYOUT_CLASS} .link-comment .better-comment-preview__cy-toggle[aria-pressed="true"] .better-comment-preview__cy-toggle-switch::after {
        transform: translateX(12px);
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__list {
        display: flex;
        min-height: 0;
        overflow-x: hidden;
        overflow-y: auto;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 10px;
        padding-right: 4px;
        overscroll-behavior: contain;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__list::-webkit-scrollbar {
        width: 4px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__list::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: #d8dde2;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__list::-webkit-scrollbar-track {
        background: transparent;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__group {
        min-width: 0;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__item {
        min-width: 0;
        cursor: pointer;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text-row {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        min-width: 0;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text-row .better-comment-preview__text {
        flex: 1 1 auto;
        min-width: 0;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text-row .better-comment-preview__up {
        flex: 0 0 auto;
        margin-top: 4px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text-wrapper {
        position: relative;
        flex: 1 1 auto;
        min-width: 0;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__expand-button {
        position: absolute;
        bottom: 0;
        right: 0;
        display: none;
        padding: 0 2px 0 8px;
        border: 0;
        background: linear-gradient(to right, rgba(255, 255, 255, 0), #fff 25%, #fff);
        color: #2775d1;
        cursor: pointer;
        font-size: 13px;
        line-height: 1.45;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__expand-button.is-expanded {
        position: static;
        display: block;
        margin-top: 4px;
        padding: 0;
        background: transparent;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__expand-button:hover {
        text-decoration: underline;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__user-header {
        display: flex;
        min-width: 0;
        height: auto;
        align-items: center;
        justify-content: flex-start;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__user {
        display: inline-flex;
        min-width: 0;
        max-width: 100%;
        align-items: center;
        color: inherit;
        text-decoration: none;
        vertical-align: top;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__user-avatar {
        flex: 0 0 auto;
        margin-right: 4px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__body {
        min-width: 0;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__name {
        display: block;
        max-width: 130px;
        overflow: hidden;
        margin: 0;
        color: #14191e;
        font-weight: 600;
        line-height: 18px;
        text-overflow: ellipsis;
        white-space: nowrap;
        vertical-align: top;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__owner {
        display: inline-block;
        margin-left: 4px;
        padding: 0 3px;
        border-radius: 2px;
        background: #eef5ff;
        color: #2775d1;
        font-size: 10px;
        line-height: 14px;
        vertical-align: top;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__level {
        display: inline-flex;
        flex: 0 0 auto;
        margin-left: 4px;
        vertical-align: top;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text {
        display: -webkit-box;
        overflow: hidden;
        margin-top: 4px;
        position: relative;
        color: #333a42;
        line-height: 1.45;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
        word-break: break-word;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .comment-item__content.cy {
        min-height: 22px;
        text-indent: 20px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .comment-item__content.cy::before {
        content: "";
        position: absolute;
        top: 3px;
        left: 0;
        width: 16px;
        height: 16px;
        background: 0 0 / 100% 100% url(https://imgheybox.max-c.com/oa/2024/10/31/ce360d2affd7976e27e5c68a3de676c7.png);
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text a,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text a {
        color: #2775d1;
        text-decoration: none;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text a:hover,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text a:hover {
        text-decoration: underline;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text a[data-better-link-type],
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text a[data-better-link-type] {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        margin: 0 1px;
        padding: 0 4px;
        border-radius: 4px;
        line-height: 1.35;
        vertical-align: -1px;
        white-space: nowrap;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text a[data-better-link-type]::before,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text a[data-better-link-type]::before {
        flex: 0 0 auto;
        font-size: 12px;
        line-height: 1;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text a[data-better-link-type="game"],
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text a[data-better-link-type="game"] {
        background: #eef6ff;
        color: #1f6fc7;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text a[data-better-link-type="game"]::before,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text a[data-better-link-type="game"]::before {
        content: "\\1F3AE";
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text a[data-better-link-type="user"],
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text a[data-better-link-type="user"] {
        background: #f3f6f8;
        color: #59636e;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__text a[data-better-link-type="user"]::before,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text a[data-better-link-type="user"]::before {
        content: "\\1F464";
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__time {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 4px;
        color: #a8afb7;
        font-size: 12px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__images {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 6px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__image-link {
        display: block;
        overflow: hidden;
        max-width: min(160px, 100%);
        border-radius: 6px;
        background: #f3f4f5;
        cursor: zoom-in;
        line-height: 0;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply .better-comment-preview__image-link {
        max-width: min(132px, 100%);
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__image {
        display: block;
        width: 100%;
        max-height: 150px;
        object-fit: cover;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply .better-comment-preview__image {
        max-height: 120px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__ip::before {
        content: "·";
        margin: 0 2px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply {
        margin: 7px 0 0 32px;
        padding: 7px 8px;
        border-radius: 6px;
        background: #f7f8f9;
        color: #59636e;
        cursor: pointer;
        font-size: 12px;
        line-height: 1.45;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text {
        display: -webkit-box;
        overflow: hidden;
        margin-top: 3px;
        position: relative;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
        word-break: break-word;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text.comment-item__content.cy::before {
        top: 1px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text-row {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        min-width: 0;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text-row .better-comment-preview__reply-text {
        flex: 1 1 auto;
        min-width: 0;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-text-row .better-comment-preview__up {
        flex: 0 0 auto;
        margin-top: 3px;
        font-size: 12px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-meta {
        margin-top: 3px;
        color: #a8afb7;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-footer {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 4px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-footer .better-comment-preview__reply-meta {
        min-width: 0;
        margin-top: 0;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-action {
        padding: 0;
        border: 0;
        background: transparent;
        color: #8a9299;
        cursor: pointer;
        font-size: 12px;
        line-height: 18px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-action:hover {
        color: #2775d1;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-form {
        display: flex;
        flex-direction: column;
        gap: 0;
        margin: 8px 0 0 32px;
        padding: 8px 16px;
        border: 1px solid #eef0f2;
        border-radius: 0 0 8px 8px;
        background: var(--color-background-2, #fff);
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} > .better-comment-preview__reply-form {
        margin: 8px 0 0;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-form[data-submitting="true"] {
        opacity: 0.82;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-form:focus-within {
        border-color: #dce2e8;
        box-shadow: 0 6px 18px rgba(20, 25, 30, 0.06);
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-input {
        box-sizing: border-box;
        width: 100%;
        min-height: 40px;
        max-height: 96px;
        overflow-y: auto;
        padding: 4px 0 8px;
        border: 0;
        border-radius: 0;
        outline: none;
        background: transparent;
        color: var(--color-font-1, #14191e);
        cursor: text;
        font: inherit;
        line-height: 1.45;
        white-space: pre-wrap;
        word-break: break-word;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-input:focus {
        border-color: transparent;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-input:empty::before {
        content: attr(data-placeholder);
        color: #a8afb7;
        pointer-events: none;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-attachments {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 6px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-attachment {
        position: relative;
        width: 54px;
        height: 54px;
        overflow: hidden;
        border-radius: 6px;
        background: var(--color-background-1, #f3f4f5);
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-attachment-image {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-attachment-remove {
        display: inline-flex;
        position: absolute;
        top: 2px;
        right: 2px;
        width: 18px;
        height: 18px;
        align-items: center;
        justify-content: center;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: rgba(20, 25, 30, 0.66);
        color: #fff;
        cursor: pointer;
        font-size: 14px;
        line-height: 1;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-file-input {
        display: none;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-input-emoji {
        display: inline-block;
        width: 1.55em;
        height: 1.55em;
        margin: 0 1px;
        object-fit: contain;
        vertical-align: -0.34em;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-tools {
        position: relative;
        z-index: 2147483646;
        display: flex;
        align-items: center;
        flex: 1 1 auto;
        min-width: 0;
        gap: 8px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__emoji-toggle,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__image-upload {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        flex: 0 0 auto;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: var(--color-font-3, #8c9199);
        cursor: pointer;
        font-size: 20px;
        line-height: 1;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__emoji-toggle-icon,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__image-upload-icon {
        display: inline-block;
        width: 20px;
        height: 20px;
        background: currentColor;
        font-size: 20px;
        line-height: 1;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__emoji-toggle-icon {
        -webkit-mask: url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill='black' d='M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20Zm0-2a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.5 11a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm7 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3ZM8 14h8c-.5 2-1.9 3-4 3s-3.5-1-4-3Z'/%3E%3C/svg%3E") center / contain no-repeat;
        mask: url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill='black' d='M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20Zm0-2a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.5 11a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm7 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3ZM8 14h8c-.5 2-1.9 3-4 3s-3.5-1-4-3Z'/%3E%3C/svg%3E") center / contain no-repeat;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__image-upload-icon {
        -webkit-mask: url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill='black' d='M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM5 5h14v9.6l-3.5-3.5a1 1 0 0 0-1.4 0L11 14.2l-1.6-1.6a1 1 0 0 0-1.4 0L5 15.6V5Zm0 14v-.6l3.7-3.7 1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1L19 17.4V19H5Zm4.5-8A2.5 2.5 0 1 1 9.5 6a2.5 2.5 0 0 1 0 5Z'/%3E%3C/svg%3E") center / contain no-repeat;
        mask: url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill='black' d='M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM5 5h14v9.6l-3.5-3.5a1 1 0 0 0-1.4 0L11 14.2l-1.6-1.6a1 1 0 0 0-1.4 0L5 15.6V5Zm0 14v-.6l3.7-3.7 1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1L19 17.4V19H5Zm4.5-8A2.5 2.5 0 1 1 9.5 6a2.5 2.5 0 0 1 0 5Z'/%3E%3C/svg%3E") center / contain no-repeat;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__emoji-toggle:hover,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__emoji-toggle[aria-expanded="true"],
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__image-upload:hover {
        background: var(--color-background-hover, rgba(20, 25, 30, 0.04));
        color: var(--color-font-2, #64696e);
      }

      .${HOME_LAYOUT_CLASS} .better-comment-preview__emoji-panel {
        position: fixed;
        left: var(--better-emoji-panel-left, 12px);
        top: var(--better-emoji-panel-top, 12px);
        z-index: 2147483647 !important;
        width: min(280px, calc(100vw - 48px));
        max-height: var(--better-emoji-panel-max-height, 220px);
        overflow: auto;
        padding: 8px;
        border: 1px solid #dfe5eb;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 10px 24px rgba(20, 25, 30, 0.12);
      }

      .${HOME_LAYOUT_CLASS} .better-comment-preview__emoji-panel[hidden] {
        display: none;
      }

      .${HOME_LAYOUT_CLASS} .better-comment-preview__emoji-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(30px, 1fr));
        gap: 4px;
      }

      .${HOME_LAYOUT_CLASS} .better-comment-preview__emoji-section + .better-comment-preview__emoji-section {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px solid #eef1f4;
      }

      .${HOME_LAYOUT_CLASS} .better-comment-preview__emoji-section-title {
        margin-bottom: 5px;
        color: #8a9299;
        font-size: 12px;
        line-height: 16px;
      }

      .${HOME_LAYOUT_CLASS} .better-comment-preview__emoji-common-row {
        display: flex;
        flex-wrap: nowrap;
        gap: 4px;
        overflow-x: auto;
        padding-bottom: 2px;
      }

      .${HOME_LAYOUT_CLASS} .better-comment-preview__emoji-option {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 30px;
        height: 30px;
        padding: 0;
        border: 0;
        border-radius: 6px;
        background: transparent;
        cursor: pointer;
      }

      .${HOME_LAYOUT_CLASS} .better-comment-preview__emoji-option:hover {
        background: #f0f4f8;
      }

      .${HOME_LAYOUT_CLASS} .better-comment-preview__emoji-option-image {
        width: 24px;
        height: 24px;
        object-fit: contain;
      }

      .${HOME_LAYOUT_CLASS} .better-comment-preview__emoji-panel-state {
        color: #a8afb7;
        font-size: 12px;
        line-height: 18px;
        text-align: center;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-form-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 28px;
        gap: 12px;
        padding-top: 4px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-status {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        color: #a8afb7;
        font-size: 12px;
        line-height: 18px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-status.is-error {
        color: #d64242;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-actions {
        display: inline-flex;
        flex: 0 0 auto;
        gap: 10px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-cancel,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-submit {
        min-width: 52px;
        height: 28px;
        padding: 0 12px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 12px;
        line-height: 28px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-cancel {
        border: 0;
        background: transparent;
        color: var(--color-font-3, #8c9199);
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-submit {
        border: 0;
        background: var(--color-primary-blue, #006ef4);
        color: var(--color-primary-white, #fff);
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-submit:disabled {
        cursor: default;
        opacity: 0.62;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-more {
        display: inline-flex;
        align-items: center;
        margin: 7px 0 0 32px;
        padding: 0;
        border: 0;
        background: transparent;
        color: #2775d1;
        cursor: pointer;
        font-size: 12px;
        line-height: 18px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-more:hover {
        text-decoration: underline;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reply-more:disabled {
        color: #a8afb7;
        cursor: default;
        text-decoration: none;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__loading-more,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__end,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__load-failed {
        color: #a8afb7;
        font-size: 12px;
        line-height: 18px;
        text-align: center;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__emoji {
        display: inline-block;
        width: 1.45em;
        height: 1.45em;
        margin: 0 1px;
        object-fit: contain;
        vertical-align: -0.32em;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__emoji--big {
        width: 2.6em;
        height: 2.6em;
        vertical-align: -0.9em;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__up {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 0;
        border: 0;
        background: transparent;
        color: #c3c8ce;
        cursor: pointer;
        font-size: 12px;
        white-space: nowrap;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__up:hover,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__up--active {
        color: #2775d1;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__up:disabled {
        cursor: default;
        opacity: 0.75;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__up-icon {
        display: inline-block;
        width: 14px;
        height: 14px;
        background: currentColor;
        font-size: 13px;
        line-height: 1;
        -webkit-mask: url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill='black' d='M2 21h4V9H2v12Zm19.5-11.8c-.2-.7-.8-1.2-1.6-1.2h-5.7l.9-4.1v-.3c0-.4-.2-.8-.5-1.1L13.6 1 7 7.6V19c0 1.1.9 2 2 2h8.4c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.1-.5.1-.7v-1.1c0-.6-.3-1.2-.8-1.7Z'/%3E%3C/svg%3E") center / contain no-repeat;
        mask: url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill='black' d='M2 21h4V9H2v12Zm19.5-11.8c-.2-.7-.8-1.2-1.6-1.2h-5.7l.9-4.1v-.3c0-.4-.2-.8-.5-1.1L13.6 1 7 7.6V19c0 1.1.9 2 2 2h8.4c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.1-.5.1-.7v-1.1c0-.6-.3-1.2-.8-1.7Z'/%3E%3C/svg%3E") center / contain no-repeat;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__footer {
        display: flex;
        flex: 0 0 auto;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 12px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__post-comment {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: 26px;
        padding: 0 10px;
        border: 1px solid #d9e5f2;
        border-radius: 6px;
        background: #f7fbff;
        color: #2775d1;
        cursor: pointer;
        font-size: 12px;
        line-height: 24px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__post-comment:hover {
        border-color: #2775d1;
        background: #eef6ff;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__post-comment-icon {
        font-size: 13px;
        line-height: 1;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__open {
        display: block;
        color: #8a9299;
        text-align: center;
        text-decoration: none;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__empty,
      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__loading {
        margin: auto;
        color: #a8afb7;
        text-align: center;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reload {
        display: block;
        margin: 8px auto 0;
        padding: 0;
        border: 0;
        background: transparent;
        color: #2775d1;
        cursor: pointer;
        font-size: 12px;
        line-height: 18px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__reload:hover {
        text-decoration: underline;
      }

      .${IMAGE_VIEWER_CLASS} {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(0, 0, 0, 0.82);
      }

      .${IMAGE_VIEWER_CLASS}[hidden] {
        display: none !important;
      }

      .${IMAGE_VIEWER_CLASS} .better-image-viewer__image {
        display: block;
        max-width: min(92vw, 1280px);
        max-height: 88vh;
        object-fit: contain;
        cursor: zoom-in;
        touch-action: none;
        user-select: none;
        transition: opacity 0.14s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        will-change: opacity, transform;
      }

      .${IMAGE_VIEWER_CLASS}.better-image-viewer--zoomed .better-image-viewer__image {
        cursor: grab;
      }

      .${IMAGE_VIEWER_CLASS}.better-image-viewer--dragging .better-image-viewer__image {
        cursor: grabbing;
        transition: opacity 0.14s ease;
      }

      .${IMAGE_VIEWER_CLASS}.better-image-viewer--loading .better-image-viewer__image {
        opacity: 0.58;
      }

      .${IMAGE_VIEWER_CLASS}.better-image-viewer--loading::before {
        content: "";
        position: absolute;
        top: 50%;
        left: 50%;
        z-index: 2;
        width: 30px;
        height: 30px;
        margin: -15px 0 0 -15px;
        border: 2px solid rgba(255, 255, 255, 0.28);
        border-top-color: #fff;
        border-radius: 50%;
        pointer-events: none;
        animation: better-image-viewer-spin 0.72s linear infinite;
      }

      .${IMAGE_VIEWER_CLASS} .better-image-viewer__image--enter-open {
        animation: better-image-viewer-enter-open 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .${IMAGE_VIEWER_CLASS} .better-image-viewer__image--enter-prev {
        animation: better-image-viewer-enter-prev 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      .${IMAGE_VIEWER_CLASS} .better-image-viewer__image--enter-next {
        animation: better-image-viewer-enter-next 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      @keyframes better-image-viewer-spin {
        to {
          transform: rotate(360deg);
        }
      }

      @keyframes better-image-viewer-enter-open {
        from {
          opacity: 0;
          transform: scale(0.965);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }

      @keyframes better-image-viewer-enter-prev {
        from {
          opacity: 0;
          transform: translate3d(-24px, 0, 0) scale(0.985);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
        }
      }

      @keyframes better-image-viewer-enter-next {
        from {
          opacity: 0;
          transform: translate3d(24px, 0, 0) scale(0.985);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .${IMAGE_VIEWER_CLASS}.better-image-viewer--loading::before {
          display: none;
        }

        .${IMAGE_VIEWER_CLASS} .better-image-viewer__image--enter-open,
        .${IMAGE_VIEWER_CLASS} .better-image-viewer__image--enter-prev,
        .${IMAGE_VIEWER_CLASS} .better-image-viewer__image--enter-next {
          animation: none;
        }
      }

      .${IMAGE_VIEWER_CLASS} .better-image-viewer__close,
      .${IMAGE_VIEWER_CLASS} .better-image-viewer__prev,
      .${IMAGE_VIEWER_CLASS} .better-image-viewer__next,
      .${IMAGE_VIEWER_CLASS} .better-image-viewer__rotate-left,
      .${IMAGE_VIEWER_CLASS} .better-image-viewer__rotate-right {
        position: absolute;
        display: inline-flex;
        width: 42px;
        height: 42px;
        align-items: center;
        justify-content: center;
        border: 0;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.16);
        color: #fff;
        cursor: pointer;
        font-size: 24px;
        line-height: 1;
      }

      .${IMAGE_VIEWER_CLASS} .better-image-viewer__close:hover,
      .${IMAGE_VIEWER_CLASS} .better-image-viewer__prev:hover,
      .${IMAGE_VIEWER_CLASS} .better-image-viewer__next:hover,
      .${IMAGE_VIEWER_CLASS} .better-image-viewer__rotate-left:hover,
      .${IMAGE_VIEWER_CLASS} .better-image-viewer__rotate-right:hover {
        background: rgba(255, 255, 255, 0.24);
      }

      .${IMAGE_VIEWER_CLASS} .better-image-viewer__close {
        top: 24px;
        right: 28px;
      }

      .${IMAGE_VIEWER_CLASS} .better-image-viewer__prev {
        left: 28px;
      }

      .${IMAGE_VIEWER_CLASS} .better-image-viewer__next {
        right: 28px;
      }

      .${IMAGE_VIEWER_CLASS} .better-image-viewer__rotate-left {
        bottom: 24px;
        left: calc(50% - 106px);
      }

      .${IMAGE_VIEWER_CLASS} .better-image-viewer__rotate-right {
        right: calc(50% - 106px);
        bottom: 24px;
      }

      .${IMAGE_VIEWER_CLASS} .better-image-viewer__counter {
        position: absolute;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%);
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(0, 0, 0, 0.36);
        color: #fff;
        font-size: 13px;
        line-height: 20px;
      }

      .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__list:not(:has(.better-comment-preview__group)) > .better-comment-preview__loading-more {
        animation: better-comment-preview-loading-pulse 1.15s ease-in-out infinite;
      }

      @keyframes better-comment-preview-loading-pulse {
        0%, 100% {
          opacity: 0.48;
        }
        50% {
          opacity: 1;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} .better-comment-preview__list:not(:has(.better-comment-preview__group)) > .better-comment-preview__loading-more {
          animation: none;
        }
      }

      .${AI_SUMMARY_MODAL_CLASS} {
        position: fixed;
        inset: 0;
        z-index: 2147483646;
        pointer-events: none;
      }

      .${AI_SUMMARY_MODAL_CLASS}[hidden] {
        display: none !important;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__dialog {
        box-sizing: border-box;
        position: absolute;
        top: 50%;
        left: 50%;
        width: min(680px, calc(100vw - 32px));
        max-height: min(78vh, 720px);
        display: flex;
        overflow: hidden;
        flex-direction: column;
        pointer-events: auto;
        border: 1px solid rgba(20, 25, 30, 0.12);
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 20px 60px rgba(20, 25, 30, 0.24);
        transform: translate(-50%, -50%);
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 16px 18px;
        border-bottom: 1px solid #eef0f2;
        cursor: move;
        user-select: none;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__actions {
        cursor: default;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__auto-popup {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        color: #68727d;
        cursor: pointer;
        font-size: 12px;
        font-weight: 500;
        white-space: nowrap;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__auto-popup input {
        margin: 0;
        accent-color: #2775d1;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__title {
        min-width: 0;
        overflow: hidden;
        color: #14191e;
        font-size: 16px;
        font-weight: 600;
        line-height: 22px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__meta {
        flex: 0 0 auto;
        color: #8a9299;
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__meta:empty {
        display: none;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__actions {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        gap: 8px;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__regenerate {
        height: 30px;
        padding: 0 10px;
        border: 1px solid #d8dfe6;
        border-radius: 6px;
        background: #fff;
        color: #2775d1;
        cursor: pointer;
        font-size: 13px;
        line-height: 28px;
        white-space: nowrap;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__regenerate:hover {
        background: #e9f2ff;
        border-color: #9ec6f2;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__close {
        width: 30px;
        height: 30px;
        flex: 0 0 auto;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: #68727d;
        cursor: pointer;
        font-size: 20px;
        line-height: 1;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__close:hover {
        background: #f3f4f5;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body {
        flex: 1 1 auto;
        min-width: 0;
        min-height: 120px;
        overflow-y: auto;
        overflow-x: hidden;
        padding: 18px;
        color: #2f3842;
        font-size: 14px;
        line-height: 1.75;
        overscroll-behavior: contain;
        overflow-wrap: anywhere;
        word-break: break-word;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body.is-muted {
        color: #8a9299;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body h1,
      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body h2,
      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body h3 {
        margin: 14px 0 8px;
        color: #14191e;
        font-size: 16px;
        line-height: 24px;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body h1:first-child,
      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body h2:first-child,
      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body h3:first-child,
      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body p:first-child {
        margin-top: 0;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body p {
        margin: 8px 0;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body ul,
      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body ol {
        margin: 8px 0;
        padding-left: 22px;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body li {
        margin: 4px 0;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body blockquote {
        margin: 10px 0;
        padding: 2px 0 2px 12px;
        border-left: 3px solid #d8dfe6;
        color: #68727d;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body pre {
        overflow-x: auto;
        margin: 10px 0;
        padding: 10px;
        border-radius: 6px;
        background: #f5f7fa;
        line-height: 1.6;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body code {
        padding: 2px 5px;
        border-radius: 4px;
        background: #f0f3f6;
        font-family: Consolas, "SFMono-Regular", monospace;
        font-size: 13px;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body pre code {
        padding: 0;
        background: transparent;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body a {
        color: #2775d1;
        text-decoration: none;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body a:hover {
        text-decoration: underline;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-comment-preview__emoji {
        display: inline-block;
        width: 1.45em;
        height: 1.45em;
        margin: 0 2px;
        object-fit: contain;
        vertical-align: -0.35em;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-comment-preview__emoji--big {
        width: 2.25em;
        height: 2.25em;
        vertical-align: -0.78em;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__summary-content {
        width: 100%;
        min-width: 0;
        min-height: 0;
        white-space: normal;
        overflow-wrap: anywhere;
        word-break: break-word;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__summary-content > *,
      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-message > * {
        max-width: 100%;
        overflow-wrap: anywhere;
        word-break: break-word;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__body.is-muted .better-ai-summary__summary-content {
        white-space: pre-wrap;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat {
        flex: 0 0 auto;
        border-top: 1px solid #eef0f2;
        background: #fbfcfd;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-messages {
        box-sizing: border-box;
        padding: 14px 0 0;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-messages:empty {
        display: none;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-message {
        box-sizing: border-box;
        width: fit-content;
        max-width: 88%;
        margin: 0 0 8px;
        padding: 8px 10px;
        border-radius: 8px;
        color: #2f3842;
        font-size: 13px;
        line-height: 1.65;
        overflow-wrap: anywhere;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-message--user {
        margin-left: auto;
        background: #e9f2ff;
        color: #1f5f9f;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-message--assistant {
        margin-right: auto;
        background: #fff;
        border: 1px solid #e6ebf0;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-message--muted {
        color: #8a9299;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-message-meta {
        margin-top: 4px;
        color: #8a9299;
        font-size: 12px;
        line-height: 1.4;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-form {
        display: flex;
        align-items: flex-end;
        gap: 8px;
        padding: 10px 18px 14px;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-input {
        box-sizing: border-box;
        width: 100%;
        min-height: 36px;
        max-height: 96px;
        flex: 1 1 auto;
        resize: vertical;
        padding: 8px 10px;
        border: 1px solid #d8dfe6;
        border-radius: 6px;
        outline: none;
        color: #2f3842;
        font-size: 13px;
        line-height: 18px;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-input:focus {
        border-color: #2775d1;
        box-shadow: 0 0 0 3px rgba(39, 117, 209, 0.12);
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-send {
        height: 36px;
        flex: 0 0 auto;
        padding: 0 14px;
        border: 0;
        border-radius: 6px;
        background: #2775d1;
        color: #fff;
        cursor: pointer;
        font-size: 13px;
        line-height: 36px;
      }

      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-send:disabled,
      .${AI_SUMMARY_MODAL_CLASS} .better-ai-summary__chat-input:disabled {
        cursor: default;
        opacity: 0.65;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-page__app .hb-website__container,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-page__app .hb-layout__main,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-page__app .hb-layout-main__container,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-page__app .hb-layout__content {
        padding-right: 0 !important;
        padding-left: 0 !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-layout-main__container--left {
        display: none !important;
        width: 0 !important;
        min-width: 0 !important;
        flex: 0 0 0 !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} #app > main:has(> #page-bbs-link) {
        box-sizing: border-box !important;
        width: 100% !important;
        max-width: none !important;
        margin-right: 0 !important;
        margin-left: 0 !important;
        padding-right: 0 !important;
        padding-left: 0 !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-layout-main__container--main {
        box-sizing: border-box;
        left: auto !important;
        flex: 0 0 var(--better-feed-total-width, 92vw) !important;
        width: var(--better-feed-total-width, 92vw) !important;
        max-width: none !important;
        margin-right: auto !important;
        margin-left: auto !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} #page-bbs-link {
        box-sizing: border-box !important;
        min-width: 0 !important;
        width: var(--better-feed-detail-total-width, 92%) !important;
        max-width: 100% !important;
        margin-right: auto !important;
        margin-left: auto !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} #page-bbs-link > .content,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} #page-bbs-link > .content > .list {
        box-sizing: border-box !important;
        min-width: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        margin-right: 0 !important;
        margin-left: 0 !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} #page-bbs-link {
        position: relative;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} #page-bbs-link [data-mask-frame] {
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-layout__fake-frame {
        overflow: visible !important;
        width: 100% !important;
        max-width: none !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-layout__fake-frame-left--top,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-layout__fake-frame-left--bottom {
        width: 100% !important;
        max-width: none !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-layout__fake-frame-left--bottom {
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-layout__fake-frame-container {
        overflow: visible !important;
        width: 100% !important;
        max-width: none !important;
        max-height: none !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-link {
        overflow: visible !important;
        width: 100% !important;
        max-width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-link {
        box-sizing: border-box;
        display: grid !important;
        grid-template-columns: minmax(0, var(--better-feed-post-column, 70fr)) minmax(0, var(--better-feed-comment-column, 30fr));
        align-items: start;
        gap: 16px;
        width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-link__header {
        grid-column: 1;
        min-width: 0;
        width: 100% !important;
        max-width: 100% !important;
        margin-bottom: 0 !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-link__header .page-header__container {
        box-sizing: border-box;
        position: relative !important;
        width: 100% !important;
        max-width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-link__header .page-header__other-trans {
        overflow: visible;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-link__header .page-header--right {
        overflow: visible;
      }

      /* AI 总结入口已迁到顶部工具条；白色横条里如果还有残留按钮就隐藏，避免重复入口 */
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-link__header .better-link-page-ai-summary {
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-link__container {
        display: contents !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-link__content {
        grid-column: 1;
        min-width: 0;
        width: 100% !important;
        max-width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} {
        box-sizing: border-box;
        grid-column: 1;
        min-width: 0;
        width: 100% !important;
        max-width: 100% !important;
        margin-top: 16px;
        padding: 18px;
        border: 1px solid #e8edf3;
        border-radius: 12px;
        background: #fff;
        box-shadow: 0 6px 18px rgba(31, 45, 61, 0.05);
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS}[hidden] {
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend[hidden] {
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .${RELATED_CONTENT_CLOSE_CLASS} {
        box-sizing: border-box;
        display: inline-flex;
        width: 24px;
        height: 24px;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
        margin: 0 0 0 auto;
        padding: 0;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: #9aa5b1;
        cursor: pointer;
        font-size: 20px;
        font-weight: 400;
        line-height: 24px;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .${RELATED_CONTENT_CLOSE_CLASS}:hover,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .${RELATED_CONTENT_CLOSE_CLASS}:focus-visible {
        outline: none;
        background: #f0f3f6;
        color: #4e5b68;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .related-recommend__container {
        box-sizing: border-box;
        height: auto !important;
        max-height: none !important;
        overflow: visible !important;
        width: 100%;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .related-recommend__container--header {
        margin-bottom: 10px;
        color: #2f3842;
        font-size: 16px;
        font-weight: 600;
        line-height: 24px;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend + .bbs-link__related-recommend {
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid #e8edf3;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .related-recommend__container--header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        padding-bottom: 12px;
        border-bottom: 1px solid #eef2f6;
        color: #202a35;
        font-size: 16px;
        font-weight: 700;
        line-height: 22px;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .related-recommend__container--header::before {
        display: block;
        width: 4px;
        height: 18px;
        border-radius: 999px;
        background: #2775d1;
        content: "";
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .related-recommend__link-item--content {
        display: flex !important;
        align-items: center;
        gap: 16px;
        height: auto !important;
        min-height: 78px;
        margin: 0;
        max-height: none !important;
        overflow: visible !important;
        padding: 12px 10px;
        border: 0;
        border-bottom: 1px solid #eef2f6;
        border-radius: 8px;
        transition: background-color 0.18s ease, transform 0.18s ease;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .related-recommend__link-item--content:last-child {
        border-bottom: 0;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .related-recommend__link-item--content:hover {
        background: #f6f9fd;
        transform: translateX(2px);
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .related-recommend__link-item--left {
        display: flex !important;
        flex-direction: column;
        flex: 1 1 auto !important;
        height: auto !important;
        min-width: 0;
        max-width: none !important;
        visibility: visible !important;
        gap: 5px;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .link-item__title,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .link-item__desc {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .link-item__title {
        display: -webkit-box !important;
        height: auto !important;
        max-height: 40px !important;
        color: #283442 !important;
        font-size: 14px;
        font-weight: 600;
        line-height: 20px;
        opacity: 1 !important;
        visibility: visible !important;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .link-item__desc {
        display: -webkit-box !important;
        height: auto !important;
        max-height: 36px !important;
        color: #8995a3 !important;
        font-size: 12px;
        line-height: 18px;
        opacity: 1 !important;
        visibility: visible !important;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .related-recommend__link-item--right {
        box-sizing: border-box;
        width: 104px;
        height: 64px;
        overflow: hidden;
        border-radius: 8px;
        background: #f1f4f7;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .related-recommend__link-item--right .link-item__image,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.content .related-recommend__link-item--right .hb-cpt__image-elem {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .related-recommend__link-item--content,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .related-recommend__link-item--topic {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        min-width: 0;
        width: 100%;
        padding: 10px 0;
        border-bottom: 1px solid #f1f3f5;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .related-recommend__link-item--content:last-child,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .related-recommend__link-item--topic:last-child {
        border-bottom: 0;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .related-recommend__link-item--content:hover,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .related-recommend__link-item--topic:hover {
        background: #f7f9fb;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .${RELATED_TOPIC_ROW_CLASS} {
        box-sizing: border-box;
        display: flex;
        flex-wrap: nowrap;
        align-items: stretch;
        gap: 12px;
        width: 100%;
        max-width: 100%;
        overflow: visible !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.topic .related-recommend__container--header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        padding-bottom: 12px;
        border-bottom: 1px solid #eef2f6;
        color: #202a35;
        font-size: 16px;
        font-weight: 700;
        line-height: 22px;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .bbs-link__related-recommend.topic .related-recommend__container--header::before {
        display: block;
        width: 4px;
        height: 18px;
        border-radius: 999px;
        background: #62a76b;
        content: "";
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .${RELATED_TOPIC_ROW_CLASS} .related-recommend__link-item--topic {
        align-items: center;
        justify-content: flex-start;
        flex-direction: column;
        flex: 1 1 0;
        gap: 6px;
        width: auto;
        min-width: 0;
        max-width: none;
        min-height: 96px;
        border: 0;
        border: 1px solid #e6ebf1;
        border-radius: 10px;
        background: linear-gradient(180deg, #fff 0%, #f6f9fc 100%);
        box-shadow: 0 3px 10px rgba(31, 45, 61, 0.04);
        padding: 12px 8px 10px;
        text-align: center;
        transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .${RELATED_TOPIC_ROW_CLASS} .related-recommend__link-item--topic:hover,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .${RELATED_TOPIC_ROW_CLASS} .related-recommend__link-item--topic:focus-visible {
        border-color: #a9c8ec;
        box-shadow: 0 7px 16px rgba(39, 117, 209, 0.12);
        outline: none;
        transform: translateY(-2px);
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .${RELATED_TOPIC_ROW_CLASS} .hot-topic-item__icon {
        display: block;
        flex: 0 0 auto;
        width: 52px;
        height: 52px;
        border: 1px solid rgba(31, 45, 61, 0.06);
        border-radius: 12px;
        background: #fff;
        box-shadow: 0 2px 6px rgba(31, 45, 61, 0.08);
        object-fit: cover;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .${RELATED_TOPIC_ROW_CLASS} .hot-topic-item__cotnent {
        box-sizing: border-box;
        min-width: 0;
        width: 100%;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .${RELATED_TOPIC_ROW_CLASS} .hot-topic-item__name {
        display: -webkit-box;
        width: 100%;
        max-height: 36px;
        margin: 0;
        overflow: hidden;
        color: #344150;
        font-size: 12px;
        font-weight: 600;
        line-height: 18px;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} .${RELATED_TOPIC_ROW_CLASS} .hot-topic__look {
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-post,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-image-text,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs__video {
        grid-column: 1;
        min-width: 0;
        min-height: 0 !important;
        height: auto !important;
        width: 100% !important;
        max-width: none !important;
        margin-top: 0 !important;
        padding-top: 0 !important;
        margin-bottom: 0 !important;
        padding-bottom: 0 !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs__video .bbs-video__video-container {
        max-width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-post .post__container,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-post .post__content,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-post .com-img,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-post .com-img-item {
        max-width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-post .post__container {
        box-sizing: border-box;
        width: 100% !important;
        max-width: 100% !important;
        margin-right: 0 !important;
        margin-left: 0 !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-post .com-img-item {
        width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-image-text .image-text__header-image,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-image-text .image-text__container {
        width: 100% !important;
        max-width: 100% !important;
        min-height: 0 !important;
        margin-bottom: 0 !important;
        padding-bottom: 0 !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-image-text .header-image__container {
        width: 100% !important;
        max-width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        grid-column: 2;
        position: fixed !important;
        top: 76px !important;
        right: var(--better-feed-detail-inset, 4%) !important;
        z-index: 30;
        height: calc(100vh - 168px);
        max-height: calc(100vh - 168px);
        min-height: 0;
        overflow-x: hidden;
        overflow-y: auto;
        width: var(--better-feed-detail-comment-width, calc(27.6% - 4.8px)) !important;
        max-width: none !important;
        padding: 0 0 12px 16px;
        border-left: 1px solid #eef0f2;
        background: #fff;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .comment__comment-header,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .hb-cpt__pagination,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .hb-cpt__pagination-outer,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .hb-cpt__pagination-inner {
        position: static !important;
        top: auto !important;
        right: auto !important;
        bottom: auto !important;
        left: auto !important;
        z-index: auto !important;
        transform: none !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .comment__comment-header {
        box-sizing: border-box;
        flex: 0 0 auto;
        display: block !important;
        width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        padding: 0 0 10px !important;
        border-bottom: 1px solid #eef0f2;
        background: #fff;
        opacity: 1 !important;
        overflow: visible !important;
        pointer-events: auto !important;
        transform: none !important;
        visibility: visible !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .hb-cpt__pagination,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .hb-cpt__pagination-outer,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .hb-cpt__pagination-inner {
        box-sizing: border-box;
        width: 100% !important;
        height: auto !important;
        margin: 0 !important;
        padding: 0 !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .hb-cpt__pagination-inner {
        display: flex !important;
        align-items: center;
        flex-wrap: nowrap;
        gap: 8px;
        min-height: 32px !important;
        overflow: visible !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .slide-tab__tab-item {
        flex: 0 0 auto;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .slide-tab-tab__bar {
        display: none !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .better-link-page-ai-summary {
        flex: 0 0 auto;
        margin-left: 0;
        margin-right: 4px;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .better-comment-preview__toolbar {
        flex: 0 1 auto;
        justify-content: flex-end;
        margin-left: auto !important;
        overflow: visible;
        width: auto;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .better-link-page-ai-summary + .better-comment-preview__toolbar {
        margin-left: 0 !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .link-comment__list {
        display: flex !important;
        flex-direction: column;
        flex: 1 1 auto;
        min-height: 0;
        overflow: visible;
        width: 100% !important;
        margin-top: 0 !important;
        padding-top: 0 !important;
        overscroll-behavior: contain;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .link-comment__comment-item,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .comment-item__content-container,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .comment-item__image-box,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .link-comment__comment-children {
        box-sizing: border-box;
        width: 100% !important;
        max-width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .comment-item__image-wrapper {
        max-width: 100%;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .comment-item__image {
        max-width: 100%;
        height: auto;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment > .hb-cpt__empty {
        padding: 88px 0 !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment::-webkit-scrollbar {
        width: 6px;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: #d7dce1;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment::-webkit-scrollbar-track {
        background: transparent;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-reply {
        box-sizing: border-box;
        grid-column: 2;
        position: fixed !important;
        right: var(--better-feed-detail-inset, 4%) !important;
        bottom: 12px !important;
        left: auto !important;
        z-index: 31;
        width: var(--better-feed-detail-comment-width, calc(27.6% - 4.8px)) !important;
        max-width: none !important;
        margin-top: -8px;
        border-left: 1px solid #eef0f2;
        background: #fff;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-reply__main-box {
        box-sizing: border-box;
        width: 100% !important;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-cpt__empty,
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .scroll-list__button-group {
        grid-column: 2;
      }

      @media (max-width: 1040px) {
        .${HOME_LAYOUT_CLASS} .${ROW_CLASS} {
          grid-template-columns: minmax(0, 1fr);
        }

        .${HOME_LAYOUT_CLASS} .${PREVIEW_CLASS} {
          display: none;
        }

        .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-layout-main__container--main {
          width: 100% !important;
          max-width: 100% !important;
        }

        .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-link {
          display: block !important;
        }

        .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-link__container {
          display: block !important;
        }

        .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .hb-bbs-link__content {
          width: 100% !important;
          max-width: 100% !important;
        }

        .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${RELATED_CONTENT_MOUNT_CLASS} {
          width: 100% !important;
          max-width: 100% !important;
          margin-top: 16px;
        }

        .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment {
          position: static !important;
          right: auto !important;
          bottom: auto !important;
          left: auto !important;
          height: auto !important;
          max-height: none !important;
          width: 100% !important;
          max-width: 100% !important;
          overflow: visible !important;
          padding-left: 0 !important;
          border-left: 0 !important;
        }

        .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .comment__comment-header {
          position: static !important;
          top: auto !important;
          right: auto !important;
          bottom: auto !important;
          left: auto !important;
          height: auto !important;
          min-height: 0 !important;
          width: auto !important;
          max-width: none !important;
        }

        .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-comment .link-comment__list {
          position: static !important;
          top: auto !important;
          right: auto !important;
          bottom: auto !important;
          left: auto !important;
          overflow: visible;
          width: 100% !important;
        }

        .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .link-reply {
          position: sticky !important;
          bottom: 0 !important;
          right: auto !important;
          left: auto !important;
          width: 100% !important;
          max-width: 100% !important;
          margin-top: 0;
          border-left: 0;
        }
      }

      /* ---------------- 顶部“浏览历史”入口 ---------------- */
      .${BROWSE_HISTORY_ENTRY_CLASS} {
        box-sizing: border-box;
        display: inline-flex;
        position: relative;
        width: 36px;
        min-width: 36px;
        height: 36px;
        align-items: center;
        justify-content: center;
        margin-left: 6px;
        padding: 0;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: #14191e;
        cursor: pointer;
        font-size: 18px;
        line-height: 1;
        transition: background 0.16s ease, color 0.16s ease;
      }

      .${BROWSE_HISTORY_ENTRY_CLASS}:hover,
      .${BROWSE_HISTORY_ENTRY_CLASS}[aria-expanded="true"] {
        background: #eceff2;
        color: #000;
      }

      .${BROWSE_HISTORY_ENTRY_CLASS} .better-xiaoheihe-history-entry__icon {
        display: block;
        width: 18px;
        height: 18px;
        fill: currentColor;
      }

      .${BROWSE_HISTORY_ENTRY_CLASS}:focus-visible,
      .${FAVORITE_ENTRY_CLASS}:focus-visible {
        outline: 2px solid rgba(39, 117, 209, 0.72);
        outline-offset: 2px;
      }

      /* ---------------- 浏览历史弹层 ---------------- */
      .${BROWSE_HISTORY_POPOVER_CLASS} {
        box-sizing: border-box;
        position: fixed;
        z-index: 2147483600;
        width: min(420px, calc(100vw - 24px));
        max-height: min(620px, calc(100vh - 24px));
        overflow: hidden;
        border: 1px solid #e5eaf0;
        border-radius: 10px;
        background: #fff;
        box-shadow: 0 18px 45px rgba(20, 25, 30, 0.18);
        color: #14191e;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS}[hidden] {
        display: none !important;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 12px 10px;
        border-bottom: 1px solid #eef1f4;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__title {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 2px;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__title strong {
        overflow: hidden;
        color: #14191e;
        font-size: 14px;
        font-weight: 800;
        line-height: 20px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__body {
        max-height: min(540px, calc(100vh - 112px));
        overflow-y: auto;
        padding: 10px;
        background: #f6f8fa;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__item {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 12px;
        border: 1px solid #e9edf1;
        border-radius: 8px;
        background: #fff;
        color: inherit;
        text-decoration: none;
        transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__item + .better-message-popover__item {
        margin-top: 8px;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__item:hover {
        border-color: #c8d7e8;
        box-shadow: 0 8px 22px rgba(20, 25, 30, 0.08);
        transform: translateY(-1px);
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__item:focus-visible {
        outline: 2px solid rgba(39, 117, 209, 0.72);
        outline-offset: 2px;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__context {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 6px;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-favorite-popover__author {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 6px;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-favorite-popover__author-avatar {
        width: 18px;
        height: 18px;
        flex: 0 0 auto;
        border-radius: 50%;
        background: #eef1f4;
        color: #8a9299;
        font-size: 10px;
        font-weight: 800;
        line-height: 18px;
        text-align: center;
        object-fit: cover;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-favorite-popover__author-name {
        min-width: 0;
        overflow: hidden;
        color: #4f5965;
        font-size: 12px;
        font-weight: 800;
        line-height: 18px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__post-content-row {
        display: flex;
        min-width: 0;
        align-items: flex-start;
        gap: 10px;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__post-copy {
        display: flex;
        min-width: 0;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 6px;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__post-thumbnail {
        position: relative;
        display: block;
        width: 84px;
        height: 68px;
        flex: 0 0 auto;
        overflow: hidden;
        border-radius: 7px;
        background: #eef1f4;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__post-thumbnail > img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__post-image-count {
        position: absolute;
        right: 4px;
        bottom: 4px;
        min-width: 20px;
        padding: 1px 5px;
        border-radius: 999px;
        background: rgba(20, 25, 30, 0.72);
        color: #fff;
        font-size: 11px;
        font-weight: 700;
        line-height: 16px;
        text-align: center;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__link-title {
        display: -webkit-box;
        overflow: hidden;
        color: #14191e;
        font-size: 14px;
        font-weight: 800;
        line-height: 20px;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__link-desc {
        display: -webkit-box;
        overflow: hidden;
        color: #6f7b87;
        font-size: 12px;
        line-height: 18px;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__link-title .better-comment-preview__emoji,
      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__link-desc .better-comment-preview__emoji {
        display: inline-block;
        width: 18px;
        height: 18px;
        margin: -2px 2px 0;
        border-radius: 4px;
        object-fit: contain;
        vertical-align: middle;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__media-row {
        display: flex;
        min-width: 0;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__media-row .better-message-popover__topic {
        max-width: 55%;
        margin-left: auto;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__topic,
      .${BROWSE_HISTORY_POPOVER_CLASS} .better-favorite-popover__meta {
        display: inline-flex;
        max-width: 100%;
        align-items: center;
        gap: 4px;
        overflow: hidden;
        padding: 2px 6px;
        border-radius: 999px;
        background: #f1f4f7;
        color: #6f7b87;
        font-size: 12px;
        line-height: 18px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__topic-icon {
        width: 16px;
        height: 16px;
        flex: 0 0 auto;
        border-radius: 50%;
        object-fit: cover;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} [data-better-profile-id] {
        cursor: pointer;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} [data-better-image-urls] {
        cursor: zoom-in;
      }

      .${BROWSE_HISTORY_POPOVER_CLASS} [data-better-profile-id]:focus-visible,
      .${BROWSE_HISTORY_POPOVER_CLASS} [data-better-image-urls]:focus-visible {
        outline: 2px solid rgba(39, 117, 209, 0.72);
        outline-offset: 2px;
      }

      /* ---------------- 收藏夹浏览器 ---------------- */
      .better-favorite-browser__summary-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 2px 2px 8px;
      }

      .better-favorite-browser__summary {
        color: #8a9299;
        font-size: 12px;
        line-height: 18px;
      }

      .better-favorite-browser__notice {
        margin: 0 0 8px;
        padding: 8px 10px;
        border: 1px dashed #dbe4ee;
        border-radius: 8px;
        background: #f7fbff;
        color: #6f7b87;
        font-size: 12px;
        line-height: 18px;
      }

      .better-favorite-browser__text-button {
        display: inline-flex;
        height: 24px;
        align-items: center;
        padding: 0 8px;
        border: 1px solid #d9e5f2;
        border-radius: 6px;
        background: #f7fbff;
        color: #2775d1;
        cursor: pointer;
        font-size: 12px;
        font-weight: 700;
        line-height: 22px;
      }

      .better-favorite-browser__text-button:hover:not(:disabled) {
        border-color: #2775d1;
        background: #eef6ff;
      }

      .better-favorite-browser__text-button:disabled {
        border-color: #e5eaf0;
        background: #f7f8f9;
        color: #b3bcc6;
        cursor: not-allowed;
      }

      .better-favorite-browser__text-button:focus-visible,
      .better-favorite-browser__folder:focus-visible,
      .better-favorite-browser__back:focus-visible,
      .better-favorite-browser__search-clear:focus-visible,
      .better-favorite-browser__retry:focus-visible {
        outline: 2px solid rgba(39, 117, 209, 0.72);
        outline-offset: 2px;
      }

      .better-favorite-browser__folder-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .better-favorite-browser__folder-row {
        min-width: 0;
      }

      .better-favorite-browser__folder {
        box-sizing: border-box;
        display: flex;
        width: 100%;
        min-width: 0;
        align-items: center;
        gap: 10px;
        padding: 12px;
        border: 1px solid #e9edf1;
        border-radius: 8px;
        background: #fff;
        color: inherit;
        cursor: pointer;
        text-align: left;
        transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
      }

      .better-favorite-browser__folder:hover {
        border-color: #c8d7e8;
        box-shadow: 0 8px 22px rgba(20, 25, 30, 0.08);
        transform: translateY(-1px);
      }

      .better-favorite-browser__folder-icon {
        display: inline-flex;
        width: 30px;
        height: 30px;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
        background: #eef6ff;
        color: #2775d1;
      }

      .better-favorite-browser__folder-icon svg {
        width: 17px;
        height: 17px;
        fill: currentColor;
      }

      .better-favorite-browser__folder-name {
        min-width: 0;
        flex: 1 1 auto;
        overflow: hidden;
        color: #14191e;
        font-size: 13px;
        font-weight: 800;
        line-height: 20px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .better-favorite-browser__folder-count {
        flex: 0 0 auto;
        color: #8a9299;
        font-size: 12px;
        line-height: 18px;
      }

      .better-favorite-browser__folder-arrow {
        flex: 0 0 auto;
        color: #b3bcc6;
        font-size: 16px;
        line-height: 1;
      }

      .better-favorite-browser__breadcrumb {
        display: flex;
        position: sticky;
        top: 0;
        z-index: 1;
        min-width: 0;
        align-items: center;
        gap: 8px;
        margin: -2px 0 8px;
        padding: 4px 2px 8px;
        background: #f6f8fa;
      }

      .better-favorite-browser__back {
        display: inline-flex;
        height: 26px;
        flex: 0 0 auto;
        align-items: center;
        padding: 0 8px;
        border: 1px solid #d9e5f2;
        border-radius: 6px;
        background: #fff;
        color: #2775d1;
        cursor: pointer;
        font-size: 12px;
        font-weight: 700;
        line-height: 24px;
      }

      .better-favorite-browser__back:hover {
        border-color: #2775d1;
        background: #eef6ff;
      }

      .better-favorite-browser__breadcrumb-name {
        min-width: 0;
        overflow: hidden;
        color: #14191e;
        font-size: 13px;
        font-weight: 800;
        line-height: 20px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .better-favorite-browser__breadcrumb-count {
        flex: 0 0 auto;
        color: #8a9299;
        font-size: 12px;
        line-height: 18px;
      }

      .better-favorite-browser__search {
        display: flex;
        position: relative;
        align-items: center;
        margin-bottom: 8px;
      }

      .better-favorite-browser__search-input {
        box-sizing: border-box;
        width: 100%;
        height: 34px;
        padding: 0 30px 0 12px;
        border: 1px solid #e2e6ea;
        border-radius: 8px;
        background: #fff;
        color: #14191e;
        font-size: 13px;
        line-height: 32px;
        outline: 0;
        transition: border-color 0.16s ease, box-shadow 0.16s ease;
      }

      .better-favorite-browser__search-input::placeholder {
        color: #8a9299;
      }

      .better-favorite-browser__search-input:focus {
        border-color: #9dbde0;
        box-shadow: 0 0 0 3px rgba(39, 117, 209, 0.12);
      }

      .better-favorite-browser__search-clear {
        display: inline-flex;
        position: absolute;
        right: 6px;
        width: 22px;
        height: 22px;
        align-items: center;
        justify-content: center;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: #eef1f4;
        color: #6f7b87;
        cursor: pointer;
        font-size: 13px;
        line-height: 1;
      }

      .better-favorite-browser__search-clear[hidden] {
        display: none !important;
      }

      .better-favorite-browser__search-clear:hover {
        background: #e2e6ea;
        color: #14191e;
      }

      .better-favorite-browser__list {
        display: block;
        min-width: 0;
      }

      .better-favorite-browser__state-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 26px 14px;
        border: 1px dashed #e2e6ea;
        border-radius: 8px;
        background: #fff;
        text-align: center;
      }

      .better-favorite-browser__state-text {
        margin: 0;
        color: #4f5965;
        font-size: 13px;
        font-weight: 700;
        line-height: 20px;
      }

      .better-favorite-browser__state-hint {
        margin: 0;
        color: #8a9299;
        font-size: 12px;
        line-height: 18px;
      }

      .better-favorite-browser__retry {
        display: inline-flex;
        height: 28px;
        align-items: center;
        padding: 0 12px;
        border: 1px solid #d9e5f2;
        border-radius: 6px;
        background: #f7fbff;
        color: #2775d1;
        cursor: pointer;
        font-size: 12px;
        font-weight: 700;
        line-height: 26px;
      }

      .better-favorite-browser__retry:hover {
        border-color: #2775d1;
        background: #eef6ff;
      }

      /* 收藏面板：内容 / 收藏夹 / CY 三标签 + 分夹目录 */
      .better-favorite-browser__head {
        position: sticky;
        top: 0;
        z-index: 2;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 2px 0 10px;
        background: #fff;
      }

      .better-favorite-browser__tabs {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 2px;
        padding: 3px;
        border-radius: 10px;
        background: #f2f4f6;
      }

      .better-favorite-browser__tab {
        display: inline-flex;
        height: 32px;
        align-items: center;
        justify-content: center;
        padding: 0 8px;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: #5b6672;
        cursor: pointer;
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        line-height: 1;
        transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
      }

      .better-favorite-browser__tab:hover {
        color: #14191e;
      }

      .better-favorite-browser__tab.is-active {
        background: #fff;
        color: #14191e;
        box-shadow: 0 1px 3px rgba(20, 25, 30, 0.12);
      }

      .better-favorite-browser__tab:focus-visible,
      .better-favorite-browser__folder-card:focus-visible,
      .better-favorite-browser__create-button:focus-visible,
      .better-favorite-browser__dialog-input:focus-visible {
        outline: 2px solid rgba(39, 117, 209, 0.72);
        outline-offset: 2px;
      }

      .better-favorite-browser__pane:empty {
        display: none;
      }

      .better-favorite-browser__folder-card {
        box-sizing: border-box;
        display: flex;
        width: 100%;
        min-width: 0;
        flex-direction: column;
        gap: 8px;
        padding: 12px;
        border: 1px solid #e9edf1;
        border-radius: 10px;
        background: #fff;
        color: inherit;
        cursor: pointer;
        font-family: inherit;
        text-align: left;
        transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
      }

      .better-favorite-browser__folder-card:hover {
        border-color: #c8d7e8;
        box-shadow: 0 8px 22px rgba(20, 25, 30, 0.08);
        transform: translateY(-1px);
      }

      .better-favorite-browser__folder-card .better-favorite-browser__folder-row {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 10px;
      }

      .better-favorite-browser__folder-card .better-favorite-browser__folder-icon {
        display: inline-flex;
        width: 32px;
        height: 32px;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
        background: #eef6ff;
        color: #2775d1;
      }

      .better-favorite-browser__folder-card .better-favorite-browser__folder-icon svg {
        width: 18px;
        height: 18px;
        fill: currentColor;
      }

      .better-favorite-browser__folder-text {
        display: flex;
        min-width: 0;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 3px;
      }

      .better-favorite-browser__folder-name {
        overflow: hidden;
        color: #14191e;
        font-size: 13px;
        font-weight: 600;
        line-height: 18px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .better-favorite-browser__folder-count {
        color: #8a9299;
        font-size: 12px;
        line-height: 16px;
      }

      .better-favorite-browser__folder-arrow {
        flex: 0 0 auto;
        color: #b3bcc6;
        font-size: 18px;
        line-height: 1;
      }

      .better-favorite-browser__folder-covers {
        display: flex;
        gap: 4px;
      }

      .better-favorite-browser__folder-covers img {
        width: 54px;
        height: 54px;
        flex: 0 0 auto;
        border-radius: 6px;
        background: #f2f4f6;
        object-fit: cover;
      }

      .better-favorite-browser__create-button {
        box-sizing: border-box;
        display: flex;
        width: 100%;
        height: 40px;
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin-top: 4px;
        padding: 0 12px;
        border: 0;
        border-radius: 8px;
        background: #14191e;
        color: #fff;
        cursor: pointer;
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        line-height: 1;
        transition: background 0.16s ease, opacity 0.16s ease;
      }

      .better-favorite-browser__create-button:hover {
        background: #2b343d;
      }

      .better-favorite-browser__create-icon {
        font-size: 14px;
        line-height: 1;
      }

      .better-favorite-browser__dialog-mask {
        position: fixed;
        inset: 0;
        z-index: 2147483000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(20, 25, 30, 0.42);
      }

      .better-favorite-browser__dialog {
        box-sizing: border-box;
        display: flex;
        width: min(340px, 100%);
        flex-direction: column;
        gap: 10px;
        padding: 18px;
        border-radius: 12px;
        background: #fff;
        box-shadow: 0 18px 48px rgba(20, 25, 30, 0.24);
      }

      .better-favorite-browser__dialog-title {
        margin: 0;
        color: #14191e;
        font-size: 15px;
        font-weight: 700;
        line-height: 22px;
      }

      .better-favorite-browser__dialog-input {
        box-sizing: border-box;
        width: 100%;
        height: 36px;
        padding: 0 10px;
        border: 1px solid #dfe5eb;
        border-radius: 8px;
        background: #fff;
        color: #14191e;
        font-family: inherit;
        font-size: 13px;
        outline: 0;
      }

      .better-favorite-browser__dialog-input:focus {
        border-color: #9dbde0;
        box-shadow: 0 0 0 3px rgba(39, 117, 209, 0.12);
      }

      .better-favorite-browser__dialog-hint {
        margin: 0;
        color: #8a9299;
        font-size: 12px;
        line-height: 17px;
      }

      .better-favorite-browser__dialog-error {
        margin: 0;
        padding: 6px 8px;
        border-radius: 6px;
        background: #fff1f0;
        color: #c4372a;
        font-size: 12px;
        line-height: 17px;
      }

      .better-favorite-browser__dialog-error[hidden] {
        display: none;
      }

      .better-favorite-browser__dialog-actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
      }

      .better-favorite-browser__dialog-cancel,
      .better-favorite-browser__dialog-submit {
        height: 34px;
        padding: 0 16px;
        border-radius: 8px;
        cursor: pointer;
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        line-height: 1;
      }

      .better-favorite-browser__dialog-cancel {
        border: 1px solid #dfe5eb;
        background: #fff;
        color: #5b6672;
      }

      .better-favorite-browser__dialog-submit {
        border: 1px solid #14191e;
        background: #14191e;
        color: #fff;
      }

      .better-favorite-browser__dialog-submit:disabled {
        border-color: #e5eaf0;
        background: #f7f8f9;
        color: #b3bcc6;
        cursor: not-allowed;
      }

      .better-favorite-browser__dialog-site {
        align-self: center;
        padding: 0;
        border: 0;
        background: transparent;
        color: #2775d1;
        cursor: pointer;
        font-family: inherit;
        font-size: 12px;
        line-height: 18px;
        text-decoration: underline;
      }

      .better-favorite-browser__dialog-site[hidden] {
        display: none;
      }

      /* 站内收藏页：取消标题条吸顶并隐藏返回按钮，同时隐藏回顶按钮，避免覆盖帖子内容 */
      #page-user-favour .user-favour__header {
        position: static !important;
        top: auto !important;
      }

      #page-user-favour .user-favour__header .page-header__back-btn,
      #page-user-favour .scroll-list__button-group {
        display: none !important;
      }

      /* 轻提示：复制链接等结果的统一反馈 */
      .${HEADER_TOAST_CLASS} {
        position: fixed;
        bottom: 28px;
        left: 50%;
        z-index: 2147483001;
        max-width: min(360px, calc(100vw - 32px));
        padding: 8px 14px;
        border-radius: 8px;
        background: rgba(20, 25, 30, 0.9);
        color: #fff;
        font-size: 13px;
        line-height: 18px;
        opacity: 0;
        pointer-events: none;
        transform: translate(-50%, 8px);
        transition: opacity 0.18s ease, transform 0.18s ease;
      }

      .${HEADER_TOAST_CLASS}.is-visible {
        opacity: 1;
        transform: translate(-50%, 0);
      }

      /* 文章顶部工具条：AI 总结 / 复制链接（与搜索框同一行，不使用绝对定位） */
      .${LINK_PAGE_TOOLBAR_CLASS} {
        box-sizing: border-box;
        display: none;
        flex: 0 0 auto;
        align-items: center;
        gap: 4px;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${LINK_PAGE_TOOLBAR_CLASS} {
        display: inline-flex;
      }

      .${LINK_PAGE_TOOLBAR_CLASS} > button {
        box-sizing: border-box;
        display: inline-flex;
        height: 36px;
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin: 0 !important;
        padding: 0 12px;
        border: 1px solid #e2e6ea;
        border-radius: 8px;
        background: #f7f8f9;
        color: #14191e;
        cursor: pointer;
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        line-height: 1;
        white-space: nowrap;
        transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
      }

      .${LINK_PAGE_TOOLBAR_CLASS} > button:hover {
        border-color: #cfd8e1;
        background: #eef1f4;
      }

      .${LINK_PAGE_TOOLBAR_CLASS} > button:focus-visible {
        outline: 2px solid #2775d1;
        outline-offset: 2px;
      }

      .${LINK_PAGE_TOOLBAR_CLASS} > button[hidden] {
        display: none !important;
      }

      .${LINK_PAGE_TOOLBAR_CLASS} .better-link-page-toolbar__icon {
        display: inline-flex;
        width: 16px;
        height: 16px;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        color: currentColor;
      }

      /* 覆盖帖子行内 AI 按钮的 26px 圆形样式 */
      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${LINK_PAGE_TOOLBAR_CLASS} > button.better-ai-summary-button {
        width: auto;
        height: 36px;
        margin-left: 0 !important;
        margin-right: 0 !important;
        padding: 0 12px;
        border-radius: 8px;
        background: #f7f8f9;
        color: #14191e;
        font-size: 13px;
        font-weight: 500;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${LINK_PAGE_TOOLBAR_CLASS} > button.better-ai-summary-button:hover {
        border-color: #cfd8e1;
        background: #eef1f4;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${LINK_PAGE_TOOLBAR_CLASS} > button.better-ai-summary-button.is-complete {
        border-color: #b7e3cd;
        background: #eef9f3;
        color: #0b806f;
        font-size: 13px;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${LINK_PAGE_TOOLBAR_CLASS} > button.better-ai-summary-button.is-complete::after {
        content: none;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${LINK_PAGE_TOOLBAR_CLASS} > button.better-ai-summary-button.is-loading {
        border-color: #c8dcf4;
        background: #f0f6fd;
        color: #2775d1;
        cursor: wait;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${LINK_PAGE_TOOLBAR_CLASS} > button.better-ai-summary-button.is-loading .better-link-page-toolbar__icon svg {
        display: none;
      }

      .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${LINK_PAGE_TOOLBAR_CLASS} > button.better-ai-summary-button.is-loading .better-link-page-toolbar__icon::after {
        box-sizing: border-box;
        width: 14px;
        height: 14px;
        border: 2px solid #c8dcf4;
        border-top-color: #2775d1;
        border-radius: 50%;
        content: "";
        animation: better-link-page-ai-summary-spin 0.8s linear infinite;
      }

      @keyframes better-link-page-ai-summary-spin {
        to {
          transform: rotate(360deg);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .${HOME_LAYOUT_CLASS}.${LINK_DETAIL_LAYOUT_CLASS} .${LINK_PAGE_TOOLBAR_CLASS} > button.better-ai-summary-button.is-loading .better-link-page-toolbar__icon::after {
          animation-duration: 2.4s;
        }
      }

      /* 原生横条里被工具条取代的 AI / 复制入口隐藏；保留站点原生返回按钮 */
      [data-better-relocated-action="true"] {
        display: none !important;
      }

      @media (max-width: 1180px) {
        .${LINK_PAGE_TOOLBAR_CLASS} > button {
          padding: 0 9px;
        }

        .${LINK_PAGE_TOOLBAR_CLASS} .better-link-page-toolbar__label {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip: rect(0 0 0 0);
          clip-path: inset(50%);
          white-space: nowrap;
        }
      }

      @media (max-width: 520px) {
        .${BROWSE_HISTORY_POPOVER_CLASS},
        .${FAVORITE_POPOVER_CLASS} {
          width: calc(100vw - 16px);
          max-height: calc(100vh - 16px);
        }

        .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__body,
        .${FAVORITE_POPOVER_CLASS} .better-message-popover__body {
          max-height: calc(100vh - 96px);
        }

        .better-favorite-browser__folder,
        .${BROWSE_HISTORY_POPOVER_CLASS} .better-message-popover__item {
          padding: 10px;
        }
      }
    `;
    document.documentElement.appendChild(style);
  }

  // END src\content\layout-style.js
  // BEGIN src\content\hot-search-sidebar.js
// 热搜侧栏挂载和显隐控制。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function removeRightContent() {
    document.querySelectorAll(RIGHT_CONTENT_SELECTOR).forEach((node) => {
      if (node.closest(`.${HOT_SEARCH_SIDEBAR_CLASS}`)) {
        node.style.removeProperty("display");
        return;
      }
      node.style.display = "none";
    });
  }

  function setHotSearchSidebarOpen(sidebar, isOpen) {
    sidebar.classList.toggle(HOT_SEARCH_SIDEBAR_OPEN_CLASS, isOpen);
    const toggle = sidebar.querySelector(`.${HOT_SEARCH_SIDEBAR_TOGGLE_CLASS}`);
    toggle?.setAttribute("aria-expanded", String(isOpen));
    toggle?.setAttribute("aria-label", isOpen ? "收起黑盒热搜" : "展开黑盒热搜");
    toggle?.setAttribute("title", isOpen ? "收起黑盒热搜" : "展开黑盒热搜");
  }

  function bindHotSearchSidebarOutsideClick() {
    if (hotSearchSidebarOutsideClickBound) {
      return;
    }

    hotSearchSidebarOutsideClickBound = true;
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const sidebar = document.querySelector(`.${HOT_SEARCH_SIDEBAR_CLASS}.${HOT_SEARCH_SIDEBAR_OPEN_CLASS}`);
      if (!sidebar || sidebar.contains(event.target)) {
        return;
      }

      setHotSearchSidebarOpen(sidebar, false);
    });
  }

  function removeHotSearchSidebar() {
    document.querySelectorAll(`.${HOT_SEARCH_SIDEBAR_CLASS}`).forEach((node) => {
      node.style.display = "none";
    });
  }

  function syncHotSearchDisabledState(savedState) {
    const isDisabled = savedState === true;
    if (isDisabled === hotSearchDisabled) {
      return;
    }

    hotSearchDisabled = isDisabled;
    if (hotSearchDisabled) {
      removeHotSearchSidebar();
    } else {
      scheduleHandlePage();
    }
    if (activeSettingsTab === SETTINGS_TABS.GENERAL) {
      renderSettingsPanel();
    }
  }

  function setHotSearchDisabled(isDisabled) {
    syncHotSearchDisabledState(isDisabled);
    saveLocalSettings({
      [HOT_SEARCH_DISABLED_STORAGE_KEY]: isDisabled === true
    });
  }

  function ensureHotSearchPermanentCloseButton(panel) {
    let footer = panel.querySelector(".better-hot-search__footer");
    if (!footer) {
      footer = document.createElement("div");
      footer.className = "better-hot-search__footer";

      const button = document.createElement("button");
      button.className = HOT_SEARCH_CLOSE_BUTTON_CLASS;
      button.type = "button";
      button.textContent = "永久关闭热搜";
      button.addEventListener("click", () => {
        setHotSearchDisabled(true);
      });
      footer.appendChild(button);

      const hint = document.createElement("div");
      hint.className = "better-hot-search__footer-hint";
      hint.textContent = "?";
      hint.tabIndex = 0;
      hint.dataset.tooltip = "关闭后可在通用设置中恢复";
      hint.setAttribute("aria-label", "说明：关闭后可在通用设置中恢复");
      footer.appendChild(hint);
    }
    panel.appendChild(footer);
  }

  function ensureHotSearchSidebar() {
    if (hotSearchDisabled) {
      removeHotSearchSidebar();
      return null;
    }

    bindHotSearchSidebarOutsideClick();

    let sidebar = document.querySelector(`.${HOT_SEARCH_SIDEBAR_CLASS}`);
    if (!sidebar) {
      sidebar = document.createElement("aside");
      sidebar.className = HOT_SEARCH_SIDEBAR_CLASS;

      const panel = document.createElement("div");
      panel.className = HOT_SEARCH_SIDEBAR_PANEL_CLASS;
      panel.addEventListener("click", (event) => {
        event.stopPropagation();
      });
      sidebar.appendChild(panel);

      const toggle = document.createElement("button");
      toggle.className = HOT_SEARCH_SIDEBAR_TOGGLE_CLASS;
      toggle.type = "button";
      toggle.textContent = "热搜";
      toggle.title = "展开黑盒热搜";
      toggle.setAttribute("aria-label", "展开黑盒热搜");
      toggle.setAttribute("aria-expanded", "false");
      toggle.addEventListener("click", () => {
        setHotSearchSidebarOpen(sidebar, !sidebar.classList.contains(HOT_SEARCH_SIDEBAR_OPEN_CLASS));
      });
      sidebar.appendChild(toggle);

      document.body.appendChild(sidebar);
    }

    sidebar.style.removeProperty("display");

    return sidebar;
  }

  // END src\content\hot-search-sidebar.js
  // BEGIN src\content\hot-search-api.js
// 搜索热榜读取、渲染和侧栏迁移。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function findSearchHotList() {
    return document.querySelector(".game-rank__aside-hot-game")
      || null;
  }

  function buildSearchWelcomeApiUrl() {
    const params = new URLSearchParams({
      ...getBaseApiParams(),
      ...createSignedParams(SEARCH_WELCOME_API_PATH)
    });

    return `https://api.xiaoheihe.cn${SEARCH_WELCOME_API_PATH}?${params.toString()}`;
  }

  function fetchSearchWelcomeData() {
    if (!hotSearchPromise) {
      hotSearchPromise = fetch(buildSearchWelcomeApiUrl(), {
        credentials: "include",
        headers: {
          accept: "application/json, text/plain, */*"
        }
      })
        .then((response) => response.json())
        .then((data) => {
          if (data?.status !== "ok") {
            throw new Error(data?.msg || "黑盒热搜加载失败");
          }

          return Array.isArray(data?.result?.Lists) ? data.result.Lists : [];
        })
        .catch((error) => {
          hotSearchPromise = null;
          throw error;
        });
    }

    return hotSearchPromise;
  }

  function getHotSearchItemHref(item) {
    const text = item?.text || "";
    if (!text) {
      return "/app/search";
    }

    return `/app/search?q=${encodeURIComponent(text)}`;
  }

  function getHotSearchRankLabel(rank) {
    return rank?.is_hot ? "热搜" : (rank?.head_text || "榜单");
  }

  function prioritizeHotDiscussionRanks(ranks) {
    const hotDiscussionIndex = ranks.findIndex((rank) => String(rank?.head_text || "").includes("黑盒热议"));
    if (hotDiscussionIndex <= 0) {
      return ranks;
    }

    return [
      ranks[hotDiscussionIndex],
      ...ranks.slice(0, hotDiscussionIndex),
      ...ranks.slice(hotDiscussionIndex + 1)
    ];
  }

  function renderHotSearchRank(panel, ranks, activeTabType) {
    panel.replaceChildren();

    if (!ranks.length) {
      const empty = document.createElement("div");
      empty.className = "better-hot-search__empty";
      empty.textContent = "暂无热搜";
      panel.appendChild(empty);
      ensureHotSearchPermanentCloseButton(panel);
      return;
    }

    const orderedRanks = prioritizeHotDiscussionRanks(ranks);
    const activeRank = orderedRanks.find((rank) => rank.tab_type === activeTabType) || orderedRanks[0];
    const tabs = document.createElement("div");
    tabs.className = "better-hot-search__tabs";
    orderedRanks.forEach((rank) => {
      const tab = document.createElement("button");
      tab.className = "better-hot-search__tab";
      if (rank === activeRank) {
        tab.classList.add("better-hot-search__tab--active");
      }
      tab.type = "button";
      tab.textContent = getHotSearchRankLabel(rank);
      tab.addEventListener("click", () => {
        renderHotSearchRank(panel, orderedRanks, rank.tab_type);
      });
      tabs.appendChild(tab);
    });
    panel.appendChild(tabs);

    const list = document.createElement("div");
    list.className = "better-hot-search__list";
    (activeRank.items || []).forEach((item, index) => {
      const link = document.createElement("a");
      link.className = "better-hot-search__item";
      link.href = getHotSearchItemHref(item);

      const rankIndex = document.createElement("span");
      rankIndex.className = "better-hot-search__index";
      rankIndex.textContent = String(index + 1);
      link.appendChild(rankIndex);

      const content = document.createElement("span");
      const name = document.createElement("span");
      name.className = "better-hot-search__name";
      name.textContent = item?.text || "";
      content.appendChild(name);

      if (item?.desc) {
        const desc = document.createElement("span");
        desc.className = "better-hot-search__desc";
        desc.textContent = item.desc;
        content.appendChild(desc);
      }

      link.appendChild(content);
      list.appendChild(link);
    });
    panel.appendChild(list);
    ensureHotSearchPermanentCloseButton(panel);
  }

  function renderHotSearchFallback(panel) {
    if (panel.dataset.betterHotSearchFallback === "loaded" || panel.dataset.betterHotSearchFallback === "loading") {
      return;
    }

    panel.dataset.betterHotSearchFallback = "loading";
    const loading = document.createElement("div");
    loading.className = "better-hot-search__loading";
    loading.textContent = "热搜加载中";
    panel.replaceChildren(loading);
    ensureHotSearchPermanentCloseButton(panel);

    fetchSearchWelcomeData()
      .then((ranks) => {
        panel.dataset.betterHotSearchFallback = "loaded";
        renderHotSearchRank(panel, ranks);
      })
      .catch(() => {
        panel.dataset.betterHotSearchFallback = "failed";
        const error = document.createElement("div");
        error.className = "better-hot-search__error";
        error.textContent = "热搜加载失败";
        panel.replaceChildren(error);
        ensureHotSearchPermanentCloseButton(panel);
      });
  }

  function moveSearchHotListToLeftSidebar() {
    if (hotSearchDisabled || (!isSearchPage() && !isCommunityHomePage())) {
      removeHotSearchSidebar();
      return;
    }

    const sidebar = ensureHotSearchSidebar();
    if (!sidebar) {
      return;
    }
    const panel = sidebar.querySelector(`.${HOT_SEARCH_SIDEBAR_PANEL_CLASS}`);
    if (!panel) {
      return;
    }

    const hotSearch = findSearchHotList();
    if (hotSearch && panel.contains(hotSearch)) {
      ensureHotSearchPermanentCloseButton(panel);
      return;
    }

    if (hotSearch && hotSearch.parentElement !== panel) {
      panel.dataset.betterHotSearchFallback = "";
      panel.replaceChildren();
      panel.appendChild(hotSearch);
      ensureHotSearchPermanentCloseButton(panel);
      return;
    }

    renderHotSearchFallback(panel);
  }

  // END src\content\hot-search-api.js
  // BEGIN src\content\request-context.js
// 页面 Cookie、接口参数捕获和请求上下文。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function getCookie(name) {
    return document.cookie
      .split("; ")
      .find((item) => item.startsWith(`${name}=`))
      ?.slice(name.length + 1) || "";
  }

  function getSanitizedCookieHeader() {
    return document.cookie
      .split(";")
      .map((item) => item.trim())
      .filter((item) => {
        const name = item.split("=")[0]?.trim();
        return name && !IDENTITY_COOKIE_NAMES.includes(name);
      })
      .join("; ");
  }

  function requestSanitizedCookieRuleChange(action, id, cookieHeader = "", timeout = 5000) {
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        window.removeEventListener(SANITIZED_COOKIE_RULE_RESPONSE_EVENT, handleResponse);
        resolve({ ok: false, error: "请求头规则处理超时" });
      }, timeout);

      function handleResponse(event) {
        const detail = parseEventDetail(event.detail);
        if (detail.id !== id) {
          return;
        }

        window.clearTimeout(timer);
        window.removeEventListener(SANITIZED_COOKIE_RULE_RESPONSE_EVENT, handleResponse);
        resolve(detail);
      }

      window.addEventListener(SANITIZED_COOKIE_RULE_RESPONSE_EVENT, handleResponse);
      window.dispatchEvent(new CustomEvent(SANITIZED_COOKIE_RULE_REQUEST_EVENT, {
        detail: stringifyEventDetail({
          id,
          action,
          cookieHeader
        })
      }));
    });
  }

  function runWithSanitizedCommentCookie(task) {
    const id = `better-comment-cookie-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const cookieHeader = getSanitizedCookieHeader();
    return requestSanitizedCookieRuleChange("activate", id, cookieHeader)
      .then((result) => {
        if (!result.ok) {
          throw new Error(result.error || "请求头规则处理失败");
        }

        return Promise.resolve()
          .then(task)
          .finally(() => requestSanitizedCookieRuleChange("release", id));
      });
  }

  function runWithoutIdentityCookies(task) {
    return Promise.resolve().then(task);
  }

  function runAfterIdentityCookiesRestored(task) {
    return Promise.resolve().then(task);
  }

  function captureApiParams(url) {
    let parsed;

    try {
      parsed = new URL(url, window.location.href);
    } catch {
      return;
    }

    if (parsed.origin !== API_ORIGIN && parsed.origin !== WORKSHOP_API_ORIGIN) {
      return;
    }

    CAPTURED_API_PARAM_KEYS.forEach((key) => {
      const value = parsed.searchParams.get(key);
      if (value && capturedApiParams[key] !== value) {
        capturedApiParams[key] = value;
      }
    });
  }

  function getRequestUrl(input) {
    if (typeof input === "string") {
      return input;
    }

    if (input instanceof URL) {
      return input.href;
    }

    if (input instanceof Request) {
      return input.url;
    }

    return "";
  }

  function isFeedApiUrl(url) {
    try {
      const parsed = new URL(url, window.location.href);
      if (parsed.origin !== API_ORIGIN) {
        return false;
      }
      const pathname = parsed.pathname.replace(/\/+$/, "");
      return pathname === FEEDS_API_PATH || pathname === PROFILE_EVENTS_API_PATH;
    } catch {
      return false;
    }
  }

  function cacheFeedApiData(data) {
    const rawLinks = Array.isArray(data?.result?.links)
      ? data.result.links
      : (Array.isArray(data?.result?.moments) ? data.result.moments : []);
    rawLinks.forEach((link) => {
      const linkId = String(link?.linkid || link?.link_id || "");
      if (linkId) {
        cacheLinkDetailFromApiData(linkId, { result: { link } });
      }
      if (link?.share_url) {
        try {
          const shareUrl = new URL(link.share_url);
          const shareLinkId = shareUrl.searchParams.get("link_id");
          if (shareLinkId && shareLinkId !== linkId) {
            cacheLinkDetailFromApiData(shareLinkId, { result: { link } });
          }
        } catch {
          // Ignore invalid share URLs.
        }
      }
    });
  }

  function cacheFeedApiResponseText(text) {
    try {
      cacheFeedApiData(JSON.parse(text));
    } catch {
      // Ignore non-JSON or incomplete responses.
    }
  }

  function installApiParamCapture() {
    if (window.__betterXiaoHeiHeApiCaptureInstalled) {
      return;
    }

    window.__betterXiaoHeiHeApiCaptureInstalled = true;
    const originalFetch = window.fetch;
    window.fetch = function (...args) {
      const url = getRequestUrl(args[0]);
      captureApiParams(url);
      const request = originalFetch.apply(this, args);
      if (isFeedApiUrl(url)) {
        request.then((response) => response.clone().json())
          .then(cacheFeedApiData)
          .catch(() => {});
      }
      return request;
    };

    const originalXhrOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (method, url, ...args) {
      const requestUrl = getRequestUrl(url);
      captureApiParams(requestUrl);
      if (isFeedApiUrl(requestUrl)) {
        this.addEventListener("load", () => {
          if (this.responseType === "json") {
            cacheFeedApiData(this.response);
            return;
          }
          cacheFeedApiResponseText(this.responseText);
        }, { once: true });
      }
      return originalXhrOpen.call(this, method, url, ...args);
    };

    if (!window.PerformanceObserver) {
      return;
    }

    try {
      const observer = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          captureApiParams(entry.name);
        });
      });
      observer.observe({ type: "resource", buffered: true });
    } catch {
      // Older browsers may not support buffered resource observers.
    }
  }

  function captureExistingApiEntries() {
    if (!window.performance?.getEntriesByType) {
      return;
    }

    window.performance.getEntriesByType("resource").forEach((entry) => {
      captureApiParams(entry.name);
    });
  }

  // END src\content\request-context.js
  // BEGIN src\content\api-signing.js
// 接口签名、基础参数和 API URL 构造。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function md5(input) {
    function safeAdd(x, y) {
      const lsw = (x & 0xffff) + (y & 0xffff);
      const msw = (x >> 16) + (y >> 16) + (lsw >> 16);
      return (msw << 16) | (lsw & 0xffff);
    }

    function rotateLeft(num, cnt) {
      return (num << cnt) | (num >>> (32 - cnt));
    }

    function md5cmn(q, a, b, x, s, t) {
      return safeAdd(rotateLeft(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b);
    }

    function md5ff(a, b, c, d, x, s, t) {
      return md5cmn((b & c) | (~b & d), a, b, x, s, t);
    }

    function md5gg(a, b, c, d, x, s, t) {
      return md5cmn((b & d) | (c & ~d), a, b, x, s, t);
    }

    function md5hh(a, b, c, d, x, s, t) {
      return md5cmn(b ^ c ^ d, a, b, x, s, t);
    }

    function md5ii(a, b, c, d, x, s, t) {
      return md5cmn(c ^ (b | ~d), a, b, x, s, t);
    }

    function binlMD5(x, len) {
      x[len >> 5] |= 0x80 << (len % 32);
      x[(((len + 64) >>> 9) << 4) + 14] = len;

      let olda;
      let oldb;
      let oldc;
      let oldd;
      let a = 1732584193;
      let b = -271733879;
      let c = -1732584194;
      let d = 271733878;

      for (let i = 0; i < x.length; i += 16) {
        olda = a;
        oldb = b;
        oldc = c;
        oldd = d;

        a = md5ff(a, b, c, d, x[i], 7, -680876936);
        d = md5ff(d, a, b, c, x[i + 1], 12, -389564586);
        c = md5ff(c, d, a, b, x[i + 2], 17, 606105819);
        b = md5ff(b, c, d, a, x[i + 3], 22, -1044525330);
        a = md5ff(a, b, c, d, x[i + 4], 7, -176418897);
        d = md5ff(d, a, b, c, x[i + 5], 12, 1200080426);
        c = md5ff(c, d, a, b, x[i + 6], 17, -1473231341);
        b = md5ff(b, c, d, a, x[i + 7], 22, -45705983);
        a = md5ff(a, b, c, d, x[i + 8], 7, 1770035416);
        d = md5ff(d, a, b, c, x[i + 9], 12, -1958414417);
        c = md5ff(c, d, a, b, x[i + 10], 17, -42063);
        b = md5ff(b, c, d, a, x[i + 11], 22, -1990404162);
        a = md5ff(a, b, c, d, x[i + 12], 7, 1804603682);
        d = md5ff(d, a, b, c, x[i + 13], 12, -40341101);
        c = md5ff(c, d, a, b, x[i + 14], 17, -1502002290);
        b = md5ff(b, c, d, a, x[i + 15], 22, 1236535329);

        a = md5gg(a, b, c, d, x[i + 1], 5, -165796510);
        d = md5gg(d, a, b, c, x[i + 6], 9, -1069501632);
        c = md5gg(c, d, a, b, x[i + 11], 14, 643717713);
        b = md5gg(b, c, d, a, x[i], 20, -373897302);
        a = md5gg(a, b, c, d, x[i + 5], 5, -701558691);
        d = md5gg(d, a, b, c, x[i + 10], 9, 38016083);
        c = md5gg(c, d, a, b, x[i + 15], 14, -660478335);
        b = md5gg(b, c, d, a, x[i + 4], 20, -405537848);
        a = md5gg(a, b, c, d, x[i + 9], 5, 568446438);
        d = md5gg(d, a, b, c, x[i + 14], 9, -1019803690);
        c = md5gg(c, d, a, b, x[i + 3], 14, -187363961);
        b = md5gg(b, c, d, a, x[i + 8], 20, 1163531501);
        a = md5gg(a, b, c, d, x[i + 13], 5, -1444681467);
        d = md5gg(d, a, b, c, x[i + 2], 9, -51403784);
        c = md5gg(c, d, a, b, x[i + 7], 14, 1735328473);
        b = md5gg(b, c, d, a, x[i + 12], 20, -1926607734);

        a = md5hh(a, b, c, d, x[i + 5], 4, -378558);
        d = md5hh(d, a, b, c, x[i + 8], 11, -2022574463);
        c = md5hh(c, d, a, b, x[i + 11], 16, 1839030562);
        b = md5hh(b, c, d, a, x[i + 14], 23, -35309556);
        a = md5hh(a, b, c, d, x[i + 1], 4, -1530992060);
        d = md5hh(d, a, b, c, x[i + 4], 11, 1272893353);
        c = md5hh(c, d, a, b, x[i + 7], 16, -155497632);
        b = md5hh(b, c, d, a, x[i + 10], 23, -1094730640);
        a = md5hh(a, b, c, d, x[i + 13], 4, 681279174);
        d = md5hh(d, a, b, c, x[i], 11, -358537222);
        c = md5hh(c, d, a, b, x[i + 3], 16, -722521979);
        b = md5hh(b, c, d, a, x[i + 6], 23, 76029189);
        a = md5hh(a, b, c, d, x[i + 9], 4, -640364487);
        d = md5hh(d, a, b, c, x[i + 12], 11, -421815835);
        c = md5hh(c, d, a, b, x[i + 15], 16, 530742520);
        b = md5hh(b, c, d, a, x[i + 2], 23, -995338651);

        a = md5ii(a, b, c, d, x[i], 6, -198630844);
        d = md5ii(d, a, b, c, x[i + 7], 10, 1126891415);
        c = md5ii(c, d, a, b, x[i + 14], 15, -1416354905);
        b = md5ii(b, c, d, a, x[i + 5], 21, -57434055);
        a = md5ii(a, b, c, d, x[i + 12], 6, 1700485571);
        d = md5ii(d, a, b, c, x[i + 3], 10, -1894986606);
        c = md5ii(c, d, a, b, x[i + 10], 15, -1051523);
        b = md5ii(b, c, d, a, x[i + 1], 21, -2054922799);
        a = md5ii(a, b, c, d, x[i + 8], 6, 1873313359);
        d = md5ii(d, a, b, c, x[i + 15], 10, -30611744);
        c = md5ii(c, d, a, b, x[i + 6], 15, -1560198380);
        b = md5ii(b, c, d, a, x[i + 13], 21, 1309151649);
        a = md5ii(a, b, c, d, x[i + 4], 6, -145523070);
        d = md5ii(d, a, b, c, x[i + 11], 10, -1120210379);
        c = md5ii(c, d, a, b, x[i + 2], 15, 718787259);
        b = md5ii(b, c, d, a, x[i + 9], 21, -343485551);

        a = safeAdd(a, olda);
        b = safeAdd(b, oldb);
        c = safeAdd(c, oldc);
        d = safeAdd(d, oldd);
      }

      return [a, b, c, d];
    }

    function rawStringToWords(inputString) {
      const output = [];
      output[(inputString.length >> 2) - 1] = undefined;
      for (let i = 0; i < output.length; i++) {
        output[i] = 0;
      }
      for (let i = 0; i < inputString.length * 8; i += 8) {
        output[i >> 5] |= (inputString.charCodeAt(i / 8) & 0xff) << (i % 32);
      }
      return output;
    }

    function wordsToRawString(inputWords) {
      let output = "";
      for (let i = 0; i < inputWords.length * 32; i += 8) {
        output += String.fromCharCode((inputWords[i >> 5] >>> (i % 32)) & 0xff);
      }
      return output;
    }

    function rawStringToHex(inputString) {
      const hexTab = "0123456789abcdef";
      let output = "";
      for (let i = 0; i < inputString.length; i++) {
        const x = inputString.charCodeAt(i);
        output += hexTab.charAt((x >>> 4) & 0x0f) + hexTab.charAt(x & 0x0f);
      }
      return output;
    }

    const raw = unescape(encodeURIComponent(String(input)));
    return rawStringToHex(wordsToRawString(binlMD5(rawStringToWords(raw), raw.length * 8)));
  }

  function mixColumns(values) {
    function xtime(value) {
      return value & 128 ? ((value << 1) ^ 27) & 255 : value << 1;
    }

    function q(value) {
      return xtime(value) ^ value;
    }

    function r(value) {
      return q(xtime(value));
    }

    function y(value) {
      return r(q(xtime(value)));
    }

    function g(value) {
      return y(value) ^ r(value) ^ q(value);
    }

    const result = [0, 0, 0, 0];
    result[0] = g(values[0]) ^ y(values[1]) ^ r(values[2]) ^ q(values[3]);
    result[1] = q(values[0]) ^ g(values[1]) ^ y(values[2]) ^ r(values[3]);
    result[2] = r(values[0]) ^ q(values[1]) ^ g(values[2]) ^ y(values[3]);
    result[3] = y(values[0]) ^ r(values[1]) ^ q(values[2]) ^ g(values[3]);
    values[0] = result[0];
    values[1] = result[1];
    values[2] = result[2];
    values[3] = result[3];
    return values;
  }

  function mapByAlphabet(value, alphabet, end) {
    let result = "";
    const source = alphabet.slice(0, end);
    for (let i = 0; i < value.length; i++) {
      result += source[value.charCodeAt(i) % source.length];
    }
    return result;
  }

  function pathToAlphabet(value, alphabet) {
    let result = "";
    for (let i = 0; i < value.length; i++) {
      result += alphabet[value.charCodeAt(i) % alphabet.length];
    }
    return result;
  }

  function interleave(values) {
    let result = "";
    const maxLength = Math.max(...values.map((value) => value.length));
    for (let i = 0; i < maxLength; i++) {
      values.forEach((value) => {
        if (i < value.length) {
          result += value[i];
        }
      });
    }
    return result;
  }

  function createSignedParams(path) {
    const time = Math.floor(Date.now() / 1000);
    const nonce = md5(`${time}${Math.random(Date.now())}`).toUpperCase();
    const normalizedPath = `/${path.split("/").filter(Boolean).join("/")}/`;
    const alphabet = "AB45STUVWZEFGJ6CH01D237IXYPQRKLMN89";
    const seed = interleave([
      mapByAlphabet(String(time + 1), alphabet, -2),
      pathToAlphabet(normalizedPath, alphabet),
      pathToAlphabet(nonce, alphabet)
    ]).slice(0, 20);
    const hash = md5(seed);
    const checksum = String(
      mixColumns(hash.slice(-6).split("").map((char) => char.charCodeAt(0)))
        .reduce((sum, value) => sum + value, 0) % 100
    ).padStart(2, "0");

    return {
      hkey: `${mapByAlphabet(hash.substring(0, 5), alphabet, -4)}${checksum}`,
      _time: time,
      nonce
    };
  }

  function getBaseApiParams(options = {}) {
    const { includeHeyboxId = true } = options;
    captureExistingApiEntries();

    const params = {
      os_type: "web",
      app: "heybox",
      client_type: "web",
      version: "999.0.4",
      web_version: "2.5",
      x_client_type: "web",
      x_app: "heybox_website",
      heybox_id: getCookie("heybox_id") || getCookie("user_heybox_id") || "",
      x_os_type: "Windows",
      device_info: "Chrome"
    };

    CAPTURED_API_PARAM_KEYS.forEach((key) => {
      if (capturedApiParams[key]) {
        params[key] = capturedApiParams[key];
      }
    });

    if (!includeHeyboxId) {
      delete params.heybox_id;
    }

    return params;
  }

  function buildCommentApiUrl(linkId, page, options = {}) {
    const params = new URLSearchParams({
      ...getBaseApiParams({ includeHeyboxId: options.includeHeyboxId === true }),
      ...createSignedParams(API_PATH),
      link_id: linkId,
      is_first: page === 1 ? "1" : "0",
      page: String(page),
      index: "1",
      limit: String(COMMENT_PAGE_LIMIT),
      owner_only: "0"
    });

    return `https://api.xiaoheihe.cn${API_PATH}?${params.toString().replace("&link_id=", "&h_src&link_id=")}`;
  }

  function buildSubCommentApiUrl(rootCommentId, lastval, options = {}) {
    const params = new URLSearchParams({
      ...getBaseApiParams({ includeHeyboxId: options.includeHeyboxId === true }),
      ...createSignedParams(SUB_COMMENT_API_PATH),
      root_comment_id: rootCommentId,
      lastval: lastval || rootCommentId,
      limit: String(SUB_COMMENT_PAGE_LIMIT)
    });

    return `https://api.xiaoheihe.cn${SUB_COMMENT_API_PATH}?${params.toString()}`;
  }

  function buildEmojiApiUrl() {
    const params = new URLSearchParams({
      ...getBaseApiParams(),
      ...createSignedParams(EMOJI_API_PATH)
    });

    return `https://api.xiaoheihe.cn${EMOJI_API_PATH}?${params.toString()}`;
  }

  function buildCommentSupportApiUrl() {
    const params = new URLSearchParams({
      ...getBaseApiParams(),
      ...createSignedParams(COMMENT_SUPPORT_API_PATH)
    });

    return `https://api.xiaoheihe.cn${COMMENT_SUPPORT_API_PATH}?${params.toString()}`;
  }

  // 评论创建使用 api 域名、当前 Cookie 登录态及 URL 中的 heybox_id。
  // 保留 web_version=3.0，并按当前网页端的版本 16 生成 _rnd。
  async function buildCommentCreateApiUrl() {
    const baseParams = getBaseApiParams();
    const heyboxId = getCookie("heybox_id") || getCookie("user_heybox_id") || "";
    const signedParams = createSignedParams(COMMENT_CREATE_API_PATH);
    const params = new URLSearchParams({
      app: "heybox",
      ...(heyboxId ? { heybox_id: heyboxId } : {}),
      os_type: "web",
      x_app: "heybox_website",
      x_client_type: "web",
      x_os_type: baseParams.x_os_type || "Windows",
      x_client_version: "",
      client_type: "web",
      web_version: "3.0",
      version: "999.0.4",
      ...signedParams,
      _rnd: await createWorkshopRndParam(signedParams, COMMENT_CREATE_API_PATH)
    });

    return `${API_ORIGIN}${COMMENT_CREATE_API_PATH}?${params.toString()}`;
  }

  function buildCommentUploadInfoApiUrl() {
    const params = new URLSearchParams({
      ...getBaseApiParams(),
      ...createSignedParams(COMMENT_UPLOAD_INFO_API_PATH)
    });

    return `https://api.xiaoheihe.cn${COMMENT_UPLOAD_INFO_API_PATH}?${params.toString()}`;
  }

  function buildCommentUploadTokenApiUrl() {
    const params = new URLSearchParams({
      ...getBaseApiParams(),
      ...createSignedParams(COMMENT_UPLOAD_TOKEN_API_PATH)
    });

    return `https://api.xiaoheihe.cn${COMMENT_UPLOAD_TOKEN_API_PATH}?${params.toString()}`;
  }

  function buildCommentUploadCallbackApiUrl() {
    const params = new URLSearchParams({
      ...getBaseApiParams(),
      ...createSignedParams(COMMENT_UPLOAD_CALLBACK_API_PATH),
      is_finished: "true"
    });

    return `https://api.xiaoheihe.cn${COMMENT_UPLOAD_CALLBACK_API_PATH}?${params.toString()}`;
  }

  function buildLinkAwardApiUrl() {
    const params = new URLSearchParams({
      ...getBaseApiParams(),
      ...createSignedParams(LINK_AWARD_API_PATH)
    });

    return `https://api.xiaoheihe.cn${LINK_AWARD_API_PATH}?${params.toString()}`;
  }

  function buildFavourListApiUrl(options = {}) {
    const baseParams = getBaseApiParams();
    const heyboxId = baseParams.heybox_id || "";
    const params = new URLSearchParams({
      ...baseParams,
      ...createSignedParams(FAVOUR_LIST_API_PATH),
      heybox_id: heyboxId,
      userid: options.userid || heyboxId,
      limit: String(options.limit || 20),
      offset: String(options.offset || 0)
    });

    return `https://api.xiaoheihe.cn${FAVOUR_LIST_API_PATH}?${params.toString()}`;
  }

  // 收藏 / 取消收藏：web 端用同一接口切换，favour_type=2 表示收藏，favour=0/1 表示取消/添加。
  function buildFavourToggleApiUrl() {
    const params = new URLSearchParams({
      ...getBaseApiParams(),
      web_version: "3.0",
      ...createSignedParams(FAVOUR_TOGGLE_API_PATH)
    });

    return `https://api.xiaoheihe.cn${FAVOUR_TOGGLE_API_PATH}?${params.toString()}`;
  }

  function buildMessageApiUrl(options = {}) {
    const params = new URLSearchParams({
      ...getBaseApiParams(),
      ...createSignedParams(MESSAGE_API_PATH),
      list_type: String(options.listType ?? 0),
      offset: String(options.offset || 0),
      limit: String(options.limit || 20),
      no_more: "false"
    });

    return `https://api.xiaoheihe.cn${MESSAGE_API_PATH}?${params.toString()}`;
  }

  // END src\content\api-signing.js
  // BEGIN src\content\message-normalizer.js
// 消息入口数据提取和消息列表归一化。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function stripMessageHtml(value) {
    const text = String(value || "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<img\b[^>]*\balt=["']([^"']*)["'][^>]*>/gi, "$1")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'");
    return text.replace(/\s+/g, " ").trim();
  }

  function findFirstFieldDeep(source, names, seen = new Set()) {
    if (!source || typeof source !== "object" || seen.has(source)) {
      return "";
    }
    seen.add(source);

    for (const name of names) {
      if (source[name] !== undefined && source[name] !== null && source[name] !== "") {
        return source[name];
      }
    }

    for (const value of Object.values(source)) {
      if (value && typeof value === "object") {
        const found = findFirstFieldDeep(value, names, seen);
        if (found !== "") {
          return found;
        }
      }
    }
    return "";
  }

  function getReplyMessageLinkId(message) {
    return String(findFirstFieldDeep(message, [
      "linkid",
      "link_id",
      "linkId"
    ]) || "").trim();
  }

  function getReplyMessageUserName(message) {
    return String(message?.user_a?.username || findFirstFieldDeep(message, [
      "username",
      "user_name",
      "nickname",
      "nick_name",
      "name"
    ]) || "盒友").trim();
  }

  function getReplyMessageAvatar(message) {
    return String(
      message?.user_a?.avatar
      || message?.user_a?.avartar
      || findFirstFieldDeep(message, ["avatar", "avartar", "avatar_url", "avatarUrl"])
      || ""
    ).trim();
  }

  function getReplyMessageUserId(message) {
    return String(getUserProfileId(message?.user_a || {}) || message?.user_a_id || "").trim();
  }

  function getReplyMessageTitle(message) {
    return stripMessageHtml(message?.link_title || findFirstFieldDeep(message, [
      "title",
      "link_title",
      "linkTitle",
      "target_title",
      "targetTitle"
    ])) || "查看相关帖子";
  }

  function getReplyMessageLinkDescription(message) {
    return stripMessageHtml(message?.link_desc || message?.link_text || message?.link_content || "");
  }

  function getReplyMessageContent(message) {
    const content = stripMessageHtml(message?.comment_a_text || findFirstFieldDeep(message, [
      "comment_a_text",
      "content",
      "text",
      "comment",
      "comment_text",
      "reply_content",
      "replyContent",
      "message",
      "msg"
    ]));
    if (content) {
      return content;
    }
    return "对你的内容进行了回复";
  }

  function getReplyMessageTargetContent(message) {
    const type = String(message?.message_type || message?.type || "");
    if (type !== "1" && !message?.comment_b_text && !message?.comment_b_id) {
      return "";
    }
    return stripMessageHtml(message?.comment_b_text || message?.reply_to_text || message?.target_comment_text || "");
  }

  function getReplyMessageTopicName(message) {
    const topic = Array.isArray(message?.topics) ? message.topics[0]
      : (message?.topic || (Array.isArray(message?.link?.topics) ? message.link.topics[0] : message?.link?.topic)
        || message?.link_info?.topic || message?.link_detail?.topic || message?.link_data?.topic);
    return String(
      message?.topic_name
      || message?.section_name
      || message?.link_topic_name
      || message?.link_section_name
      || topic?.name
      || topic?.title
      || findFirstFieldDeep(message, ["topic_name", "topicName", "link_topic_name", "section_name", "sectionName", "link_section_name", "forum_name", "board_name"])
      || ""
    ).trim();
  }

  function getReplyMessageTopicIcon(message) {
    const topic = Array.isArray(message?.topics) ? message.topics[0]
      : (message?.topic || (Array.isArray(message?.link?.topics) ? message.link.topics[0] : message?.link?.topic)
        || message?.link_info?.topic || message?.link_detail?.topic || message?.link_data?.topic);
    return String(
      message?.topic_icon
      || message?.topic_pic_url
      || message?.topic_img
      || message?.section_icon
      || message?.section_pic_url
      || message?.link_topic_icon
      || message?.link_topic_pic_url
      || message?.link_section_icon
      || topic?.pic_url
      || topic?.icon
      || topic?.img
      || topic?.avatar
      || findFirstFieldDeep(message, ["topic_icon", "topic_pic_url", "link_topic_icon", "link_topic_pic_url", "section_icon", "section_pic_url", "link_section_icon"])
      || ""
    ).trim();
  }

  function normalizeMessageImageList(value) {
    if (Array.isArray(value)) {
      return value.flatMap(normalizeMessageImageList);
    }
    if (value && typeof value === "object") {
      return normalizeMessageImageList(value.url || value.src || value.img || value.image || value.origin || "");
    }
    return String(value || "")
      .split(",")
      .map((url) => url.trim())
      .filter(Boolean);
  }

  function getReplyMessageLinkImages(message) {
    return uniqueStrings([
      ...normalizeMessageImageList(message?.link_img),
      ...normalizeMessageImageList(message?.link_imgs),
      ...normalizeMessageImageList(message?.link_images),
      ...normalizeMessageImageList(message?.imgs),
      ...normalizeMessageImageList(message?.images),
      ...normalizeMessageImageList(message?.image)
    ]);
  }

  function getReplyMessageCommentImages(message) {
    return uniqueStrings([
      ...normalizeMessageImageList(message?.comment_img),
      ...normalizeMessageImageList(message?.comment_imgs),
      ...normalizeMessageImageList(message?.comment_images)
    ]);
  }

  function getReplyMessageLinkAuthor(message) {
    const author = message?.link_user && typeof message.link_user === "object"
      ? message.link_user
      : message?.link?.user || message?.link?.author || {};
    return String(
      (typeof message?.link_user === "string" ? message.link_user : "")
      || message?.link_author
      || message?.author
      || author?.username
      || author?.user_name
      || author?.nickname
      || author?.name
      || ""
    ).trim();
  }

  function getReplyMessageLinkAuthorAvatar(message) {
    const author = message?.link_user && typeof message.link_user === "object"
      ? message.link_user
      : message?.link?.user || message?.link?.author || {};
    return String(
      message?.link_user_avatar
      || message?.author_avatar
      || author?.avatar
      || author?.avartar
      || author?.avatar_url
      || author?.avatarUrl
      || ""
    ).trim();
  }

  function getReplyMessageLinkAuthorId(message) {
    const author = message?.link_user && typeof message.link_user === "object"
      ? message.link_user
      : message?.link?.user || message?.link?.author || {};
    return String(
      getUserProfileId(author)
      || message?.link_user_id
      || message?.link_userid
      || message?.link_author_id
      || ""
    ).trim();
  }

  function getReplyMessageLinkAuthorLevel(message) {
    const author = message?.link_user && typeof message.link_user === "object"
      ? message.link_user
      : message?.link?.user || message?.link?.author || {};
    const level = normalizeUserLevel(
      message?.link_user_level
      || message?.author_level
      || author?.level_info?.level
      || author?.level
      || author?.user_level
      || ""
    );
    return level ? `Lv.${level}` : "";
  }

  function getMessageUserName(user) {
    return String(user?.username || user?.user_name || user?.nickname || user?.name || "盒友").trim();
  }

  function getMessageUserAvatar(user) {
    return String(user?.avatar || user?.avartar || user?.avatar_url || user?.avatarUrl || "").trim();
  }

  function getMessageUserLevel(user) {
    const level = normalizeUserLevel(user?.level_info?.level || user?.level || user?.user_level || "");
    return level ? `Lv.${level}` : "";
  }

  function getAwardMessageActors(message) {
    const users = Array.isArray(message?.user_as)
      ? message.user_as
      : [message?.user_a].filter(Boolean);
    return users.map((user) => ({
      id: String(getUserProfileId(user) || "").trim(),
      name: getMessageUserName(user),
      avatar: getMessageUserAvatar(user),
      avatarFallback: Array.from(getMessageUserName(user) || "盒")[0] || "盒",
      level: getMessageUserLevel(user)
    })).filter((user) => user.name || user.avatar);
  }

  function getAwardMessageKind(message) {
    const type = String(message?.message_type || message?.type || "");
    if (type === "7" || message?.comment_b_id || message?.comment_b_text || message?.comment_img) {
      return "comment";
    }
    return "post";
  }

  function getAwardMessageCount(message, actors) {
    const raw = Number(message?.comment_award_num || message?.link_award_num || actors?.length || 0);
    return Number.isFinite(raw) && raw > 0 ? raw : (actors?.length || 0);
  }

  function getAwardMessageUserName(actors, awardCount) {
    const firstName = actors?.[0]?.name || "盒友";
    if (awardCount > 1) {
      return `${firstName} 等 ${awardCount} 人`;
    }
    return firstName;
  }

  function getAwardMessageContent(message, awardKind) {
    if (awardKind === "comment") {
      return stripMessageHtml(message?.comment_b_text || message?.comment_text || message?.comment_content || "") || "你的评论被点赞了";
    }
    return stripMessageHtml(message?.link_desc || message?.link_text || message?.link_content || "") || "你的帖子被点赞了";
  }

  function getAwardMessageTargetImages(message) {
    return uniqueStrings([
      ...normalizeMessageImageList(message?.comment_img),
      ...normalizeMessageImageList(message?.comment_imgs),
      ...normalizeMessageImageList(message?.comment_images)
    ]);
  }

  function getReplyMessageTypeLabel(message) {
    const type = String(message?.message_type || message?.type || "");
    if (messagePopoverState.activeTab === "award") {
      return "点赞";
    }
    if (type === "1") {
      return "回复";
    }
    if (type === "2") {
      return "评论";
    }
    if (/award|like|support|up/i.test(type)) {
      return "点赞";
    }
    return "互动";
  }

  function getReplyMessageActionText(message) {
    const type = String(message?.message_type || message?.type || "");
    if (messagePopoverState.activeTab === "award") {
      return "点赞了你";
    }
    if (type === "1") {
      return "回复了你";
    }
    if (type === "2") {
      return "评论了你";
    }
    return "与你互动";
  }

  function getReplyMessageTimestamp(message) {
    const raw = Number(findFirstFieldDeep(message, [
      "create_at",
      "created_at",
      "timestamp",
      "time",
      "date"
    ]));
    if (!Number.isFinite(raw) || raw <= 0) {
      return 0;
    }
    return raw > 100000000000 ? Math.floor(raw / 1000) : raw;
  }

  function normalizeReplyMessages(messages, options = {}) {
    const tab = options.tab === "award" ? "award" : "reply";
    return (Array.isArray(messages) ? messages : [])
      .filter((message) => tab === "award" || ["1", "2"].includes(String(message?.message_type || message?.type || "")))
      .map((message) => {
        const awardKind = tab === "award" ? getAwardMessageKind(message) : "";
        const actors = tab === "award" ? getAwardMessageActors(message) : [];
        const awardCount = tab === "award" ? getAwardMessageCount(message, actors) : 0;
        const userName = tab === "award" ? getAwardMessageUserName(actors, awardCount) : getReplyMessageUserName(message);
        const avatar = tab === "award" ? (actors[0]?.avatar || "") : getReplyMessageAvatar(message);
        return {
          id: String(findFirstFieldDeep(message, ["id", "message_id", "messageId"]) || `${getReplyMessageLinkId(message)}-${getReplyMessageTimestamp(message)}-${tab === "award" ? getAwardMessageContent(message, awardKind) : getReplyMessageContent(message)}`),
          linkId: getReplyMessageLinkId(message),
          userName,
          userId: tab === "award" ? (actors[0]?.id || "") : getReplyMessageUserId(message),
          userLevel: tab === "award" ? (actors[0]?.level || "") : getMessageUserLevel(message?.user_a),
          avatar,
          avatarFallback: Array.from(userName || "盒")[0] || "盒",
          actionText: tab === "award"
            ? (awardKind === "comment" ? "点赞了你的评论" : "点赞了你的帖子")
            : getReplyMessageActionText(message),
          typeLabel: tab === "award"
            ? (awardKind === "comment" ? "评论点赞" : "帖子点赞")
            : getReplyMessageTypeLabel(message),
          title: getReplyMessageTitle(message),
          description: getReplyMessageLinkDescription(message),
          content: tab === "award" ? getAwardMessageContent(message, awardKind) : getReplyMessageContent(message),
          contentImages: tab === "award" ? [] : getReplyMessageCommentImages(message),
          replyTargetContent: tab === "award" ? "" : getReplyMessageTargetContent(message),
          topicName: getReplyMessageTopicName(message),
          topicIcon: getReplyMessageTopicIcon(message),
          linkImages: getReplyMessageLinkImages(message),
          targetImages: tab === "award" && awardKind === "comment" ? getAwardMessageTargetImages(message) : [],
          linkAuthor: getReplyMessageLinkAuthor(message),
          linkAuthorId: getReplyMessageLinkAuthorId(message),
          linkAuthorAvatar: tab === "award"
            ? String(message?.link_user_avatar || message?.author_avatar || "").trim()
            : getReplyMessageLinkAuthorAvatar(message),
          linkAuthorAvatarFallback: Array.from(getReplyMessageLinkAuthor(message) || "作")[0] || "作",
          linkAuthorLevel: tab === "award"
            ? (() => {
              const level = normalizeUserLevel(message?.link_user_level || message?.author_level || "");
              return level ? `Lv.${level}` : "";
            })()
            : getReplyMessageLinkAuthorLevel(message),
          timestamp: getReplyMessageTimestamp(message),
          awardKind,
          awardCount,
          actors
        };
      })
      .filter((message) => message.linkId)
      .sort((left, right) => Number(right.timestamp || 0) - Number(left.timestamp || 0));
  }

  // END src\content\message-normalizer.js
  // BEGIN src\content\comment-renderer.js
// 评论数据归一化、过滤、排序和预览渲染。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function normalizeCommentText(text) {
    return String(text || "").replace(/\[cube_([^\]]+)\]/g, "[$1]");
  }

  function normalizeEmojiToken(token) {
    return String(token || "").replace(/^cube_/, "");
  }

  function getEmojiImageKey(img) {
    try {
      const pathname = new URL(img, window.location.href).pathname;
      return pathname.split("/").pop()?.replace(/\.[^.]+$/, "") || "";
    } catch {
      return "";
    }
  }

  function addEmojiMapEntry(key, emoji) {
    if (!key || emojiCache.has(key)) {
      return;
    }

    emojiCache.set(key, {
      img: emoji.img,
      code: emoji.code || emoji.name || key,
      token: emoji.token || normalizeEmojiToken(emoji.code || emoji.name || key),
      type: emoji.type
    });
  }

  function normalizeEmojiData(data) {
    const groups = Array.isArray(data?.result?.emoji_groups) ? data.result.emoji_groups : [];
    groups.forEach((group) => {
      const groupCode = group.group_code || group.group_name || "";
      const emojis = Array.isArray(group.emojis) ? group.emojis : [];
      emojis.forEach((emoji) => {
        if (!emoji?.img) {
          return;
        }

        const code = String(emoji.code || emoji.name || "").trim();
        const normalizedCode = normalizeEmojiToken(code);
        const imageKey = getEmojiImageKey(emoji.img);
        const token = groupCode && normalizedCode ? `${groupCode}_${normalizedCode}` : (code || imageKey);
        const emojiEntry = {
          ...emoji,
          code: code || token,
          token
        };
        addEmojiMapEntry(code, emojiEntry);
        addEmojiMapEntry(normalizedCode, emojiEntry);
        addEmojiMapEntry(token, emojiEntry);
        addEmojiMapEntry(`${groupCode}_${code}`, emojiEntry);
        addEmojiMapEntry(imageKey, emojiEntry);
        addEmojiMapEntry(`${groupCode}_${imageKey}`, {
          ...emojiEntry,
          token: groupCode && imageKey ? `${groupCode}_${imageKey}` : token
        });
      });
    });
  }

  function loadEmojis() {
    if (emojiCache.size) {
      return Promise.resolve(emojiCache);
    }

    if (emojiPromise) {
      return emojiPromise;
    }

    emojiPromise = fetch(buildEmojiApiUrl(), {
      credentials: "include",
      headers: {
        accept: "*/*"
      }
    }).then((response) => response.json()).then((data) => {
      if (data?.status === "ok") {
        normalizeEmojiData(data);
      }

      return emojiCache;
    }).catch(() => emojiCache);

    return emojiPromise;
  }

  function renderEmojiImage(emoji) {
    const className = emoji.type === 2
      ? "better-comment-preview__emoji better-comment-preview__emoji--big"
      : "better-comment-preview__emoji";
    const label = emoji.token || emoji.code;
    return `<img class="${className}" src="${escapeHtml(emoji.img)}" alt="[${escapeHtml(label)}]" title="${escapeHtml(label)}" loading="lazy">`;
  }

  function renderPlainCommentText(text) {
    return String(text || "").split(/(\[[^\]\r\n]{1,40}\])/g).map((part) => {
      const matched = part.match(/^\[([^\]\r\n]{1,40})\]$/);
      if (!matched) {
        return escapeHtml(part);
      }

      const emoji = emojiCache.get(matched[1]) || emojiCache.get(normalizeEmojiToken(matched[1]));
      return emoji ? renderEmojiImage(emoji) : escapeHtml(normalizeCommentText(part));
    }).join("");
  }

  function renderEmojiTokensInHtml(html) {
    return String(html || "").split(/(<[^>]+>)/g).map((part) => {
      if (!part || part.startsWith("<")) {
        return part;
      }

      return part.split(/(\[[^\]\r\n]{1,40}\])/g).map((token) => {
        const matched = token.match(/^\[([^\]\r\n]{1,40})\]$/);
        if (!matched) {
          return token;
        }

        const normalizedToken = normalizeEmojiToken(matched[1]);
        const emoji = emojiCache.get(matched[1]) || emojiCache.get(normalizedToken);
        return emoji ? renderEmojiImage(emoji) : token;
      }).join("");
    }).join("");
  }

  function cleanAiSummaryContent(content, allowEmoji = true) {
    const text = String(content || "")
      .replace(/\s*\[\d{1,6}\](?=\s|$|[，。！？、,.!?；;：:])/g, "")
      .replace(/[ \t]{2,}/g, " ");
    if (allowEmoji) {
      return text;
    }

    return text
      .replace(/\[[^\]\r\n]{1,40}\]/g, "")
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
      .replace(/[ \t]{2,}/g, " ");
  }

  function isSafeCommentLink(href) {
    return /^(heybox|https?):\/\//i.test(href);
  }

  function isSafeCommentImageUrl(url) {
    return /^https?:\/\//i.test(url);
  }

  function normalizeCommentLinkHref(href) {
    const webHref = getHeyboxWebHref(href);
    if (webHref) {
      return webHref;
    }

    if (!href.toLowerCase().startsWith("heybox://")) {
      return href;
    }

    return href.replace(/%(?!25)([0-9a-f]{2})/gi, "%25$1");
  }

  function getHeyboxWebHref(href) {
    let payload = getHeyboxLinkPayload(href);
    if (!payload) {
      return "";
    }

    for (let index = 0; index < 3; index += 1) {
      try {
        const decoded = decodeURIComponent(payload);
        if (decoded === payload) {
          break;
        }
        payload = decoded;
      } catch {
        break;
      }
    }

    try {
      const data = JSON.parse(payload);
      if (data?.protocol_type === "openLink") {
        const linkId = data?.link?.linkid;
        return linkId != null && LINK_ID_REGEXP.test(String(linkId))
          ? `/app/bbs/link/${linkId}`
          : "";
      }

      if (data?.protocol_type === "openGameDetail") {
        const gameType = String(data?.game_type || "").toLowerCase();
        const appId = data?.app_id;
        return /^[a-z0-9_-]+$/.test(gameType) && /^\d+$/.test(String(appId))
          ? `/app/topic/game/${gameType}/${appId}`
          : "";
      }

      if (data?.protocol_type === "openUser") {
        const userId = data?.user_id;
        return /^\d+$/.test(String(userId)) ? `/app/user/profile/${userId}` : "";
      }

      return "";
    } catch {
      return "";
    }
  }

  function getHeyboxLinkPayload(href) {
    const rawHref = String(href || "");
    if (/^heybox:\/\//i.test(rawHref)) {
      return rawHref.replace(/^heybox:\/\//i, "");
    }

    try {
      const parsedUrl = new URL(rawHref, window.location.href);
      const hash = parsedUrl.hash.replace(/^#/, "");
      return /^heybox:\/\//i.test(hash) ? hash.replace(/^heybox:\/\//i, "") : "";
    } catch {
      return "";
    }
  }

  function getCommentLinkRenderType(href) {
    try {
      const parsedUrl = new URL(href, window.location.origin);
      if (parsedUrl.pathname.startsWith("/app/topic/game/")) {
        return "game";
      }
      if (parsedUrl.pathname.startsWith("/app/user/profile/")) {
        return "user";
      }
    } catch {
      return "";
    }

    return "";
  }

  function renderCommentLink(node) {
    const href = node.getAttribute("href") || "";
    const linkType = node.getAttribute("data-link-type") || "";
    if (!href || !isSafeCommentLink(href)) {
      return renderPlainCommentText(node.textContent || "");
    }

    const normalizedHref = normalizeCommentLinkHref(href);
    const renderType = getCommentLinkRenderType(normalizedHref);
    const originalLinkTypeAttr = linkType && !renderType ? ` data-link-type="${escapeHtml(linkType)}"` : "";
    const renderTypeAttr = renderType ? ` data-better-link-type="${escapeHtml(renderType)}"` : "";
    return `<a href="${escapeHtml(normalizedHref)}" target="_blank" rel="noopener noreferrer"${originalLinkTypeAttr}${renderTypeAttr}>${renderPlainCommentText(node.textContent || "")}</a>`;
  }

  function renderCommentNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      return renderPlainCommentText(node.textContent || "");
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return "";
    }

    if (node.tagName.toLowerCase() === "a") {
      return renderCommentLink(node);
    }

    return renderPlainCommentText(node.textContent || "");
  }

  function renderCommentText(text) {
    const template = document.createElement("template");
    template.innerHTML = String(text || "");
    return Array.from(template.content.childNodes).map(renderCommentNode).join("");
  }

  function getCommentImages(comment) {
    return Array.isArray(comment?.imgs) ? comment.imgs : [];
  }

  function renderCommentImages(comment) {
    const images = getCommentImages(comment).filter((image) => {
      const src = image?.thumb || image?.url || "";
      const url = image?.url || image?.thumb || "";
      return src && url && isSafeCommentImageUrl(src) && isSafeCommentImageUrl(url);
    });

    if (!images.length) {
      return "";
    }

    return `
      <div class="better-comment-preview__images">
        ${images.map((image, index) => {
          const src = image.thumb || image.url;
          const url = image.url || image.thumb;
          const width = Number(image.width) || "";
          const height = Number(image.height) || "";
          const sizeAttrs = width && height
            ? ` width="${escapeHtml(width)}" height="${escapeHtml(height)}"`
            : "";
          return `
            <a class="better-comment-preview__image-link" href="${escapeHtml(url)}" data-preview-src="${escapeHtml(url)}">
              <img class="better-comment-preview__image" src="${escapeHtml(src)}" alt="评论图片 ${escapeHtml(index + 1)}" loading="lazy"${sizeAttrs}>
            </a>
          `;
        }).join("")}
      </div>
    `;
  }

  function formatCommentTime(timestamp) {
    if (!timestamp) {
      return "";
    }

    const diff = Math.max(0, Date.now() - Number(timestamp) * 1000);
    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;

    if (diff < hour) {
      return `${Math.max(1, Math.floor(diff / minute))}分钟前`;
    }
    if (diff < day) {
      return `${Math.floor(diff / hour)}小时前`;
    }
    return `${Math.floor(diff / day)}天前`;
  }

  function getLinkCreateTime(link) {
    return link?.create_at || link?.created_at || link?.publish_at || link?.time || "";
  }

  function getCommentCreateTime(comment) {
    return pickFirstNumber(
      comment?.create_at,
      comment?.created_at,
      comment?.publish_at,
      comment?.time,
      comment?.timestamp
    );
  }

  function isOwnerComment(comment) {
    return comment?.is_link_owner === 1
      || comment?.is_link_owner === true
      || comment?.is_owner === 1
      || comment?.is_owner === true;
  }

  function pickFirstNumber(...values) {
    const value = values.find((item) => item !== undefined && item !== null && item !== "");
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  function getRootReplyCount(root, group) {
    return pickFirstNumber(
      root?.sub_comment_num,
      root?.sub_comments_count,
      root?.reply_num,
      root?.reply_count,
      root?.reply_cnt,
      root?.child_num,
      root?.child_comment_num,
      group?.sub_comment_num,
      group?.sub_comments_count,
      group?.reply_num,
      group?.reply_count,
      group?.reply_cnt,
      group?.child_num
    );
  }

  function normalizeCommentGroups(data) {
    const groups = Array.isArray(data?.result?.comments) ? data.result.comments : [];
    return groups.map((group, index) => {
      const list = Array.isArray(group.comment) ? group.comment : [];
      list.forEach(rememberCommentUserLevels);
      const root = list[0];
      const replies = list.slice(1, 2);
      return {
        root,
        replies,
        originalIndex: index,
        replyCount: getRootReplyCount(root, group),
        repliesHasMore: root?.has_more === 1 || root?.has_more === true || getRootReplyCount(root, group) > replies.length,
        repliesLoading: false,
        repliesFailed: false
      };
    }).filter((group) => group.root);
  }

  function normalizeSubComments(data, rootCommentId) {
    const result = data?.result || {};
    const candidates = [
      result.comments,
      result.comment,
      result.sub_comments,
      result.subComments,
      result.list,
      result.items,
      data?.comments
    ];
    const comments = candidates.find(Array.isArray) || [];
    const normalizedComments = comments
      .flatMap((item) => Array.isArray(item?.comment) ? item.comment : [item])
      .filter((comment) => comment && String(getCommentId(comment)) !== String(rootCommentId));
    normalizedComments.forEach(rememberCommentUserLevels);
    return normalizedComments;
  }

  function normalizeUserLevel(level) {
    const match = String(level ?? "").match(/\d+/);
    if (!match) {
      return "";
    }

    const value = Number.parseInt(match[0], 10);
    if (!Number.isFinite(value) || value <= 0) {
      return "";
    }

    return String(value);
  }

  function renderUserLevel(level) {
    const normalizedLevel = normalizeUserLevel(level);
    if (!normalizedLevel) {
      return "";
    }

    return `
      <div class="hb-level-tag hb-level-${escapeHtml(normalizedLevel)} list-content__level better-comment-preview__level">
        <div class="hb-level-tag__inner">
          <div class="hb-level-tag__inner__text"> Lv.${escapeHtml(normalizedLevel)}</div>
        </div>
      </div>
    `;
  }

  function getRawUserLevel(user) {
    return user?.level_info?.level
      ?? user?.level
      ?? user?.user_level
      ?? user?.levelInfo?.level
      ?? "";
  }

  function rememberUserLevel(user) {
    const profileId = getUserProfileId(user || {});
    const normalizedLevel = normalizeUserLevel(getRawUserLevel(user || {}));
    if (profileId && normalizedLevel) {
      userLevelCache.set(String(profileId), normalizedLevel);
    }
  }

  function rememberCommentUserLevels(comment) {
    rememberUserLevel(comment?.user);
    rememberUserLevel(comment?.replyuser);
  }

  function getUserDisplayLevel(user) {
    const normalizedLevel = normalizeUserLevel(getRawUserLevel(user || {}));
    if (normalizedLevel) {
      return normalizedLevel;
    }

    const profileId = getUserProfileId(user || {});
    return profileId ? userLevelCache.get(String(profileId)) || "" : "";
  }

  function parseUserLevelValue(level) {
    if (level === null || level === undefined || level === "") {
      return DEFAULT_USER_LEVEL;
    }

    const match = String(level).match(/\d+/);
    if (!match) {
      return DEFAULT_USER_LEVEL;
    }

    const value = Number.parseInt(match[0], 10);
    if (!Number.isFinite(value) || value < 0) {
      return DEFAULT_USER_LEVEL;
    }

    return Math.min(LEVEL_FILTER_MAX, value);
  }

  function getCommentUserLevel(comment) {
    const user = comment?.user || {};
    return parseUserLevelValue(
      getRawUserLevel(user)
      || comment?.level
      || comment?.user_level
    );
  }

  function shouldHideByLevel(level, scope) {
    const filter = levelFilters[normalizeBlockedKeywordScope(scope)];
    const normalizedLevel = parseUserLevelValue(level);
    return Boolean(filter?.enabled && normalizedLevel < filter.maxLevel);
  }

  function getLevelFilterLabel(maxLevel) {
    return `Lv.${Math.min(LEVEL_FILTER_MAX, Math.max(LEVEL_FILTER_MIN, Number.parseInt(maxLevel, 10) || LEVEL_FILTER_MIN))}`;
  }

  function getUserProfileId(user) {
    return user.heybox_id || user.user_heybox_id || user.userid || user.user_id || user.uid || user.id || "";
  }

  function renderUserAvatar(user) {
    const avatar = user.avatar || user.avartar || "";
    return `
      <div class="hb-cpt-avatar list-content__avatar better-comment-preview__user-avatar" style="--hb-avatar-size: 18px; --hb-avatar-deraction-size: 32px;">
        <img class="hb-avatar__image" src="${escapeHtml(avatar)}" alt="">
      </div>
    `;
  }

  function renderCommentUser(user, isOwner) {
    const profileId = getUserProfileId(user);
    const tagName = profileId ? "a" : "div";
    const href = profileId ? ` href="/app/user/profile/${escapeHtml(profileId)}"` : "";

    const owner = isOwner ? '<span class="better-comment-preview__owner">作者</span>' : "";
    return `
      <div class="bbs-list-content__header better-comment-preview__user-header">
      <${tagName}${href} class="header__user better-comment-preview__user">
        ${renderUserAvatar(user)}
        <p class="list-content__username better-comment-preview__name">${escapeHtml(user.username || "匿名用户")}</p>
        ${renderUserLevel(getUserDisplayLevel(user))}
      </${tagName}>
        ${owner}
      </div>
    `;
  }

  function renderCommentMeta(comment) {
    return `
      <span>${escapeHtml(formatCommentTime(comment.create_at))}</span>
      ${comment.ip_location ? `<span class="better-comment-preview__ip">${escapeHtml(comment.ip_location)}</span>` : ""}
    `;
  }

  function getCommentId(comment) {
    return comment.comment_id
      || comment.commentid
      || comment.commentId
      || comment.id
      || comment.cid
      || "";
  }

  function getCommentUserName(comment) {
    return comment?.user?.username || comment?.user?.nickname || "匿名用户";
  }

  function renderCommentReplyDataset(comment, rootCommentId) {
    const commentId = getCommentId(comment);
    return [
      `data-comment-id="${escapeHtml(commentId)}"`,
      `data-root-comment-id="${escapeHtml(rootCommentId || commentId)}"`,
      `data-comment-username="${escapeHtml(getCommentUserName(comment))}"`
    ].join(" ");
  }

  function isActivePreviewReplyTarget(activeReplyTarget, commentId) {
    return Boolean(activeReplyTarget?.commentId)
      && String(activeReplyTarget.commentId) === String(commentId);
  }

  function renderCommentReplyAction(commentId, rootCommentId) {
    if (!commentId) {
      return "";
    }

    return `
      <button class="better-comment-preview__reply-action" type="button" data-comment-id="${escapeHtml(commentId)}" data-root-comment-id="${escapeHtml(rootCommentId || commentId)}">
        回复
      </button>
    `;
  }

  function renderPreviewReplyForm(commentId, rootCommentId, placeholder) {
    return `
      <form class="better-comment-preview__reply-form" data-comment-id="${escapeHtml(commentId)}" data-root-comment-id="${escapeHtml(rootCommentId || commentId)}">
        <div class="better-comment-preview__reply-input" contenteditable="true" role="textbox" aria-multiline="true" data-placeholder="${escapeHtml(placeholder || "写下回复")}"></div>
        <div class="better-comment-preview__reply-attachments" hidden></div>
        <input class="better-comment-preview__reply-file-input" type="file" accept="image/*" multiple>
        <div class="better-comment-preview__reply-form-footer">
          <div class="better-comment-preview__reply-tools">
            <button class="better-comment-preview__emoji-toggle" type="button" aria-expanded="false" aria-label="表情" title="表情">
              <i class="hb-icon heybox-bbs_emoji_filled_24x24 better-comment-preview__emoji-toggle-icon" aria-hidden="true"></i>
            </button>
            <button class="better-comment-preview__image-upload" type="button" aria-label="上传图片" title="上传图片">
              <i class="hb-icon heybox-bbs_pic_filled_24x24 better-comment-preview__image-upload-icon" aria-hidden="true"></i>
            </button>
            <div class="better-comment-preview__reply-status"></div>
            <div class="better-comment-preview__emoji-panel" hidden>
              <div class="better-comment-preview__emoji-panel-state">表情加载中</div>
            </div>
          </div>
          <div class="better-comment-preview__reply-actions">
            <button class="better-comment-preview__reply-cancel" type="button">取消</button>
            <button class="better-comment-preview__reply-submit" type="submit">发送</button>
          </div>
        </div>
      </form>
    `;
  }

  function renderCommentReplyForm(comment, rootCommentId, activeReplyTarget) {
    const commentId = getCommentId(comment);
    if (!isActivePreviewReplyTarget(activeReplyTarget, commentId)) {
      return "";
    }

    const username = activeReplyTarget.username || getCommentUserName(comment);
    return renderPreviewReplyForm(commentId, rootCommentId || commentId, username ? `回复 ${username}` : "写下回复");
  }

  function getCommentUpCount(comment) {
    return pickFirstNumber(
      comment?.up,
      comment?.up_num,
      comment?.up_count,
      comment?.upCount,
      comment?.support_num,
      comment?.support_count,
      comment?.supportCount,
      comment?.like_num,
      comment?.like_count,
      comment?.likeCount,
      comment?.liked_num,
      comment?.liked_count,
      comment?.likedCount
    );
  }

  function isCommentSupported(comment) {
    return comment.is_support === 1
      || comment.is_supported === 1
      || comment.supported === true
      || comment.is_support === true
      || comment.is_supported === true
      || comment.better_supported === true;
  }

  function renderCommentSupportButton(comment) {
    const commentId = getCommentId(comment);
    const supported = isCommentSupported(comment);
    return `
      <button class="better-comment-preview__up${supported ? " better-comment-preview__up--active" : ""}" type="button" data-comment-id="${escapeHtml(commentId)}"${commentId ? "" : " disabled"}>
        <i class="hb-icon heybox-thumbs-up better-comment-preview__up-icon"></i>
        <span>${escapeHtml(getCommentUpCount(comment))}</span>
      </button>
    `;
  }

  function getCommentContentClass(comment, previewClass) {
    return `${previewClass} comment-item__content${isCyComment(comment) ? " cy" : ""}`;
  }

  function renderRootComment(comment, activeReplyTarget) {
    const user = comment.user || {};
    const commentId = getCommentId(comment);
    return `
      <div class="better-comment-preview__item" ${renderCommentReplyDataset(comment, commentId)} title="点击回复">
        <div class="better-comment-preview__body">
          <div>${renderCommentUser(user, comment.is_link_owner === 1)}</div>
          <div class="better-comment-preview__text-row">
            <div class="better-comment-preview__text-wrapper">
              <div class="${getCommentContentClass(comment, "better-comment-preview__text")}" data-expanded="false">${renderCommentText(comment.text)}</div>
              <button class="better-comment-preview__expand-button" style="display: none;">展开</button>
            </div>
            ${renderCommentSupportButton(comment)}
          </div>
          ${renderCommentImages(comment)}
          <div class="better-comment-preview__time">
            ${renderCommentMeta(comment)}
            ${renderCommentReplyAction(commentId, commentId)}
          </div>
        </div>
      </div>
      ${renderCommentReplyForm(comment, commentId, activeReplyTarget)}
    `;
  }

  function renderReplyComment(comment, rootCommentId, activeReplyTarget) {
    const user = comment.user || {};
    const replyUser = comment.replyuser || {};
    const commentId = getCommentId(comment);
    const replyTo = replyUser.username ? `回复 ${replyUser.username}` : "";
    return `
      <div class="better-comment-preview__reply" ${renderCommentReplyDataset(comment, rootCommentId)} title="点击回复">
        <div>
          ${renderCommentUser(user, comment.is_link_owner === 1)}
          ${replyTo ? `<span class="better-comment-preview__reply-meta">${escapeHtml(replyTo)}</span>` : ""}
        </div>
        <div class="better-comment-preview__reply-text-row">
          <div class="better-comment-preview__text-wrapper">
            <div class="${getCommentContentClass(comment, "better-comment-preview__reply-text")}" data-expanded="false">${renderCommentText(comment.text)}</div>
            <button class="better-comment-preview__expand-button" style="display: none;">展开</button>
          </div>
          ${renderCommentSupportButton(comment)}
        </div>
        ${renderCommentImages(comment)}
        <div class="better-comment-preview__reply-footer">
          <div class="better-comment-preview__reply-meta">${renderCommentMeta(comment)}</div>
          ${renderCommentReplyAction(commentId, rootCommentId)}
        </div>
      </div>
      ${renderCommentReplyForm(comment, rootCommentId, activeReplyTarget)}
    `;
  }

  function renderReplyMoreButton(group) {
    const rootCommentId = getCommentId(group.root);
    const loadedCount = group.replies?.length || 0;
    const replyCount = Math.max(Number(group.replyCount) || 0, loadedCount);
    const hasMore = Boolean(group.repliesHasMore);

    if (!rootCommentId || (!hasMore && !group.repliesFailed && !group.repliesLoading)) {
      return "";
    }

    let label = replyCount > 0 ? `全部 ${replyCount} 条回复` : "更多回复";
    if (group.repliesLoading) {
      label = "回复加载中";
    } else if (group.repliesFailed) {
      label = "回复加载失败，点击重试";
    }

    return `
      <button class="better-comment-preview__reply-more" type="button" data-root-comment-id="${escapeHtml(rootCommentId)}"${group.repliesLoading ? " disabled" : ""}>
        ${escapeHtml(label)}
      </button>
    `;
  }

  function renderCommentGroup(group, activeReplyTarget) {
    const rootCommentId = getCommentId(group.root);
    return `
      <div class="better-comment-preview__group">
        ${renderRootComment(group.root, activeReplyTarget)}
        ${group.replies.map((reply) => renderReplyComment(reply, rootCommentId, activeReplyTarget)).join("")}
        ${renderReplyMoreButton(group)}
      </div>
    `;
  }

  function isCyComment(comment) {
    return comment?.is_cy === 1 || comment?.is_cy === true || comment?.is_cy === "1";
  }

  function getBlockedKeywordHitKey(keywordItem, targetKey) {
    return `${normalizeBlockedKeywordScope(keywordItem.scope)}:${keywordItem.keyword.toLowerCase()}:${targetKey}`;
  }

  function getCommentBlockedKeywordTargetKey(comment) {
    const commentKey = getCommentId(comment)
      || `${comment?.userid || ""}:${comment?.create_at || ""}:${normalizeCommentText(comment?.text)}`;
    return `comment:${commentKey}`;
  }

  function recordBlockedKeywordHit(keywordItem, targetKey) {
    const hitKey = getBlockedKeywordHitKey(keywordItem, targetKey);
    if (blockedKeywordHitKeys.has(hitKey)) {
      return;
    }

    blockedKeywordHitKeys.add(hitKey);
    keywordItem.count = Math.max(0, Number.parseInt(keywordItem.count, 10) || 0) + 1;
    persistBlockedKeywordsState();
    renderSettingsPanel();
  }

  function getBlockedKeywordsByScope(scope) {
    const normalizedScope = normalizeBlockedKeywordScope(scope);
    return blockedKeywords.filter((item) => normalizeBlockedKeywordScope(item.scope) === normalizedScope);
  }

  function isBlockedTextByKeyword(text, scope, targetKey) {
    const scopedKeywords = getBlockedKeywordsByScope(scope);
    if (!scopedKeywords.length) {
      return false;
    }

    const normalizedText = normalizeCommentText(text).toLowerCase();
    const matchedKeywords = scopedKeywords.filter((item) => normalizedText.includes(item.keyword.toLowerCase()));
    matchedKeywords.forEach((item) => recordBlockedKeywordHit(item, targetKey));
    return matchedKeywords.length > 0;
  }

  function isBlockedByKeyword(comment) {
    return isBlockedTextByKeyword(
      comment?.text,
      BLOCKED_KEYWORD_SCOPES.COMMENT,
      getCommentBlockedKeywordTargetKey(comment)
    );
  }

  function countCommentGroupItems(groups) {
    return groups.reduce((sum, group) => sum + 1 + (group.replies?.length || 0), 0);
  }

  function countCyCommentGroupItems(groups) {
    return groups.reduce((sum, group) => {
      const rootCount = isCyComment(group.root) ? 1 : 0;
      const replyCount = (group.replies || []).filter(isCyComment).length;
      return sum + rootCount + replyCount;
    }, 0);
  }

  function shouldHideComment(comment) {
    return (hideCyComments && isCyComment(comment))
      || isBlockedByKeyword(comment)
      || shouldHideByLevel(getCommentUserLevel(comment), BLOCKED_KEYWORD_SCOPES.COMMENT);
  }

  function getVisibleCommentGroups(commentGroups) {
    return commentGroups
      .filter((group) => !shouldHideComment(group.root))
      .map((group) => {
        const replies = group.replies || [];
        const visibleReplies = replies.filter((reply) => !shouldHideComment(reply));
        const hiddenLoadedReplyCount = replies.length - visibleReplies.length;
        const originalReplyCount = Math.max(Number(group.replyCount) || 0, replies.length);
        const visibleReplyCount = Math.max(0, originalReplyCount - hiddenLoadedReplyCount);

        return {
          ...group,
          replies: visibleReplies,
          replyCount: visibleReplyCount,
          repliesHasMore: Boolean(group.repliesHasMore && visibleReplyCount > visibleReplies.length)
        };
      });
  }

  function getCommentGroupOriginalIndex(group) {
    return Number.isFinite(group?.originalIndex) ? group.originalIndex : 0;
  }

  function compareCommentGroups(left, right) {
    if (commentPreviewSort === COMMENT_PREVIEW_SORTS.NEWEST) {
      const timeDiff = getCommentCreateTime(right.root) - getCommentCreateTime(left.root);
      return timeDiff || getCommentGroupOriginalIndex(left) - getCommentGroupOriginalIndex(right);
    }

    if (commentPreviewSort === COMMENT_PREVIEW_SORTS.AUTHOR) {
      const ownerDiff = Number(isOwnerComment(right.root)) - Number(isOwnerComment(left.root));
      return ownerDiff || getCommentGroupOriginalIndex(left) - getCommentGroupOriginalIndex(right);
    }

    return getCommentGroupOriginalIndex(left) - getCommentGroupOriginalIndex(right);
  }

  function sortCommentGroups(commentGroups) {
    if (commentPreviewSort === COMMENT_PREVIEW_SORTS.DEFAULT) {
      return commentGroups;
    }

    return [...commentGroups].sort(compareCommentGroups);
  }

  function renderCommentSortControls() {
    const options = Object.values(COMMENT_PREVIEW_SORTS).map((sort) => `
      <button class="better-comment-preview__sort-option" type="button" data-sort="${escapeHtml(sort)}" aria-pressed="${commentPreviewSort === sort ? "true" : "false"}">${escapeHtml(COMMENT_PREVIEW_SORT_LABELS[sort])}</button>
    `).join("");
    return `
      <div class="better-comment-preview__sort-group" role="group" aria-label="评论排序">
        ${options}
      </div>
    `;
  }

  function renderCyToggle(hiddenCount) {
    return `
      <div class="better-comment-preview__toolbar">
        ${renderCommentSortControls()}
        <button class="better-comment-preview__cy-toggle" type="button" aria-pressed="${hideCyComments ? "true" : "false"}" title="${hideCyComments ? "显示插眼评论" : "屏蔽插眼评论"}">
          <span class="better-comment-preview__cy-toggle-switch" aria-hidden="true"></span>
          <span>屏蔽CY</span>
        </button>
        ${hiddenCount ? `<span class="better-comment-preview__filtered-count" title="屏蔽CY的数量">${escapeHtml(hiddenCount)}</span>` : ""}
      </div>
    `;
  }

  function syncCyToggleControls() {
    document.querySelectorAll(".better-comment-preview__cy-toggle").forEach((toggle) => {
      toggle.setAttribute("aria-pressed", hideCyComments ? "true" : "false");
      toggle.setAttribute("title", hideCyComments ? "显示插眼评论" : "屏蔽插眼评论");
    });
  }

  function syncCommentSortControls() {
    document.querySelectorAll(".better-comment-preview__sort-option").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.sort === commentPreviewSort ? "true" : "false");
    });
  }

  function bindLinkPageSortControls(toolbar) {
    toolbar.querySelectorAll(".better-comment-preview__sort-option").forEach((button) => {
      if (button.dataset.sortBound === "1") {
        return;
      }

      button.dataset.sortBound = "1";
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        setCommentPreviewSort(button.dataset.sort);
      });
    });
  }

  function renderCommentListFooter(state) {
    if (state.loadingMore) {
      return '<div class="better-comment-preview__loading-more">评论加载中</div>';
    }
    if (state.loadMoreFailed) {
      return '<div class="better-comment-preview__load-failed">更多评论加载失败</div>';
    }
    if (state.commentGroups?.length && !state.hasMore) {
      return '<div class="better-comment-preview__end">没有更多评论了</div>';
    }
    return "";
  }

  function renderCommentListContent(state, commentGroups, hiddenCount) {
    if (!commentGroups.length && state.loadingMore) {
      return '<div class="better-comment-preview__loading-more">评论加载中</div>';
    }
    if (!commentGroups.length && hiddenCount) {
      return '<div class="better-comment-preview__empty">评论已屏蔽</div>';
    }
    if (!commentGroups.length) {
      return '<div class="better-comment-preview__empty">暂无评论</div>';
    }
    return `${commentGroups.map((group) => renderCommentGroup(group, state?.activeReplyTarget)).join("")}${renderCommentListFooter(state)}`;
  }

  function isActivePostCommentTarget(state) {
    return state?.activeReplyTarget?.commentId === POST_COMMENT_TARGET_ID;
  }

  function renderPostCommentForm(state) {
    return isActivePostCommentTarget(state)
      ? renderPreviewReplyForm(POST_COMMENT_TARGET_ID, POST_COMMENT_TARGET_ID, "评论帖子正文")
      : "";
  }

  function renderPreviewFooter(linkId, count) {
    return `
      <div class="better-comment-preview__footer">
        <button class="better-comment-preview__post-comment" type="button">
          <span class="better-comment-preview__post-comment-icon" aria-hidden="true">✎</span>
          <span>评论</span>
        </button>
        <a class="better-comment-preview__open" href="/app/bbs/link/${escapeHtml(linkId)}">查看全部 ${escapeHtml(count)} 条评论 ›</a>
      </div>
    `;
  }

  function renderPreview(preview, state) {
    const linkId = preview.dataset.linkId || "";
    const count = state?.commentCount || preview.dataset.commentCount || "0";
    const allCommentGroups = state?.commentGroups || [];
    const commentGroups = sortCommentGroups(getVisibleCommentGroups(allCommentGroups));
    const totalHiddenCount = countCommentGroupItems(allCommentGroups) - countCommentGroupItems(commentGroups);
    const cyHiddenCount = hideCyComments ? countCyCommentGroupItems(allCommentGroups) : 0;
    const failed = state?.failed;
    if (!state) {
      preview.innerHTML = '<div class="better-comment-preview__loading">评论加载中</div>';
      scheduleRowHeightSync(preview.closest(`.${ROW_CLASS}`));
      return;
    }

    if (failed) {
      preview.innerHTML = `
        <div class="better-comment-preview__empty">
          <div>评论暂时加载失败</div>
          <button class="better-comment-preview__reload" type="button">重新加载</button>
        </div>
      `;
      bindPreviewActions(preview);
      scheduleRowHeightSync(preview.closest(`.${ROW_CLASS}`));
      return;
    }

    preview.innerHTML = `
      <div class="better-comment-preview__header">
        <span>评论 ${escapeHtml(count)}</span>
        ${renderCyToggle(cyHiddenCount)}
      </div>
      <div class="better-comment-preview__list">
        ${renderCommentListContent(state, commentGroups, totalHiddenCount)}
      </div>
      ${renderPreviewFooter(linkId, count)}
      ${renderPostCommentForm(state)}
    `;
    preview.querySelectorAll(".better-comment-preview__text, .better-comment-preview__reply-text").forEach(updateExpandButton);
    syncCyToggleControls();
    bindPreviewActions(preview);
    bindPreviewListScroll(preview);
    scheduleRowHeightSync(preview.closest(`.${ROW_CLASS}`));
  }

  // END src\content\comment-renderer.js
  // BEGIN src\content\comment-cache.js
// 评论页数据读取和帖子详情缓存。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function fetchCommentPageData(linkId, page, options = {}) {
    return Promise.all([
      loadEmojis(),
      (options.identityOnly ? fetchCommentApiJsonWithIdentity : fetchCommentApiJson)(
        (requestOptions) => buildCommentApiUrl(linkId, page, requestOptions)
      )
    ]).then(([, data]) => {
      if (data?.status === "ok") {
        cacheLinkDetailFromApiData(linkId, data);
      }
      return data;
    });
  }

  function getPlainTextFromHtml(html) {
    const template = document.createElement("template");
    template.innerHTML = String(html || "");
    const blockTexts = Array.from(template.content.querySelectorAll("p, h1, h2, h3, h4, h5, h6, li, blockquote"))
      .map((node) => node.textContent?.replace(/\s+/g, " ").trim())
      .filter(Boolean);
    const text = blockTexts.length ? blockTexts.join("\n") : template.content.textContent;
    return String(text || "").replace(/\u00a0/g, " ").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  }

  function getImageUrlsFromHtml(html) {
    const template = document.createElement("template");
    template.innerHTML = String(html || "");
    return Array.from(template.content.querySelectorAll("img"))
      .map((image) => image.getAttribute("data-original") || image.getAttribute("src") || "")
      .filter(Boolean);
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
            textParts.push(getPlainTextFromHtml(part.text));
            imageUrls.push(...getImageUrlsFromHtml(part.text));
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

    result.content = getPlainTextFromHtml(rawText) || String(rawText).trim();
    result.imageUrls = getImageUrlsFromHtml(rawText);
    return result;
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
    if (options.onlyIfEmpty && state.commentGroups?.length) {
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
    state.page = Math.max(Number(state.page) || 0, page);
    state.failed = false;
    state.loadMoreFailed = false;
    state.loadingMore = false;
    state.hasMore = pageGroups.length >= COMMENT_PAGE_LIMIT;
    commentCache.set(linkId, state);
    return state;
  }

  function delay(ms) {
  // END src\content\comment-cache.js
  // BEGIN src\content\feed.js
// 评论预览、回复表单、图片处理和信息流增强。
// 本文件由原入口文件等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function requestCommentApiJson(buildUrl, includeIdentity) {
    return fetch(buildUrl({ includeHeyboxId: includeIdentity }), {
      credentials: "include",
      headers: {
        accept: "*/*"
      }
    }).then((response) => response.json());
  }

  function fetchCommentApiJson(buildUrl) {
    return runWithSanitizedCommentCookie(() => requestCommentApiJson(buildUrl, false))
      .then((data) => (data?.status === "ok" ? data : requestCommentApiJson(buildUrl, true)))
      .catch(() => requestCommentApiJson(buildUrl, true));
  }

  function fetchCommentApiJsonWithIdentity(buildUrl) {
    return requestCommentApiJson(buildUrl, true);
  }

  function retryFirstCommentPageWithIdentity(linkId) {
    return delay(COMMENT_IDENTITY_RETRY_DELAY)
      .then(() => fetchCommentPageData(linkId, 1, { identityOnly: true }));
  }

  function markFirstCommentPageFailed(linkId) {
    const state = commentCache.get(linkId) || { commentGroups: [] };
    state.failed = true;
    state.loadingMore = false;
    state.loadMoreFailed = false;
    state.hasMore = false;
    commentCache.set(linkId, state);
    renderLinkedPreviews(linkId);
  }

  function retryFailedFirstCommentPage(linkId) {
    return retryFirstCommentPageWithIdentity(linkId).then((retryData) => {
      const retryState = commentCache.get(linkId) || { commentGroups: [] };
      if (retryData?.status !== "ok") {
        markFirstCommentPageFailed(linkId);
        return;
      }

      const nextState = cacheCommentPageFromApiData(linkId, 1, retryData) || retryState;
      updateFeedItemPublishTime(linkId, nextState.linkCreateAt);
      renderLinkedPreviews(linkId);
    }).catch(() => markFirstCommentPageFailed(linkId));
  }

  function fetchCommentPage(linkId, page) {
    fetchCommentPageData(linkId, page).then((data) => {
      const state = commentCache.get(linkId) || { commentGroups: [] };
      if (data?.status !== "ok") {
        if (page === 1) {
          retryFailedFirstCommentPage(linkId);
          return;
        }

        state.failed = page === 1;
        state.loadingMore = false;
        state.loadMoreFailed = page > 1;
        state.hasMore = false;
        commentCache.set(linkId, state);
        renderLinkedPreviews(linkId);
        return;
      }

      const nextState = cacheCommentPageFromApiData(linkId, page, data) || state;
      updateFeedItemPublishTime(linkId, nextState.linkCreateAt);
      renderLinkedPreviews(linkId);
    }).catch(() => {
      if (page === 1) {
        retryFailedFirstCommentPage(linkId);
        return;
      }

      const state = commentCache.get(linkId) || { commentGroups: [] };
      state.failed = page === 1;
      state.loadingMore = false;
      state.loadMoreFailed = page > 1;
      state.hasMore = false;
      commentCache.set(linkId, state);
      renderLinkedPreviews(linkId);
    });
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
    document.querySelectorAll(`.${PREVIEW_CLASS}`).forEach((node) => {
      if (node.dataset.linkId !== linkId) {
        return;
      }

      const list = node.querySelector(".better-comment-preview__list");
      const scrollTop = list?.scrollTop || 0;
      renderPreview(node, state);
      const nextList = node.querySelector(".better-comment-preview__list");
      if (nextList) {
        nextList.scrollTop = scrollTop;
      }
    });
    syncCyToggleControls();
  }

  function renderAllPreviews() {
    document.querySelectorAll(`.${PREVIEW_CLASS}`).forEach((node) => {
      const linkId = node.dataset.linkId || "";
      const state = commentCache.get(linkId);
      if (!state) {
        return;
      }

      const list = node.querySelector(".better-comment-preview__list");
      const scrollTop = list?.scrollTop || 0;
      renderPreview(node, state);
      const nextList = node.querySelector(".better-comment-preview__list");
      if (nextList) {
        nextList.scrollTop = scrollTop;
      }
    });
    syncCyToggleControls();
  }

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
    document.querySelectorAll(`.${ROW_CLASS}`).forEach((row) => {
      const item = getRowFeedItem(row);
      if (!item || getLinkIdFromItem(item) !== linkId) {
        return;
      }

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

  function ensureImageViewer() {
    let viewer = document.querySelector(`.${IMAGE_VIEWER_CLASS}`);
    if (viewer) {
      return viewer;
    }

    viewer = document.createElement("div");
    viewer.className = IMAGE_VIEWER_CLASS;
    viewer.hidden = true;
    viewer.innerHTML = `
      <button class="better-image-viewer__close" type="button" aria-label="关闭图片预览">×</button>
      <button class="better-image-viewer__prev" type="button" aria-label="上一张">‹</button>
      <img class="better-image-viewer__image" alt="">
      <button class="better-image-viewer__next" type="button" aria-label="下一张">›</button>
      <button class="better-image-viewer__rotate-left" type="button" aria-label="向左旋转图片" title="向左旋转">↶</button>
      <button class="better-image-viewer__rotate-right" type="button" aria-label="向右旋转图片" title="向右旋转">↷</button>
      <div class="better-image-viewer__counter"></div>
    `;
    viewer.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      if (event.target === viewer || event.target.closest(".better-image-viewer__close")) {
        closeImageViewer();
        return;
      }

      if (event.target.closest(".better-image-viewer__prev")) {
        showImageViewerAt(activeImageViewerIndex - 1);
        return;
      }

      if (event.target.closest(".better-image-viewer__next")) {
        showImageViewerAt(activeImageViewerIndex + 1);
        return;
      }

      if (event.target.closest(".better-image-viewer__rotate-left")) {
        rotateImageViewer(viewer, -90);
        return;
      }

      if (event.target.closest(".better-image-viewer__rotate-right")) {
        rotateImageViewer(viewer, 90);
      }
    });
    viewer.addEventListener("wheel", (event) => {
      if (viewer.hidden || !event.deltaY) {
        return;
      }

      event.preventDefault();
      const scaleDelta = event.deltaY < 0 ? IMAGE_VIEWER_SCALE_STEP : -IMAGE_VIEWER_SCALE_STEP;
      setImageViewerScale(viewer, imageViewerScale + scaleDelta);
    }, { passive: false });
    const image = viewer.querySelector(".better-image-viewer__image");
    image.addEventListener("dragstart", (event) => event.preventDefault());
    image.addEventListener("pointerdown", (event) => startImageViewerDrag(viewer, event));
    image.addEventListener("pointermove", (event) => moveImageViewerDrag(viewer, event));
    image.addEventListener("pointerup", (event) => endImageViewerDrag(viewer, event.pointerId));
    image.addEventListener("pointercancel", (event) => endImageViewerDrag(viewer, event.pointerId));
    image.addEventListener("lostpointercapture", (event) => endImageViewerDrag(viewer, event.pointerId));
    document.body.appendChild(viewer);
    bindImageViewerKeydown();
    return viewer;
  }

  function getImageViewerOffsetBounds(image) {
    const rotation = ((imageViewerRotation % 360) + 360) % 360;
    const isQuarterTurn = rotation === 90 || rotation === 270;
    const width = isQuarterTurn ? image.clientHeight : image.clientWidth;
    const height = isQuarterTurn ? image.clientWidth : image.clientHeight;
    return {
      x: Math.max(0, (width * imageViewerScale - window.innerWidth) / 2),
      y: Math.max(0, (height * imageViewerScale - window.innerHeight) / 2)
    };
  }

  function renderImageViewerTransform(viewer) {
    const image = viewer.querySelector(".better-image-viewer__image");
    if (!image) {
      return;
    }

    const bounds = getImageViewerOffsetBounds(image);
    imageViewerOffsetX = Math.min(bounds.x, Math.max(-bounds.x, imageViewerOffsetX));
    imageViewerOffsetY = Math.min(bounds.y, Math.max(-bounds.y, imageViewerOffsetY));
    viewer.classList.toggle("better-image-viewer--zoomed", imageViewerScale > 1);
    if (imageViewerScale === 1 && imageViewerRotation === 0 && imageViewerOffsetX === 0 && imageViewerOffsetY === 0) {
      image.style.removeProperty("transform");
      return;
    }
    image.style.transform = `translate3d(${imageViewerOffsetX}px, ${imageViewerOffsetY}px, 0) rotate(${imageViewerRotation}deg) scale(${imageViewerScale})`;
  }

  function setImageViewerScale(viewer, scale) {
    const image = viewer.querySelector(".better-image-viewer__image");
    if (!image) {
      return;
    }

    imageViewerScale = Math.min(IMAGE_VIEWER_MAX_SCALE, Math.max(IMAGE_VIEWER_MIN_SCALE, scale));
    if (imageViewerScale <= 1) {
      imageViewerOffsetX = 0;
      imageViewerOffsetY = 0;
    }
    renderImageViewerTransform(viewer);
  }

  function rotateImageViewer(viewer, degrees) {
    const image = viewer.querySelector(".better-image-viewer__image");
    if (!image) {
      return;
    }

    imageViewerRotation += degrees;
    renderImageViewerTransform(viewer);
  }

  function startImageViewerDrag(viewer, event) {
    if (event.button !== 0 || imageViewerScale <= 1) {
      return;
    }

    event.preventDefault();
    imageViewerDragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: imageViewerOffsetX,
      offsetY: imageViewerOffsetY
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    viewer.classList.add("better-image-viewer--dragging");
  }

  function moveImageViewerDrag(viewer, event) {
    if (!imageViewerDragState || imageViewerDragState.pointerId !== event.pointerId) {
      return;
    }

    event.preventDefault();
    imageViewerOffsetX = imageViewerDragState.offsetX + event.clientX - imageViewerDragState.startX;
    imageViewerOffsetY = imageViewerDragState.offsetY + event.clientY - imageViewerDragState.startY;
    renderImageViewerTransform(viewer);
  }

  function endImageViewerDrag(viewer, pointerId) {
    if (!imageViewerDragState || imageViewerDragState.pointerId !== pointerId) {
      return;
    }

    const image = viewer.querySelector(".better-image-viewer__image");
    imageViewerDragState = null;
    viewer.classList.remove("better-image-viewer--dragging");
    if (image?.hasPointerCapture(pointerId)) {
      image.releasePointerCapture(pointerId);
    }
  }

  function resetImageViewerScale(viewer) {
    imageViewerDragState = null;
    imageViewerScale = 1;
    imageViewerRotation = 0;
    imageViewerOffsetX = 0;
    imageViewerOffsetY = 0;
    viewer.classList.remove("better-image-viewer--zoomed", "better-image-viewer--dragging");
    viewer.querySelector(".better-image-viewer__image")?.style.removeProperty("transform");
  }

  function bindImageViewerKeydown() {
    if (imageViewerKeydownBound) {
      return;
    }

    imageViewerKeydownBound = true;
    document.addEventListener("keydown", (event) => {
      const viewer = document.querySelector(`.${IMAGE_VIEWER_CLASS}`);
      if (!viewer || viewer.hidden) {
        return;
      }

      if (event.key === "Escape") {
        closeImageViewer();
      } else if (event.key === "ArrowLeft") {
        showImageViewerAt(activeImageViewerIndex - 1);
      } else if (event.key === "ArrowRight") {
        showImageViewerAt(activeImageViewerIndex + 1);
      }
    });
  }

  function getImageViewerPreload(imageUrl) {
    if (imageViewerPreloadCache.has(imageUrl)) {
      return imageViewerPreloadCache.get(imageUrl);
    }

    const preloadImage = new Image();
    preloadImage.decoding = "async";
    preloadImage.addEventListener("error", () => {
      if (imageViewerPreloadCache.get(imageUrl) === preloadImage) {
        imageViewerPreloadCache.delete(imageUrl);
      }
    }, { once: true });
    imageViewerPreloadCache.set(imageUrl, preloadImage);
    preloadImage.src = imageUrl;
    return preloadImage;
  }

  function preloadNearbyImageViewerImages() {
    const imageCount = activeImageViewerImages.length;
    if (imageCount <= 1) {
      return;
    }

    const preloadIndexes = new Set();
    const preloadAheadCount = Math.min(3, imageCount - 1);
    for (let offset = 1; offset <= preloadAheadCount; offset += 1) {
      preloadIndexes.add((activeImageViewerIndex + offset) % imageCount);
    }
    preloadIndexes.add((activeImageViewerIndex - 1 + imageCount) % imageCount);
    preloadIndexes.forEach((preloadIndex) => {
      getImageViewerPreload(activeImageViewerImages[preloadIndex]);
    });
  }

  function pruneImageViewerPreloadCache() {
    const activeImageUrls = new Set(activeImageViewerImages);
    Array.from(imageViewerPreloadCache.keys()).forEach((imageUrl) => {
      if (!activeImageUrls.has(imageUrl)) {
        imageViewerPreloadCache.delete(imageUrl);
      }
    });
  }

  function showImageViewerAt(index) {
    if (!activeImageViewerImages.length) {
      return;
    }

    const viewer = ensureImageViewer();
    const image = viewer.querySelector(".better-image-viewer__image");
    const counter = viewer.querySelector(".better-image-viewer__counter");
    const prev = viewer.querySelector(".better-image-viewer__prev");
    const next = viewer.querySelector(".better-image-viewer__next");
    const wasHidden = viewer.hidden;
    const previousIndex = activeImageViewerIndex;
    const direction = wasHidden ? "open" : (index < previousIndex ? "prev" : "next");
    activeImageViewerIndex = (index + activeImageViewerImages.length) % activeImageViewerImages.length;
    const imageUrl = activeImageViewerImages[activeImageViewerIndex];
    const loadToken = ++imageViewerLoadToken;
    resetImageViewerScale(viewer);
    pruneImageViewerPreloadCache();
    counter.textContent = activeImageViewerImages.length > 1
      ? `${activeImageViewerIndex + 1} / ${activeImageViewerImages.length}`
      : "";
    prev.hidden = activeImageViewerImages.length <= 1;
    next.hidden = activeImageViewerImages.length <= 1;
    lockPageScroll(IMAGE_VIEWER_CLASS);
    viewer.hidden = false;
    viewer.classList.add("better-image-viewer--loading");

    const revealImage = () => {
      if (loadToken !== imageViewerLoadToken || viewer.hidden) {
        return;
      }

      const transitionClass = `better-image-viewer__image--enter-${direction}`;
      image.classList.remove(
        "better-image-viewer__image--enter-open",
        "better-image-viewer__image--enter-prev",
        "better-image-viewer__image--enter-next"
      );
      image.src = imageUrl;
      viewer.classList.remove("better-image-viewer--loading");
      void image.offsetWidth;
      image.classList.add(transitionClass);
      image.addEventListener("animationend", () => image.classList.remove(transitionClass), { once: true });
      window.setTimeout(() => {
        if (loadToken === imageViewerLoadToken) {
          image.classList.remove(transitionClass);
        }
      }, 320);
      preloadNearbyImageViewerImages();
    };

    if (image.src === imageUrl && image.complete) {
      revealImage();
      return;
    }

    const preloadImage = getImageViewerPreload(imageUrl);
    if (preloadImage.complete) {
      revealImage();
      return;
    }
    preloadImage.addEventListener("load", revealImage, { once: true });
    preloadImage.addEventListener("error", revealImage, { once: true });
  }

  function closeImageViewer() {
    const viewer = document.querySelector(`.${IMAGE_VIEWER_CLASS}`);
    if (!viewer) {
      return;
    }

    imageViewerLoadToken += 1;
    viewer.hidden = true;
    viewer.classList.remove("better-image-viewer--loading");
    const image = viewer.querySelector(".better-image-viewer__image");
    if (image) {
      resetImageViewerScale(viewer);
      image.classList.remove(
        "better-image-viewer__image--enter-open",
        "better-image-viewer__image--enter-prev",
        "better-image-viewer__image--enter-next"
      );
      image.removeAttribute("src");
    }
    unlockPageScroll(IMAGE_VIEWER_CLASS);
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

  function openImageViewerFromUrls(imageUrls, index = 0) {
    activeImageViewerImages = (Array.isArray(imageUrls) ? imageUrls : []).filter(isSafeCommentImageUrl);
    if (!activeImageViewerImages.length) {
      return false;
    }
    showImageViewerAt(Math.max(0, Number(index) || 0));
    return true;
  }

  function openCommentImageViewer(imageLink) {
    const imageGroup = imageLink.closest(".better-comment-preview__images");
    const links = Array.from(imageGroup?.querySelectorAll(".better-comment-preview__image-link") || [imageLink]);
    const index = Math.max(0, links.indexOf(imageLink));
    openImageViewerFromUrls(links.map((link) => link.dataset.previewSrc || link.href), index);
  }

  function openFeedFallbackImageViewer(imageWrap) {
    const imageGroup = imageWrap.closest(".better-feed-fallback-images");
    const visibleWraps = Array.from(imageGroup?.querySelectorAll(".better-feed-fallback-image-wrap") || []);
    if (!imageGroup || !visibleWraps.length) {
      return;
    }

    let imageUrls = [];
    try {
      const signature = JSON.parse(imageGroup.dataset.signature || "[]");
      imageUrls = Array.isArray(signature?.[0]) ? signature[0].filter(isSafeCommentImageUrl) : [];
    } catch {
      imageUrls = [];
    }
    if (!imageUrls.length) {
      imageUrls = visibleWraps
        .map((wrap) => wrap.querySelector(".better-feed-fallback-image")?.src || "")
        .filter(isSafeCommentImageUrl);
    }
    if (!imageUrls.length) {
      return;
    }

    openImageViewerFromUrls(imageUrls, Math.max(0, visibleWraps.indexOf(imageWrap)));
  }

  function openFeedNativeImageViewer(imageWrap, item) {
    const imageGroup = imageWrap?.closest(".bbs-content__imgs-wrapper");
    const visibleWraps = Array.from(imageGroup?.querySelectorAll(":scope > .bbs-content__image") || []);
    if (!imageGroup || !visibleWraps.length) {
      return;
    }

    const linkId = getLinkIdFromItem(item);
    const cachedImageUrls = commentCache.get(linkId)?.linkDetail?.feedImageUrls || [];
    const imageUrls = cachedImageUrls.filter(isSafeCommentImageUrl);
    const viewerImageUrls = imageUrls.length
      ? imageUrls
      : visibleWraps
        .map((wrap) => wrap.querySelector(".hb-cpt__image-elem")?.currentSrc
          || wrap.querySelector(".hb-cpt__image-elem")?.src
          || "")
        .filter(isSafeCommentImageUrl);
    openImageViewerFromUrls(viewerImageUrls, Math.max(0, visibleWraps.indexOf(imageWrap)));
  }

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

  function getEmojiShortcode(emoji) {
    const token = String(emoji?.token || emoji?.code || "").trim().replace(/^\[/, "").replace(/\]$/, "");
    return token ? `[${token}]` : "";
  }

  function getEmojiByShortcode(shortcode) {
    const token = String(shortcode || "").trim().replace(/^\[/, "").replace(/\]$/, "");
    return emojiCache.get(token) || emojiCache.get(normalizeEmojiToken(token)) || null;
  }

  function recordEmojiUsage(shortcode) {
    const token = String(shortcode || "").trim();
    if (!token) {
      return;
    }

    emojiUsageStats = normalizeEmojiUsageStats({
      ...emojiUsageStats,
      [token]: (Number.parseInt(emojiUsageStats[token], 10) || 0) + 1
    });
    persistEmojiUsageStats();
  }

  function getEmojiPickerItems() {
    const seen = new Set();
    return Array.from(emojiCache.values()).filter((emoji) => {
      const shortcode = getEmojiShortcode(emoji);
      const key = emoji?.img || shortcode;
      if (!shortcode || !emoji?.img || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  function getCommonEmojiPickerItems(allEmojis) {
    return [...allEmojis]
      .filter((emoji) => (emojiUsageStats[getEmojiShortcode(emoji)] || 0) > 0)
      .sort((left, right) => {
        const countDiff = (emojiUsageStats[getEmojiShortcode(right)] || 0) - (emojiUsageStats[getEmojiShortcode(left)] || 0);
        return countDiff || getEmojiShortcode(left).localeCompare(getEmojiShortcode(right), "zh-CN");
      })
      .slice(0, 12);
  }

  function renderEmojiOption(emoji) {
    const shortcode = getEmojiShortcode(emoji);
    return `
      <button class="better-comment-preview__emoji-option" type="button" data-emoji-text="${escapeHtml(shortcode)}" title="${escapeHtml(shortcode)}">
        <img class="better-comment-preview__emoji-option-image" src="${escapeHtml(emoji.img)}" alt="${escapeHtml(shortcode)}" loading="lazy">
      </button>
    `;
  }

  function renderReplyEmojiPanel(panel) {
    const emojis = getEmojiPickerItems();
    const commonEmojis = getCommonEmojiPickerItems(emojis);
    panel.dataset.loaded = "1";
    if (!emojis.length) {
      panel.innerHTML = '<div class="better-comment-preview__emoji-panel-state">暂无可用表情</div>';
      return;
    }

    panel.innerHTML = `
      ${commonEmojis.length ? `
        <div class="better-comment-preview__emoji-section">
          <div class="better-comment-preview__emoji-section-title">常用</div>
          <div class="better-comment-preview__emoji-common-row">
            ${commonEmojis.map(renderEmojiOption).join("")}
          </div>
        </div>
      ` : ""}
      <div class="better-comment-preview__emoji-section">
        <div class="better-comment-preview__emoji-section-title">全部</div>
        <div class="better-comment-preview__emoji-grid">
          ${emojis.map(renderEmojiOption).join("")}
        </div>
      </div>
    `;
  }

  function closeReplyEmojiPanel(form) {
    const toggle = form.querySelector(".better-comment-preview__emoji-toggle");
    const panel = form._betterReplyEmojiPanel || form.querySelector(".better-comment-preview__emoji-panel");
    if (!toggle || !panel) {
      return;
    }

    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    const tools = form.querySelector(".better-comment-preview__reply-tools");
    if (tools && panel.parentElement !== tools) {
      tools.appendChild(panel);
    }
    if (activeReplyEmojiForm === form) {
      activeReplyEmojiForm = null;
    }
  }

  function closeOtherReplyEmojiPanels(activeForm = null) {
    document.querySelectorAll(`.${PREVIEW_CLASS} .better-comment-preview__reply-form`).forEach((form) => {
      if (form !== activeForm) {
        closeReplyEmojiPanel(form);
      }
    });
  }

  function getOpenReplyEmojiForm() {
    if (activeReplyEmojiForm?._betterReplyEmojiPanel && !activeReplyEmojiForm._betterReplyEmojiPanel.hidden) {
      return activeReplyEmojiForm;
    }
    return Array.from(document.querySelectorAll(`.${PREVIEW_CLASS} .better-comment-preview__reply-form`))
      .find((form) => form.querySelector(".better-comment-preview__emoji-panel:not([hidden])")) || null;
  }

  function positionReplyEmojiPanel(form) {
    const toggle = form.querySelector(".better-comment-preview__emoji-toggle");
    const panel = form._betterReplyEmojiPanel || form.querySelector(".better-comment-preview__emoji-panel");
    if (!toggle || !panel || panel.hidden) {
      return;
    }

    const buttonRect = toggle.getBoundingClientRect();
    const panelWidth = Math.min(280, Math.max(180, window.innerWidth - 48));
    const left = Math.min(
      Math.max(12, buttonRect.left),
      Math.max(12, window.innerWidth - panelWidth - 12)
    );
    const top = buttonRect.bottom + 8;
    const maxHeight = Math.max(96, Math.min(220, window.innerHeight - top - 12));

    panel.style.setProperty("--better-emoji-panel-left", `${left}px`);
    panel.style.setProperty("--better-emoji-panel-top", `${top}px`);
    panel.style.setProperty("--better-emoji-panel-max-height", `${maxHeight}px`);
  }

  function toggleReplyEmojiPanel(form) {
    const toggle = form.querySelector(".better-comment-preview__emoji-toggle");
    const panel = form._betterReplyEmojiPanel || form.querySelector(".better-comment-preview__emoji-panel");
    if (!toggle || !panel) {
      return;
    }

    form._betterReplyEmojiPanel = panel;
    const shouldOpen = panel.hidden;
    closeOtherReplyEmojiPanels(form);
    if (shouldOpen && panel.parentElement !== document.body) {
      document.body.appendChild(panel);
    }
    panel.hidden = !shouldOpen;
    toggle.setAttribute("aria-expanded", String(shouldOpen));
    activeReplyEmojiForm = shouldOpen ? form : null;
    positionReplyEmojiPanel(form);
    if (!shouldOpen) {
      return;
    }
    if (panel.dataset.loaded === "1") {
      renderReplyEmojiPanel(panel);
      positionReplyEmojiPanel(form);
      return;
    }

    panel.innerHTML = '<div class="better-comment-preview__emoji-panel-state">表情加载中</div>';
    loadEmojis().then(() => {
      renderReplyEmojiPanel(panel);
      positionReplyEmojiPanel(form);
    });
  }

  function saveReplyEditorSelection(form) {
    const editor = form.querySelector(".better-comment-preview__reply-input");
    const selection = window.getSelection();
    if (!editor || !selection?.rangeCount) {
      return;
    }

    const range = selection.getRangeAt(0);
    if (editor.contains(range.commonAncestorContainer)) {
      form._betterReplyRange = range.cloneRange();
    }
  }

  function moveReplyEditorCaretToEnd(editor) {
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function restoreReplyEditorSelection(form) {
    const editor = form.querySelector(".better-comment-preview__reply-input");
    if (!editor) {
      return;
    }

    editor.focus();
    const selection = window.getSelection();
    if (form._betterReplyRange && editor.contains(form._betterReplyRange.commonAncestorContainer)) {
      selection.removeAllRanges();
      selection.addRange(form._betterReplyRange);
      return;
    }

    moveReplyEditorCaretToEnd(editor);
  }

  function serializeReplyEditorNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || "";
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return "";
    }

    const element = node;
    if (element.matches(".better-comment-preview__reply-input-emoji")) {
      return element.dataset.emojiText || element.getAttribute("alt") || "";
    }
    if (element.tagName === "BR") {
      return "\n";
    }

    const text = Array.from(element.childNodes).map(serializeReplyEditorNode).join("");
    return /^(DIV|P)$/i.test(element.tagName) ? `${text}\n` : text;
  }

  function serializeReplyEditor(editor) {
    return Array.from(editor?.childNodes || [])
      .map(serializeReplyEditorNode)
      .join("")
      .replace(/\u00a0/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function insertEmojiIntoReplyForm(form, emojiText) {
    const editor = form.querySelector(".better-comment-preview__reply-input");
    if (!editor || !emojiText) {
      return;
    }

    const emoji = getEmojiByShortcode(emojiText);
    restoreReplyEditorSelection(form);

    const selection = window.getSelection();
    if (!selection?.rangeCount) {
      return;
    }

    const range = selection.getRangeAt(0);
    range.deleteContents();

    const insertedNode = emoji?.img
      ? document.createElement("img")
      : document.createTextNode(emojiText);
    if (insertedNode instanceof HTMLImageElement) {
      insertedNode.className = "better-comment-preview__reply-input-emoji";
      insertedNode.src = emoji.img;
      insertedNode.alt = emojiText;
      insertedNode.title = emojiText;
      insertedNode.dataset.emojiText = emojiText;
      insertedNode.contentEditable = "false";
      insertedNode.draggable = false;
    }

    range.insertNode(insertedNode);
    range.setStartAfter(insertedNode);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
    saveReplyEditorSelection(form);
    recordEmojiUsage(emojiText);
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

    const shouldHide = row.dataset.betterUnfavorited === "1" || shouldHideFeedItem(item);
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
    if (!timestamp) {
      return;
    }

    document.querySelectorAll(`.${ROW_CLASS}`).forEach((row) => {
      const item = getRowFeedItem(row);
      if (item && getLinkIdFromItem(item) === linkId) {
        setFeedItemPublishTime(item, timestamp);
      }
    });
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
      operationButton.insertAdjacentElement("beforebegin", button);
    }
    const linkId = getLinkIdFromItem(item);
    setAiButtonComplete(button, Boolean(linkId && aiSummaryCache.has(linkId)));
  }

  function ensureFeedUnfavouriteButton(item) {
    const header = item.querySelector(".bbs-list-content__header");
    const operationButton = header?.querySelector(".list-cotent__operation-btn, .list-content__operation-btn");
    const existing = header?.querySelector(".better-feed-unfavourite-button") || null;
    if (!header || !operationButton || !isUserFavourPage()) {
      existing?.remove();
      return;
    }

    let button = existing;
    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "better-feed-unfavourite-button";
      button.title = "取消收藏";
      button.setAttribute("aria-label", "取消收藏");
      button.innerHTML = `
        <svg class="better-feed-unfavourite-button__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6.5 4.75A2.25 2.25 0 0 1 8.75 2.5h6.5a2.25 2.25 0 0 1 2.25 2.25v16.1a.75.75 0 0 1-1.18.61L12 18.43l-4.32 3.03a.75.75 0 0 1-1.18-.61V4.75Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"></path>
          <path d="M9.4 8.6l5.2 5.2M14.6 8.6l-5.2 5.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path>
        </svg>
        <span class="better-feed-unfavourite-button__label">取消收藏</span>
      `;
      const aiButton = header.querySelector(".better-ai-summary-button");
      if (aiButton) {
        aiButton.insertAdjacentElement("afterend", button);
      } else {
        operationButton.insertAdjacentElement("beforebegin", button);
      }
    }
  }

  function syncAiSummaryButtons() {
    document.querySelectorAll(FEED_ITEM_SELECTOR).forEach(ensureAiSummaryButton);
    ensureLinkPageAiSummaryButton();
  }

  // END src\content\feed.js
  // BEGIN src\content\ai-summary.js
// AI 总结弹窗、Markdown 渲染和总结请求编排。
// 本文件由原入口文件等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function positionAiSummaryDialog(dialog) {
    if (!dialog) {
      return;
    }
    const savedLeft = uiState.aiSummaryWindowLeft;
    const savedTop = uiState.aiSummaryWindowTop;
    if (!Number.isFinite(savedLeft) || !Number.isFinite(savedTop)) {
      dialog.style.left = "50%";
      dialog.style.top = "50%";
      dialog.style.right = "auto";
      dialog.style.transform = "translate(-50%, -50%)";
      return;
    }
    dialog.style.transform = "none";
    dialog.style.right = "auto";
    const maxLeft = Math.max(0, window.innerWidth - dialog.offsetWidth);
    const maxTop = Math.max(0, window.innerHeight - dialog.offsetHeight);
    dialog.style.left = `${Math.min(maxLeft, Math.max(0, savedLeft))}px`;
    dialog.style.top = `${Math.min(maxTop, Math.max(0, savedTop))}px`;
  }

  function persistAiSummaryDialogPosition(dialog) {
    if (!dialog) {
      return;
    }
    const rect = dialog.getBoundingClientRect();
    uiState = normalizeUiState({
      ...uiState,
      aiSummaryWindowLeft: Math.round(rect.left),
      aiSummaryWindowTop: Math.round(rect.top)
    });
    persistUiState();
  }

  function ensureAiSummaryModal() {
    let modal = document.querySelector(`.${AI_SUMMARY_MODAL_CLASS}`);
    if (modal) {
      return modal;
    }

    modal = document.createElement("div");
    modal.className = AI_SUMMARY_MODAL_CLASS;
    modal.hidden = true;
    modal.innerHTML = `
      <div class="better-ai-summary__dialog" role="dialog" aria-modal="false" aria-labelledby="better-ai-summary-title">
        <div class="better-ai-summary__header">
          <div class="better-ai-summary__title" id="better-ai-summary-title">AI 总结</div>
          <div class="better-ai-summary__meta"></div>
          <div class="better-ai-summary__actions">
            <label class="better-ai-summary__auto-popup" title="总结完成后自动打开总结窗口">
              <input type="checkbox"${aiSettings.autoPopup ? " checked" : ""}>
              <span>自动弹出</span>
            </label>
            <button class="better-ai-summary__regenerate" type="button">重新总结</button>
            <button class="better-ai-summary__close" type="button" aria-label="关闭">×</button>
          </div>
        </div>
        <div class="better-ai-summary__body is-muted">
          <div class="better-ai-summary__summary-content">准备中...</div>
          <div class="better-ai-summary__chat-messages" aria-live="polite"></div>
        </div>
        <div class="better-ai-summary__chat">
          <form class="better-ai-summary__chat-form">
            <textarea class="better-ai-summary__chat-input" rows="1" placeholder="继续问 AI 一个问题"></textarea>
            <button class="better-ai-summary__chat-send" type="submit">发送</button>
          </form>
        </div>
      </div>
    `;
    modal.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      if (event.target === modal || event.target.closest(".better-ai-summary__close")) {
        closeAiSummaryModal();
        return;
      }

      if (event.target.closest(".better-ai-summary__regenerate")) {
        const linkId = modal.dataset.linkId || "";
        closeAiSummaryModal();
        if (linkId) {
          aiSummaryCache.delete(linkId);
          const item = findFeedItemByLinkId(linkId);
          const button = item?.querySelector(".better-ai-summary-button");
          if (item) {
            summarizeFeedItem(item, linkId, button, { force: true });
          } else if (isLinkPage() && getCurrentLinkId() === linkId) {
            summarizeLinkPage(getLinkPageAiSummaryButton(), { force: true });
          }
        }
      }
    });
    modal.addEventListener("submit", (event) => {
      const form = event.target instanceof Element ? event.target.closest(".better-ai-summary__chat-form") : null;
      if (!form || !modal.contains(form)) {
        return;
      }

      event.preventDefault();
      submitAiSummaryChatQuestion(modal);
    });
    modal.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || event.shiftKey || event.isComposing) {
        return;
      }

      const input = event.target instanceof Element ? event.target.closest(".better-ai-summary__chat-input") : null;
      if (!input || !modal.contains(input)) {
        return;
      }

      event.preventDefault();
      submitAiSummaryChatQuestion(modal);
    });
    modal.addEventListener("change", (event) => {
      const input = event.target instanceof Element ? event.target.closest(".better-ai-summary__auto-popup input") : null;
      if (!input) {
        return;
      }
      aiSettings = normalizeAiSettings({
        ...aiSettings,
        autoPopup: input.checked
      });
      window.dispatchEvent(new CustomEvent(AI_SETTINGS_SAVE_EVENT, {
        detail: JSON.stringify(aiSettings)
      }));
    });
    const dialog = modal.querySelector(".better-ai-summary__dialog");
    const header = modal.querySelector(".better-ai-summary__header");
    header?.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target.closest(".better-ai-summary__actions")) {
        return;
      }
      const rect = dialog.getBoundingClientRect();
      const offsetX = event.clientX - rect.left;
      const offsetY = event.clientY - rect.top;
      dialog.style.left = `${rect.left}px`;
      dialog.style.top = `${rect.top}px`;
      dialog.style.right = "auto";
      dialog.style.transform = "none";
      header.setPointerCapture?.(event.pointerId);

      const moveDialog = (moveEvent) => {
        const maxLeft = Math.max(0, window.innerWidth - dialog.offsetWidth);
        const maxTop = Math.max(0, window.innerHeight - dialog.offsetHeight);
        const left = Math.min(maxLeft, Math.max(0, moveEvent.clientX - offsetX));
        const top = Math.min(maxTop, Math.max(0, moveEvent.clientY - offsetY));
        dialog.style.left = `${left}px`;
        dialog.style.top = `${top}px`;
      };
      const stopDragging = () => {
        persistAiSummaryDialogPosition(dialog);
        header.removeEventListener("pointermove", moveDialog);
        header.removeEventListener("pointerup", stopDragging);
        header.removeEventListener("pointercancel", stopDragging);
      };
      header.addEventListener("pointermove", moveDialog);
      header.addEventListener("pointerup", stopDragging);
      header.addEventListener("pointercancel", stopDragging);
      event.preventDefault();
    });
    window.addEventListener("resize", () => {
      if (!modal.hidden) {
        positionAiSummaryDialog(dialog);
      }
    });
    document.body.appendChild(modal);
    return modal;
  }

  function lockAiSummaryPageScroll() {
    lockPageScroll(AI_SUMMARY_MODAL_CLASS);
  }

  function unlockAiSummaryPageScroll() {
    unlockPageScroll(AI_SUMMARY_MODAL_CLASS);
  }

  function closeAiSummaryModal() {
    const modal = document.querySelector(`.${AI_SUMMARY_MODAL_CLASS}`);
    if (modal) {
      modal.hidden = true;
    }
    unlockAiSummaryPageScroll();
  }

  function formatAiElapsedSeconds(elapsedMs) {
    const seconds = Number(elapsedMs) / 1000;
    return Number.isFinite(seconds) && seconds >= 0 ? seconds.toFixed(1) : "";
  }

  function normalizeAiSummaryCacheEntry(entry) {
    if (entry && typeof entry === "object") {
      return {
        content: cleanAiSummaryContent(entry.content, aiSettings.allowEmoji),
        elapsedMs: Number.isFinite(entry.elapsedMs) ? entry.elapsedMs : null,
        payload: String(entry.payload || ""),
        chatMessages: Array.isArray(entry.chatMessages)
          ? entry.chatMessages.map((message) => ({
            role: message?.role === "user" ? "user" : "assistant",
            content: message?.role === "user" ? String(message?.content || "") : cleanAiSummaryContent(message?.content, aiSettings.allowEmoji),
            muted: message?.muted === true,
            pending: message?.pending === true,
            elapsedMs: Number.isFinite(message?.elapsedMs) ? message.elapsedMs : null
          })).filter((message) => message.content)
          : []
      };
    }

    return {
      content: cleanAiSummaryContent(entry, aiSettings.allowEmoji),
      elapsedMs: null,
      payload: "",
      chatMessages: []
    };
  }

  function renderAiSummaryChatMessage(message) {
    const role = message?.role === "user" ? "user" : "assistant";
    const mutedClass = message?.muted ? " better-ai-summary__chat-message--muted" : "";
    const content = role === "assistant" ? renderMarkdown(message?.content || "") : escapeHtml(message?.content || "");
    const elapsedSeconds = role === "assistant" && !message?.pending ? formatAiElapsedSeconds(message?.elapsedMs) : "";
    const meta = elapsedSeconds ? `<div class="better-ai-summary__chat-message-meta">思考耗时 ${elapsedSeconds} 秒</div>` : "";
    return `<div class="better-ai-summary__chat-message better-ai-summary__chat-message--${role}${mutedClass}">${content}${meta}</div>`;
  }

  function renderAiSummaryChatMessages(messagesElement, messages) {
    if (!messagesElement) {
      return;
    }

    messagesElement.innerHTML = (messages || []).map(renderAiSummaryChatMessage).join("");
    const body = messagesElement.closest(".better-ai-summary__body");
    if (body && messages?.length) {
      body.scrollTop = body.scrollHeight;
    }
  }

  function setAiSummaryChatControls(modal, enabled) {
    const input = modal.querySelector(".better-ai-summary__chat-input");
    const sendButton = modal.querySelector(".better-ai-summary__chat-send");
    if (input) {
      input.disabled = !enabled;
      input.placeholder = enabled ? "继续问 AI 一个问题" : "生成总结后可继续追问";
    }
    if (sendButton) {
      sendButton.disabled = !enabled;
    }
  }

  function syncAiSummaryChatPanel(modal, linkId) {
    const messagesElement = modal.querySelector(".better-ai-summary__chat-messages");
    const cacheEntry = normalizeAiSummaryCacheEntry(aiSummaryCache.get(linkId));
    renderAiSummaryChatMessages(messagesElement, cacheEntry.chatMessages);
    setAiSummaryChatControls(modal, Boolean(linkId && cacheEntry.content && cacheEntry.payload && isAiConfigured() && !aiSummaryChatSending.has(linkId)));
  }

  function getAiSummaryChatContextMessage(entry) {
    return [
      "下面是同一篇社区帖子的上下文。请优先基于这些内容回答；如果用户的问题需要帖子外的信息，可以结合你的通用知识补充；如果当前 AI 服务支持联网搜索或检索工具，也允许进行网络搜索。请明确区分哪些是帖子内容、哪些是额外补充、推断或搜索信息；引用网络搜索结果时必须标注出处链接。",
      "",
      "帖子上下文：",
      entry.payload,
      "",
      "已有总结：",
      entry.content
    ].join("\n");
  }

  function buildAiSummaryChatMessages(entry, question) {
    return [
      {
        role: "system",
        content: buildAiSummarySystemPrompt("你现在要继续回答用户围绕同一篇帖子提出的问题。回答要简洁、直接，并延续已有上下文；需要时可以结合帖子外的通用知识进行补充；如果当前 AI 服务支持联网搜索或检索工具，也允许进行网络搜索。不要把补充或搜索得到的内容伪装成原帖信息；引用网络搜索结果时必须标注出处链接。")
      },
      {
        role: "user",
        content: getAiSummaryChatContextMessage(entry)
      },
      ...entry.chatMessages
        .filter((message) => !message.pending && !message.muted)
        .map((message) => ({
          role: message.role,
          content: message.content
        })),
      {
        role: "user",
        content: question
      }
    ];
  }

  function updateAiSummaryChatCache(linkId, updater) {
    const entry = normalizeAiSummaryCacheEntry(aiSummaryCache.get(linkId));
    const nextEntry = updater(entry) || entry;
    aiSummaryCache.set(linkId, nextEntry);
    return nextEntry;
  }

  function submitAiSummaryChatQuestion(modal) {
    const linkId = modal.dataset.linkId || "";
    const input = modal.querySelector(".better-ai-summary__chat-input");
    const question = input?.value?.trim() || "";
    if (!linkId || !question || aiSummaryChatSending.has(linkId)) {
      return;
    }

    const entry = normalizeAiSummaryCacheEntry(aiSummaryCache.get(linkId));
    if (!entry.content || !entry.payload || !isAiConfigured()) {
      syncAiSummaryChatPanel(modal, linkId);
      return;
    }

    if (input) {
      input.value = "";
    }

    const requestMessages = buildAiSummaryChatMessages(entry, question);
    aiSummaryChatSending.add(linkId);
    const chatStartTime = performance.now();
    const messagesElement = modal.querySelector(".better-ai-summary__chat-messages");
    const nextEntry = updateAiSummaryChatCache(linkId, (cacheEntry) => ({
      ...cacheEntry,
      chatMessages: [
        ...cacheEntry.chatMessages,
        { role: "user", content: question },
        { role: "assistant", content: "正在思考...", muted: true, pending: true }
      ]
    }));
    renderAiSummaryChatMessages(messagesElement, nextEntry.chatMessages);
    setAiSummaryChatControls(modal, false);

    requestAiChat(requestMessages).then((answer) => {
      const elapsedMs = performance.now() - chatStartTime;
      updateAiSummaryChatCache(linkId, (cacheEntry) => ({
        ...cacheEntry,
        chatMessages: [
          ...cacheEntry.chatMessages.filter((message) => !message.pending),
          { role: "assistant", content: cleanAiSummaryContent(answer, aiSettings.allowEmoji) || "模型没有返回内容", elapsedMs }
        ]
      }));
    }).catch((error) => {
      const elapsedMs = performance.now() - chatStartTime;
      updateAiSummaryChatCache(linkId, (cacheEntry) => ({
        ...cacheEntry,
        chatMessages: [
          ...cacheEntry.chatMessages.filter((message) => !message.pending),
          { role: "assistant", content: error?.message || "AI 请求失败", muted: true, elapsedMs }
        ]
      }));
    }).finally(() => {
      aiSummaryChatSending.delete(linkId);
      syncAiSummaryChatPanel(modal, linkId);
      input?.focus();
    });
  }

  function setAiSummaryModal(title, content, muted = false, linkId = "", elapsedMs = null) {
    const modal = ensureAiSummaryModal();
    const titleElement = modal.querySelector(".better-ai-summary__title");
    const metaElement = modal.querySelector(".better-ai-summary__meta");
    const body = modal.querySelector(".better-ai-summary__body");
    const contentElement = modal.querySelector(".better-ai-summary__summary-content");
    modal.dataset.linkId = linkId || "";
    if (titleElement) {
      titleElement.textContent = title || "AI 总结";
    }
    if (metaElement) {
      const elapsedSeconds = formatAiElapsedSeconds(elapsedMs);
      metaElement.textContent = elapsedSeconds ? `总结耗时 ${elapsedSeconds} 秒` : "";
    }
    if (contentElement) {
      contentElement.innerHTML = muted ? escapeHtml(content || "") : renderMarkdown(content || "");
    }
    if (body) {
      body.classList.toggle("is-muted", muted);
    }
    const autoPopupInput = modal.querySelector(".better-ai-summary__auto-popup input");
    if (autoPopupInput) {
      autoPopupInput.checked = aiSettings.autoPopup;
    }
    modal.hidden = false;
    positionAiSummaryDialog(modal.querySelector(".better-ai-summary__dialog"));
    syncAiSummaryChatPanel(modal, linkId);
  }

  function findFeedItemByLinkId(linkId) {
    return Array.from(document.querySelectorAll(FEED_ITEM_SELECTOR))
      .find((item) => getLinkIdFromItem(item) === String(linkId)) || null;
  }

  function renderInlineMarkdown(text) {
    let html = escapeHtml(text);
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
    html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    return renderEmojiTokensInHtml(html);
  }

  function renderMarkdownBlock(lines) {
    if (!lines.length) {
      return "";
    }

    const firstLine = lines[0] || "";
    const heading = firstLine.match(/^(#{1,3})\s*(.+)$/);
    if (heading && lines.length === 1) {
      const level = heading[1].length;
      return `<h${level}>${renderInlineMarkdown(heading[2])}</h${level}>`;
    }

    if (lines.every((line) => /^\s*[-*]\s+/.test(line))) {
      return `<ul>${lines.map((line) => `<li>${renderInlineMarkdown(line.replace(/^\s*[-*]\s+/, ""))}</li>`).join("")}</ul>`;
    }

    if (lines.every((line) => /^\s*\d+\.\s+/.test(line))) {
      return `<ol>${lines.map((line) => `<li>${renderInlineMarkdown(line.replace(/^\s*\d+\.\s+/, ""))}</li>`).join("")}</ol>`;
    }

    if (lines.every((line) => /^\s*>\s?/.test(line))) {
      return `<blockquote>${lines.map((line) => `<p>${renderInlineMarkdown(line.replace(/^\s*>\s?/, ""))}</p>`).join("")}</blockquote>`;
    }

    return `<p>${lines.map(renderInlineMarkdown).join("<br>")}</p>`;
  }

  function unwrapMarkdownCodeFence(markdown) {
    const text = String(markdown || "").replace(/\r\n?/g, "\n").trim();
    const match = text.match(/^```(?:md|markdown)\s*\n([\s\S]*?)\n```$/i);
    return match ? match[1].trim() : text;
  }

  function renderMarkdown(markdown) {
    const lines = unwrapMarkdownCodeFence(markdown).split("\n");
    const blocks = [];
    let blockLines = [];
    let blockType = "";
    let codeLines = [];
    let inCodeBlock = false;

    const getLineType = (line) => {
      if (/^(#{1,3})\s*.+$/.test(line)) {
        return "heading";
      }

      if (/^\s*[-*]\s+/.test(line)) {
        return "unordered-list";
      }

      if (/^\s*\d+\.\s+/.test(line)) {
        return "ordered-list";
      }

      if (/^\s*>\s?/.test(line)) {
        return "blockquote";
      }

      return "paragraph";
    };

    const flushBlock = () => {
      if (blockLines.length) {
        blocks.push(renderMarkdownBlock(blockLines));
        blockLines = [];
        blockType = "";
      }
    };

    lines.forEach((line) => {
      if (/^```/.test(line.trim())) {
        if (inCodeBlock) {
          blocks.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
          codeLines = [];
          inCodeBlock = false;
        } else {
          flushBlock();
          inCodeBlock = true;
        }
        return;
      }

      if (inCodeBlock) {
        codeLines.push(line);
        return;
      }

      if (!line.trim()) {
        flushBlock();
        return;
      }

      const lineType = getLineType(line);
      if (lineType === "heading") {
        flushBlock();
        blocks.push(renderMarkdownBlock([line]));
        return;
      }

      if (blockType && blockType !== lineType) {
        flushBlock();
      }

      blockType = lineType;
      blockLines.push(line);
    });

    if (inCodeBlock) {
      blocks.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
    }
    flushBlock();
    return blocks.join("");
  }

  function extractPlainCommentText(text) {
    const template = document.createElement("template");
    template.innerHTML = String(text || "");
    return normalizeCommentText(template.content.textContent || text);
  }

  function getCommentAuthor(comment) {
    return comment?.user?.username || comment?.user?.nickname || "匿名用户";
  }

  function getSummaryCommentEntries(groups) {
    let order = 0;
    return (groups || []).flatMap((group) => {
      const comments = [group.root, ...(group.replies || [])].filter(Boolean);
      return comments.map((comment) => {
        order += 1;
        return {
          line: `${getCommentAuthor(comment)}：${extractPlainCommentText(comment.text)}`.trim(),
          up: getCommentUpCount(comment),
          order
        };
      });
    }).filter((entry) => entry.line);
  }

  function selectSummaryCommentLines(entries) {
    const normalizedEntries = Array.isArray(entries) ? entries : [];
    const selectedEntries = normalizedEntries.length > SUMMARY_COMMENT_LIMIT
      ? normalizedEntries
        .slice()
        .sort((a, b) => (b.up - a.up) || (a.order - b.order))
        .slice(0, SUMMARY_COMMENT_LIMIT)
      : normalizedEntries;
    return selectedEntries
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((entry) => entry.line);
  }

  function getSummaryCommentLines(groups) {
    return selectSummaryCommentLines(getSummaryCommentEntries(groups));
  }

  function getCachedSummaryCommentLines(linkId) {
    const state = commentCache.get(linkId);
    return getSummaryCommentLines(state?.commentGroups);
  }

  function getCachedLinkDetail(linkId) {
    return commentCache.get(linkId)?.linkDetail || null;
  }

  function ensureLinkDetail(linkId) {
    const cachedDetail = getCachedLinkDetail(linkId);
    if (cachedDetail?.content) {
      return Promise.resolve(cachedDetail);
    }

    return fetchCommentPageData(linkId, 1)
      .then((data) => {
        cacheCommentPageFromApiData(linkId, 1, data, { onlyIfEmpty: true });
        return getCachedLinkDetail(linkId);
      })
      .catch(() => getCachedLinkDetail(linkId));
  }

  function ensureSummaryContext(linkId) {
    return ensureLinkDetail(linkId).then((linkDetail) => {
      const cachedCommentLines = getCachedSummaryCommentLines(linkId);
      if (cachedCommentLines.length) {
        return { commentLines: cachedCommentLines, linkDetail };
      }

      return ensureSummaryComments(linkId).then((commentLines) => ({ commentLines, linkDetail: getCachedLinkDetail(linkId) || linkDetail }));
    });
  }

  function getFeedItemSummaryPayload(item, linkId, commentLines, linkDetail = null) {
    const title = linkDetail?.title || item.querySelector(".bbs-content__title")?.textContent?.trim() || "";
    const author = linkDetail?.author || getFeedItemAuthorText(item);
    const content = linkDetail?.content || item.querySelector(".bbs-content__content")?.textContent?.trim() || "";
    const topic = linkDetail?.topic || getFeedItemTopicText(item);
    const imageUrls = uniqueStrings([...(linkDetail?.imageUrls || []), ...getFeedItemImageUrls(item)]);
    return [
      `帖子 ID：${linkId}`,
      title ? `标题：${title}` : "",
      author ? `作者：${author}` : "",
      content ? `正文：${content}` : "",
      imageUrls.length ? `正文图片链接：\n${imageUrls.join("\n")}` : "",
      topic ? `话题：${topic}` : "",
      commentLines.length ? `评论区（${SUMMARY_COMMENT_LIMIT} 条以内，超过时优先点赞多的评论）：\n${commentLines.join("\n")}` : "评论区：暂无已加载评论"
    ].filter(Boolean).join("\n\n");
  }

  function getLinkPageTitle() {
    return document.querySelector(".hb-bbs-link .section-title__content")?.textContent?.trim() || "";
  }

  function getLinkPageAuthorText() {
    return document.querySelector(".hb-bbs-link .link-user__username")?.textContent?.trim() || "";
  }

  function getLinkPageContentText() {
    return Array.from(document.querySelectorAll(".hb-bbs-link .post__content .com-text"))
      .map((node) => node.textContent?.trim())
      .filter(Boolean)
      .join("\n");
  }

  function getLinkPageTopicText() {
    return Array.from(document.querySelectorAll(".hb-bbs-link .link-section-tags .content-tag-text"))
      .map((tag) => tag.textContent?.trim())
      .filter(Boolean)
      .join("\n");
  }

  function getLinkPageImageUrls() {
    return Array.from(document.querySelectorAll(".hb-bbs-link .post__content img.hb-cpt__image-elem"))
      .map((image) => image.src || image.getAttribute("src") || "")
      .filter(Boolean);
  }

  function getLinkPageSummaryPayload(linkId, commentLines, linkDetail = null) {
    const title = linkDetail?.title || getLinkPageTitle();
    const author = linkDetail?.author || getLinkPageAuthorText();
    const content = linkDetail?.content || getLinkPageContentText();
    const topic = linkDetail?.topic || getLinkPageTopicText();
    const imageUrls = uniqueStrings([...(linkDetail?.imageUrls || []), ...getLinkPageImageUrls()]);
    return [
      `帖子 ID：${linkId}`,
      title ? `标题：${title}` : "",
      author ? `作者：${author}` : "",
      content ? `正文：${content}` : "",
      imageUrls.length ? `正文图片链接：\n${imageUrls.join("\n")}` : "",
      topic ? `话题：${topic}` : "",
      commentLines.length ? `评论区（${SUMMARY_COMMENT_LIMIT} 条以内，超过时优先点赞多的评论）：\n${commentLines.join("\n")}` : "评论区：暂无已加载评论"
    ].filter(Boolean).join("\n\n");
  }

  function requestAiChat(messages, temperature = 0.2) {
    return new Promise((resolve, reject) => {
      const id = `better-ai-${Date.now()}-${Math.random().toString(16).slice(2)}`;
      const timeout = window.setTimeout(() => {
        aiPendingRequests.delete(id);
        setAiConnectionStatus("ai", "error");
        reject(new Error("AI 请求超时"));
      }, 60000);

      aiPendingRequests.set(id, { resolve, reject, timeout });
      window.dispatchEvent(new CustomEvent(AI_CHAT_REQUEST_EVENT, {
        detail: JSON.stringify({
          id,
          messages,
          temperature
        })
      }));
    });
  }

  function getAiSummaryEmojiCodes(limit = 120) {
    const codes = [...new Set(Array.from(emojiCache.values())
      .map((emoji) => normalizeEmojiToken(emoji?.code))
      .filter((code) => code && !/^\d+$/.test(code) && !/^https?:\/\//i.test(code))
      .map((code) => `[${code}]`)
      .filter((code) => /^\[[^\]\r\n]{1,40}\]$/.test(code)))];
    return codes.slice(0, limit);
  }

  function buildAiSummarySystemPrompt(extraInstruction = "") {
    const emojiCodes = getAiSummaryEmojiCodes();
    return [
      aiSettings.summaryPrompt,
      "",
      aiSettings.allowEmoji
        ? (emojiCodes.length
          ? `可以自然使用 Unicode emoji 表情，也可以使用 0-3 个列表内小黑盒表情短码：${emojiCodes.join(" ")}。不要编造列表外的方括号短码，不要输出纯数字方括号编号，例如 [34]、[64]。`
          : "可以自然使用 Unicode emoji 表情；没有可用小黑盒表情短码时，不要输出方括号表情短码。")
        : "不要使用 Unicode emoji 表情，不要输出任何小黑盒表情短码或方括号表情。",
      extraInstruction
    ].filter((part) => String(part || "").trim()).join("\n\n");
  }

  function handleAiChatResponse(event) {
    let detail = {};
    try {
      detail = typeof event.detail === "string" ? JSON.parse(event.detail) : (event.detail || {});
    } catch {
      detail = {};
    }
    const pending = aiPendingRequests.get(detail.id);
    if (!pending) {
      return;
    }

    window.clearTimeout(pending.timeout);
    aiPendingRequests.delete(detail.id);
    if (detail.ok) {
      setAiConnectionStatus("ai", "ok");
      pending.resolve(detail.content || "");
    } else {
      setAiConnectionStatus("ai", "error");
      pending.reject(new Error(detail.error || "AI 请求失败"));
    }
  }

  function hasLoadedAllSummaryComments(state) {
    return Boolean(state) && state.hasMore === false;
  }

  function mergeSummaryCommentPageState(linkId, page, data) {
    const state = cacheCommentPageFromApiData(linkId, page, data) || commentCache.get(linkId) || { commentGroups: [] };
    renderLinkedPreviews(linkId);
    return state;
  }

  function fetchSummaryCommentPages(linkId, page = 1) {
    return fetchCommentPageData(linkId, page).then((data) => {
      if (data?.status !== "ok") {
        return commentCache.get(linkId);
      }

      const state = mergeSummaryCommentPageState(linkId, page, data);
      if (!state.hasMore) {
        return state;
      }

      return fetchSummaryCommentPages(linkId, page + 1);
    }).catch(() => commentCache.get(linkId));
  }

  function ensureSummaryComments(linkId) {
    const cachedState = commentCache.get(linkId);
    if (hasLoadedAllSummaryComments(cachedState)) {
      return Promise.resolve(getSummaryCommentLines(cachedState.commentGroups));
    }

    return fetchSummaryCommentPages(linkId, 1).then((state) => {
      return getSummaryCommentLines(state?.commentGroups);
    });
  }

  function setAiButtonLoading(button, isLoading) {
    if (!button) {
      return;
    }

    if (isLoading) {
      button.classList.remove("is-complete");
    }
    button.classList.toggle("is-loading", isLoading);
    button.disabled = isLoading;
    button.setAttribute("aria-busy", String(isLoading));
  }

  function setAiButtonComplete(button, isComplete) {
    if (!button) {
      return;
    }
    button.classList.toggle("is-complete", isComplete);
    // 文章顶部工具条按钮带图标 + 文字两个子节点，直接改 textContent 会把图标一起清掉。
    const label = button.querySelector("[data-ai-button-label]");
    if (label) {
      label.textContent = isComplete
        ? (button.dataset.aiDoneLabel || "查看总结")
        : (button.dataset.aiIdleLabel || "AI 总结");
    } else {
      button.textContent = isComplete ? "" : "AI";
    }
    button.title = isComplete ? "查看 AI 总结" : "AI 总结";
    button.setAttribute("aria-label", button.title);
  }

  function summarizeFeedItem(item, linkId, button, options = {}) {
    if (button?.classList.contains("is-loading")) {
      return;
    }

    const title = item.querySelector(".bbs-content__title")?.textContent?.trim() || "AI 总结";
    if (!options.force && aiSummaryCache.has(linkId)) {
      const cachedSummary = normalizeAiSummaryCacheEntry(aiSummaryCache.get(linkId));
      setAiButtonComplete(button, true);
      setAiSummaryModal(title, cachedSummary.content, false, linkId, cachedSummary.elapsedMs);
      return;
    }

    if (!isAiConfigured()) {
      openSettingsPanelTab(SETTINGS_TABS.AI);
      return;
    }

    setAiButtonLoading(button, true);
    const summaryStartTime = performance.now();
    Promise.all([ensureSummaryContext(linkId), aiSettings.allowEmoji ? loadEmojis() : Promise.resolve(emojiCache)]).then(([{ commentLines, linkDetail }]) => {
      const payload = getFeedItemSummaryPayload(item, linkId, commentLines, linkDetail);
      return requestAiChat([
        {
          role: "system",
          content: buildAiSummarySystemPrompt()
        },
        {
          role: "user",
          content: payload
        }
      ]).then((summary) => ({ summary, payload }));
    }).then(({ summary, payload }) => {
      const elapsedMs = performance.now() - summaryStartTime;
      const content = cleanAiSummaryContent(summary, aiSettings.allowEmoji) || "没有生成总结。";
      aiSummaryCache.set(linkId, { content, elapsedMs, payload, chatMessages: [] });
      setAiButtonComplete(button, true);
      if (aiSettings.autoPopup) {
        setAiSummaryModal(title, content, false, linkId, elapsedMs);
      }
    }).catch((error) => {
      setAiButtonComplete(button, false);
      setAiSummaryModal(title, error?.message || "AI 总结失败", true, linkId, performance.now() - summaryStartTime);
    }).finally(() => {
      setAiButtonLoading(button, false);
    });
  }

  function summarizeLinkPage(button, options = {}) {
    const linkId = getCurrentLinkId();
    if (!linkId || button?.classList.contains("is-loading")) {
      return;
    }

    const title = getLinkPageTitle() || "AI 总结";
    if (!options.force && aiSummaryCache.has(linkId)) {
      const cachedSummary = normalizeAiSummaryCacheEntry(aiSummaryCache.get(linkId));
      setAiButtonComplete(button, true);
      setAiSummaryModal(title, cachedSummary.content, false, linkId, cachedSummary.elapsedMs);
      return;
    }

    if (!isAiConfigured()) {
      openSettingsPanelTab(SETTINGS_TABS.AI);
      return;
    }

    setAiButtonLoading(button, true);
    const summaryStartTime = performance.now();
    Promise.all([ensureSummaryContext(linkId), aiSettings.allowEmoji ? loadEmojis() : Promise.resolve(emojiCache)]).then(([{ commentLines, linkDetail }]) => {
      const payload = getLinkPageSummaryPayload(linkId, commentLines, linkDetail);
      return requestAiChat([
        {
          role: "system",
          content: buildAiSummarySystemPrompt()
        },
        {
          role: "user",
          content: payload
        }
      ]).then((summary) => ({ summary, payload }));
    }).then(({ summary, payload }) => {
      const elapsedMs = performance.now() - summaryStartTime;
      const content = cleanAiSummaryContent(summary, aiSettings.allowEmoji) || "没有生成总结。";
      aiSummaryCache.set(linkId, { content, elapsedMs, payload, chatMessages: [] });
      setAiButtonComplete(button, true);
      if (aiSettings.autoPopup) {
        setAiSummaryModal(title, content, false, linkId, elapsedMs);
      }
    }).catch((error) => {
      setAiButtonComplete(button, false);
      setAiSummaryModal(title, error?.message || "AI 总结失败", true, linkId, performance.now() - summaryStartTime);
    }).finally(() => {
      setAiButtonLoading(button, false);
    });
  }

  // END src\content\ai-summary.js
  // BEGIN src\content\feed-actions.js
// 信息流点击捕获、行高同步、左侧菜单与快捷屏蔽。
// 本文件由原入口文件等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  async function unfavouriteFeedItem(item, linkId, button) {
    const id = String(linkId || "").trim();
    if (!id || favoriteRemovingIds.has(id)) {
      return;
    }

    favoriteRemovingIds.add(id);
    const label = button.querySelector(".better-feed-unfavourite-button__label");
    const originalLabel = label?.textContent || "取消收藏";
    button.disabled = true;
    button.classList.add("is-loading");
    button.setAttribute("aria-busy", "true");
    if (label) {
      label.textContent = "取消中";
    }

    try {
      await requestFavouriteToggle(id, false);
      removeFavoriteItemLocally(id);
      const row = item.closest(`.${ROW_CLASS}`);
      if (row) {
        row.dataset.betterUnfavorited = "1";
        row.classList.add("better-feed-row--unfavorited");
        row.hidden = true;
        row.style.display = "none";
      } else {
        item.style.display = "none";
      }
      showHeaderToast("已取消收藏");
    } catch (error) {
      if (button.isConnected) {
        button.disabled = false;
        button.classList.remove("is-loading");
        button.removeAttribute("aria-busy");
        if (label) {
          label.textContent = originalLabel;
        }
      }
      const reason = error?.message ? `：${error.message}` : "";
      showHeaderToast(`取消收藏失败${reason}`);
    } finally {
      favoriteRemovingIds.delete(id);
    }
  }

  function bindFeedItemActions(item, linkId) {
    if (item.dataset.betterActionsBound === "1") {
      return;
    }

    item.dataset.betterActionsBound = "1";
    item.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const fallbackImageWrap = event.target.closest(".better-feed-fallback-image-wrap");
      if (fallbackImageWrap && item.contains(fallbackImageWrap)) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        openFeedFallbackImageViewer(fallbackImageWrap);
        return;
      }

      const aiButton = event.target.closest(".better-ai-summary-button");
      if (aiButton && item.contains(aiButton)) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        summarizeFeedItem(item, linkId, aiButton);
        return;
      }

      const unfavouriteButton = event.target.closest(".better-feed-unfavourite-button");
      if (unfavouriteButton && item.contains(unfavouriteButton)) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        unfavouriteFeedItem(item, linkId, unfavouriteButton);
        return;
      }

      const linkAwardButton = event.target.closest(LINK_AWARD_BUTTON_SELECTOR);
      if (!linkAwardButton || !item.contains(linkAwardButton)) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      awardLink(linkId, linkAwardButton);
    });
  }

  function bindFeedAwardCapture() {
    if (feedAwardCaptureBound) {
      return;
    }

    feedAwardCaptureBound = true;
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const linkAwardButton = event.target.closest(LINK_AWARD_BUTTON_SELECTOR);
      const item = linkAwardButton?.closest(FEED_ITEM_SELECTOR);
      if (!linkAwardButton || !item || !document.documentElement.classList.contains(HOME_LAYOUT_CLASS)) {
        return;
      }

      const linkId = getLinkIdFromItem(item);
      if (!linkId) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      awardLink(linkId, linkAwardButton);
    }, true);
  }

  function bindFeedUnfavouriteCapture() {
    if (feedUnfavouriteCaptureBound) {
      return;
    }

    feedUnfavouriteCaptureBound = true;
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const button = event.target.closest(".better-feed-unfavourite-button");
      const item = button?.closest(FEED_ITEM_SELECTOR);
      if (!button || !item || !document.documentElement.classList.contains(HOME_LAYOUT_CLASS)) {
        return;
      }

      const linkId = getLinkIdFromItem(item);
      if (!linkId) {
        return;
      }

      // 必须在站点路由的冒泡监听之前截断点击，否则会先跳进帖子详情页。
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      unfavouriteFeedItem(item, linkId, button);
    }, true);
  }

  function bindTopicBlockContextMenu() {
    if (topicBlockContextMenuBound) {
      return;
    }

    topicBlockContextMenuBound = true;
    document.addEventListener("contextmenu", (event) => {
      if (!(event.target instanceof Element) || !document.documentElement.classList.contains(HOME_LAYOUT_CLASS)) {
        return;
      }

      const topicText = getTopicTextFromContextTarget(event.target);
      if (!topicText) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      openTopicBlockMenu(topicText, event.clientX, event.clientY);
    }, true);
  }

  function bindTopicSearchCapture() {
    if (topicSearchCaptureBound) {
      return;
    }

    topicSearchCaptureBound = true;
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element) || !document.documentElement.classList.contains(HOME_LAYOUT_CLASS)) {
        return;
      }

      const topicText = getFeedTopicTextFromClickTarget(event.target);
      if (!topicText) {
        return;
      }

      const searchUrl = new URL("https://www.xiaoheihe.cn/app/search/list");
      searchUrl.searchParams.set("q", topicText);
      searchUrl.searchParams.set("search_type", "link");
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      window.open(searchUrl.href, "_blank", "noopener,noreferrer");
    }, true);
  }

  function closeTopicBlockMenu() {
    document.querySelector(`.${TOPIC_BLOCK_MENU_CLASS}`)?.remove();
  }

  function positionTopicBlockMenu(menu, x, y) {
    const margin = 8;
    const left = Math.min(window.innerWidth - menu.offsetWidth - margin, Math.max(margin, x));
    const top = Math.min(window.innerHeight - menu.offsetHeight - margin, Math.max(margin, y));
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }

  function openTopicBlockMenu(topicText, x, y) {
    closeTopicBlockMenu();

    const menu = document.createElement("div");
    menu.className = TOPIC_BLOCK_MENU_CLASS;
    menu.innerHTML = `
      <button class="better-topic-block-menu__button" type="button">
        <svg class="better-topic-block-menu__icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"></circle>
          <path d="M6.7 17.3 17.3 6.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>
        </svg>
        <span class="better-topic-block-menu__label">屏蔽「${escapeHtml(topicText)}」</span>
      </button>
    `;
    menu.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!(event.target instanceof Element) || !event.target.closest(".better-topic-block-menu__button")) {
        return;
      }

      addFeedBlockedKeywordFromTopic(topicText);
      closeTopicBlockMenu();
    });
    document.body.appendChild(menu);
    positionTopicBlockMenu(menu, x, y);

    const closeOnOutsideClick = (event) => {
      if (event.target instanceof Element && event.target.closest(`.${TOPIC_BLOCK_MENU_CLASS}`)) {
        return;
      }
      closeTopicBlockMenu();
      document.removeEventListener("click", closeOnOutsideClick, true);
      document.removeEventListener("keydown", closeOnEscape, true);
    };
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") {
        return;
      }
      closeTopicBlockMenu();
      document.removeEventListener("click", closeOnOutsideClick, true);
      document.removeEventListener("keydown", closeOnEscape, true);
    };

    window.setTimeout(() => {
      document.addEventListener("click", closeOnOutsideClick, true);
      document.addEventListener("keydown", closeOnEscape, true);
    }, 0);
  }

  function syncRowHeight(row) {
    if (!row) {
      return;
    }

    const item = getRowFeedItem(row);
    if (!item) {
      return;
    }

    const height = Math.ceil(item.getBoundingClientRect().height);
    if (height > 0) {
      row.style.setProperty("--better-row-height", `${height}px`);
    }
  }

  function scheduleRowHeightSync(row) {
    if (!row) {
      return;
    }

    window.requestAnimationFrame(() => {
      syncRowHeight(row);
    });
  }

  function observeRowHeight(row, item) {
    if (!row || !item) {
      return;
    }

    if (!rowResizeObserver && window.ResizeObserver) {
      rowResizeObserver = new ResizeObserver((entries) => {
        entries.forEach((entry) => {
          syncRowHeight(entry.target.closest(`.${ROW_CLASS}`));
        });
      });
    }

    rowResizeObserver?.observe(item);
    item.querySelectorAll("img").forEach((image) => {
      if (image.complete) {
        return;
      }

      image.addEventListener("load", () => syncRowHeight(row), { once: true });
      image.addEventListener("error", () => syncRowHeight(row), { once: true });
    });
    scheduleRowHeightSync(row);
  }

  function getRowFeedItem(row) {
    return row?.querySelector(":scope > .hb-cpt__bbs-list-content")
      || row?.querySelector(":scope > .hb-cpt__bbs-content")
      || null;
  }

  function bindFeedImageCapture() {
    if (feedImageCaptureBound) {
      return;
    }

    feedImageCaptureBound = true;
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const fallbackImageWrap = event.target.closest(".better-feed-fallback-image-wrap");
      const nativeImageWrap = event.target.closest(".bbs-content__imgs-wrapper > .bbs-content__image");
      const imageWrap = fallbackImageWrap || nativeImageWrap;
      const item = imageWrap?.closest(FEED_ITEM_SELECTOR);
      if (!imageWrap || !item || !document.documentElement.classList.contains(HOME_LAYOUT_CLASS)) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      if (fallbackImageWrap) {
        openFeedFallbackImageViewer(fallbackImageWrap);
      } else {
        openFeedNativeImageViewer(nativeImageWrap, item);
      }
    }, true);
  }

  function hasNativeFeedImages(item) {
    return Boolean(item?.querySelector(
      ".bbs-content__imgs-wrapper > .bbs-content__image"
    ));
  }

  function syncFeedItemImageState(item) {
    const row = item?.closest(`.${ROW_CLASS}`);
    if (!row) {
      return;
    }
    const hasFeedImages = hasNativeFeedImages(item)
      || Boolean(item.querySelector(".better-feed-fallback-image-wrap"));
    row.classList.toggle("better-xiaoheihe-feed-row--no-images", !hasFeedImages);
  }

  function normalizeNativeFeedImageLayout(item) {
    const wrapper = item?.querySelector(".bbs-content__imgs-wrapper");
    const images = Array.from(wrapper?.querySelectorAll(":scope > .bbs-content__image") || []);
    if (!wrapper || images.length < 2) {
      wrapper?.classList.remove("better-native-feed-images--row");
      wrapper?.classList.remove("better-native-feed-images--feature");
      wrapper?.style.removeProperty("--better-native-image-count");
      return;
    }

    const topPositions = images.map((image) => Number.parseFloat(image.style.top || "0"));
    const isSingleRow = topPositions.every((top) => Number.isFinite(top) && Math.abs(top - topPositions[0]) < 1);
    const leftPositions = images.map((image) => Number.parseFloat(image.style.left || "0"));
    const isFeatureLayout = images.length === 3
      && Math.abs(topPositions[0]) < 1
      && Math.abs(topPositions[1]) < 1
      && topPositions[2] > topPositions[1]
      && leftPositions[1] > leftPositions[0]
      && Math.abs(leftPositions[2] - leftPositions[1]) < 1;
    wrapper.classList.toggle("better-native-feed-images--row", isSingleRow);
    wrapper.classList.toggle("better-native-feed-images--feature", isFeatureLayout);
    if (isSingleRow) {
      wrapper.style.setProperty("--better-native-image-count", String(images.length));
    } else {
      wrapper.style.removeProperty("--better-native-image-count");
    }
  }

  function ensureFeedItemFallbackImages(item, detail) {
    const existing = item?.querySelector(".better-feed-fallback-images");
    const imageUrls = Array.isArray(detail?.feedImageUrls) ? detail.feedImageUrls.filter(isSafeCommentImageUrl) : [];
    if (!item || isVideoFeedItem(item) || hasNativeFeedImages(item) || !imageUrls.length) {
      existing?.remove();
      syncFeedItemImageState(item);
      return;
    }

    const thumbnailUrls = Array.isArray(detail?.feedThumbnailUrls) ? detail.feedThumbnailUrls : [];
    const visibleImages = imageUrls.slice(0, 3);
    const signature = JSON.stringify([imageUrls, thumbnailUrls]);
    if (existing?.dataset.signature === signature) {
      syncFeedItemImageState(item);
      return;
    }

    const container = existing || document.createElement("div");
    container.className = "better-feed-fallback-images";
    container.dataset.signature = signature;
    container.dataset.visibleCount = String(visibleImages.length);
    container.innerHTML = visibleImages.map((url, index) => {
      const thumbnailUrl = isSafeCommentImageUrl(thumbnailUrls[index]) ? thumbnailUrls[index] : url;
      const remainingCount = index === visibleImages.length - 1 && imageUrls.length > visibleImages.length
        ? imageUrls.length - visibleImages.length + 1
        : 0;
      return `
        <span class="better-feed-fallback-image-wrap">
          <img class="better-feed-fallback-image" src="${escapeHtml(thumbnailUrl)}" alt="帖子图片 ${escapeHtml(index + 1)}" loading="lazy">
          ${remainingCount > 0 ? `<span class="better-feed-fallback-more">+${escapeHtml(remainingCount)}</span>` : ""}
        </span>
      `;
    }).join("");

    if (!existing) {
      const bottomLine = item.querySelector(".bbs-content__bottom-line");
      if (bottomLine) {
        bottomLine.insertAdjacentElement("beforebegin", container);
      } else {
        item.appendChild(container);
      }
    }

    container.querySelectorAll("img").forEach((image) => {
      image.addEventListener("load", () => scheduleRowHeightSync(item.closest(`.${ROW_CLASS}`)), { once: true });
      image.addEventListener("error", () => scheduleRowHeightSync(item.closest(`.${ROW_CLASS}`)), { once: true });
    });
    syncFeedItemImageState(item);
    scheduleRowHeightSync(item.closest(`.${ROW_CLASS}`));
  }

  function updateFeedItemFallbackImages(linkId, detail) {
    document.querySelectorAll(FEED_ITEM_SELECTOR).forEach((item) => {
      if (getLinkIdFromItem(item) === String(linkId)) {
        ensureFeedItemFallbackImages(item, detail);
      }
    });
  }

  function enhanceFeedItem(item) {
    if (item.closest(`.${ROW_CLASS}`)) {
      ensureFeedItemUserLevel(item);
      normalizeNativeFeedImageLayout(item);
      ensureFeedItemFallbackImages(item, commentCache.get(getLinkIdFromItem(item))?.linkDetail);
      ensureFeedUnfavouriteButton(item);
      return;
    }

    const linkId = getLinkIdFromItem(item);
    if (!linkId) {
      return;
    }

    bindFeedItemActions(item, linkId);
    ensureAiSummaryButton(item);
    ensureFeedUnfavouriteButton(item);
    ensureFeedItemUserLevel(item);
    setFeedItemPublishTime(item, commentCache.get(linkId)?.linkCreateAt);

    const searchResultRow = item.parentElement?.classList.contains("search-result__link")
      ? item.parentElement
      : null;
    const row = searchResultRow || document.createElement("div");
    row.classList.add(ROW_CLASS);

    const preview = document.createElement("aside");
    preview.className = PREVIEW_CLASS;
    preview.dataset.linkId = linkId;
    preview.dataset.commentCount = getCommentCountFromItem(item);

    if (!searchResultRow) {
      item.parentNode.insertBefore(row, item);
      row.appendChild(item);
    }
    row.appendChild(preview);
    applyFeedItemKeywordFilter(row, item);
    renderPreview(preview, null);
    normalizeNativeFeedImageLayout(item);
    observeRowHeight(row, item);
    observePreview(preview);
    ensureFeedItemFallbackImages(item, commentCache.get(linkId)?.linkDetail);
  }

  function enhanceFeed() {
    const items = document.querySelectorAll(FEED_ITEM_SELECTOR);
    items.forEach(enhanceFeedItem);
    refreshFeedItemFilters();
  }

  function refreshFeedItemFilters() {
    document.querySelectorAll(`.${ROW_CLASS}`).forEach((row) => {
      applyFeedItemKeywordFilter(row, getRowFeedItem(row));
    });
    refreshTopicEntryFilters();
  }

  function getTopMenuMountPoint() {
    return document.querySelector(".hb-view-header .view-header__right")
      || document.querySelector(".hb-view-header .hb-layout-main__container--main")
      || null;
  }

  function setTopMenuOpen(topMenu, isOpen) {
    topMenu.classList.toggle(TOP_MENU_OPEN_CLASS, isOpen);
    topMenu.querySelector(`.${TOP_MENU_TOGGLE_CLASS}`)?.setAttribute("aria-expanded", String(isOpen));
  }

  function closeTopMenus() {
    document.querySelectorAll(`.${TOP_MENU_CLASS}.${TOP_MENU_OPEN_CLASS}`).forEach((topMenu) => {
      setTopMenuOpen(topMenu, false);
    });
  }

  function bindTopMenuOutsideClick() {
    if (topMenuOutsideClickBound) {
      return;
    }

    topMenuOutsideClickBound = true;
    document.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest(`.${TOP_MENU_CLASS}`)) {
        return;
      }

      if (event.target instanceof Element && (
        event.target.closest(`.${SETTINGS_ENTRY_CLASS}`)
        || event.target.closest(`.${SETTINGS_PANEL_CLASS}`)
      )) {
        return;
      }

      closeTopMenus();
      closeSettingsPanel();
    });
  }

  function ensureTopMenuParts(topMenu) {
    let toggle = topMenu.querySelector(`.${TOP_MENU_TOGGLE_CLASS}`);
    if (!toggle) {
      toggle = document.createElement("button");
      toggle.className = TOP_MENU_TOGGLE_CLASS;
      toggle.type = "button";
      toggle.title = "展开菜单";
      toggle.setAttribute("aria-label", "展开菜单");
      toggle.setAttribute("aria-expanded", "false");
      toggle.innerHTML = '<i class="hb-icon heybox-common_list2_line_24x24"></i>';
      toggle.addEventListener("click", (event) => {
        event.stopPropagation();
        setTopMenuOpen(topMenu, !topMenu.classList.contains(TOP_MENU_OPEN_CLASS));
      });
      topMenu.appendChild(toggle);
    }

    let panel = topMenu.querySelector(`.${TOP_MENU_PANEL_CLASS}`);
    if (!panel) {
      panel = document.createElement("div");
      panel.className = TOP_MENU_PANEL_CLASS;
      panel.addEventListener("click", (event) => {
        event.stopPropagation();
      });
      topMenu.appendChild(panel);
    }

    bindTopMenuOutsideClick();
    return panel;
  }

  function removeDuplicateTopMenus(activeTopMenu) {
    document.querySelectorAll(`.${TOP_MENU_CLASS}`).forEach((topMenu) => {
      if (topMenu !== activeTopMenu) {
        topMenu.remove();
      }
    });
  }

  function findLeftMenu() {
    const menus = Array.from(document.querySelectorAll(".hb-websit__left-section"));
    return menus.find((menu) => !menu.closest(`.${TOP_MENU_CLASS}`)) || menus[0] || null;
  }

  function moveLeftMenuToTop() {
    const leftMenu = findLeftMenu();
    const mountPoint = getTopMenuMountPoint();

    if (!leftMenu || !mountPoint) {
      return;
    }

    if (!leftMenuOriginalPosition) {
      leftMenuOriginalPosition = {
        parent: leftMenu.parentElement,
        nextSibling: leftMenu.nextSibling
      };
    }

    let topMenu = mountPoint.querySelector(`.${TOP_MENU_CLASS}`);
    if (!topMenu) {
      topMenu = document.createElement("div");
      topMenu.className = TOP_MENU_CLASS;
      mountPoint.insertBefore(topMenu, mountPoint.firstChild);
    }

    const panel = ensureTopMenuParts(topMenu);
    if (leftMenu.parentElement !== panel) {
      panel.appendChild(leftMenu);
    }

    removeDuplicateTopMenus(topMenu);
  }

  function restoreLeftMenu() {
    const leftMenu = document.querySelector(`.${TOP_MENU_CLASS} .hb-websit__left-section`);

    closeTopMenus();

    if (leftMenu && leftMenuOriginalPosition?.parent?.isConnected) {
      leftMenuOriginalPosition.parent.insertBefore(
        leftMenu,
        leftMenuOriginalPosition.nextSibling?.isConnected ? leftMenuOriginalPosition.nextSibling : null
      );
    }

    removeDuplicateTopMenus(null);
  }

  function removeFavoriteEntry() {
    document.querySelectorAll(`.${FAVORITE_ENTRY_CLASS}`).forEach((entry) => {
      entry.remove();
    });
    removeFavoritePopover();
    removeBrowseHistoryEntry();
  }

  function removeHeaderSearch() {
    document.querySelectorAll(`.${HEADER_SEARCH_CLASS}`).forEach((entry) => {
      entry.remove();
    });
  }

  function removeSettingsEntry() {
    document.querySelectorAll(`.${SETTINGS_ENTRY_CLASS}`).forEach((entry) => {
      entry.remove();
    });
    removeHeaderSearch();
    removeHeaderMessage();
    document.querySelector(`.${SETTINGS_PANEL_CLASS}`)?.remove();
  }

  // END src\content\feed-actions.js
  // BEGIN src\content\settings-state.js
// 设置面板状态、关键词和 AI 连接状态。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function hasBlockedKeyword(keyword, scope) {
    const normalized = normalizeBlockedKeyword(keyword).toLowerCase();
    const normalizedScope = normalizeBlockedKeywordScope(scope);
    return blockedKeywords.some((item) => {
      return item.keyword.toLowerCase() === normalized && normalizeBlockedKeywordScope(item.scope) === normalizedScope;
    });
  }

  function setActiveBlockedKeywordScope(scope) {
    activeBlockedKeywordScope = normalizeBlockedKeywordScope(scope);
    activeSettingsTab = SETTINGS_TABS.BLOCKED;
    renderSettingsPanel();
  }

  function setActiveSettingsTab(tab) {
    const blockedScopes = [SETTINGS_TABS.FEED, SETTINGS_TABS.COMMENT];
    const standaloneTabs = [
      SETTINGS_TABS.BLOCKED,
      SETTINGS_TABS.GENERAL,
      SETTINGS_TABS.AI
    ];
    if (blockedScopes.includes(tab)) {
      activeBlockedKeywordScope = normalizeBlockedKeywordScope(tab);
      activeSettingsTab = SETTINGS_TABS.BLOCKED;
    } else {
      activeSettingsTab = standaloneTabs.includes(tab) ? tab : SETTINGS_TABS.GENERAL;
    }
    renderSettingsPanel();
  }

  function addBlockedKeyword(keyword, scope = BLOCKED_KEYWORD_SCOPES.COMMENT) {
    const normalized = normalizeBlockedKeyword(keyword);
    if (!normalized) {
      return;
    }

    writeBlockedKeywordsState([...blockedKeywords, {
      keyword: normalized,
      count: 0,
      scope: normalizeBlockedKeywordScope(scope)
    }]);
    renderSettingsPanel();
    scheduleKeywordFiltersRefresh();
  }

  function setVideoPostsBlocked(enabled) {
    videoPostsBlocked = Boolean(enabled);
    saveLocalSettings({
      [VIDEO_POSTS_BLOCKED_STORAGE_KEY]: videoPostsBlocked
    });
    renderSettingsPanel();
    scheduleKeywordFiltersRefresh();
  }

  function addFeedBlockedKeywordFromTopic(topicText) {
    const normalized = normalizeBlockedKeyword(topicText);
    if (!normalized) {
      return;
    }

    if (hasBlockedKeyword(normalized, BLOCKED_KEYWORD_SCOPES.FEED)) {
      scheduleKeywordFiltersRefresh();
      return;
    }

    addBlockedKeyword(normalized, BLOCKED_KEYWORD_SCOPES.FEED);
  }

  function removeBlockedKeyword(keyword, scope = BLOCKED_KEYWORD_SCOPES.COMMENT) {
    const normalized = normalizeBlockedKeyword(keyword).toLowerCase();
    const normalizedScope = normalizeBlockedKeywordScope(scope);
    writeBlockedKeywordsState(blockedKeywords.filter((item) => {
      return item.keyword.toLowerCase() !== normalized || normalizeBlockedKeywordScope(item.scope) !== normalizedScope;
    }));
    renderSettingsPanel();
    scheduleKeywordFiltersRefresh();
  }

  function updateLevelFilter(scope, nextFilter, options = {}) {
    const shouldRender = options.render !== false;
    const shouldRefresh = options.refresh !== false;
    writeLevelFilterState(scope, nextFilter, {
      persist: options.persist
    });
    if (shouldRender) {
      renderSettingsPanel();
    }
    if (shouldRefresh) {
      scheduleKeywordFiltersRefresh();
    }
  }

  function positionSettingsPanel(panel, button) {
    const rect = button.getBoundingClientRect();
    const margin = 8;
    const availableBelow = window.innerHeight - rect.bottom - margin * 2;
    const availableAbove = rect.top - margin * 2;
    const shouldOpenAbove = availableBelow < 320 && availableAbove > availableBelow;
    const maxPanelHeight = Math.max(240, shouldOpenAbove ? availableAbove : availableBelow);
    panel.style.maxHeight = `${maxPanelHeight}px`;
    const left = Math.min(window.innerWidth - panel.offsetWidth - margin, Math.max(margin, rect.right - panel.offsetWidth));
    const top = shouldOpenAbove
      ? Math.max(margin, rect.top - panel.offsetHeight - margin)
      : Math.min(rect.bottom + margin, window.innerHeight - panel.offsetHeight - margin);
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
    const list = panel.querySelector(".better-settings__list");
    if (!list) {
      return;
    }

    list.style.maxHeight = "";
    const listRect = list.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const availableListHeight = panelRect.bottom - listRect.top - margin;
    list.style.maxHeight = `${Math.max(120, availableListHeight)}px`;
  }

  function repositionSettingsPanelIfOpen() {
    const panel = document.querySelector(`.${SETTINGS_PANEL_CLASS}`);
    const button = document.querySelector(`.${SETTINGS_ENTRY_CLASS}`);
    if (!panel || panel.hidden || !button) {
      return;
    }

    positionSettingsPanel(panel, button);
  }

  function getAiSettingsFormValues(panel) {
    return normalizeAiSettings({
      enabled: panel.querySelector(".better-settings__ai-enabled")?.checked ?? aiSettings.enabled,
      provider: panel.querySelector(".better-settings__ai-provider")?.value ?? aiSettings.provider,
      baseUrl: panel.querySelector(".better-settings__ai-base-url")?.value ?? aiSettings.baseUrl,
      model: panel.querySelector(".better-settings__ai-model")?.value ?? aiSettings.model,
      apiKey: panel.querySelector(".better-settings__ai-api-key")?.value ?? aiSettings.apiKey,
      allowEmoji: panel.querySelector(".better-settings__ai-allow-emoji")?.checked ?? aiSettings.allowEmoji,
      autoPopup: panel.querySelector(".better-settings__ai-auto-popup")?.checked ?? aiSettings.autoPopup,
      summaryPrompt: panel.querySelector(".better-settings__ai-summary-prompt")?.value ?? aiSettings.summaryPrompt
    });
  }

  function getAiConnectionFingerprint(settings) {
    return [
      settings?.provider || "",
      settings?.baseUrl || "",
      settings?.model || "",
      settings?.apiKey || ""
    ].join("\n");
  }

  function getAiConnectionState(scope, settings) {
    const fingerprint = getAiConnectionFingerprint(settings);
    const status = aiConnectionStatus[scope] || { state: "idle", fingerprint: "" };
    return status.fingerprint === fingerprint ? status.state : "idle";
  }

  function renderAiConnectionDot(scope, settings) {
    const state = getAiConnectionState(scope, settings);
    const className = state === "ok"
      ? "better-settings__connection-dot is-ok"
      : (state === "error" ? "better-settings__connection-dot is-error" : "better-settings__connection-dot");
    const title = state === "ok"
      ? "接入状态：连通"
      : (state === "error" ? "接入状态：失败" : "接入状态：未测试");
    return `<span class="${className}" data-ai-connection-status="${escapeHtml(scope)}" title="${escapeHtml(title)}"></span>`;
  }

  function syncAiConnectionDot(scope, settings) {
    const panel = document.querySelector(`.${SETTINGS_PANEL_CLASS}`);
    const dot = panel?.querySelector(`[data-ai-connection-status="${scope}"]`);
    const button = panel?.querySelector(".better-settings__ai-test");
    const state = getAiConnectionState(scope, settings || aiSettings);
    const title = state === "ok"
      ? "接入状态：连通"
      : (state === "error" ? "接入状态：失败" : "接入状态：未测试");

    if (dot) {
      dot.classList.toggle("is-ok", state === "ok");
      dot.classList.toggle("is-error", state === "error");
      dot.title = title;
    }
    if (button) {
      button.classList.toggle("is-ok", state === "ok");
      button.classList.toggle("is-error", state === "error");
      button.title = title;
    }
  }

  function setAiConnectionStatus(scope, state, settings) {
    const nextSettings = settings || aiSettings;
    aiConnectionStatus[scope] = {
      state,
      fingerprint: getAiConnectionFingerprint(nextSettings)
    };
    syncAiConnectionDot(scope, nextSettings);
  }

  function saveAiSettingsFromPanel(panel) {
    const nextSettings = getAiSettingsFormValues(panel);
    const shouldClearSummaryCache = [
      "enabled",
      "provider",
      "baseUrl",
      "model",
      "apiKey",
      "allowEmoji",
      "summaryPrompt"
    ].some((key) => nextSettings[key] !== aiSettings[key]);
    aiSettings = nextSettings;
    syncAiConnectionDot("ai", nextSettings);
    if (shouldClearSummaryCache) {
      aiSummaryCache.clear();
    }
    window.dispatchEvent(new CustomEvent(AI_SETTINGS_SAVE_EVENT, {
      detail: JSON.stringify(nextSettings)
    }));
    syncAiSummaryButtons();
    const status = panel.querySelector(".better-settings__message");
    if (status) {
      status.textContent = "已保存";
      status.style.color = "#8a9299";
    }
    const statusPill = panel.querySelector(".better-settings__ai-status");
    if (statusPill) {
      statusPill.textContent = nextSettings.enabled ? "已开启" : "未开启";
      statusPill.classList.toggle("is-on", nextSettings.enabled);
    }
    const masterToggle = panel.querySelector(".better-settings__ai-master-toggle");
    if (masterToggle) {
      masterToggle.title = nextSettings.enabled ? "关闭 AI 总结" : "开启 AI 总结";
    }
  }

  function syncAutoHeightTextarea(textarea) {
    if (!textarea) {
      return;
    }

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 240)}px`;
    textarea.style.overflowY = textarea.scrollHeight > 240 ? "auto" : "hidden";
  }

  function syncSettingsAutoHeightTextareas(panel) {
    panel?.querySelectorAll(".better-settings__textarea").forEach(syncAutoHeightTextarea);
  }

  function renderAiProviderOptions() {
    const options = [
      [AI_PROVIDERS.OPENAI_COMPATIBLE, "OpenAI Compatible · Chat Completions"],
      [AI_PROVIDERS.OPENAI_RESPONSES, "OpenAI · Responses"],
      [AI_PROVIDERS.ANTHROPIC, "Anthropic · Messages"],
      [AI_PROVIDERS.GEMINI, "Gemini · Generate Content"]
    ];
    return options.map(([value, label]) => `
      <option value="${escapeHtml(value)}"${aiSettings.provider === value ? " selected" : ""}>${escapeHtml(label)}</option>
    `).join("");
  }

  // END src\content\settings-state.js
  // BEGIN src\content\settings-renderers.js
// AI 总结设置表单渲染。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function renderAiSettingsPanelContent() {
    const promptLength = Array.from(aiSettings.summaryPrompt || "").length;
    return `
      <div class="better-settings__section better-settings__ai-section">
        <div class="better-settings__ai-header">
          <div>
            <div class="better-settings__ai-title">AI 总结</div>
            <div class="better-settings__ai-subtitle">帖子和评论区摘要</div>
          </div>
          <label class="better-settings__ai-master-toggle" title="${aiSettings.enabled ? "关闭 AI 总结" : "开启 AI 总结"}">
            <input class="better-settings__ai-enabled" type="checkbox" aria-label="AI 总结"${aiSettings.enabled ? " checked" : ""}>
            <span class="better-settings__ai-master-control" aria-hidden="true">
              <span class="better-settings__ai-status${aiSettings.enabled ? " is-on" : ""}">${aiSettings.enabled ? "已开启" : "未开启"}</span>
              <span class="better-settings__ai-master-track">
                <span class="better-settings__ai-master-thumb"></span>
              </span>
            </span>
          </label>
        </div>
        <div class="better-settings__ai-body">
          <details class="better-settings__collapsible-section" data-connection-config="ai"${uiState.aiConnectionConfigOpen ? " open" : ""}>
            <summary class="better-settings__collapsible-summary">
              <span class="better-settings__connection-title">接入配置 ${renderAiConnectionDot("ai", aiSettings)}</span>
              <span class="better-settings__collapsible-indicator" aria-hidden="true"></span>
            </summary>
            <label class="better-settings__field">
              <span class="better-settings__field-title">服务商类型</span>
              <select class="better-settings__select better-settings__ai-provider">
                ${renderAiProviderOptions()}
              </select>
            </label>
            <label class="better-settings__field">
              <span class="better-settings__field-title">Base URL</span>
              <input class="better-settings__text-input better-settings__ai-base-url" name="better-xiaoheihe-ai-base-url" type="url" value="${escapeHtml(aiSettings.baseUrl)}" autocomplete="section-better-xiaoheihe-ai username" placeholder="https://api.openai.com/v1">
            </label>
            <label class="better-settings__field">
              <span class="better-settings__field-title">
                模型
                <button class="better-settings__text-button better-settings__ai-fetch-models" type="button">拉取模型</button>
              </span>
              <div class="better-settings__ai-model-combobox">
                <input class="better-settings__text-input better-settings__ai-model" name="better-xiaoheihe-ai-model" type="text" value="${escapeHtml(aiSettings.model)}" autocomplete="off" placeholder="gpt-4.1-mini">
                <button class="better-settings__ai-model-dropdown" type="button" aria-label="选择已拉取模型" aria-expanded="false" disabled></button>
                <div class="better-settings__ai-model-menu" role="listbox" hidden></div>
              </div>
            </label>
            <label class="better-settings__field">
              <span class="better-settings__field-title">API Key</span>
              <div class="better-settings__connection-input">
                <div class="better-settings__secret-input">
                  <input class="better-settings__text-input better-settings__ai-api-key" name="better-xiaoheihe-ai-api-key" type="password" value="${escapeHtml(aiSettings.apiKey)}" autocomplete="section-better-xiaoheihe-ai current-password" placeholder="sk-...">
                  <button class="better-settings__secret-toggle" type="button" data-secret-input=".better-settings__ai-api-key" aria-label="显示 API Key" aria-pressed="false">显示</button>
                </div>
                <button class="better-settings__primary better-settings__connection-test better-settings__ai-test" type="button">测试连通</button>
              </div>
            </label>
            <div class="better-settings__config-actions">
              <span class="better-settings__message" role="status">${isAiConfigured() ? "已配置" : "请填写 Base URL 和模型"}</span>
            </div>
          </details>
          <details class="better-settings__collapsible-section better-settings__ai-prompt-section" data-ai-prompt-section${uiState.aiPromptSettingsOpen ? " open" : ""}>
            <summary class="better-settings__collapsible-summary better-settings__ai-prompt-summary">
              <span class="better-settings__connection-title">提示词设置</span>
              <span class="better-settings__collapsible-indicator" aria-hidden="true"></span>
            </summary>
            <div class="better-settings__ai-prompt-expand-body">
              <div class="better-settings__ai-prompt-guide">
                <span class="better-settings__ai-prompt-guide-icon" aria-hidden="true">AI</span>
                <span>提示词会与帖子正文及评论一起发送给当前配置的 AI 服务商。</span>
              </div>
              <label class="better-settings__field better-settings__ai-prompt-field">
                <span class="better-settings__field-title">
                  <span>总结提示词</span>
                  <span class="better-settings__ai-prompt-count">${escapeHtml(promptLength)} 字</span>
                </span>
                <textarea class="better-settings__textarea better-settings__ai-summary-prompt" placeholder="描述希望 AI 如何总结帖子和评论区">${escapeHtml(aiSettings.summaryPrompt)}</textarea>
              </label>
              <div class="better-settings__ai-prompt-options">
                <label class="better-settings__ai-prompt-option">
                  <span class="better-settings__ai-prompt-option-copy">
                    <span class="better-settings__ai-prompt-option-title">允许表情</span>
                    <span class="better-settings__ai-prompt-option-desc">允许总结中使用小黑盒表情</span>
                  </span>
                  <input class="better-settings__ai-allow-emoji" type="checkbox"${aiSettings.allowEmoji ? " checked" : ""}>
                  <span class="better-settings__ai-prompt-option-switch" aria-hidden="true"><span></span></span>
                </label>
                <label class="better-settings__ai-prompt-option">
                  <span class="better-settings__ai-prompt-option-copy">
                    <span class="better-settings__ai-prompt-option-title">自动弹出</span>
                    <span class="better-settings__ai-prompt-option-desc">总结完成后自动打开结果窗口</span>
                  </span>
                  <input class="better-settings__ai-auto-popup" type="checkbox"${aiSettings.autoPopup ? " checked" : ""}>
                  <span class="better-settings__ai-prompt-option-switch" aria-hidden="true"><span></span></span>
                </label>
              </div>
              <div class="better-settings__ai-prompt-footer">
                <span class="better-settings__ai-prompt-footer-note">修改内容会即时保存</span>
                <button class="better-settings__ai-prompt-reset better-settings__ai-reset-prompt" type="button">恢复默认提示词</button>
              </div>
            </div>
          </details>
        </div>
      </div>
    `;
  }
  // END src\content\settings-renderers.js
  // BEGIN src\content\settings-shell.js
// 设置面板整体内容渲染。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function renderBlockedSettingsPanelContent() {
    const activeScope = normalizeBlockedKeywordScope(activeBlockedKeywordScope);
    const visibleBlockedKeywords = blockedKeywords.filter((item) => normalizeBlockedKeywordScope(item.scope) === activeScope);
    const activeLevelFilter = levelFilters[activeScope] || createDefaultLevelFilter();
    const activeLevelLabel = getLevelFilterLabel(activeLevelFilter.maxLevel);
    const listHtml = visibleBlockedKeywords.length
      ? `<div class="better-settings__list">
          ${visibleBlockedKeywords.map((item) => `
            <div class="better-settings__keyword">
              <span class="better-settings__keyword-scope">${escapeHtml(BLOCKED_KEYWORD_SCOPE_LABELS[normalizeBlockedKeywordScope(item.scope)])}</span>
              <span class="better-settings__keyword-text" title="${escapeHtml(item.keyword)}">${escapeHtml(item.keyword)}</span>
              <span class="better-settings__keyword-actions">
                <span class="better-settings__keyword-count" title="屏蔽生效次数">${escapeHtml(item.count)} 次</span>
                <button class="better-settings__remove" type="button" data-keyword="${escapeHtml(item.keyword)}" data-scope="${escapeHtml(normalizeBlockedKeywordScope(item.scope))}" aria-label="删除关键词 ${escapeHtml(item.keyword)}">×</button>
              </span>
            </div>
          `).join("")}
        </div>`
      : `<div class="better-settings__empty">暂无${escapeHtml(BLOCKED_KEYWORD_SCOPE_LABELS[activeScope])}屏蔽关键词</div>`;

    return `
      <div class="better-settings__scope-tabs" role="tablist" aria-label="屏蔽类型">
        <button class="better-settings__scope-tab" type="button" role="tab" data-blocked-scope="${BLOCKED_KEYWORD_SCOPES.FEED}" aria-selected="${activeScope === BLOCKED_KEYWORD_SCOPES.FEED ? "true" : "false"}">帖子</button>
        <button class="better-settings__scope-tab" type="button" role="tab" data-blocked-scope="${BLOCKED_KEYWORD_SCOPES.COMMENT}" aria-selected="${activeScope === BLOCKED_KEYWORD_SCOPES.COMMENT ? "true" : "false"}">评论</button>
      </div>
      <div class="better-settings__section">
        <div class="better-settings__level-row">
          <span class="better-settings__section-title">等级过滤</span>
          <label class="better-settings__ai-master-toggle" title="${activeLevelFilter.enabled ? "关闭" : "开启"}${escapeHtml(BLOCKED_KEYWORD_SCOPE_LABELS[activeScope])}等级过滤">
            <input class="better-settings__level-enabled" type="checkbox" data-scope="${escapeHtml(activeScope)}" aria-label="${escapeHtml(BLOCKED_KEYWORD_SCOPE_LABELS[activeScope])}等级过滤"${activeLevelFilter.enabled ? " checked" : ""}>
            <span class="better-settings__ai-master-control" aria-hidden="true">
              <span class="better-settings__ai-status${activeLevelFilter.enabled ? " is-on" : ""}">${activeLevelFilter.enabled ? "已开启" : "未开启"}</span>
              <span class="better-settings__ai-master-track">
                <span class="better-settings__ai-master-thumb"></span>
              </span>
            </span>
          </label>
        </div>
        <div class="better-settings__level-row">
          <span class="better-settings__level-value">展示 ${escapeHtml(activeLevelLabel)} 及以上${escapeHtml(BLOCKED_KEYWORD_SCOPE_LABELS[activeScope])}</span>
        </div>
        <input class="better-settings__level-range" type="range" min="${LEVEL_FILTER_MIN}" max="${LEVEL_FILTER_MAX}" step="1" value="${escapeHtml(activeLevelFilter.maxLevel)}" data-scope="${escapeHtml(activeScope)}">
      </div>
      ${activeScope === BLOCKED_KEYWORD_SCOPES.FEED ? `
        <div class="better-settings__section">
          <div class="better-settings__level-row">
            <span class="better-settings__section-title">屏蔽视频帖子</span>
            <label class="better-settings__ai-master-toggle" title="${videoPostsBlocked ? "关闭" : "开启"}视频帖子屏蔽">
              <input class="better-settings__video-posts-toggle" type="checkbox" aria-label="屏蔽视频帖子"${videoPostsBlocked ? " checked" : ""}>
              <span class="better-settings__ai-master-control" aria-hidden="true">
                <span class="better-settings__ai-status${videoPostsBlocked ? " is-on" : ""}">${videoPostsBlocked ? "已开启" : "未开启"}</span>
                <span class="better-settings__ai-master-track">
                  <span class="better-settings__ai-master-thumb"></span>
                </span>
              </span>
            </label>
          </div>
          <div class="better-settings__desc">隐藏视频帖子。</div>
        </div>
      ` : ""}
      <div class="better-settings__section">
        <div class="better-settings__section-title">屏蔽关键词</div>
        <div class="better-settings__desc">评论关键词隐藏评论；帖子关键词同时匹配标题、正文和分区/话题，命中后隐藏整条帖子。</div>
        <form class="better-settings__form">
          <input class="better-settings__input" type="text" placeholder="输入关键词">
          <button class="better-settings__add" type="submit">添加</button>
        </form>
        ${listHtml}
      </div>
    `;
  }

  function renderFeedLayoutSettingsPanelContent() {
    const layout = feedLayoutSettings;
    const commentWidth = 100 - layout.postWidth;

    return `
      <div class="better-settings__section better-settings__layout-section">
        <div class="better-settings__section-title">信息流布局</div>
        <div class="better-settings__desc">首页、话题、搜索、用户主页和收藏等信息流统一使用此配置。</div>
        <div class="better-settings__layout-control">
          <div class="better-settings__layout-control-header">
            <span>帖子 + 评论区总宽度</span>
            <output class="better-settings__layout-total-value">${layout.totalWidth}%</output>
          </div>
          <input class="better-settings__layout-range better-settings__layout-total-range" type="range" min="${FEED_LAYOUT_TOTAL_WIDTH_MIN}" max="${FEED_LAYOUT_TOTAL_WIDTH_MAX}" step="1" value="${layout.totalWidth}">
          <div class="better-settings__layout-scale"><span>${FEED_LAYOUT_TOTAL_WIDTH_MIN}%</span><span>${FEED_LAYOUT_TOTAL_WIDTH_MAX}%</span></div>
        </div>
        <div class="better-settings__layout-control">
          <div class="better-settings__layout-control-header">
            <span>帖子 / 评论区宽度占比</span>
            <output class="better-settings__layout-ratio-value">帖子 ${layout.postWidth}% · 评论 ${commentWidth}%</output>
          </div>
          <input class="better-settings__layout-range better-settings__layout-post-range" type="range" min="${FEED_LAYOUT_POST_WIDTH_MIN}" max="${FEED_LAYOUT_POST_WIDTH_MAX}" step="1" value="${layout.postWidth}">
          <div class="better-settings__layout-scale"><span>评论更宽</span><span>帖子更宽</span></div>
        </div>
        <div class="better-settings__layout-preview" style="--better-layout-preview-total: ${layout.totalWidth}%; --better-layout-preview-post: ${layout.postWidth}%; --better-layout-preview-comment: ${commentWidth}%" aria-hidden="true">
          <span class="better-settings__layout-preview-post">帖子</span>
          <span class="better-settings__layout-preview-comment">评论区</span>
        </div>
        <button class="better-settings__text-button better-settings__layout-reset" type="button">恢复默认值</button>
      </div>
      <div class="better-settings__section better-settings__visibility-section">
        <div class="better-settings__visibility-grid">
          <div class="better-settings__visibility-item">
            <div class="better-settings__visibility-copy">
              <div class="better-settings__section-title">相似内容</div>
            </div>
            <button class="better-settings__visibility-toggle better-settings__similar-content-toggle" type="button" role="switch" aria-checked="${similarContentDisabled ? "false" : "true"}" aria-label="${similarContentDisabled ? "恢复显示相似内容" : "关闭相似内容"}" title="${similarContentDisabled ? "恢复显示相似内容" : "关闭相似内容"}">
              <span class="better-settings__level-switch" aria-hidden="true"></span>
            </button>
          </div>
          <div class="better-settings__visibility-item">
            <div class="better-settings__visibility-copy">
              <div class="better-settings__section-title">为你推荐</div>
            </div>
            <button class="better-settings__visibility-toggle better-settings__recommended-communities-toggle" type="button" role="switch" aria-checked="${recommendedCommunitiesDisabled ? "false" : "true"}" aria-label="${recommendedCommunitiesDisabled ? "恢复显示为你推荐" : "关闭为你推荐"}" title="${recommendedCommunitiesDisabled ? "恢复显示为你推荐" : "关闭为你推荐"}">
              <span class="better-settings__level-switch" aria-hidden="true"></span>
            </button>
          </div>
          <div class="better-settings__visibility-item">
            <div class="better-settings__visibility-copy">
              <div class="better-settings__section-title">黑盒热搜</div>
            </div>
            <button class="better-settings__visibility-toggle better-settings__hot-search-toggle" type="button" role="switch" aria-checked="${hotSearchDisabled ? "false" : "true"}" aria-label="${hotSearchDisabled ? "恢复显示黑盒热搜" : "关闭黑盒热搜"}" title="${hotSearchDisabled ? "恢复显示热搜" : "关闭黑盒热搜"}">
              <span class="better-settings__level-switch" aria-hidden="true"></span>
            </button>
          </div>
        </div>
      </div>
      <div class="better-settings__external-links">
        <a class="better-settings__project-link better-settings__project-link--community" href="https://www.xiaoheihe.cn/jm56gbaa" target="_blank" rel="noopener noreferrer" aria-label="加入小黑盒插件沟通群">
          <span class="better-settings__project-icon better-settings__project-icon--community" aria-hidden="true">
            <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADgAAAA4CAMAAACfWMssAAADAFBMVEUAAAD/syFt8YX/tST/tCL+sBtx7YX+tSNx8oK1jan/sh78pwdv8YSCzIl05oZv74X6tiCG6W7+rRP+tx6zkKmtlKiwkqh08H597XbTyCb+rxj+rha4jaZ35IZ57nr9tSL6ogiBz4mA04d+14aC7HKN5mf0uBjyuBbvuhPsuw/8tiH9rA/8pQT5tx1y7IZ54IaR5WSb4VzWxSHdwxz1mRr9qgyU5GHpvA+rl6iZqaBz6YZ273yK6Gqj3lOs2kvZxB/kvhP4nw2DyIr3nRLuuxH+sx/tvRS7lKG8lZWLu5KA1Yd83Iah31aw2Ee90jvNyiv3mxefoqeinqenm6eUr5zDzzbFzjLivxeP5mb+qA6lnKfAjpOExot63YbHj4XWkmKd4Fmo3E7slTHMyyz4th3fwRnxuhXlvRKcpaS8jZ2+jpiB7HSX412m3VG010T+tR957nupmaiRs5iHv4992Ybek1Dhk0i21UHolTnuuhK6jaOOt5aFwo3Djo3llEC71D3yliL8rRH4tx37tyD/siCq2k1573uD7HKd4VnEzzXdwxzxuRbtuxFy8ID/sh77pQ38uCCK52nVySb8th+GyIx584Nt7YaGz4b/qiSFxIx44YbZk1rck1a41UC/0DjIzTH5tx6B0YfylyLwuBODx4p824f6ow24jaV06IZx8IH8qAm4j59y6ofWkmK21ULPySnovBDPkXP7uB/2uBl54oWpmaiQtJl93YnIkoKb4lur3U290Tt25In8sxht84XNkXXQkW5w7IWql6min6jBjpKB0Yhw84PMkHvSkmr7tiD+sB2zkKjDjonztxqpmKi6jqCWrpyFw4tv8YZx64bKj33ck1XymCPylyP1txm1jamvk6jKkIH7pAORr5rTkmenmaiDy4qA1IeA0YedpKb1uBlt8oXklUP9rRKOtpbEkIh92YbOkHH1mhqtlqiyj6iExot534bLj4DWxiLkvxT4nwu/jpOBzomknKeC0If/tiT/sR3qljBt84bXklvUkmfkm0nItQ1lAAABAHRSTlMA4ODh4eHh4eHg4eA44eHh4eDgHOHh4eHh4eHh4ODg4ODh4eHh4eHh4eHg4OBwOOHh4eHh4eHg4OHh4eHh4eHh4eHg4ODEOBwO4eHh4eHh4eHg4ODg4ODgcBzh4eHh4eHh4eHh4eHh4eDg4ODg4OBwOOHh4eHh4eHh4eDg4ODg4ODFxIyMcXBwcHBwcHBjVFRGODg4HBwODg7h4eHh4eHh4eDg4NPExKmoqIx+fnBwcHBiVFRGODg4ODg4OCoq4ODg09LS0tLS0tLS0sXFxcTExMTExMTExMTEt7a2tqmpqKioqJqajIyMfn5+fn5wcHBwcHBwcGNjYmJiYlVURiocARxeRQAAA5tJREFUSMft0WVUVFEUhuE9BSgoAyMWoqJIKWILNsI4oRiEOohggC1ggCgqIl2SInZ3txJ2d3d3d/c+585lzRpqhr/y/n/Wt8+9UF55Zc4gOSYmJjY2ti8pLi4uOjp6w4b4+PiNGz8kJCR83LQpKSkpMTExFTLssMDA7xmM+6VXrVrb2tVHWhi1a9Ck1aim3doP7BAwv7vnwh41mnVs7t9paGsbF+shVpZbRdP9hELbOrq6vFQKH3P19FRk0wHtR3dwncDCPp1a29hMXGpl+QgiFwlt0fF4vCgKk7l7uCqSTrpOCPfszUB2ULTFz89WiE6Xz5lBYdYFLpeRFkZG7GRA+AIK/fsMtXGZaG1laZeNh9I9Pl/MfhxDViqP7Ya3zqcQn0gHLa+B3SIhYRw+n5MBytYZUqqUrUYNILd27z0YIT7RxRoHRSLyPpxDFwVsWft1mFF8p1E7ZjKAgXgpPRSm0+ch44hFUNA2HR0cpdICn4mTCD0H1+jYHC/FL3M6204oVN6JX0alVTpICyRODnQNJ9AfL11KfuFx3OMTVjEKVJvZGDPAgoKC0tLSdu/OycnNTU9P70LLh0hbdBxkFU+wh7LlFdCZUKgtuMehTvAD1FpVuXKbNvTc1YWcSMxjnEAgBvXyzMyQkpfqJYNakfg8soaJoFDv7JWUe0Tt2FQyR1jNmoFQuFnL7e3nUGqodqyYwxFQZhoBRbWza9f+9jiL1ABUCsQ1okxNjfOhyF7UH4+WzF7MUvky6AgzNjZ+WrTDY+tj49GarVM5VMCohg0jFFBM2+T15HI5wf13grIZFNFSoNgeLK7HJL8PTIqIljT9lvproPgyD5ubLzanfQHaGn22FQoooW+VlHVelglYilPduo2YUqDE7qHBvCfLbgN2paczUqzRLSi5zGWdvb1nTx4X5jFsO8D6qUtaIHVCrIBSekuYLMzD0e2MVLJ3XiiRzs5On6DUzo+TycZ6OPbycngDl3xDBk1rgXQFlN4OWRi6YW7uJlUku/bNm0qlAjToGXE4aFJlJbz0DSbyFWjSrHPo3NwdqlaY9Fl6bG5I6KCr2aBROxx7uXmNMUF4SLrZNzgk9Cdo2EMcpLDfc7gzN/gJaJr0oJe7A8JaI3x2/fG9/Bc07qv7GPw2CKfchPW/QYvu4iCFPptBqyQHWHgUtOs1hcP7+bwHLbvBwFOgbdsZKAGtW0vgWtA+6ckKtc5KoQxJrq+UwH/dP4Q+M8xKesy5AAAAAElFTkSuQmCC" alt="">
          </span>
          <span class="better-settings__project-content">
            <span class="better-settings__project-title">插件沟通群</span>
            <span class="better-settings__project-repo">小黑盒群</span>
            <span class="better-settings__project-desc">交流使用问题、功能建议与插件动态</span>
          </span>
          <span class="better-settings__project-arrow" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M7 5h8v8M15 5 6 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
        </a>
        <a class="better-settings__project-link" href="https://github.com/k1m0206/better-XiaoHeiHe" target="_blank" rel="noopener noreferrer" aria-label="在 GitHub 查看 better-XiaoHeiHe 开源项目">
          <span class="better-settings__project-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.02c-3.22.7-3.9-1.36-3.9-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.57-.3-5.27-1.29-5.27-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.47.11-3.05 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.5 3.16-1.18 3.16-1.18.63 1.58.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.71 5.39-5.29 5.68.42.36.79 1.07.79 2.16v3.03c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .7Z"/>
            </svg>
          </span>
          <span class="better-settings__project-content">
            <span class="better-settings__project-title">开源项目</span>
            <span class="better-settings__project-repo">k1m0206/better-XiaoHeiHe</span>
            <span class="better-settings__project-desc">查看源码、提交反馈或参与贡献</span>
          </span>
          <span class="better-settings__project-arrow" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M7 5h8v8M15 5 6 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
        </a>
      </div>
    `;
  }

  function renderSettingsPanel() {
    const panel = document.querySelector(`.${SETTINGS_PANEL_CLASS}`);
    if (!panel) {
      return;
    }

    panel.innerHTML = `
      <div class="better-settings__tabs" role="tablist" aria-label="设置分类">
        <button class="better-settings__tab" type="button" role="tab" data-settings-tab="${SETTINGS_TABS.GENERAL}" aria-selected="${activeSettingsTab === SETTINGS_TABS.GENERAL ? "true" : "false"}">通用</button>
        <button class="better-settings__tab" type="button" role="tab" data-settings-tab="${SETTINGS_TABS.BLOCKED}" aria-selected="${activeSettingsTab === SETTINGS_TABS.BLOCKED ? "true" : "false"}">屏蔽</button>
        <button class="better-settings__tab" type="button" role="tab" data-settings-tab="${SETTINGS_TABS.AI}" aria-selected="${activeSettingsTab === SETTINGS_TABS.AI ? "true" : "false"}">AI 总结</button>
      </div>
      ${activeSettingsTab === SETTINGS_TABS.AI
        ? renderAiSettingsPanelContent()
        : (activeSettingsTab === SETTINGS_TABS.GENERAL
          ? renderFeedLayoutSettingsPanelContent()
          : renderBlockedSettingsPanelContent())}
    `;
    if (activeSettingsTab === SETTINGS_TABS.GENERAL) {
      bindFeedLayoutRangeInputs(panel);
    }
    syncSettingsAutoHeightTextareas(panel);
    if (activeSettingsTab === SETTINGS_TABS.AI) {
      syncAiConnectionDot("ai", aiSettings);
      loadCachedAiModelOptions(panel);
    }
    repositionSettingsPanelIfOpen();
  }

  // END src\content\settings-shell.js
  // BEGIN src\content\ai-settings-actions.js
// AI 设置测试、模型列表和表单保存。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function testAiSettingsFromPanel(panel, button) {
    saveAiSettingsFromPanel(panel);
    const status = panel.querySelector(".better-settings__message");
    const settings = getAiSettingsFormValues(panel);
    if (!settings.baseUrl || !settings.model) {
      if (status) {
        status.textContent = "请先填写 Base URL 和模型";
        status.style.color = "#d33b4a";
      }
      setAiConnectionStatus("ai", "error", settings);
      return;
    }

    if (button) {
      button.disabled = true;
    }
    if (status) {
      status.textContent = "测试中...";
      status.style.color = "#8a9299";
    }

    window.setTimeout(() => {
      requestAiChat([{ role: "user", content: "请回复 OK" }], 0).then(() => {
        if (status) {
          status.textContent = "连接成功";
          status.style.color = "#0b806f";
        }
        setAiConnectionStatus("ai", "ok", aiSettings);
      }).catch((error) => {
        if (status) {
          status.textContent = error?.message || "连接失败";
          status.style.color = "#d33b4a";
        }
        setAiConnectionStatus("ai", "error", aiSettings);
      }).finally(() => {
        if (button) {
          button.disabled = false;
        }
      });
    }, 0);
  }

  function requestAiModelList(settings, options = {}) {
    const requestId = `models-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return new Promise((resolve, reject) => {
      const timeoutId = window.setTimeout(() => {
        window.removeEventListener(AI_MODEL_LIST_RESPONSE_EVENT, handleResponse);
        reject(new Error("模型列表拉取超时"));
      }, 30000);

      function handleResponse(event) {
        const detail = parseEventDetail(event.detail);
        if (detail.id !== requestId) {
          return;
        }

        window.clearTimeout(timeoutId);
        window.removeEventListener(AI_MODEL_LIST_RESPONSE_EVENT, handleResponse);
        if (!detail.ok) {
          reject(new Error(detail.error || "模型列表拉取失败"));
          return;
        }
        resolve(Array.isArray(detail.models) ? detail.models : []);
      }

      window.addEventListener(AI_MODEL_LIST_RESPONSE_EVENT, handleResponse);
      window.dispatchEvent(new CustomEvent(AI_MODEL_LIST_REQUEST_EVENT, {
        detail: JSON.stringify({
          id: requestId,
          settings,
          cacheOnly: options.cacheOnly === true
        })
      }));
    });
  }

  function fillAiModelOptions(panel, models) {
    const normalizedModels = [...new Set((Array.isArray(models) ? models : [])
      .map((model) => String(model || "").trim())
      .filter(Boolean))];
    const modelMenu = panel.querySelector(".better-settings__ai-model-menu");
    const modelDropdown = panel.querySelector(".better-settings__ai-model-dropdown");
    if (!modelMenu || !modelDropdown) {
      return;
    }

    modelDropdown.disabled = !normalizedModels.length;
    closeAiModelMenu(panel);
    modelMenu.innerHTML = normalizedModels.map((model) => `
      <button class="better-settings__ai-model-option" type="button" role="option" data-model="${escapeHtml(model)}" title="${escapeHtml(model)}">${escapeHtml(model)}</button>
    `).join("");
    syncAiModelSelect(panel);
  }

  function closeAiModelMenu(panel) {
    const modelMenu = panel.querySelector(".better-settings__ai-model-menu");
    const modelDropdown = panel.querySelector(".better-settings__ai-model-dropdown");
    if (modelMenu) {
      modelMenu.hidden = true;
      setAiModelMenuOpenState(modelMenu, false);
    }
    if (modelDropdown) {
      modelDropdown.setAttribute("aria-expanded", "false");
    }
  }

  function setAiModelMenuOpenState(modelMenu, isOpen) {
    const combobox = modelMenu?.closest(".better-settings__ai-model-combobox");
    combobox?.classList.toggle("is-open", isOpen);
    combobox?.closest(".better-settings__field")?.classList.toggle("is-model-menu-open", isOpen);
    combobox?.closest(".better-settings__collapsible-section")?.classList.toggle("is-model-menu-open", isOpen);
  }

  function filterAiModelMenu(modelMenu, keyword) {
    if (!modelMenu) {
      return 0;
    }

    const normalizedKeyword = String(keyword || "").trim().toLocaleLowerCase();
    let visibleCount = 0;
    modelMenu.querySelectorAll(".better-settings__ai-model-option").forEach((option) => {
      const matches = !normalizedKeyword || String(option.dataset.model || "").toLocaleLowerCase().includes(normalizedKeyword);
      option.hidden = !matches;
      if (matches) {
        visibleCount += 1;
      }
    });

    let emptyMessage = modelMenu.querySelector(".better-settings__ai-model-empty");
    if (!emptyMessage) {
      emptyMessage = document.createElement("div");
      emptyMessage.className = "better-settings__ai-model-empty";
      emptyMessage.textContent = "没有匹配的模型";
      modelMenu.appendChild(emptyMessage);
    }
    emptyMessage.hidden = visibleCount > 0;
    return visibleCount;
  }

  function openAiModelMenu(modelMenu, modelDropdown, keyword = "") {
    if (!modelMenu || !modelDropdown || modelDropdown.disabled) {
      return;
    }

    filterAiModelMenu(modelMenu, keyword);
    modelMenu.hidden = false;
    modelDropdown.setAttribute("aria-expanded", "true");
    setAiModelMenuOpenState(modelMenu, true);
  }

  function toggleAiModelMenu(panel) {
    const modelMenu = panel.querySelector(".better-settings__ai-model-menu");
    const modelDropdown = panel.querySelector(".better-settings__ai-model-dropdown");
    if (!modelMenu || !modelDropdown || modelDropdown.disabled) {
      return;
    }

    const shouldOpen = modelMenu.hidden;
    if (shouldOpen) {
      openAiModelMenu(modelMenu, modelDropdown);
    } else {
      closeAiModelMenu(panel);
    }
  }

  function filterAiModelOptionsFromInput(panel, input) {
    const modelMenu = panel.querySelector(".better-settings__ai-model-menu");
    const modelDropdown = panel.querySelector(".better-settings__ai-model-dropdown");
    openAiModelMenu(modelMenu, modelDropdown, input?.value);
  }

  function syncAiModelSelect(panel) {
    const value = panel.querySelector(".better-settings__ai-model")?.value?.trim() || "";
    panel.querySelectorAll(".better-settings__ai-model-option").forEach((option) => {
      const isSelected = option.dataset.model === value;
      option.classList.toggle("is-selected", isSelected);
      option.setAttribute("aria-selected", isSelected ? "true" : "false");
    });
  }

  function fetchAiModelsFromPanel(panel, button) {
    saveAiSettingsFromPanel(panel);
    const status = panel.querySelector(".better-settings__message");
    const settings = getAiSettingsFormValues(panel);
    if (!settings.baseUrl) {
      if (status) {
        status.textContent = "请先填写 Base URL";
        status.style.color = "#d33b4a";
      }
      return;
    }

    if (button) {
      button.disabled = true;
    }
    if (status) {
      status.textContent = "正在拉取模型...";
      status.style.color = "#8a9299";
    }

    requestAiModelList(settings).then((models) => {
      fillAiModelOptions(panel, models);
      if (status) {
        status.textContent = models.length ? `已拉取 ${models.length} 个模型` : "未返回可用模型，可手动填写";
        status.style.color = "#0b806f";
      }
    }).catch((error) => {
      if (status) {
        status.textContent = error?.message || "模型列表拉取失败";
        status.style.color = "#d33b4a";
      }
    }).finally(() => {
      if (button) {
        button.disabled = false;
      }
    });
  }

  function loadCachedAiModelOptions(panel) {
    const settings = getAiSettingsFormValues(panel);
    requestAiModelList(settings, { cacheOnly: true }).then((models) => {
      fillAiModelOptions(panel, models);
    }).catch(() => {
      fillAiModelOptions(panel, []);
    });
  }

  function syncAiProviderDefaultBaseUrl(panel) {
    const providerInput = panel.querySelector(".better-settings__ai-provider");
    const baseUrlInput = panel.querySelector(".better-settings__ai-base-url");
    if (!providerInput || !baseUrlInput) {
      return;
    }

    const nextProvider = Object.values(AI_PROVIDERS).includes(providerInput.value) ? providerInput.value : DEFAULT_AI_PROVIDER;
    const defaultBaseUrls = Object.values(AI_PROVIDER_DEFAULT_BASE_URLS);
    const currentBaseUrl = baseUrlInput.value.replace(/\/+$/, "");
    if (!currentBaseUrl || defaultBaseUrls.includes(currentBaseUrl)) {
      baseUrlInput.value = AI_PROVIDER_DEFAULT_BASE_URLS[nextProvider] || "";
    }
    fillAiModelOptions(panel, []);
    saveAiSettingsFromPanel(panel);
    loadCachedAiModelOptions(panel);
  }

  // END src\content\ai-settings-actions.js
  // BEGIN src\content\settings-mount.js
// 设置面板挂载、关闭、定位和外部事件绑定。
// 本文件由上一级模块继续等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function syncFeedLayoutRangeInput(panel, range) {
    const isTotalWidth = range.matches(".better-settings__layout-total-range");
    feedLayoutSettings = normalizeFeedLayoutSettings({
      ...feedLayoutSettings,
      ...(isTotalWidth
        ? { totalWidth: range.value }
        : { postWidth: range.value })
    });
    const layout = feedLayoutSettings;
    const totalValue = panel.querySelector(".better-settings__layout-total-value");
    const ratioValue = panel.querySelector(".better-settings__layout-ratio-value");
    const preview = panel.querySelector(".better-settings__layout-preview");
    if (totalValue) {
      totalValue.textContent = `${layout.totalWidth}%`;
    }
    if (ratioValue) {
      ratioValue.textContent = `帖子 ${layout.postWidth}% · 评论 ${100 - layout.postWidth}%`;
    }
    if (preview) {
      preview.style.setProperty("--better-layout-preview-total", `${layout.totalWidth}%`);
      preview.style.setProperty("--better-layout-preview-post", `${layout.postWidth}%`);
      preview.style.setProperty("--better-layout-preview-comment", `${100 - layout.postWidth}%`);
    }
    if (!feedLayoutPreviewFrame) {
      feedLayoutPreviewFrame = window.requestAnimationFrame(() => {
        feedLayoutPreviewFrame = 0;
        applyFeedLayoutSettings();
      });
    }
  }

  function bindFeedLayoutRangeInputs(panel) {
    panel.querySelectorAll(".better-settings__layout-total-range, .better-settings__layout-post-range").forEach((range) => {
      range.addEventListener("input", () => syncFeedLayoutRangeInput(panel, range));
    });
  }

  function ensureSettingsPanel() {
    let panel = document.querySelector(`.${SETTINGS_PANEL_CLASS}`);
    if (panel) {
      return panel;
    }

    panel = document.createElement("div");
    panel.className = SETTINGS_PANEL_CLASS;
    panel.hidden = true;
    panel.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!(event.target instanceof Element)) {
        return;
      }

      const secretToggleButton = event.target.closest(".better-settings__secret-toggle");
      if (secretToggleButton && panel.contains(secretToggleButton)) {
        toggleSecretInputFromPanel(panel, secretToggleButton);
        return;
      }

      const removeButton = event.target.closest(".better-settings__remove");
      if (removeButton && panel.contains(removeButton)) {
        removeBlockedKeyword(removeButton.dataset.keyword, removeButton.dataset.scope);
        return;
      }

      const settingsTab = event.target.closest(".better-settings__tab");
      if (settingsTab && panel.contains(settingsTab)) {
        setActiveSettingsTab(settingsTab.dataset.settingsTab);
        panel.querySelector(".better-settings__input, .better-settings__ai-base-url")?.focus();
        return;
      }

      const blockedScopeTab = event.target.closest(".better-settings__scope-tab");
      if (blockedScopeTab && panel.contains(blockedScopeTab)) {
        setActiveBlockedKeywordScope(blockedScopeTab.dataset.blockedScope);
        panel.querySelector(".better-settings__input")?.focus();
        return;
      }

      const layoutResetButton = event.target.closest(".better-settings__layout-reset");
      if (layoutResetButton && panel.contains(layoutResetButton)) {
        updateFeedLayoutSetting(DEFAULT_FEED_LAYOUT, {
          render: true
        });
        return;
      }

      const hotSearchToggleButton = event.target.closest(".better-settings__hot-search-toggle");
      if (hotSearchToggleButton && panel.contains(hotSearchToggleButton)) {
        setHotSearchDisabled(!hotSearchDisabled);
        return;
      }

      const similarContentToggleButton = event.target.closest(".better-settings__similar-content-toggle");
      if (similarContentToggleButton && panel.contains(similarContentToggleButton)) {
        setSimilarContentDisabled(!similarContentDisabled);
        return;
      }

      const recommendedCommunitiesToggleButton = event.target.closest(".better-settings__recommended-communities-toggle");
      if (recommendedCommunitiesToggleButton && panel.contains(recommendedCommunitiesToggleButton)) {
        setRecommendedCommunitiesDisabled(!recommendedCommunitiesDisabled);
        return;
      }

      const resetPromptButton = event.target.closest(".better-settings__ai-reset-prompt");
      if (resetPromptButton && panel.contains(resetPromptButton)) {
        const promptInput = panel.querySelector(".better-settings__ai-summary-prompt");
        if (promptInput) {
          promptInput.value = DEFAULT_SUMMARY_PROMPT;
          syncAutoHeightTextarea(promptInput);
          const promptCount = panel.querySelector(".better-settings__ai-prompt-count");
          if (promptCount) {
            promptCount.textContent = `${Array.from(DEFAULT_SUMMARY_PROMPT).length} 字`;
          }
        }
        saveAiSettingsFromPanel(panel);
        return;
      }

      const testButton = event.target.closest(".better-settings__ai-test");
      if (testButton && panel.contains(testButton)) {
        testAiSettingsFromPanel(panel, testButton);
      }

      const fetchModelsButton = event.target.closest(".better-settings__ai-fetch-models");
      if (fetchModelsButton && panel.contains(fetchModelsButton)) {
        fetchAiModelsFromPanel(panel, fetchModelsButton);
        return;
      }

      const modelDropdown = event.target.closest(".better-settings__ai-model-dropdown");
      if (modelDropdown && panel.contains(modelDropdown)) {
        toggleAiModelMenu(panel);
        return;
      }

      const modelOption = event.target.closest(".better-settings__ai-model-option");
      if (modelOption && panel.contains(modelOption)) {
        const modelInput = panel.querySelector(".better-settings__ai-model");
        if (modelInput && modelOption.dataset.model) {
          modelInput.value = modelOption.dataset.model;
          syncAiModelSelect(panel);
          closeAiModelMenu(panel);
          saveAiSettingsFromPanel(panel);
          syncAiConnectionDot("ai", getAiSettingsFormValues(panel));
        }
        return;
      }

      closeAiModelMenu(panel);
    });
    panel.addEventListener("toggle", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }
      const connectionConfig = event.target.closest("[data-connection-config]");
      if (connectionConfig) {
        setConnectionConfigOpen(connectionConfig.open);
        return;
      }
      const aiPromptSection = event.target.closest("[data-ai-prompt-section]");
      if (aiPromptSection) {
        uiState = normalizeUiState({ ...uiState, aiPromptSettingsOpen: aiPromptSection.open });
        persistUiState();
        if (aiPromptSection.open) {
          window.requestAnimationFrame(() => {
            syncAutoHeightTextarea(aiPromptSection.querySelector(".better-settings__ai-summary-prompt"));
            repositionSettingsPanelIfOpen();
          });
        }
        return;
      }
    }, true);
    panel.addEventListener("input", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      if (event.target.matches(".better-settings__level-range")) {
        updateLevelFilter(event.target.dataset.scope, {
          maxLevel: event.target.value
        }, {
          render: false,
          refresh: false,
          persist: false
        });
        const scope = normalizeBlockedKeywordScope(event.target.dataset.scope);
        const valueLabel = panel.querySelector(".better-settings__level-value");
        if (valueLabel) {
          valueLabel.textContent = `展示 ${getLevelFilterLabel(Number.parseInt(event.target.value, 10) || LEVEL_FILTER_MIN)} 及以上${BLOCKED_KEYWORD_SCOPE_LABELS[scope]}`;
        }
      }

      if (event.target.matches(".better-settings__ai-base-url, .better-settings__ai-model, .better-settings__ai-api-key, .better-settings__ai-summary-prompt")) {
        if (event.target.matches(".better-settings__ai-summary-prompt")) {
          syncAutoHeightTextarea(event.target);
          const promptCount = panel.querySelector(".better-settings__ai-prompt-count");
          if (promptCount) {
            promptCount.textContent = `${Array.from(event.target.value).length} 字`;
          }
          repositionSettingsPanelIfOpen();
        }
        if (event.target.matches(".better-settings__ai-model")) {
          syncAiModelSelect(panel);
          filterAiModelOptionsFromInput(panel, event.target);
        }
        saveAiSettingsFromPanel(panel);
      }

    });
    panel.addEventListener("change", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      if (event.target.matches(".better-settings__ai-enabled, .better-settings__ai-allow-emoji, .better-settings__ai-auto-popup")) {
        saveAiSettingsFromPanel(panel);
        return;
      }

      if (event.target.matches(".better-settings__layout-total-range, .better-settings__layout-post-range")) {
        const isTotalWidth = event.target.matches(".better-settings__layout-total-range");
        updateFeedLayoutSetting(isTotalWidth
          ? { totalWidth: event.target.value }
          : { postWidth: event.target.value });
        return;
      }

      if (event.target.matches(".better-settings__ai-provider")) {
        syncAiProviderDefaultBaseUrl(panel);
        return;
      }

      if (event.target.matches(".better-settings__ai-base-url")) {
        loadCachedAiModelOptions(panel);
        return;
      }

      if (event.target.matches(".better-settings__level-enabled")) {
        const scope = normalizeBlockedKeywordScope(event.target.dataset.scope);
        const enabled = event.target.checked;
        updateLevelFilter(scope, {
          enabled
        }, {
          render: false
        });
        const toggle = event.target.closest(".better-settings__ai-master-toggle");
        const status = toggle?.querySelector(".better-settings__ai-status");
        if (status) {
          status.textContent = enabled ? "已开启" : "未开启";
          status.classList.toggle("is-on", enabled);
        }
        if (toggle) {
          toggle.title = `${enabled ? "关闭" : "开启"}${BLOCKED_KEYWORD_SCOPE_LABELS[scope]}等级过滤`;
        }
        return;
      }

      if (event.target.matches(".better-settings__video-posts-toggle")) {
        setVideoPostsBlocked(event.target.checked);
        return;
      }

      if (event.target.matches(".better-settings__level-range")) {
        updateLevelFilter(event.target.dataset.scope, {
          maxLevel: event.target.value
        }, {
          render: false,
          refresh: false
        });
        scheduleKeywordFiltersRefresh();
      }
    });
    panel.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = panel.querySelector(".better-settings__input");
      if (!input) {
        return;
      }

      addBlockedKeyword(input.value, activeBlockedKeywordScope);
      input.value = "";
      input.focus();
    });
    document.body.appendChild(panel);
    renderSettingsPanel();
    return panel;
  }

  function closeSettingsPanel() {
    const panel = document.querySelector(`.${SETTINGS_PANEL_CLASS}`);
    const button = document.querySelector(`.${SETTINGS_ENTRY_CLASS}`);
    if (panel) {
      panel.hidden = true;
    }
    button?.setAttribute("aria-expanded", "false");
  }

  function bindSettingsPanelOutsideClick() {
    if (settingsPanelOutsideClickBound) {
      return;
    }

    settingsPanelOutsideClickBound = true;
    document.addEventListener("pointerdown", (event) => {
      const panel = document.querySelector(`.${SETTINGS_PANEL_CLASS}`);
      if (!panel || panel.hidden || !(event.target instanceof Element)) {
        return;
      }

      if (
        event.target.closest(`.${SETTINGS_PANEL_CLASS}`)
        || event.target.closest(`.${SETTINGS_ENTRY_CLASS}`)
      ) {
        return;
      }

      closeSettingsPanel();
    }, true);
  }

  function bindSettingsPanelResizeSync() {
    if (window.__betterXiaoheiheSettingsResizeBound) {
      return;
    }

    window.__betterXiaoheiheSettingsResizeBound = true;
    window.addEventListener("resize", repositionSettingsPanelIfOpen);
  }

  function toggleSettingsPanel(button) {
    const panel = ensureSettingsPanel();
    const isOpening = panel.hidden;
    panel.hidden = !isOpening;
    button.setAttribute("aria-expanded", String(isOpening));
    if (isOpening) {
      renderSettingsPanel();
      positionSettingsPanel(panel, button);
      panel.querySelector(".better-settings__input")?.focus();
      bindSettingsPanelOutsideClick();
      bindSettingsPanelResizeSync();
    }
  }

  function openSettingsPanelTab(tab) {
    const blockedScopes = [SETTINGS_TABS.FEED, SETTINGS_TABS.COMMENT];
    const standaloneTabs = [
      SETTINGS_TABS.BLOCKED,
      SETTINGS_TABS.GENERAL,
      SETTINGS_TABS.AI
    ];
    if (blockedScopes.includes(tab)) {
      activeBlockedKeywordScope = normalizeBlockedKeywordScope(tab);
      activeSettingsTab = SETTINGS_TABS.BLOCKED;
    } else {
      activeSettingsTab = standaloneTabs.includes(tab) ? tab : SETTINGS_TABS.GENERAL;
    }
    const button = document.querySelector(`.${SETTINGS_ENTRY_CLASS}`);
    if (!button) {
      return;
    }

    const panel = ensureSettingsPanel();
    panel.hidden = false;
    button.setAttribute("aria-expanded", "true");
    renderSettingsPanel();
    positionSettingsPanel(panel, button);
    panel.querySelector(activeSettingsTab === SETTINGS_TABS.AI ? ".better-settings__ai-base-url" : (activeSettingsTab === SETTINGS_TABS.GENERAL ? ".better-settings__layout-total-range" : ".better-settings__input"))?.focus();
    bindSettingsPanelOutsideClick();
    bindSettingsPanelResizeSync();
  }

  function handleOpenPageSettings(event) {
    const detail = parseEventDetail(event?.detail);
    ensureSettingsEntry();
    openSettingsPanelTab(detail.tab || SETTINGS_TABS.GENERAL);
  }

  // END src\content\settings-mount.js
  // BEGIN src\content\favorite-browser.js
// 收藏帖子列表、分页与搜索。
// 本文件由 scripts/build-source-bundles.ps1 拼入 src/content.js，请勿直接修改生成文件。
  // ---------------------------------------------------------------------------
  // 收藏夹适配层
  //
  // 已知事实：项目里唯一有证据的收藏接口是 FAVOUR_LIST_API_PATH（/bbs/web/profile/favours），
  // 现有实现只从中读取帖子数组，仓库内没有任何“收藏夹分组”响应样本。
  // 因此这里不猜测请求参数、也不把帖子伪造成多个分组：
  //   1. 若响应里真的出现了收藏夹数组，就按下面这组候选键名读取分组；
  //   2. 若响应里没有分组信息，就退回到唯一的“全部收藏”分组，并在弹层里说明原因；
  //   3. 需要接入真实分组接口时，只要替换 loadFavoriteFolders()/loadFavoriteItems() 即可。
  // ---------------------------------------------------------------------------
  const FAVORITE_FOLDER_CONTAINER_KEYS = [
    "folders",
    "folder_list",
    "favour_folders",
    "favourite_folders",
    "favour_tags",
    "favourite_tags",
    "groups",
    "group_list",
    "collections",
    "collection_list",
    "categories",
    "cate",
    "tags"
  ];
  const FAVORITE_FOLDER_FIELD_KEYS = {
    id: [
      "id",
      "folder_id",
      "folderid",
      "group_id",
      "groupid",
      "tag_id",
      "tagid",
      "favour_id",
      "favourite_id",
      "collection_id",
      "cate_id",
      "cid"
    ],
    name: [
      "name",
      "title",
      "folder_name",
      "group_name",
      "tag_name",
      "favour_name",
      "favourite_name",
      "collection_name",
      "cate_name",
      "label"
    ],
    count: [
      "count",
      "num",
      "link_num",
      "link_count",
      "total",
      "total_count",
      "favour_num",
      "item_count"
    ]
  };

  function readFirstScalarField(source, keys) {
    if (!source || typeof source !== "object") {
      return "";
    }

    for (const key of keys) {
      const value = source[key];
      if (value === undefined || value === null || value === "" || typeof value === "object" || typeof value === "boolean") {
        continue;
      }
      const text = String(value).trim();
      if (text) {
        return text;
      }
    }

    return "";
  }

  function readFirstNumberField(source, keys) {
    if (!source || typeof source !== "object") {
      return 0;
    }

    for (const key of keys) {
      const value = Number(source[key]);
      if (Number.isFinite(value) && value >= 0) {
        return value;
      }
    }

    return 0;
  }

  function getFavouritePostLinkId(item) {
    return String(item?.linkid || item?.link_id || item?.id || item?.link?.linkid || item?.link?.id || "").trim();
  }

  function getFavouritePostAuthor(item) {
    const author = item?.user || item?.author || item?.link_user || item?.link?.user || item?.link?.author || {};
    return String(
      item?.username
      || item?.user_name
      || item?.nickname
      || item?.link_user
      || item?.author_name
      || item?.link_user_name
      || author?.username
      || author?.user_name
      || author?.nickname
      || author?.name
      || ""
    ).trim();
  }

  function getFavouritePostAuthorId(item) {
    const author = item?.user || item?.author || item?.link_user || item?.link?.user || item?.link?.author || {};
    return String(
      getUserProfileId(author)
      || item?.userid
      || item?.user_id
      || item?.author_id
      || item?.link_user_id
      || ""
    ).trim();
  }

  function getFavouritePostAuthorAvatar(item) {
    const author = item?.user || item?.author || item?.link_user || item?.link?.user || item?.link?.author || {};
    return String(
      item?.avatar
      || item?.avartar
      || item?.author_avatar
      || item?.link_user_avatar
      || author?.avatar
      || author?.avartar
      || author?.avatar_url
      || author?.avatarUrl
      || ""
    ).trim();
  }

  function getFavouritePostAuthorLevel(item) {
    const author = item?.user || item?.author || item?.link_user || item?.link?.user || item?.link?.author || {};
    const level = normalizeUserLevel(
      item?.level
      || item?.user_level
      || item?.author_level
      || item?.link_user_level
      || author?.level_info?.level
      || author?.level
      || author?.user_level
      || ""
    );
    return level ? `Lv.${level}` : "";
  }

  function getFavoriteItemFolderRef(raw) {
    const nested = [raw?.folder, raw?.group, raw?.collection, raw?.cate]
      .find((value) => value && typeof value === "object" && !Array.isArray(value));
    return {
      id: readFirstScalarField(nested, FAVORITE_FOLDER_FIELD_KEYS.id)
        || readFirstScalarField(raw, ["folder_id", "folderid", "group_id", "groupid", "favour_id", "favourite_id", "collection_id", "cate_id"]),
      name: readFirstScalarField(nested, FAVORITE_FOLDER_FIELD_KEYS.name)
        || readFirstScalarField(raw, ["folder_name", "group_name", "favour_name", "favourite_name", "collection_name", "cate_name"])
    };
  }

  function normalizeFavoriteItem(raw) {
    const id = getFavouritePostLinkId(raw);
    if (!id || !LINK_ID_REGEXP.test(id)) {
      return null;
    }

    const folderRef = getFavoriteItemFolderRef(raw);
    const topic = Array.isArray(raw?.topics) ? raw.topics[0] : raw?.topic;
    const author = getFavouritePostAuthor(raw);
    const images = Array.isArray(raw?.imgs) ? raw.imgs.filter(Boolean) : [];
    const thumbnails = Array.isArray(raw?.thumbs) ? raw.thumbs.filter(Boolean) : [];
    return {
      id,
      folderId: folderRef.id,
      folderName: folderRef.name,
      title: truncateText(String(raw?.title || raw?.link?.title || "").trim(), 120),
      description: truncateText(stripMessageHtml(raw?.description || raw?.desc || raw?.link?.description || ""), 160),
      author: truncateText(author, 40),
      authorId: getFavouritePostAuthorId(raw),
      authorAvatar: getFavouritePostAuthorAvatar(raw),
      authorAvatarFallback: Array.from(author || "作")[0] || "作",
      authorLevel: getFavouritePostAuthorLevel(raw),
      topicName: truncateText(String(topic?.name || ""), 40),
      topicIcon: String(topic?.pic_url || topic?.icon || ""),
      thumbnailUrl: String(thumbnails[0] || images[0] || ""),
      imageCount: Math.max(thumbnails.length, images.length),
      imageUrls: images.length ? images : thumbnails,
      timestamp: Number(raw?.create_at || raw?.created_at || raw?.time || 0) || 0,
      awardCount: Number(raw?.link_award_num || raw?.up || raw?.support_num || 0) || 0,
      commentCount: Number(raw?.comment_num || raw?.reply_num || 0) || 0,
      schemaVersion: FAVORITE_SCHEMA_VERSION
    };
  }

  // 判断一个对象是否“像帖子”。注意不能用通用的 id 字段判断，
  // 因为收藏夹自身也可能带 id，而帖子一定带 linkid 或 user/评论数等字段。
  function looksLikeFavoritePost(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return false;
    }
    return Boolean(
      raw.linkid
      || raw.link_id
      || raw.link?.linkid
      || raw.link?.id
      || raw.user
      || raw.link_user
      || raw.comment_num
      || raw.link_award_num
      || (raw.link && typeof raw.link === "object")
    );
  }

  function looksLikeFavoriteFolder(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return false;
    }
    if (looksLikeFavoritePost(raw)) {
      return false;
    }
    return Boolean(
      readFirstScalarField(raw, FAVORITE_FOLDER_FIELD_KEYS.id)
      && readFirstScalarField(raw, FAVORITE_FOLDER_FIELD_KEYS.name)
    );
  }

  function normalizeFavoriteFolder(raw, index = 0) {
    if (!looksLikeFavoriteFolder(raw)) {
      return null;
    }

    return {
      id: readFirstScalarField(raw, FAVORITE_FOLDER_FIELD_KEYS.id),
      name: truncateText(readFirstScalarField(raw, FAVORITE_FOLDER_FIELD_KEYS.name), 40),
      count: readFirstNumberField(raw, FAVORITE_FOLDER_FIELD_KEYS.count),
      sortIndex: Math.max(0, Number(index) || 0),
      source: "server",
      schemaVersion: FAVORITE_SCHEMA_VERSION
    };
  }

  // 从收藏响应里找出真正的收藏夹数组；找不到时返回空数组（调用方会退回“全部收藏”）。
  function detectFavoriteFoldersFromPayload(data) {
    const roots = [data?.result, data?.result?.data, data?.data]
      .filter((root) => root && typeof root === "object" && !Array.isArray(root));
    const seenIds = new Set();
    const folders = [];

    const collect = (list) => {
      if (!Array.isArray(list) || !list.length || !list.every((item) => looksLikeFavoriteFolder(item))) {
        return false;
      }
      list.forEach((item) => {
        const folder = normalizeFavoriteFolder(item, folders.length);
        if (!folder || seenIds.has(folder.id)) {
          return;
        }
        seenIds.add(folder.id);
        folders.push(folder);
      });
      return true;
    };

    for (const root of roots) {
      for (const key of FAVORITE_FOLDER_CONTAINER_KEYS) {
        if (collect(root[key])) {
          return folders;
        }
      }
      for (const value of Object.values(root)) {
        if (Array.isArray(value) && collect(value)) {
          return folders;
        }
      }
    }

    return folders;
  }

  function buildFavoriteFolderList(items, serverFolders, total) {
    const folders = Array.isArray(serverFolders) ? serverFolders : [];
    return [
      {
        id: FAVORITE_ALL_FOLDER_ID,
        name: "全部收藏",
        count: Math.max(Number(total) || 0, favoriteItemStore.items.length),
        sortIndex: 0,
        source: "virtual",
        schemaVersion: FAVORITE_SCHEMA_VERSION
      },
      ...folders
    ];
  }

  function fetchFavoritePage(options = {}) {
    const limit = Math.max(1, Number(options.limit) || FAVORITE_PAGE_LIMIT);
    return runAfterIdentityCookiesRestored(() => fetch(buildFavourListApiUrl({
      offset: Math.max(0, Number(options.offset) || 0),
      limit
    }), {
      credentials: "include",
      headers: {
        accept: "application/json"
      }
    })).then((response) => {
      if (!response.ok) {
        throw new Error(`收藏查询失败（HTTP ${response.status}）`);
      }
      return response.json();
    }).then((data) => {
      if (data?.status !== "ok") {
        throw new Error(data?.message || data?.msg || data?.error || "收藏查询失败");
      }
      const rawItems = data?.result?.links || data?.result?.list || data?.result || data?.links || [];
      const list = Array.isArray(rawItems) ? rawItems : [];
      return {
        items: list.map((item) => normalizeFavoriteItem(item)).filter(Boolean),
        rawCount: list.length,
        folders: detectFavoriteFoldersFromPayload(data),
        hasMore: list.length >= limit,
        total: readFirstNumberField(data?.result, ["total", "count", "link_num", "total_count"])
      };
    });
  }

  function readFavouriteMutationError(data, fallback) {
    const message = data?.msg || data?.message || data?.error;
    return typeof message === "string" && message.trim() ? message.trim() : fallback;
  }

  // 收藏与取消收藏共用 /bbs/app/link/favour：
  // favour_type=2 表示收藏，favour=1 收藏、favour=0 取消。
  function requestFavouriteToggle(linkId, favour) {
    const id = String(linkId || "").trim();
    if (!id) {
      return Promise.reject(new Error("缺少帖子 ID"));
    }

    return runAfterIdentityCookiesRestored(() => fetch(buildFavourToggleApiUrl(), {
      method: "POST",
      credentials: "include",
      headers: {
        accept: "application/json",
        "content-type": "application/x-www-form-urlencoded;charset=utf-8"
      },
      body: new URLSearchParams({
        favour_type: "2",
        link_id: id,
        favour: favour ? "1" : "0"
      }).toString()
    })).then((response) => response.json().catch(() => null).then((data) => {
      if (!response.ok) {
        throw new Error(readFavouriteMutationError(data, `收藏操作失败（HTTP ${response.status}）`));
      }
      if (data?.status !== "ok") {
        throw new Error(readFavouriteMutationError(data, "收藏操作失败"));
      }
      return data;
    }));
  }

  function loadFavoriteFolders(options = {}) {
    if (favoriteFoldersCache && options.force !== true) {
      return Promise.resolve(favoriteFoldersCache);
    }

    return fetchFavoritePage({ offset: 0, limit: FAVORITE_PAGE_LIMIT }).then((page) => {
      if (!favoriteItemStore.complete) {
        mergeFavoriteItems(page.items);
        favoriteItemStore.offset = Math.max(favoriteItemStore.offset, page.rawCount);
        if (!page.hasMore || !page.rawCount || !page.items.length) {
          favoriteItemStore.complete = true;
        }
      }
      const folders = buildFavoriteFolderList(page.items, page.folders, page.total);
      favoriteFoldersCache = folders;
      return folders;
    });
  }

  function mergeFavoriteItems(items) {
    const seen = new Set(favoriteItemStore.items.map((item) => item.id));
    (Array.isArray(items) ? items : []).forEach((item) => {
      if (!item || seen.has(item.id)) {
        return;
      }
      seen.add(item.id);
      favoriteItemStore.items.push(item);
    });

    if (favoriteItemStore.items.length >= FAVORITE_MAX_ITEMS) {
      // 达到本地缓存上限后不再翻页，搜索范围以已缓存的帖子为准。
      favoriteItemStore.items = favoriteItemStore.items.slice(0, FAVORITE_MAX_ITEMS);
      favoriteItemStore.truncatedByLimit = true;
      favoriteItemStore.complete = true;
    }
  }

  function ensureAllFavoriteItems() {
    if (favoriteItemStore.complete) {
      return Promise.resolve(favoriteItemStore);
    }
    if (favoriteInitialItemsPromise) {
      return favoriteInitialItemsPromise.then(() => ensureAllFavoriteItems());
    }
    if (favoriteAllItemsPromise) {
      return favoriteAllItemsPromise;
    }

    favoriteItemStore.loading = true;
    favoriteAllItemsPromise = Promise.resolve().then(async () => {
      try {
        for (let page = 0; page < FAVORITE_MAX_PAGES; page += 1) {
          if (favoriteItemStore.complete) {
            break;
          }
          const payload = await fetchFavoritePage({
            offset: favoriteItemStore.offset,
            limit: FAVORITE_PAGE_LIMIT
          });
          mergeFavoriteItems(payload.items);
          favoriteItemStore.offset += payload.rawCount;
          if (!payload.hasMore || !payload.items.length) {
            favoriteItemStore.complete = true;
            break;
          }
        }
      } finally {
        favoriteItemStore.loading = false;
        favoriteAllItemsPromise = null;
      }
      return favoriteItemStore;
    });

    return favoriteAllItemsPromise;
  }

  function loadFavoriteItemsThroughPage(pageCount) {
    if (favoriteInitialItemsPromise) {
      return favoriteInitialItemsPromise;
    }

    const targetOffset = Math.max(1, Number(pageCount) || 1) * FAVORITE_PAGE_LIMIT;
    favoriteItemStore.loading = true;
    favoriteInitialItemsPromise = Promise.resolve().then(async () => {
      while (!favoriteItemStore.complete && favoriteItemStore.offset < targetOffset) {
        const payload = await fetchFavoritePage({
          offset: favoriteItemStore.offset,
          limit: FAVORITE_PAGE_LIMIT
        });
        mergeFavoriteItems(payload.items);
        favoriteItemStore.offset += payload.rawCount;
        if (!payload.hasMore || !payload.rawCount || !payload.items.length) {
          favoriteItemStore.complete = true;
          break;
        }
        favoriteBrowserState.items = getFavoriteFolderItems(FAVORITE_ALL_FOLDER_ID);
        favoriteBrowserState.hasMore = !favoriteItemStore.complete;
        if (!favoriteBrowserState.query) {
          renderFavoriteList();
        }
      }
      return favoriteItemStore;
    }).finally(() => {
      favoriteItemStore.loading = false;
      favoriteInitialItemsPromise = null;
    });

    return favoriteInitialItemsPromise;
  }

  function getFavoriteFolderItems(folderId) {
    if (!folderId || folderId === FAVORITE_ALL_FOLDER_ID) {
      return favoriteItemStore.items.slice();
    }
    return favoriteItemStore.items.filter((item) => item.folderId === folderId);
  }

  function decrementFavoriteFolderCount(removedItem) {
    const seen = new Set();
    const folders = [
      ...(Array.isArray(favoriteFoldersCache) ? favoriteFoldersCache : []),
      ...(Array.isArray(favoriteBrowserState.folders) ? favoriteBrowserState.folders : [])
    ];
    folders.forEach((folder) => {
      if (!folder || seen.has(folder)) {
        return;
      }
      seen.add(folder);
      if (folder.id !== FAVORITE_ALL_FOLDER_ID && (!removedItem?.folderId || folder.id !== removedItem.folderId)) {
        return;
      }
      folder.count = Math.max(0, (Number(folder.count) || 0) - 1);
    });
  }

  function removeFavoriteItemLocally(linkId) {
    const id = String(linkId || "").trim();
    if (!id) {
      return;
    }

    const storeIndex = favoriteItemStore.items.findIndex((item) => item.id === id);
    const removedItem = storeIndex >= 0
      ? favoriteItemStore.items[storeIndex]
      : (favoriteBrowserState.items || []).find((item) => item.id === id) || null;
    if (storeIndex >= 0) {
      favoriteItemStore.items.splice(storeIndex, 1);
    }

    // 服务端收藏少了一条：未翻完的 offset 回退一位，避免下一页漏掉补位上来的帖子。
    if (storeIndex >= 0 && favoriteItemStore.offset > 0) {
      favoriteItemStore.offset -= 1;
    }
    if (storeIndex >= 0 && favoriteItemStore.truncatedByLimit) {
      favoriteItemStore.truncatedByLimit = false;
      favoriteItemStore.complete = false;
    }

    const removeFromList = (list) => {
      if (!Array.isArray(list)) {
        return;
      }
      for (let index = list.length - 1; index >= 0; index -= 1) {
        if (list[index]?.id === id) {
          list.splice(index, 1);
        }
      }
    };
    removeFromList(favoriteBrowserState.items);
    removeFromList(favoriteBrowserState.cy?.items);
    decrementFavoriteFolderCount(removedItem);
  }

  // 读取某个收藏夹下的全部帖子（必要时补全分页），供搜索使用。
  function loadFavoriteItems(folderId = FAVORITE_ALL_FOLDER_ID) {
    return ensureAllFavoriteItems().then(() => getFavoriteFolderItems(folderId));
  }

  function rankFavoriteSearchResults(items, keywords) {
    const scored = [];
    (Array.isArray(items) ? items : []).forEach((item, index) => {
      const titleText = normalizeSearchText(item.title);
      const haystack = [item.title, item.description, item.author, item.topicName].join(" ");
      if (!matchesSearchKeywords(haystack, keywords)) {
        return;
      }
      scored.push({
        item,
        index,
        titleHits: keywords.filter((keyword) => titleText.includes(keyword)).length
      });
    });

    return scored
      .sort((left, right) => (right.titleHits - left.titleHits) || (left.index - right.index))
      .map((entry) => entry.item);
  }

  // 在收藏夹内做本地模糊搜索：先补全分页，避免因为分页未加载而漏掉结果。
  function searchFavoriteItems(folderId, query) {
    const keywords = splitSearchKeywords(query);
    return loadFavoriteItems(folderId).then((items) => {
      if (!keywords.length) {
        return items;
      }
      return rankFavoriteSearchResults(items, keywords);
    });
  }

  // ---------------------------------------------------------------------------
  // 列表渲染
  // ---------------------------------------------------------------------------
  function renderPostBrowserItem(item, options = {}) {
    const openTarget = options.openTarget === "history" ? "history" : "favorite";
    const animateIndex = Number.isFinite(options.animateIndex) ? options.animateIndex : -1;
    const author = item.author || "";
    const avatar = item.authorAvatar || "";
    const fallback = item.authorAvatarFallback || Array.from(author || "作")[0] || "作";
    const title = item.title || "未命名帖子";
    const cardHtml = `
      <a class="better-message-popover__item better-post-browser__item${animateIndex >= 0 ? " better-message-popover__item--enter" : ""}"
        href="/app/bbs/link/${escapeHtml(item.id)}"
        target="_blank"
        rel="noopener noreferrer"
        data-better-open-new-tab="${openTarget}"
        title="${escapeHtml(title)}"${animateIndex >= 0 ? ` style="--better-popover-enter-index: ${Math.min(animateIndex, 8)}"` : ""}>
        <div class="better-message-popover__context">
          ${author ? `
            <div class="better-favorite-popover__author">
              ${avatar
                ? `<img class="better-favorite-popover__author-avatar" src="${escapeHtml(avatar)}" alt=""${renderHeaderProfileAttributes(item.authorId)}>`
                : `<span class="better-favorite-popover__author-avatar"${renderHeaderProfileAttributes(item.authorId)}>${escapeHtml(fallback)}</span>`}
              <span class="better-favorite-popover__author-name"${renderHeaderProfileAttributes(item.authorId)}>${escapeHtml(author)}</span>
              ${renderUserLevel(item.authorLevel)}
            </div>
          ` : ""}
          <div class="better-message-popover__post-content-row">
            <div class="better-message-popover__post-copy">
              <span class="better-message-popover__link-title">${renderEmojiTokensInHtml(escapeHtml(title))}</span>
              ${item.description ? `<span class="better-message-popover__link-desc">${renderEmojiTokensInHtml(escapeHtml(item.description))}</span>` : ""}
            </div>
            ${item.thumbnailUrl ? `
              <span class="better-message-popover__post-thumbnail"${renderHeaderImageViewerAttributes(item.imageUrls, 0, `查看帖子图片，共 ${Math.max(1, item.imageCount)} 张`)}>
                <img src="${escapeHtml(item.thumbnailUrl)}" alt="" loading="lazy" decoding="async">
                ${item.imageCount > 1 ? `<span class="better-message-popover__post-image-count">+${escapeHtml(item.imageCount - 1)}</span>` : ""}
              </span>
            ` : ""}
          </div>
          <div class="better-message-popover__media-row">${options.metaHtml || ""}</div>
        </div>
      </a>
    `;
    if (!options.actionHtml) {
      return cardHtml;
    }
    return `
      <div class="better-post-browser__row" role="listitem" data-post-browser-row="${escapeHtml(item.id)}">
        ${cardHtml}
        ${options.actionHtml}
      </div>
    `;
  }

  function renderFavoriteRemoveButton(item) {
    const title = item.title || "未命名帖子";
    return `
      <button type="button" class="better-post-browser__remove" data-favorite-remove="${escapeHtml(item.id)}"
        aria-label="${escapeHtml(`取消收藏：${title}`)}" title="取消收藏">
        <svg class="better-post-browser__remove-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18"></path>
        </svg>
        <span class="better-post-browser__remove-label">取消收藏</span>
      </button>
    `;
  }

  function renderFavoriteItemMeta(item) {
    return `
      ${item.timestamp ? `<span class="better-favorite-popover__meta">${escapeHtml(formatCommentTime(item.timestamp))}</span>` : ""}
      <span class="better-favorite-popover__meta better-favorite-popover__stat" aria-label="点赞 ${escapeHtml(item.awardCount)}">
        <svg class="better-favorite-popover__stat-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 21h4V9H2v12Zm19.5-11.8c-.2-.7-.8-1.2-1.6-1.2h-5.7l.9-4.1v-.3c0-.4-.2-.8-.5-1.1L13.6 1 7 7.6V19c0 1.1.9 2 2 2h8.4c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.1-.5.1-.7v-1.1c0-.6-.3-1.2-.8-1.7Z"></path>
        </svg>
        ${escapeHtml(item.awardCount)}
      </span>
      <span class="better-favorite-popover__meta better-favorite-popover__stat" aria-label="评论 ${escapeHtml(item.commentCount)}">
        <svg class="better-favorite-popover__stat-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 3H5a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h1v3a1 1 0 0 0 1.6.8l5.07-3.8H19a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3Z"></path>
        </svg>
        ${escapeHtml(item.commentCount)}
      </span>
      ${renderPostBrowserTopic(item)}
    `;
  }

  function renderPostBrowserTopic(item) {
    if (!item.topicName && !item.topicIcon) {
      return "";
    }
    return `
      <span class="better-message-popover__topic" title="${escapeHtml(item.topicName || "帖子话题")}" aria-label="${escapeHtml(item.topicName || "帖子话题")}">
        ${item.topicIcon ? `<img class="better-message-popover__topic-icon" src="${escapeHtml(item.topicIcon)}" alt="">` : ""}
        ${escapeHtml(item.topicName || "")}
      </span>
    `;
  }

  function renderFavoriteStateCard(message, options = {}) {
    return `
      <div class="better-favorite-browser__state-card">
        <p class="better-favorite-browser__state-text">${escapeHtml(message)}</p>
        ${options.hint ? `<p class="better-favorite-browser__state-hint">${escapeHtml(options.hint)}</p>` : ""}
        ${options.retry ? `<button type="button" class="better-favorite-browser__retry" data-favorite-retry="1">重试</button>` : ""}
      </div>
    `;
  }

  // 标签模型：内容 / 收藏夹 / CY。
  // 未来若服务端返回自定义标签，只改这里，DOM 与交互不用动。
  let favoriteTabsRuntime = FAVORITE_TABS.slice();

  function loadFavoriteTabs() {
    return Promise.resolve(FAVORITE_TABS.slice());
  }

  function getFavoriteFolderById(folderId) {
    return (favoriteBrowserState.folders || []).find((folder) => folder.id === folderId) || null;
  }

  function getFavoriteFolderCount(folder) {
    const localCount = folder?.id ? getFavoriteFolderItems(folder.id).length : 0;
    return Math.max(Number(folder?.count) || 0, localCount);
  }

  // 分夹封面：优先用分夹自带封面，其次从已缓存的帖子里取前 3 张缩略图。
  function getFavoriteFolderCoverUrls(folder) {
    if (!folder?.id) {
      return [];
    }
    if (Array.isArray(folder.coverUrls) && folder.coverUrls.length) {
      return folder.coverUrls.filter(Boolean).slice(0, FAVORITE_FOLDER_COVER_LIMIT);
    }

    const urls = [];
    getFavoriteFolderItems(folder.id).some((item) => {
      const url = item?.thumbnailUrl;
      if (url && !urls.includes(url)) {
        urls.push(url);
      }
      return urls.length >= FAVORITE_FOLDER_COVER_LIMIT;
    });
    return urls;
  }

  function renderFavoriteTabs() {
    const activeTab = favoriteBrowserState.tab;
    return `
      <div class="better-favorite-browser__tabs" role="tablist" aria-label="收藏分类">
        ${favoriteTabsRuntime.map((tab) => `
          <button type="button" role="tab"
            class="better-favorite-browser__tab${tab.id === activeTab ? " is-active" : ""}"
            data-favorite-tab="${escapeHtml(tab.id)}"
            aria-selected="${tab.id === activeTab ? "true" : "false"}">${escapeHtml(tab.label)}</button>
        `).join("")}
      </div>
    `;
  }

  function renderFavoriteSearchBox(placeholder) {
    const state = favoriteBrowserState;
    return `
      <div class="better-favorite-browser__search">
        <input class="better-favorite-browser__search-input" type="search" data-favorite-search="1"
          placeholder="${escapeHtml(placeholder)}" aria-label="${escapeHtml(placeholder)}" autocomplete="off" spellcheck="false"
          value="${escapeHtml(state.query)}">
        <button type="button" class="better-favorite-browser__search-clear" data-favorite-search-clear="1" aria-label="清除搜索"${state.query ? "" : " hidden"}>×</button>
      </div>
    `;
  }

  function renderFavoritePane() {
    const state = favoriteBrowserState;
    if (state.tab === FAVORITE_TAB_IDS.CONTENT) {
      return renderFavoriteSearchBox("搜索收藏内容");
    }
    if (state.tab === FAVORITE_TAB_IDS.FOLDERS && state.folderView === "items") {
      return `
        <div class="better-favorite-browser__breadcrumb">
          <button type="button" class="better-favorite-browser__back" data-favorite-back="1" aria-label="返回收藏夹列表">← 返回</button>
          <span class="better-favorite-browser__breadcrumb-name" title="${escapeHtml(state.folderName || "全部收藏")}">${escapeHtml(state.folderName || "全部收藏")}</span>
          <span class="better-favorite-browser__breadcrumb-count" data-favorite-count>${state.items.length ? `${state.items.length} 篇` : ""}</span>
        </div>
        ${renderFavoriteSearchBox("搜索当前收藏夹")}
      `;
    }
    return "";
  }

  function renderFavoriteFolderCard(folder) {
    const count = getFavoriteFolderCount(folder);
    const countLabel = `${count} 篇内容`;
    const covers = getFavoriteFolderCoverUrls(folder);
    return `
      <button type="button" class="better-favorite-browser__folder-card" role="listitem"
        data-favorite-folder-id="${escapeHtml(folder.id)}"
        data-favorite-folder-name="${escapeHtml(folder.name)}"
        aria-label="${escapeHtml(`打开收藏夹 ${folder.name}，${countLabel}`)}">
        <span class="better-favorite-browser__folder-row">
          <span class="better-favorite-browser__folder-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.6c.7 0 1.3.3 1.8.8L12.3 6H19a2.5 2.5 0 0 1 2.5 2.5v9A2.5 2.5 0 0 1 19 20H5.5A2.5 2.5 0 0 1 3 17.5v-11Z"></path>
            </svg>
          </span>
          <span class="better-favorite-browser__folder-text">
            <span class="better-favorite-browser__folder-name">${escapeHtml(folder.name)}</span>
            <span class="better-favorite-browser__folder-count">${escapeHtml(countLabel)}</span>
          </span>
          <span class="better-favorite-browser__folder-arrow" aria-hidden="true">›</span>
        </span>
        ${covers.length ? `
          <span class="better-favorite-browser__folder-covers" aria-hidden="true">
            ${covers.map((url) => `<img src="${escapeHtml(url)}" alt="" loading="lazy" decoding="async">`).join("")}
          </span>
        ` : ""}
      </button>
    `;
  }

  function renderCreateFavoriteFolderDialog() {
    const state = favoriteBrowserState;
    if (!state.dialogOpen) {
      return "";
    }

    return `
      <div class="better-favorite-browser__dialog-mask" data-favorite-dialog-mask="1">
        <div class="better-favorite-browser__dialog" role="dialog" aria-modal="true" aria-label="新建收藏夹">
          <h3 class="better-favorite-browser__dialog-title">新建收藏夹</h3>
          <input class="better-favorite-browser__dialog-input" type="text" data-favorite-dialog-input="1"
            maxlength="${FAVORITE_FOLDER_NAME_MAX_LENGTH}" placeholder="输入收藏夹名称" aria-label="收藏夹名称"
            autocomplete="off" spellcheck="false" value="${escapeHtml(state.dialogName || "")}">
          <p class="better-favorite-browser__dialog-hint">名称 1～${FAVORITE_FOLDER_NAME_MAX_LENGTH} 个字符，不能与已有收藏夹重名。</p>
          <p class="better-favorite-browser__dialog-error" data-favorite-dialog-error${state.dialogError ? "" : " hidden"}>${escapeHtml(state.dialogError || "")}</p>
          <div class="better-favorite-browser__dialog-actions">
            <button type="button" class="better-favorite-browser__dialog-cancel" data-favorite-dialog-cancel="1">取消</button>
            <button type="button" class="better-favorite-browser__dialog-submit" data-favorite-dialog-submit="1"${state.dialogSubmitting ? " disabled" : ""}>${state.dialogSubmitting ? "创建中…" : "创建"}</button>
          </div>
          <button type="button" class="better-favorite-browser__dialog-site" data-favorite-open-site="1"${state.dialogUnsupported ? "" : " hidden"}>去小黑盒收藏页新建</button>
        </div>
      </div>
    `;
  }

  function renderFavoriteFoldersDirectory() {
    const state = favoriteBrowserState;
    const folders = state.folders || [];
    if (state.foldersLoading && !folders.length) {
      return renderHeaderPopoverLoading("正在加载收藏夹");
    }
    if (state.error && !folders.length) {
      return renderFavoriteStateCard(state.error, { retry: true });
    }

    const serverFolders = folders.filter((folder) => folder.source === "server");
    // “全部收藏”始终排在最前；接口没有返回分夹时它就是唯一入口，并明确说明原因。
    const listFolders = folders;
    return `
      ${serverFolders.length ? "" : '<p class="better-favorite-browser__notice">当前收藏接口没有返回分夹数据，暂时只能从“全部收藏”浏览。</p>'}
      <div class="better-favorite-browser__folder-list" role="list">
        ${listFolders.map(renderFavoriteFolderCard).join("")}
      </div>
      <button type="button" class="better-favorite-browser__create-button" data-favorite-create="1">
        <span class="better-favorite-browser__create-icon" aria-hidden="true">＋</span>
        <span>新建收藏夹</span>
      </button>
      ${renderCreateFavoriteFolderDialog()}
    `;
  }

  function renderFavoriteCyContent() {
    const cy = favoriteBrowserState.cy;
    if (cy.loading && !cy.loaded) {
      return renderHeaderPopoverLoading("正在加载 CY 收藏");
    }
    if (cy.error) {
      return renderFavoriteStateCard(cy.error, { retry: true });
    }
    if (cy.unsupported) {
      return renderFavoriteStateCard("当前网页版暂不提供 CY 收藏数据", {
        hint: "为避免把普通收藏当成 CY 内容，这里不展示任何替代数据。"
      });
    }
    if (!cy.items.length) {
      return renderFavoriteStateCard("暂时没有 CY 内容");
    }
    return cy.items.map((item, index) => renderPostBrowserItem(item, {
      openTarget: "favorite",
      animateIndex: index,
      metaHtml: renderFavoriteItemMeta(item)
    })).join("");
  }

  function renderFavoritePostsList(options = {}) {
    const state = favoriteBrowserState;
    if (state.error && !state.items.length) {
      return renderFavoriteStateCard(state.error, { retry: true });
    }
    if (state.searching && !state.items.length) {
      return renderHeaderPopoverLoading("正在搜索收藏");
    }
    if (state.loading && !state.items.length) {
      return renderHeaderPopoverLoading("正在加载收藏");
    }
    if (!state.items.length) {
      if (state.query) {
        return renderFavoriteStateCard("没有匹配内容", { hint: "试试更短的关键词，或切换到其他分类。" });
      }
      if (state.tab === FAVORITE_TAB_IDS.FOLDERS) {
        return renderFavoriteStateCard("这个收藏夹还没有帖子");
      }
      return renderFavoriteStateCard("暂时没有收藏内容", { hint: "在帖子里点击收藏后就会出现在这里。" });
    }

    const animateFrom = Number.isFinite(options.animateFrom) ? Math.max(0, options.animateFrom) : state.items.length;
    return state.items.map((item, index) => renderPostBrowserItem(item, {
      openTarget: "favorite",
      animateIndex: index >= animateFrom ? index - animateFrom : -1,
      metaHtml: renderFavoriteItemMeta(item),
      actionHtml: renderFavoriteRemoveButton(item)
    })).join("");
  }

  function renderFavoriteFooterText() {
    const state = favoriteBrowserState;
    if (state.tab === FAVORITE_TAB_IDS.CY) {
      if (state.cy.loading) {
        return "正在加载 CY 收藏";
      }
      return state.cy.unsupported ? "CY 数据不可用" : (state.cy.items.length ? `共 ${state.cy.items.length} 条` : "");
    }
    if (state.tab === FAVORITE_TAB_IDS.FOLDERS && state.folderView === "list") {
      return state.foldersLoading ? "正在加载收藏夹" : "";
    }
    if (state.error && state.items.length) {
      return "加载失败，继续下滑可重试";
    }
    if (state.searching) {
      return "正在搜索…";
    }
    if (state.loading) {
      return "正在加载更多…";
    }
    if (state.query) {
      return `共 ${state.items.length} 条匹配结果`;
    }
    if (state.hasMore) {
      return "继续下滑加载更多";
    }
    return state.items.length ? "没有更多收藏了" : "";
  }

  function syncFavoriteDialogFocus() {
    const state = favoriteBrowserState;
    if (!state.dialogFocusPending) {
      return;
    }
    const input = ensureFavoritePopover()?.querySelector("[data-favorite-dialog-input]");
    state.dialogFocusPending = false;
    input?.focus();
  }

  function renderFavoriteList(options = {}) {
    const popover = ensureFavoritePopover();
    const state = favoriteBrowserState;
    const list = popover?.querySelector("[data-favorite-list]");
    const footer = popover?.querySelector("[data-favorite-footer]");
    const countNode = popover?.querySelector("[data-favorite-count]");
    const clearButton = popover?.querySelector("[data-favorite-search-clear]");
    if (clearButton) {
      clearButton.hidden = !state.query;
    }
    if (countNode) {
      countNode.textContent = state.items.length ? `${state.items.length} 篇` : "";
    }
    if (!list) {
      return;
    }

    list.innerHTML = renderFavoritePostsList(options);

    if (footer) {
      footer.textContent = renderFavoriteFooterText();
    }
    syncFavoriteDialogFocus();
  }

  function renderFavoriteBrowser() {
    const popover = ensureFavoritePopover();
    const body = popover?.querySelector(".better-message-popover__body");
    if (!body) {
      return;
    }

    body.innerHTML = `
      <div class="better-favorite-browser__head">
        <div class="better-favorite-browser__pane" data-favorite-pane>${renderFavoriteSearchBox("搜索收藏内容")}</div>
      </div>
      <div class="better-favorite-browser__list" data-favorite-list role="list"></div>
      <div class="better-message-popover__footer-state" data-favorite-footer></div>
    `;
    renderFavoriteList();
  }

  // ---------------------------------------------------------------------------
  // 交互
  // ---------------------------------------------------------------------------
  function getFavoriteBody() {
    return ensureFavoritePopover()?.querySelector(".better-message-popover__body") || null;
  }

  // 收藏夹目录的滚动位置：进入分夹再返回时要还原。
  function saveFavoriteScrollTop() {
    const body = getFavoriteBody();
    if (!body) {
      return;
    }
    if (favoriteBrowserState.tab === FAVORITE_TAB_IDS.FOLDERS && favoriteBrowserState.folderView === "list") {
      favoriteBrowserState.foldersScrollTop = body.scrollTop;
    }
  }

  function setFavoriteScrollTop(top) {
    const body = getFavoriteBody();
    if (!body) {
      return;
    }
    body.scrollTop = Math.max(0, Number(top) || 0);
  }

  function resetFavoriteDialogState() {
    const state = favoriteBrowserState;
    state.dialogOpen = false;
    state.dialogName = "";
    state.dialogError = "";
    state.dialogSubmitting = false;
    state.dialogUnsupported = false;
    state.dialogFocusPending = false;
  }

  function openFavoriteBrowser() {
    const state = favoriteBrowserState;
    window.clearTimeout(favoriteSearchTimer);
    resetFavoriteDialogState();
    state.tab = FAVORITE_TAB_IDS.CONTENT;
    state.folderView = "list";
    state.folderId = "";
    state.folderName = "";
    state.query = "";
    state.items = [];
    state.error = "";
    state.searching = false;
    state.folders = favoriteFoldersCache ? favoriteFoldersCache.slice() : [];
    state.foldersLoaded = Boolean(favoriteFoldersCache);
    state.foldersLoading = !favoriteFoldersCache;
    state.loading = true;
    state.hasMore = !favoriteItemStore.complete;
    renderFavoriteBrowser();

    // 标题里的表情短码需要表情表；只刷新列表区域，避免打断搜索输入。
    loadEmojis().then(() => {
      if (favoriteBrowserState.tab !== FAVORITE_TAB_IDS.FOLDERS || favoriteBrowserState.folderView !== "list") {
        renderFavoriteList();
      }
    }).catch(() => {});

    return refreshFavoriteContent();
  }

  function switchFavoriteTab(tabId) {
    const state = favoriteBrowserState;
    if (!FAVORITE_TABS.some((tab) => tab.id === tabId) || state.tab === tabId) {
      return;
    }

    saveFavoriteScrollTop();
    window.clearTimeout(favoriteSearchTimer);
    resetFavoriteDialogState();
    state.tab = tabId;
    state.query = "";
    state.error = "";
    state.searching = false;
    if (tabId !== FAVORITE_TAB_IDS.FOLDERS) {
      state.folderView = "list";
    }
    state.items = [];
    state.hasMore = false;
    state.loading = false;

    if (tabId === FAVORITE_TAB_IDS.CONTENT) {
      state.items = getFavoriteFolderItems(FAVORITE_ALL_FOLDER_ID);
      state.hasMore = !favoriteItemStore.complete;
      state.loading = !favoriteItemStore.items.length;
    }

    renderFavoriteBrowser();
    setFavoriteScrollTop(0);

    if (tabId === FAVORITE_TAB_IDS.CONTENT && !favoriteItemStore.items.length) {
      refreshFavoriteContent();
    } else if (tabId === FAVORITE_TAB_IDS.FOLDERS && !state.foldersLoaded) {
      refreshFavoriteFolders();
    } else if (tabId === FAVORITE_TAB_IDS.CY && !state.cy.loaded) {
      refreshFavoriteCy();
    }
  }

  function refreshFavoriteContent() {
    const state = favoriteBrowserState;
    const token = ++favoriteBrowserRequestToken;
    state.loading = true;
    state.error = "";
    renderFavoriteList();

    return loadFavoriteFolders({ force: true }).then((folders) => {
      if (token !== favoriteBrowserRequestToken) {
        return;
      }
      state.folders = folders;
      state.foldersLoaded = true;
      state.foldersLoading = false;
      state.loading = false;
      state.loaded = true;
      state.error = "";
      state.items = getFavoriteFolderItems(FAVORITE_ALL_FOLDER_ID);
      state.hasMore = !favoriteItemStore.complete;
      renderFavoriteList({ animateFrom: 0 });
      if (favoriteItemStore.offset >= FAVORITE_INITIAL_PAGE_COUNT * FAVORITE_PAGE_LIMIT || favoriteItemStore.complete) {
        return undefined;
      }

      state.loading = true;
      renderFavoriteList();
      return loadFavoriteItemsThroughPage(FAVORITE_INITIAL_PAGE_COUNT);
    }).catch((error) => {
      if (token !== favoriteBrowserRequestToken) {
        return;
      }
      state.loading = false;
      state.error = error?.message || "收藏加载失败";
      state.items = getFavoriteFolderItems(FAVORITE_ALL_FOLDER_ID);
      state.hasMore = !favoriteItemStore.complete;
      renderFavoriteList();
    }).finally(() => {
      if (token !== favoriteBrowserRequestToken) {
        return;
      }
      state.loading = false;
      state.items = getFavoriteFolderItems(FAVORITE_ALL_FOLDER_ID);
      state.hasMore = !favoriteItemStore.complete;
      renderFavoriteList();
    });
  }

  function refreshFavoriteFolders(options = {}) {
    const token = ++favoriteBrowserRequestToken;
    if (options.silent !== true) {
      favoriteBrowserState.foldersLoading = true;
      favoriteBrowserState.error = "";
      renderFavoriteList();
    }

    return loadFavoriteFolders({ force: true })
      .then((folders) => {
        if (token !== favoriteBrowserRequestToken) {
          return;
        }
        favoriteBrowserState.folders = folders;
        favoriteBrowserState.foldersLoaded = true;
        favoriteBrowserState.foldersLoading = false;
        favoriteBrowserState.loading = false;
        favoriteBrowserState.loaded = true;
        favoriteBrowserState.error = "";
        if (favoriteBrowserState.tab === FAVORITE_TAB_IDS.CONTENT) {
          favoriteBrowserState.items = getFavoriteFolderItems(FAVORITE_ALL_FOLDER_ID);
          favoriteBrowserState.hasMore = !favoriteItemStore.complete;
        }
        renderFavoriteList();
      })
      .catch((error) => {
        if (token !== favoriteBrowserRequestToken) {
          return;
        }
        favoriteBrowserState.foldersLoading = false;
        favoriteBrowserState.loading = false;
        favoriteBrowserState.error = error?.message || "收藏夹加载失败";
        renderFavoriteList();
      });
  }

  function refreshFavoriteCy() {
    const cy = favoriteBrowserState.cy;
    if (cy.loading) {
      return Promise.resolve();
    }

    cy.loading = true;
    cy.error = "";
    renderFavoriteList();
    return loadCyFavorites()
      .then((result) => {
        cy.loading = false;
        cy.loaded = true;
        cy.unsupported = result?.supported !== true;
        cy.items = Array.isArray(result?.items) ? result.items : [];
        renderFavoriteList();
      })
      .catch((error) => {
        cy.loading = false;
        cy.loaded = true;
        cy.error = error?.message || "CY 收藏加载失败";
        renderFavoriteList();
      });
  }

  function updateFavoriteFolderCount(folderId, count) {
    if (!favoriteFoldersCache || !folderId) {
      return;
    }
    const folder = favoriteFoldersCache.find((item) => item.id === folderId);
    if (folder && count > (folder.count || 0)) {
      folder.count = count;
    }
  }

  function openFavoriteFolder(folderId, folderName) {
    if (!folderId) {
      return;
    }

    // 记录目录滚动位置，返回时还原。
    saveFavoriteScrollTop();
    window.clearTimeout(favoriteSearchTimer);
    favoriteBrowserState.folderView = "items";
    favoriteBrowserState.folderId = folderId;
    favoriteBrowserState.folderName = folderName || getFavoriteFolderById(folderId)?.name || "";
    favoriteBrowserState.query = "";
    favoriteBrowserState.items = [];
    favoriteBrowserState.hasMore = folderId === FAVORITE_ALL_FOLDER_ID && !favoriteItemStore.complete;
    favoriteBrowserState.error = "";
    favoriteBrowserState.searching = false;
    favoriteBrowserState.loading = true;
    renderFavoriteBrowser();
    setFavoriteScrollTop(0);
    refreshFavoriteItems();
  }

  function backToFavoriteFolders() {
    window.clearTimeout(favoriteSearchTimer);
    favoriteBrowserState.folderView = "list";
    favoriteBrowserState.folderId = "";
    favoriteBrowserState.folderName = "";
    favoriteBrowserState.query = "";
    favoriteBrowserState.items = [];
    favoriteBrowserState.hasMore = false;
    favoriteBrowserState.error = "";
    favoriteBrowserState.searching = false;
    favoriteBrowserState.loading = false;
    renderFavoriteBrowser();
    setFavoriteScrollTop(favoriteBrowserState.foldersScrollTop);
  }

  function refreshFavoriteItems() {
    const folderId = favoriteBrowserState.folderId;
    const token = ++favoriteBrowserRequestToken;
    favoriteBrowserState.loading = true;
    favoriteBrowserState.error = "";
    renderFavoriteList();

    const task = folderId === FAVORITE_ALL_FOLDER_ID
      ? (favoriteItemStore.items.length
        ? Promise.resolve(getFavoriteFolderItems(FAVORITE_ALL_FOLDER_ID))
        : fetchFavoritePage({ offset: 0, limit: FAVORITE_PAGE_LIMIT }).then((payload) => {
          mergeFavoriteItems(payload.items);
          if (!payload.hasMore || !payload.items.length) {
            favoriteItemStore.complete = true;
          }
          return getFavoriteFolderItems(FAVORITE_ALL_FOLDER_ID);
        }))
      : loadFavoriteItems(folderId);

    return task
      .then((items) => {
        if (token !== favoriteBrowserRequestToken) {
          return;
        }
        favoriteBrowserState.loading = false;
        favoriteBrowserState.items = items;
        favoriteBrowserState.hasMore = folderId === FAVORITE_ALL_FOLDER_ID && !favoriteItemStore.complete;
        renderFavoriteList({ animateFrom: 0 });
        updateFavoriteFolderCount(folderId, items.length);
      })
      .catch((error) => {
        if (token !== favoriteBrowserRequestToken) {
          return;
        }
        favoriteBrowserState.loading = false;
        favoriteBrowserState.error = error?.message || "收藏加载失败";
        renderFavoriteList();
      });
  }

  function canLoadMoreFavoriteItems() {
    const state = favoriteBrowserState;
    if (state.query || state.loading || state.searching || !state.hasMore || favoriteItemStore.complete) {
      return false;
    }
    if (state.tab === FAVORITE_TAB_IDS.CONTENT) {
      return true;
    }
    return state.tab === FAVORITE_TAB_IDS.FOLDERS
      && state.folderView === "items"
      && state.folderId === FAVORITE_ALL_FOLDER_ID;
  }

  function loadMoreFavoriteItems() {
    if (!canLoadMoreFavoriteItems()) {
      return Promise.resolve();
    }

    const state = favoriteBrowserState;
    const token = favoriteBrowserRequestToken;
    const previousCount = state.items.length;
    state.loading = true;
    renderFavoriteList();
    return fetchFavoritePage({ offset: favoriteItemStore.offset, limit: FAVORITE_PAGE_LIMIT })
      .then((payload) => {
        if (token !== favoriteBrowserRequestToken) {
          return;
        }
        mergeFavoriteItems(payload.items);
        favoriteItemStore.offset += payload.rawCount;
        if (!payload.hasMore || !payload.rawCount || !payload.items.length) {
          favoriteItemStore.complete = true;
        }
        state.loading = false;
        state.items = getFavoriteFolderItems(FAVORITE_ALL_FOLDER_ID);
        state.hasMore = !favoriteItemStore.complete;
        renderFavoriteList({ animateFrom: previousCount });
      })
      .catch((error) => {
        if (token !== favoriteBrowserRequestToken) {
          return;
        }
        state.loading = false;
        state.error = error?.message || "收藏加载失败";
        renderFavoriteList();
      });
  }

  // 搜索范围：内容标签搜全部收藏，分夹标签搜当前分夹。
  function getFavoriteSearchScopeFolderId() {
    const state = favoriteBrowserState;
    if (state.tab === FAVORITE_TAB_IDS.FOLDERS && state.folderView === "items") {
      return state.folderId || FAVORITE_ALL_FOLDER_ID;
    }
    return FAVORITE_ALL_FOLDER_ID;
  }

  function applyFavoriteSearch(query) {
    const state = favoriteBrowserState;
    const scopeFolderId = getFavoriteSearchScopeFolderId();
    const keywords = splitSearchKeywords(query);
    state.query = String(query || "");
    state.error = "";

    if (!keywords.length) {
      state.searching = false;
      state.items = getFavoriteFolderItems(scopeFolderId);
      state.hasMore = scopeFolderId === FAVORITE_ALL_FOLDER_ID && !favoriteItemStore.complete;
      renderFavoriteList();
      return Promise.resolve();
    }

    const token = ++favoriteBrowserRequestToken;
    state.searching = true;
    renderFavoriteList();
    return searchFavoriteItems(scopeFolderId, state.query)
      .then((items) => {
        if (token !== favoriteBrowserRequestToken) {
          return;
        }
        state.searching = false;
        state.items = items;
        state.hasMore = false;
        renderFavoriteList();
      })
      .catch((error) => {
        if (token !== favoriteBrowserRequestToken) {
          return;
        }
        state.searching = false;
        state.error = error?.message || "搜索失败";
        renderFavoriteList();
      });
  }

  function scheduleFavoriteSearchInput(query) {
    window.clearTimeout(favoriteSearchTimer);
    favoriteSearchTimer = window.setTimeout(() => applyFavoriteSearch(query), FAVORITE_SEARCH_DEBOUNCE);
  }

  function clearFavoriteSearch() {
    const popover = ensureFavoritePopover();
    const input = popover?.querySelector("[data-favorite-search]");
    window.clearTimeout(favoriteSearchTimer);
    if (input) {
      input.value = "";
    }
    applyFavoriteSearch("");
    input?.focus();
  }

  function retryFavoriteBrowser() {
    const state = favoriteBrowserState;
    if (state.tab === FAVORITE_TAB_IDS.CY) {
      return refreshFavoriteCy();
    }
    if (state.tab === FAVORITE_TAB_IDS.FOLDERS) {
      return state.folderView === "items" ? refreshFavoriteItems() : refreshFavoriteFolders();
    }
    return refreshFavoriteContent();
  }

  // ---------------------------------------------------------------------------
  // CY 收藏与新建收藏夹：都需要真实接口才能实现
  //
  // 已确认的事实：仓库内唯一有证据的收藏接口是 FAVOUR_LIST_API_PATH（/bbs/web/profile/favours），
  // 它只被用来读取收藏帖子列表；没有发现 CY 收藏接口，也没有发现创建收藏夹接口。
  // 按需求约定，这里不猜测路径和参数、不伪造数据，直接返回明确状态，由 UI 如实告知用户。
  // 接入真实接口时，只需替换下面两个函数：
  //   loadCyFavorites()            → { supported: true, items: [normalizeFavoriteItem(...)] }
  //   createFavoriteFolder(name)   → { ok: true, folder: { id, name, count } }
  // ---------------------------------------------------------------------------
  function loadCyFavorites() {
    return Promise.resolve({
      supported: false,
      items: [],
      message: "当前网页版暂不提供 CY 收藏数据"
    });
  }

  function createFavoriteFolder(name) {
    const folderName = String(name || "").trim();
    return Promise.resolve({
      ok: false,
      unsupported: true,
      name: folderName,
      message: "当前版本暂不支持创建收藏夹，请到小黑盒收藏页新建。"
    });
  }

  function openCreateFavoriteFolderDialog() {
    const state = favoriteBrowserState;
    state.dialogOpen = true;
    state.dialogName = "";
    state.dialogError = "";
    state.dialogSubmitting = false;
    state.dialogUnsupported = false;
    state.dialogFocusPending = true;
    renderFavoriteList();
  }

  function closeCreateFavoriteFolderDialog() {
    resetFavoriteDialogState();
    renderFavoriteList();
  }

  function showFavoriteDialogError(message) {
    favoriteBrowserState.dialogError = message || "";
    renderFavoriteList();
    ensureFavoritePopover()?.querySelector("[data-favorite-dialog-input]")?.focus();
  }

  function submitCreateFavoriteFolder() {
    const state = favoriteBrowserState;
    const name = String(state.dialogName || "").trim();
    if (state.dialogSubmitting) {
      return Promise.resolve();
    }
    if (!name) {
      showFavoriteDialogError("收藏夹名称不能为空");
      return Promise.resolve();
    }
    if (Array.from(name).length > FAVORITE_FOLDER_NAME_MAX_LENGTH) {
      showFavoriteDialogError(`名称不能超过 ${FAVORITE_FOLDER_NAME_MAX_LENGTH} 个字符`);
      return Promise.resolve();
    }
    const duplicated = state.folders.some((folder) => folder.source === "server"
      && String(folder.name || "").trim().toLowerCase() === name.toLowerCase());
    if (duplicated) {
      showFavoriteDialogError("已存在同名收藏夹");
      return Promise.resolve();
    }

    state.dialogSubmitting = true;
    state.dialogError = "";
    renderFavoriteList();
    return createFavoriteFolder(name).then((result) => {
      state.dialogSubmitting = false;
      if (result?.ok) {
        resetFavoriteDialogState();
        favoriteFoldersCache = null;
        return refreshFavoriteFolders().then(() => {
          const createdFolder = result.folder?.id ? getFavoriteFolderById(result.folder.id) : null;
          if (createdFolder) {
            openFavoriteFolder(createdFolder.id, createdFolder.name);
          }
        });
      }
      state.dialogUnsupported = result?.unsupported === true;
      state.dialogError = result?.message || "创建收藏夹失败";
      renderFavoriteList();
      return undefined;
    }).catch((error) => {
      state.dialogSubmitting = false;
      state.dialogError = error?.message || "创建收藏夹失败";
      renderFavoriteList();
    });
  }

  function handleFavoritePopoverScroll(body) {
    if (!canLoadMoreFavoriteItems()) {
      return;
    }
    if (body.scrollTop + body.clientHeight < body.scrollHeight - 80) {
      return;
    }
    loadMoreFavoriteItems();
  }

  // 让历史/收藏里的新标签页链接不受页面自身 SPA 路由影响。
  // 只截断冒泡、不调用 preventDefault，浏览器原生 target="_blank"（含中键、Ctrl/Command 点击）行为保持不变。
  function isolatePostBrowserLinkClicks(popover) {
    if (!popover || popover.dataset.newTabIsolated === "1") {
      return;
    }

    popover.dataset.newTabIsolated = "1";
    popover.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }
      const anchor = event.target.closest("a[target='_blank']");
      if (!anchor || !popover.contains(anchor)) {
        return;
      }
      // 头像和缩略图有自己的点击行为，交给 activateHeaderPopoverInteraction 处理。
      if (event.target.closest("[data-better-image-urls], [data-better-profile-id]")) {
        return;
      }
      event.stopPropagation();
    }, true);
  }

  async function handleFavoriteRemoveClick(button) {
    const linkId = String(button?.dataset.favoriteRemove || "").trim();
    if (!linkId || favoriteRemovingIds.has(linkId)) {
      return;
    }

    favoriteRemovingIds.add(linkId);
    const label = button.querySelector(".better-post-browser__remove-label");
    const originalLabel = label?.textContent || "取消收藏";
    button.disabled = true;
    button.classList.add("is-loading");
    button.setAttribute("aria-busy", "true");
    if (label) {
      label.textContent = "取消中";
    }

    try {
      await requestFavouriteToggle(linkId, false);
      removeFavoriteItemLocally(linkId);
      showHeaderToast("已取消收藏");
      const state = favoriteBrowserState;
      const row = button.closest("[data-post-browser-row]");
      if (row?.isConnected && state.items.length) {
        row.remove();
        const popover = ensureFavoritePopover();
        const countNode = popover?.querySelector("[data-favorite-count]");
        const footer = popover?.querySelector("[data-favorite-footer]");
        if (countNode) {
          countNode.textContent = `${state.items.length} 篇`;
        }
        if (footer) {
          footer.textContent = renderFavoriteFooterText();
        }
      } else {
        renderFavoriteList();
      }
    } catch (error) {
      if (button.isConnected) {
        button.disabled = false;
        button.classList.remove("is-loading");
        button.removeAttribute("aria-busy");
        if (label) {
          label.textContent = originalLabel;
        }
      }
      const reason = error?.message ? `：${error.message}` : "";
      showHeaderToast(`取消收藏失败${reason}`);
    } finally {
      favoriteRemovingIds.delete(linkId);
    }
  }

  function bindFavoriteBrowserInteractions(popover) {
    if (!popover || popover.dataset.favoriteBrowserBound === "1") {
      return;
    }

    popover.dataset.favoriteBrowserBound = "1";
    isolatePostBrowserLinkClicks(popover);
    popover.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      if (event.target.closest("[data-favorite-search-clear]")) {
        event.preventDefault();
        clearFavoriteSearch();
        return;
      }
      const removeButton = event.target.closest("[data-favorite-remove]");
      if (removeButton) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        handleFavoriteRemoveClick(removeButton);
        return;
      }
      if (event.target.closest("[data-favorite-retry]")) {
        event.preventDefault();
        retryFavoriteBrowser();
      }
    });

    popover.addEventListener("input", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const input = target?.closest("[data-favorite-search]");
      if (!input) {
        return;
      }
      const clearButton = popover.querySelector("[data-favorite-search-clear]");
      if (clearButton) {
        clearButton.hidden = !input.value;
      }
      scheduleFavoriteSearchInput(input.value || "");
    });

    popover.addEventListener("keydown", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const input = target?.closest("[data-favorite-search]");
      if (!input) {
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        window.clearTimeout(favoriteSearchTimer);
        applyFavoriteSearch(input.value || "");
        return;
      }
      if (event.key === "Escape" && input.value) {
        event.preventDefault();
        event.stopPropagation();
        clearFavoriteSearch();
      }
    });
  }
  // END src\content\favorite-browser.js
  // BEGIN src\content\browse-history.js
// 浏览历史：本地存储、顶部入口、历史弹层与历史帖新标签页链接。
// 本文件由 scripts/build-source-bundles.ps1 拼入 src/content.js，请勿直接修改生成文件。
  let browseHistoryClearArmed = false;
  let browseHistoryClearTimer = null;

  function normalizeHistoryText(value, maxLength) {
    return truncateText(String(value ?? "").replace(/[\s\u3000]+/g, " ").trim(), maxLength);
  }

  function normalizeBrowseHistoryEntry(raw) {
    if (!raw || typeof raw !== "object") {
      return null;
    }

    const id = String(raw.id || "").trim();
    if (!id || !LINK_ID_REGEXP.test(id)) {
      return null;
    }

    const visitedAt = Number(raw.visitedAt);
    if (!Number.isFinite(visitedAt) || visitedAt <= 0) {
      // 旧数据或损坏数据不进入列表，避免排序出现 NaN。
      return null;
    }

    const imageUrls = Array.isArray(raw.imageUrls)
      ? raw.imageUrls.map((url) => String(url || "").trim()).filter(Boolean).slice(0, 9)
      : [];
    return {
      id,
      url: `/app/bbs/link/${id}`,
      title: normalizeHistoryText(raw.title, 120),
      description: normalizeHistoryText(raw.description, 160),
      author: normalizeHistoryText(raw.author, 40),
      authorId: normalizeHistoryText(raw.authorId, 32),
      authorAvatar: String(raw.authorAvatar || "").trim(),
      authorLevel: String(raw.authorLevel || "").trim(),
      topicName: normalizeHistoryText(raw.topicName, 40),
      topicIcon: String(raw.topicIcon || "").trim(),
      thumbnailUrl: String(raw.thumbnailUrl || imageUrls[0] || "").trim(),
      imageCount: Math.max(0, Number(raw.imageCount) || 0),
      imageUrls,
      visitedAt,
      schemaVersion: BROWSE_HISTORY_SCHEMA_VERSION
    };
  }

  function normalizeBrowseHistoryEntries(list) {
    const seenIds = new Set();
    return (Array.isArray(list) ? list : [])
      .map((item) => normalizeBrowseHistoryEntry(item))
      .filter((item) => {
        if (!item || seenIds.has(item.id)) {
          return false;
        }
        seenIds.add(item.id);
        return true;
      })
      .sort((left, right) => right.visitedAt - left.visitedAt)
      .slice(0, BROWSE_HISTORY_MAX_ENTRIES);
  }

  function mergeBrowseHistoryEntry(existing, next) {
    const merged = existing ? { ...existing } : {};
    ["title", "description", "author", "authorId", "authorAvatar", "authorLevel", "topicName", "topicIcon", "thumbnailUrl"].forEach((key) => {
      if (next[key]) {
        merged[key] = next[key];
      }
    });
    if (next.imageCount > 0) {
      merged.imageCount = next.imageCount;
    }
    if (next.imageUrls.length) {
      merged.imageUrls = next.imageUrls;
    }
    merged.id = next.id;
    merged.url = next.url;
    merged.visitedAt = next.visitedAt;
    merged.schemaVersion = BROWSE_HISTORY_SCHEMA_VERSION;
    return merged;
  }

  function persistBrowseHistory(items) {
    saveLocalSettings({
      [BROWSE_HISTORY_STORAGE_KEY]: items
    });
  }

  function syncBrowseHistoryState(savedItems) {
    const nextItems = normalizeBrowseHistoryEntries(savedItems);
    browseHistoryState.items = nextItems;
    if (JSON.stringify(nextItems) === JSON.stringify(browseHistoryItems)) {
      if (isBrowseHistoryPopoverOpen()) {
        renderBrowseHistory();
      }
      return;
    }

    browseHistoryItems = nextItems;
    if (isBrowseHistoryPopoverOpen()) {
      renderBrowseHistory();
    }
  }

  // 记录一次帖子浏览：同一帖子不新增重复记录，只更新 visitedAt 并移到最前面。
  function recordBrowseHistoryEntry(entry) {
    const nextEntry = normalizeBrowseHistoryEntry({
      ...entry,
      visitedAt: Date.now()
    });
    if (!nextEntry) {
      return false;
    }

    const existing = browseHistoryItems.find((item) => item.id === nextEntry.id) || null;
    const mergedEntry = mergeBrowseHistoryEntry(existing, nextEntry);
    const items = [
      mergedEntry,
      ...browseHistoryItems.filter((item) => item.id !== nextEntry.id)
    ].slice(0, BROWSE_HISTORY_MAX_ENTRIES);
    browseHistoryItems = items;
    browseHistoryState.items = items;
    browseHistoryState.error = "";
    persistBrowseHistory(items);
    if (isBrowseHistoryPopoverOpen()) {
      renderBrowseHistory();
    }
    return true;
  }

  function clearBrowseHistory() {
    if (browseHistoryClearTimer) {
      window.clearTimeout(browseHistoryClearTimer);
      browseHistoryClearTimer = null;
    }
    browseHistoryClearArmed = false;
    browseHistoryItems = [];
    browseHistoryState.items = [];
    browseHistoryState.error = "";
    browseHistoryState.loading = false;
    persistBrowseHistory([]);
    renderBrowseHistory();
  }

  function formatBrowseHistoryTime(visitedAt) {
    const timestamp = Math.floor((Number(visitedAt) || 0) / 1000);
    return timestamp > 0 ? formatCommentTime(timestamp) : "";
  }

  // 只读取帖子详情页 DOM 与已缓存的详情数据，不发起额外请求，也不在加载失败时写入。
  function collectLinkPageHistoryEntry(linkId) {
    const root = document.querySelector("#page-bbs-link") || document.querySelector(".hb-bbs-link");
    if (!root || !linkId) {
      return null;
    }

    const detail = typeof getCachedLinkDetail === "function" ? getCachedLinkDetail(linkId) : null;
    const title = detail?.title || root.querySelector(".section-title__content")?.textContent || "";
    if (!normalizeHistoryText(title, 120)) {
      return null;
    }

    const contentText = detail?.content || Array.from(root.querySelectorAll(".post__content .com-text"))
      .map((node) => node.textContent?.trim())
      .filter(Boolean)
      .join("\n");
    const domImageUrls = Array.from(root.querySelectorAll(".post__content img.hb-cpt__image-elem"))
      .map((image) => image.currentSrc || image.src || image.getAttribute("src") || "");
    const imageUrls = uniqueStrings([...(detail?.imageUrls || []), ...domImageUrls]).slice(0, 9);
    const authorNode = root.querySelector(".link-user__username");
    const avatarNode = root.querySelector(".link-user__avatar img")
      || root.querySelector(".link-user .hb-cpt__avatar img")
      || root.querySelector(".link-user img");
    const authorLevelNode = root.querySelector(".link-user .hb-cpt__level-tag, .link-user .hb-level-tag, .link-user .level-tag__wrapper");
    const authorHref = String(authorNode?.closest("a")?.getAttribute("href") || authorNode?.getAttribute("href") || "");
    const authorId = authorHref.match(/\/app\/user\/profile\/(\d+)/)?.[1] || "";
    const topicTextNode = root.querySelector(".link-section-tags .content-tag-text");
    const topicElement = topicTextNode?.closest(".content-list__tag-item, .hb-cpt__content-tag, a, [class*=tag]") || topicTextNode?.parentElement;
    const topicIconNode = topicElement?.querySelector("img");

    return {
      id: linkId,
      title: normalizeHistoryText(title, 120),
      description: normalizeHistoryText(contentText, 160),
      author: normalizeHistoryText(authorNode?.textContent || detail?.author || "", 40),
      authorId,
      authorAvatar: String(avatarNode?.currentSrc || avatarNode?.src || "").trim(),
      authorLevel: normalizeUserLevel(authorLevelNode?.textContent || detail?.authorLevel || ""),
      topicName: normalizeHistoryText(topicTextNode?.textContent || detail?.topic || "", 40),
      topicIcon: String(topicIconNode?.currentSrc || topicIconNode?.src || detail?.topicIcon || "").trim(),
      thumbnailUrl: imageUrls[0] || "",
      imageCount: imageUrls.length,
      imageUrls,
      visitedAt: Date.now(),
      schemaVersion: BROWSE_HISTORY_SCHEMA_VERSION
    };
  }

  function resetBrowseHistoryRecordState() {
    if (browseHistoryRecordTimer) {
      window.clearTimeout(browseHistoryRecordTimer);
      browseHistoryRecordTimer = null;
    }
    browseHistoryPromptRecordPath = "";
  }

  // 详情页增强流程里调用：等标题出现后再写一次历史，同一个路径在本标签页只写一次。
  function scheduleBrowseHistoryRecord() {
    if (!isLinkPage()) {
      resetBrowseHistoryRecordState();
      return;
    }

    const linkId = getCurrentLinkId();
    if (!linkId) {
      return;
    }

    const path = `${window.location.pathname}${window.location.search}`;
    if (browseHistoryPromptRecordPath === path) {
      return;
    }

    if (browseHistoryRecordTimer) {
      window.clearTimeout(browseHistoryRecordTimer);
      browseHistoryRecordTimer = null;
    }
    browseHistoryPromptRecordPath = path;
    const startedAt = Date.now();
    const attempt = (count) => {
      if (browseHistoryPromptRecordPath !== path) {
        return;
      }

      const entry = collectLinkPageHistoryEntry(linkId);
      if (entry) {
        browseHistoryRecordTimer = null;
        recordBrowseHistoryEntry(entry);
        return;
      }

      if (Date.now() - startedAt >= BROWSE_HISTORY_RECORD_TIMEOUT) {
        browseHistoryRecordTimer = null;
        return;
      }
      browseHistoryRecordTimer = window.setTimeout(() => attempt(count + 1), count < 4 ? 120 : 400);
    };
    attempt(0);
  }

  function isBrowseHistoryPopoverOpen() {
    const popover = document.querySelector(`.${BROWSE_HISTORY_POPOVER_CLASS}`);
    return Boolean(popover && !popover.hidden);
  }

  function removeBrowseHistoryPopover() {
    document.querySelector(`.${BROWSE_HISTORY_POPOVER_CLASS}`)?.remove();
    document.querySelector(`.${BROWSE_HISTORY_ENTRY_CLASS}`)?.setAttribute("aria-expanded", "false");
  }

  function removeBrowseHistoryEntry() {
    document.querySelectorAll(`.${BROWSE_HISTORY_ENTRY_CLASS}`).forEach((entry) => {
      entry.remove();
    });
    removeBrowseHistoryPopover();
  }

  function renderBrowseHistoryItemMeta(item) {
    return `
      <span class="better-favorite-popover__meta">${escapeHtml(formatBrowseHistoryTime(item.visitedAt) || "刚刚")}</span>
      ${renderPostBrowserTopic(item)}
    `;
  }

  function renderBrowseHistory() {
    const popover = ensureBrowseHistoryPopover();
    const body = popover.querySelector(".better-message-popover__body");
    if (!body) {
      return;
    }

    const state = browseHistoryState;
    const items = browseHistoryItems.slice(0, BROWSE_HISTORY_PANEL_LIMIT);
    const clearButton = popover.querySelector("[data-history-clear]");
    if (clearButton) {
      clearButton.disabled = !browseHistoryItems.length;
      clearButton.textContent = browseHistoryClearArmed ? "确认清空" : "清空历史";
    }

    if (state.loading) {
      body.innerHTML = `
        <div class="better-favorite-browser__state-card" role="status" aria-live="polite">
          <p class="better-favorite-browser__state-text">正在加载浏览历史…</p>
        </div>
      `;
      return;
    }
    if (state.error) {
      body.innerHTML = `
        <div class="better-favorite-browser__state-card">
          <p class="better-favorite-browser__state-text">${escapeHtml(state.error)}</p>
          <button type="button" class="better-favorite-browser__retry" data-history-retry="1">重试</button>
        </div>
      `;
      return;
    }
    if (!items.length) {
      body.innerHTML = `
        <div class="better-favorite-browser__state-card">
          <p class="better-favorite-browser__state-text">还没有浏览记录</p>
          <p class="better-favorite-browser__state-hint">打开任意帖子详情页后会自动记录，只保存在本地。</p>
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <div class="better-browse-history__list" role="list">
        ${items.map((item, index) => renderPostBrowserItem(item, {
          openTarget: "history",
          animateIndex: -1,
          metaHtml: renderBrowseHistoryItemMeta(item)
        })).join("")}
      </div>
    `;
  }

  function refreshBrowseHistoryFromStorage() {
    if (browseHistoryReady) {
      browseHistoryState.loading = false;
      browseHistoryState.error = "";
      renderBrowseHistory();
      return Promise.resolve(browseHistoryItems);
    }

    browseHistoryState.loading = true;
    renderBrowseHistory();
    return requestLocalSettingsState().then((response) => {
      browseHistoryReady = true;
      browseHistoryState.loading = false;
      if (response?.ok) {
        browseHistoryState.error = "";
        syncBrowseHistoryState(response.values?.[BROWSE_HISTORY_STORAGE_KEY]);
      } else {
        browseHistoryState.error = "无法读取本地存储，请刷新页面重试";
      }
      if (isBrowseHistoryPopoverOpen()) {
        renderBrowseHistory();
      }
      return browseHistoryItems;
    });
  }

  function ensureBrowseHistoryPopover() {
    let popover = document.querySelector(`.${BROWSE_HISTORY_POPOVER_CLASS}`);
    if (popover) {
      return popover;
    }

    popover = document.createElement("div");
    popover.className = BROWSE_HISTORY_POPOVER_CLASS;
    popover.hidden = true;
    popover.setAttribute("role", "dialog");
    popover.setAttribute("aria-label", "浏览历史");
    popover.innerHTML = `
      <div class="better-message-popover__header">
        <div class="better-message-popover__title">
          <strong>浏览历史</strong>
        </div>
        <button type="button" class="better-favorite-browser__text-button" data-history-clear="1" aria-label="清空浏览历史">清空历史</button>
      </div>
      <div class="better-message-popover__body"></div>
    `;
    bindHeaderPopoverInteractions(popover);
    bindBrowseHistoryInteractions(popover);
    document.body.appendChild(popover);
    return popover;
  }

  function bindBrowseHistoryInteractions(popover) {
    if (!popover || popover.dataset.historyInteractionsBound === "1") {
      return;
    }

    popover.dataset.historyInteractionsBound = "1";
    isolatePostBrowserLinkClicks(popover);
    popover.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      if (event.target.closest("[data-history-retry]")) {
        event.preventDefault();
        refreshBrowseHistoryFromStorage();
        return;
      }

      if (!event.target.closest("[data-history-clear]")) {
        return;
      }

      event.preventDefault();
      if (!browseHistoryItems.length) {
        return;
      }
      if (!browseHistoryClearArmed) {
        browseHistoryClearArmed = true;
        renderBrowseHistory();
        browseHistoryClearTimer = window.setTimeout(() => {
          browseHistoryClearArmed = false;
          browseHistoryClearTimer = null;
          if (isBrowseHistoryPopoverOpen()) {
            renderBrowseHistory();
          }
        }, 4000);
        return;
      }
      clearBrowseHistory();
    });
  }

  function positionBrowseHistoryPopover(button, popover) {
    positionMessagePopover(button, popover);
  }

  function closeBrowseHistoryPopover() {
    const popover = document.querySelector(`.${BROWSE_HISTORY_POPOVER_CLASS}`);
    const button = document.querySelector(`.${BROWSE_HISTORY_ENTRY_CLASS}`);
    if (popover) {
      popover.hidden = true;
    }
    if (browseHistoryClearTimer) {
      window.clearTimeout(browseHistoryClearTimer);
      browseHistoryClearTimer = null;
    }
    browseHistoryClearArmed = false;
    button?.setAttribute("aria-expanded", "false");
  }

  function bindBrowseHistoryPopoverOutsideClick() {
    if (browseHistoryPopoverOutsideClickBound) {
      return;
    }

    browseHistoryPopoverOutsideClickBound = true;
    document.addEventListener("pointerdown", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }
      if (event.target.closest(`.${BROWSE_HISTORY_POPOVER_CLASS}, .${BROWSE_HISTORY_ENTRY_CLASS}, .${IMAGE_VIEWER_CLASS}`)) {
        return;
      }
      closeBrowseHistoryPopover();
    }, true);
    window.addEventListener("resize", () => {
      const popover = document.querySelector(`.${BROWSE_HISTORY_POPOVER_CLASS}`);
      const button = document.querySelector(`.${BROWSE_HISTORY_ENTRY_CLASS}`);
      if (popover && button && !popover.hidden) {
        positionBrowseHistoryPopover(button, popover);
      }
    });
  }

  function toggleBrowseHistoryPopover(button) {
    const popover = ensureBrowseHistoryPopover();
    const shouldOpen = popover.hidden;
    if (!shouldOpen) {
      closeBrowseHistoryPopover();
      return;
    }

    closeMessagePopover();
    closeFavoritePopover();
    popover.hidden = false;
    button.setAttribute("aria-expanded", "true");
    positionBrowseHistoryPopover(button, popover);
    bindBrowseHistoryPopoverOutsideClick();
    if (browseHistoryReady) {
      browseHistoryState.loading = false;
      browseHistoryState.error = "";
      renderBrowseHistory();
      loadEmojis().then(() => {
        if (isBrowseHistoryPopoverOpen()) {
          renderBrowseHistory();
        }
      }).catch(() => {});
      return;
    }
    refreshBrowseHistoryFromStorage();
  }

  function handleBrowseHistoryEntryClick(event, button) {
    if (event.__betterBrowseHistoryEntryHandled) {
      return;
    }
    if (event.type === "click" && Date.now() - browseHistoryEntryLastPointerHandledAt < 500) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation?.();
      return;
    }
    event.__betterBrowseHistoryEntryHandled = true;
    if (event.type === "pointerdown") {
      browseHistoryEntryLastPointerHandledAt = Date.now();
    }
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation?.();
    toggleBrowseHistoryPopover(button);
  }

  function bindBrowseHistoryEntryClickDelegation() {
    if (browseHistoryEntryClickBound) {
      return;
    }

    browseHistoryEntryClickBound = true;
    document.addEventListener("pointerdown", (event) => {
      const button = event.target instanceof Element
        ? event.target.closest(`.${BROWSE_HISTORY_ENTRY_CLASS}`)
        : null;
      if (!button) {
        return;
      }
      handleBrowseHistoryEntryClick(event, button);
    }, true);
    document.addEventListener("click", (event) => {
      const button = event.target instanceof Element
        ? event.target.closest(`.${BROWSE_HISTORY_ENTRY_CLASS}`)
        : null;
      if (!button) {
        return;
      }
      handleBrowseHistoryEntryClick(event, button);
    }, true);
  }

  function ensureBrowseHistoryEntry() {
    const favoriteEntry = document.querySelector(`.${FAVORITE_ENTRY_CLASS}`);
    if (!favoriteEntry) {
      removeBrowseHistoryEntry();
      return;
    }

    let entry = document.querySelector(`.${BROWSE_HISTORY_ENTRY_CLASS}`);
    if (!entry) {
      entry = document.createElement("button");
      entry.className = BROWSE_HISTORY_ENTRY_CLASS;
      entry.type = "button";
      entry.title = "查看浏览历史";
      entry.setAttribute("aria-label", "查看浏览历史");
      entry.setAttribute("aria-expanded", "false");
      entry.innerHTML = `
        <svg class="better-xiaoheihe-history-entry__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z"></path>
          <path d="M12.75 6.5h-1.5v6.35l4.6 2.7.75-1.3-3.85-2.25V6.5Z"></path>
        </svg>
      `;
    }
    entry.onpointerdown = (event) => handleBrowseHistoryEntryClick(event, entry);
    entry.onclick = (event) => handleBrowseHistoryEntryClick(event, entry);
    bindBrowseHistoryEntryClickDelegation();

    if (entry.previousElementSibling !== favoriteEntry) {
      favoriteEntry.insertAdjacentElement("afterend", entry);
    }
  }
  // END src\content\browse-history.js
  // BEGIN src\content\header.js
// 顶部收藏、搜索和消息入口。
// 本文件由原入口文件等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function ensureFavoriteEntry() {
    const headerMessageButton = document.querySelector(`.${HEADER_MESSAGE_CLASS}`);
    const nativeMessageButton = document.querySelector(".hb-view-header .message-center__btn");
    const anchor = headerMessageButton || nativeMessageButton;
    if (!anchor) {
      removeFavoriteEntry();
      return;
    }

    let entry = document.querySelector(`.${FAVORITE_ENTRY_CLASS}`);
    if (!entry) {
      entry = document.createElement("button");
      entry.className = FAVORITE_ENTRY_CLASS;
      entry.type = "button";
      entry.innerHTML = `
        <svg class="better-xiaoheihe-favorite-entry__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6.5 4.75A2.25 2.25 0 0 1 8.75 2.5h6.5a2.25 2.25 0 0 1 2.25 2.25v16.1a.75.75 0 0 1-1.18.61L12 18.43l-4.32 3.03a.75.75 0 0 1-1.18-.61V4.75Z"></path>
        </svg>
      `;
      entry.title = "查看收藏";
      entry.setAttribute("aria-label", "查看收藏");
      entry.setAttribute("aria-expanded", "false");
    }
    entry.onpointerdown = (event) => handleFavoriteEntryClick(event, entry);
    entry.onclick = (event) => handleFavoriteEntryClick(event, entry);
    bindFavoriteEntryClickDelegation();

    if (entry.previousElementSibling !== anchor) {
      anchor.insertAdjacentElement("afterend", entry);
    }
  }

  function getCurrentSearchQuery() {
    if (!isSearchPage()) {
      return "";
    }

    try {
      return new URL(window.location.href).searchParams.get("q") || "";
    } catch (error) {
      return "";
    }
  }

  function removeMessagePopover() {
    document.querySelector(`.${MESSAGE_POPOVER_CLASS}`)?.remove();
    document.querySelector(`.${HEADER_MESSAGE_CLASS}`)?.setAttribute("aria-expanded", "false");
  }

  function removeFavoritePopover() {
    document.querySelector(`.${FAVORITE_POPOVER_CLASS}`)?.remove();
    document.querySelector(`.${FAVORITE_ENTRY_CLASS}`)?.setAttribute("aria-expanded", "false");
  }

  function ensureFavoritePopover() {
    let popover = document.querySelector(`.${FAVORITE_POPOVER_CLASS}`);
    if (popover) {
      return popover;
    }

    popover = document.createElement("div");
    popover.className = FAVORITE_POPOVER_CLASS;
    popover.hidden = true;
    popover.setAttribute("role", "dialog");
    popover.setAttribute("aria-label", "收藏");
    popover.innerHTML = `
      <div class="better-message-popover__header">
        <div class="better-message-popover__title">
          <strong>收藏</strong>
        </div>
        <a class="better-favorite-popover__all-link" href="/app/user/favour/content" target="_blank" rel="noopener noreferrer" title="在新标签页打开站内收藏页">
          站内收藏页
          <span aria-hidden="true">›</span>
        </a>
      </div>
      <div class="better-message-popover__body"></div>
    `;
    popover.querySelector(".better-message-popover__body")?.addEventListener("scroll", (event) => {
      handleFavoritePopoverScroll(event.currentTarget);
    });
    bindHeaderPopoverInteractions(popover);
    bindFavoriteBrowserInteractions(popover);
    document.body.appendChild(popover);
    return popover;
  }

  function removeHeaderMessage() {
    document.querySelectorAll(`.${HEADER_MESSAGE_CLASS}`).forEach((entry) => {
      entry.remove();
    });
    removeMessagePopover();
  }

  function ensureMessagePopover() {
    let popover = document.querySelector(`.${MESSAGE_POPOVER_CLASS}`);
    if (popover) {
      return popover;
    }

    popover = document.createElement("div");
    popover.className = MESSAGE_POPOVER_CLASS;
    popover.hidden = true;
    popover.innerHTML = `
      <div class="better-message-popover__header">
        <div class="better-message-popover__title">
          <strong>消息</strong>
        </div>
        <div class="better-message-popover__tabs" role="tablist" aria-label="消息类型">
          <button class="better-message-popover__tab" type="button" role="tab" data-message-tab="reply" aria-selected="true">回复</button>
          <button class="better-message-popover__tab" type="button" role="tab" data-message-tab="award" aria-selected="false">点赞</button>
        </div>
      </div>
      <div class="better-message-popover__body">
        <div class="better-message-popover__state">点击刷新查看消息</div>
      </div>
    `;
    popover.querySelectorAll(".better-message-popover__tab").forEach((tab) => {
      tab.addEventListener("click", (event) => {
        event.preventDefault();
        setMessagePopoverTab(tab.dataset.messageTab || "reply");
      });
    });
    popover.querySelector(".better-message-popover__body")?.addEventListener("scroll", (event) => {
      const body = event.currentTarget;
      const state = getActiveMessageTabState();
      if (
        state.hasMore
        && !state.loading
        && body.scrollTop + body.clientHeight >= body.scrollHeight - 80
      ) {
        fetchAndRenderReplyMessages({ append: true });
      }
    });
    bindHeaderPopoverInteractions(popover);
    document.body.appendChild(popover);
    return popover;
  }

  function positionMessagePopover(button, popover) {
    if (!button || !popover || popover.hidden) {
      return;
    }

    const rect = button.getBoundingClientRect();
    const width = Math.min(420, window.innerWidth - 24);
    const left = Math.min(Math.max(12, rect.right - width), Math.max(12, window.innerWidth - width - 12));
    const top = Math.min(rect.bottom + 10, Math.max(12, window.innerHeight - 80));
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  }

  function positionFavoritePopover(button, popover) {
    positionMessagePopover(button, popover);
  }

  function setMessagePopoverState(contentHtml) {
    const popover = ensureMessagePopover();
    const body = popover.querySelector(".better-message-popover__body");
    if (body) {
      body.innerHTML = contentHtml;
    }
  }

  function renderHeaderPopoverLoading(label) {
    return `
      <div class="better-message-popover__loading-state" role="status" aria-live="polite">
        <span class="better-message-popover__visually-hidden">${escapeHtml(label)}</span>
        ${Array.from({ length: 3 }, () => `
          <div class="better-message-popover__skeleton-card" aria-hidden="true">
            <div class="better-message-popover__skeleton-author">
              <span class="better-message-popover__skeleton better-message-popover__skeleton--avatar"></span>
              <span class="better-message-popover__skeleton better-message-popover__skeleton--name"></span>
            </div>
            <div class="better-message-popover__skeleton-content">
              <div class="better-message-popover__skeleton-copy">
                <span class="better-message-popover__skeleton better-message-popover__skeleton--title"></span>
                <span class="better-message-popover__skeleton better-message-popover__skeleton--text"></span>
                <span class="better-message-popover__skeleton better-message-popover__skeleton--text-short"></span>
              </div>
              <span class="better-message-popover__skeleton better-message-popover__skeleton--thumbnail"></span>
            </div>
            <div class="better-message-popover__skeleton-footer">
              <span class="better-message-popover__skeleton better-message-popover__skeleton--pill"></span>
              <span class="better-message-popover__skeleton better-message-popover__skeleton--pill-short"></span>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function normalizeHeaderProfileId(value) {
    const profileId = String(value || "").trim();
    return /^\d+$/.test(profileId) ? profileId : "";
  }

  function renderHeaderProfileAttributes(profileId, label = "查看用户主页") {
    const normalizedProfileId = normalizeHeaderProfileId(profileId);
    return normalizedProfileId
      ? ` data-better-profile-id="${escapeHtml(normalizedProfileId)}" role="link" tabindex="0" title="${escapeHtml(label)}"`
      : "";
  }

  function renderHeaderImageViewerAttributes(imageUrls, index = 0, label = "查看图片") {
    const urls = (Array.isArray(imageUrls) ? imageUrls : []).filter(isSafeCommentImageUrl);
    return urls.length
      ? ` data-better-image-urls="${escapeHtml(JSON.stringify(urls))}" data-better-image-index="${escapeHtml(index)}" role="button" tabindex="0" aria-label="${escapeHtml(label)}"`
      : "";
  }

  function activateHeaderPopoverInteraction(event) {
    if (!(event.target instanceof Element)) {
      return false;
    }

    const profileTarget = event.target.closest("[data-better-profile-id]");
    if (profileTarget) {
      const profileId = normalizeHeaderProfileId(profileTarget.dataset.betterProfileId);
      if (profileId) {
        event.preventDefault();
        event.stopPropagation();
        window.location.href = `/app/user/profile/${profileId}`;
        return true;
      }
    }

    const imageTarget = event.target.closest("[data-better-image-urls]");
    if (!imageTarget) {
      return false;
    }
    let imageUrls = [];
    try {
      imageUrls = JSON.parse(imageTarget.dataset.betterImageUrls || "[]");
    } catch {
      imageUrls = [];
    }
    if (!Array.isArray(imageUrls) || !imageUrls.length) {
      return false;
    }
    event.preventDefault();
    event.stopPropagation();
    return openImageViewerFromUrls(imageUrls, Number(imageTarget.dataset.betterImageIndex || 0));
  }

  function bindHeaderPopoverInteractions(popover) {
    if (!popover || popover.dataset.interactionsBound === "1") {
      return;
    }
    popover.dataset.interactionsBound = "1";
    popover.addEventListener("click", activateHeaderPopoverInteraction);
    popover.addEventListener("keydown", (event) => {
      if (!["Enter", " "].includes(event.key) || !(event.target instanceof Element)) {
        return;
      }
      if (event.target.closest("[data-better-profile-id], [data-better-image-urls]")) {
        activateHeaderPopoverInteraction(event);
      }
    });
  }

  // 收藏数据归一化、收藏夹适配和列表渲染都在 favorite-browser.js 中实现。

  function getActiveMessageTabState() {
    return messagePopoverState.tabs[messagePopoverState.activeTab] || messagePopoverState.tabs.reply;
  }

  function updateMessagePopoverTabs() {
    const popover = ensureMessagePopover();
    popover.querySelectorAll(".better-message-popover__tab").forEach((tab) => {
      tab.setAttribute("aria-selected", String(tab.dataset.messageTab === messagePopoverState.activeTab));
    });
  }

  function setMessagePopoverTab(tab) {
    messagePopoverState.activeTab = tab === "award" ? "award" : "reply";
    updateMessagePopoverTabs();
    const state = getActiveMessageTabState();
    if (state.messages.length) {
      renderReplyMessages(state);
      return;
    }
    fetchAndRenderReplyMessages();
  }

  function renderReplyMessages(state = getActiveMessageTabState(), options = {}) {
    const messages = state.messages || [];

    if (!messages.length) {
      setMessagePopoverState(`<div class="better-message-popover__state">暂时没有新的${messagePopoverState.activeTab === "award" ? "点赞" : "回复"}消息</div>`);
      return;
    }

    const animateFrom = Number.isFinite(options.animateFrom) ? Math.max(0, options.animateFrom) : messages.length;
    setMessagePopoverState(messages.map((message, messageIndex) => {
      const actors = Array.isArray(message.actors) ? message.actors : [];
      const visibleActors = actors.slice(0, 3);
      const hiddenActorCount = Math.max(0, Number(message.awardCount || actors.length || 0) - visibleActors.length);
      const actorAvatarHtml = visibleActors.length ? `
        <div class="better-message-popover__likers">
          ${visibleActors.map((actor) => actor.avatar
            ? `<img class="better-message-popover__liker-avatar" src="${escapeHtml(actor.avatar)}" alt=""${renderHeaderProfileAttributes(actor.id)}>`
            : `<span class="better-message-popover__liker-avatar"${renderHeaderProfileAttributes(actor.id)}>${escapeHtml(actor.avatarFallback)}</span>`).join("")}
          ${hiddenActorCount > 0 ? `<span class="better-message-popover__liker-more">+${escapeHtml(hiddenActorCount)}</span>` : ""}
        </div>
      ` : (message.avatar
        ? `<img class="better-message-popover__avatar" src="${escapeHtml(message.avatar)}" alt=""${renderHeaderProfileAttributes(message.userId)}>`
        : `<div class="better-message-popover__avatar"${renderHeaderProfileAttributes(message.userId)}>${escapeHtml(message.avatarFallback)}</div>`);
      const itemClass = [
        "better-message-popover__item",
        messageIndex >= animateFrom ? "better-message-popover__item--enter" : "",
        message.awardKind === "post" ? "better-message-popover__item--award-post" : "",
        message.awardKind === "comment" ? "better-message-popover__item--award-comment" : ""
      ].filter(Boolean).join(" ");
      return `
      <a class="${itemClass}" href="/app/bbs/link/${escapeHtml(message.linkId)}"${messageIndex >= animateFrom ? ` style="--better-popover-enter-index: ${Math.min(messageIndex - animateFrom, 8)}"` : ""}>
        <div class="better-message-popover__actor">
          ${actorAvatarHtml}
          <div class="better-message-popover__actor-main">
            <div class="better-message-popover__actor-line">
              <span class="better-message-popover__user"${renderHeaderProfileAttributes(message.userId)}>${escapeHtml(message.userName)}</span>
              ${renderUserLevel(message.userLevel)}
              <span class="better-message-popover__action">${escapeHtml(message.actionText)}</span>
              <span class="better-message-popover__type">${escapeHtml(message.typeLabel)}</span>
            </div>
            <span class="better-message-popover__time">${escapeHtml(formatCommentTime(message.timestamp))}</span>
          </div>
        </div>
        ${message.awardKind === "post" ? "" : (message.awardKind === "comment" ? `
          <div class="better-message-popover__comment-target">
            <span class="better-message-popover__comment-target-label">被点赞的评论</span>
            <div class="better-message-popover__content">${renderEmojiTokensInHtml(escapeHtml(message.content))}</div>
            ${message.targetImages?.length ? `
              <div class="better-message-popover__target-images">
                ${message.targetImages.map((url, index) => `<img class="better-message-popover__target-image" src="${escapeHtml(url)}" alt="评论图片 ${escapeHtml(index + 1)}" loading="lazy"${renderHeaderImageViewerAttributes(message.targetImages, index, `查看评论图片 ${index + 1}`)}>`).join("")}
              </div>
            ` : ""}
          </div>
        ` : `
          <div class="better-message-popover__content">${renderEmojiTokensInHtml(escapeHtml(message.content))}</div>
          ${message.contentImages?.length ? `
            <div class="better-message-popover__target-images">
              ${message.contentImages.map((url, index) => `<img class="better-message-popover__target-image" src="${escapeHtml(url)}" alt="回复图片 ${escapeHtml(index + 1)}" loading="lazy"${renderHeaderImageViewerAttributes(message.contentImages, index, `查看回复图片 ${index + 1}`)}>`).join("")}
            </div>
          ` : ""}
          ${message.replyTargetContent ? `
            <div class="better-message-popover__comment-target">
              <span class="better-message-popover__comment-target-label">被回复的内容</span>
              <div class="better-message-popover__content">${renderEmojiTokensInHtml(escapeHtml(message.replyTargetContent))}</div>
            </div>
          ` : ""}
        `)}
        <div class="better-message-popover__post">
          <div class="better-message-popover__context">
            ${message.linkAuthor ? `
              <div class="better-message-popover__post-author">
                ${message.linkAuthorAvatar ? `<img class="better-message-popover__post-author-avatar" src="${escapeHtml(message.linkAuthorAvatar)}" alt=""${renderHeaderProfileAttributes(message.linkAuthorId)}>` : `<span class="better-message-popover__post-author-avatar"${renderHeaderProfileAttributes(message.linkAuthorId)}>${escapeHtml(message.linkAuthorAvatarFallback)}</span>`}
                <span class="better-message-popover__post-author-name"${renderHeaderProfileAttributes(message.linkAuthorId)}>${escapeHtml(message.linkAuthor)}</span>
                ${renderUserLevel(message.linkAuthorLevel)}
              </div>
            ` : ""}
            <div class="better-message-popover__post-content-row">
              <div class="better-message-popover__post-copy">
                <span class="better-message-popover__link-title">${renderEmojiTokensInHtml(escapeHtml(message.title))}</span>
                ${message.description ? `<span class="better-message-popover__link-desc">${renderEmojiTokensInHtml(escapeHtml(message.description))}</span>` : ""}
              </div>
              ${message.linkImages?.length ? `
                <span class="better-message-popover__post-thumbnail"${renderHeaderImageViewerAttributes(message.linkImages, 0, `查看帖子图片，共 ${message.linkImages.length} 张`)}>
                  <img src="${escapeHtml(message.linkImages[0])}" alt="" loading="lazy" decoding="async">
                  ${message.linkImages.length > 1 ? `<span class="better-message-popover__post-image-count">+${escapeHtml(message.linkImages.length - 1)}</span>` : ""}
                </span>
              ` : ""}
            </div>
          </div>
        </div>
        ${(message.topicName || message.topicIcon) ? `<div class="better-message-popover__media-row better-message-popover__message-topic-row">${renderPostBrowserTopic(message)}</div>` : ""}
      </a>
    `;
    }).join("") + (state.loading
      ? '<div class="better-message-popover__footer-state">正在加载更多...</div>'
      : (state.hasMore ? '<div class="better-message-popover__footer-state">继续下滑加载更多</div>' : '<div class="better-message-popover__footer-state">没有更多消息了</div>')));
  }

  function fetchReplyMessages(options = {}) {
    const limit = Number(options.limit || 20);
    const tab = options.tab === "award" ? "award" : "reply";
    return runAfterIdentityCookiesRestored(() => fetch(buildMessageApiUrl({
      limit,
      offset: options.offset || 0,
      listType: tab === "award" ? 1 : 0
    }), {
      credentials: "include",
      headers: {
        accept: "application/json"
      }
    })).then((response) => response.json()).then((data) => {
      if (data?.status !== "ok") {
        throw new Error(data?.message || data?.msg || data?.error || "消息查询失败");
      }
      const rawMessages = data?.result?.messages || data?.result?.list || data?.result?.Lists || data?.messages || [];
      return {
        messages: normalizeReplyMessages(rawMessages, { tab }),
        hasMore: Array.isArray(rawMessages) && rawMessages.length >= limit
      };
    });
  }

  function fetchAndRenderReplyMessages(options = {}) {
    const button = document.querySelector(`.${HEADER_MESSAGE_CLASS}`);
    const popover = ensureMessagePopover();
    const activeTab = messagePopoverState.activeTab;
    const activeState = getActiveMessageTabState();
    if (activeState.loading) {
      return Promise.resolve();
    }
    const append = options.append === true;
    const previousMessageCount = activeState.messages.length;
    activeState.loading = true;
    button?.classList.add("is-loading");
    if (!append) {
      activeState.messages = [];
      activeState.offset = 0;
      activeState.hasMore = true;
      setMessagePopoverState(renderHeaderPopoverLoading(`正在加载${activeTab === "award" ? "点赞" : "回复"}消息`));
    } else {
      renderReplyMessages(activeState);
    }
    return loadEmojis().then(() => fetchReplyMessages({ tab: activeTab, offset: append ? activeState.offset : 0, limit: 20 }))
      .then((payload) => {
        const mergedMessages = append
          ? [...activeState.messages, ...payload.messages]
          : payload.messages;
        const seenMessageIds = new Set();
        activeState.messages = mergedMessages.filter((message) => {
          const key = message.id || `${message.linkId}-${message.timestamp}-${message.content}`;
          if (seenMessageIds.has(key)) {
            return false;
          }
          seenMessageIds.add(key);
          return true;
        });
        activeState.offset = activeState.messages.length;
        activeState.hasMore = payload.hasMore;
        activeState.loading = false;
        renderReplyMessages(activeState, { animateFrom: append ? previousMessageCount : 0 });
      })
      .catch((error) => {
        activeState.loading = false;
        if (append && activeState.messages.length) {
          renderReplyMessages(activeState);
          return;
        }
        setMessagePopoverState(`<div class="better-message-popover__state">${escapeHtml(error?.message || "消息加载失败")}</div>`);
      })
      .finally(() => {
        button?.classList.remove("is-loading");
        positionMessagePopover(button, popover);
      });
  }

  function closeMessagePopover() {
    const popover = document.querySelector(`.${MESSAGE_POPOVER_CLASS}`);
    const button = document.querySelector(`.${HEADER_MESSAGE_CLASS}`);
    if (popover) {
      popover.hidden = true;
    }
    button?.setAttribute("aria-expanded", "false");
  }

  function bindMessagePopoverOutsideClick() {
    if (messagePopoverOutsideClickBound) {
      return;
    }

    messagePopoverOutsideClickBound = true;
    document.addEventListener("pointerdown", (event) => {
      if (event.__betterHeaderMessageHandled) {
        return;
      }
      if (!(event.target instanceof Element)) {
        return;
      }
      if (event.target.closest(`.${MESSAGE_POPOVER_CLASS}, .${HEADER_MESSAGE_CLASS}, .${IMAGE_VIEWER_CLASS}`)) {
        return;
      }
      closeMessagePopover();
    }, true);
    window.addEventListener("resize", () => {
      const popover = document.querySelector(`.${MESSAGE_POPOVER_CLASS}`);
      const button = document.querySelector(`.${HEADER_MESSAGE_CLASS}`);
      if (popover && button && !popover.hidden) {
        positionMessagePopover(button, popover);
      }
    });
  }

  function toggleMessagePopover(button) {
    const popover = ensureMessagePopover();
    const shouldOpen = popover.hidden;
    if (!shouldOpen) {
      closeMessagePopover();
      return;
    }
    popover.hidden = false;
    button.setAttribute("aria-expanded", "true");
    closeFavoritePopover();
    closeBrowseHistoryPopover();
    positionMessagePopover(button, popover);
    bindMessagePopoverOutsideClick();
    fetchAndRenderReplyMessages();
  }

  function closeFavoritePopover() {
    const popover = document.querySelector(`.${FAVORITE_POPOVER_CLASS}`);
    const button = document.querySelector(`.${FAVORITE_ENTRY_CLASS}`);
    if (popover) {
      popover.hidden = true;
    }
    button?.setAttribute("aria-expanded", "false");
  }

  function bindFavoritePopoverOutsideClick() {
    if (favoritePopoverOutsideClickBound) {
      return;
    }

    favoritePopoverOutsideClickBound = true;
    document.addEventListener("pointerdown", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }
      if (event.target.closest(`.${FAVORITE_POPOVER_CLASS}, .${FAVORITE_ENTRY_CLASS}, .${IMAGE_VIEWER_CLASS}`)) {
        return;
      }
      closeFavoritePopover();
    }, true);
    window.addEventListener("resize", () => {
      const popover = document.querySelector(`.${FAVORITE_POPOVER_CLASS}`);
      const button = document.querySelector(`.${FAVORITE_ENTRY_CLASS}`);
      if (popover && button && !popover.hidden) {
        positionFavoritePopover(button, popover);
      }
    });
  }

  function toggleFavoritePopover(button) {
    const popover = ensureFavoritePopover();
    const shouldOpen = popover.hidden;
    if (!shouldOpen) {
      closeFavoritePopover();
      return;
    }
    popover.hidden = false;
    button.setAttribute("aria-expanded", "true");
    closeMessagePopover();
    closeBrowseHistoryPopover();
    positionFavoritePopover(button, popover);
    bindFavoritePopoverOutsideClick();
    openFavoriteBrowser();
  }

  function handleFavoriteEntryClick(event, button) {
    if (event.__betterFavoriteEntryHandled) {
      return;
    }
    if (event.type === "click" && Date.now() - favoriteEntryLastPointerHandledAt < 500) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation?.();
      return;
    }
    event.__betterFavoriteEntryHandled = true;
    if (event.type === "pointerdown") {
      favoriteEntryLastPointerHandledAt = Date.now();
    }
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation?.();
    toggleFavoritePopover(button);
  }

  function bindFavoriteEntryClickDelegation() {
    if (favoriteEntryClickBound) {
      return;
    }

    favoriteEntryClickBound = true;
    document.addEventListener("pointerdown", (event) => {
      const button = event.target instanceof Element
        ? event.target.closest(`.${FAVORITE_ENTRY_CLASS}`)
        : null;
      if (!button) {
        return;
      }
      handleFavoriteEntryClick(event, button);
    }, true);
    document.addEventListener("click", (event) => {
      const button = event.target instanceof Element
        ? event.target.closest(`.${FAVORITE_ENTRY_CLASS}`)
        : null;
      if (!button) {
        return;
      }
      handleFavoriteEntryClick(event, button);
    }, true);
  }

  function handleHeaderMessageClick(event, button) {
    if (event.__betterHeaderMessageHandled) {
      return;
    }
    event.__betterHeaderMessageHandled = true;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation?.();
    toggleMessagePopover(button);
  }

  function bindHeaderMessageClickDelegation() {
    if (headerMessageClickBound) {
      return;
    }

    headerMessageClickBound = true;
    document.addEventListener("click", (event) => {
      const button = event.target instanceof Element
        ? event.target.closest(`.${HEADER_MESSAGE_CLASS}`)
        : null;
      if (!button) {
        return;
      }
      handleHeaderMessageClick(event, button);
    }, true);
  }

  function ensureHeaderMessage(settingsEntry) {
    if (!settingsEntry) {
      removeHeaderMessage();
      return;
    }

    let button = document.querySelector(`.${HEADER_MESSAGE_CLASS}`);
    if (!button) {
      button = document.createElement("button");
      button.className = HEADER_MESSAGE_CLASS;
      button.type = "button";
      button.title = "回复我的";
      button.setAttribute("aria-label", "回复我的");
      button.setAttribute("aria-expanded", "false");
      button.innerHTML = `
        <i aria-hidden="true">
          <svg class="better-header-message__icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6.5h16v11H4z"></path>
            <path d="m4.8 7.2 7.2 5.6 7.2-5.6"></path>
          </svg>
        </i>
      `;
    }
    bindHeaderMessageClickDelegation();

    const favoriteEntry = document.querySelector(`.${FAVORITE_ENTRY_CLASS}`);
    if (favoriteEntry && favoriteEntry.parentElement === settingsEntry.parentElement) {
      if (favoriteEntry.previousElementSibling !== button) {
        favoriteEntry.insertAdjacentElement("beforebegin", button);
      }
      return;
    }

    if (settingsEntry.previousElementSibling !== button) {
      settingsEntry.insertAdjacentElement("beforebegin", button);
    }
  }

  function readHeaderSearchHistory() {
    try {
      const value = JSON.parse(localStorage.getItem(SEARCH_HISTORY_STORAGE_KEY) || "[]");
      if (!Array.isArray(value)) {
        return [];
      }
      return [...new Set(value.map((item) => String(item || "").trim()).filter(Boolean))].slice(0, 12);
    } catch {
      return [];
    }
  }

  function writeHeaderSearchHistory(query) {
    const normalizedQuery = String(query || "").trim();
    if (!normalizedQuery) {
      return;
    }

    try {
      const nextHistory = [
        normalizedQuery,
        ...readHeaderSearchHistory().filter((item) => item !== normalizedQuery)
      ].slice(0, 12);
      localStorage.setItem(SEARCH_HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));
    } catch {
      // Ignore unavailable page storage and continue with the search.
    }
  }

  function closeHeaderSearchHistory(form) {
    const history = form?.querySelector(`.${HEADER_SEARCH_HISTORY_CLASS}`);
    if (history) {
      history.hidden = true;
    }
  }

  function renderHeaderSearchHistory(form) {
    const history = form.querySelector(`.${HEADER_SEARCH_HISTORY_CLASS}`);
    const input = form.querySelector(".better-header-search__input");
    if (!history || !input) {
      return;
    }

    const keyword = input.value.trim().toLocaleLowerCase();
    const items = readHeaderSearchHistory().filter((item) => (
      !keyword || item.toLocaleLowerCase().includes(keyword)
    ));
    history.replaceChildren();
    if (!items.length) {
      history.hidden = true;
      return;
    }

    const title = document.createElement("div");
    title.className = "better-header-search__history-title";
    title.textContent = "搜索历史";
    history.appendChild(title);

    items.forEach((item) => {
      const button = document.createElement("button");
      button.className = "better-header-search__history-item";
      button.type = "button";
      button.setAttribute("role", "option");
      button.textContent = item;
      button.addEventListener("click", () => {
        input.value = item;
        writeHeaderSearchHistory(item);
        closeHeaderSearchHistory(form);
        window.location.href = `/app/search?q=${encodeURIComponent(item)}`;
      });
      history.appendChild(button);
    });
    history.hidden = false;
  }

  function bindHeaderSearchHistoryOutsideClick() {
    if (headerSearchHistoryOutsideClickBound) {
      return;
    }

    headerSearchHistoryOutsideClickBound = true;
    document.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest(`.${HEADER_SEARCH_CLASS}`)) {
        return;
      }
      document.querySelectorAll(`.${HEADER_SEARCH_CLASS}`).forEach(closeHeaderSearchHistory);
    });
  }

  function ensureHeaderSearch(settingsEntry) {
    if (!settingsEntry) {
      removeHeaderSearch();
      return;
    }

    let form = document.querySelector(`.${HEADER_SEARCH_CLASS}`);
    if (!form) {
      form = document.createElement("form");
      form.className = HEADER_SEARCH_CLASS;
      form.setAttribute("role", "search");
      form.innerHTML = `
        <input class="better-header-search__input" type="search" autocomplete="off" placeholder="搜索小黑盒" aria-label="搜索小黑盒">
        <button class="better-header-search__submit" type="submit" aria-label="搜索">
          <i class="hb-icon" aria-hidden="true">
            <svg class="hb-iconfont" aria-hidden="true">
              <use xlink:href="#icon-common_search_line_24x24"></use>
            </svg>
          </i>
        </button>
        <div class="${HEADER_SEARCH_HISTORY_CLASS}" role="listbox" aria-label="搜索历史" hidden></div>
      `;
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const input = form.querySelector(".better-header-search__input");
        const query = input?.value?.trim() || "";
        writeHeaderSearchHistory(query);
        closeHeaderSearchHistory(form);
        window.location.href = query ? `/app/search?q=${encodeURIComponent(query)}` : "/app/search";
      });
      form.addEventListener("pointerdown", (event) => {
        if (event.target instanceof Element && event.target.closest(`.better-header-search__submit, .${HEADER_SEARCH_HISTORY_CLASS}`)) {
          return;
        }
        const input = form.querySelector(".better-header-search__input");
        input?.focus();
        renderHeaderSearchHistory(form);
      });
      const input = form.querySelector(".better-header-search__input");
      input?.addEventListener("focus", () => renderHeaderSearchHistory(form));
      input?.addEventListener("input", () => renderHeaderSearchHistory(form));
      input?.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          closeHeaderSearchHistory(form);
        }
      });
      bindHeaderSearchHistoryOutsideClick();
    }

    const input = form.querySelector(".better-header-search__input");
    if (input && document.activeElement !== input) {
      input.value = getCurrentSearchQuery();
    }

    const messageButton = document.querySelector(`.${HEADER_MESSAGE_CLASS}`);
    if (messageButton && messageButton.parentElement === settingsEntry.parentElement) {
      if (messageButton.previousElementSibling !== form) {
        messageButton.insertAdjacentElement("beforebegin", form);
      }
      ensureLinkPageToolbar(form);
      return;
    }

    if (settingsEntry.previousElementSibling !== form) {
      settingsEntry.insertAdjacentElement("beforebegin", form);
    }
    ensureLinkPageToolbar(form);
  }

  // ---------------------------------------------------------------------------
  // 文章详情页顶部工具条：AI 总结 / 复制链接
  // 位置：全局搜索框左侧，与搜索框同处顶部一行 flex 布局（不使用固定坐标，
  // 窄窗口时由 CSS 收缩文字、保留图标和 tooltip）。
  // AI 按钮复用 link-page.js / ai-summary.js 的 summarizeLinkPage() 与按钮状态函数，
  // 不新增第二套请求逻辑；旧的白色横条 AI 按钮由 ensureLinkPageAiSummaryButton() 清理。
  // ---------------------------------------------------------------------------
  const NATIVE_LINK_ACTION_LABELS = ["ai", "ai总结", "ai 总结", "总结", "复制", "复制链接", "copy", "copy link"];

  function showHeaderToast(message) {
    if (!message) {
      return;
    }

    let toast = document.querySelector(`.${HEADER_TOAST_CLASS}`);
    if (!toast) {
      toast = document.createElement("div");
      toast.className = HEADER_TOAST_CLASS;
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(headerToastTimer);
    headerToastTimer = window.setTimeout(() => {
      toast?.classList.remove("is-visible");
    }, TOAST_DURATION);
  }

  function getLinkPageCanonicalUrl() {
    const linkId = getCurrentLinkId();
    if (!linkId) {
      return "";
    }
    // 只保留稳定路径，不带来源、排序等临时参数。
    return `${window.location.protocol}//${window.location.host}/app/bbs/link/${linkId}`;
  }

  function copyTextToClipboardFallback(text) {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-1000px";
      textarea.style.left = "-1000px";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      return Boolean(copied);
    } catch (error) {
      return false;
    }
  }

  function copyTextToClipboard(text) {
    if (!text) {
      return Promise.resolve(false);
    }
    if (navigator.clipboard?.writeText) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => copyTextToClipboardFallback(text));
    }
    return Promise.resolve(copyTextToClipboardFallback(text));
  }

  function handleLinkPageToolbarCopy(event) {
    event.preventDefault();
    event.stopPropagation();
    const url = getLinkPageCanonicalUrl();
    return copyTextToClipboard(url).then((copied) => {
      showHeaderToast(copied ? "链接已复制" : "复制失败，请手动复制");
    });
  }

  function createLinkPageToolbar() {
    const toolbar = document.createElement("div");
    toolbar.className = LINK_PAGE_TOOLBAR_CLASS;
    toolbar.setAttribute("role", "toolbar");
    toolbar.setAttribute("aria-label", "文章操作");
    toolbar.innerHTML = `
      <button type="button" class="${LINK_PAGE_TOOLBAR_SUMMARY_CLASS} better-ai-summary-button better-link-page-ai-summary"
        title="AI 总结" aria-label="AI 总结" data-ai-idle-label="AI 总结" data-ai-done-label="查看总结">
        <i class="better-link-page-toolbar__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.4l-1.9-5.6L4.5 10.9 10.1 9 12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"></path></svg>
        </i>
        <span class="better-link-page-toolbar__label" data-ai-button-label>AI 总结</span>
      </button>
      <button type="button" class="${LINK_PAGE_TOOLBAR_COPY_CLASS}" title="复制链接" aria-label="复制链接">
        <i class="better-link-page-toolbar__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16"><rect x="9" y="9" width="10.5" height="10.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"></rect><path d="M6.5 15H5.8A1.8 1.8 0 0 1 4 13.2V5.8A1.8 1.8 0 0 1 5.8 4h7.4A1.8 1.8 0 0 1 15 5.8v.7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path></svg>
        </i>
        <span class="better-link-page-toolbar__label">复制链接</span>
      </button>
    `;

    toolbar.querySelector(`.${LINK_PAGE_TOOLBAR_COPY_CLASS}`)?.addEventListener("click", handleLinkPageToolbarCopy);
    toolbar.querySelector(`.${LINK_PAGE_TOOLBAR_SUMMARY_CLASS}`)?.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      summarizeLinkPage(event.currentTarget);
    });
    return toolbar;
  }

  function updateLinkPageToolbarState(toolbar) {
    if (!toolbar) {
      return;
    }
    const summaryButton = toolbar.querySelector(`.${LINK_PAGE_TOOLBAR_SUMMARY_CLASS}`);
    if (summaryButton) {
      summaryButton.hidden = !isAiFeatureEnabled();
    }
    toolbar.dataset.linkId = getCurrentLinkId();
  }

  function markNativeLinkPageActions() {
    const container = document.querySelector(".hb-bbs-link__header .page-header__container, #page-bbs-link .page-header__container");
    if (!container) {
      return;
    }
    container.querySelectorAll("button, a[href], [role='button']").forEach((element) => {
      if (element.closest(`.${LINK_PAGE_TOOLBAR_CLASS}`)) {
        return;
      }
      const label = [element.getAttribute("aria-label"), element.getAttribute("title"), element.textContent]
        .filter(Boolean)
        .join(" ")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
      if (!label) {
        return;
      }
      if (label.includes("返回") || label === "back" || label.startsWith("back ") || label.endsWith(" back")) {
        element.removeAttribute("data-better-relocated-action");
        return;
      }
      if (NATIVE_LINK_ACTION_LABELS.some((candidate) => label === candidate || label.includes(candidate))) {
        element.setAttribute("data-better-relocated-action", "true");
      }
    });
  }

  function restoreNativeLinkPageActions() {
    document.querySelectorAll("[data-better-relocated-action]").forEach((element) => {
      element.removeAttribute("data-better-relocated-action");
    });
  }

  function removeLinkPageToolbar() {
    document.querySelectorAll(`.${LINK_PAGE_TOOLBAR_CLASS}`).forEach((toolbar) => toolbar.remove());
  }

  function ensureLinkPageToolbar(searchForm) {
    if (!isLinkPage()) {
      removeLinkPageToolbar();
      restoreNativeLinkPageActions();
      return null;
    }

    const form = searchForm || document.querySelector(`.${HEADER_SEARCH_CLASS}`);
    if (!form) {
      // 搜索框还没插入时先不建工具条，等 ensureHeaderSearch() 再来一次。
      return null;
    }

    let toolbar = document.querySelector(`.${LINK_PAGE_TOOLBAR_CLASS}`);
    if (!toolbar) {
      toolbar = createLinkPageToolbar();
    }
    if (toolbar.parentElement !== form.parentElement || toolbar.nextElementSibling !== form) {
      form.insertAdjacentElement("beforebegin", toolbar);
    }
    updateLinkPageToolbarState(toolbar);
    markNativeLinkPageActions();
    return toolbar;
  }

  function setHeaderMoreMenuOpen(menu, isOpen) {
    menu.classList.toggle(HEADER_MORE_MENU_OPEN_CLASS, isOpen);
    menu.querySelector(`.${HEADER_MORE_MENU_TOGGLE_CLASS}`)?.setAttribute("aria-expanded", String(isOpen));
  }

  function closeHeaderMoreMenu() {
    document.querySelectorAll(`.${HEADER_MORE_MENU_CLASS}.${HEADER_MORE_MENU_OPEN_CLASS}`).forEach((menu) => {
      setHeaderMoreMenuOpen(menu, false);
    });
  }

  function bindHeaderMoreMenuOutsideClick() {
    if (headerMoreMenuOutsideClickBound) {
      return;
    }

    headerMoreMenuOutsideClickBound = true;
    document.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest(`.${HEADER_MORE_MENU_CLASS}`)) {
        return;
      }
      closeHeaderMoreMenu();
    });
  }

  function removeHeaderMoreMenu() {
    document.querySelectorAll(`.${HEADER_MORE_MENU_CLASS}`).forEach((menu) => {
      menu.remove();
    });
    document.querySelectorAll(`.${HEADER_MORE_MENU_SOURCE_CLASS}`).forEach((button) => {
      button.classList.remove(HEADER_MORE_MENU_SOURCE_CLASS);
    });
  }

  function ensureHeaderMoreMenu() {
    const navLinks = document.querySelector(".nav .nav-links");
    if (!navLinks) {
      return;
    }

    const secondaryLabels = new Set(["小黑盒加速器", "黑盒语音", "黑盒工坊", "开放平台", "加入我们"]);
    const nativeButtons = Array.from(navLinks.querySelectorAll(":scope > button.nav-link"));
    const sourceButtons = nativeButtons.filter((button) => secondaryLabels.has(button.textContent?.trim() || ""));
    sourceButtons.forEach((button) => button.classList.add(HEADER_MORE_MENU_SOURCE_CLASS));

    if (!sourceButtons.length) {
      return;
    }

    let menu = navLinks.querySelector(`:scope > .${HEADER_MORE_MENU_CLASS}`);
    if (!menu) {
      menu = document.createElement("div");
      menu.className = HEADER_MORE_MENU_CLASS;

      const toggle = document.createElement("button");
      toggle.className = HEADER_MORE_MENU_TOGGLE_CLASS;
      toggle.type = "button";
      toggle.setAttribute("aria-haspopup", "menu");
      toggle.setAttribute("aria-expanded", "false");
      toggle.innerHTML = `
        <span>更多</span>
        <i class="hb-icon" aria-hidden="true">
          <svg class="hb-iconfont" aria-hidden="true">
            <use xlink:href="#icon-common_arrow_down_line_24x24"></use>
          </svg>
        </i>
      `;
      toggle.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        setHeaderMoreMenuOpen(menu, !menu.classList.contains(HEADER_MORE_MENU_OPEN_CLASS));
      });

      const panel = document.createElement("div");
      panel.className = HEADER_MORE_MENU_PANEL_CLASS;
      panel.setAttribute("role", "menu");
      panel.addEventListener("click", (event) => {
        const item = event.target instanceof Element
          ? event.target.closest("[data-header-more-label]")
          : null;
        if (!item) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();
        const label = item.dataset.headerMoreLabel || "";
        const source = Array.from(navLinks.querySelectorAll(`:scope > button.${HEADER_MORE_MENU_SOURCE_CLASS}`))
          .find((button) => button.textContent?.trim() === label);
        closeHeaderMoreMenu();
        source?.click();
      });

      menu.append(toggle, panel);
      const communityButton = nativeButtons.find((button) => button.textContent?.trim() === "社区");
      if (communityButton) {
        communityButton.insertAdjacentElement("afterend", menu);
      } else {
        navLinks.appendChild(menu);
      }
    }

    const panel = menu.querySelector(`.${HEADER_MORE_MENU_PANEL_CLASS}`);
    const signature = sourceButtons.map((button) => button.textContent?.trim() || "").join("|");
    if (panel && panel.dataset.signature !== signature) {
      panel.dataset.signature = signature;
      panel.replaceChildren(...sourceButtons.map((button) => {
        const item = document.createElement("button");
        item.type = "button";
        item.setAttribute("role", "menuitem");
        item.dataset.headerMoreLabel = button.textContent?.trim() || "";
        item.textContent = button.textContent?.trim() || "";
        return item;
      }));
    }

    bindHeaderMoreMenuOutsideClick();
  }

  function ensureSettingsEntry() {
    const favoriteEntry = document.querySelector(`.${FAVORITE_ENTRY_CLASS}`);
    const messageButton = document.querySelector(".hb-view-header .message-center__btn");
    const publishButton = document.querySelector(".nav-actions .publish-btn");
    const anchor = favoriteEntry || messageButton;
    if (!publishButton && !anchor) {
      removeSettingsEntry();
      return;
    }

    let entry = document.querySelector(`.${SETTINGS_ENTRY_CLASS}`);
    if (!entry) {
      entry = document.createElement("button");
      entry.className = SETTINGS_ENTRY_CLASS;
      entry.type = "button";
      entry.title = "设置";
      entry.setAttribute("aria-label", "设置");
      entry.setAttribute("aria-expanded", "false");
      entry.innerHTML = '<i class="hb-icon heybox-common_setting_line_24x24" aria-hidden="true">⚙</i>';
      entry.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleSettingsPanel(entry);
      });
    }

    entry.classList.toggle("better-xiaoheihe-settings-entry--before-publish", Boolean(publishButton));
    if (publishButton) {
      if (entry.nextElementSibling !== publishButton) {
        publishButton.insertAdjacentElement("beforebegin", entry);
      }
      ensureHeaderSearch(entry);
      ensureHeaderMessage(entry);
      ensureFavoriteEntry();
      ensureBrowseHistoryEntry();
      return;
    }

    if (entry.previousElementSibling !== anchor) {
      anchor.insertAdjacentElement("afterend", entry);
    }
    ensureHeaderSearch(entry);
    ensureHeaderMessage(entry);
    ensureFavoriteEntry();
    ensureBrowseHistoryEntry();
  }



  // END src\content\header.js
  // BEGIN src\content\link-page.js
// 帖子详情页评论过滤、排序和详情页 AI 总结入口。
// 本文件由原入口文件等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function filterLinkPageComments() {
    if (!isLinkPage()) {
      return 0;
    }

    let hiddenCount = 0;

    // Iterate over all top-level comment containers
    document.querySelectorAll('.link-comment__list .link-comment__comment-item').forEach(topLevelItem => {
      // Reset display style for the top-level item and all its replies before re-evaluating
      topLevelItem.style.display = '';
      topLevelItem.querySelectorAll('.comment-children-item').forEach(reply => {
        reply.style.display = '';
      });

      // Check the top-level comment itself
      const topLevelUsernameEl = topLevelItem.querySelector('.info-box__username');
      const topLevelContentEl = topLevelItem.querySelector('.comment-item__content');
      const topLevelUsername = topLevelUsernameEl?.textContent?.trim() || '';
      const topLevelContentText = topLevelContentEl?.textContent?.trim() || '';
      const topLevelUserLevel = getLevelFromElement(topLevelItem);
      
      // A comment is considered "CY" if its content has the 'cy' class or the username contains 'cy'
      const isTopLevelCy = topLevelContentEl?.classList.contains('cy') || topLevelUsername.toLowerCase().includes('cy');
      const isTopLevelBlocked = isBlockedByKeyword({ text: topLevelContentText, user: { username: topLevelUsername } });
      const isTopLevelBlockedByLevel = shouldHideByLevel(topLevelUserLevel, BLOCKED_KEYWORD_SCOPES.COMMENT);

      if ((hideCyComments && isTopLevelCy) || isTopLevelBlocked || isTopLevelBlockedByLevel) {
        topLevelItem.style.display = 'none';
        hiddenCount++; // Count the hidden top-level comment
      } else {
        // If top-level is not hidden, check its replies individually
        topLevelItem.querySelectorAll('.comment-children-item').forEach(replyItem => {
          const replyUsernameEl = replyItem.querySelector('.children-item__comment-creator');
          const replyContentEl = replyItem.querySelector('.children-item__comment-content');
          const replyUsername = replyUsernameEl?.textContent?.trim() || '';
          const replyContentText = replyContentEl?.textContent?.trim() || '';
          const replyUserLevel = getLevelFromElement(replyItem);

          const isReplyCy = replyContentEl?.classList.contains('cy') || replyUsername.toLowerCase().includes('cy');
          const isReplyBlocked = isBlockedByKeyword({ text: replyContentText, user: { username: replyUsername } });
          const isReplyBlockedByLevel = shouldHideByLevel(replyUserLevel, BLOCKED_KEYWORD_SCOPES.COMMENT);

          if ((hideCyComments && isReplyCy) || isReplyBlocked || isReplyBlockedByLevel) {
            replyItem.style.display = 'none';
            hiddenCount++; // Count each hidden reply
          }
        });
      }
    });

    return hiddenCount;
  }

  function getLinkPageCommentOriginalIndex(item) {
    if (!item.dataset.betterOriginalIndex) {
      const siblings = Array.from(item.parentElement?.querySelectorAll('.link-comment__comment-item') || []);
      item.dataset.betterOriginalIndex = String(Math.max(0, siblings.indexOf(item)));
    }
    return Number.parseInt(item.dataset.betterOriginalIndex, 10) || 0;
  }

  function normalizeLinkPageCommentTimestamp(value) {
    const text = String(value || '').trim();
    if (!text) {
      return 0;
    }

    const numericValue = Number(text);
    if (Number.isFinite(numericValue) && numericValue > 0) {
      return numericValue > 100000000000 ? numericValue : numericValue * 1000;
    }

    const parsedValue = Date.parse(text.replace(/\//g, '-'));
    return Number.isFinite(parsedValue) ? parsedValue : 0;
  }

  function getLinkPageCommentExactTime(timeElement) {
    if (!timeElement) {
      return 0;
    }

    const candidates = [
      timeElement.getAttribute('datetime'),
      timeElement.getAttribute('data-time'),
      timeElement.getAttribute('data-timestamp'),
      timeElement.getAttribute('data-create-at'),
      timeElement.getAttribute('data-created-at'),
      timeElement.getAttribute('title')
    ];
    for (const candidate of candidates) {
      const timestamp = normalizeLinkPageCommentTimestamp(candidate);
      if (timestamp) {
        return timestamp;
      }
    }
    return 0;
  }

  function getLinkPageCommentCreateTime(item, sortNow = Date.now()) {
    const cachedTime = linkPageCommentTimeCache.get(item);
    if (Number.isFinite(cachedTime)) {
      return cachedTime;
    }

    const timeElement = item.querySelector('.info-box__time, .comment-item__time, time, [class*="time"]');
    const exactTime = getLinkPageCommentExactTime(timeElement);
    if (exactTime) {
      linkPageCommentTimeCache.set(item, exactTime);
      return exactTime;
    }

    const text = timeElement?.textContent?.trim() || '';
    const dateTimeMatch = text.match(/(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})(?:日)?(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
    let timestamp = 0;
    if (dateTimeMatch) {
      timestamp = new Date(
        Number(dateTimeMatch[1]),
        Number(dateTimeMatch[2]) - 1,
        Number(dateTimeMatch[3]),
        Number(dateTimeMatch[4] || 0),
        Number(dateTimeMatch[5] || 0),
        Number(dateTimeMatch[6] || 0)
      ).getTime() || 0;
    } else if (/\d+\s*分钟前/.test(text)) {
      timestamp = sortNow - (Number.parseInt(text, 10) || 0) * 60 * 1000;
    } else if (/\d+\s*小时前/.test(text)) {
      timestamp = sortNow - (Number.parseInt(text, 10) || 0) * 60 * 60 * 1000;
    } else if (/\d+\s*天前/.test(text)) {
      timestamp = sortNow - (Number.parseInt(text, 10) || 0) * 24 * 60 * 60 * 1000;
    }

    if (timestamp) {
      linkPageCommentTimeCache.set(item, timestamp);
    }
    return timestamp;
  }

  function isLinkPageOwnerComment(item) {
    return Boolean(item.querySelector('.better-comment-preview__owner'))
      || /作者/.test(item.querySelector('.info-box__username')?.parentElement?.textContent || '');
  }

  function compareLinkPageCommentItems(left, right, sortNow) {
    if (commentPreviewSort === COMMENT_PREVIEW_SORTS.NEWEST) {
      const timeDiff = getLinkPageCommentCreateTime(right, sortNow) - getLinkPageCommentCreateTime(left, sortNow);
      return timeDiff || getLinkPageCommentOriginalIndex(left) - getLinkPageCommentOriginalIndex(right);
    }
    if (commentPreviewSort === COMMENT_PREVIEW_SORTS.AUTHOR) {
      const ownerDiff = Number(isLinkPageOwnerComment(right)) - Number(isLinkPageOwnerComment(left));
      return ownerDiff || getLinkPageCommentOriginalIndex(left) - getLinkPageCommentOriginalIndex(right);
    }
    return getLinkPageCommentOriginalIndex(left) - getLinkPageCommentOriginalIndex(right);
  }

  function sortLinkPageComments() {
    const items = Array.from(document.querySelectorAll('.link-comment__list > .link-comment__comment-item'));
    items.forEach(getLinkPageCommentOriginalIndex);

    if (commentPreviewSort === COMMENT_PREVIEW_SORTS.DEFAULT) {
      items.forEach((item) => {
        if (item.style.order) {
          item.style.order = '';
        }
      });
      return;
    }

    const sortNow = Date.now();
    [...items].sort((left, right) => compareLinkPageCommentItems(left, right, sortNow)).forEach((item, index) => {
      const nextOrder = String(index + 1);
      if (item.style.order !== nextOrder) {
        item.style.order = nextOrder;
      }
    });
  }

  function updateLinkPageFilterControls() {
    if (!isLinkPage()) {
      return;
    }

    const toggleButton = document.querySelector('.link-comment .better-comment-preview__cy-toggle');
    if (!toggleButton) {
      return;
    }

    toggleButton.setAttribute('aria-pressed', hideCyComments ? 'true' : 'false');
    toggleButton.setAttribute('title', hideCyComments ? '显示插眼及屏蔽评论' : '隐藏插眼及屏蔽评论');

    sortLinkPageComments();
    syncCommentSortControls();
    const hiddenCount = filterLinkPageComments();

    const countSpan = document.querySelector('.link-comment .better-comment-preview__filtered-count');
    if (countSpan) {
      countSpan.textContent = hiddenCount > 0 ? `${hiddenCount}` : '';
      countSpan.title = `已屏蔽 ${hiddenCount} 条评论`;
    }
  }

  function getLinkPageAiSummaryButton() {
    return document.querySelector(`.${LINK_PAGE_TOOLBAR_SUMMARY_CLASS}`)
      || document.querySelector(".hb-bbs-link__header .better-link-page-ai-summary");
  }

  function ensureLinkPageAiSummaryButton() {
    // AI 总结入口已迁移到顶部工具条（header.js 的 ensureLinkPageToolbar），
    // 这里只负责清理旧版挂在白色横条里的按钮，并同步工具条按钮的 AI 开关和完成态。
    document.querySelectorAll(".hb-bbs-link__header .better-link-page-ai-summary").forEach((button) => {
      if (!button.closest(`.${LINK_PAGE_TOOLBAR_CLASS}`)) {
        button.remove();
      }
    });

    const button = getLinkPageAiSummaryButton();
    if (!button) {
      return;
    }
    if (!isAiFeatureEnabled()) {
      button.hidden = true;
      return;
    }
    button.hidden = false;
    const linkId = getCurrentLinkId();
    setAiButtonComplete(button, Boolean(linkId && aiSummaryCache.has(linkId)));
  }

  function ensureLinkPageFilterControls() {
    const mountPoint = document.querySelector('.link-comment .hb-cpt__pagination-inner');
    if (!mountPoint) {
      return null;
    }

    if (!mountPoint.querySelector('.better-comment-preview__toolbar')) {
      const toolbar = document.createElement('div');
      toolbar.className = 'better-comment-preview__toolbar';

      const sortWrapper = document.createElement('div');
      sortWrapper.innerHTML = renderCommentSortControls();
      const sortControls = sortWrapper.firstElementChild;

      const toggleButton = document.createElement('button');
      toggleButton.className = 'better-comment-preview__cy-toggle';
      toggleButton.type = 'button';

      const switchSpan = document.createElement('span');
      switchSpan.className = 'better-comment-preview__cy-toggle-switch';
      switchSpan.setAttribute('aria-hidden', 'true');

      const labelSpan = document.createElement('span');
      labelSpan.textContent = '屏蔽CY';

      const countSpan = document.createElement('span');
      countSpan.className = 'better-comment-preview__filtered-count';

      toggleButton.append(switchSpan, labelSpan);
      toolbar.append(sortControls, toggleButton, countSpan);

      toggleButton.addEventListener('click', () => {
        setHideCyComments(!hideCyComments);
      });

      mountPoint.append(toolbar);
    }

    const toolbar = mountPoint.querySelector('.better-comment-preview__toolbar');
    if (toolbar && !toolbar.querySelector('.better-comment-preview__sort-group')) {
      const sortWrapper = document.createElement('div');
      sortWrapper.innerHTML = renderCommentSortControls();
      toolbar.insertAdjacentElement('afterbegin', sortWrapper.firstElementChild);
    }
    if (toolbar) {
      bindLinkPageSortControls(toolbar);
    }
    return toolbar;
  }

  function restoreLinkPageRelatedContent() {
    const mountPoints = [...document.querySelectorAll(`#page-bbs-link .${RELATED_CONTENT_MOUNT_CLASS}`)];
    if (!mountPoints.length) {
      return;
    }

    const source = document.querySelector('#page-bbs-link .cpt-right-side .dynamic-content');
    if (source) {
      mountPoints.forEach((mountPoint) => {
        [...mountPoint.children].forEach((block) => source.appendChild(block));
        mountPoint.remove();
      });
    }
  }

  function ensureLinkPageRelatedTopicRow(mountPoint) {
    const topicContainer = mountPoint.querySelector(
      '.bbs-link__related-recommend.topic .related-recommend__container'
    );
    if (!topicContainer) {
      return;
    }

    let topicRow = topicContainer.querySelector(`.${RELATED_TOPIC_ROW_CLASS}`);
    if (!topicRow) {
      topicRow = document.createElement('div');
      topicRow.className = RELATED_TOPIC_ROW_CLASS;
      topicRow.setAttribute('role', 'list');
      topicContainer.append(topicRow);
    }

    [...topicContainer.children]
      .filter((child) => child.matches('.related-recommend__link-item--topic'))
      .forEach((topic) => topicRow.appendChild(topic));

    topicRow.querySelectorAll('.related-recommend__link-item--topic').forEach((topic) => {
      if (topic.dataset.betterTopicClickBound === 'true') {
        return;
      }

      const triggerTopicButton = () => topic.querySelector('.hot-topic__look')?.click();
      topic.dataset.betterTopicClickBound = 'true';
      topic.setAttribute('role', 'button');
      topic.tabIndex = 0;
      topic.addEventListener('click', (event) => {
        if (event.target.closest('.hot-topic__look')) {
          return;
        }
        triggerTopicButton();
      });
      topic.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') {
          return;
        }
        event.preventDefault();
        triggerTopicButton();
      });
    });
  }

  function hasLinkPageSimilarContent(block) {
    return Boolean(block?.querySelector('.related-recommend__link-item--content'));
  }

  function isStoredBooleanEnabled(value) {
    return value === true || value === '1' || value === 'true';
  }

  function syncSimilarContentDisabledState(savedState) {
    const isDisabled = isStoredBooleanEnabled(savedState);
    if (isDisabled === similarContentDisabled) {
      return;
    }

    similarContentDisabled = isDisabled;
    moveLinkPageRelatedContent();
    if (activeSettingsTab === SETTINGS_TABS.GENERAL) {
      renderSettingsPanel();
    }
  }

  function setSimilarContentDisabled(isDisabled) {
    syncSimilarContentDisabledState(isDisabled);
    saveLocalSettings({
      [SIMILAR_CONTENT_DISABLED_STORAGE_KEY]: isDisabled === true
    });
  }

  function syncRecommendedCommunitiesDisabledState(savedState) {
    const isDisabled = isStoredBooleanEnabled(savedState);
    if (isDisabled === recommendedCommunitiesDisabled) {
      return;
    }

    recommendedCommunitiesDisabled = isDisabled;
    moveLinkPageRelatedContent();
    if (activeSettingsTab === SETTINGS_TABS.GENERAL) {
      renderSettingsPanel();
    }
  }

  function setRecommendedCommunitiesDisabled(isDisabled) {
    syncRecommendedCommunitiesDisabledState(isDisabled);
    saveLocalSettings({
      [RECOMMENDED_COMMUNITIES_DISABLED_STORAGE_KEY]: isDisabled === true
    });
  }

  function ensureLinkPageRelatedCloseButton(block, type) {
    const header = block.querySelector('.related-recommend__container--header');
    if (!header) {
      return;
    }

    let closeButton = header.querySelector(`.${RELATED_CONTENT_CLOSE_CLASS}`);
    if (!closeButton) {
      closeButton = document.createElement('button');
      closeButton.className = RELATED_CONTENT_CLOSE_CLASS;
      closeButton.type = 'button';
      closeButton.textContent = '×';
      closeButton.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (type === 'content') {
          setSimilarContentDisabled(true);
        } else {
          setRecommendedCommunitiesDisabled(true);
        }
      });
      header.appendChild(closeButton);
    }

    const label = type === 'content' ? '相似内容' : '为你推荐';
    closeButton.setAttribute('aria-label', `关闭${label}`);
    closeButton.setAttribute('title', `关闭${label}`);
  }

  function updateLinkPageRelatedContentVisibility(mountPoint, hasSimilarContent) {
    const contentBlock = mountPoint.querySelector('.bbs-link__related-recommend.content');
    const topicBlock = mountPoint.querySelector('.bbs-link__related-recommend.topic');
    if (contentBlock) {
      ensureLinkPageRelatedCloseButton(contentBlock, 'content');
      contentBlock.hidden = similarContentDisabled;
    }
    if (topicBlock) {
      ensureLinkPageRelatedCloseButton(topicBlock, 'topic');
      topicBlock.hidden = recommendedCommunitiesDisabled || !hasSimilarContent;
    }

    mountPoint.hidden = ![contentBlock, topicBlock].some((block) => block && !block.hidden);
  }

  function moveLinkPageRelatedContent() {
    if (!isLinkPage()) {
      return;
    }

    const source = document.querySelector('#page-bbs-link .cpt-right-side .dynamic-content');
    const postContent = document.querySelector('#page-bbs-link .hb-bbs-link__content');
    const existingMountPoint = document.querySelector(`#page-bbs-link .${RELATED_CONTENT_MOUNT_CLASS}`);
    if (!source || !postContent) {
      return;
    }

    const blocks = [...source.children].filter((child) => (
      child.matches('.bbs-link__related-recommend.content, .bbs-link__related-recommend.topic')
    ));
    const sourceContentBlock = blocks.find((block) => block.classList.contains('content'));
    const mountedContentBlock = existingMountPoint?.querySelector('.bbs-link__related-recommend.content');
    const hasSimilarContent = hasLinkPageSimilarContent(sourceContentBlock)
      || hasLinkPageSimilarContent(mountedContentBlock);
    if (!hasSimilarContent) {
      if (existingMountPoint) {
        existingMountPoint.hidden = true;
      }
      return;
    }

    const blocksToMove = blocks.filter((block) => {
      if (block.classList.contains('content')) {
        return !similarContentDisabled;
      }
      return !recommendedCommunitiesDisabled;
    });

    if (!blocksToMove.length && !existingMountPoint) {
      return;
    }

    let mountPoint = existingMountPoint;
    if (!mountPoint) {
      mountPoint = document.createElement('section');
      mountPoint.className = RELATED_CONTENT_MOUNT_CLASS;
      mountPoint.setAttribute('aria-label', '相关内容');
      postContent.insertAdjacentElement('afterend', mountPoint);
    }

    blocksToMove.forEach((block) => mountPoint.appendChild(block));
    if (mountPoint.querySelector('.bbs-link__related-recommend.topic')) {
      ensureLinkPageRelatedTopicRow(mountPoint);
    }
    updateLinkPageRelatedContentVisibility(mountPoint, hasSimilarContent);
  }

  function addFilterToBbsLink({ moveRelatedContent = true } = {}) {
    if (!isLinkPage()) {
      return;
    }

    // 只在这里记录一次浏览历史：详情页主要容器和标题出现后才写入，加载失败不会留下记录。
    scheduleBrowseHistoryRecord();

    if (moveRelatedContent) {
      moveLinkPageRelatedContent();
    }
    ensureLinkPageCommentUserLevels();
    moveLinkPageEmptyStateIntoCommentPanel();
    ensureLinkPageAiSummaryButton();

    if (!ensureLinkPageFilterControls()) {
      return;
    }

    updateLinkPageFilterControls();
  }

  function refreshAllCommentFilters() {
    renderAllPreviews();
    updateLinkPageFilterControls();
  }

  function refreshAllKeywordFilters() {
    refreshFeedItemFilters();
    refreshAllCommentFilters();
  }

  function scheduleKeywordFiltersRefresh() {
    refreshAllKeywordFilters();
    window.requestAnimationFrame(refreshAllKeywordFilters);
    window.setTimeout(refreshAllKeywordFilters, 120);
  }

  // END src\content\link-page.js
  // BEGIN src\content\navigation.js
// 路由监听、页面观察、全局事件绑定和启动流程。
// 本文件由原入口文件等价拆分而来，请通过 scripts/build-source-bundles.ps1 重新生成入口文件。
  function removeLinkPageRelatedContent() {
    document.querySelectorAll(`#page-bbs-link .${RELATED_CONTENT_MOUNT_CLASS}`).forEach((mountPoint) => {
      mountPoint.remove();
    });
  }

  function handlePage() {
    const currentLinkPagePath = isLinkPage()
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
    document.documentElement.classList.toggle(LINK_DETAIL_LAYOUT_CLASS, isLinkPage());
    applyFeedLayoutSettings();
    moveLeftMenuToTop();
    moveSearchHotListToLeftSidebar();
    removeRightContent();
    if (isLinkPage()) {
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
      handlingPage = true;
      handlePage();
      handlingPage = false;
    });
  }

  function scheduleHandlePageAfterRoute() {
    window.setTimeout(scheduleHandlePage, 0);
    window.setTimeout(scheduleHandlePage, 120);
  }

  function scheduleLinkPageFilterRefresh() {
    if (!isLinkPage()) {
      return;
    }

    if (linkPageFilterRefreshTimer) {
      window.clearTimeout(linkPageFilterRefreshTimer);
    }
    window.requestAnimationFrame(() => {
      moveLinkPageRelatedContent();
      updateLinkPageFilterControls();
    });
    linkPageFilterRefreshTimer = window.setTimeout(() => {
      linkPageFilterRefreshTimer = null;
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
    return mutationNodeMatches(target, selector);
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

  function shouldRefreshHeaderChromeForMutations(mutations) {
    const headerChromeSelector = [
      ".hb-view-header .message-center__btn",
      ".nav-actions .publish-btn",
      ".nav .nav-links"
    ].join(", ");

    return mutations.some((mutation) => {
      if (mutationTargetMatches(mutation, headerChromeSelector)) {
        return true;
      }

      const changedNodes = [...mutation.addedNodes, ...mutation.removedNodes];
      return changedNodes.some((node) => mutationNodeMatches(node, headerChromeSelector));
    });
  }

  function shouldRefreshHomePageForMutations(mutations) {
    const homeStructureSelector = [
      FEED_ITEM_SELECTOR,
      `.${ROW_CLASS}`,
      ".hb-bbs-home",
      ".bbs-home__content-list",
      ".bbs-home__content-item",
      ".bbs-content__video_wrapper"
    ].join(", ");

    return mutations.some((mutation) => {
      const changedNodes = [...mutation.addedNodes, ...mutation.removedNodes];
      return changedNodes.some((node) => mutationNodeMatches(node, homeStructureSelector));
    });
  }

  function observePage() {
    const observer = new MutationObserver((mutations) => {
      if (handlingPage) {
        return;
      }
      if (isLinkPage()) {
        if (shouldRefreshHeaderChromeForMutations(mutations)) {
          scheduleHandlePage();
        }
        if (shouldRefreshLinkPageForMutations(mutations)) {
          scheduleLinkPageFilterRefresh();
        }
        return;
      }

      if (shouldRefreshHomePageForMutations(mutations)) {
        scheduleHandlePage();
        scheduleLinkPageFilterRefresh();
      }
    });
    observer.observe(document.documentElement, {
      childList: true,
      characterData: true,
      subtree: true
    });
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

    window.addEventListener(LOCAL_SETTINGS_CHANGED_EVENT, (event) => {
      const detail = parseEventDetail(event.detail);
      const values = detail.values || {};
      if (Object.prototype.hasOwnProperty.call(values, HIDE_CY_COMMENTS_STORAGE_KEY)) {
        syncHideCyCommentsState(values[HIDE_CY_COMMENTS_STORAGE_KEY]);
      }
      if (Object.prototype.hasOwnProperty.call(values, BLOCKED_KEYWORDS_STORAGE_KEY)) {
        syncBlockedKeywordsState(values[BLOCKED_KEYWORDS_STORAGE_KEY]);
      }
      if (Object.prototype.hasOwnProperty.call(values, LEVEL_FILTERS_STORAGE_KEY)) {
        syncLevelFiltersState(values[LEVEL_FILTERS_STORAGE_KEY]);
      }
      if (Object.prototype.hasOwnProperty.call(values, COMMENT_PREVIEW_SORT_STORAGE_KEY)) {
        syncCommentPreviewSortState(values[COMMENT_PREVIEW_SORT_STORAGE_KEY]);
      }
      if (Object.prototype.hasOwnProperty.call(values, VIDEO_POSTS_BLOCKED_STORAGE_KEY)) {
        syncVideoPostsBlockedState(values[VIDEO_POSTS_BLOCKED_STORAGE_KEY]);
      }
      if (Object.prototype.hasOwnProperty.call(values, UI_STATE_STORAGE_KEY)) {
        syncUiState(values[UI_STATE_STORAGE_KEY]);
      }
      if (Object.prototype.hasOwnProperty.call(values, COMMENT_EMOJI_USAGE_STORAGE_KEY)) {
        syncEmojiUsageStats(values[COMMENT_EMOJI_USAGE_STORAGE_KEY]);
      }
      if (Object.prototype.hasOwnProperty.call(values, FEED_LAYOUT_SETTINGS_STORAGE_KEY)) {
        syncFeedLayoutSettings(values[FEED_LAYOUT_SETTINGS_STORAGE_KEY]);
      }
      if (Object.prototype.hasOwnProperty.call(values, HOT_SEARCH_DISABLED_STORAGE_KEY)) {
        syncHotSearchDisabledState(values[HOT_SEARCH_DISABLED_STORAGE_KEY]);
      }
      if (Object.prototype.hasOwnProperty.call(values, SIMILAR_CONTENT_DISABLED_STORAGE_KEY)) {
        syncSimilarContentDisabledState(values[SIMILAR_CONTENT_DISABLED_STORAGE_KEY]);
      }
      if (Object.prototype.hasOwnProperty.call(values, RECOMMENDED_COMMUNITIES_DISABLED_STORAGE_KEY)) {
        syncRecommendedCommunitiesDisabledState(values[RECOMMENDED_COMMUNITIES_DISABLED_STORAGE_KEY]);
      }
      if (Object.prototype.hasOwnProperty.call(values, BROWSE_HISTORY_STORAGE_KEY)) {
        syncBrowseHistoryState(values[BROWSE_HISTORY_STORAGE_KEY]);
      }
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
    window.addEventListener(AI_SETTINGS_EVENT, (event) => {
      let settingsDetail = {};
      try {
        settingsDetail = typeof event.detail === "string" ? JSON.parse(event.detail) : (event.detail || {});
      } catch {
        settingsDetail = {};
      }
      const previousSummaryConfigKey = JSON.stringify({
        enabled: aiSettings.enabled,
        provider: aiSettings.provider,
        baseUrl: aiSettings.baseUrl,
        model: aiSettings.model,
        apiKey: aiSettings.apiKey,
        allowEmoji: aiSettings.allowEmoji,
        summaryPrompt: aiSettings.summaryPrompt
      });
      aiSettings = normalizeAiSettings(settingsDetail);
      const nextSummaryConfigKey = JSON.stringify({
        enabled: aiSettings.enabled,
        provider: aiSettings.provider,
        baseUrl: aiSettings.baseUrl,
        model: aiSettings.model,
        apiKey: aiSettings.apiKey,
        allowEmoji: aiSettings.allowEmoji,
        summaryPrompt: aiSettings.summaryPrompt
      });
      if (nextSummaryConfigKey !== previousSummaryConfigKey) {
        aiSummaryCache.clear();
      }
      const settingsPanel = document.querySelector(`.${SETTINGS_PANEL_CLASS}`);
      const isEditingAiSettings = activeSettingsTab === SETTINGS_TABS.AI
        && settingsPanel
        && !settingsPanel.hidden
        && settingsPanel.contains(document.activeElement);
      if (!isEditingAiSettings) {
        renderSettingsPanel();
      }
      syncAiSummaryButtons();
    });
    window.addEventListener(AI_CHAT_RESPONSE_EVENT, handleAiChatResponse);
    window.dispatchEvent(new CustomEvent(AI_SETTINGS_REQUEST_EVENT));
  }

  async function start() {
    installHomeFeedFocusRefreshGuard();
    installApiParamCapture();
    captureExistingApiEntries();
    bindFeedAiCapture();
    bindFeedAwardCapture();
    bindFeedUnfavouriteCapture();
    bindFeedImageCapture();
    bindHeyboxWebLinkCapture();
    bindTopicSearchCapture();
    bindTopicBlockContextMenu();
    bindReplyEmojiOutsideClick();
    installLocalSettingsStateSync();
    await loadLocalSettingsState();
    installAiSettingsSync();
    scheduleHandlePage();
    observePage();
    installRouteHooks();
  }

  if (document.documentElement) {
    start();
  } else {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  }
  // END src\content\navigation.js
})();
