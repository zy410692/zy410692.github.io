async function loadEpisodes() {
  const app = document.getElementById('app');
  try {
    const res = await fetch('data/episodes.json');
    const data = await res.json();
    const playlist = data.show.officialPlaylist || '#';

    app.innerHTML = '';
    data.seasons.forEach((season) => {
      const section = document.createElement('section');
      section.className = 'season';

      const title = document.createElement('div');
      title.className = 'season-title';
      title.innerHTML = `<h2>第 ${season.season} 季</h2><span class="year">${season.year}</span>`;
      section.appendChild(title);

      const grid = document.createElement('div');
      grid.className = 'episode-grid';

      season.episodes.forEach((ep) => {
        const card = document.createElement('article');
        card.className = 'episode';
        const quoteHtml = ep.quote
          ? `<blockquote class="quote">“${escapeHtml(ep.quote)}”</blockquote>`
          : '';
        card.innerHTML = `
          <span class="no">第 ${ep.no} 期</span>
          <h3>${escapeHtml(ep.guest)}</h3>
          <p class="topic">${escapeHtml(ep.topic)}</p>
          ${quoteHtml}
          <a class="watch" href="${playlist}" target="_blank" rel="noopener">在官方合集观看 →</a>
        `;
        grid.appendChild(card);
      });

      section.appendChild(grid);
      app.appendChild(section);
    });
  } catch (err) {
    app.innerHTML = '<p class="loading">数据加载失败，请确认 data/episodes.json 已随页面一同部署。</p>';
    console.error(err);
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

loadEpisodes();
