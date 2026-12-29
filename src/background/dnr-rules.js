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

