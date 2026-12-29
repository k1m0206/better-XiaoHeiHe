const form = document.querySelector("form");
const fields = form.querySelector("fieldset");
const provider = document.querySelector("#provider");
const address = document.querySelector("#url");
const keyInput = document.querySelector("#key");
const clearKey = document.querySelector("#clear");
const statusText = form.querySelector("output");
const main = document.querySelector("main");
const embedded = window.parent !== window;
let parentOrigin = "";
let saved;

function hasChanges() {
  return Boolean(saved && (provider.value !== saved.provider || address.value !== saved.baseUrl
    || keyInput.value || clearKey.checked));
}

let lastHeight = 0;
let lastDirty = false;
function reportFrameState() {
  if (!parentOrigin) return;
  const height = main.offsetHeight;
  if (height === 0) return;
  const dirty = hasChanges();
  if (height === lastHeight && dirty === lastDirty) return;
  lastHeight = height;
  lastDirty = dirty;
  window.parent.postMessage({ type: AI_CONNECTION_FRAME_STATE, height, dirty }, parentOrigin);
}

function showStatus(message, error = false) {
  statusText.classList.toggle("error", error);
  statusText.textContent = message;
}

function showConnection(value) {
  saved = normalizeAiSettings(value);
  provider.value = saved.provider;
  address.value = saved.baseUrl;
  keyInput.value = "";
  keyInput.placeholder = saved.apiKey ? "已保存，留空保留原密钥" : "可选，按服务商要求填写";
  keyInput.disabled = false;
  clearKey.checked = false;
  clearKey.parentElement.hidden = !saved.apiKey;
  fields.disabled = false;
  reportFrameState();
}

function initializeConnectionForm() {
  if (embedded) {
    document.body.classList.add("embedded");
    new ResizeObserver(reportFrameState).observe(main);
  }
  main.hidden = false;
  chrome.storage.local.get(AI_SETTINGS_STORAGE_KEY, (values) => {
    if (chrome.runtime.lastError) return showStatus("读取配置失败，请重新打开此页。", true);
    showConnection(values[AI_SETTINGS_STORAGE_KEY]);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[AI_SETTINGS_STORAGE_KEY] || fields.disabled) return;
    const value = changes[AI_SETTINGS_STORAGE_KEY].newValue;
    if (value?.connectionRevision === saved?.connectionRevision) return;
    if (hasChanges()) {
      saved = normalizeAiSettings(value);
      clearKey.checked = false;
      clearKey.parentElement.hidden = !saved.apiKey;
      keyInput.disabled = false;
      showStatus("其他页面已更新配置，请确认地址和密钥后再保存。", true);
      reportFrameState();
    } else {
      showConnection(value);
      showStatus("已同步其他页面保存的配置。");
    }
  });
}

provider.addEventListener("change", () => {
  if (!address.value || Object.values(AI_PROVIDER_DEFAULT_BASE_URLS).includes(address.value.replace(/\/+$/, ""))) {
    address.value = AI_PROVIDER_DEFAULT_BASE_URLS[provider.value];
  }
});
clearKey.addEventListener("change", () => { keyInput.disabled = clearKey.checked; });
form.addEventListener("input", () => {
  showStatus("");
  reportFrameState();
});
form.addEventListener("change", reportFrameState);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!saved || fields.disabled || !event.isTrusted) return;
  const url = new URL(address.value);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    return showStatus("请填写 HTTP 或 HTTPS 接口地址，不含账号、查询参数或片段。", true);
  }
  const baseUrl = normalizeBaseUrl(address.value, provider.value);
  const entered = keyInput.value.trim();
  if (saved.apiKey && baseUrl !== saved.baseUrl && !entered && !clearKey.checked) {
    return showStatus("服务地址已变更。请重新输入密钥，或勾选清除原密钥。", true);
  }
  const next = normalizeAiSettings({
    ...saved, provider: provider.value, baseUrl, connectionRevision: Date.now(),
    apiKey: clearKey.checked ? "" : (entered || saved.apiKey), hasApiKey: false
  });
  fields.disabled = true;
  chrome.storage.local.set({ [AI_SETTINGS_STORAGE_KEY]: next }, () => {
    fields.disabled = false;
    if (chrome.runtime.lastError) return showStatus("保存失败，请重试。", true);
    showConnection(next);
    showStatus(embedded ? "接入配置已保存" : "已保存，可以返回小黑盒。");
  });
});

if (!embedded) {
  initializeConnectionForm();
} else if (window.parent === window.top) {
  // Firefox 会清空扩展框架的 referrer。只接受小黑盒顶层页面发送的初始化信号。
  window.addEventListener("message", function onInit(event) {
    if (event.source !== window.parent || event.data !== AI_CONNECTION_INIT) return;
    if (!["https://xiaoheihe.cn", "https://www.xiaoheihe.cn"].includes(event.origin)) return;
    window.removeEventListener("message", onInit);
    parentOrigin = event.origin;
    initializeConnectionForm();
  });
}
