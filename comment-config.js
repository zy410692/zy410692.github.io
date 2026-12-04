/**
 * giscus 评论配置（基于 GitHub Discussions，无需自建后端/数据库）。
 *
 * 分类 ID 由 GitHub API 查得：General = DIC_kwDOHVcI9M4DMoL8
 * 若以后换分类，去 https://giscus.app/zh-CN 重新生成，或查仓库 discussionCategories。
 *
 * 注意 mapping 用 specific（而非 pathname）：本站文章都是 post.html?id=xxx，
 * pathname 全是 /post.html，用 pathname 会让所有文章共用同一个评论区。
 */
window.GISCUS_CONFIG = {
  repo: "zy410692/zy410692.github.io",
  repoId: "R_kgDOHVcI9A",
  category: "General",
  categoryId: "DIC_kwDOHVcI9M4DMoL8",
  mapping: "specific",
  strict: "0",
  reactionsEnabled: "1",
  emitMetadata: "1",
  inputPosition: "top",
  theme: "preferred_color_scheme",
  lang: "zh-CN",
  loading: "lazy"
};
