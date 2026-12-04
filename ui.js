function el(tag, attrs, children) {
  const node = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (key) {
    const value = attrs[key];
    if (value == null || value === false) return;
    if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  });
  (children || []).forEach(function (child) {
    if (child == null || child === false) return;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  });
  return node;
}

function findPost(id) {
  return (window.POSTS || []).find(function (post) {
    return post.id === id;
  });
}

function mountComments(path) {
  const main = document.getElementById("article");
  if (!main) return;
  const root = el("section", { id: "comments", "aria-label": "评论" });
  main.append(root);
  root.append(el("h2", {}, ["评论"]));

  const cfg = window.GISCUS_CONFIG || {};
  const categoryId = String(cfg.categoryId || "").trim();
  if (!categoryId) {
    root.append(el("p", { class: "pending" }, ["评论功能配置中，敬请期待。"]));
    return;
  }

  // giscus 用 data-* 属性初始化；脚本异步加载，容器由 giscus 自行挂载
  const script = document.createElement("script");
  script.src = "https://giscus.app/client.js";
  script.setAttribute("data-repo", cfg.repo || "");
  script.setAttribute("data-repo-id", cfg.repoId || "");
  script.setAttribute("data-category", cfg.category || "General");
  script.setAttribute("data-category-id", categoryId);
  script.setAttribute("data-mapping", cfg.mapping || "specific");
  script.setAttribute("data-term", path);
  script.setAttribute("data-strict", cfg.strict || "0");
  script.setAttribute("data-reactions-enabled", cfg.reactionsEnabled || "1");
  script.setAttribute("data-emit-metadata", cfg.emitMetadata || "0");
  script.setAttribute("data-input-position", cfg.inputPosition || "bottom");
  script.setAttribute("data-theme", cfg.theme || "light");
  script.setAttribute("data-lang", cfg.lang || "zh-CN");
  if (cfg.loading) script.setAttribute("data-loading", cfg.loading);
  script.setAttribute("crossorigin", "anonymous");
  script.async = true;
  root.append(script);
}
