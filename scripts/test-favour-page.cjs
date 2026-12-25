// 离线验证站内收藏页的快捷取消收藏按钮、移除状态与样式清理。
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const readSource = (file) => readFileSync(path.join(root, file), "utf8");

class FakeClassList {
  constructor(element) {
    this.element = element;
  }

  add(...names) {
    const classes = new Set(this.element.className.split(/\s+/).filter(Boolean));
    names.forEach((name) => classes.add(name));
    this.element.className = Array.from(classes).join(" ");
  }

  remove(...names) {
    const removeSet = new Set(names);
    this.element.className = this.element.className
      .split(/\s+/)
      .filter((name) => name && !removeSet.has(name))
      .join(" ");
  }

  contains(name) {
    return this.element.className.split(/\s+/).includes(name);
  }
}

class FakeElement {
  constructor(tagName = "div", className = "") {
    this.tagName = String(tagName).toUpperCase();
    this._className = className;
    this.children = [];
    this.parentElement = null;
    this.dataset = {};
    this.style = {};
    this.hidden = false;
    this.disabled = false;
    this.attributes = {};
    this.listeners = {};
    this.textContent = "";
    this.classList = new FakeClassList(this);
  }

  get className() {
    return this._className;
  }

  set className(value) {
    this._className = String(value || "");
  }

  set innerHTML(value) {
    this._innerHTML = String(value || "");
    this.children = this.children.filter((child) => !child._fromInnerHtml);
    if (this._innerHTML.includes("better-feed-unfavourite-button__label")) {
      const label = new FakeElement("span", "better-feed-unfavourite-button__label");
      label.textContent = "取消收藏";
      label._fromInnerHtml = true;
      this.appendChild(label);
    }
  }

  get innerHTML() {
    return this._innerHTML || "";
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  getAttribute(name) {
    return Object.prototype.hasOwnProperty.call(this.attributes, name)
      ? this.attributes[name]
      : null;
  }

  removeAttribute(name) {
    delete this.attributes[name];
  }

  appendChild(child) {
    if (child.parentElement) {
      child.remove();
    }
    child.parentElement = this;
    this.children.push(child);
    return child;
  }

  insertAdjacentElement(position, element) {
    const parent = this.parentElement;
    assert.ok(parent, "insertAdjacentElement 需要父节点");
    if (element.parentElement) {
      element.remove();
    }
    const index = parent.children.indexOf(this);
    const insertIndex = position === "afterend" ? index + 1 : index;
    element.parentElement = parent;
    parent.children.splice(insertIndex, 0, element);
    return element;
  }

  remove() {
    if (!this.parentElement) {
      return;
    }
    const index = this.parentElement.children.indexOf(this);
    if (index >= 0) {
      this.parentElement.children.splice(index, 1);
    }
    this.parentElement = null;
  }

  contains(node) {
    let current = node;
    while (current) {
      if (current === this) {
        return true;
      }
      current = current.parentElement;
    }
    return false;
  }

  matches(selector) {
    return selector.split(",").some((part) => {
      const normalized = part.trim();
      const attributeMatches = Array.from(normalized.matchAll(/\[([^\]=*]+)(\*?=)?["']?([^"'\]]*)["']?\]/g));
      const base = normalized.replace(/\[[^\]]+\]/g, "");
      const tagName = base.match(/^[a-zA-Z][\w-]*/)?.[0];
      if (tagName && tagName.toUpperCase() !== this.tagName) {
        return false;
      }
      const classNames = base.split(".").slice(tagName ? 1 : 0).filter(Boolean);
      if (!classNames.every((name) => this.classList.contains(name))) {
        return false;
      }
      return attributeMatches.every((match) => {
        const actual = this.getAttribute(match[1]) || "";
        return match[2] === "*=" ? actual.includes(match[3]) : actual === match[3];
      });
    });
  }

  closest(selector) {
    let current = this;
    while (current) {
      if (current.matches(selector)) {
        return current;
      }
      current = current.parentElement;
    }
    return null;
  }

  querySelector(selector) {
    for (const child of this.children) {
      if (child.matches(selector)) {
        return child;
      }
      const nested = child.querySelector(selector);
      if (nested) {
        return nested;
      }
    }
    return null;
  }

  addEventListener(type, listener) {
    if (!this.listeners[type]) {
      this.listeners[type] = [];
    }
    this.listeners[type].push(listener);
  }

  get isConnected() {
    let current = this;
    while (current.parentElement) {
      current = current.parentElement;
    }
    return true;
  }
}

