const MarkdownModule = (function () {
  "use strict";

  if (window.marked) {
    const mk = window.markedKatex;
    const katexExt = typeof mk === 'function' ? mk : (mk?.markedKatex || mk?.default);
    if (katexExt) window.marked.use(katexExt({ throwOnError: false }));
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function parseMd(text) {
    return window.marked?.parse ? window.marked.parse(text) : escapeHtml(text).replace(/\n/g, '<br>');
  }

  return { escapeHtml, parseMd };
})();
