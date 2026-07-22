const ChatUI = (function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const chatInner = $("chatInner"), chatScroll = $("chatScroll"), emptyState = $("emptyState");
  const input = $("messageInput"), sendBtn = $("sendBtn");

  const generateUUID = () => crypto?.randomUUID?.() || `chat-${Math.random().toString(36).slice(2, 15)}-${Date.now()}`;
  const scrollToBottom = () => { if (chatScroll) chatScroll.scrollTop = chatScroll.scrollHeight; };

  function autoGrow() {
    if (!input || !sendBtn) return;
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 160) + "px";
    sendBtn.disabled = input.value.trim().length === 0;
  }

  function appendUserMessage(text) {
    if (!chatInner) return;
    chatInner.insertAdjacentHTML("beforeend", `
      <div class="msg-row user">
        <div class="avatar user">Tu</div>
        <div class="msg-bubble-wrap"><div class="msg-bubble">${MarkdownModule.escapeHtml(text)}</div></div>
      </div>`);
    scrollToBottom();
  }

  function appendTypingIndicator() {
    if (!chatInner) return;
    chatInner.insertAdjacentHTML("beforeend", `
      <div class="msg-row assistant" id="typingRow">
        <div class="avatar assistant">K</div>
        <div class="msg-bubble-wrap">
          <div class="msg-bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>
        </div>
      </div>`);
    scrollToBottom();
  }

  const removeTypingIndicator = () => $("typingRow")?.remove();

  function sourceIconLabel(name) {
    const ext = name.split(".").pop().toUpperCase();
    return ext.slice(0, ext.length <= 4 ? 4 : 3);
  }

  function appendAssistantMessage(message) {
    if (!chatInner) return;
    let sourcesHtml = "";
    if (message.sources?.length) {
      const items = message.sources.map(s => {
        const pct = Math.round(s.relevanceScore * 100);
        return `
          <div class="source-item">
            <div class="source-icon">${MarkdownModule.escapeHtml(sourceIconLabel(s.documentName))}</div>
            <div class="source-body">
              <div class="source-title-row">
                <span class="source-name">${MarkdownModule.escapeHtml(s.documentName)}</span>
                <span class="source-page">pag. ${s.pageNumber}</span>
              </div>
              <div class="source-snippet">${MarkdownModule.escapeHtml(s.snippet)}</div>
            </div>
            <div>
              <div class="relevance-track"><div class="relevance-fill" style="width:${pct}%"></div></div>
              <div class="relevance-label">${pct}%</div>
            </div>
          </div>`;
      }).join("");

      sourcesHtml = `
        <div class="sources-block">
          <div class="sources-header">Fonti citate · ${message.sources.length}</div>
          ${items}
        </div>`;
    }

    chatInner.insertAdjacentHTML("beforeend", `
      <div class="msg-row assistant">
        <div class="avatar assistant">K</div>
        <div class="msg-bubble-wrap">
          <div class="msg-bubble">${MarkdownModule.parseMd(message.content)}</div>
          ${sourcesHtml}
        </div>
      </div>`);
    scrollToBottom();
  }

  function createStreamBubble() {
    if (!chatInner) return null;
    chatInner.insertAdjacentHTML("beforeend", `
      <div class="msg-row assistant">
        <div class="avatar assistant">K</div>
        <div class="msg-bubble-wrap"><div class="msg-bubble"></div></div>
      </div>`);
    return chatInner.lastElementChild.querySelector(".msg-bubble");
  }

  function clearMessages() {
    document.querySelectorAll(".msg-row").forEach(el => el.remove());
    if (emptyState) emptyState.style.display = "";
  }

  function hideEmptyState() {
    if (emptyState) emptyState.style.display = "none";
  }

  return {
    generateUUID,
    scrollToBottom,
    autoGrow,
    appendUserMessage,
    appendTypingIndicator,
    removeTypingIndicator,
    appendAssistantMessage,
    createStreamBubble,
    clearMessages,
    hideEmptyState
  };
})();
