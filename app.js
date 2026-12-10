// State
let comments = [...MOCK_COMMENTS];
let activePlatform = 'all';
let activeSentiment = 'all';
let activeStatus = 'all';
let searchQuery = '';

let trendChartInstance = null;
let sentimentChartInstance = null;

// DOM Elements
const platformBtns = document.querySelectorAll('.platform-btn');
const filterSentimentEl = document.getElementById('filter-sentiment');
const filterStatusEl = document.getElementById('filter-status');
const searchInputEl = document.getElementById('search-input');
const commentsListEl = document.getElementById('comments-list');
const commentCountLabelEl = document.getElementById('comment-count-label');
const btnExport = document.getElementById('btn-export');

// KPI Elements
const kpiTotalEl = document.getElementById('kpi-total');
const kpiPlatformSplitEl = document.getElementById('kpi-platform-split');
const kpiPositiveEl = document.getElementById('kpi-positive');
const kpiPositiveCountEl = document.getElementById('kpi-positive-count');
const kpiNegativeEl = document.getElementById('kpi-negative');
const kpiNegativeCountEl = document.getElementById('kpi-negative-count');
const kpiUnrepliedEl = document.getElementById('kpi-unreplied');

function getFilteredComments() {
  return comments.filter((item) => {
    if (activePlatform !== 'all' && item.platform !== activePlatform) return false;
    if (activeSentiment !== 'all' && item.sentiment !== activeSentiment) return false;
    if (activeStatus === 'replied' && !item.replied) return false;
    if (activeStatus === 'unreplied' && item.replied) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchUser = item.username.toLowerCase().includes(q);
      const matchText = item.comment.toLowerCase().includes(q);
      const matchPost = item.postTitle.toLowerCase().includes(q);
      if (!matchUser && !matchText && !matchPost) return false;
    }
    return true;
  });
}

function updateKPIs(filtered) {
  const total = filtered.length;
  const igCount = filtered.filter((c) => c.platform === 'instagram').length;
  const ttCount = filtered.filter((c) => c.platform === 'tiktok').length;
  const posCount = filtered.filter((c) => c.sentiment === 'positive').length;
  const negCount = filtered.filter((c) => c.sentiment === 'negative').length;
  const unrepliedCount = filtered.filter((c) => !c.replied).length;

  const posPct = total > 0 ? Math.round((posCount / total) * 100) : 0;
  const negPct = total > 0 ? Math.round((negCount / total) * 100) : 0;

  kpiTotalEl.textContent = total;
  kpiPlatformSplitEl.textContent = `IG: ${igCount} · TikTok: ${ttCount}`;
  kpiPositiveEl.textContent = `${posPct}%`;
  kpiPositiveCountEl.textContent = `${posCount} komentar`;
  kpiNegativeEl.textContent = `${negPct}%`;
  kpiNegativeCountEl.textContent = `${negCount} komentar`;
  kpiUnrepliedEl.textContent = unrepliedCount;
}

function getSentimentBadge(sentiment) {
  if (sentiment === 'positive') {
    return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">Positif</span>';
  }
  if (sentiment === 'negative') {
    return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-500/15 text-rose-400 border border-rose-500/20">Negatif</span>';
  }
  return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-700/60 text-slate-300 border border-slate-600/40">Netral</span>';
}

function getPlatformBadge(platform) {
  if (platform === 'instagram') {
    return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-pink-500/15 text-pink-400 border border-pink-500/20">Instagram</span>';
  }
  return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-cyan-500/15 text-cyan-400 border border-cyan-500/20">TikTok</span>';
}

function renderComments(filtered) {
  commentCountLabelEl.textContent = filtered.length;

  if (filtered.length === 0) {
    commentsListEl.innerHTML = `
      <div class="text-center py-12 text-slate-400 text-sm border border-dashed border-slate-800 rounded-xl">
        Tidak ada komentar yang sesuai dengan filter saat ini.
      </div>
    `;
    return;
  }

  commentsListEl.innerHTML = filtered
    .map((c) => {
      const initial = c.username.replace('@', '').charAt(0).toUpperCase();
      return `
        <div class="bg-slate-950/60 border border-slate-800/90 rounded-xl p-4 hover:border-slate-700 transition">
          <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div class="flex items-start gap-3">
              <div class="w-9 h-9 rounded-full ${c.avatarColor} flex items-center justify-center text-white font-bold text-sm shrink-0">
                ${initial}
              </div>
              <div class="space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-sm font-semibold text-white">${c.username}</span>
                  ${getPlatformBadge(c.platform)}
                  ${getSentimentBadge(c.sentiment)}
                  <span class="text-xs text-slate-500">· ${c.timestamp}</span>
                </div>
                <p class="text-xs text-slate-400">${c.postTitle}</p>
                <p class="text-sm text-slate-200 pt-1 leading-relaxed">${c.comment}</p>
              </div>
            </div>

            <div class="flex items-center gap-3 sm:shrink-0 self-end sm:self-start">
              <span class="inline-flex items-center gap-1 text-xs text-slate-400">
                <svg class="w-3.5 h-3.5 text-rose-400" fill="currentColor" viewBox="0 0 20 20"><path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"/></svg>
                ${c.likes}
              </span>
              ${
                c.replied
                  ? '<span class="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Sudah Dibalas</span>'
                  : `<button onclick="toggleReplyBox('${c.id}')" class="px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition">Balas</button>`
              }
            </div>
          </div>

          ${
            c.replied && c.replyText
              ? `<div class="mt-3 ml-12 pl-3 border-l-2 border-indigo-500/50 text-xs text-slate-300 bg-slate-900/60 py-2 pr-3 rounded-r-lg">
                  <span class="font-semibold text-indigo-400">Admin:</span> ${c.replyText}
                </div>`
              : ''
          }

          <div id="reply-box-${c.id}" class="hidden mt-3 ml-12 flex gap-2">
            <input id="reply-input-${c.id}" type="text" placeholder="Tulis balasan cepat..." class="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <button onclick="submitReply('${c.id}')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition">Kirim</button>
          </div>
        </div>
      `;
    })
    .join('');
}

