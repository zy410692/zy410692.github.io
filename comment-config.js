/**
 * giscus 评论配置（基于 GitHub Discussions，无需自建后端/数据库）。
 *
 * 启用步骤（只需一次）：
 *   1. 仓库 Settings → General → Features → 勾选 Discussions
 *   2. 打开 https://giscus.app/zh-CN ，按提示给仓库安装 giscus App
 *   3. 在 giscus 配置页选一个分类（建议 General），把生成的 category-id
 *      填到下面的 categoryId 里，category 填同名分类
 *
 * categoryId 留空时，文章页只显示「评论功能配置中」，不会报错。
 */
window.GISCUS_CONFIG = {
  repo: "zy410692/zy410692.github.io",
  repoId: "R_kgDOHVcI9A",
  category: "General",
  categoryId: "", // ← 启用 Discussions 后填入 giscus 生成的分类 ID
  theme: "light",
  lang: "zh-CN"
};