function createContext(options = {}) {
  const toasts = [];
  const documentElement = new FakeElement("html", "better-xiaoheihe-home-layout");
  const document = {
    createElement: (tagName) => new FakeElement(tagName),
    documentElement,
    listeners: {},
    addEventListener(type, listener, eventOptions) {
      if (!this.listeners[type]) {
        this.listeners[type] = [];
      }
      this.listeners[type].push({
        listener,
        capture: typeof eventOptions === "boolean" ? eventOptions : Boolean(eventOptions?.capture)
      });
    }
  };
  const window = {
    location: {
      pathname: options.pathname || "/app/user/favour/content",
      href: "https://xiaoheihe.cn/app/user/favour/content"
    }
  };
  const context = vm.createContext({
    URL,
    Element: FakeElement,
    document,
    window,
    showHeaderToast: (message) => toasts.push(message),
    requestFavouriteToggle: options.requestFavouriteToggle
      || (async () => ({ status: "ok", result: {} })),
    removeFavoriteItemLocally: options.removeFavoriteItemLocally || (() => {})
  });

  for (const file of ["src/shared/constants.js", "src/shared/normalizers.js", "src/content/state.js"]) {
    vm.runInContext(readSource(file), context, { filename: file });
  }
  // feed.js 的开头接续 comment-cache.js 末尾的 delay 函数。
  vm.runInContext(
    `function delay(ms) {\n${readSource("src/content/feed.js")}`,
    context,
    { filename: "src/content/feed.js" }
  );
  vm.runInContext(readSource("src/content/feed-actions.js"), context, { filename: "src/content/feed-actions.js" });

  return { context, document, window, toasts };
}

test("站内收藏页在每条帖子头部插入取消收藏按钮，其他页面不插入", () => {
  const { context, window } = createContext();
  const item = new FakeElement("a", "hb-cpt__bbs-list-content");
  const header = new FakeElement("div", "bbs-list-content__header");
  const aiButton = new FakeElement("button", "better-ai-summary-button");
  const operationButton = new FakeElement("button", "list-cotent__operation-btn");
  header.appendChild(aiButton);
  header.appendChild(operationButton);
  item.appendChild(header);

  context.ensureFeedUnfavouriteButton(item);

  const button = header.querySelector(".better-feed-unfavourite-button");
  assert.ok(button, "收藏页应插入取消收藏按钮");
  assert.equal(button.parentElement, header);
  assert.equal(header.children.indexOf(button), 1, "按钮应紧跟在 AI 按钮后");
  assert.equal(header.children.indexOf(operationButton), 2, "按钮应位于原生更多菜单前");
  assert.equal(button.querySelector(".better-feed-unfavourite-button__label").textContent, "取消收藏");

  window.location.pathname = "/app/bbs/home";
  context.ensureFeedUnfavouriteButton(item);
  assert.equal(header.querySelector(".better-feed-unfavourite-button"), null, "非收藏页应移除按钮");
});

test("点击取消收藏会提交接口、立即隐藏条目并提示成功", async () => {
  const calls = [];
  const removed = [];
  const { context, toasts } = createContext({
    requestFavouriteToggle: async (id, favour) => {
      calls.push([id, favour]);
      return { status: "ok", result: {} };
    },
    removeFavoriteItemLocally: (id) => removed.push(id)
  });
  const row = new FakeElement("div", "better-xiaoheihe-feed-row");
  const item = new FakeElement("a", "hb-cpt__bbs-list-content");
  const button = new FakeElement("button", "better-feed-unfavourite-button");
  const label = new FakeElement("span", "better-feed-unfavourite-button__label");
  label.textContent = "取消收藏";
  button.appendChild(label);
  row.appendChild(item);

  const pending = context.unfavouriteFeedItem(item, "123456", button);
  assert.equal(button.disabled, true);
  assert.equal(label.textContent, "取消中");
  await pending;

  assert.deepEqual(calls, [["123456", false]]);
  assert.deepEqual(removed, ["123456"]);
  assert.equal(row.dataset.betterUnfavorited, "1");
  assert.equal(row.hidden, true);
  assert.equal(row.style.display, "none");
  assert.deepEqual(toasts, ["已取消收藏"]);

  row.hidden = false;
  row.style.display = "";
  context.applyFeedItemKeywordFilter(row, item);
  assert.equal(row.hidden, true, "关键词过滤刷新后已取消收藏的条目仍应隐藏");
  assert.equal(row.style.display, "none");
});

