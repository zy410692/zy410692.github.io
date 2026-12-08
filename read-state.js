(function () {
  const STORAGE_KEY = "zy410692.readHiddenPosts";

  function readHidden() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? new Set(parsed.filter(Boolean)) : new Set();
    } catch (error) {
      return new Set();
    }
  }

  let hidden = readHidden();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(hidden)));
    } catch (error) {
      // 浏览器禁用本地存储时，页面仍可正常浏览，只是隐藏记录不能跨会话保留。
    }
  }

  function notify() {
    window.dispatchEvent(new CustomEvent("blog:read-state-changed"));
  }

  function hidePost(postId) {
    if (!postId) return;
    hidden.add(postId);
    save();
    notify();
  }

  function restoreAll() {
    hidden = new Set();
    save();
    notify();
  }

  function bind() {
    document.querySelectorAll("[data-read-hide-card]").forEach(function (button) {
      button.addEventListener("click", function () {
        const postId = button.dataset.postId;
        const card = button.closest(".post-card");
        hidePost(postId);
        if (card) card.style.display = "none";
      });
    });

    const restoreButton = document.getElementById("restore-read");
    if (restoreButton) {
      restoreButton.hidden = hidden.size === 0;
      restoreButton.addEventListener("click", function () {
        restoreAll();
        document.querySelectorAll(".post-card").forEach(function (card) {
          card.style.display = "";
        });
        restoreButton.hidden = true;
      });
    }

    const articleButton = document.querySelector("[data-read-hide-article]");
    if (articleButton) {
      articleButton.addEventListener("click", function () {
        const postUrlElement = document.querySelector("[data-post-url]");
        const postId = (postUrlElement && postUrlElement.dataset.postUrl) || articleButton.dataset.postId;
        hidePost(postId);
        window.location.href = window.location.origin + "/";
      });
    }
  }

  window.BlogReadState = {
    isHidden: function (postId) {
      return Boolean(postId && hidden.has(postId));
    },
    hide: hidePost,
    restoreAll: restoreAll
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind);
  } else {
    bind();
  }
})();
