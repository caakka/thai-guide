// Thailand guide: renders itineraryData (data.js) with region, day, type,
// favorites and text filters.

const REGIONS = [
  { id: 'all', label: 'All' },
  { id: 'bangkok', label: '🏙️ Bangkok' },
  { id: 'chiangmai', label: '🐘 Chiang Mai' },
  { id: 'krabi', label: '🏝️ Phi Phi & Krabi' },
];

const TYPES = [
  { id: 'all', label: 'Everything' },
  { id: 'food', label: '🍜 Food & drinks', rx: /lunch|dinner|brunch|breakfast|caf[eé]|eats|restaurant|bite|burger|tea|food/i },
  { id: 'sights', label: '📸 Sights & tours', rx: /temple|landmark|tour|stop #|beach|walk|stroll|boat ride|village|art|wildlife|scenic|cultural|adventure|overlook|moment|neon|neighborhood/i },
  { id: 'shopping', label: '🛍️ Shopping', rx: /shop|mall|store|gift|souvenir|mega|detour/i },
  { id: 'night', label: '🌙 Nightlife', rx: /bar|club|nightlife|music|drinks|speakeasy|nightcap|jenga/i },
  { id: 'relax', label: '💆 Massage & spa', rx: /massage|spa/i },
  { id: 'stay', label: '🏨 Hotels', rx: /hotel|resort|accommodation|stay tip/i },
  { id: 'transport', label: '🚕 Getting around', rx: /flight|transit|pier|boat ticket|airport|departure|transfer/i },
];

const FAVORITE_RX = /favorite|must|10\/10|top pick|highlight|⭐/i;

const state = { region: 'all', type: 'all', favorites: false, query: '' };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Day number derived from position, e.g. "PART 3 • OCT 21, 2026" -> "Day 3".
itineraryData.forEach((day, i) => {
  day.num = i + 1;
  day.anchor = 'day-' + (i + 1);
  day.places.forEach((p) => {
    const text = p.category + ' ' + p.name;
    p.types = TYPES.filter((t) => t.rx && t.rx.test(text)).map((t) => t.id);
    p.favorite = p.favorite || FAVORITE_RX.test(text) || /10\/10|favorite/i.test(p.tip);
  });
});

function placeMatches(p) {
  if (state.type !== 'all' && !p.types.includes(state.type)) return false;
  if (state.favorites && !p.favorite) return false;
  if (state.query) {
    const hay = (p.name + ' ' + p.category + ' ' + p.tip).toLowerCase();
    if (!state.query.split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function mapSrc(extra) {
  const q = encodeURIComponent(extra.map);
  return `https://maps.google.com/maps?q=${q}&z=${extra.zoom || 15}${extra.satellite ? '&t=k' : ''}&output=embed`;
}

function renderMedia(place) {
  const extra = (typeof cardExtras !== 'undefined' && cardExtras[place.id]) || {};
  const photo = (place.photos && place.photos[0]) || extra.photo;
  const badge = `<span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-stone-900/80 text-white text-[11px] font-bold">#${esc(place.step)}</span>`;
  const fav = place.favorite ? `<span class="absolute top-2.5 right-2.5 px-2 py-1 rounded-lg bg-amber-400 text-amber-950 text-[11px] font-bold">⭐ Favorite</span>` : '';

  if (photo) {
    const credit = extra.credit && !(place.photos && place.photos[0])
      ? `<a href="${esc(extra.credit.url)}" target="_blank" rel="noopener" class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/55 text-white/90 text-[10px] hover:bg-black/75">📷 ${esc(extra.credit.text)}</a>`
      : '';
    return `<div class="relative aspect-[16/10] bg-stone-100 overflow-hidden">
      <img src="${esc(photo)}" alt="${esc(place.name)}" loading="lazy" decoding="async" class="w-full h-full object-cover">
      ${badge}${fav}${credit}</div>`;
  }
  if (extra.map) {
    // Badge goes bottom-left so it doesn't cover Google's "Open in Maps" overlay.
    return `<div class="relative aspect-[16/10] bg-stone-100 overflow-hidden">
      <iframe src="${mapSrc(extra)}" title="Map: ${esc(place.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" class="w-full h-full border-0"></iframe>
      ${badge.replace('top-2.5 left-2.5', 'bottom-2.5 left-2.5')}${fav}</div>`;
  }
  const cover = extra.cover || { emoji: '📍', label: place.category };
  return `<div class="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-teal-800 via-teal-700 to-emerald-800 flex flex-col items-center justify-center text-white">
    <span class="text-5xl sm:text-6xl drop-shadow">${cover.emoji}</span>
    <span class="mt-2 text-sm font-semibold text-teal-50/95">${esc(cover.label)}</span>
    ${badge}${fav}</div>`;
}

function renderCard(place) {
  return `<article class="bg-white rounded-2xl border border-stone-200/90 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden">
    ${renderMedia(place)}
    <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 text-[11px] font-semibold text-teal-800 mb-2">
          <span class="px-2 py-0.5 rounded-md bg-teal-50 border border-teal-100">${esc(place.category)}</span>
          <span class="text-stone-400 font-medium text-right">${esc(place.time)}</span>
        </div>
        <h3 class="text-base font-bold text-stone-900 leading-snug">${esc(place.name)}</h3>
        <p class="mt-2.5 text-[13px] text-stone-600 leading-relaxed">${esc(place.tip)}</p>
      </div>
      <div class="mt-4 pt-3.5 border-t border-stone-100">
        ${place.mapsUrl ? `<a href="${esc(place.mapsUrl)}" target="_blank" rel="noopener noreferrer"
            class="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-800 text-teal-900 hover:text-white font-semibold text-xs transition">
            📍 Open in Google Maps ↗</a>`
          : '<span class="text-[11px] text-stone-400 italic">Traveler tip</span>'}
      </div>
    </div>
  </article>`;
}

// Widget HTML comes from our own data file and contains <strong> tags on purpose.
function renderWidget(w) {
  if (!w) return '';
  if (w.stores) {
    return `<div class="mb-7 rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50/70 to-amber-50 border border-amber-200/90 p-5 sm:p-6 shadow-sm">
      <div class="inline-flex px-3 py-1 rounded-full bg-amber-500/15 text-amber-900 text-xs font-bold mb-2.5">${w.badge}</div>
      <h3 class="text-lg sm:text-xl font-bold text-stone-900">${w.title}</h3>
      <p class="text-sm text-stone-600 mt-1 mb-4">${w.subtitle}</p>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        ${w.stores.map((s) => `<a href="${esc(s.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="group flex flex-col justify-between rounded-xl bg-white border border-amber-200/80 hover:border-teal-600 hover:shadow-md transition p-4">
          <div>
            <span class="inline-block text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md mb-1.5">${s.tag}</span>
            <div class="font-bold text-sm text-stone-900 group-hover:text-teal-800">${s.name}</div>
            <p class="text-xs text-stone-600 mt-1 leading-relaxed">${s.desc}</p>
          </div>
          <div class="mt-3.5 pt-2.5 border-t border-stone-100 text-xs font-semibold text-teal-800">Open in Maps ↗</div>
        </a>`).join('')}
      </div></div>`;
  }
  return `<div class="mb-7 rounded-2xl bg-gradient-to-br from-rose-50 via-amber-50/60 to-orange-50 border border-rose-200/90 p-5 sm:p-6 shadow-sm">
    <div class="inline-flex px-3 py-1 rounded-full bg-rose-600/10 text-rose-900 text-xs font-bold mb-2.5">${w.badge}</div>
    <h3 class="text-lg sm:text-xl font-bold text-stone-900 leading-snug">${w.title}</h3>
    <p class="text-sm text-stone-600 mt-1 mb-3.5">${w.subtitle}</p>
    <ul class="space-y-2 text-sm text-stone-700 leading-relaxed mb-4">
      ${w.bullets.map((b) => `<li class="flex items-start gap-2.5 bg-white/85 p-3 rounded-xl border border-rose-100"><span class="text-rose-600 font-bold">•</span><span>${b}</span></li>`).join('')}
    </ul>
    ${w.actionUrl ? `<a href="${esc(w.actionUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold text-sm shadow-sm transition">📍 ${w.actionLabel || 'Open in Google Maps'} ↗</a>` : ''}
  </div>`;
}

function shortDate(day) {
  // "Monday, Oct 19 • Arrival & Sukhumvit" -> "Mon, Oct 19"
  const m = day.date.match(/^(\w{3})\w*, (\w{3} \d+)/);
  return m ? `${m[1]}, ${m[2]}` : '';
}

function render() {
  const days = itineraryData.filter((d) => state.region === 'all' || d.region === state.region);
  const filtering = state.type !== 'all' || state.favorites || state.query;
  let shown = 0;

  const html = days.map((day) => {
    const places = day.places.filter(placeMatches);
    shown += places.length;
    if (filtering && places.length === 0) return '';
    return `<section id="${day.anchor}" class="scroll-mt-36">
      <div class="mb-6">
        <div class="flex flex-wrap items-center gap-2.5 mb-2">
          <span class="px-3 py-1 rounded-full bg-teal-900 text-white text-xs font-bold tracking-wider">DAY ${day.num} • ${esc(shortDate(day)).toUpperCase()}</span>
          <span class="text-xs font-medium text-stone-500">📍 ${esc(day.regionLabel)}</span>
        </div>
        <h2 class="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">${esc(day.title)}</h2>
        ${filtering ? '' : `<p class="mt-2 text-sm sm:text-base text-stone-600 max-w-3xl leading-relaxed">${esc(day.summary)}</p>`}
      </div>
      ${filtering ? '' : renderWidget(day.specialWidget)}
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">${places.map(renderCard).join('')}</div>
    </section>`;
  }).join('');

  document.getElementById('itinerary').innerHTML = html ||
    `<div class="text-center py-16 text-stone-500"><div class="text-4xl mb-3">🔎</div>No stops match these filters.
      <button onclick="resetFilters()" class="block mx-auto mt-4 px-4 py-2 rounded-xl bg-teal-800 text-white text-sm font-semibold">Clear filters</button></div>`;
  document.getElementById('resultCount').textContent = `${shown} stop${shown === 1 ? '' : 's'}`;
  // Hide the general tips while searching/filtering so results come first.
  document.getElementById('before-you-go').classList.toggle('hidden', !!filtering);
  renderDayNav(days);
  renderChips();
}

function renderDayNav(days) {
  document.getElementById('dayNav').innerHTML =
    `<a href="#before-you-go" data-anchor="before-you-go" class="day-link shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border border-stone-200 bg-white text-stone-700 hover:bg-teal-50 transition whitespace-nowrap">🧳 Tips</a>` +
    days.map((d) =>
    `<a href="#${d.anchor}" data-anchor="${d.anchor}" class="day-link shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border border-stone-200 bg-white text-stone-700 hover:bg-teal-50 transition whitespace-nowrap">Day ${d.num} <span class="text-stone-400 font-medium">${esc(shortDate(d).split(', ')[1] || '')}</span></a>`
  ).join('');
  observeDays();
}

function chip(active, label, onclick) {
  const cls = active ? 'bg-teal-800 text-white border-teal-800 shadow-sm' : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100';
  return `<button onclick="${onclick}" class="shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition whitespace-nowrap ${cls}">${label}</button>`;
}

function renderChips() {
  document.getElementById('regionChips').innerHTML = REGIONS.map((r) => {
    const n = itineraryData.filter((d) => r.id === 'all' || d.region === r.id).reduce((a, d) => a + d.places.length, 0);
    return chip(state.region === r.id, `${r.label} <span class="opacity-70">(${n})</span>`, `setRegion('${r.id}')`);
  }).join('');
  document.getElementById('typeChips').innerHTML =
    chip(state.favorites, '⭐ Our favorites', 'toggleFavorites()') +
    TYPES.map((t) => chip(state.type === t.id, t.label, `setType('${t.id}')`)).join('');
}

function setRegion(id) { state.region = id; render(); scrollToContent(); }
function setType(id) { state.type = id; render(); scrollToContent(); }
function toggleFavorites() { state.favorites = !state.favorites; render(); scrollToContent(); }
function resetFilters() {
  Object.assign(state, { region: 'all', type: 'all', favorites: false, query: '' });
  document.getElementById('search').value = '';
  render();
}

function scrollToContent() {
  const top = document.getElementById('itinerary').getBoundingClientRect().top + window.scrollY - 150;
  if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
}

// Highlight the day currently on screen in the day bar.
let dayObserver;
function observeDays() {
  if (dayObserver) dayObserver.disconnect();
  dayObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      document.querySelectorAll('.day-link').forEach((a) => {
        const on = a.dataset.anchor === e.target.id;
        a.classList.toggle('active', on);
        if (on) a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      });
    });
  }, { rootMargin: '-160px 0px -60% 0px' });
  document.querySelectorAll('#before-you-go, #itinerary section').forEach((s) => dayObserver.observe(s));
}