test("取消收藏按钮的点击不会触发帖子跳转", async () => {
  const calls = [];
  const { context } = createContext({
    requestFavouriteToggle: async (id, favour) => {
      calls.push([id, favour]);
      return { status: "ok", result: {} };
    }
  });
  const row = new FakeElement("div", "better-xiaoheihe-feed-row");
  const item = new FakeElement("a", "hb-cpt__bbs-list-content");
  const header = new FakeElement("div", "bbs-list-content__header");
  const operationButton = new FakeElement("button", "list-cotent__operation-btn");
  header.appendChild(operationButton);
  item.appendChild(header);
  row.appendChild(item);

  context.bindFeedItemActions(item, "654321");
  context.ensureFeedUnfavouriteButton(item);
  const button = header.querySelector(".better-feed-unfavourite-button");
  let prevented = false;
  let stopped = false;
  item.listeners.click[0]({
    target: button,
    preventDefault() {
      prevented = true;
    },
    stopPropagation() {
      stopped = true;
    },
    stopImmediatePropagation() {}
  });
  await new Promise((resolve) => setImmediate(resolve));

  assert.equal(prevented, true, "点击取消收藏应阻止链接默认跳转");
  assert.equal(stopped, true, "点击事件不应继续冒泡");
  assert.deepEqual(calls, [["654321", false]]);
  assert.equal(row.hidden, true);
});

test("文档捕获阶段先于帖子路由拦截取消收藏，页面不跳转", async () => {
  const calls = [];
  const { context, document } = createContext({
    requestFavouriteToggle: async (id, favour) => {
      calls.push([id, favour]);
      return { status: "ok", result: {} };
    }
  });
  const row = new FakeElement("div", "better-xiaoheihe-feed-row");
  const item = new FakeElement("a", "hb-cpt__bbs-list-content");
  item.attributes.href = "/app/bbs/link/777";
  const button = new FakeElement("button", "better-feed-unfavourite-button");
  const label = new FakeElement("span", "better-feed-unfavourite-button__label");
  label.textContent = "取消收藏";
  button.appendChild(label);
  item.appendChild(button);
  row.appendChild(item);

  let nativeNavigated = false;
  item.addEventListener("click", () => {
    nativeNavigated = true;
  });
  context.bindFeedUnfavouriteCapture();
  context.bindFeedUnfavouriteCapture();

  const captureEntries = document.listeners.click.filter((entry) => entry.capture);
  assert.equal(captureEntries.length, 1, "捕获监听只应绑定一次");
  const feedSelector = vm.runInContext("FEED_ITEM_SELECTOR", context);
  const clickTarget = new FakeElement("span", "better-feed-unfavourite-button__label");
  clickTarget.closest = (selector) => {
    if (selector === ".better-feed-unfavourite-button") {
      return button;
    }
    if (selector === feedSelector) {
      return item;
    }
    return null;
  };
  let prevented = false;
  let stopped = false;
  const event = {
    target: clickTarget,
    preventDefault() {
      prevented = true;
    },
    stopPropagation() {
      stopped = true;
    },
    stopImmediatePropagation() {
      stopped = true;
    }
  };
  captureEntries[0].listener(event);
  if (!stopped) {
    item.listeners.click.forEach((listener) => listener(event));
  }
  await new Promise((resolve) => setImmediate(resolve));

  assert.equal(prevented, true);
  assert.equal(stopped, true);
  assert.equal(nativeNavigated, false, "站点帖子路由不应收到该点击");
  assert.deepEqual(calls, [["777", false]]);
  assert.equal(row.hidden, true);
});

test("取消失败时保留帖子并恢复按钮文案", async () => {
  const { context, toasts } = createContext({
    requestFavouriteToggle: async () => {
      throw new Error("请先登录");
    }
  });
  const row = new FakeElement("div", "better-xiaoheihe-feed-row");
  const item = new FakeElement("a", "hb-cpt__bbs-list-content");
  const button = new FakeElement("button", "better-feed-unfavourite-button");
  const label = new FakeElement("span", "better-feed-unfavourite-button__label");
  label.textContent = "取消收藏";
  button.appendChild(label);
  row.appendChild(item);

  await context.unfavouriteFeedItem(item, "123456", button);

  assert.equal(row.hidden, false);
  assert.equal(row.dataset.betterUnfavorited, undefined);
  assert.equal(button.disabled, false);
  assert.equal(label.textContent, "取消收藏");
  assert.deepEqual(toasts, ["取消收藏失败：请先登录"]);
});

test("收藏页取消返回条吸顶并隐藏返回与回顶按钮", () => {
  const styleSource = readSource("src/content/layout-style.js");
  assert.match(
    styleSource,
    /#page-user-favour \.user-favour__header\s*\{[\s\S]*?position:\s*static\s*!important;[\s\S]*?top:\s*auto\s*!important;/
  );
  assert.match(
    styleSource,
    /#page-user-favour \.user-favour__header \.page-header__back-btn,\s*#page-user-favour \.scroll-list__button-group\s*\{[\s\S]*?display:\s*none\s*!important;/
  );
  assert.match(styleSource, /\.better-feed-unfavourite-button \+ \.list-cotent__operation-btn/);

  const bundleSource = readSource("src/content.js");
  assert.match(bundleSource, /function ensureFeedUnfavouriteButton/);
  assert.match(bundleSource, /better-feed-unfavourite-button/);
  assert.match(bundleSource, /#page-user-favour \.user-favour__header \.page-header__back-btn/);
});
