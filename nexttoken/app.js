const list = document.getElementById('episode-list');

function escapeHtml(value) {
  const text = String(value ?? '');
  return text.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function formatDate(pubDate) {
  const date = new Date(pubDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

function episodeNumber(title) {
  const match = title.match(/#\d{3}/);
  return match ? match[0] : 'Weekly';
}

function renderEpisodes(episodes) {
  if (!episodes.length) {
    list.innerHTML = '<p class="empty">节目目录暂未加载到公开条目。</p>';
    return;
  }

  list.innerHTML = episodes.map((episode) => {
    const date = formatDate(episode.pubDate);
    const transcriptLink = `${episode.link.replace(/\/$/, '')}/transcript.md`;
    return `
      <article class="card">
        <div class="card-top">
          <span class="ep-badge">${escapeHtml(episodeNumber(episode.title))}</span>
          <time datetime="${escapeHtml(date)}">${escapeHtml(date)}</time>
        </div>
        <h2 class="card-title">
          <a href="${escapeHtml(episode.link)}" target="_blank" rel="noopener">${escapeHtml(episode.title)}</a>
        </h2>
        <p class="card-summary">${escapeHtml(episode.description)}</p>
        <div class="card-actions">
          <a href="${escapeHtml(episode.link)}" target="_blank" rel="noopener">官网节目页 →</a>
          <a href="${escapeHtml(transcriptLink)}" target="_blank" rel="noopener">官网文字稿 →</a>
        </div>
      </article>`;
  }).join('');
}

fetch('data/episodes.json')
  .then((response) => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  })
  .then(renderEpisodes)
  .catch((error) => {
    list.innerHTML = `<p class="empty">节目目录加载失败：${escapeHtml(error.message)}</p>`;
  });
