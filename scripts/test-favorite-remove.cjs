// 离线验证“取消收藏”的请求构造、表单与本地状态同步；fetch 仅为桩函数。
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const readSource = (file) => readFileSync(path.join(root, file), "utf8");

function createContext(fetchImpl = () => { throw new Error("未预期的网络请求"); }) {
  const context = vm.createContext({
    URLSearchParams,
    fetch: fetchImpl,
    captureExistingApiEntries() {},
    getCookie: () => "fixture-cookie-id",
    runAfterIdentityCookiesRestored: (task) => Promise.resolve().then(task),
    showHeaderToast() {}
  });
  for (const file of [
    "src/shared/constants.js",
    "src/shared/normalizers.js",
    "src/content/state.js",
    "src/content/api-signing.js",
    "src/content/favorite-browser.js"
  ]) {
    vm.runInContext(readSource(file), context, { filename: file });
  }
  return context;
}

test("取消收藏使用网页签名并提交正确表单", async () => {
  const calls = [];
  const context = createContext(async (url, options) => {
    calls.push({ url, options });
    return {
      ok: true,
      status: 200,
      json: async () => ({ status: "ok", result: {} })
    };
  });

  await context.requestFavouriteToggle("123456", false);
  assert.equal(calls.length, 1);

  const url = new URL(calls[0].url);
  assert.equal(url.origin, "https://api.xiaoheihe.cn");
  assert.equal(url.pathname, "/bbs/app/link/favour");
  const params = Object.fromEntries(url.searchParams);
  for (const key of ["hkey", "_time", "nonce", "heybox_id", "web_version", "app", "os_type", "client_type", "version"]) {
    assert.ok(params[key], `缺少查询参数 ${key}`);
  }
  assert.equal(params.web_version, "3.0");
  assert.equal(params.heybox_id, "fixture-cookie-id");
  assert.match(params.hkey, /^[A-Z0-9]{7}$/);
  assert.match(params.nonce, /^[A-F0-9]{32}$/);
  assert.ok(Math.abs(Number(params._time) - Math.floor(Date.now() / 1000)) < 5);

  const options = calls[0].options;
  assert.equal(options.method, "POST");
  assert.equal(options.credentials, "include");
  assert.equal(options.headers["content-type"], "application/x-www-form-urlencoded;charset=utf-8");
  assert.deepEqual(Object.fromEntries(new URLSearchParams(options.body)), {
    favour_type: "2",
    link_id: "123456",
    favour: "0"
  });
});

test("收藏接口失败时抛出新错误且不自动重试", async () => {
  let calls = 0;
  const context = createContext(async () => {
    calls += 1;
    return {
      ok: true,
      status: 200,
      json: async () => ({ status: "failed", msg: "请先登录" })
    };
  });

  await assert.rejects(context.requestFavouriteToggle("123456", false), /请先登录/);
  assert.equal(calls, 1);
});

test("取消收藏后同步清理缓存、当前列表、分页偏移和收藏夹计数", () => {
  const context = createContext();
  vm.runInContext(`
    favoriteItemStore.items = [
      { id: "1", folderId: "folder-a" },
      { id: "2", folderId: "folder-b" },
      { id: "3", folderId: "folder-a" }
    ];
    favoriteItemStore.offset = 40;
    favoriteItemStore.complete = false;
    favoriteItemStore.truncatedByLimit = false;
    favoriteBrowserState.items = favoriteItemStore.items.slice();
    favoriteBrowserState.folders = [
      { id: "__all__", count: 40, source: "virtual" },
      { id: "folder-a", name: "游戏", count: 5, source: "server" },
      { id: "folder-b", name: "资讯", count: 2, source: "server" }
    ];
    favoriteFoldersCache = favoriteBrowserState.folders;
    removeFavoriteItemLocally("2");
  `, context);

  const snapshot = JSON.parse(vm.runInContext(`JSON.stringify({
    storeIds: favoriteItemStore.items.map((item) => item.id),
    offset: favoriteItemStore.offset,
    viewIds: favoriteBrowserState.items.map((item) => item.id),
    counts: favoriteBrowserState.folders.map((folder) => [folder.id, folder.count])
  })`, context));

  assert.deepEqual(snapshot.storeIds, ["1", "3"]);
  assert.equal(snapshot.offset, 39);
  assert.deepEqual(snapshot.viewIds, ["1", "3"]);
  assert.deepEqual(snapshot.counts, [["__all__", 39], ["folder-a", 5], ["folder-b", 1]]);
});

