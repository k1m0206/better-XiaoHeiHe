// 回复表情菜单及编辑器选区。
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
