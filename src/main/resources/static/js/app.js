(function () {
  "use strict";

  const form = document.getElementById("composerForm");
  const input = document.getElementById("messageInput");
  const sendBtn = document.getElementById("sendBtn");
  const newChatBtn = document.getElementById("newChatBtn");

  let chatId = ChatUI.generateUUID();

  // ---- Textarea & Input listeners -----------------------------------------
  if (input) {
    input.addEventListener("input", ChatUI.autoGrow);
    input.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        form?.requestSubmit();
      }
    });
  }

  // ---- Suggestion cards & New Chat ----------------------------------------
  document.querySelectorAll(".suggestion-card").forEach(card => {
    card.addEventListener("click", () => {
      if (input) input.value = card.dataset.prompt;
      ChatUI.autoGrow();
      form?.requestSubmit();
    });
  });

  if (newChatBtn) {
    newChatBtn.addEventListener("click", () => {
      ChatUI.clearMessages();
      if (input) {
        input.value = "";
        input.focus();
      }
      ChatUI.autoGrow();
      chatId = ChatUI.generateUUID();
    });
  }

  // ---- Form submit & SSE streaming ---------------------------------------
  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const text = input ? input.value.trim() : "";
      if (!text) return;

      ChatUI.hideEmptyState();
      ChatUI.appendUserMessage(text);
      if (input) input.value = "";
      ChatUI.autoGrow();
      if (sendBtn) sendBtn.disabled = true;
      ChatUI.appendTypingIndicator();

      try {
        const url = `/api/rag?chatId=${encodeURIComponent(chatId)}&prompt=${encodeURIComponent(text)}`;
        const res = await fetch(url, { headers: { "Accept": "text/event-stream" } });
        if (!res.ok) throw new Error("Errore di rete: " + res.status);

        ChatUI.removeTypingIndicator();
        const bubble = ChatUI.createStreamBubble();

        const reader = res.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "", currentEventData = [], fullContent = "";

        const renderData = () => {
          if (currentEventData.length > 0 && bubble) {
            fullContent += currentEventData.join("\n");
            bubble.innerHTML = MarkdownModule.parseMd(fullContent);
            ChatUI.scrollToBottom();
            currentEventData = [];
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (value) {
            buffer += decoder.decode(value, { stream: !done });
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop();

            for (const line of lines) {
              if (line === "") renderData();
              else if (line.startsWith("data:")) currentEventData.push(line.slice(5));
            }
          }
          if (done) {
            renderData();
            break;
          }
        }
      } catch (err) {
        ChatUI.removeTypingIndicator();
        ChatUI.appendAssistantMessage({
          content: "Non sono riuscito a contattare il motore di ricerca. Riprova tra poco.",
          sources: []
        });
        console.error(err);
      }
    });
  }

  ChatUI.autoGrow();
})();
