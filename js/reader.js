(() => {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const escape = text => text.replace(/[&<>"']/g, char => entities[char]);

  // One pass: never interpret raw HTML or parse generated tags as Markdown.
  function inline(text) {
    const tokens = /`([^`\n]+)`|\[([^\[\]\n]+)\]\((https?:\/\/[^\s<>"'()]+)\)|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/gi;
    let html = "", start = 0;
    for (const match of text.matchAll(tokens)) {
      const [raw, code, label, url, strong, em] = match;
      html += escape(text.slice(start, match.index));
      if (code) html += "<code>" + escape(code) + "</code>";
      if (url) html += '<a href="' + escape(url) + '" target="_blank" rel="noopener noreferrer">' + escape(label) + "</a>";
      if (strong) html += "<strong>" + escape(strong) + "</strong>";
      if (em) html += "<em>" + escape(em) + "</em>";
      start = match.index + raw.length;
    }
    return html + escape(text.slice(start));
  }

  // The page header already displays the title and the featured article's credits.
  function body(markdown) {
    return String(markdown ?? "").replace(/\r\n?/g, "\n").trim()
      .replace(/^---\n[\s\S]*?\n---(?:\n|$)/, "").trimStart()
      .replace(/^#[ \t]+[^\n]*(?:\n|$)/, "").trimStart()
      .replace(/^\[Source\]\(https?:\/\/[^\n]+\)\n+\[Translate\]\(https?:\/\/[^\n]+\)\n+[A-Za-z]+ \d{1,2}(?:st|nd|rd|th)?, \d{4}(?:\n|$)/i, "");
  }

  // Small, dependency-free subset for posts in articles/.
  function render(markdown) {
    const lines = body(markdown).split("\n");
    const blocks = [];
    let type = "", rows = [];

    function flush() {
      if (!type) return;
      const content = type === "ol" || type === "ul"
        ? rows.map(row => "<li>" + inline(row) + "</li>").join("")
        : inline(rows.join("\n"));
      blocks.push("<" + type + ">" + content + "</" + type + ">");
      type = "";
      rows = [];
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) {
        flush();
        continue;
      }
      if (line.startsWith("```")) {
        flush();
        const start = i + 1;
        while (++i < lines.length && lines[i].trim() !== "```") { /* find the closing fence */ }
        blocks.push("<pre><code>" + escape(lines.slice(start, i).join("\n")) + "</code></pre>");
        continue;
      }
      const heading = line.match(/^(#{1,6})\s+(.+)$/);
      if (heading) {
        flush();
        const tag = "h" + Math.max(2, heading[1].length);
        blocks.push("<" + tag + ">" + inline(heading[2]) + "</" + tag + ">");
        continue;
      }
      if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(line)) {
        flush();
        blocks.push("<hr>");
        continue;
      }
      const list = line.match(/^([-+*]|\d+\.)\s+(.+)$/);
      const next = list ? (list[1].endsWith(".") ? "ol" : "ul") : line.startsWith(">") ? "blockquote" : "p";
      if (type !== next) flush();
      type = next;
      rows.push(list ? list[2] : line.replace(/^>\s?/, ""));
    }
    flush();
    return blocks.join("\n");
  }

  window.blogReader = { render };
})();