window.toggleReplyBox = function (id) {
  const box = document.getElementById(`reply-box-${id}`);
  if (box) {
    box.classList.toggle('hidden');
    const input = document.getElementById(`reply-input-${id}`);
    if (input && !box.classList.contains('hidden')) {
      input.focus();
    }
  }
};

window.submitReply = function (id) {
  const input = document.getElementById(`reply-input-${id}`);
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  comments = comments.map((c) =>
    c.id === id ? { ...c, replied: true, replyText: text } : c
  );
  renderDashboard();
};

function updateTrendChart() {
  const ctx = document.getElementById('trendChart').getContext('2d');

  const getSeries = (sentiment) => {
    if (activePlatform === 'instagram') return MOCK_TREND_DATA.instagram[sentiment];
    if (activePlatform === 'tiktok') return MOCK_TREND_DATA.tiktok[sentiment];
    return MOCK_TREND_DATA.instagram[sentiment].map(
      (val, idx) => val + MOCK_TREND_DATA.tiktok[sentiment][idx]
    );
  };

  const data = {
    labels: MOCK_TREND_DATA.labels,
    datasets: [
      {
        label: 'Positif',
        data: getSeries('positive'),
        borderColor: '#34d399',
        backgroundColor: 'rgba(52, 211, 153, 0.12)',
        tension: 0.35,
        fill: true,
      },
      {
        label: 'Netral',
        data: getSeries('neutral'),
        borderColor: '#94a3b8',
        backgroundColor: 'rgba(148, 163, 184, 0.08)',
        tension: 0.35,
        fill: true,
      },
      {
        label: 'Negatif',
        data: getSeries('negative'),
        borderColor: '#fb7185',
        backgroundColor: 'rgba(251, 113, 133, 0.12)',
        tension: 0.35,
        fill: true,
      },
    ],
  };

  if (trendChartInstance) {
    trendChartInstance.data = data;
    trendChartInstance.update();
    return;
  }

  trendChartInstance = new Chart(ctx, {
    type: 'line',
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: '#cbd5e1', boxWidth: 12, font: { size: 11 } },
        },
      },
      scales: {
        x: {
          grid: { color: 'rgba(51, 65, 85, 0.4)' },
          ticks: { color: '#94a3b8', font: { size: 11 } },
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(51, 65, 85, 0.4)' },
          ticks: { color: '#94a3b8', font: { size: 11 } },
        },
      },
    },
  });
}

function updateSentimentChart(filtered) {
  const ctx = document.getElementById('sentimentChart').getContext('2d');
  const pos = filtered.filter((c) => c.sentiment === 'positive').length;
  const neu = filtered.filter((c) => c.sentiment === 'neutral').length;
  const neg = filtered.filter((c) => c.sentiment === 'negative').length;

  const data = {
    labels: ['Positif', 'Netral', 'Negatif'],
    datasets: [
      {
        data: [pos, neu, neg],
        backgroundColor: ['#34d399', '#64748b', '#fb7185'],
        borderColor: '#0f172a',
        borderWidth: 2,
      },
    ],
  };

  if (sentimentChartInstance) {
    sentimentChartInstance.data = data;
    sentimentChartInstance.update();
    return;
  }

  sentimentChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#cbd5e1', padding: 16, boxWidth: 12, font: { size: 11 } },
        },
      },
    },
  });
}

function renderDashboard() {
  const filtered = getFilteredComments();
  updateKPIs(filtered);
  renderComments(filtered);
  updateTrendChart();
  updateSentimentChart(filtered);
}

// Event Listeners
platformBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    platformBtns.forEach((b) => {
      b.classList.remove('bg-indigo-600', 'text-white');
      b.classList.add('bg-slate-800', 'text-slate-300');
    });
    btn.classList.remove('bg-slate-800', 'text-slate-300');
    btn.classList.add('bg-indigo-600', 'text-white');
    activePlatform = btn.dataset.platform;
    renderDashboard();
  });
});

filterSentimentEl.addEventListener('change', (e) => {
  activeSentiment = e.target.value;
  renderDashboard();
});

filterStatusEl.addEventListener('change', (e) => {
  activeStatus = e.target.value;
  renderDashboard();
});

searchInputEl.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderDashboard();
});

btnExport.addEventListener('click', () => {
  const filtered = getFilteredComments();
  const headers = ['ID', 'Platform', 'Username', 'Post', 'Komentar', 'Sentimen', 'Likes', 'Waktu', 'Sudah Dibalas'];
  const rows = filtered.map((c) => [
    c.id,
    c.platform,
    c.username,
    `"${c.postTitle.replace(/"/g, '""')}"`,
    `"${c.comment.replace(/"/g, '""')}"`,
    c.sentiment,
    c.likes,
    c.timestamp,
    c.replied ? 'Ya' : 'Belum'
  ]);
  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'monitoring-komentar-ig-tiktok.csv';
  a.click();
  URL.revokeObjectURL(url);
});

// Initial render
renderDashboard();
