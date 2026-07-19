(function () {
  "use strict";

  // ---- Markdown & KaTeX Setup ---------------------------------------------
  if (window.marked) {
    let katexExt = null;
    if (typeof window.markedKatex === 'function') {
      katexExt = window.markedKatex;
    } else if (window.markedKatex && typeof window.markedKatex.markedKatex === 'function') {
      katexExt = window.markedKatex.markedKatex;
    } else if (window.markedKatex && typeof window.markedKatex.default === 'function') {
      katexExt = window.markedKatex.default;
    }

    if (katexExt) {
      window.marked.use(katexExt({
        throwOnError: false
      }));
    }
  }

  const mdParser = {
    parse: function(text) {
      if (window.marked && typeof window.marked.parse === 'function') {
        return window.marked.parse(text);
      }
      return escapeHtml(text).replace(/\n/g, '<br>');
    }
  };


  const chatInner = document.getElementById("chatInner");
  const chatScroll = document.getElementById("chatScroll");
  const emptyState = document.getElementById("emptyState");
  const form = document.getElementById("composerForm");
  const input = document.getElementById("messageInput");
  const sendBtn = document.getElementById("sendBtn");
  const newChatBtn = document.getElementById("newChatBtn");

  // ---- Chat session state (chatId) ----------------------------------------
  let chatId = generateUUID();

  function generateUUID() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return "chat-" + Math.random().toString(36).substring(2, 15) + "-" + Date.now();
  }

  // ---- Textarea auto-grow + enable/disable send button ------------------
  function autoGrow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 160) + "px";
    sendBtn.disabled = input.value.trim().length === 0;
  }
  input.addEventListener("input", autoGrow);

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  // ---- Suggestion cards ---------------------------------------------------
  document.querySelectorAll(".suggestion-card").forEach(function (card) {
    card.addEventListener("click", function () {
      input.value = card.dataset.prompt;
      autoGrow();
      form.requestSubmit();
    });
  });

  // ---- New chat -----------------------------------------------------------
  newChatBtn.addEventListener("click", function () {
    document.querySelectorAll(".msg-row").forEach(function (el) { el.remove(); });
    if (emptyState) emptyState.style.display = "";
    input.value = "";
    autoGrow();
    input.focus();
    chatId = generateUUID();
  });

  // ---- File Upload --------------------------------------------------------
  const uploadZone = document.getElementById("uploadZone");
  const fileInput = document.getElementById("fileInput");

  if (uploadZone && fileInput) {
    uploadZone.addEventListener("click", () => fileInput.click());

    fileInput.addEventListener("change", async function () {
      if (!this.files || this.files.length === 0) return;
      const file = this.files[0];
      const formData = new FormData();
      formData.append("file", file);

      const originalText = uploadZone.innerHTML;
      uploadZone.innerHTML = "<strong>Caricamento...</strong><br>Attendere prego...";
      uploadZone.style.pointerEvents = "none";

      try {
        const res = await fetch("/api/documents/upload", {
          method: "POST",
          body: formData
        });
        if (res.ok) {
          alert("Documento caricato con successo nel VectorStore!");
        } else {
          const errText = await res.text();
          alert("Errore durante il caricamento: " + errText);
        }
      } catch (err) {
        alert("Errore di rete durante il caricamento.");
        console.error(err);
      } finally {
        uploadZone.innerHTML = originalText;
        uploadZone.style.pointerEvents = "auto";
        fileInput.value = "";
      }
    });

    uploadZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      uploadZone.style.borderColor = "#FF5A1F";
    });

    uploadZone.addEventListener("dragleave", () => {
      uploadZone.style.borderColor = "";
    });

    uploadZone.addEventListener("drop", (e) => {
      e.preventDefault();
      uploadZone.style.borderColor = "";
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event("change"));
      }
    });
  }

  // ---- Helpers --------------------------------------------------------------
  function scrollToBottom() {
    chatScroll.scrollTop = chatScroll.scrollHeight;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function appendUserMessage(text) {
    const row = document.createElement("div");
    row.className = "msg-row user";
    row.innerHTML =
      '<div class="avatar user">Tu</div>' +
      '<div class="msg-bubble-wrap">' +
      '<div class="msg-bubble">' + escapeHtml(text) + "</div>" +
      "</div>";
    chatInner.appendChild(row);
    scrollToBottom();
  }

  function appendTypingIndicator() {
    const row = document.createElement("div");
    row.className = "msg-row assistant";
    row.id = "typingRow";
    row.innerHTML =
      '<div class="avatar assistant">K</div>' +
      '<div class="msg-bubble-wrap">' +
      '<div class="msg-bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>' +
      "</div>";
    chatInner.appendChild(row);
    scrollToBottom();
  }

  function removeTypingIndicator() {
    const row = document.getElementById("typingRow");
    if (row) row.remove();
  }

  function sourceIconLabel(name) {
    const ext = name.split(".").pop().toUpperCase();
    return ext.length <= 4 ? ext : ext.slice(0, 3);
  }

  function appendAssistantMessage(message) {
    const row = document.createElement("div");
    row.className = "msg-row assistant";

    let sourcesHtml = "";
    if (message.sources && message.sources.length > 0) {
      const items = message.sources
        .map(function (s) {
          const pct = Math.round(s.relevanceScore * 100);
          return (
            '<div class="source-item">' +
            '<div class="source-icon">' + escapeHtml(sourceIconLabel(s.documentName)) + "</div>" +
            '<div class="source-body">' +
            '<div class="source-title-row">' +
            '<span class="source-name">' + escapeHtml(s.documentName) + "</span>" +
            '<span class="source-page">pag. ' + s.pageNumber + "</span>" +
            "</div>" +
            '<div class="source-snippet">' + escapeHtml(s.snippet) + "</div>" +
            "</div>" +
            '<div>' +
            '<div class="relevance-track"><div class="relevance-fill" style="width:' + pct + '%"></div></div>' +
            '<div class="relevance-label">' + pct + "%</div>" +
            "</div>" +
            "</div>"
          );
        })
        .join("");

      sourcesHtml =
        '<div class="sources-block">' +
        '<div class="sources-header">Fonti citate · ' + message.sources.length + "</div>" +
        items +
        "</div>";
    }

    row.innerHTML =
      '<div class="avatar assistant">K</div>' +
      '<div class="msg-bubble-wrap">' +
      '<div class="msg-bubble">' + mdParser.parse(message.content) + "</div>" +
      sourcesHtml +
      "</div>";

    chatInner.appendChild(row);
    scrollToBottom();
  }

  // ---- Submit handler -------------------------------------------------------
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    if (emptyState) emptyState.style.display = "none";
    appendUserMessage(text);
    input.value = "";
    autoGrow();
    sendBtn.disabled = true;
    appendTypingIndicator();

    try {
      const url = `/api/rag?chatId=${encodeURIComponent(chatId)}&prompt=${encodeURIComponent(text)}`;
      const res = await fetch(url, {
        headers: {
          "Accept": "text/event-stream"
        }
      });
      if (!res.ok) throw new Error("Errore di rete: " + res.status);

      removeTypingIndicator();
      const bubble = document.createElement("div");
      bubble.className = "msg-bubble";
      const row = document.createElement("div");
      row.className = "msg-row assistant";
      row.innerHTML = '<div class="avatar assistant">K</div><div class="msg-bubble-wrap"></div>';
      row.querySelector(".msg-bubble-wrap").appendChild(bubble);
      chatInner.appendChild(row);

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";
      let currentEventData = [];
      let fullContent = "";

      while (true) {
        const { value, done } = await reader.read();
        if (value) {
          buffer += decoder.decode(value, { stream: !done });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop();

          for (const line of lines) {
            if (line === "") {
              if (currentEventData.length > 0) {
                fullContent += currentEventData.join("\n");
                bubble.innerHTML = mdParser.parse(fullContent);
                scrollToBottom();
                currentEventData = [];
              }
            } else if (line.startsWith("data:")) {
              currentEventData.push(line.slice(5));
            }
          }
        }
        if (done) {
          if (currentEventData.length > 0) {
            fullContent += currentEventData.join("\n");
            bubble.innerHTML = mdParser.parse(fullContent);
            scrollToBottom();
          }
          break;
        }
      }
    } catch (err) {
      removeTypingIndicator();
      appendAssistantMessage({
        content: "Non sono riuscito a contattare il motore di ricerca. Riprova tra poco.",
        sources: []
      });
      console.error(err);
    }
  });

  autoGrow();
})();
