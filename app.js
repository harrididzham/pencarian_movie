const API_URL = (q) => `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`;

const searchInput = document.getElementById('searchInput');
const searchBtn   = document.getElementById('searchBtn');
const grid        = document.getElementById('grid');
const loading     = document.getElementById('loading');
const emptyState  = document.getElementById('emptyState');
const errorMsg    = document.getElementById('errorMsg');
const resultMeta  = document.getElementById('resultMeta');
const chips       = document.querySelectorAll('.chip');

// ── Helpers ──────────────────────────────────────────────

function setLoading(on) {
  loading.classList.toggle('active', on);
  if (on) {
    grid.innerHTML = '';
    errorMsg.classList.remove('active');
    emptyState.style.display = 'none';
    resultMeta.style.display = 'none';
  }
}

function showEmpty() {
  emptyState.style.display = 'block';
  resultMeta.style.display = 'none';
  errorMsg.classList.remove('active');
  grid.innerHTML = '';
}

function buildCard(show) {
  const poster = show.image?.medium
    ? `<img src="${show.image.medium}" alt="${show.name}" loading="lazy"/>`
    : `<div class="no-poster">🎬</div>`;

  const year  = show.premiered ? show.premiered.slice(0, 4) : '—';
  const genre = show.genres?.[0] || show.type || 'TV';

  return `
    <div class="card">
      ${poster}
      <div class="card-info">
        <h3 title="${show.name}">${show.name}</h3>
        <div class="card-meta">
          <span class="genre-badge">${genre}</span>
          <span class="year">${year}</span>
        </div>
      </div>
    </div>
  `;
}

// ── Main search function ──────────────────────────────────

async function search(query) {
  if (!query.trim()) {
    showEmpty();
    return;
  }

  setLoading(true);

  try {
    const response = await fetch(API_URL(query));
    const data     = await response.json();

    setLoading(false);

    if (!data.length) {
      errorMsg.classList.add('active');
      resultMeta.style.display = 'none';
      return;
    }

    resultMeta.style.display = 'block';
    resultMeta.innerHTML = `Dijumpai <span>${data.length}</span> hasil untuk "<strong>${query}</strong>"`;

    grid.innerHTML = data.map(({ show }) => buildCard(show)).join('');

  } catch (error) {
    setLoading(false);
    errorMsg.classList.add('active');
    console.error('Ralat semasa mencari:', error);
  }
}

// ── Event Listeners ───────────────────────────────────────

searchBtn.addEventListener('click', () => {
  search(searchInput.value);
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    search(searchInput.value);
  }
});

chips.forEach((chip) => {
  chip.addEventListener('click', () => {
    chips.forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');

    const q = chip.dataset.q;
    searchInput.value = q;

    if (q) {
      search(q);
    } else {
      showEmpty();
    }
  });
});
