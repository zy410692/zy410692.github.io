(function () {
  const id = new URLSearchParams(location.search).get("id");
  const all = (window.POSTS || []).slice().sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  });
  const post = all.find(function (p) { return p.id === id; });
  const main = document.getElementById("article");

  if (!post) {
    document.title = "文章未找到 · 码栈研说";
    main.append(
      el("a", { class: "back-link", href: "index.html" }, ["← 返回文章列表"]),
      el("h1", { class: "article-title" }, ["没有这篇文章"]),
      el("p", { class: "empty" }, ["回到首页再打开，或检查链接是否正确。"])
    );
    return;
  }

  document.title = post.title + " · 码栈研说";

  main.append(el("a", { class: "back-link", href: "index.html" }, ["← 返回文章列表"]));

  const meta = el("div", { class: "article-meta" }, [
    el("span", { class: "cat-badge" }, [post.category || "其他"]),
    el("time", { datetime: post.date }, [post.date]),
    post.readTime ? el("span", { class: "read-time" }, [post.readTime]) : null,
  ]);
  main.append(meta);
  main.append(el("h1", { class: "article-title" }, [post.title]));
  if (post.summary) main.append(el("p", { class: "article-lead" }, [post.summary]));

  const tagRow = el("div", { class: "article-tags" }, (post.tags || []).map(function (t) {
    return el("span", { class: "chip" }, [t]);
  }));
  main.append(tagRow);

  const body = el("div", { class: "article-body" });
  const blocks = post.blocks || (post.paragraphs || []).map(function (p) { return { t: "p", text: p }; });

  blocks.forEach(function (b) {
    if (b.t === "h2") {
      body.append(el("h2", {}, [b.text]));
    } else if (b.t === "code") {
      const wrap = el("div", { class: "code-block" });
      if (b.lang) wrap.append(el("div", { class: "code-lang" }, [b.lang]));
      const lines = (b.lines || []).join("\n");
      const pre = el("pre", {}, [el("code", {}, [lines])]);
      wrap.append(pre);
      body.append(wrap);
    } else if (b.t === "list") {
      const ul = el("ul", {}, (b.items || []).map(function (item) {
        return el("li", {}, [item]);
      }));
      body.append(ul);
    } else if (b.t === "quote") {
      body.append(el("blockquote", {}, [b.text]));
    } else if (b.t === "p") {
      body.append(el("p", {}, [b.text]));
    }
  });
  main.append(body);

  const idx = all.findIndex(function (p) { return p.id === id; });
  const nav = el("nav", { class: "post-nav", "aria-label": "上下篇" });
  const newer = all[idx - 1];
  const older = all[idx + 1];
  nav.append(newer
    ? el("a", { class: "post-nav-item", href: "post.html?id=" + encodeURIComponent(newer.id) }, [
        el("span", { class: "post-nav-label" }, ["← 上一篇"]),
        el("span", { class: "post-nav-title" }, [newer.title]),
      ])
    : el("span", { class: "post-nav-item is-placeholder" }, [])
  );
  nav.append(older
    ? el("a", { class: "post-nav-item align-right", href: "post.html?id=" + encodeURIComponent(older.id) }, [
        el("span", { class: "post-nav-label" }, ["下一篇 →"]),
        el("span", { class: "post-nav-title" }, [older.title]),
      ])
    : el("span", { class: "post-nav-item is-placeholder" }, [])
  );
  main.append(nav);

  mountComments("post.html?id=" + post.id);
})();