function copyItineraryText() {
  const lines = ['🇹🇭 THAILAND TRAVEL TIPS — FOR MI & LORENZO ✨', ''];
  itineraryData.forEach((day) => {
    lines.push(`=== DAY ${day.num} — ${day.title} ===`);
    day.places.forEach((p) => lines.push(`• #${p.step} ${p.name} (${p.time})${p.mapsUrl ? ' — ' + p.mapsUrl : ''}`));
    lines.push('');
  });
  const text = lines.join('\n');
  // Clipboard API is blocked inside some embeds (e.g. Google Sites); fall back to execCommand.
  const fallback = () => {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(ok ? 'Tips & Maps links copied!' : 'Could not copy on this browser');
  };
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => showToast('Tips & Maps links copied!'), fallback);
  else fallback();
}

// Google Sites shows the page inside a sandboxed iframe where window.print() is
// blocked, so open the guide in its own tab and print from there.
function printGuide() {
  if (window.self !== window.top) {
    window.open(location.href.split(/[?#]/)[0] + '?print=1', '_blank');
    return;
  }
  resetFilters();
  // Lazy images outside the viewport would print blank; load them all first.
  document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
  const pending = [...document.images].filter((i) => !i.complete)
    .map((i) => new Promise((r) => { i.onload = i.onerror = r; }));
  showToast('Preparing photos for printing…');
  Promise.race([Promise.all(pending), new Promise((r) => setTimeout(r, 8000))]).then(() => window.print());
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => t.classList.add('hidden'), 2500);
}

document.getElementById('search').addEventListener('input', (e) => {
  state.query = e.target.value.trim().toLowerCase();
  render();
});

window.addEventListener('scroll', () => {
  document.getElementById('toTop').classList.toggle('hidden', window.scrollY < 800);
}, { passive: true });

render();

if (new URLSearchParams(location.search).has('print')) {
  window.addEventListener('load', () => setTimeout(printGuide, 300));
}
