(() => {
  "use strict";
  const owner = "bzfy";
  const branch = "bzfy";
  const profile = "https://github.com/" + owner;
  const repo = owner + ".github.io";
  const api = "https://api.github.com";
  const app = document.getElementById("app");
  const post = window.featuredPost;
  const articleHash = "#/read?path=" + encodeURIComponent(post.path);
  const getTitle = file => file.split("/").pop().replace(/\.md$/i, "");
  const esc = text => String(text).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const encode = path => path.split("/").map(encodeURIComponent).join("/");
  const external = 'target="_blank" rel="noopener noreferrer"';
  const validPath = path => path.length < 1024 && !/[\x00-\x1f\\]/.test(path) &&
    path.split("/").every(item => item && item !== ".." && item !== ".");
  const featured = [
    { name: "DDPM", language: "Jupyter Notebook", description: "从噪声生成图像，比较扩散模型与流匹配。", glyph: "noise" },
    { name: "DQN", language: "Python", description: "让智能体在方格世界里学会寻找路径。", glyph: "path" },
    { name: "Crossword-Toolkit", language: "Python", description: "读取 LaTeX 填字谜，按词典补全网格。", glyph: "grid" }
  ];
  const offlineFiles = [
    post.path, "css/app.css", "css/showcase.css", "css/style.css",
    "js/app.js", "js/click.js", "js/tools.js", "js/landscape.js", "js/reader.js", "js/featured.js",
    "src/main.ts", "_layouts/default.html", ".github/workflows/jekyll-gh-pages.yml",
    "index.html", "README.md", "showcase.html", "styles.css", "vue.config.js", "_config.yml"
  ];

  const icons = {
    right: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
    back: '<path d="M21 12H4m7-7-7 7 7 7"/>',
    up: '<path d="M12 21V4M5 11l7-7 7 7"/>',
    out: '<path d="m5 19 14-14M6 5h13v13"/>',
    search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
    moon: '<path d="M20.6 14.2A9 9 0 0 1 9.8 3.4 9 9 0 1 0 20.6 14.2Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    github: '<path fill="currentColor" stroke="none" d="M12 .8A11.4 11.4 0 0 0 8.4 23c.57.1.78-.24.78-.55l-.01-2.13c-3.19.69-3.86-1.36-3.86-1.36-.52-1.32-1.27-1.68-1.27-1.68-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.02 1.75 2.68 1.25 3.33.96.1-.74.4-1.25.73-1.54-2.55-.29-5.22-1.27-5.22-5.65 0-1.25.45-2.27 1.18-3.07-.12-.29-.51-1.45.11-3.02 0 0 .97-.31 3.15 1.17A11.1 11.1 0 0 1 12 6.24c.97 0 1.94.13 2.85.38 2.18-1.48 3.14-1.17 3.14-1.17.63 1.57.23 2.73.12 3.02.74.8 1.18 1.82 1.18 3.07 0 4.39-2.68 5.36-5.23 5.64.41.36.78 1.06.78 2.13v3.14c0 .31.21.65.79.55A11.4 11.4 0 0 0 12 .8Z"/>',
    shuffle: '<path d="M4 10a8 8 0 0 1 13.9-3.5L20 9m0-5v5h-5M20 14a8 8 0 0 1-14 3.5L4 15m0 5v-5h5"/>',
    folder: '<path d="M2 19V5h7l2 2h11v12H2Z"/>',
    file: '<path d="M5 3h9l5 5v13H5zM14 3v5h5"/>',
    star: '<path d="m12 2 3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z"/>',
    fork: '<circle cx="6" cy="4" r="2"/><circle cx="18" cy="4" r="2"/><circle cx="12" cy="20" r="2"/><path d="M6 6v2q0 4 6 4t6-4V6m-6 6v6"/>'
  };
  function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">${icons[name]}</svg>`;
  }

  const labels = {home:"首页", articles:"文章", repository:"项目", contents:"目录"};
  function page(view, body, title) {
    document.title = title ? title + " · bzfy" : view === "home" ? "bzfy · 个人博客" : labels[view] + " · bzfy";
    app.innerHTML = `
      <a class="skip" href="#main">跳到正文</a>
      <header class="wrap header">
        <a class="logo" aria-label="bzfy 首页" href="#/">
          <svg viewBox="0 0 40 32" aria-hidden="true">
            <circle cx="28" cy="10" r="8" fill="var(--sun)"/>
            <path d="M0 29 15 4 30 29H0ZM25 16l3-5 11 18h-6Z" fill="currentColor"/>
          </svg>bzfy
        </a>
        <nav aria-label="主导航">${Object.entries(labels).map(([key,label]) =>
          `<a href="#/${key === "home" ? "" : key}" ${view === key ? 'aria-current="page"' : ""}>${label}</a>`).join("")}
        </nav>
        <div class="tools">
          <a href="${profile}" ${external} title="GitHub" aria-label="GitHub">${icon("github")}</a>
          <button id="theme" type="button"></button>
        </div>
      </header>
      <main id="main" tabindex="-1" class="wrap ${view}">${body}</main>
      <footer class="wrap footer"><span>© ${new Date().getFullYear()} bzfy</span>
        <a class="footer-github" href="${profile}" ${external} aria-label="GitHub">${icon("github")}</a>
        <a href="./showcase.html" ${external}>CSS 实验室 ${icon("out")}</a>
        <button type="button" id="top">回到顶部 ${icon("up")}</button>
      </footer>`;

    const theme = document.getElementById("theme");
    const root = document.documentElement;
    function syncTheme() {
      const night = root.dataset.theme === "dark";
      theme.title = night ? "切换到浅色" : "切换到深色";
      theme.setAttribute("aria-label", theme.title);
      theme.innerHTML = icon(night ? "sun" : "moon");
      window.drawLandscape(document.getElementById("landscape"));
    }
    theme.onclick = () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("bzfy-theme", root.dataset.theme); } catch {}
      syncTheme();
    };
    syncTheme();
    app.querySelector(".skip").onclick = event => {
      event.preventDefault();
      document.getElementById("main").focus();
    };
    document.getElementById("top").onclick = () => {
      window.scrollTo(0, 0);
      app.querySelector(".logo").focus({preventScroll:true});
    };
    window.scrollTo(0,0);
  }

  function sectionHeading(title, key) {
    return `<div class="section-heading"><h2>${title}</h2>
      <a href="#/${key}">全部${labels[key]} ${icon("right")}</a></div>`;
  }

  function articleArt() {
    // Three projected axes, the mesh of a cube, and a single slice.
    let lattice = "";
    for (let i = 0; i <= 4; i++) {
      const offset = i * 12;
      lattice += `M${46+offset} ${44-offset/2}l48 24v54M${94+offset} ${20+offset/2}l-48 24v54M46 ${44+i*13.5}l48 24 48-24`;
    }
    return `<svg viewBox="0 0 188 140" class="cube" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-width=".8">
        <path d="M94 5v130M20 111l148-74M20 37l148 74" stroke-dasharray="3 4" opacity=".45"/>
        <path d="M46 98l48-24 48 24M94 20v54" stroke-dasharray="3 3"/>
        <path d="M58 38l48 24v54L58 92Z" fill="var(--sun)" stroke="none"/>
        <path d="${lattice}" opacity=".7"/>
        <path d="M46 44l48-24 48 24v54l-48 24-48-24Z M46 44l48 24 48-24M94 68v54" stroke-width="1.45"/>
      </g></svg>`;
  }

  function articleEntry() {
    return `<a class="article-entry" href="${articleHash}">
      <div>
        <div class="meta"><span>图形学</span><time datetime="${post.date}">${post.date.replaceAll("-", ".")}</time><span>约 10 分钟</span></div>
        <h3 lang="en">${esc(post.title)} ${icon("right")}</h3>
        <p>游戏开发者为什么选择 OpenGL？David Rosen 从跨平台和开放标准谈起。</p>
      </div>${articleArt()}
    </a>`;
  }

  function projectArt(name) {
    let shapes = "";
    if (name === "noise") {
      for(let row=0; row<7; row++) for(let col=0; col<7; col++) {
        const d = Math.hypot(row-3,col-3);
        shapes += `<circle cx="${4+col*6}" cy="${4+row*6}" r="${Math.max(.65,3.25-d*.7)}" fill="${d<1.5 ? "var(--sun)" : "currentColor"}"/>`;
      }
    } else if (name === "path") {
      shapes = '<path d="M4 4h16v8H4v28h16v-9h-7v-9h17V4h10v35" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="40" cy="40" r="4" fill="var(--sun)"/>';
    } else {
      shapes = '<path d="M4 4h36v36H4ZM4 16h36M4 28h36M16 4v36M28 4v36" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M4 4h12v12H4Zm24 24h12v12H28Z" fill="currentColor"/><path d="M16 16h12v12H16Z" fill="var(--sun)"/>';
    }
    return `<svg class="project-art" viewBox="0 0 44 44" aria-hidden="true">${shapes}</svg>`;
  }

  function home() {
    page("home", `
      <section class="hero" aria-labelledby="name">
        <div class="intro">
          <p class="hello">你好，我是</p>
          <h1 id="name">bzfy<span>.</span></h1>
        </div>
        <figure>
          <canvas id="landscape" width="1860" height="1026" role="img"></canvas>
          <button id="shuffle" type="button" aria-label="换一幅山景" title="换一幅山景">${icon("shuffle")}</button>
        </figure>
      </section>
      <section>${sectionHeading("文章收藏","articles")}${articleEntry()}</section>
      <section class="selected">${sectionHeading("项目选集","repository")}
        <div class="projects">${featured.map(item => `
          <a href="${profile}/${item.name}" ${external}>
            ${projectArt(item.glyph)}
            <h3>${item.name} ${icon("out")}</h3>
            <p>${item.description}</p>
          </a>`).join("")}</div>
      </section>`);
    document.getElementById("shuffle").onclick = () => window.drawLandscape(document.getElementById("landscape"),true);
  }


  const cache = new Map();
  async function load(url, fallback, signal) {
    if (cache.has(url)) return {data:cache.get(url)};
    try {
      const response = await fetch(url,{signal:AbortSignal.any([signal, AbortSignal.timeout(7000)])});
      if (!response.ok) throw new Error("API " + response.status);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Unexpected result");
      cache.set(url, data);
      return {data};
    } catch {
      return {data:fallback, offline:true};
    }
  }

  const listURL = path => api + "/repos/" + owner + "/" + repo + "/contents" + (path ? "/" + encode(path) : "") + "?ref=" + branch;
  const breadcrumb = path => "#/contents" + (path ? "?path=" + encodeURIComponent(path) : "");
  const sourceURL = path => profile + "/" + repo + "/blob/" + branch + "/" + encode(path);
  const readURL = path => "#/read?path=" + encodeURIComponent(path);

  function heading(title, description) {
    return `<header class="page-heading"><h1>${title}</h1><p>${description}</p></header>`;
  }
  function notice(text) {
    return `<p class="notice">${text}<button type="button" data-retry>重新加载</button></p>`;
  }
  const loading = '<p class="notice" role="status">正在读取…</p>';

  async function articles(signal) {
    page("articles", heading("文章","读过、收藏，想再翻一遍的文章。") +
      '<div id="entries">' + articleEntry() + '</div><div id="message" role="status"></div>');
    const {data, offline} = await load(listURL("articles"), [], signal);
    if (signal.aborted) return;
    const more = data.filter(item => item.type === "file" && /\.md$/i.test(item.path) && item.path !== post.path);
    document.getElementById("entries").insertAdjacentHTML("beforeend",more.map(({path}) =>
      `<a class="entry" href="${readURL(path)}"><h3>${esc(getTitle(path))}</h3>${icon("right")}</a>`).join(""));
    if (offline) document.getElementById("message").innerHTML = notice("暂时无法同步文章列表，已显示本地收藏。");
  }

  async function read(path, signal) {
    if (!/^articles\/[^/]+\.md$/i.test(path) || !validPath(path)) {
      location.replace("#/articles");
      return;
    }
    const special = path === post.path;
    const title = special ? post.title : getTitle(path);
    const credits = special ? `
      <span>${esc(post.author)}</span><time datetime="${post.date}">${post.date}</time>
      <a href="${esc(post.source)}" ${external}>原文 ${icon("out")}</a>
      <a href="${esc(post.translation)}" ${external}>中文译文 ${icon("out")}</a>`
      : `<a href="${sourceURL(path)}" ${external}>GitHub 原文 ${icon("out")}</a>`;
    page("articles", `<article class="reader">
        <a href="#/articles" class="back">${icon("back")} 全部文章</a>
        <h1 ${special ? 'lang="en"' : ""}>${esc(title)}</h1>
        <div class="credits">${credits}</div>
        <div class="prose" ${special ? 'lang="en"' : ""}>${special ? window.blogReader.render(post.markdown) : loading}</div>
      </article>`, title);
    if (special) return;
    const body = document.querySelector(".prose");
    try {
      const response = await fetch("https://raw.githubusercontent.com/" + owner + "/" + repo + "/" + branch + "/" + encode(path),
        {signal:AbortSignal.any([signal,AbortSignal.timeout(9000)])});
      if (!response.ok) throw new Error("Article unavailable");
      body.innerHTML = window.blogReader.render(await response.text());
    } catch {
      if (!signal.aborted) body.innerHTML = notice("文章加载失败。");
    }
  }

  function searchBox(text) {
    return `<label class="search">${icon("search")}
      <input type="search" id="keywordInput" autocomplete="off" placeholder="${text}" aria-label="${text}"></label>`;
  }
  function attachFilter(items, draw, empty) {
    const input = document.getElementById("keywordInput");
    const output = document.getElementById("listing");
    function filter() {
      const key = input.value.trim().toLowerCase();
      const hits = items.filter(row => row.name.toLowerCase().includes(key));
      output.innerHTML = hits.length ? hits.map(draw).join("") :
        `<p role="status" class="notice">${key ? "没有匹配的结果。" : empty}</p>`;
    }
    input.oninput = filter;
    filter();
  }

  async function projects(signal) {
    page("repository", heading("项目","机器学习实验、编程练习和小工具。") +
      `<div class="toolbar"><a href="${profile}" ${external}>GitHub / bzfy ${icon("out")}</a>${searchBox("搜索项目")}</div>
      <div id="message" role="status"></div><div id="listing">${loading}</div>`);
    const {data, offline} = await load(api + "/users/" + owner + "/repos?sort=updated&per_page=100", featured, signal);
    if (signal.aborted) return;
    if (offline) document.getElementById("message").innerHTML = notice("暂时无法连接 GitHub，已显示精选项目。");
    attachFilter(data, item => {
      const details = featured.find(project => project.name === item.name);
      const description = item.description || details?.description;
      return `<a class="entry" href="${profile}/${encodeURIComponent(item.name)}" ${external}>
        <div>
          <h3>${esc(item.name)}</h3>
          ${description ? `<p>${esc(description)}</p>` : ""}
          <div class="repo-meta">
            ${item.language ? `<span>${esc(item.language)}</span>` : ""}
            ${item.fork ? "<span>Fork</span>" : ""}
            ${item.updated_at ? `<time>${esc(item.updated_at.slice(0,10))}</time>
              <span aria-label="Stars">${icon("star")} ${esc(item.stargazers_count)}</span>
              <span aria-label="Forks">${icon("fork")} ${esc(item.forks_count)}</span>` : ""}
          </div>
        </div>${icon("out")}</a>`;
    }, "还没有公开项目。");
  }

  function localListing(path) {
    const prefix = path ? path + "/" : "";
    const items = new Map();
    for (const file of offlineFiles) {
      if (!file.startsWith(prefix)) continue;
      const [name, child] = file.slice(prefix.length).split("/");
      items.set(name, {name, path:prefix + name, type:child ? "dir" : "file"});
    }
    return [...items.values()];
  }

  async function directory(path, signal) {
    const parts = path ? path.split("/") : [];
    const parents = ["根目录",...parts].map((name,index) =>
      `<a href="${breadcrumb(parts.slice(0,index).join("/"))}">${esc(name)}</a>`).join("<span>/</span>");
    page("contents", heading("站点目录", "浏览博客的源文件与文件夹。") +
      `<div class="toolbar"><div class="breadcrumb">${parts.length ? `<a title="上一级" aria-label="上一级" href="${breadcrumb(parts.slice(0,-1).join("/"))}">${icon("back")}</a>` : ""}${parents}</div>
      ${searchBox("搜索当前目录")}</div>
      <div id="message" role="status"></div><div id="listing">${loading}</div>`);
    const {data, offline} = await load(listURL(path),localListing(path),signal);
    if (signal.aborted) return;
    if (offline) document.getElementById("message").innerHTML = notice("暂时无法连接 GitHub，已显示本地目录索引。");
    const rows = [...data].sort((a,b) => Number(b.type==="dir") - Number(a.type==="dir") || a.name.localeCompare(b.name));
    attachFilter(rows, item => {
      const dir = item.type === "dir";
      const article = /^articles\/[^/]+\.md$/i.test(item.path);
      const href = dir ? breadcrumb(item.path) : article ? readURL(item.path)
        : item.path === "index.html" ? "#/" : item.path === "showcase.html" ? "./showcase.html"
        : offline && location.protocol === "file:" ? "./" + encode(item.path) : sourceURL(item.path);
      const local = href.startsWith("#");
      return `<a class="file-row" href="${href}" ${local ? "" : external}>
        ${icon(dir ? "folder" : "file")}<span>${esc(item.name)}</span>${icon(local ? "right" : "out")}</a>`;
    }, "此目录暂时没有文件。");
  }

  // Abort old requests when the user changes routes. A delayed response
  // must never replace a different page or steal focus from a search box.
  let request;
  function route() {
    request?.abort();
    request = new AbortController();
    const {signal} = request;
    const [view,query] = location.hash.slice(1).split("?");
    const path = new URLSearchParams(query).get("path") || "";
    switch(view) {
      case "/articles": return articles(signal);
      case "/repository": return projects(signal);
      case "/contents": return directory(validPath(path) ? path : "", signal);
      case "/read": return read(path,signal);
      default: return home();
    }
  }
  app.addEventListener("click", event => {
    if (event.target.closest("[data-retry]")) route();
  });
  window.addEventListener("hashchange", route);
  route();
})();