test("达到缓存上限后取消收藏可以继续翻页补回", () => {
  const context = createContext();
  vm.runInContext(`
    favoriteItemStore.items = [{ id: "1" }];
    favoriteItemStore.offset = 40;
    favoriteItemStore.complete = true;
    favoriteItemStore.truncatedByLimit = true;
    favoriteBrowserState.items = favoriteItemStore.items.slice();
    favoriteBrowserState.folders = [];
    favoriteFoldersCache = [];
    removeFavoriteItemLocally("1");
  `, context);

  const snapshot = JSON.parse(vm.runInContext(`JSON.stringify({
    offset: favoriteItemStore.offset,
    complete: favoriteItemStore.complete,
    truncatedByLimit: favoriteItemStore.truncatedByLimit,
    count: favoriteItemStore.items.length
  })`, context));

  assert.deepEqual(snapshot, { offset: 39, complete: false, truncatedByLimit: false, count: 0 });
});

test("取消收藏按钮位于帖子链接之外并携带帖子 ID", () => {
  const context = createContext();
  vm.runInContext(`
    escapeHtml = (value) => String(value);
    renderEmojiTokensInHtml = (value) => value;
    renderHeaderProfileAttributes = () => "";
    renderHeaderImageViewerAttributes = () => "";
    renderUserLevel = () => "";
  `, context);

  const html = context.renderPostBrowserItem({
    id: "123456",
    title: "测试帖子",
    description: "",
    author: "",
    awardCount: 0,
    commentCount: 0
  }, {
    openTarget: "favorite",
    metaHtml: "<span>meta</span>",
    actionHtml: context.renderFavoriteRemoveButton({ id: "123456", title: "测试帖子" })
  });

  assert.match(html, /better-post-browser__row/);
  assert.match(html, /data-favorite-remove="123456"/);
  assert.match(html, /取消收藏/);
  assert.ok(html.indexOf("data-favorite-remove") > html.indexOf("</a>"), "按钮应位于链接之外，避免嵌套交互元素");
});

test("收藏弹层取消成功后只移除当前行，不整块重绘列表", async () => {
  const context = createContext(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ status: "ok", result: {} })
  }));
  vm.runInContext(`
    favoriteItemStore.items = [{ id: "1" }, { id: "2" }];
    favoriteItemStore.complete = true;
    favoriteBrowserState.items = favoriteItemStore.items.slice();
    favoriteBrowserState.hasMore = false;
    favoriteBrowserState.tab = "content";
    favoriteBrowserState.query = "";
    globalThis.__countNode = { textContent: "" };
    globalThis.__footerNode = { textContent: "" };
    ensureFavoritePopover = () => ({
      querySelector(selector) {
        if (selector === "[data-favorite-count]") return globalThis.__countNode;
        if (selector === "[data-favorite-footer]") return globalThis.__footerNode;
        return null;
      }
    });
    renderFavoriteList = () => {
      throw new Error("不应整块重绘收藏列表");
    };
  `, context);

  const row = {
    isConnected: true,
    removed: false,
    remove() {
      this.removed = true;
      this.isConnected = false;
    }
  };
  const label = { textContent: "取消收藏" };
  const events = [];
  const button = {
    dataset: { favoriteRemove: "1" },
    disabled: false,
    isConnected: true,
    classList: {
      add() {
        events.push("loading");
      },
      remove() {}
    },
    setAttribute() {},
    removeAttribute() {},
    querySelector(selector) {
      return selector === ".better-post-browser__remove-label" ? label : null;
    },
    closest(selector) {
      return selector === "[data-post-browser-row]" ? row : null;
    }
  };

  await context.handleFavoriteRemoveClick(button);

  const snapshot = JSON.parse(vm.runInContext(`JSON.stringify({
    ids: favoriteBrowserState.items.map((item) => item.id),
    count: globalThis.__countNode.textContent,
    footer: globalThis.__footerNode.textContent
  })`, context));
  assert.equal(row.removed, true);
  assert.deepEqual(events, ["loading"]);
  assert.deepEqual(snapshot, {
    ids: ["2"],
    count: "1 篇",
    footer: "没有更多收藏了"
  });
});
