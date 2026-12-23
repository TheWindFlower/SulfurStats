/* SULFUR Drop Lab — static, dependency-free single-page app. */
'use strict';

const DATA_ROOT = new URL('./data/', document.baseURI);
const app = document.getElementById('app');
const modal = document.getElementById('modal');
const modalContent = document.getElementById('modal-content');
const tooltipEl = document.getElementById('tooltip');
const searchInput = document.getElementById('global-search-input');
const searchResults = document.getElementById('search-results');
const nav = document.getElementById('main-nav');
const navToggle = document.getElementById('nav-toggle');

const state = {
  meta: null,
  search: [],
  sources: null,
  sourceById: new Map(),
  items: null,
  itemBySlug: null,
  itemsFilters: { query: '', quality: '', type: '', source: 'any', sort: 'name', showHidden: false, page: 1, pageSize: 50 },
  tablesFilters: { query: '', category: '', showDemo: true },
  cardsFilters: { query: '', showUnavailable: true, sort: 'available' },
  vendorsFilter: '',
  organsFilter: '',
  builderData: null,
  builderLookups: null,
  builder: null,
  routeToken: 0,
};

const cache = new Map();
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ---------- small utilities ---------- */
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function attr(value) { return esc(value); }
function cap(value) { const s = String(value || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
function fmtInt(value) {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return '—';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(value));
}
function fmtNum(value, digits = 2) {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return '—';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(Number(value));
}
function fmtPct(value) {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return '—';
  const v = Number(value);
  if (v === 0) return '0%';
  if (v === 100) return '100%';
  if (Math.abs(v) >= 0.01) return `${Number(v.toPrecision(4))}%`;
  return `${Number(v.toPrecision(3))}%`;
}
function fmtPctFixed(value, digits = 4) {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return '—';
  return `${Number(value).toFixed(digits)}%`;
}
function shorten(text, max = 120) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}
function initials(name) {
  const parts = String(name || '?').split(/[\s_\-()[\]]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(name || '?').slice(0, 2).toUpperCase();
}
function sortName(s) { return String(s || '').replace(/^[^A-Za-z0-9]+/, ''); }
function normalizeSearch(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
function qualityClass(q) { return 'q-' + String(q || 'common').toLowerCase(); }
function kindClass(kind) {
  const map = { kill: 'blue', breakable: 'good', bonus: 'warn', boss: 'bad', container: 'purple', card: 'accent', vendor: 'accent', organ: 'pink', ammo: 'blue', loot_table: 'blue' };
  return map[kind] || 'blue';
}
function badge(text, cls = '', extra = '') {
  return `<span class="badge ${cls}" ${extra}>${esc(text)}</span>`;
}
function tinyBadge(text, cls = '') { return `<span class="badge ${cls}">${esc(text)}</span>`; }
function chanceBar(value, max = 100) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '<span class="muted">—</span>';
  const v = Number(value);
  const w = max > 0 ? Math.max(0, Math.min(100, (v / max) * 100)) : 0;
  return `<span class="chance-cell"><span class="chance-track"><span class="chance-fill" style="--v:${w}"></span></span><span class="chance-value">${esc(fmtPct(v))}</span></span>`;
}
function chanceText(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return fmtPct(value);
}
function $id(id) { return document.getElementById(id); }
function cb(checked) { return checked ? 'checked' : ''; }
function sel(value, current) { return value === current ? 'selected' : ''; }
function option(value, label, current) { return `<option value="${attr(value)}" ${sel(value, current)}>${esc(label)}</option>`; }

/* ---------- data loading ---------- */
async function loadJSON(path) {
  if (cache.has(path)) return cache.get(path);
  const res = await fetch(new URL(path, DATA_ROOT));
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  const data = await res.json();
  cache.set(path, data);
  return data;
}
async function loadItems() {
  if (state.items) return state.items;
  const items = await loadJSON('items.json');
  state.items = items;
  state.itemBySlug = new Map(items.map((i) => [i.slug, i]));
  return items;
}
async function loadGunBuilderData() {
  if (state.builderData) return state.builderData;
  const data = await loadJSON('gunbuilder.json');
  state.builderData = data;
  return data;
}

/* ---------- source chips ---------- */
function sourceRef(id) { return state.sourceById.get(id); }
function sourceTip(ref) {
  if (!ref) return '';
  return `${ref.file} → ${ref.asset}${ref.detail ? '\n' + ref.detail : ''}`;
}
function sourceLabel(ref) {
  if (!ref) return 'source';
  return String(ref.asset || ref.file || 'source');
}
function sourceChips(ids, limit = 2) {
  const list = [];
  const seen = new Set();
  for (const id of (Array.isArray(ids) ? ids : [])) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const ref = sourceRef(id);
    if (ref) list.push(ref);
  }
  if (!list.length) return '<span class="source-note">—</span>';
  const shown = list.slice(0, limit);
  let html = '<span class="source-list">';
  for (const ref of shown) {
    html += `<span class="source-chip" data-tip="${attr(sourceTip(ref))}">${esc(sourceLabel(ref))}</span>`;
  }
  if (list.length > limit) {
    const rest = list.slice(limit).map((r) => sourceLabel(r)).join('\n');
    html += `<span class="source-more" data-tip="${attr(rest)}">+${list.length - limit}</span>`;
  }
  html += '</span>';
  return html;
}
function staticSourceChip(label, tipText) {
  return `<span class="source-chip" data-tip="${attr(tipText)}">${esc(label)}</span>`;
}
function genericSourceChips() {
  return `<span class="source-list">${staticSourceChip('ItemDefinition', 'onstartup_assets_all.bundle / ondemand_assets_.bundle / game_full_assets_all.bundle → ItemDefinition → displayName / id / quality / useType / slotType / basePrice / flags')}${staticSourceChip('LootTable', 'onstartup_assets_all.bundle → LootTable → entries[] + AllowedInGame filter')}${staticSourceChip('VendorTable', 'ondemand_assets_.bundle / room bundles → VendorTable → alwaysAvailable / sometimesAvailable / numberOfRandoms')}${staticSourceChip('CardReward', 'endlessmode_assets_all.bundle → CardReward → cardKey / cardType / rewardType / lootTable / weight')}${staticSourceChip('UnitSO', 'onstartup_assets_all.bundle → UnitSO → displayName / unitId / organ hitbox data')}${staticSourceChip('Hitmesh', 'PerfectRandom.Sulfur.Core.dll → Hitmesh → WHOLE_ORGAN_SPAWN_CHANCE / hitShapes')}</span>`;
}
function usageChips(usage, limit = 3) {
  const list = Array.isArray(usage) ? usage.filter(Boolean) : [];
  if (!list.length) return '<span class="source-note">—</span>';
  const shown = list.slice(0, limit);
  let html = '<span class="source-list">';
  for (const s of shown) html += `<span class="source-chip" data-tip="${attr(s)}">${esc(shorten(s, 46))}</span>`;
  if (list.length > limit) html += `<span class="source-more" data-tip="${attr(list.slice(limit).join('\n'))}">+${list.length - limit}</span>`;
  html += '</span>';
  return html;
}

/* ---------- table helpers ---------- */
function th(label, tipText = '', align = '') {
  const cls = align ? ` class="${align}"` : '';
  const tip = tipText ? ` data-tip="${attr(tipText)}"` : '';
  const q = tipText ? ' <span class="th-q" aria-hidden="true">?</span>' : '';
  return `<th${cls}${tip}><span class="th-label">${esc(label)}</span>${q}</th>`;
}
function thead(cols) { return `<thead><tr>${cols.map((c) => c.html || th(c.label, c.tip, c.align || '')).join('')}</tr></thead>`; }
function dataTable(cols, rows, opts = {}) {
  if (!Array.isArray(rows)) rows = rows ? [rows] : [];
  const empty = opts.empty || 'Nothing matches those filters.';
  const body = rows.length ? rows.join('') : `<tr class="empty-row"><td colspan="${cols.length}">${esc(empty)}</td></tr>`;
  return `<div class="table-wrap ${opts.className || ''}"><table class="data-table">${thead(cols)}<tbody>${body}</tbody></table></div>`;
}
function paginationHtml({ page, pages, pageSize, total, start, end, target, sizes = [25, 50, 100, 250] }) {
  if (!total) return '';
  const options = (sizes.includes(pageSize) ? sizes : [...sizes, pageSize]).sort((a, b) => a - b).map((n) => `<option value="${n}" ${n === pageSize ? 'selected' : ''}>${n}</option>`).join('');
  return `<div class="pagination">
    <button class="btn btn-sm btn-ghost" type="button" data-page-action="prev" data-page-target="${target}" ${page <= 1 ? 'disabled' : ''}>‹ Prev</button>
    <span class="pagination-info">Page ${page} of ${pages}</span>
    <button class="btn btn-sm btn-ghost" type="button" data-page-action="next" data-page-target="${target}" ${page >= pages ? 'disabled' : ''}>Next ›</button>
    <span class="spacer"></span>
    <label class="pagination-size">Per page <select data-page-size="${target}">${options}</select></label>
    <span class="pagination-info">${start}–${end} of ${fmtInt(total)}</span>
  </div>`;
}
function itemMonogram(name, quality, extra = '') {
  return `<span class="monogram ${qualityClass(quality)} ${extra}" aria-hidden="true">${esc(initials(name))}</span>`;
}
function itemInline(slug, name, quality, extra = '') {
  return `<a class="inline-item item-link" href="#/item/${encodeURIComponent(slug)}">${itemMonogram(name, quality, '')}<span>${esc(name)}</span></a>${extra ? `<span class="muted">${esc(extra)}</span>` : ''}`;
}
function itemLink(slug, name, extraClass = '') {
  if (!slug) return `<span>${esc(name || '—')}</span>`;
  return `<a class="item-link ${extraClass}" href="#/item/${encodeURIComponent(slug)}">${esc(name || '—')}</a>`;
}

/* ---------- page shell helpers ---------- */
function srHeading(title) {
  return `<h1 class="sr-only">${esc(title)}</h1>`;
}
function breadcrumbs(parts) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">${parts.map((p, i) => `${i ? '<span class="sep">/</span>' : ''}${p.href ? `<a href="${p.href}">${esc(p.label)}</a>` : `<span>${esc(p.label)}</span>`}`).join('')}</nav>`;
}
function emptyState(title, text = '') {
  return `<div class="empty-state"><strong>${esc(title)}</strong>${text ? `<span>${esc(text)}</span>` : ''}</div>`;
}
function loadingHtml(text = 'Loading…') {
  return `<div class="loading-state"><div class="spinner" aria-hidden="true"></div><p>${esc(text)}</p></div>`;
}
function errorPage(err) {
  return `<div class="page"><div class="error-state"><h1>Could not load this page</h1><p>${esc(err && err.message ? err.message : String(err))}</p><p><a class="btn btn-primary" href="#/">Back to overview</a></p></div></div>`;
}
function sectionHead(title, note, count) {
  return `<div class="section-head"><div><h2>${esc(title)}</h2>${note ? (note.length > 90 ? `<details class="how"><summary>How this is calculated</summary><p>${note}</p></details>` : `<p>${note}</p>`) : ''}</div>${count !== undefined && count !== null ? `<div class="section-count">${esc(count)}</div>` : ''}</div>`;
}
function subsectionHead(title, note) {
  return `<div class="section-head"><h3>${esc(title)}</h3>${note ? `<p>${note}</p>` : ''}</div>`;
}

/* ---------- tooltip ---------- */
let tipHideTimer = null;
function showTooltip(target) {
  const text = target.getAttribute('data-tip');
  if (!text) return;
  clearTimeout(tipHideTimer);
  tooltipEl.textContent = text;
  tooltipEl.hidden = false;
  const rect = target.getBoundingClientRect();
  const tipRect = tooltipEl.getBoundingClientRect();
  let left = rect.left + rect.width / 2 - tipRect.width / 2;
  left = Math.max(8, Math.min(window.innerWidth - tipRect.width - 8, left));
  let top = rect.bottom + 8;
  if (top + tipRect.height > window.innerHeight - 8) top = Math.max(8, rect.top - tipRect.height - 8);
  tooltipEl.style.left = `${left}px`;
  tooltipEl.style.top = `${top}px`;
}
function hideTooltip() { if (tooltipEl) tooltipEl.hidden = true; }
function scheduleHideTooltip() { clearTimeout(tipHideTimer); tipHideTimer = setTimeout(hideTooltip, 180); }
function setupTooltips() {
  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest('[data-tip]');
    if (target) showTooltip(target);
  });
  document.addEventListener('mouseout', (e) => {
    const target = e.target.closest('[data-tip]');
    if (!target) return;
    const next = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('[data-tip]') : null;
    if (next !== target) scheduleHideTooltip();
  });
  document.addEventListener('focusin', (e) => {
    const target = e.target.closest && e.target.closest('[data-tip]');
    if (target) showTooltip(target);
  });
  document.addEventListener('focusout', (e) => {
    const target = e.target.closest && e.target.closest('[data-tip]');
    if (target) scheduleHideTooltip();
  });
  document.addEventListener('click', (e) => {
    const target = e.target.closest && e.target.closest('[data-tip]:not(a):not(button)');
    if (target) showTooltip(target);
  });
  window.addEventListener('scroll', () => { hideTooltip(); }, { passive: true });
  window.addEventListener('resize', () => { hideTooltip(); });
}

/* ---------- modal ---------- */
function setupModal() {
  const close = () => { if (modal.open) modal.close(); };
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  const closeButton = $('.modal-close', modal);
  if (closeButton) closeButton.addEventListener('click', close);
  modal.addEventListener('close', () => { modalContent.innerHTML = ''; });
  modalContent.addEventListener('click', (e) => {
    if (e.target.closest('a')) close();
  });
}
function openModal(html, label = 'Details') {
  modalContent.innerHTML = html;
  modal.setAttribute('aria-label', label);
  if (typeof modal.showModal === 'function') modal.showModal();
  else modal.setAttribute('open', '');
}

/* ---------- header ---------- */
function closeNav() {
  if (!nav) return;
  nav.classList.remove('is-open');
  if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
}
function setupHeader() {
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  document.addEventListener('click', (e) => {
    if (!nav || !nav.classList.contains('is-open')) return;
    if (!e.target.closest('#main-nav') && !e.target.closest('#nav-toggle')) closeNav();
  });
  if (nav) nav.addEventListener('click', (e) => { if (e.target.closest('a')) closeNav(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) closeNav();
  });
}
function setActiveNav(key) {
  $$('#main-nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === key));
}

/* ---------- search ---------- */
let searchActive = -1;
let searchItems = [];
function getSearchResults(query) {
  const q = normalizeSearch(query).trim();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const scored = [];
  for (const item of state.search) {
    const name = normalizeSearch(item.name);
    const key = normalizeSearch(item.internalName || item.key);
    const type = normalizeSearch(item.type);
    let score = null;
    if (name === q || key === q) score = 0;
    else if (name.startsWith(q)) score = 1;
    else if (key.startsWith(q)) score = 2;
    else if (name.split(/\s+/).some((w) => w.startsWith(q))) score = 3;
    else if (name.includes(q)) score = 4;
    else if (key.includes(q)) score = 5;
    else if (terms.every((t) => name.includes(t) || key.includes(t))) score = 6;
    else if (type.includes(q)) score = 7;
    if (score === null) continue;
    if (item.hidden) score += 8;
    if (!item.counts || !item.counts.channels) score += 3;
    scored.push({ item, score });
  }
  scored.sort((a, b) => a.score - b.score || sortName(a.item.name).localeCompare(sortName(b.item.name)) || a.item.name.localeCompare(b.item.name));
  return scored.slice(0, 8).map((x) => x.item);
}
function renderSearchResults() {
  const q = searchInput.value.trim();
  searchItems = q ? getSearchResults(q) : recentItems();
  searchActive = searchItems.length ? 0 : -1;
  if (!searchItems.length) {
    if (!q) { searchResults.hidden = true; searchResults.innerHTML = ''; searchInput.setAttribute('aria-expanded', 'false'); return; }
    searchResults.hidden = false;
    searchResults.innerHTML = `<div class="search-empty">No items match “${esc(q)}”.</div>`;
    searchInput.setAttribute('aria-expanded', 'true');
    return;
  }
  searchResults.hidden = false;
  searchInput.setAttribute('aria-expanded', 'true');
  searchResults.innerHTML = searchItems.map((it, i) => {
    const tags = [];
    if (it.hidden) tags.push('hidden/NPC-only');
    if (!it.counts.channels) tags.push('no source');
    const best = it.bestSource ? `${fmtPct(it.bestSource.chancePct)} ${it.bestSource.perLabel}` : '';
    return `<button type="button" class="search-result${i === 0 ? ' active' : ''}" role="option" aria-selected="${i === 0}" data-search-index="${i}">
      ${itemMonogram(it.name, it.quality)}
      <span class="search-result-main"><span class="search-result-name">${esc(it.name)}</span><span class="search-result-meta">${esc(it.type)}${it.quality ? ` · ${esc(it.quality)}` : ''}${tags.length ? ` · ${esc(tags.join(' · '))}` : ''}</span><span class="search-result-key">${esc(it.internalName)}</span></span>
      <span class="search-result-side">${esc(best)}</span>
    </button>`;
  }).join('') + `<div class="search-footer"><span>↑↓ navigate · Enter open</span><span>${state.search.length.toLocaleString()} items indexed</span></div>`;
}
function recentItems() {
  try {
    return JSON.parse(localStorage.getItem('sulfur-drop-recent') || '[]').map((slug) => state.search.find((i) => i.slug === slug)).filter(Boolean);
  } catch { return []; }
}
function remember(slug) {
  try {
    const old = JSON.parse(localStorage.getItem('sulfur-drop-recent') || '[]');
    localStorage.setItem('sulfur-drop-recent', JSON.stringify([slug, ...old.filter((x) => x !== slug)].slice(0, 5)));
  } catch { /* storage unavailable */ }
}
function closeSearch() {
  searchResults.hidden = true;
  searchResults.innerHTML = '';
  searchInput.setAttribute('aria-expanded', 'false');
  searchActive = -1;
}
function selectSearchItem(item) {
  if (!item) return;
  const slug = item.slug;
  try {
    const recents = JSON.parse(localStorage.getItem('sulfur-drop-recent') || '[]');
    const next = [slug, ...recents.filter((s) => s !== slug)].slice(0, 5);
    localStorage.setItem('sulfur-drop-recent', JSON.stringify(next));
  } catch { /* ignore */ }
  searchInput.value = '';
  closeSearch();
  searchInput.blur();
  location.hash = `#/item/${encodeURIComponent(slug)}`;
}
function setupSearch() {
  if (!searchInput) return;
  searchInput.placeholder = `Search ${state.search.length.toLocaleString()} items…`;
  searchInput.addEventListener('input', renderSearchResults);
  searchInput.addEventListener('focus', renderSearchResults);
  searchInput.addEventListener('keydown', (e) => {
    if (!searchResults.hidden && searchItems.length) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        searchActive = e.key === 'ArrowDown' ? Math.min(searchItems.length - 1, searchActive + 1) : Math.max(0, searchActive - 1);
        $$('.search-result', searchResults).forEach((el, i) => {
          el.classList.toggle('active', i === searchActive);
          el.setAttribute('aria-selected', i === searchActive ? 'true' : 'false');
          if (i === searchActive) el.scrollIntoView({ block: 'nearest' });
        });
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        if (searchActive >= 0) selectSearchItem(searchItems[searchActive]);
        else if (searchItems[0]) selectSearchItem(searchItems[0]);
        return;
      }
    }
    if (e.key === 'Escape') { closeSearch(); searchInput.blur(); }
  });
  searchResults.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-search-index]');
    if (!btn) return;
    const item = searchItems[Number(btn.dataset.searchIndex)];
    if (item) selectSearchItem(item);
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#global-search')) closeSearch();
  });
  document.addEventListener('keydown', (e) => {
    if (modal && modal.open) return;
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const t = e.target;
      const isField = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if (!isField) { e.preventDefault(); searchInput.focus(); }
    }
    if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      searchInput.focus();
    }
  });
}

/* ---------- routing ---------- */
function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathPart] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  return { parts, route: parts[0] || 'home' };
}
function navKeyFor(route) {
  if (route === 'item') return 'items';
  if (route === 'table') return 'tables';
  if (route === 'vendor') return 'vendors';
  if (route === 'organ') return 'organs';
  return route;
}
function currentRouteName() {
  const { route } = parseRoute();
  if (route === 'home') return 'home';
  return route;
}
async function renderRoute() {
  const { parts, route } = parseRoute();
  document.body.dataset.route = route;
  const token = ++state.routeToken;
  closeSearch();
  closeNav();
  hideTooltip();
  if (modal.open) modal.close();
  setActiveNav(navKeyFor(route));
  window.scrollTo(0, 0);
  document.title = 'SULFUR Drop Lab';
  app.innerHTML = loadingHtml();
  try {
    if (route === 'home') { renderHome(); return; }
    if (route === 'items') { await renderItems(token); return; }
    if (route === 'item') { await renderItem(parts[1], token); return; }
    if (route === 'builder') { await renderBuilder(token); return; }
    if (route === 'builds') { await renderSavedBuilds(token); return; }
    if (route === 'cards') { await renderCards(token); return; }
    if (route === 'tables') { await renderTables(token); return; }
    if (route === 'table') { await renderTable(parts[1], token); return; }
    if (route === 'vendors') { await renderVendors(token); return; }
    if (route === 'vendor') { await renderVendor(parts[1], token); return; }
    if (route === 'organs') { await renderOrgans(token); return; }
    if (route === 'organ') { await renderOrgan(parts[1], token); return; }
    if (route === 'mechanics') { await renderMechanics(token); return; }
    if (route === 'data') { await renderData(token); return; }
    throw new Error('Unknown route');
  } catch (err) {
    if (token !== state.routeToken) return;
    app.innerHTML = errorPage(err);
  }
}
function stale(token) { return token !== state.routeToken; }

/* ---------- helpers for source sections ---------- */
function noteList(notes) {
  if (!notes || !notes.length) return '';
  return `<ul class="notes">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`;
}
function channelNotes(ch) {
  const parts = [];
  if (ch.conditions && ch.conditions.length) parts.push(ch.conditions.map((c) => `<span class="subtle">${esc(c)}</span>`).join('<br>'));
  if (ch.formula) parts.push(`<div class="formula">${esc(ch.formula)}</div>`);
  return parts.join('');
}
function channelPoolLink(ch) {
  if (!ch.tableName) return '<span class="faint">—</span>';
  return `<a href="#/table/${encodeURIComponent(ch.tableName)}">${esc(ch.tableName)}</a>`;
}
function genericChannelTable(channels) {
  if (!channels.length) return '';
  const cols = [
    { label: 'Source', tip: 'Acquisition method and its event. The subtitle shows the exact flavour of the event.' },
    { label: 'Pool', tip: 'Loot table used for this source, if any. Open the table to see every item and weight.' },
    { label: 'Chance', tip: 'Chance of this item per event as labelled. Different event types are not directly comparable.' },
    { label: 'Per', tip: 'What one event means for this row (kill, breakable, bonus-loot proc, boss roll, container roll, etc.).' },
    { label: 'Conditions / formula', tip: 'Requirements and the arithmetic behind the chance. Always derived from the game tables and reconstructed selection logic.' },
    { label: 'Source', tip: 'Game asset bundle and class/method used. Hover a source chip for the asset and field/method detail.' },
  ];
  const max = Math.max(...channels.map((c) => Number(c.chancePct) || 0), 0);
  const rows = channels.map((ch) => `<tr>
    <td><div class="channel-title">${esc(ch.title)}</div>${ch.subtitle ? `<div class="subtle">${esc(ch.subtitle)}</div>` : ''}</td>
    <td>${channelPoolLink(ch)}</td>
    <td class="num">${chanceBar(ch.chancePct, max)}</td>
    <td><span class="subtle">${esc(ch.perLabel || '—')}</span></td>
    <td class="wrap">${channelNotes(ch) || '<span class="faint">—</span>'}</td>
    <td>${sourceChips(ch.sourceIds, 2)}</td>
  </tr>`).join('');
  return dataTable(cols, [rows]);
}
function vendorChannels(channels) {
  if (!channels.length) return '';
  const cols = [
    { label: 'NPC', tip: 'Shopkeeper whose stock can roll this item.' },
    { label: 'Stock', tip: 'Base stock is the normal shop table. Base + all expansions includes every reached-environment expansion. Secret stock is the hidden shop table.' },
    { label: 'Chance', tip: 'Probability at least one copy is present in a single stock roll. Always-stocked items are 100%; random stock is 1-(1-w/W)^N.' },
    { label: 'Status', tip: 'Always present, or random-stock chance per restock. The shop inventory is cached until GAME_TICK advances.' },
    { label: 'Price', tip: 'ItemDefinition.basePrice. Vendor discounts and stamp-shop scaling are not included in this number.' },
    { label: 'Conditions', tip: 'Expansion checkpoints, secret-shop unlock, or checkpoint-unlock filtering.' },
    { label: 'Source', tip: 'VendorTable asset and ShopKeeper prefab used.' },
  ];
  const max = Math.max(...channels.map((c) => Number(c.chancePct) || 0), 0);
  const rows = channels.map((ch) => {
    const status = ch.always ? badge('always', 'good') : badge('random stock', 'blue');
    const price = ch.price || ch.price === 0 ? `${fmtNum(ch.price, 0)}${ch.currency === 'stamps' ? ' stamps' : ''}` : '—';
    const cond = (ch.conditions || []).map((c) => esc(c)).join('<br>') || '<span class="faint">—</span>';
    return `<tr>
      <td><strong>${esc(ch.vendorName || '—')}</strong><div class="subtle">${esc(ch.vendorKey || '')}</div></td>
      <td>${badge(ch.stockType || 'stock', ch.stockType === 'Secret stock' ? 'orange' : (ch.stockType === 'Stamp shop' ? 'purple' : 'blue'))}</td>
      <td class="num">${chanceBar(ch.chancePct, max)}</td>
      <td>${status}<div class="subtle">${esc(ch.perLabel || '')}</div></td>
      <td class="num">${price}</td>
      <td class="wrap">${cond}</td>
      <td>${sourceChips(ch.sourceIds, 2)}</td>
    </tr>`;
  });
  return dataTable(cols, [rows]);
}
function cardChannels(channels) {
  if (!channels.length) return '';
  const cols = [
    { label: 'Card', tip: 'Endless card that can yield this item. Card names are the in-game display names; keys are internal.' },
    { label: 'Card offer (2/3/4 choices)', tip: 'Probability the card appears at least once in a draft of 2, 3, or 4 random cards. Weighted without replacement; these are initial-pool rates.' },
    { label: 'Payout chance', tip: 'Conditional probability the card payout selects this item or resource once the card is chosen. The item table or resource pool is shown under the card.' },
    { label: 'Combined per draft (2/3/4)', tip: 'Card offer chance × conditional item chance. This is the chance one draft offers the card AND it yields this item if you take that card.' },
    { label: 'Qty / amount', tip: 'How many copies the card gives of the selected item, or the resource amount (for example, 500 rounds) for a resource payout.' },
    { label: 'Payout source', tip: 'Loot table or card pool used by the card payout, and delivery notes (for example, inside a chest).' },
    { label: 'Source', tip: 'Card database, CardReward asset, and calculations used.' },
  ];
  const max = Math.max(...channels.map((c) => Number(c.combined2Pct) || 0), 0);
  const rows = channels.map((ch) => {
    const offer = `${fmtPct(ch.cardOffer2Pct)} / ${fmtPct(ch.cardOffer3Pct)} / ${fmtPct(ch.cardOffer4Pct)}`;
    const combined = `${fmtPct(ch.combined2Pct)} / ${fmtPct(ch.combined3Pct)} / ${fmtPct(ch.combined4Pct)}`;
    const notes = [];
    if (ch.quantity && Number(ch.quantity) > 1) notes.push(`x${ch.quantity}`);
    if (ch.payoutNotes) notes.push(ch.payoutNotes);
    if (ch.contentType === 'Random resource pool') notes.push('resource payout — ammo rounds, not the ammo-box item');
    if (ch.cardOneTimeUse === 'Yes') notes.push('one-time-use card');
    return `<tr>
      <td><strong>${esc(ch.cardName || ch.title)}</strong><div class="subtle"><code>${esc(ch.cardKey || '')}</code></div></td>
      <td class="num mono">${esc(offer)}</td>
      <td class="num">${esc(fmtPct(ch.itemChancePct))}</td>
      <td class="num">${chanceBar(ch.combined2Pct, max)}<div class="subtle mono">${esc(combined)}</div></td>
      <td class="num">${esc(ch.quantity ?? 1)}</td>
      <td class="wrap">${ch.sourceTable ? `<a href="#/table/${encodeURIComponent(ch.sourceTable)}">${esc(ch.sourceTable)}</a>` : '<span class="faint">—</span>'}${notes.length ? `<div class="subtle">${esc(notes.join(' · '))}</div>` : ''}</td>
      <td>${sourceChips(ch.sourceIds, 2)}</td>
    </tr>`;
  });
  return dataTable(cols, [rows]);
}
function organChannels(channels) {
  if (!channels.length) return '';
  const cols = [
    { label: 'Unit', tip: 'Enemy/unit whose prefab hitboxes can drop this organ.' },
    { label: 'Per-hit (best)', tip: 'Best per-hit chance among that unit’s organ-bearing hitboxes that contain this item. Each hitbox rolls 1/12 and picks uniformly within its own organ list.' },
    { label: 'If all hitboxes hit once', tip: '1-(11/12)^n if every organ-bearing hitbox on that body is hit once. This is an upper-bound opportunity, not per hit.' },
    { label: 'Hitboxes', tip: 'Hitbox parts that can produce this item, with the per-hit chance for this item.' },
    { label: 'Source', tip: 'UnitSO asset and Hitmesh prefab arrays used.' },
  ];
  const max = Math.max(...channels.map((c) => Number(c.allHitboxesChancePct) || 0), 0);
  const rows = channels.map((ch) => {
    const hitboxes = ch.hitboxes || [];
    const details = hitboxes.map((h) => `<div>${esc(h.part)} #${esc(h.hitboxId)} — ${esc(fmtPct(h.chancePerHitPct))} per hit (${esc(h.itemsInHitbox)} items in hitbox)</div>`).join('');
    return `<tr>
      <td><strong>${esc(ch.unitName || ch.title)}</strong><div class="subtle"><code>${esc(ch.unitInternal || '')}</code></div></td>
      <td class="num">${esc(fmtPct(ch.chancePct))}</td>
      <td class="num">${chanceBar(ch.allHitboxesChancePct, max)}</td>
      <td class="wrap"><details><summary class="subtle">${hitboxes.length} hitbox${hitboxes.length === 1 ? '' : 'es'}</summary><div class="source-small">${details}</div></details></td>
      <td>${sourceChips(ch.sourceIds, 2)}</td>
    </tr>`;
  });
  return dataTable(cols, [rows]);
}
function poolTable(pools) {
  if (!pools.length) return '';
  const cols = [
    { label: 'Table', tip: 'LootTable asset containing this item. Open the table for every entry and weight.' },
    { label: 'Category', tip: 'Game-side grouping of the table (boss loot, region scavenge, global, loose loot, card/event table, etc.).' },
    { label: 'Chance / roll', tip: 'Weight / (all allowed entry weights, including null/no-drop entries). This is the chance one roll on that table produces the item.' },
    { label: 'Chance / item drop', tip: 'Weight / allowed non-null item weights. Conditional on the table producing an item; differs from per-roll when a table has null no-drop entries.' },
    { label: 'Known usage', tip: 'Direct references found in LootSettings, WorldEnvironment assets, cards, and Container.specificTable. Not an exhaustive prefab call-site map.' },
    { label: 'Source', tip: 'LootTable asset bundle and preview/reference metadata.' },
  ];
  const max = Math.max(...pools.map((p) => Number(p.chanceRollPct) || 0), 0);
  const rows = pools.map((p) => `<tr>
    <td><a class="item-link" href="#/table/${encodeURIComponent(p.tableName)}">${esc(p.tableName)}</a>${p.demoOrTest ? ' ' + badge('demo/test', 'demo') : ''}</td>
    <td>${esc(p.category)}</td>
    <td class="num">${chanceBar(p.chanceRollPct, max)}</td>
    <td class="num">${esc(fmtPct(p.chanceDropPct))}</td>
    <td class="wrap">${usageChips(p.usage, 2)}</td>
    <td>${sourceChips(p.sourceIds, 2)}</td>
  </tr>`).join('');
  return dataTable(cols, [rows]);
}
function topSourcesHtml(channels) {
  const top = channels.slice(0, 6);
  if (!top.length) return '';
  const max = Math.max(...top.map((c) => Number(c.chancePct) || 0), 0);
  return top.map((ch, i) => {
    const w = max > 0 ? Math.max(0, Math.min(100, (Number(ch.chancePct) / max) * 100)) : 0;
    return `<div class="best-row">
      <div class="best-rank">${String(i + 1).padStart(2, '0')}</div>
      <div class="best-main"><div class="best-title">${esc(ch.title)}</div><div class="best-sub">${esc(ch.perLabel || '')}${ch.subtitle ? ` · ${esc(ch.subtitle)}` : ''}</div><div class="best-bar"><i style="--v:${w}"></i></div></div>
      <div class="best-chance"><strong>${esc(fmtPct(ch.chancePct))}</strong><span>${ch.chancePct > 0 && ch.chancePct < 50 ? `about 1 in ${fmtInt(Math.round(100 / ch.chancePct))}` : ''}</span></div>
    </div>`;
  }).join('');
}

/* ---------- gun builder ---------- */
const BUILDER_SLOT_ORDER = ['Laser', 'Sight', 'Muzzle', 'ChamberModule'];
const BUILDER_SLOT_LABELS = {
  Laser: 'Laser sight',
  Sight: 'Sight',
  Muzzle: 'Muzzle',
  ChamberModule: 'Chamber module',
};
const BUILDER_WEAPON_TYPE_ORDER = ['Pistol', 'Revolver', 'SMG', 'AssaultRifle', 'Rifle', 'Shotgun', 'Sniper', 'LMG'];
const BUILDER_WEAPON_TYPE_LABELS = { AssaultRifle: 'Assault Rifle' };
const BUILDER_ATTR_LABELS = {
  Damage: 'Damage',
  Spread: 'Spread',
  KickMultiplier: 'Recoil',
  RPM: 'RPM',
  ReloadSpeed: 'Reload speed',
  MaxDurability: 'Max durability',
  ProjectileAmount: 'Projectiles',
  ProjectileTimeScale: 'Bullet speed',
  ProjectileScale: 'Bullet size',
  ProjectileMass: 'Bullet weight',
  ProjectileBounciness: 'Bounciness',
  ProjectilePenetration: 'Penetration',
  KnockbackPower: 'Knockback',
  ProjectileForce: 'Projectile force',
  ProjectileBounce: 'Bounce',
  ProjectileDrag: 'Drag',
  ProjectileGravityFactor: 'Gravity',
  ProjectileLifeTime: 'Projectile life',
  ProjectileTrailLength: 'Trail length',
  ProjectileBehaviourTimeout: 'Projectile timeout',
  CritChance: 'Crit chance',
  CritChanceADS: 'Crit chance (ADS)',
  ConsumeAmmoChance: 'Ammo consume chance',
  ConsumeExtraAmmoChance: 'Extra ammo consume chance',
  ItemStat_LootChanceMultiplier: 'Loot chance',
  ItemStat_MoveSpeed: 'Move speed',
  ItemStat_JumpPower: 'Jump power',
  AimMovingBonus: 'Moving spread bonus',
  FullAuto: 'Full auto',
  Silenced: 'Silenced',
  DisableADS: 'Disable ADS',
  DisableLootMoney: 'No money drops',
  DisableLootOrgans: 'No organ drops',
  DisableMuzzleFlash: 'No muzzle flash',
  DurabilityLoss: 'Durability loss',
  DurabilityPerShot: 'Durability / shot',
  EnchantmentDurabilityCost: 'Enchantment durability cost',
  EnchantmentAddRandomOilAttributes: 'Random oil attributes',
};
const BUILDER_PERCENT_STAT_ATTRS = new Set([
  'CritChance', 'CritChanceADS', 'ConsumeAmmoChance', 'ConsumeExtraAmmoChance',
  'ReloadSpeed', 'ProjectileTimeScale', 'ProjectileScale', 'AimMovingBonus',
  'ItemStat_MoveSpeed', 'ItemStat_JumpPower', 'ItemStat_LootChanceMultiplier',
  'ProjectileBounciness', 'ProjectileGravityFactor', 'ProjectileTrailLength',
]);
const BUILDER_FRACTIONAL_FLAT_ATTRS = new Set([
  'CritChance', 'CritChanceADS', 'ConsumeAmmoChance', 'ConsumeExtraAmmoChance',
]);
const BUILDER_BINARY_FLAGS = {
  FullAuto: { on: 'Full auto', off: 'Semi-auto' },
  Silenced: { on: 'Silenced' },
  DisableADS: { on: 'Disable ADS' },
  DisableLootMoney: { on: 'No money drops' },
  DisableLootOrgans: { on: 'No organ drops' },
  DisableMuzzleFlash: { on: 'No muzzle flash' },
};
const BUILDER_DETAIL_ATTRS = [
  { key: 'ProjectileAmount', label: 'Projectiles / round' },
  { key: 'ReloadSpeed', label: 'Reload speed' },
  { key: 'CritChance', label: 'Crit chance' },
  { key: 'CritChanceADS', label: 'Crit chance (ADS)' },
  { key: 'ConsumeAmmoChance', label: 'Ammo consume chance' },
  { key: 'ConsumeExtraAmmoChance', label: 'Extra ammo consume chance' },
  { key: 'ItemStat_MoveSpeed', label: 'Move speed' },
  { key: 'ItemStat_JumpPower', label: 'Jump power' },
  { key: 'ItemStat_LootChanceMultiplier', label: 'Loot chance' },
  { key: 'ProjectileTimeScale', label: 'Bullet speed' },
  { key: 'ProjectileScale', label: 'Bullet size' },
  { key: 'AimMovingBonus', label: 'Moving spread bonus' },
  { key: 'ProjectilePenetration', label: 'Penetration' },
  { key: 'KnockbackPower', label: 'Knockback' },
  { key: 'ProjectileBounce', label: 'Bounce' },
  { key: 'ProjectileBounciness', label: 'Bounciness' },
  { key: 'ProjectileMass', label: 'Bullet weight' },
  { key: 'ProjectileForce', label: 'Projectile force' },
  { key: 'ProjectileDrag', label: 'Drag' },
  { key: 'ProjectileGravityFactor', label: 'Gravity' },
  { key: 'ProjectileLifeTime', label: 'Projectile life' },
  { key: 'ProjectileTrailLength', label: 'Trail length' },
  { key: 'ProjectileBehaviourTimeout', label: 'Projectile timeout' },
];
const BUILDER_EFFECT_ATTRS = new Set([
  'Damage', 'Spread', 'KickMultiplier', 'RPM', 'ReloadSpeed', 'MaxDurability',
  'ProjectileAmount', 'ProjectileTimeScale', 'ProjectileScale', 'ProjectileMass',
  'ProjectileBounciness', 'ProjectilePenetration', 'KnockbackPower', 'ProjectileForce',
  'ProjectileBounce', 'ProjectileDrag', 'ProjectileGravityFactor', 'ProjectileLifeTime',
  'ProjectileTrailLength', 'ProjectileBehaviourTimeout', 'CritChance', 'CritChanceADS',
  'ConsumeAmmoChance', 'ConsumeExtraAmmoChance', 'ItemStat_LootChanceMultiplier',
  'ItemStat_MoveSpeed', 'ItemStat_JumpPower', 'AimMovingBonus', 'DurabilityLoss',
  ...Object.keys(BUILDER_BINARY_FLAGS),
]);

function builderRound(value, digits = 4) {
  if (!Number.isFinite(Number(value))) return value;
  const factor = 10 ** digits;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
}
function builderClamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function builderSignedNum(value, digits = 2) {
  const v = builderRound(Number(value), digits);
  if (!Number.isFinite(v)) return '—';
  if (v === 0) return '0';
  return `${v < 0 ? '-' : '+'}${fmtNum(Math.abs(v), digits)}`;
}
function builderSignedPct(fraction, digits = 2) {
  const v = builderRound(Number(fraction) * 100, digits);
  if (!Number.isFinite(v)) return '—';
  if (v === 0) return '0%';
  return `${v < 0 ? '-' : '+'}${fmtNum(Math.abs(v), digits)}%`;
}
function builderCmpName(a, b) {
  return sortName(a.name).localeCompare(sortName(b.name)) || String(a.name).localeCompare(String(b.name));
}
function builderWeaponTypeLabel(type) {
  return BUILDER_WEAPON_TYPE_LABELS[type] || type || 'Weapon';
}
function builderWeaponTypeIndex(type) {
  const index = BUILDER_WEAPON_TYPE_ORDER.indexOf(type);
  return index === -1 ? 999 : index;
}
function builderAttrLabel(attr) {
  return BUILDER_ATTR_LABELS[attr] || String(attr || '').replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2');
}
function builderSlotLabel(slot) {
  return BUILDER_SLOT_LABELS[slot] || slot;
}
function builderAttachmentLabel(attachment) {
  if (attachment.name === 'Laser Sight') {
    if (attachment.key === 'Attachment_LaserSightGold') return 'Gold Laser Sight';
    const color = String(attachment.key || '').replace(/^Attachment_LaserSight/, '');
    if (color) return `Laser Sight (${color.replace(/([a-z])([A-Z])/g, '$1 $2')})`;
  }
  return attachment.name;
}
function builderEffectText(effect) {
  const label = builderAttrLabel(effect.attribute);
  const value = Number(effect.value) || 0;
  const flag = BUILDER_BINARY_FLAGS[effect.attribute];
  if (flag) {
    if (value > 0) return flag.on;
    if (value < 0) return flag.off || `${label} ${builderSignedNum(value)}`;
    return `${label} 0`;
  }
  if (effect.attribute === 'EnchantmentAddRandomOilAttributes') return 'Adds a random oil effect';
  if (effect.modType === 'Flat') {
    if (BUILDER_FRACTIONAL_FLAT_ATTRS.has(effect.attribute)) return `${label} ${builderSignedPct(value)}`;
    return `${label} ${builderSignedNum(value)}`;
  }
  if (effect.modType === 'PercentAdd') return `${label} ${builderSignedPct(value)}`;
  if (effect.modType === 'PercentMult') return `${label} ×${fmtNum(1 + value, 2)}`;
  return `${label} ${effect.modType || ''} ${fmtNum(value, 2)}`.trim();
}
function builderEffectListHtml(effects, emptyText = 'No stat effect') {
  const list = Array.isArray(effects) ? effects.filter(Boolean) : [];
  if (!list.length) return `<span class="builder-effect builder-effect-empty">${esc(emptyText)}</span>`;
  return list.map((effect) => `<span class="builder-effect">${esc(builderEffectText(effect))}</span>`).join('');
}
function builderScrollStatEffects(scroll) {
  return (scroll.effects || []).filter((effect) => BUILDER_EFFECT_ATTRS.has(effect.attribute));
}
function builderScrollEffectHtml(scroll) {
  const effects = builderScrollStatEffects(scroll);
  return effects.length ? `<div class="builder-effect-list">${builderEffectListHtml(effects)}</div>` : '';
}
function builderFormatStatValue(attr, value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  if (attr === 'ProjectileAmount') return fmtInt(Math.trunc(Number(value)));
  if (BUILDER_PERCENT_STAT_ATTRS.has(attr)) return fmtPct(Number(value) * 100);
  if (attr === 'DurabilityLoss') return `×${fmtNum(Number(value), 2)}`;
  if (attr === 'MaxDurability' || attr === 'RPM' || attr === 'DurabilityPerShot') return fmtNum(Number(value), 2);
  return fmtNum(Number(value), 2);
}
function builderModifierParts(mods) {
  let flat = 0;
  let add = 0;
  let mult = 1;
  for (const mod of mods || []) {
    const value = Number(mod.value) || 0;
    if (mod.modType === 'Flat') flat += value;
    else if (mod.modType === 'PercentAdd') add += value;
    else if (mod.modType === 'PercentMult') mult *= (1 + value);
  }
  return { flat, add, mult };
}
function builderApplyStat(base, mods) {
  const parts = builderModifierParts(mods);
  const baseValue = Number.isFinite(Number(base)) ? Number(base) : 0;
  return builderRound((baseValue + parts.flat) * builderClamp(1 + parts.add, 0.01, 10) * parts.mult, 4);
}
function builderModsByAttr(mods) {
  const grouped = new Map();
  for (const mod of mods) {
    if (!grouped.has(mod.attribute)) grouped.set(mod.attribute, []);
    grouped.get(mod.attribute).push(mod);
  }
  return grouped;
}
function getBuilderLookups(data) {
  if (state.builderLookups && state.builderLookups.data === data) return state.builderLookups;
  const weapons = new Map(data.weapons.map((weapon) => [weapon.key, weapon]));
  const attachments = new Map(data.attachments.map((attachment) => [attachment.id, attachment]));
  const enchantments = new Map(data.enchantments.map((enchantment) => [enchantment.enchantmentId, enchantment]));
  const calibers = new Map(data.calibers.map((caliber) => [caliber.id, caliber]));
  const liveWeapons = data.weapons
    .filter((weapon) => weapon.isGun && weapon.flags.allowed && !weapon.flags.hiddenFromDatabase)
    .sort((a, b) => builderWeaponTypeIndex(a.weaponType) - builderWeaponTypeIndex(b.weaponType) || builderCmpName(a, b));
  const liveOils = data.enchantments
    .filter((enchantment) => enchantment.kind === 'oil' && enchantment.flags.allowed && !enchantment.flags.hiddenFromDatabase)
    .sort(builderCmpName);
  const liveScrolls = data.enchantments
    .filter((enchantment) => enchantment.kind === 'scroll' && enchantment.flags.allowed && !enchantment.flags.hiddenFromDatabase)
    .sort(builderCmpName);
  const groups = data.oilTagGroups.map((group) => ({ ...group, oils: [] }));
  const groupsByKey = new Map(groups.map((group) => [group.key, group]));
  for (const oil of liveOils) {
    let group = groupsByKey.get(oil.oilGroup);
    if (!group) {
      const key = oil.oilGroup || 'OilOther';
      group = { key, label: oil.oilGroupLabel || 'Other', bit: 0, order: 999, oils: [] };
      groupsByKey.set(key, group);
      groups.push(group);
    }
    group.oils.push(oil);
  }
  const oilGroups = groups
    .map((group) => ({ ...group, count: group.oils.length, oils: group.oils.sort(builderCmpName) }))
    .filter((group) => group.count)
    .sort((a, b) => a.order - b.order);
  const oilSearchText = new Map(liveOils.map((oil) => {
    const text = normalizeSearch([
      oil.name,
      oil.internalName,
      oil.oilGroupLabel || '',
      ...oil.effects.map(builderEffectText),
    ].join(' '));
    return [oil.enchantmentId, text];
  }));
  const chiselTargetIds = new Set(data.chisels.map((chisel) => chisel.targetCaliberId));
  const weaponSearchText = new Map(liveWeapons.map((weapon) => {
    const caliber = calibers.get(weapon.caliberId);
    const text = normalizeSearch([
      weapon.name,
      weapon.key,
      builderWeaponTypeLabel(weapon.weaponType),
      caliber ? caliber.label : '',
      weapon.itemQuality || '',
    ].join(' '));
    return [weapon.key, text];
  }));
  const lookups = {
    data,
    weapons,
    attachments,
    enchantments,
    calibers,
    chiselTargetIds,
    liveWeapons,
    liveOils,
    liveScrolls,
    oilGroups,
    oilSearchText,
    weaponSearchText,
  };
  state.builderLookups = lookups;
  return lookups;
}
function builderNewState(lookups) {
  const weapon = lookups.liveWeapons.find((item) => item.key === 'Weapon_Mossman') || lookups.liveWeapons[0];
  return {
    weaponKey: weapon ? weapon.key : '',
    caliberId: weapon ? weapon.caliberId : 0,
    attachments: {},
    insurance: false,
    rank: 5,
    oils: [],
    scrollId: null,
    oilSearch: '',
    oilGroup: 'all',
  };
}
function builderCaliberOptions(data, weapon) {
  const current = data.calibers.find((caliber) => caliber.id === weapon.caliberId);
  if (!current) return [];
  const targetIds = new Set(data.chisels.map((chisel) => chisel.targetCaliberId));
  if (current.canBeCaliberModded) {
    const options = data.calibers.filter((caliber) => targetIds.has(caliber.id));
    if (!options.some((caliber) => caliber.id === current.id)) options.unshift(current);
    return options.sort((a, b) => a.id - b.id);
  }
  return [current];
}
function builderTrimEnchantments(build) {
  while (build.oils.length + (build.scrollId ? 1 : 0) > build.rank) {
    if (build.oils.length) build.oils.pop();
    else if (build.scrollId) build.scrollId = null;
    else break;
  }
}
function builderEnsureState(data) {
  const lookups = getBuilderLookups(data);
  if (!state.builder) state.builder = builderNewState(lookups);
  const build = state.builder;
  let weapon = lookups.weapons.get(build.weaponKey);
  if (!weapon || !lookups.liveWeapons.includes(weapon)) {
    Object.assign(build, builderNewState(lookups));
    weapon = lookups.weapons.get(build.weaponKey);
  }
  if (!weapon) return build;
  const caliberOptions = builderCaliberOptions(data, weapon);
  if (!caliberOptions.some((caliber) => caliber.id === build.caliberId)) build.caliberId = weapon.caliberId;
  const validAttachments = {};
  for (const slot of BUILDER_SLOT_ORDER) {
    const attachmentId = build.attachments && build.attachments[slot];
    if (!attachmentId) continue;
    const attachment = lookups.attachments.get(attachmentId);
    const allowed = weapon.attachmentSlots[slot] || [];
    if (attachment && attachment.slot === slot && allowed.includes(attachmentId)) validAttachments[slot] = attachmentId;
  }
  build.attachments = validAttachments;
  const rank = Number(build.rank);
  build.rank = Number.isFinite(rank) ? Math.max(0, Math.min(5, Math.trunc(rank))) : 5;
  if (!Array.isArray(build.oils)) build.oils = [];
  const seenOils = new Set();
  build.oils = build.oils.filter((enchantmentId) => {
    if (seenOils.has(enchantmentId)) return false;
    seenOils.add(enchantmentId);
    const enchantment = lookups.enchantments.get(enchantmentId);
    return enchantment && enchantment.kind === 'oil' && enchantment.flags.allowed && !enchantment.flags.hiddenFromDatabase;
  });
  if (build.scrollId != null) {
    const scroll = lookups.enchantments.get(build.scrollId);
    if (!scroll || scroll.kind !== 'scroll' || !scroll.flags.allowed || scroll.flags.hiddenFromDatabase) build.scrollId = null;
  }
  builderTrimEnchantments(build);
  build.insurance = !!build.insurance && !!weapon.insuranceAllowed;
  build.oilGroup = typeof build.oilGroup === 'string' ? build.oilGroup : 'all';
  if (build.oilGroup !== 'all' && !lookups.oilGroups.some((group) => group.key === build.oilGroup)) build.oilGroup = 'all';
  build.oilSearch = String(build.oilSearch || '');
  return build;
}
function builderBaseStats(weapon, caliber) {
  const damagePellets = Math.max(1, Number(caliber.projectiles) || 1);
  const baseProjectileAmount = weapon.key === 'Weapon_Augusta' ? 3 : damagePellets;
  const roundsPerShot = Math.max(1, Math.trunc(Number(weapon.roundsPerShot) || 1));
  const baseDamage = weapon.overrideDamage
    ? Number(weapon.overrideDamage)
    : Number(caliber.baseDamage) * Number(weapon.classDamageMultiplier || 1) * Number(weapon.damageMultiplier || 1);
  const spreadMap = weapon.spreadPerCaliber || {};
  const spreadOverride = Number(spreadMap[String(caliber.id)]);
  let baseSpread = Number.isFinite(spreadOverride) && spreadOverride !== 0 ? spreadOverride : 0;
  if (!baseSpread) {
    const attribute = (weapon.baseAttributes || []).find((item) => item.attribute === 'Spread');
    baseSpread = attribute ? Number(attribute.value) : 0;
  }
  const kickMap = weapon.kickPowerPerCaliber || {};
  const kickPower = Number(kickMap[String(caliber.id)] ?? 0);
  const base = {
    Damage: baseDamage,
    ProjectileAmount: baseProjectileAmount,
    Spread: baseSpread,
    RPM: Number(weapon.rpm) || 0,
    KickMultiplier: 1,
    ProjectileScale: 1,
    ReloadSpeed: 1,
    ProjectileBounciness: 1,
    ConsumeAmmoChance: 1,
    ConsumeExtraAmmoChance: 0,
    AimMovingBonus: 1,
    ItemStat_JumpPower: 1,
    ItemStat_MoveSpeed: 1,
    ItemStat_LootChanceMultiplier: 1,
    ProjectileTimeScale: 1,
    ProjectileGravityFactor: 1,
    ProjectileTrailLength: 1,
    MaxDurability: Number(weapon.maxDurability) || 0,
    DurabilityLoss: 1,
  };
  for (const attribute of weapon.baseAttributes || []) {
    if (!(attribute.attribute in base)) base[attribute.attribute] = Number(attribute.value) || 0;
  }
  return {
    base,
    baseDamage,
    baseProjectileAmount,
    damagePellets,
    roundsPerShot,
    baseSpread,
    kickPower,
    caliber,
  };
}
function builderCompute(build, lookups) {
  const weapon = lookups.weapons.get(build.weaponKey);
  const caliber = lookups.calibers.get(build.caliberId) || lookups.calibers.get(weapon.caliberId);
  const baseParts = builderBaseStats(weapon, caliber);
  const attachments = [];
  for (const slot of BUILDER_SLOT_ORDER) {
    const attachmentId = build.attachments[slot];
    if (!attachmentId) continue;
    const attachment = lookups.attachments.get(attachmentId);
    if (attachment) attachments.push(attachment);
  }
  const selectedOils = build.oils.map((id) => lookups.enchantments.get(id)).filter(Boolean);
  const scroll = build.scrollId != null ? lookups.enchantments.get(build.scrollId) : null;
  const enchantments = scroll ? [scroll, ...selectedOils] : [...selectedOils];
  const mods = [];
  for (const attachment of attachments) mods.push(...(attachment.effects || []));
  for (const enchantment of enchantments) mods.push(...(enchantment.effects || []));
  const modsByAttr = builderModsByAttr(mods);
  const base = baseParts.base;
  const final = {};
  for (const attr of new Set([...Object.keys(base), ...modsByAttr.keys()])) {
    final[attr] = builderApplyStat(base[attr] ?? 0, modsByAttr.get(attr) || []);
  }
  const damageMods = builderModifierParts(modsByAttr.get('Damage') || []);
  const perPellet = builderRound(
    (base.Damage + damageMods.flat / baseParts.damagePellets)
      * builderClamp(1 + damageMods.add, 0.01, 10)
      * damageMods.mult,
    4,
  );
  const rawProjectileAmount = Number(final.ProjectileAmount ?? baseParts.baseProjectileAmount);
  const finalProjectiles = Math.max(0, Math.trunc(Number.isFinite(rawProjectileAmount) ? rawProjectileAmount : baseParts.baseProjectileAmount));
  const baseProjectiles = baseParts.baseProjectileAmount;
  const roundsPerShot = baseParts.roundsPerShot;
  const totalProjectiles = finalProjectiles * roundsPerShot;
  const baseTotalProjectiles = baseProjectiles * roundsPerShot;
  const totalDamage = builderRound(perPellet * finalProjectiles * roundsPerShot, 4);
  const baseTotalDamage = builderRound(base.Damage * baseProjectiles * roundsPerShot, 4);
  const recoilBase = baseParts.kickPower * (base.KickMultiplier ?? 1);
  const recoilFinal = baseParts.kickPower * (final.KickMultiplier ?? 1);
  const spreadRaw = final.Spread ?? base.Spread;
  const maxDurabilityBase = base.MaxDurability ?? weapon.maxDurability;
  const maxDurabilityFinal = final.MaxDurability ?? maxDurabilityBase;
  let enchantmentCost = 0;
  for (const enchantment of enchantments) {
    if (!enchantment.costsDurability) continue;
    const costMods = (enchantment.effects || []).filter((effect) => effect.attribute === 'EnchantmentDurabilityCost');
    enchantmentCost += costMods.length ? costMods.reduce((sum, effect) => sum + (Number(effect.value) || 0), 0) : 1;
  }
  const baseDurabilityLoss = base.DurabilityLoss ?? 1;
  const finalDurabilityLoss = final.DurabilityLoss ?? baseDurabilityLoss;
  const baseDurabilityPerShot = baseDurabilityLoss;
  const durabilityPerShot = (1 + enchantmentCost) * finalDurabilityLoss;
  const effectiveShots = durabilityPerShot > 0 ? maxDurabilityFinal / durabilityPerShot : Infinity;
  const baseEffectiveShots = baseDurabilityPerShot > 0 ? maxDurabilityBase / baseDurabilityPerShot : Infinity;
  return {
    weapon,
    caliber,
    baseParts,
    base,
    final,
    attachments,
    enchantments,
    selectedOils,
    scroll,
    mods,
    damage: {
      perPellet,
      basePerPellet: base.Damage,
      finalProjectiles,
      baseProjectiles,
      roundsPerShot,
      totalProjectiles,
      baseTotalProjectiles,
      damagePellets: baseParts.damagePellets,
      total: totalDamage,
      baseTotal: baseTotalDamage,
    },
    recoil: { base: recoilBase, final: recoilFinal },
    spread: { base: base.Spread, final: builderClamp(spreadRaw, 0, 100), rawFinal: spreadRaw },
    rpm: { base: base.RPM, final: final.RPM ?? base.RPM },
    maxDurability: { base: maxDurabilityBase, final: maxDurabilityFinal },
    durability: {
      basePerShot: baseDurabilityPerShot,
      perShot: durabilityPerShot,
      enchantmentCost,
      effectiveShots,
      baseEffectiveShots,
    },
    flags: {
      fullAuto: (final.FullAuto ?? 0) > 0,
      silenced: (final.Silenced ?? 0) > 0,
      disableADS: (final.DisableADS ?? 0) > 0,
      disableLootMoney: (final.DisableLootMoney ?? 0) > 0,
      disableLootOrgans: (final.DisableLootOrgans ?? 0) > 0,
      disableMuzzleFlash: (final.DisableMuzzleFlash ?? 0) > 0,
    },
  };
}

function builderFilteredOilGroups(lookups, build) {
  const terms = normalizeSearch(build.oilSearch || '').trim().split(/\s+/).filter(Boolean);
  const groupKey = build.oilGroup || 'all';
  return lookups.oilGroups
    .filter((group) => groupKey === 'all' || group.key === groupKey)
    .map((group) => {
      const oils = group.oils.filter((oil) => {
        if (!terms.length) return true;
        const text = lookups.oilSearchText.get(oil.enchantmentId) || '';
        return terms.every((term) => text.includes(term));
      });
      return { ...group, oils, total: group.count, matched: oils.length };
    })
    .filter((group) => group.matched);
}
function builderWeaponFilterGroups(lookups, query) {
  const terms = normalizeSearch(query || '').trim().split(/\s+/).filter(Boolean);
  const groups = [];
  for (const weapon of lookups.liveWeapons) {
    if (terms.length) {
      const text = lookups.weaponSearchText.get(weapon.key) || '';
      if (!terms.every((term) => text.includes(term))) continue;
    }
    const type = builderWeaponTypeLabel(weapon.weaponType);
    let group = groups[groups.length - 1];
    if (!group || group.type !== type) {
      group = { type, weapons: [] };
      groups.push(group);
    }
    group.weapons.push(weapon);
  }
  return groups;
}
function closeBuilderWeaponPicker(wrapper, returnFocus = false) {
  if (!wrapper) return;
  wrapper.classList.remove('is-open');
  const trigger = wrapper.querySelector('.builder-weapon-trigger');
  const panel = wrapper.querySelector('.builder-weapon-panel');
  if (trigger) trigger.setAttribute('aria-expanded', 'false');
  if (panel) panel.hidden = true;
  if (returnFocus && trigger) trigger.focus({ preventScroll: true });
}
function setupBuilderWeaponGlobalEvents() {
  document.addEventListener('click', (event) => {
    const picker = document.querySelector('.builder-weapon-picker.is-open');
    if (picker && !picker.contains(event.target)) closeBuilderWeaponPicker(picker);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const picker = document.querySelector('.builder-weapon-picker.is-open');
    if (picker) closeBuilderWeaponPicker(picker, true);
  });
}
function builderWeaponPanelHtml(lookups, build, computed) {
  const weapon = computed.weapon;
  const caliber = computed.caliber;
  const normalSlots = BUILDER_SLOT_ORDER.filter((slot) => (weapon.attachmentSlots[slot] || []).length);
  return `<section class="card pad builder-panel">
    <div class="builder-panel-head">
      <h2 class="panel-title">Weapon</h2>
      <span class="builder-panel-note">${fmtInt(lookups.liveWeapons.length)} live guns</span>
    </div>
    <div class="control builder-weapon-control">
      <label for="builder-weapon-trigger" id="builder-weapon-label">Weapon</label>
      <div class="builder-weapon-picker" data-builder-weapon-picker data-current-key="${attr(weapon.key)}">
        <button type="button" id="builder-weapon-trigger" class="builder-weapon-trigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="builder-weapon-results" aria-labelledby="builder-weapon-label builder-weapon-value">
          <span id="builder-weapon-value" class="builder-weapon-value">${esc(weapon.name)}</span>
          <span class="builder-weapon-caret" aria-hidden="true">▾</span>
        </button>
        <div id="builder-weapon-panel" class="builder-weapon-panel" hidden>
          <div class="search-box builder-weapon-search-box">
            <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m15.7 15.7 4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
            <label class="sr-only" for="builder-weapon-search">Search weapons</label>
            <input id="builder-weapon-search" type="search" placeholder="Search guns by name, type, or caliber…" autocomplete="off" spellcheck="false" aria-controls="builder-weapon-results">
          </div>
          <div id="builder-weapon-results" class="builder-weapon-results" role="listbox" aria-label="Weapons" tabindex="-1"></div>
          <div class="builder-weapon-panel-footer">
            <span id="builder-weapon-count"></span>
            <span>↑↓ navigate · Enter select · Esc close</span>
          </div>
        </div>
      </div>
    </div>
    <div class="builder-badge-row">
      ${badge(builderWeaponTypeLabel(weapon.weaponType), 'purple')}
      ${badge(caliber.label, 'blue')}
      ${computed.damage.roundsPerShot > 1 ? badge(`${fmtInt(computed.damage.roundsPerShot)} rounds / shot`, 'warn') : ''}
      ${weapon.itemQuality ? `<span class="badge quality-badge ${qualityClass(weapon.itemQuality)}">${esc(weapon.itemQuality)}</span>` : ''}
    </div>
    <div class="builder-slot-line">
      <span class="builder-slot-label">Slots</span>
      ${normalSlots.map((slot) => `<span class="badge">${esc(builderSlotLabel(slot))}</span>`).join('')}
      ${weapon.insuranceAllowed ? '<span class="badge">Insurance</span>' : ''}
    </div>
  </section>`;
}
function builderAttachmentPanelHtml(lookups, build, weapon) {
  const normalSlots = BUILDER_SLOT_ORDER.filter((slot) => (weapon.attachmentSlots[slot] || []).length);
  const slotHtml = normalSlots.map((slot) => {
    const ids = [...new Set(weapon.attachmentSlots[slot] || [])];
    const attachments = ids
      .map((id) => lookups.attachments.get(id))
      .filter((attachment) => attachment && attachment.slot === slot)
      .sort((a, b) => builderAttachmentLabel(a).localeCompare(builderAttachmentLabel(b)));
    const selectedId = build.attachments[slot];
    const selected = selectedId ? lookups.attachments.get(selectedId) : null;
    const options = [`<option value="">None</option>`]
      .concat(attachments.map((attachment) => `<option value="${attachment.id}" ${selectedId === attachment.id ? 'selected' : ''}>${esc(builderAttachmentLabel(attachment))}</option>`))
      .join('');
    return `<div class="control">
      <label for="builder-attachment-${attr(slot)}">${esc(builderSlotLabel(slot))}</label>
      <select id="builder-attachment-${attr(slot)}" data-builder-attachment="${attr(slot)}">${options}</select>
      ${selected ? `<div class="builder-attachment-effects"><div class="builder-effect-list">${builderEffectListHtml(selected.effects)}</div></div>` : ''}
    </div>`;
  }).join('');
  return `<section class="card pad builder-panel">
    <div class="builder-panel-head">
      <h2 class="panel-title">Attachments</h2>
      <span class="builder-panel-note">${normalSlots.length} normal slots · Insurance ${weapon.insuranceAllowed ? 'available' : 'unavailable'}</span>
    </div>
    <div class="builder-attachment-grid">${slotHtml}</div>
    ${weapon.insuranceAllowed ? `<label class="check-label builder-checkbox" for="builder-insurance">
      <input type="checkbox" id="builder-insurance" ${build.insurance ? 'checked' : ''}>
      <span>Insurance</span>
      <span class="builder-checkbox-note">One-use; no stat effect. Separate from the normal attachment slots.</span>
    </label>` : ''}
  </section>`;
}
function builderCaliberRankPanelHtml(data, lookups, build, weapon, computed) {
  const caliberOptions = builderCaliberOptions(data, weapon);
  const originalCaliber = lookups.calibers.get(weapon.caliberId);
  const caliberSelectDisabled = caliberOptions.length <= 1;
  const caliberHint = caliberSelectDisabled
    ? `${originalCaliber ? originalCaliber.label : 'This caliber'} guns cannot be caliber-modified.`
    : 'A caliber change uses a Chamber Chisel (consumed; not returned by the workbench).';
  const caliberOptionsHtml = caliberOptions.map((caliber) => `<option value="${caliber.id}" ${caliber.id === build.caliberId ? 'selected' : ''}>${esc(caliber.label)}${caliber.id === weapon.caliberId ? ' (current)' : ''}</option>`).join('');
  const rankOptionsHtml = Array.from({ length: 6 }, (_, rank) => `<option value="${rank}" ${rank === build.rank ? 'selected' : ''}>Rank ${rank} — ${rank} slot${rank === 1 ? '' : 's'}</option>`).join('');
  return `<section class="card pad builder-panel">
    <div class="builder-panel-head">
      <h2 class="panel-title">Caliber &amp; rank</h2>
    </div>
    <div class="builder-field-grid">
      <div class="control">
        <label for="builder-caliber">Caliber</label>
        <select id="builder-caliber" ${caliberSelectDisabled ? 'disabled' : ''}>${caliberOptionsHtml}</select>
        <p class="builder-field-hint">${esc(caliberHint)}</p>
      </div>
      <div class="control">
        <label for="builder-rank">Weapon rank</label>
        <select id="builder-rank">${rankOptionsHtml}</select>
        <p class="builder-field-hint">Each rank adds one enchantment slot (max 5). Slots unlock at 50 / 125 / 312.5 / 781.25 / 1,953.125 XP.</p>
      </div>
    </div>
  </section>`;
}
function builderScrollSelectedHtml(scroll) {
  if (!scroll) return '';
  const description = scroll.description ? `<p class="builder-scroll-desc">${esc(scroll.description)}</p>` : '';
  const effects = builderScrollEffectHtml(scroll);
  return `<div class="builder-selected-item builder-selected-scroll">
    <div class="builder-selected-head">
      <span class="builder-selected-kind">Scroll</span>
      <button type="button" class="builder-selected-remove" data-builder-remove-scroll aria-label="Remove ${attr(scroll.name)}">×</button>
    </div>
    <strong>${esc(scroll.name)}</strong>
    ${description}
    ${effects}
  </div>`;
}
function builderSelectedOilsHtml(computed) {
  if (!computed.selectedOils.length) return '';
  const cards = computed.selectedOils.map((oil) => `<div class="builder-selected-item">
    <div class="builder-selected-head">
      <span class="builder-selected-kind">${esc(oil.oilGroupLabel || 'Oil')}${oil.costsDurability ? '' : ' · no durability cost'}</span>
      <button type="button" class="builder-selected-remove" data-builder-remove-oil="${oil.enchantmentId}" aria-label="Remove ${attr(oil.name)}">×</button>
    </div>
    <strong>${esc(oil.name)}</strong>
    <div class="builder-effect-list">${builderEffectListHtml(oil.effects)}</div>
  </div>`).join('');
  return `<section class="builder-selected-section">
    <div class="builder-selected-heading">
      <h3>Selected oils</h3>
      <span class="builder-panel-note">${computed.selectedOils.length} selected</span>
    </div>
    <div class="builder-selected-grid">${cards}</div>
  </section>`;
}
function builderOilsHtml(lookups, build, filteredGroups) {
  const selectedSet = new Set(build.oils);
  const used = build.oils.length + (build.scrollId ? 1 : 0);
  const slotsFull = used >= build.rank;
  if (!filteredGroups.length) return '<p class="builder-empty">No oils match those filters.</p>';
  return filteredGroups.map((group) => {
    const countText = group.matched < group.total ? `${group.matched} / ${group.total}` : `${group.total}`;
    const cards = group.oils.map((oil) => {
      const selected = selectedSet.has(oil.enchantmentId);
      const disabled = !selected && slotsFull;
      return `<button type="button" class="builder-oil${selected ? ' is-selected' : ''}" id="builder-oil-${oil.enchantmentId}" data-builder-oil="${oil.enchantmentId}" aria-pressed="${selected}" ${disabled ? 'disabled title="No free enchantment slots"' : ''}>
        <span class="builder-oil-top">
          <span class="builder-oil-name">${esc(oil.name)}</span>
          <span class="builder-oil-meta">
            ${selected ? '<span class="builder-oil-added" aria-hidden="true">✓</span>' : ''}
            ${oil.costsDurability ? '' : '<span class="builder-oil-flag">no durability</span>'}
          </span>
        </span>
        <span class="builder-effect-list">${builderEffectListHtml(oil.effects)}</span>
      </button>`;
    }).join('');
    return `<section class="builder-oil-group">
      <div class="builder-oil-group-head">
        <h4>${esc(group.label)}</h4>
        <span>${countText}</span>
      </div>
      <div class="builder-oil-grid">${cards}</div>
    </section>`;
  }).join('');
}
function builderEnchantPanelHtml(lookups, build, computed) {
  const selectedCount = build.oils.length + (build.scrollId ? 1 : 0);
  const scroll = computed.scroll;
  const scrollDisabled = build.rank === 0 || (!build.scrollId && build.oils.length >= build.rank);
  const scrollOptions = `<option value="">None</option>${lookups.liveScrolls.map((item) => `<option value="${item.enchantmentId}" ${build.scrollId === item.enchantmentId ? 'selected' : ''}>${esc(item.name)}</option>`).join('')}`;
  const filteredGroups = builderFilteredOilGroups(lookups, build);
  const visibleOils = filteredGroups.reduce((sum, group) => sum + group.matched, 0);
  const filterActive = String(build.oilSearch || '').trim().length > 0 || build.oilGroup !== 'all';
  const summaryText = filterActive
    ? `Showing ${fmtInt(visibleOils)} of ${fmtInt(lookups.liveOils.length)} oils`
    : `${fmtInt(lookups.liveOils.length)} oils in ${fmtInt(lookups.oilGroups.length)} trait groups`;
  const groupOptions = [
    `<option value="all" ${build.oilGroup === 'all' ? 'selected' : ''}>All oil types (${fmtInt(lookups.liveOils.length)})</option>`,
    ...lookups.oilGroups.map((group) => `<option value="${attr(group.key)}" ${build.oilGroup === group.key ? 'selected' : ''}>${esc(group.label)} (${group.count})</option>`),
  ].join('');
  return `<section class="card pad builder-panel builder-enchant-panel">
    <div class="builder-panel-head">
      <h2 class="panel-title">Enchantments</h2>
      <span class="badge">${selectedCount} / ${build.rank} slots</span>
    </div>
    <p class="builder-panel-note">Oils and scrolls share the weapon rank slots (max 5). At most one scroll; oils cannot be duplicated.</p>
    ${build.rank === 0 ? '<p class="builder-inline-note">Rank this weapon to unlock enchantment slots. You can still browse oils below.</p>' : ''}
    <div class="control builder-scroll-control">
      <label for="builder-scroll">Scroll (one max)</label>
      <select id="builder-scroll" ${scrollDisabled ? 'disabled' : ''}>${scrollOptions}</select>
    </div>
    ${builderScrollSelectedHtml(scroll)}
    <div class="builder-oils-head">
      <div>
        <h3>Oils</h3>
        <p class="builder-panel-note">Grouped by the game's own oil-trait tags. Each card lists all effects, including secondary ones.</p>
      </div>
    </div>
    <div class="builder-oil-tools">
      <div class="control grow">
        <label for="builder-oil-search">Search oils</label>
        <input id="builder-oil-search" type="search" value="${attr(build.oilSearch)}" placeholder="Name, trait, or effect…" autocomplete="off">
      </div>
      <div class="control">
        <label for="builder-oil-group">Oil type</label>
        <select id="builder-oil-group">${groupOptions}</select>
      </div>
    </div>
    <div class="builder-oil-summary">
      <span>${esc(summaryText)}</span>
      <span class="builder-oil-legend">flat = raw · % = additive · × = multiplicative</span>
    </div>
    <div id="builder-oil-list" class="builder-oil-list">${builderOilsHtml(lookups, build, filteredGroups)}</div>
    ${builderSelectedOilsHtml(computed)}
  </section>`;
}
function builderDetailRows(computed) {
  const rows = [];
  for (const definition of BUILDER_DETAIL_ATTRS) {
    let baseValue;
    let finalValue;
    if (definition.key === 'ProjectileAmount') {
      baseValue = computed.baseParts.baseProjectileAmount;
      finalValue = computed.damage.finalProjectiles;
    } else {
      baseValue = computed.base[definition.key] ?? 0;
      finalValue = computed.final[definition.key] ?? baseValue;
    }
    const baseText = builderFormatStatValue(definition.key, baseValue);
    const finalText = builderFormatStatValue(definition.key, finalValue);
    if (baseText === finalText) continue;
    rows.push({ label: definition.label, base: baseText, final: finalText });
  }
  const baseDurabilityText = fmtNum(computed.durability.basePerShot, 2);
  const finalDurabilityText = fmtNum(computed.durability.perShot, 2);
  if (baseDurabilityText !== finalDurabilityText) {
    rows.push({ label: 'Durability / shot', base: baseDurabilityText, final: finalDurabilityText });
  }
  return rows;
}
function builderCompareLine(baseValue, finalValue, formatter) {
  const baseText = formatter(baseValue);
  const finalText = formatter(finalValue);
  if (baseText === finalText) return '';
  return `<span class="builder-stat-base">base ${esc(baseText)}</span>`;
}
function builderDamageDisplay(computed) {
  const { damage } = computed;
  const factors = [fmtNum(damage.perPellet, 2)];
  if (damage.finalProjectiles > 1) factors.push(fmtInt(damage.finalProjectiles));
  if (damage.roundsPerShot > 1) factors.push(fmtInt(damage.roundsPerShot));
  const sub = damage.totalProjectiles > 1 ? `${fmtNum(damage.total, 2)} per shot` : 'per shot';
  return { value: factors.join(' × '), sub };
}
function builderStatusHtml(computed) {
  const flags = [];
  flags.push(computed.flags.fullAuto ? badge('Full auto', 'good') : badge('Semi-auto'));
  if (computed.flags.silenced) flags.push(badge('Silenced', 'purple'));
  if (computed.flags.disableADS) flags.push(badge('Disable ADS', 'bad'));
  if (computed.flags.disableLootMoney) flags.push(badge('No money drops', 'bad'));
  if (computed.flags.disableLootOrgans) flags.push(badge('No organ drops', 'bad'));
  if (computed.flags.disableMuzzleFlash) flags.push(badge('No muzzle flash'));
  return `<div class="builder-flags"><span class="builder-flags-label">Status</span>${flags.join('')}</div>`;
}
function builderStatsHtml(computed, build) {
  const weapon = computed.weapon;
  const caliber = computed.caliber;
  const selectedCount = build.oils.length + (build.scrollId ? 1 : 0);
  const { damage, recoil, spread, rpm, maxDurability, durability } = computed;
  const damageDisplay = builderDamageDisplay(computed);
  const damageBase = builderCompareLine(damage.baseTotal, damage.total, (value) => `${fmtNum(value, 2)} per shot`);
  const rpmBase = builderCompareLine(rpm.base, rpm.final, (value) => fmtNum(value, 0));
  const recoilBase = builderCompareLine(recoil.base, recoil.final, (value) => fmtNum(value, 2));
  const spreadBase = builderCompareLine(spread.base, spread.final, (value) => fmtNum(value, 2));
  const healthBase = builderCompareLine(maxDurability.base, maxDurability.final, (value) => fmtNum(value, 0));
  const shotsBase = builderCompareLine(durability.baseEffectiveShots, durability.effectiveShots, (value) => fmtNum(value, 0));
  const detailRows = builderDetailRows(computed);
  const reloadLine = Number(weapon.reloadTime) > 0
    ? `<span><strong>${fmtNum(weapon.reloadTime, 2)} s</strong> base reload</span>`
    : '<span title="Some weapons serialize fReloadTime as 0; their reload is animation-driven."><strong>—</strong> base reload</span>';
  const changeTable = detailRows.length
    ? `<table class="builder-change-table">
        <thead><tr><th>Other stat</th><th class="num">Base</th><th class="num">Build</th></tr></thead>
        <tbody>${detailRows.map((row) => `<tr><td>${esc(row.label)}</td><td class="num">${esc(row.base)}</td><td class="num"><strong>${esc(row.final)}</strong></td></tr>`).join('')}</tbody>
      </table>`
    : '';
  return `<div class="builder-stats-head">
    <div>
      <div class="builder-stats-kicker">Current build</div>
      <h2>${esc(weapon.name)}</h2>
    </div>
    <div class="builder-stats-head-side">
      <span class="badge">${selectedCount} / ${build.rank} slots</span>
      <button type="button" class="btn btn-sm btn-primary" data-builder-action="save">Save build</button>
    </div>
  </div>
  <div class="builder-badge-row">
    ${badge(builderWeaponTypeLabel(weapon.weaponType), 'purple')}
    ${badge(caliber.label, 'blue')}
    ${build.caliberId !== weapon.caliberId ? badge('caliber modded', 'warn') : ''}
    ${weapon.itemQuality ? `<span class="badge quality-badge ${qualityClass(weapon.itemQuality)}">${esc(weapon.itemQuality)}</span>` : ''}
    ${damage.roundsPerShot > 1 ? badge(`${fmtInt(damage.roundsPerShot)} rounds / shot`, 'warn') : ''}
    ${build.insurance ? badge('insured') : ''}
  </div>
  <div class="builder-basic-line">
    <span><strong>${fmtInt(weapon.magazineSize)}</strong> magazine</span>
    ${damage.roundsPerShot > 1 ? `<span><strong>${fmtInt(damage.roundsPerShot)}</strong> rounds / shot</span>` : ''}
    ${reloadLine}
  </div>
  <div class="builder-stat-grid">
    <div class="builder-stat">
      <span class="builder-stat-label" title="Per-projectile damage × projectiles per round × rounds per shot">Damage</span>
      <strong class="builder-stat-value">${esc(damageDisplay.value)}</strong>
      <span class="builder-stat-sub">${esc(damageDisplay.sub)}</span>
      ${damageBase}
    </div>
    <div class="builder-stat">
      <span class="builder-stat-label">RPM</span>
      <strong class="builder-stat-value">${esc(fmtNum(rpm.final, 0))}</strong>
      <span class="builder-stat-sub">shots / minute</span>
      ${rpmBase}
    </div>
    <div class="builder-stat">
      <span class="builder-stat-label">Recoil</span>
      <strong class="builder-stat-value">${esc(fmtNum(recoil.final, 2))}</strong>
      <span class="builder-stat-sub">KickPower × KickMultiplier</span>
      ${recoilBase}
    </div>
    <div class="builder-stat">
      <span class="builder-stat-label">Spread</span>
      <strong class="builder-stat-value">${esc(fmtNum(spread.final, 2))}</strong>
      <span class="builder-stat-sub">runtime clamp 0–100</span>
      ${spreadBase}
    </div>
    <div class="builder-stat">
      <span class="builder-stat-label">Max durability</span>
      <strong class="builder-stat-value">${esc(fmtNum(maxDurability.final, 0))}</strong>
      <span class="builder-stat-sub">durability pool</span>
      ${healthBase}
    </div>
    <div class="builder-stat">
      <span class="builder-stat-label">Effective shots</span>
      <strong class="builder-stat-value">${esc(fmtNum(durability.effectiveShots, 0))}</strong>
      <span class="builder-stat-sub">${esc(fmtNum(durability.perShot, 2))} durability / shot</span>
      ${shotsBase}
    </div>
  </div>
  ${changeTable}
  ${builderStatusHtml(computed)}
  <p class="builder-note">Uses the 1.1.1 ItemStats order: flat → additive % → multiplicative %, with percent-add sums clamped to 1%–1000%.</p>
  <p class="builder-note">Excludes player-level bonuses, Luck and weapon quality. Flat damage is split by the caliber's base projectile count; extra projectiles add full projectiles.</p>
  <p class="builder-note">Scroll behavior beyond its numeric stat modifiers is not simulated in this table.</p>
  `;
}
function renderBuilderPage() {
  const data = state.builderData;
  const lookups = getBuilderLookups(data);
  const build = builderEnsureState(data);
  const computed = builderCompute(build, lookups);
  document.title = 'Gun Builder · SULFUR Drop Lab';
  app.innerHTML = `<div class="page builder-page">
    <div class="page-header builder-page-header">
      <div>
        <h1 class="page-title">Gun Builder</h1>
        <p class="builder-intro muted">Assemble a SULFUR 1.1.1 gun from its attachments, chamber chisel, oils and scrolls. Stats use the game's ItemStats rules; player-level bonuses are not included.</p>
      </div>
      <div class="builder-header-actions">
        <button type="button" class="btn btn-sm btn-primary" data-builder-action="save">Save build</button>
        <button type="button" class="btn btn-sm" data-builder-action="reset">Reset mods</button>
      </div>
    </div>
    <div class="builder-layout">
      <div class="builder-controls">
        ${builderWeaponPanelHtml(lookups, build, computed)}
        ${builderAttachmentPanelHtml(lookups, build, computed.weapon)}
        ${builderCaliberRankPanelHtml(data, lookups, build, computed.weapon, computed)}
        ${builderEnchantPanelHtml(lookups, build, computed)}
      </div>
      <aside class="builder-stats" id="builder-stats">
        ${builderStatsHtml(computed, build)}
      </aside>
    </div>
  </div>`;
  bindBuilderEvents(data, lookups);
}
function builderRefresh(options = {}) {
  const previousOilList = document.getElementById('builder-oil-list');
  const previousStats = document.getElementById('builder-stats');
  const oilScrollTop = previousOilList && !options.resetOilScroll ? previousOilList.scrollTop : 0;
  const statsScrollTop = previousStats ? previousStats.scrollTop : 0;
  const pageScroll = window.scrollY;
  renderBuilderPage();
  window.scrollTo(0, pageScroll);
  const oilList = document.getElementById('builder-oil-list');
  if (oilList) oilList.scrollTop = oilScrollTop;
  const stats = document.getElementById('builder-stats');
  if (stats) stats.scrollTop = statsScrollTop;
  if (options.focusId) {
    const focusElement = document.getElementById(options.focusId);
    if (focusElement) {
      focusElement.focus({ preventScroll: true });
      if (typeof options.selectionStart === 'number' && typeof focusElement.setSelectionRange === 'function') {
        const end = typeof options.selectionEnd === 'number' ? options.selectionEnd : options.selectionStart;
        focusElement.setSelectionRange(options.selectionStart, end);
      }
    }
  }
}
function bindBuilderWeaponPicker(lookups, build, afterChange) {
  const picker = document.querySelector('[data-builder-weapon-picker]');
  if (!picker) return;
  const trigger = picker.querySelector('.builder-weapon-trigger');
  const panel = picker.querySelector('.builder-weapon-panel');
  const search = picker.querySelector('#builder-weapon-search');
  const results = picker.querySelector('#builder-weapon-results');
  const count = picker.querySelector('#builder-weapon-count');
  if (!trigger || !panel || !search || !results) return;
  const currentKey = build.weaponKey;
  let flatWeapons = [];
  let activeIndex = -1;

  function selectWeapon(key) {
    const weapon = lookups.weapons.get(key);
    if (!weapon) return;
    build.weaponKey = weapon.key;
    build.caliberId = weapon.caliberId;
    build.attachments = {};
    build.insurance = false;
    afterChange({ focusId: 'builder-weapon-trigger' });
  }
  function updateActive() {
    const buttons = [...results.querySelectorAll('[data-builder-weapon-index]')];
    buttons.forEach((button, index) => {
      const active = index === activeIndex;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (activeIndex >= 0 && buttons[activeIndex]) {
      search.setAttribute('aria-activedescendant', buttons[activeIndex].id);
      buttons[activeIndex].scrollIntoView({ block: 'nearest' });
    } else {
      search.removeAttribute('aria-activedescendant');
    }
  }
  function renderResults(query) {
    const groups = builderWeaponFilterGroups(lookups, query);
    flatWeapons = groups.flatMap((group) => group.weapons);
    let index = 0;
    const html = groups.map((group) => {
      const groupHtml = group.weapons.map((weapon) => {
        const optionIndex = index++;
        const caliber = lookups.calibers.get(weapon.caliberId);
        const meta = [caliber ? caliber.label : '', weapon.itemQuality || ''].filter(Boolean).join(' · ');
        const current = weapon.key === currentKey;
        return `<button type="button" class="builder-weapon-result" role="option" tabindex="-1" id="builder-weapon-option-${optionIndex}" data-builder-weapon-key="${attr(weapon.key)}" data-builder-weapon-index="${optionIndex}" aria-selected="false">
          <span class="builder-weapon-result-main">
            <span class="builder-weapon-result-name">${esc(weapon.name)}</span>
            <span class="builder-weapon-result-meta">${esc(meta)}</span>
          </span>
          ${current ? '<span class="builder-weapon-result-current" aria-hidden="true">✓</span><span class="sr-only"> currently selected</span>' : ''}
        </button>`;
      }).join('');
      return `<div class="builder-weapon-result-group" role="group" aria-label="${attr(group.type)}">
        <div class="builder-weapon-result-group-head">${esc(group.type)}</div>
        ${groupHtml}
      </div>`;
    }).join('');
    results.innerHTML = html || `<p class="builder-weapon-empty">No guns match “${esc(String(query || '').trim())}”.</p>`;
    if (count) count.textContent = `${flatWeapons.length} of ${lookups.liveWeapons.length} guns`;
    activeIndex = String(query || '').trim() && flatWeapons.length ? 0 : -1;
    updateActive();
  }
  function openPicker() {
    if (picker.classList.contains('is-open')) return;
    picker.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    search.value = '';
    renderResults('');
    search.focus({ preventScroll: true });
  }
  function closePicker(returnFocus = false) {
    closeBuilderWeaponPicker(picker, returnFocus);
  }
  trigger.addEventListener('click', () => {
    if (picker.classList.contains('is-open')) closePicker(true);
    else openPicker();
  });
  search.addEventListener('input', () => {
    if (!picker.classList.contains('is-open')) openPicker();
    renderResults(search.value);
  });
  search.addEventListener('keydown', (event) => {
    if (!picker.classList.contains('is-open')) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!flatWeapons.length) return;
      event.preventDefault();
      activeIndex = event.key === 'ArrowDown'
        ? (activeIndex < 0 ? 0 : Math.min(flatWeapons.length - 1, activeIndex + 1))
        : (activeIndex < 0 ? flatWeapons.length - 1 : Math.max(0, activeIndex - 1));
      updateActive();
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex >= 0 && flatWeapons[activeIndex]) selectWeapon(flatWeapons[activeIndex].key);
      else if (flatWeapons.length === 1 && search.value.trim()) selectWeapon(flatWeapons[0].key);
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      closePicker(true);
    }
  });
  results.addEventListener('click', (event) => {
    const button = event.target.closest('[data-builder-weapon-key]');
    if (!button) return;
    selectWeapon(button.getAttribute('data-builder-weapon-key'));
  });
  picker.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) closePicker(false);
  });
}
function bindBuilderEvents(data, lookups) {
  const root = document.querySelector('.builder-page');
  if (!root) return;
  const build = state.builder;
  const afterChange = (options = {}) => {
    builderEnsureState(data);
    builderRefresh(options);
  };
  bindBuilderWeaponPicker(lookups, build, afterChange);
  const caliberSelect = document.getElementById('builder-caliber');
  if (caliberSelect) {
    caliberSelect.addEventListener('change', () => {
      build.caliberId = Number(caliberSelect.value);
      afterChange({ focusId: 'builder-caliber' });
    });
  }
  const rankSelect = document.getElementById('builder-rank');
  if (rankSelect) {
    rankSelect.addEventListener('change', () => {
      build.rank = Number(rankSelect.value);
      afterChange({ focusId: 'builder-rank' });
    });
  }
  for (const select of root.querySelectorAll('select[data-builder-attachment]')) {
    select.addEventListener('change', () => {
      const slot = select.getAttribute('data-builder-attachment');
      if (select.value) build.attachments[slot] = Number(select.value);
      else delete build.attachments[slot];
      afterChange({ focusId: select.id });
    });
  }
  const insurance = document.getElementById('builder-insurance');
  if (insurance) {
    insurance.addEventListener('change', () => {
      build.insurance = insurance.checked;
      afterChange({ focusId: 'builder-insurance' });
    });
  }
  const scrollSelect = document.getElementById('builder-scroll');
  if (scrollSelect) {
    scrollSelect.addEventListener('change', () => {
      if (!scrollSelect.value) {
        build.scrollId = null;
      } else {
        const id = Number(scrollSelect.value);
        if (build.oils.length + 1 <= build.rank) build.scrollId = id;
      }
      afterChange({ focusId: 'builder-scroll' });
    });
  }
  const oilSearch = document.getElementById('builder-oil-search');
  if (oilSearch) {
    oilSearch.addEventListener('input', () => {
      build.oilSearch = oilSearch.value;
      afterChange({
        focusId: 'builder-oil-search',
        selectionStart: oilSearch.selectionStart,
        selectionEnd: oilSearch.selectionEnd,
        resetOilScroll: true,
      });
    });
  }
  const oilGroup = document.getElementById('builder-oil-group');
  if (oilGroup) {
    oilGroup.addEventListener('change', () => {
      build.oilGroup = oilGroup.value;
      afterChange({ focusId: 'builder-oil-group', resetOilScroll: true });
    });
  }
  root.addEventListener('click', (event) => {
    const removeOil = event.target.closest('[data-builder-remove-oil]');
    if (removeOil) {
      const id = Number(removeOil.getAttribute('data-builder-remove-oil'));
      build.oils = build.oils.filter((oilId) => oilId !== id);
      afterChange({ focusId: `builder-oil-${id}` });
      return;
    }
    const removeScroll = event.target.closest('[data-builder-remove-scroll]');
    if (removeScroll) {
      build.scrollId = null;
      afterChange({ focusId: 'builder-scroll' });
      return;
    }
    const oilButton = event.target.closest('[data-builder-oil]');
    if (oilButton) {
      const id = Number(oilButton.getAttribute('data-builder-oil'));
      const index = build.oils.indexOf(id);
      if (index >= 0) build.oils.splice(index, 1);
      else if (build.oils.length + (build.scrollId ? 1 : 0) < build.rank) build.oils.push(id);
      afterChange({ focusId: `builder-oil-${id}` });
      return;
    }
    const saveAction = event.target.closest('[data-builder-action="save"]');
    if (saveAction) {
      openSaveBuildModal();
      return;
    }
    const action = event.target.closest('[data-builder-action="reset"]');
    if (action) {
      const weapon = lookups.weapons.get(build.weaponKey);
      build.caliberId = weapon ? weapon.caliberId : build.caliberId;
      build.attachments = {};
      build.insurance = false;
      build.oils = [];
      build.scrollId = null;
      afterChange({ focusId: 'builder-weapon-trigger' });
    }
  });
}
async function renderBuilder(token) {
  const data = await loadGunBuilderData();
  if (stale(token)) return;
  state.builderData = data;
  builderEnsureState(data);
  renderBuilderPage();
}

/* ---------- saved builds ---------- */
const SAVED_BUILDS_KEY = 'sulfur-drop-builds-v1';

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = String(message || '');
  toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => { toast.hidden = true; }, 2600);
}
function savedBuildsAvailable() {
  try {
    const probe = '__sulfur_builds_probe__';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}
function savedBuildId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `build-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
function savedBuildFallbackId(raw) {
  const seed = `${raw.createdAt || ''}|${raw.weaponKey || ''}|${raw.name || ''}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  return `build-fallback-${Math.abs(hash)}`;
}
function normalizeSavedBuild(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const attachments = {};
  if (raw.attachments && typeof raw.attachments === 'object') {
    for (const slot of BUILDER_SLOT_ORDER) {
      const id = Number(raw.attachments[slot]);
      if (Number.isFinite(id) && id) attachments[slot] = id;
    }
  }
  const oils = Array.isArray(raw.oils)
    ? [...new Set(raw.oils.map(Number).filter((id) => Number.isFinite(id) && id))]
    : [];
  const checked = {};
  if (raw.checked && typeof raw.checked === 'object' && !Array.isArray(raw.checked)) {
    for (const [key, value] of Object.entries(raw.checked)) {
      if (value === true) checked[String(key)] = true;
    }
  }
  const createdAt = Number.isFinite(Number(raw.createdAt)) && Number(raw.createdAt) > 0 ? Number(raw.createdAt) : Date.now();
  const validId = typeof raw.id === 'string' && /^[A-Za-z0-9._-]+$/.test(raw.id);
  return {
    id: validId ? raw.id : savedBuildFallbackId(raw),
    name: String(raw.name || 'Unnamed build').trim().slice(0, 80) || 'Unnamed build',
    weaponKey: typeof raw.weaponKey === 'string' ? raw.weaponKey : '',
    caliberId: Number.isFinite(Number(raw.caliberId)) ? Number(raw.caliberId) : 0,
    attachments,
    insurance: !!raw.insurance,
    rank: Number.isFinite(Number(raw.rank)) ? Math.max(0, Math.min(5, Math.trunc(Number(raw.rank)))) : 5,
    oils,
    scrollId: raw.scrollId != null && Number.isFinite(Number(raw.scrollId)) ? Number(raw.scrollId) : null,
    checked,
    createdAt,
    updatedAt: Number.isFinite(Number(raw.updatedAt)) && Number(raw.updatedAt) > 0 ? Number(raw.updatedAt) : createdAt,
  };
}
function loadSavedBuilds() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_BUILDS_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw
      .map(normalizeSavedBuild)
      .filter(Boolean)
      .sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}
function persistSavedBuilds(builds) {
  try {
    localStorage.setItem(SAVED_BUILDS_KEY, JSON.stringify(builds));
    return true;
  } catch {
    return false;
  }
}
function builderUniqueBuildName(base, builds) {
  const cleanBase = String(base || 'Build').trim() || 'Build';
  const names = new Set((builds || []).map((build) => String(build.name || '').trim().toLowerCase()));
  if (!names.has(cleanBase.toLowerCase())) return cleanBase;
  for (let i = 2; i < 1000; i++) {
    const candidate = `${cleanBase} ${i}`;
    if (!names.has(candidate.toLowerCase())) return candidate;
  }
  return `${cleanBase} ${Date.now()}`;
}
function openBuildNameModal({ title, description = '', initialName = '', submitLabel = 'Save', summaryHtml = '', onSave }) {
  openModal(`<form id="build-name-form" class="builder-save-form">
    <h2 class="modal-title">${esc(title)}</h2>
    ${description ? `<p class="modal-sub">${esc(description)}</p>` : ''}
    ${summaryHtml || ''}
    <div class="control">
      <label for="build-name-input">Build name</label>
      <input id="build-name-input" type="text" maxlength="80" value="${attr(initialName)}" autocomplete="off" required>
    </div>
    <p class="builder-form-error" id="build-name-error" role="alert" hidden></p>
    <div class="builder-save-actions">
      <button type="submit" class="btn btn-primary">${esc(submitLabel)}</button>
      <button type="button" class="btn" id="build-name-cancel">Cancel</button>
    </div>
  </form>`, title);
  const form = document.getElementById('build-name-form');
  const input = document.getElementById('build-name-input');
  const error = document.getElementById('build-name-error');
  const cancel = document.getElementById('build-name-cancel');
  if (cancel) cancel.addEventListener('click', () => { if (modal.open) modal.close(); });
  if (form) {
    let submitting = false;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (submitting) return;
      const name = String(input ? input.value : '').trim().slice(0, 80);
      if (!name) {
        if (error) { error.hidden = false; error.textContent = 'Enter a build name.'; }
        if (input) input.focus();
        return;
      }
      if (error) { error.hidden = true; error.textContent = ''; }
      submitting = true;
      const ok = onSave(name);
      if (ok === false) {
        submitting = false;
        if (error) { error.hidden = false; error.textContent = 'Could not save — browser storage is unavailable or full.'; }
        return;
      }
      if (modal.open) modal.close();
    });
  }
  if (input) {
    input.focus();
    input.select();
  }
}
function openSaveBuildModal() {
  if (!savedBuildsAvailable()) {
    showToast('Local storage is unavailable in this browser.');
    return;
  }
  const data = state.builderData;
  if (!data) return;
  const lookups = getBuilderLookups(data);
  const build = builderEnsureState(data);
  const computed = builderCompute(build, lookups);
  const scroll = build.scrollId != null ? lookups.enchantments.get(build.scrollId) : null;
  const summary = [
    computed.weapon.name,
    computed.caliber.label,
    `rank ${build.rank}`,
    `${computed.attachments.length} attachment${computed.attachments.length === 1 ? '' : 's'}`,
    `${build.oils.length} oil${build.oils.length === 1 ? '' : 's'}`,
    scroll ? scroll.name : 'no scroll',
  ];
  if (build.insurance) summary.push('insurance');
  const defaultName = builderUniqueBuildName(`${computed.weapon.name} build`, loadSavedBuilds());
  openBuildNameModal({
    title: 'Save build',
    description: 'Save this Gun Builder loadout in this browser. It will appear on the Saved Builds page with a checklist of every required item.',
    initialName: defaultName,
    submitLabel: 'Save build',
    summaryHtml: `<p class="builder-save-summary">${esc(summary.join(' · '))}</p>`,
    onSave: (name) => {
      const builds = loadSavedBuilds();
      const record = {
        id: savedBuildId(),
        name,
        weaponKey: build.weaponKey,
        caliberId: build.caliberId,
        attachments: { ...build.attachments },
        insurance: !!build.insurance,
        rank: build.rank,
        oils: [...build.oils],
        scrollId: build.scrollId ?? null,
        checked: {},
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      if (!persistSavedBuilds([record, ...builds])) return false;
      showToast('Build saved');
      return true;
    },
  });
}
function savedBuildChecklist(build, lookups) {
  const weapon = lookups.weapons.get(build.weaponKey);
  const gunItems = weapon
    ? [{ key: `gun:${weapon.key}`, label: weapon.name, sub: builderWeaponTypeLabel(weapon.weaponType) }]
    : [{ key: `gun:${build.weaponKey || 'unknown'}`, label: 'Unknown weapon', sub: 'not in current game data' }];
  const groups = [{ key: 'gun', label: 'Gun', items: gunItems }];
  if (weapon && build.caliberId !== weapon.caliberId) {
    const chisel = (lookups.data.chisels || []).find((item) => item.targetCaliberId === build.caliberId);
    const caliber = lookups.calibers.get(build.caliberId);
    groups.push({
      key: 'chisel',
      label: 'Chamber chisel',
      items: [{
        key: `chisel:${build.caliberId}`,
        label: chisel ? chisel.name : `Chamber Chisel (${caliber ? caliber.label : build.caliberId})`,
        sub: caliber ? `Converts to ${caliber.label}` : 'needed for the caliber conversion',
      }],
    });
  }
  const attachments = [];
  const attachmentMap = build.attachments || {};
  for (const slot of BUILDER_SLOT_ORDER) {
    const id = attachmentMap[slot];
    if (!id) continue;
    const attachment = lookups.attachments.get(id);
    attachments.push({
      key: `attachment:${slot}:${id}`,
      label: attachment ? builderAttachmentLabel(attachment) : `Unknown attachment ${id}`,
      sub: builderSlotLabel(slot),
    });
  }
  if (build.insurance) attachments.push({ key: 'insurance', label: 'Insurance', sub: 'one-use item' });
  groups.push({ key: 'attachments', label: 'Attachments', items: attachments });
  const scrollItems = [];
  if (build.scrollId != null) {
    const scroll = lookups.enchantments.get(build.scrollId);
    scrollItems.push({
      key: `scroll:${build.scrollId}`,
      label: scroll ? scroll.name : `Unknown scroll ${build.scrollId}`,
      sub: scroll ? '' : 'not in current game data',
    });
  }
  groups.push({ key: 'scroll', label: 'Scroll', items: scrollItems });
  const oilIds = Array.isArray(build.oils) ? build.oils : [];
  const oilItems = oilIds.map((id) => {
    const oil = lookups.enchantments.get(id);
    return {
      key: `oil:${id}`,
      label: oil ? oil.name : `Unknown oil ${id}`,
      sub: oil ? (oil.oilGroupLabel || 'oil') : 'not in current game data',
    };
  });
  groups.push({ key: 'oils', label: 'Oils', items: oilItems });
  return groups;
}
function savedChecklistHtml(build, lookups) {
  return savedBuildChecklist(build, lookups).map((group) => {
    const rows = group.items.length
      ? group.items.map((item) => {
        const checked = !!(build.checked && build.checked[item.key]);
        return `<label class="saved-check">
          <input type="checkbox" data-saved-check data-build-id="${attr(build.id)}" data-check-key="${attr(item.key)}" ${checked ? 'checked' : ''}>
          <span class="saved-check-copy">
            <span class="saved-check-name">${esc(item.label)}</span>
            ${item.sub ? `<span class="saved-check-sub">${esc(item.sub)}</span>` : ''}
          </span>
        </label>`;
      }).join('')
      : '<p class="saved-check-empty">None</p>';
    return `<section class="saved-check-group">
      <h3>${esc(group.label)}</h3>
      ${rows}
    </section>`;
  }).join('');
}
function savedBuildStatsHtml(build, lookups) {
  if (!lookups.weapons.has(build.weaponKey)) return '';
  const computed = builderCompute({
    weaponKey: build.weaponKey,
    caliberId: build.caliberId,
    attachments: build.attachments || {},
    insurance: !!build.insurance,
    rank: build.rank,
    oils: build.oils || [],
    scrollId: build.scrollId ?? null,
  }, lookups);
  const damage = builderDamageDisplay(computed).value;
  return `<div class="saved-build-stats">
    <span><strong>${esc(damage)}</strong><small>damage</small></span>
    <span><strong>${esc(fmtNum(computed.rpm.final, 0))}</strong><small>RPM</small></span>
    <span><strong>${esc(fmtNum(computed.recoil.final, 2))}</strong><small>recoil</small></span>
    <span><strong>${esc(fmtNum(computed.durability.effectiveShots, 0))}</strong><small>effective shots</small></span>
  </div>`;
}
function updateSavedBuildProgress(build, lookups) {
  const items = savedBuildChecklist(build, lookups).flatMap((group) => group.items);
  const total = items.length;
  const checked = items.filter((item) => build.checked && build.checked[item.key] === true).length;
  const percent = total ? (checked / total) * 100 : 0;
  const completed = total > 0 && checked === total;
  const label = document.querySelector(`[data-build-progress="${build.id}"]`);
  if (label) label.textContent = `${checked} / ${total} collected${completed ? ' · complete' : ''}`;
  const fill = document.querySelector(`[data-build-progress-fill="${build.id}"]`);
  if (fill) fill.style.setProperty('--v', String(percent));
  const card = document.querySelector(`[data-saved-build="${build.id}"]`);
  if (card) card.classList.toggle('is-complete', completed);
}
function renderSavedBuildsPage() {
  const data = state.builderData;
  const lookups = getBuilderLookups(data);
  const builds = loadSavedBuilds();
  const storageOk = savedBuildsAvailable();
  document.title = 'Saved Builds · SULFUR Drop Lab';
  const intro = `${fmtInt(builds.length)} saved build${builds.length === 1 ? '' : 's'} in this browser. Builds are stored in this browser's localStorage, and each checklist is saved separately per build.`;
  const cards = builds.map((build) => {
    const weapon = lookups.weapons.get(build.weaponKey);
    const caliber = lookups.calibers.get(build.caliberId) || (weapon ? lookups.calibers.get(weapon.caliberId) : null);
    const metaParts = [];
    metaParts.push(weapon ? weapon.name : 'Unknown weapon');
    if (weapon) metaParts.push(builderWeaponTypeLabel(weapon.weaponType));
    if (caliber) metaParts.push(caliber.label);
    metaParts.push(`Rank ${build.rank}`);
    const groups = savedBuildChecklist(build, lookups);
    const items = groups.flatMap((group) => group.items);
    const total = items.length;
    const checked = items.filter((item) => build.checked && build.checked[item.key] === true).length;
    const percent = total ? (checked / total) * 100 : 0;
    const completed = total > 0 && checked === total;
    const savedDate = new Date(build.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    return `<article class="card pad saved-build-card${completed ? ' is-complete' : ''}" data-saved-build="${attr(build.id)}">
      <div class="saved-build-head">
        <div>
          <div class="saved-build-kicker">Saved ${esc(savedDate)}</div>
          <h2>${esc(build.name)}</h2>
          <div class="saved-build-meta">${esc(metaParts.join(' · '))}</div>
        </div>
        <div class="saved-build-actions">
          <button type="button" class="btn btn-sm btn-primary" data-saved-action="load" data-build-id="${attr(build.id)}">Load</button>
          <button type="button" class="btn btn-sm" data-saved-action="rename" data-build-id="${attr(build.id)}">Rename</button>
          <button type="button" class="btn btn-sm" data-saved-action="delete" data-build-id="${attr(build.id)}">Delete</button>
        </div>
      </div>
      ${savedBuildStatsHtml(build, lookups)}
      <div class="saved-build-progress">
        <span class="saved-build-progress-label" data-build-progress="${attr(build.id)}">${checked} / ${total} collected${completed ? ' · complete' : ''}</span>
        <span class="saved-build-progress-track"><span class="saved-build-progress-fill" data-build-progress-fill="${attr(build.id)}" style="--v:${percent}"></span></span>
      </div>
      <div class="saved-build-checklist">${savedChecklistHtml(build, lookups)}</div>
    </article>`;
  }).join('');
  app.innerHTML = `<div class="page saved-builds-page">
    <div class="page-header saved-builds-header">
      <div>
        <h1 class="page-title">Saved Builds</h1>
        <p class="builder-intro muted">${esc(intro)}</p>
      </div>
      <div class="saved-builds-header-actions">
        <a class="btn btn-primary" href="#/builder">Open Gun Builder</a>
      </div>
    </div>
    ${storageOk ? '' : '<p class="builder-inline-note">Browser storage is unavailable, so saved builds and checklist changes cannot be persisted in this browser.</p>'}
    ${builds.length ? `<div class="saved-builds-list">${cards}</div>` : `<div class="card pad saved-builds-empty">
      <h2>No saved builds yet</h2>
      <p class="muted">Build a gun in the Gun Builder and use Save build to keep it here. Each saved build gets a checklist for the gun, attachments, scroll, oils and caliber chisel (if used).</p>
      <a class="btn btn-primary" href="#/builder">Open Gun Builder</a>
    </div>`}
  </div>`;
  bindSavedBuildsEvents(data, lookups);
}
function savedBuildsRefresh() {
  const pageScroll = window.scrollY;
  renderSavedBuildsPage();
  window.scrollTo(0, pageScroll);
}
function bindSavedBuildsEvents(data, lookups) {
  const root = document.querySelector('.saved-builds-page');
  if (!root) return;
  root.addEventListener('change', (event) => {
    const checkbox = event.target.closest('input[data-saved-check]');
    if (!checkbox) return;
    const buildId = checkbox.getAttribute('data-build-id');
    const key = checkbox.getAttribute('data-check-key');
    const builds = loadSavedBuilds();
    const build = builds.find((item) => item.id === buildId);
    if (!build) return;
    if (!build.checked || typeof build.checked !== 'object') build.checked = {};
    if (checkbox.checked) build.checked[key] = true;
    else delete build.checked[key];
    build.updatedAt = Date.now();
    if (!persistSavedBuilds(builds)) {
      checkbox.checked = !checkbox.checked;
      showToast('Could not save checklist');
      return;
    }
    updateSavedBuildProgress(build, lookups);
  });
  root.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-saved-action]');
    if (!button) return;
    const buildId = button.getAttribute('data-build-id');
    const action = button.getAttribute('data-saved-action');
    const builds = loadSavedBuilds();
    const build = builds.find((item) => item.id === buildId);
    if (!build) return;
    if (action === 'load') {
      state.builder = {
        weaponKey: build.weaponKey,
        caliberId: build.caliberId,
        attachments: { ...build.attachments },
        insurance: !!build.insurance,
        rank: build.rank,
        oils: [...build.oils],
        scrollId: build.scrollId ?? null,
        oilSearch: '',
        oilGroup: 'all',
      };
      showToast('Loaded into Gun Builder');
      location.hash = '#/builder';
      return;
    }
    if (action === 'rename') {
      openBuildNameModal({
        title: 'Rename build',
        description: 'Change the display name for this saved build.',
        initialName: build.name,
        submitLabel: 'Rename',
        onSave: (name) => {
          const latest = loadSavedBuilds();
          const target = latest.find((item) => item.id === buildId);
          if (!target) return false;
          target.name = name;
          target.updatedAt = Date.now();
          if (!persistSavedBuilds(latest)) return false;
          showToast('Build renamed');
          setTimeout(() => savedBuildsRefresh(), 0);
          return true;
        },
      });
      return;
    }
    if (action === 'delete') {
      if (!window.confirm(`Delete “${build.name}”?`)) return;
      const remaining = loadSavedBuilds().filter((item) => item.id !== buildId);
      if (!persistSavedBuilds(remaining)) {
        showToast('Could not delete build');
        return;
      }
      showToast('Build deleted');
      savedBuildsRefresh();
    }
  });
}
async function renderSavedBuilds(token) {
  const data = await loadGunBuilderData();
  if (stale(token)) return;
  state.builderData = data;
  renderSavedBuildsPage();
}

/* ---------- home ---------- */
function renderHome() {
  document.title = 'SULFUR Drop Lab';
  const c = state.meta.counts;
  const savedBuildsCount = loadSavedBuilds().length;
  const card = (href, title, text, n) => `<a class="home-card" href="${href}"><strong>${title}</strong><span>${text}</span><small>${n}</small></a>`;
  const recent = recentItems();
  app.innerHTML = `<div class="page home-page">
    <section class="home-hero">
      <h1 class="sr-only">SULFUR Drop Lab</h1>
      <button type="button" class="home-search">Search ${fmtInt(c.items)} items <kbd>/</kbd></button>
      ${recent.length ? `<div class="chips"><span>Recently viewed</span>${recent.map((i) => `<a class="chip" href="#/item/${encodeURIComponent(i.slug)}">${esc(i.name)}</a>`).join('')}</div>` : ''}
    </section>
    <h2 class="sr-only">Browse</h2>
    <section class="home-grid">
      ${card('#/items', 'All items', 'Filter by quality, type or source', `${fmtInt(c.items)} items`)}
      ${card('#/builder', 'Gun Builder', 'Assemble attachments, oils and scrolls', `${fmtInt(c.gunBuilderWeapons)} guns`)}
      ${card('#/builds', 'Saved builds', 'Saved loadouts and inventory checklists', `${fmtInt(savedBuildsCount)} saved`)}
      ${card('#/vendors', 'Vendors', 'See what each shop can stock', `${fmtInt(c.regularVendors)} vendors`)}
      ${card('#/cards', 'Endless cards', 'Offer rates and payouts', `${fmtInt(c.drawableCards)} cards`)}
      ${card('#/organs', 'Organ drops', 'Which enemies drop which organs', `${fmtInt(c.organUnits)} units`)}
      ${card('#/tables', 'Loot tables', 'Raw weighted tables', `${fmtInt(c.lootTables)} tables`)}
      ${card('#/mechanics', 'Mechanics', 'How drop rolls work', `${fmtInt(c.mechanicsRules)} rules`)}
    </section>
  </div>`;
  app.querySelector('.home-search').addEventListener('click', (e) => { e.stopPropagation(); searchInput.focus(); });
}

/* ---------- items index ---------- */
function itemsFiltered() {
  const f = state.itemsFilters;
  const q = normalizeSearch(f.query).trim();
  const terms = q.split(/\s+/).filter(Boolean);
  let rows = (state.items || []).filter((it) => {
    if (!f.showHidden && it.hiddenFromItemDatabase) return false;
    if (f.quality && it.quality !== f.quality) return false;
    if (f.type && it.type !== f.type) return false;
    if (terms.length && !terms.every((t) => normalizeSearch(it.name).includes(t) || normalizeSearch(it.internalName).includes(t) || normalizeSearch(it.type).includes(t))) return false;
    if (f.source === 'has' && !(it.counts.channels > 0)) return false;
    if (f.source === 'pools' && !(it.counts.pools > 0)) return false;
    if (f.source === 'vendor' && !(it.counts.vendors > 0)) return false;
    if (f.source === 'card' && !(it.counts.cards > 0)) return false;
    if (f.source === 'organ' && !(it.counts.organUnits > 0)) return false;
    if (f.source === 'none' && !(it.counts.channels === 0 && it.counts.pools === 0)) return false;
    return true;
  });
  const cmpName = (a, b) => sortName(a.name).localeCompare(sortName(b.name)) || a.name.localeCompare(b.name);
  const sorters = {
    name: cmpName,
    quality: (a, b) => b.qualityIndex - a.qualityIndex || cmpName(a, b),
    price: (a, b) => (b.basePrice || 0) - (a.basePrice || 0) || cmpName(a, b),
    channels: (a, b) => b.counts.channels - a.counts.channels || cmpName(a, b),
    pools: (a, b) => b.counts.pools - a.counts.pools || cmpName(a, b),
    best: (a, b) => (b.bestSource ? b.bestSource.chancePct : -1) - (a.bestSource ? a.bestSource.chancePct : -1) || cmpName(a, b),
  };
  rows.sort(sorters[f.sort] || cmpName);
  return rows;
}
function itemsTableHtml() {
  const f = state.itemsFilters;
  const cols = [
    { label: 'Item', tip: 'Item name from ItemDefinition.displayName. Click through for the complete source breakdown. Hidden/NPC-only items are marked when shown.' },
    { label: 'Quality', tip: 'ItemDefinition.itemQuality. Item quality is metadata; it does not automatically change a loot-table weight.' },
    { label: 'Type', tip: 'Loot type derived from the item fields (Weapon, Armor, Gadget, Consumable, Enchantment, etc.).' },
    { label: 'Pools', tip: 'Number of LootTable assets that can produce this item in the Full build.' },
    { label: 'Vendors', tip: 'Number of NPC shop vendors that can stock this item.' },
    { label: 'Cards', tip: 'Number of Endless cards whose payout can select this item.' },
    { label: 'Organs', tip: 'Number of units whose organ-bearing hitboxes can drop this item.' },
    { label: 'Best per event', tip: 'Highest per-event chance among traced acquisition channels. Event definitions differ; open the item for the full list.' },
  ];
  const rows = itemsFiltered();
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / f.pageSize));
  f.page = Math.min(Math.max(1, f.page), pages);
  const startIndex = (f.page - 1) * f.pageSize;
  const pageRows = rows.slice(startIndex, startIndex + f.pageSize);
  const body = pageRows.map((it) => {
    const b = it.bestSource;
    const tags = [];
    if (it.hiddenFromItemDatabase) tags.push('hidden/NPC-only');
    if (!it.allowedInFullGame) tags.push('filtered in full game');
    if (it.isEndlessUpgrade) tags.push('endless upgrade');
    return `<tr>
      <td><div class="inline-item">${itemMonogram(it.name, it.quality)}<div><div>${itemLink(it.slug, it.name)}</div><div class="item-key">${esc(it.internalName)}${tags.length ? ` · ${esc(tags.join(' · '))}` : ''}</div></div></div></td>
      <td><span class="badge quality-badge ${qualityClass(it.quality)}">${esc(it.quality)}</span></td>
      <td>${esc(it.type)}</td>
      <td class="num">${it.counts.pools ? it.counts.pools : '<span class="faint">—</span>'}</td>
      <td class="num">${it.counts.vendors ? it.counts.vendors : '<span class="faint">—</span>'}</td>
      <td class="num">${it.counts.cards ? it.counts.cards : '<span class="faint">—</span>'}</td>
      <td class="num">${it.counts.organUnits ? it.counts.organUnits : '<span class="faint">—</span>'}</td>
      <td class="num">${b ? `<strong>${esc(fmtPct(b.chancePct))}</strong><div class="subtle">${esc(b.perLabel)}</div>` : '<span class="faint">no source</span>'}</td>
    </tr>`;
  }).join('');
  const table = dataTable(cols, body ? [body] : [], { empty: 'No items match those filters.' });
  const pagination = paginationHtml({ page: f.page, pages, pageSize: f.pageSize, total, start: total ? startIndex + 1 : 0, end: Math.min(total, startIndex + f.pageSize), target: 'items', sizes: [25, 50, 100, 250] });
  return { html: table + pagination, total, start: total ? startIndex + 1 : 0, end: Math.min(total, startIndex + f.pageSize), page: f.page, pages };
}
function updateItemsSummary(start, end, total) {
  const el = $id('items-summary');
  if (el) el.textContent = total ? `Showing ${fmtInt(start)}–${fmtInt(end)} of ${fmtInt(total)} items` : 'No items match those filters';
}
async function renderItems(token) {
  const items = await loadItems();
  if (stale(token)) return;
  const f = state.itemsFilters;
  const qualities = [...new Set(items.map((i) => i.quality))];
  const types = [...new Set(items.map((i) => i.type))].sort();
  const hiddenCount = items.filter((i) => i.hiddenFromItemDatabase).length;
  document.title = 'Items · SULFUR Drop Lab';
  app.innerHTML = `<div class="page">
    ${srHeading('Items')}
    <div class="controls">
      <div class="control grow"><label for="item-search">Filter items</label><input id="item-search" type="search" placeholder="Name, internal key or type…" value="${attr(f.query)}"></div>
      <div class="control"><label for="item-quality">Quality</label><select id="item-quality">${option('', 'All qualities', f.quality)}${qualities.map((q) => option(q, q, f.quality)).join('')}</select></div>
      <div class="control"><label for="item-type">Type</label><select id="item-type">${option('', 'All types', f.type)}${types.map((t) => option(t, t, f.type)).join('')}</select></div>
      <div class="control"><label for="item-source">Source filter</label><select id="item-source">${option('any', 'Any source', f.source)}${option('has', 'Has any channel', f.source)}${option('pools', 'Has loot-table pools', f.source)}${option('vendor', 'Sold by vendor', f.source)}${option('card', 'From Endless cards', f.source)}${option('organ', 'Organ drops', f.source)}${option('none', 'No source found', f.source)}</select></div>
      <div class="control"><label for="item-sort">Sort</label><select id="item-sort">${option('name', 'Name A–Z', f.sort)}${option('quality', 'Quality', f.sort)}${option('price', 'Base value', f.sort)}${option('channels', 'Channels', f.sort)}${option('pools', 'Pools', f.sort)}${option('best', 'Best chance', f.sort)}</select></div>
      <label class="check"><input id="item-hidden" type="checkbox" ${cb(f.showHidden)}> Show hidden/NPC-only (${hiddenCount})</label>
    </div>
    <div class="row"><div class="chips">${[['any', 'All'], ['vendor', 'Sold by vendors'], ['card', 'From cards'], ['organ', 'Organ drops'], ['pools', 'In loot tables']].map(([v, l]) => `<button type="button" class="chip" data-source="${v}" aria-pressed="${f.source === v}">${l}</button>`).join('')}<button type="button" class="chip reset">Reset filters</button></div><span class="spacer"></span><span id="items-summary" class="muted small"></span></div>
        <div id="items-table" style="margin-top:14px"></div>
  </div>`;
  const input = $id('item-search');
  const quality = $id('item-quality');
  const type = $id('item-type');
  const source = $id('item-source');
  const sort = $id('item-sort');
  const hidden = $id('item-hidden');
  const tableEl = $id('items-table');
  function refresh() {
    const result = itemsTableHtml();
    tableEl.innerHTML = result.html;
    updateItemsSummary(result.start, result.end, result.total);
  }
  input.addEventListener('input', () => { f.query = input.value; f.page = 1; refresh(); });
  quality.addEventListener('change', () => { f.quality = quality.value; f.page = 1; refresh(); });
  type.addEventListener('change', () => { f.type = type.value; f.page = 1; refresh(); });
  source.addEventListener('change', () => { f.source = source.value; f.page = 1; refresh(); });
  sort.addEventListener('change', () => { f.sort = sort.value; f.page = 1; refresh(); });
  hidden.addEventListener('change', () => { f.showHidden = hidden.checked; f.page = 1; refresh(); });
  tableEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-page-action][data-page-target="items"]');
    if (!btn) return;
    f.page += btn.dataset.pageAction === 'next' ? 1 : -1;
    refresh();
  });
  tableEl.addEventListener('change', (e) => {
    const select = e.target.closest('[data-page-size="items"]');
    if (!select) return;
    f.pageSize = Number(select.value);
    f.page = 1;
    refresh();
  });
  app.querySelectorAll('[data-source]').forEach((chip) => chip.addEventListener('click', () => {
    f.source = source.value = chip.dataset.source; f.page = 1;
    app.querySelectorAll('[data-source]').forEach((x) => x.setAttribute('aria-pressed', x === chip));
    refresh();
  }));
  app.querySelector('.reset').addEventListener('click', () => {
    Object.assign(f, { query: '', quality: '', type: '', source: 'any', sort: 'name', showHidden: false, page: 1 });
    renderItems(token);
  });
  tableEl.addEventListener('click', (e) => {
    if (e.target.closest('a, button, select, th') || String(getSelection())) return;
    const link = e.target.closest('tbody tr')?.querySelector('a[href]');
    if (link) location.hash = link.getAttribute('href');
  });
  refresh();
}

/* ---------- item detail ---------- */
function notFound(title, text) {
  app.innerHTML = `<div class="page"><div class="error-state"><h1>${esc(title)}</h1><p>${esc(text || '')}</p><p><a class="btn btn-primary" href="#/items">Back to items</a></p></div></div>`;
}
async function renderItem(slug, token) {
  if (!slug) { notFound('No item selected', 'The URL does not contain an item slug.'); return; }
  let detail;
  try { detail = await loadJSON(`items/${encodeURIComponent(slug)}.json`); }
  catch (err) { if (!stale(token)) notFound('Item not found', `No item detail file named “${slug}” could be loaded.`); return; }
  if (stale(token)) return;
  const item = detail.item;
  document.title = `${item.name} · SULFUR Drop Lab`;
  const channels = detail.channels || [];
  const pools = detail.pools || [];
  const byCat = (cat) => channels.filter((c) => c.category === cat);
  const vendorCh = byCat('vendor');
  const cardCh = byCat('card');
  const organCh = byCat('organ');
  const killCh = byCat('kill');
  const breakCh = byCat('breakable');
  const bonusCh = byCat('bonus');
  const bossCh = byCat('boss');
  const containerCh = byCat('container');
  const ammoCh = byCat('ammo');
  const tableCh = byCat('loot_table');
  const allSourceIds = [];
  for (const id of (item.itemSourceIds || [])) allSourceIds.push(id);
  for (const c of channels) for (const id of (c.sourceIds || [])) allSourceIds.push(id);
  for (const p of pools) for (const id of (p.sourceIds || [])) allSourceIds.push(id);

  const badges = [];
  badges.push(`<span class="badge quality-badge ${qualityClass(item.quality)}">${esc(item.quality)}</span>`);
  badges.push(tinyBadge(item.type, 'blue'));
  if (item.slot && item.slot !== 'None') badges.push(tinyBadge(item.slot, ''));
  if (item.allowedInFullGame) badges.push(tinyBadge('allowed in Full loot', 'good'));
  else badges.push(tinyBadge('filtered in Full loot', 'bad'));
  if (item.hiddenFromItemDatabase) badges.push(tinyBadge('hidden / NPC-only', 'warn'));
  if (item.isEndlessUpgrade) badges.push(tinyBadge('Endless upgrade', 'accent'));
  if (item.unlocksCheckpoint) badges.push(tinyBadge('church checkpoint unlock', 'warn'));

  const facts = [
    ['Base value', fmtNum(item.basePrice, 0)],
    ['Item ID', item.itemId],
    ['Type / use', `${esc(item.type)} · ${esc(item.useType)}`],
    ['Slot', esc(item.slot)],
    ['Allowed in Full', item.allowedInFullGame ? 'Yes' : 'No — filtered out of full-game random loot'],
    ['Hidden from DB', item.hiddenFromItemDatabase ? 'Yes — excludeFromDatabase' : 'No'],
    ['Endless upgrade', item.isEndlessUpgrade ? 'Yes' : 'No'],
    ['Checkpoint unlock', item.unlocksCheckpoint ? 'Yes' : 'No'],
    ['Loot pools', fmtInt(pools.length)],
    ['Traced channels', fmtInt(channels.length)],
    ['Item asset', `<code>${esc(item.sourceBundle || '')}</code>`],
    ['Item source', sourceChips(item.itemSourceIds, 1)],
  ];
  const factRows = facts.map(([k, v]) => `<div class="fact-row"><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('');
  const best = channels.length ? topSourcesHtml(channels) : '';
  const notes = detail.notes || [];
  const notesWarn = notes.filter((n) => /No random drop|Only demo|filtered|No loot-table/i.test(n));
  const notesHtml = notes.length ? `<ul class="notes">${notes.map((n) => `<li class="${/No random drop|Only demo|filtered|No loot-table/i.test(n) ? 'warn' : ''}">${esc(n)}</li>`).join('')}</ul>` : '';

  // section bodies
  let html = `<div class="page">
    ${breadcrumbs([{ label: 'Items', href: '#/items' }, { label: item.name }])}
    <section class="card item-hero ${qualityClass(item.quality)}">
      ${itemMonogram(item.name, item.quality, 'item-monogram')}
      <div>
        <div class="item-name-row"><h1 class="item-name">${esc(item.name)}</h1></div>
        <div class="item-sub">
          <span>SULFUR ${esc(state.meta.version)}</span>
          <span><code>${esc(item.internalName)}</code></span>
          <span>Item ID ${esc(item.itemId)}</span>
          <span>Base value ${esc(fmtNum(item.basePrice, 0))}</span>
        </div>
        <div class="badge-row">${badges.join('')}</div>
        ${item.description ? `<p class="muted" style="margin-top:14px;max-width:760px">${esc(item.description)}</p>` : ''}
      </div>
    </section>

    ${notesHtml ? `<div class="note-box"><strong>Notes.</strong><ul class="notes">${notes.map((n) => `<li class="${/No random drop|Only demo|filtered|No loot-table/i.test(n) ? 'warn' : ''}">${esc(n)}</li>`).join('')}</ul></div>` : ''}

    <div class="detail-layout">
      <section class="card best-panel">
        <h2 class="panel-title">Best ways to get it <span class="muted small">(${fmtInt(channels.length)} traced channel${channels.length === 1 ? '' : 's'})</span></h2>
        ${best || emptyState('No traced acquisition channel', 'This item has no drop, vendor, card, organ or direct-table channel in the extracted data.')}
        <div class="source-note" style="margin-top:10px">Sorted by per-event chance. Event types are different (kill, restock, draft, hit); the per label is in every row.</div>
      </section>
      <section class="card quick-facts">
        <h2 class="panel-title">Item facts</h2>
        <dl style="margin:0">${factRows}</dl>
      </section>
    </div>`;

  if (vendorCh.length) {
    html += `<section class="section">
      ${sectionHead('Vendors', 'Chance is per shop restock. <strong>Always</strong> items are guaranteed; random stock is calculated with replacement over <code>numberOfRandoms</code> draws. Shop stock is cached until GAME_TICK advances (normal killsToTick=10, forced ticks possible).', vendorCh.length)}
      ${vendorChannels(vendorCh)}
    </section>`;
  }
  if (cardCh.length) {
    html += `<section class="section">
      ${sectionHead('Endless cards — combined per draft', 'Combined = card offer chance × conditional item chance. <strong>2/3/4</strong> means the card appears at least once in a draft of 2, 3 or 4 random cards. Rates use the initial ${fmtInt(state.meta.counts.drawableCards)}-card pool; one-time picks and banishes change later offers.', cardCh.length)}
      <p class="section-note">The <strong>best</strong> row above uses the 2-offer combined chance. The full 2/3/4 values are in the cells. Rows marked <em>resource payout</em> give an amount of a resource (for example, 500 rounds) rather than the item asset itself.</p>
      ${cardChannels(cardCh)}
    </section>`;
  }
  if (organCh.length) {
    html += `<section class="section">
      ${sectionHead('Organ drops', 'On a non-melee hit against a dead enemy, an organ-bearing hitbox rolls 1/12 and then picks uniformly from its own <code>organItems</code>. Each hitbox can drop one organ once; melee never drops organs. The all-hitboxes column is <code>1-(11/12)^n</code> if every organ-bearing hitbox is hit once.', organCh.length)}
      ${organChannels(organCh)}
    </section>`;
  }
  if (killCh.length) {
    html += `<section class="section">
      ${sectionHead('Enemy kills', 'Baseline non-melee kill with no bonus-loot proc: 35% loot roll, then 25% scavenge branch. Each region uses its own scavenge table plus a 6% global-scavenge share. Bonus loot (shown separately) preempts this branch when it triggers.', killCh.length)}
      ${genericChannelTable(killCh)}
    </section>`;
  }
  if (breakCh.length) {
    html += `<section class="section">
      ${sectionHead('Breakables', '50% breakable loot roll; after success, 50% coin/ammo and 50% ammo/scavenge type decision. Each region uses its own scavenge table plus the 6% global share.', breakCh.length)}
      ${genericChannelTable(breakCh)}
    </section>`;
  }
  if (bonusCh.length) {
    html += `<section class="section">
      ${sectionHead('Bonus loot', 'Requires a bonus-loot proc: <code>1d20 + diceRollBonus + floor(luck×0.5) ≥ 21</code>, i.e. <code>min(B,20)×5%</code>. Per-proc chance below is <code>type share × table chance</code>. Base type shares assume no type cooldown.', bonusCh.length)}
      ${genericChannelTable(bonusCh)}
    </section>`;
  }
  if (bossCh.length) {
    html += `<section class="section">
      ${sectionHead('Boss loot', 'Chance per roll on the boss loot table. The boss table may contain one or more drops; each row uses its own table weight total.', bossCh.length)}
      ${genericChannelTable(bossCh)}
    </section>`;
  }
  if (containerCh.length) {
    html += `<section class="section">
      ${sectionHead('Containers / chests', 'Specific-table containers roll one item from <code>Loot_Global_Everything</code>. Other containers receive a room table at runtime via <code>OnTriggerSpawnChest</code>.', containerCh.length)}
      ${genericChannelTable(containerCh)}
    </section>`;
  }
  if (ammoCh.length) {
    html += `<section class="section">
      ${sectionHead('Ammo boxes', 'The generated ammo table contains the six ammo boxes with equal weight. The strict breakable branch gives each box <code>1.2255%</code> per breakable; rubber-band/helper branches are situational.', ammoCh.length)}
      ${genericChannelTable(ammoCh)}
    </section>`;
  }
  if (tableCh.length) {
    html += `<section class="section">
      ${sectionHead('Other direct loot tables', 'Tables not covered by the event-derived channels above. These are still real table rolls; the pool list below has every table containing the item.', tableCh.length)}
      ${genericChannelTable(tableCh)}
    </section>`;
  }

  html += `<section class="section">
    ${sectionHead('Loot pools containing this item', 'All LootTable assets that can produce this item in the Full build. These are pools, not additive sources: a table can be reached by multiple game events. Rows marked demo/test are kept for completeness but were not used for the full-game channels above.', pools.length)}
    ${pools.length ? poolTable(pools) : emptyState('No loot pool contains this item', 'It may be vendor/card/organ-only, recipe/crafting, quest-only, or unused.')}
  </section>

  <details class="disclosure bottom-source">
    <summary>All source references used on this page</summary>
    <div class="details-body">
      <p class="muted small" style="margin-top:0">These are the game asset bundles and managed assemblies behind the item metadata, channels and pools above. Hover a chip for the exact asset/field or class/method.</p>
      ${sourceChips(allSourceIds, 200)}
    </div>
  </details>
</div>`;
  app.innerHTML = html;
  remember(slug);
  enhanceItem();
}
function enhanceItem() {
  const layout = app.querySelector('.detail-layout');
  const facts = app.querySelector('.quick-facts');
  const more = document.createElement('details');
  more.className = 'disclosure';
  more.innerHTML = '<summary>Item facts</summary>';
  more.append(facts);
  app.querySelector('.bottom-source').before(more);
  const targets = [['Best sources', layout], ...[...app.querySelectorAll('.page > .section')].map((el) => [el.querySelector('h2').textContent.split(' — ')[0].replace('Loot pools containing this item', 'Loot pools'), el])];
  const nav = document.createElement('nav');
  nav.className = 'chips jump';
  nav.setAttribute('aria-label', 'On this page');
  for (const [label, el] of targets) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'chip'; btn.textContent = label;
    btn.addEventListener('click', () => {
      el.style.scrollMarginTop = `${document.querySelector('.site-header').offsetHeight + 12}px`;
      el.scrollIntoView();
    });
    nav.append(btn);
  }
  layout.before(nav);
}

/* ---------- Endless cards ---------- */
function cardsFiltered() {
  const f = state.cardsFilters;
  const q = normalizeSearch(f.query).trim();
  let rows = (state.cardsData ? state.cardsData.cards : []).filter((c) => {
    if (!f.showUnavailable && !c.available) return false;
    if (q && !(normalizeSearch(c.Card).includes(q) || normalizeSearch(c.Key).includes(q) || normalizeSearch(c.CardType).includes(q))) return false;
    return true;
  });
  const cmpName = (a, b) => sortName(a.Card || '').localeCompare(sortName(b.Card || '')) || (a.Card || '').localeCompare(b.Card || '');
  const sorters = {
    available: (a, b) => (Number(b.available) - Number(a.available)) || ((b.Weight || 0) - (a.Weight || 0)) || cmpName(a, b),
    name: cmpName,
    chance: (a, b) => (b.ChanceIn2ChoicesPct || -1) - (a.ChanceIn2ChoicesPct || -1) || cmpName(a, b),
    weight: (a, b) => (b.Weight || 0) - (a.Weight || 0) || cmpName(a, b),
  };
  rows.sort(sorters[f.sort] || sorters.available);
  return rows;
}
function renderCardsTable() {
  const cols = [
    { label: 'Card', tip: 'Card display name and internal cardKey. Click the name for payout options and full card details.' },
    { label: 'Available', tip: 'A card is drawable only when its key is in implementedCardKeys. The other database entries never enter the pool.' },
    { label: 'Weight', tip: `Weight from CardRewardDatabase.allCards. Available total weight is ${fmtInt(state.meta.counts.cardPoolWeight)}.` },
    { label: 'Weight share', tip: `Weight / ${fmtInt(state.meta.counts.cardPoolWeight)} for the available pool. A single random offer draw uses this share.` },
    { label: 'Offers 2 / 3 / 4', tip: 'Probability this card appears at least once in a draft of 2, 3, or 4 unique cards (weighted without replacement).' },
    { label: 'Type / reward', tip: 'CardReward.cardType and rewardType. Type = ItemSpawn, EntitySpawn, Buff, Event. Reward = SpawnFromLootTable, SpawnInteractable, ApplyBuff, TriggerEvent, SpawnNPC, RandomAllies, GiveResource, etc.' },
    { label: 'One-time', tip: 'One-time-use cards are removed from the run pool after being picked. Rates here are for the initial pool.' },
    { label: 'Effect', tip: 'Stored CardReward description. Some texts contain placeholders; durations may be stale (see notes).' },
  ];
  const rows = cardsFiltered();
  const body = rows.map((c) => {
    const offer2 = c.available ? fmtPct(c.ChanceIn2ChoicesPct) : '—';
    const offer3 = c.available ? fmtPct(c.ChanceIn3ChoicesPct) : '—';
    const offer4 = c.available ? fmtPct(c.ChanceIn4ChoicesPct) : '—';
    return `<tr>
      <td><button class="link-button card-name-button" type="button" data-card-details="${attr(c.Key)}">${esc(c.Card)}</button><div class="item-key">${esc(c.Key)}</div></td>
      <td>${c.available ? badge('drawable', 'good') : badge('not in pool', 'bad')}</td>
      <td class="num">${c.available ? fmtNum(c.Weight, 0) : `<span class="faint">${fmtNum(c.Weight, 0)}</span>`}</td>
      <td class="num">${c.available ? fmtPct(c.WeightSharePct) : '—'}</td>
      <td class="num mono">${esc(offer2)} / ${esc(offer3)} / ${esc(offer4)}</td>
      <td class="wrap">${esc(c.CardType)}<div class="subtle">${esc(c.RewardType)}</div></td>
      <td>${c.OneTimeUse === 'Yes' ? badge('one-time', 'warn') : '<span class="faint">No</span>'}</td>
      <td class="wrap"><span class="card-desc">${esc(shorten(c.Description, 100))}</span></td>
    </tr>`;
  }).join('');
  return dataTable(cols, body ? [body] : [], { className: 'card-table', empty: 'No cards match those filters.' });
}
function renderCardModalHtml(c, staticCard = false) {
  const sourceIds = c.sourceIds || [];
  let html = `<h2 class="modal-title">${esc(c.Card || c.name || c.Key || c.key)}</h2>
    <div class="modal-sub"><code>${esc(c.Key || c.key || '')}</code>${c.available === false || staticCard ? '' : ` · ${esc(c.CardType || '')} · ${esc(c.RewardType || '')}`}</div>
    <div class="badge-row">`;
  if (staticCard) html += badge('always present', 'good') + badge('not drawn from the weighted pool', 'accent');
  else if (c.available) html += badge('drawable', 'good'); else html += badge('not in pool', 'bad');
  if ((c.OneTimeUse || '') === 'Yes') html += badge('one-time use', 'warn');
  if (c.CardType) html += tinyBadge(c.CardType, 'blue');
  if (c.RewardType) html += tinyBadge(c.RewardType, '');
  html += `</div>`;
  if (c.Description || c.description) html += `<p class="muted" style="margin-top:14px">${esc(c.Description || c.description)}</p>`;
  if (staticCard) {
    html += `<dl class="fact-row" style="margin-top:14px">
      <dt>Key</dt><dd><code>${esc(c.key)}</code></dd>
      <dt>Card type</dt><dd>${esc(c.cardType)}</dd>
      <dt>Reward</dt><dd>${esc(c.rewardType)}</dd>
      <dt>Event</dt><dd>${esc(c.eventType)}</dd>
      <dt>Always present</dt><dd>Yes — one of the two static cards in every draft</dd>
    </dl>`;
  } else {
    const offer = (key) => c.available ? fmtPct(c[key]) : '—';
    html += `<h3>Draw rates</h3>
      <dl class="fact-row">
        <dt>Weight</dt><dd>${c.available ? fmtNum(c.Weight, 0) : `${fmtNum(c.Weight,0)} (unavailable)`}</dd>
        <dt>Single draw</dt><dd>${c.available ? fmtPct(c.WeightSharePct) : '—'}</dd>
        <dt>2 offers</dt><dd>${offer('ChanceIn2ChoicesPct')}</dd>
        <dt>3 offers</dt><dd>${offer('ChanceIn3ChoicesPct')}</dd>
        <dt>4 offers</dt><dd>${offer('ChanceIn4ChoicesPct')}</dd>
        <dt>Preselection</dt><dd>${esc(fmtNum(c.PreselectionChance, 2))} (display-only; not offer rate)</dd>
        <dt>Spawn count</dt><dd>${esc(c.SpawnCount)}</dd>
      </dl>`;
  }
  if (!staticCard && c.payouts && c.payouts.length) {
    html += `<h3>Payout options</h3><p class="muted small">Conditional chance within the card once it is chosen. Item rows link to their item pages; unit/station stocks are not item drops.</p>`;
    const cols = [
      { label: 'Type', tip: 'Kind of payout option.' },
      { label: 'Content', tip: 'Item, unit, station, or resource this option gives.' },
      { label: 'Chance in card', tip: 'Conditional probability this payout is selected after choosing the card.' },
      { label: 'Qty', tip: 'Quantity given when this option is selected.' },
      { label: 'Source table', tip: 'LootTable or card pool used, when applicable.' },
      { label: 'Source', tip: 'CardReward asset and the table/pool source.' },
    ];
    const max = Math.max(...c.payouts.map((p) => Number(p.ChanceWithinCardPct) || 0), 0);
    const rows = c.payouts.map((p) => `<tr>
      <td class="wrap">${esc(p.ContentType)}</td>
      <td>${p.itemSlug ? itemLink(p.itemSlug, p.Content || p.InternalName) : esc(p.Content || p.InternalName || '—')}</td>
      <td class="num">${chanceBar(p.ChanceWithinCardPct, max)}</td>
      <td class="num">${esc(p.Quantity ?? 1)}</td>
      <td class="wrap">${p.SourceTable ? `<a href="#/table/${encodeURIComponent(p.SourceTable)}">${esc(p.SourceTable)}</a>` : '<span class="faint">—</span>'}</td>
      <td>${sourceChips(p.sourceIds, 2)}</td>
    </tr>`).join('');
    html += dataTable(cols, [rows], { className: 'modal-payout-table' });
  }
  html += `<h3>Source</h3>${sourceChips(sourceIds, 30)}`;
  return html;
}
async function renderCards(token) {
  const data = await loadJSON('cards.json');
  if (stale(token)) return;
  state.cardsData = data;
  document.title = 'Endless cards · SULFUR Drop Lab';
  const f = state.cardsFilters;
  const available = data.cards.filter((c) => c.available).length;
  app.innerHTML = `<div class="page">
    ${srHeading('Endless cards')}
    <div class="source-note" style="margin: 0 0 16px">Card weights, availability and draw logic: ${sourceChips(data.sourceIds, 8)}</div>
    <div class="controls">
      <div class="control grow"><label for="card-search">Filter cards</label><input id="card-search" type="search" placeholder="Name, key or card type…" value="${attr(f.query)}"></div>
      <div class="control"><label for="card-sort">Sort</label><select id="card-sort">${option('available', 'Drawable first', f.sort)}${option('name', 'Name A–Z', f.sort)}${option('chance', '2-offer chance', f.sort)}${option('weight', 'Weight', f.sort)}</select></div>
      <label class="check"><input id="card-unavailable" type="checkbox" ${cb(f.showUnavailable)}> Show unavailable (${data.cards.length - available})</label>
    </div>
    <div class="row"><span class="muted small">${available} drawable cards · ${data.staticCards.length} always-present static cards · ${data.cards.length} database entries</span><span class="spacer"></span><span id="cards-summary" class="muted small"></span></div>
    <div id="cards-table" style="margin-top:14px"></div>
    <div class="section-block">
      <div class="section-heading"><h2>Always-present cards</h2><p>These are added to every draft alongside the random offers. They are not in the weighted allCards pool.</p></div>
      <div class="static-grid">${data.staticCards.map((c, i) => `<div class="card static-card"><h3>${esc(c.name)}</h3><p>${esc(c.description)}</p><div class="badge-row">${badge(c.key, 'accent')}${tinyBadge(c.cardType, 'blue')}${tinyBadge(c.eventType, 'warn')}</div><div style="margin-top:12px"><button class="btn btn-sm btn-ghost" type="button" data-static-card="${i}">Details</button> ${sourceChips(c.sourceIds, 1)}</div></div>`).join('')}</div>
    </div>
    <div class="section-block">
      <div class="section-heading"><h2>Card notes</h2><p>Pool rules and current-build quirks.</p></div>
      <div class="quirk-list">${data.notes.map((n) => `<div class="quirk"><h3>${esc(n.title)}</h3><p>${esc(n.detail)}</p>${sourceChips(n.sourceIds, 2)}</div>`).join('')}</div>
    </div>
    <details class="disclosure">
      <summary>Endless XP thresholds — first 50 drafts</summary>
      <div class="details-body"><p class="muted small">Draft N costs 50 × 1.0105^(N−1) XP since the previous draft. Excess XP is discarded. Source: ${sourceChips(data.sourceIds, 2)}</p><div class="xp-table-wrap">${dataTable([{ label: 'Draft', tip: 'Card draft count.' }, { label: 'XP for this draft', tip: 'XP needed since the previous draft.' }, { label: 'Cumulative XP', tip: 'Sum of threshold XP through this draft.' }], data.xpThresholds.map((x) => `<tr><td class="num">${x.DraftLevel}</td><td class="num">${fmtNum(x.XPNeededThisLevel, 4)}</td><td class="num">${fmtNum(x.CumulativeXP, 4)}</td></tr>`))}</div></div>
    </details>
  </div>`;
  const cardsTable = $id('cards-table');
  const summary = $id('cards-summary');
  const input = $id('card-search');
  const sort = $id('card-sort');
  const unavailable = $id('card-unavailable');
  function refresh() {
    const rows = cardsFiltered();
    cardsTable.innerHTML = renderCardsTable();
    summary.textContent = `Showing ${fmtInt(rows.length)} of ${fmtInt(data.cards.length)} cards`;
  }
  input.addEventListener('input', () => { f.query = input.value; refresh(); });
  sort.addEventListener('change', () => { f.sort = sort.value; refresh(); });
  unavailable.addEventListener('change', () => { f.showUnavailable = unavailable.checked; refresh(); });
  cardsTable.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-card-details]');
    if (!btn) return;
    const c = data.cards.find((x) => x.Key === btn.dataset.cardDetails);
    if (c) openModal(renderCardModalHtml(c), c.Card || c.Key);
  });
  const staticGrid = $('.static-grid', app);
  if (staticGrid) staticGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-static-card]');
    if (!btn) return;
    const c = data.staticCards[Number(btn.dataset.staticCard)];
    if (c) openModal(renderCardModalHtml(c, true), c.name);
  });
  refresh();
}

/* ---------- loot tables ---------- */
function tablesFiltered() {
  const f = state.tablesFilters;
  const q = normalizeSearch(f.query).trim();
  let rows = (state.tablesData ? state.tablesData.tables : []).filter((t) => {
    if (!f.showDemo && t.demoOrTest) return false;
    if (f.category && t.category !== f.category) return false;
    if (q && !(normalizeSearch(t.name).includes(q) || normalizeSearch(t.category).includes(q))) return false;
    return true;
  });
  rows.sort((a, b) => a.name.localeCompare(b.name));
  return rows;
}
function renderTablesList() {
  const cols = [
    { label: 'Table', tip: 'LootTable asset name with its category underneath. Click to see every entry and weight.' },
    { label: 'Entries', tip: 'Number of serialized entries, including null no-drop entries.' },
    { label: 'Effective weight', tip: 'Sum of weights after the Full-build AllowedInGame filter. Null no-drop entries are still included.' },
    { label: 'No-drop', tip: 'Chance one table roll produces nothing (null entry weight / effective weight).' },
    { label: 'Flags', tip: 'Demo/test tables exist in the shipped data but are not used by the full-game derived channels above. Open a table for its known usage, complete entry list and source bundle.' },
  ];
  const rows = tablesFiltered();
  const body = rows.map((t) => {
    const totals = t.totals || {};
    return `<tr>
      <td><a class="item-link" href="#/table/${encodeURIComponent(t.name)}">${esc(t.name)}</a><div class="subtle">${esc(t.category)}</div></td>
      <td class="num">${fmtInt(t.entryCount)}</td>
      <td class="num">${fmtNum(totals.effective, 2)}</td>
      <td class="num">${t.noDropChancePct ? fmtPct(t.noDropChancePct) : '<span class="faint">0%</span>'}</td>
      <td>${t.demoOrTest ? badge('demo/test', 'demo') : badge('full', 'good')}</td>
    </tr>`;
  }).join('');
  return dataTable(cols, body ? [body] : [], { empty: 'No tables match those filters.' });
}
async function renderTables(token) {
  const data = await loadJSON('tables.json');
  if (stale(token)) return;
  state.tablesData = data;
  document.title = 'Loot tables · SULFUR Drop Lab';
  const f = state.tablesFilters;
  const categories = [...new Set(data.tables.map((t) => t.category))].sort();
  app.innerHTML = `<div class="page">
    ${srHeading('Loot tables')}
    <div class="controls">
      <div class="control grow"><label for="table-search">Filter tables</label><input id="table-search" type="search" placeholder="Table name or category…" value="${attr(f.query)}"></div>
      <div class="control"><label for="table-category">Category</label><select id="table-category">${option('', 'All categories', f.category)}${categories.map((c) => option(c, c, f.category)).join('')}</select></div>
      <label class="check"><input id="table-demo" type="checkbox" ${cb(f.showDemo)}> Show demo/test tables</label>
    </div>
    <div class="row"><span class="muted small">${fmtInt(state.meta.counts.lootTables)} tables · ${fmtInt(state.meta.counts.lootEntries)} entries · raw weights and full-build filtered totals</span><span class="spacer"></span><span id="tables-summary" class="muted small"></span></div>
    <div class="source-note" style="margin-top:8px">Data: ${staticSourceChip('LootTable assets', 'onstartup_assets_all.bundle → LootTable → entries[] + AllowedInGame filter')} ${staticSourceChip('ItemDefinition', 'onstartup_assets_all.bundle → ItemDefinition → AllowedInGame')} ${staticSourceChip('LootManager', 'PerfectRandom.Sulfur.Core.dll → LootManager → SelectItemsFromTable()')}</div>
    <div id="tables-table" style="margin-top:14px"></div>
  </div>`;
  const tableEl = $id('tables-table');
  const summary = $id('tables-summary');
  const input = $id('table-search');
  const category = $id('table-category');
  const demo = $id('table-demo');
  function refresh() {
    tableEl.innerHTML = renderTablesList();
    summary.textContent = `Showing ${fmtInt(tablesFiltered().length)} of ${fmtInt(data.tables.length)} tables`;
  }
  input.addEventListener('input', () => { f.query = input.value; refresh(); });
  category.addEventListener('change', () => { f.category = category.value; refresh(); });
  demo.addEventListener('change', () => { f.showDemo = demo.checked; refresh(); });
  refresh();
}
async function renderTable(name, token) {
  const data = await loadJSON('tables.json');
  if (stale(token)) return;
  state.tablesData = data;
  const t = data.tables.find((x) => x.name === name);
  if (!t) { notFound('Loot table not found', `No table named “${name}” exists in the ${fmtInt(state.meta.counts.lootTables)} extracted tables.`); return; }
  document.title = `${t.name} — loot table · SULFUR Drop Lab`;
  const entries = [...t.entries].sort((a, b) => (Number(b.chanceRollPct) || 0) - (Number(a.chanceRollPct) || 0) || (a.itemName || '').localeCompare(b.itemName || ''));
  const totals = t.totals || {};
  const distinct = new Set(entries.filter((e) => !e.null && e.itemKey && (e.allowed ?? true)).map((e) => e.itemKey)).size;
  const cols = [
    { label: 'Item', tip: 'The item definition in this entry. Click to open its drop page.' },
    { label: 'Weight', tip: 'Serialized entry weight. The game casts weights to integers for selection.' },
    { label: 'Chance / roll', tip: 'Weight / all allowed entry weights including null no-drop entries. This is the chance one roll produces the item.' },
    { label: 'Chance / item drop', tip: 'Weight / allowed non-null item weights. Conditional on the table producing an item.' },
    { label: 'Status', tip: 'No item means a null no-drop entry. Filtered entries fail ItemDefinition.AllowedInGame in the Full build.' },
  ];
  const rowsFor = (list) => list.map((e) => {
    const filtered = !e.null && e.allowed === false;
    const itemCell = e.null ? '<span class="muted">No item (null no-drop entry)</span>' : (e.itemSlug ? itemLink(e.itemSlug, e.itemName) : esc(e.itemName || '—'));
    return `<tr>
      <td>${itemCell}${e.null ? ' ' + badge('no-drop', 'demo') : ''}${filtered ? ' ' + badge('filtered in Full', 'bad') : ''}</td>
      <td class="num">${fmtNum(e.weight, 2)}</td>
      <td class="num">${fmtPct(e.chanceRollPct)}</td>
      <td class="num">${e.chanceDropPct === null || e.chanceDropPct === undefined ? '<span class="faint">—</span>' : fmtPct(e.chanceDropPct)}</td>
      <td>${e.null ? badge('no item', 'demo') : (filtered ? badge('filtered', 'bad') : badge('allowed', 'good'))}</td>
    </tr>`;
  });
  app.innerHTML = `<div class="page">
    ${breadcrumbs([{ label: 'Loot tables', href: '#/tables' }, { label: t.name }])}
    <header class="page-header">
      <h1 class="page-title" style="overflow-wrap:anywhere">${esc(t.name)}</h1>
      <div class="badge-row">${badge(t.category, 'blue')}${t.demoOrTest ? badge('demo/test — not used in full channels', 'demo') : badge('full build', 'good')}${badge(`${fmtInt(t.entryCount)} entries`, '')}${badge(`${fmtInt(distinct)} droppable items`, '')}</div>
      <p class="source-note" style="margin-top:8px">Source asset: <code>${esc(t.name)}</code> in <code>${esc(t.sourceBundle)}</code>. ${sourceChips(t.sourceIds, 2)}</p>
    </header>
    <div class="stat-grid stat-grid-5">
      <div class="stat-card"><b>${fmtNum(totals.raw, 2)}</b><span>Raw weight</span></div>
      <div class="stat-card"><b>${fmtNum(totals.effective, 2)}</b><span>Effective weight</span></div>
      <div class="stat-card"><b>${fmtNum(totals.item, 2)}</b><span>Item weight</span></div>
      <div class="stat-card"><b>${fmtNum(totals.null, 2)}</b><span>No-drop weight</span></div>
      <div class="stat-card"><b>${t.noDropChancePct ? fmtPct(t.noDropChancePct) : '0%'}</b><span>No-drop chance / roll</span></div>
    </div>
    <section class="section">
      ${sectionHead('Entries', 'Sorted by per-roll chance. Weights are integer-cast by the selection code. Excluded entries are retained here with a filtered badge to explain the full-build filter.', `${fmtInt(entries.length)} entries`)}
      <div class="controls">
        <div class="control grow"><label for="entry-search">Filter entries</label><input id="entry-search" type="search" placeholder="Item name or internal key…"></div>
      </div>
      <div class="row"><span class="muted small">Use the search to find a specific entry, then open the item for its full source list.</span><span class="spacer"></span><span id="entries-summary" class="muted small"></span></div>
      <div id="table-entries" style="margin-top:14px"></div>
    </section>
    <section class="section">
      ${sectionHead('Known usage', 'Direct references found in settings, environment assets, cards, and serialized container specificTable fields. This is not an exhaustive prefab call-site map.')}
      <div class="card pad">${t.usage && t.usage.length ? usageChips(t.usage, 100) : '<span class="muted">No direct reference was found in the extracted settings/environment/card/container fields.</span>'}</div>
    </section>
    <details class="disclosure bottom-source">
      <summary>Source references for this table</summary>
      <div class="details-body">${sourceChips(t.sourceIds, 50)}<p class="muted small" style="margin-bottom:0">The item chances in the entry table are calculated from the table's serialized weights.</p></div>
    </details>
  </div>`;
  const entrySearch = $id('entry-search');
  const entryContainer = $id('table-entries');
  const entrySummary = $id('entries-summary');
  let entryPage = 1;
  let entryPageSize = 100;
  let entryQuery = '';
  function filteredEntries() {
    const q = normalizeSearch(entryQuery).trim();
    if (!q) return entries;
    return entries.filter((e) => normalizeSearch(e.itemName).includes(q) || normalizeSearch(e.internalName || '').includes(q) || (e.null && 'no item'.includes(q)));
  }
  function refreshEntries() {
    const list = filteredEntries();
    const total = list.length;
    const pages = Math.max(1, Math.ceil(total / entryPageSize));
    entryPage = Math.min(Math.max(1, entryPage), pages);
    const startIndex = (entryPage - 1) * entryPageSize;
    const pageRows = list.slice(startIndex, startIndex + entryPageSize);
    entryContainer.innerHTML = dataTable(cols, rowsFor(pageRows), { empty: 'No entries match that filter.' }) + paginationHtml({ page: entryPage, pages, pageSize: entryPageSize, total, start: total ? startIndex + 1 : 0, end: Math.min(total, startIndex + entryPageSize), target: 'entries', sizes: [50, 100, 250, 500] });
    entrySummary.textContent = total ? `Showing ${fmtInt(startIndex + 1)}–${fmtInt(Math.min(total, startIndex + entryPageSize))} of ${fmtInt(total)} entries` : 'No entries match that filter';
  }
  entrySearch.addEventListener('input', () => { entryQuery = entrySearch.value; entryPage = 1; refreshEntries(); });
  entryContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-page-action][data-page-target="entries"]');
    if (!btn) return;
    entryPage += btn.dataset.pageAction === 'next' ? 1 : -1;
    refreshEntries();
  });
  entryContainer.addEventListener('change', (e) => {
    const select = e.target.closest('[data-page-size="entries"]');
    if (!select) return;
    entryPageSize = Number(select.value);
    entryPage = 1;
    refreshEntries();
  });
  refreshEntries();
}

/* ---------- vendors ---------- */
function vendorStockTable(rows, labelText = 'stock') {
  if (!rows || !rows.length) return emptyState('No rows', 'This stock pool is empty.');
  const cols = [
    { label: 'Item', tip: 'Item sold in this stock pool. Click through for all other sources.' },
    { label: 'Chance / restock', tip: 'Probability at least one copy appears when the shop inventory rolls. Always-stocked items are 100%; random stock uses 1-(1-w/W)^N.' },
    { label: 'Status', tip: 'AlwaysAvailable items are guaranteed. Otherwise this is a random stock roll over numberOfRandoms picks.' },
    { label: 'Base value', tip: 'ItemDefinition.basePrice. Vendor discounts are not included.' },
    { label: 'Conditions', tip: 'Expansion checkpoint requirements, secret-shop unlock, and checkpoint-unlock filtering.' },
  ];
  const max = Math.max(...rows.map((r) => Number(r.chancePct) || 0), 0);
  const body = rows.map((r) => `<tr>
    <td>${itemLink(r.itemSlug, r.itemName)}</td>
    <td class="num">${chanceBar(r.chancePct, max)}</td>
    <td>${r.always ? badge('always', 'good') : badge('random stock', 'blue')}</td>
    <td class="num">${fmtNum(r.price, 0)}</td>
    <td class="wrap">${(r.conditions || []).map((c) => esc(c)).join('<br>') || '<span class="faint">—</span>'}</td>
  </tr>`).join('');
  return dataTable(cols, [body], { empty: 'No rows for this stock pool.' });
}
async function renderVendors(token) {
  const data = await loadJSON('vendors.json');
  if (stale(token)) return;
  state.vendorsData = data;
  document.title = 'Vendors · SULFUR Drop Lab';
  const cards = data.vendors.map((v) => {
    const always = v.baseStock.filter((x) => x.always).length;
    const tags = [];
    if (v.hiddenTable) tags.push('secret shop');
    if (v.expansions && v.expansions.length) tags.push(`${v.expansions.length} expansions`);
    return `<a class="vendor-card" href="#/vendor/${encodeURIComponent(v.key)}">
      <h3>${esc(v.name)}</h3>
      <div class="vendor-meta"><code>${esc(v.internalName)}</code> · ${esc(v.vendorTable)}</div>
      <div class="vendor-tags">${badge(`${fmtInt(v.baseStock.length)} base items`, 'blue')}${always ? badge(`${fmtInt(always)} always`, 'good') : ''}${tags.map((t) => badge(t, 'accent')).join('')}</div>
    </a>`;
  }).join('');
  const stampCard = data.stampShop ? `<a class="vendor-card" href="#/vendor/stamp_shop"><h3>${esc(data.stampShop.name)}</h3><div class="vendor-meta">StampPurchaseStation · purchasable permanent upgrades</div><div class="vendor-tags">${badge(`${fmtInt(data.stampShop.items.length)} purchasable items`, 'purple')}${badge('always listed', 'good')}</div></a>` : '';
  app.innerHTML = `<div class="page">
    ${srHeading('Vendors')}
    <div class="note-box"><strong>Restocks.</strong> ${esc(data.restockNote)} ${sourceChips(data.restockSourceIds, 2)}</div>
    <section class="section">
      ${sectionHead('Regular ShopKeeper vendors', 'Twelve summonable vendor NPCs found in the full-game shop prefabs. Each shop can have base stock, secret stock and environment-checkpoint expansions.', data.vendors.length)}
      <div class="vendor-grid">${cards}${stampCard}</div>
    </section>
  </div>`;
}
function renderStampShop(data) {
  const s = data.stampShop;
  const cols = [
    { label: 'Item', tip: 'Item unlocked or upgraded at the stamp shop.' },
    { label: 'Stamp price', tip: 'ItemDefinition.basePrice shown as the stamp price. Repeatable endless-upgrade prices scale with how many times you bought that upgrade.' },
    { label: 'Purchase', tip: 'One-time church unlock or repeatable Endless upgrade.' },
    { label: 'Requirements', tip: 'Endless upgrades are hidden until the HasCompletedMainStory checkpoint; regular unlocks are one-time.' },
  ];
  const rows = s.items.map((r) => `<tr>
    <td>${itemLink(r.itemSlug, r.itemName)}</td>
    <td class="num">${fmtNum(r.price, 0)} stamps</td>
    <td>${r.repeatable ? badge('repeatable', 'accent') : badge('one-time', 'blue')}</td>
    <td class="wrap">${r.conditions.map((c) => esc(c)).join('<br>')}</td>
  </tr>`).join('');
  document.title = 'Arthur — Stamp Shop · SULFUR Drop Lab';
  app.innerHTML = `<div class="page">
    ${breadcrumbs([{ label: 'Vendors', href: '#/vendors' }, { label: 'Arthur (Stamp Shop)' }])}
    <header class="page-header">
      <h1 class="page-title">Arthur (Stamp Shop)</h1>
    </header>
    <div class="note-box">${s.conditionNotes.map((n) => esc(n)).join(' ')}</div>
    <section class="section">
      ${sectionHead('Purchasable items', 'The station lists these once Arthur is available. The HasCompletedMainStory condition gates the separate Endless upgrade entries.', s.items.length)}
      ${dataTable(cols, [rows])}
    </section>
    <details class="disclosure bottom-source"><summary>Source references</summary><div class="details-body">${sourceChips(s.sourceIds, 30)}<p class="muted small" style="margin-bottom:0">Source path: <code>${esc(s.sourcePath)}</code></p></div></details>
  </div>`;
}
async function renderVendor(key, token) {
  const data = await loadJSON('vendors.json');
  if (stale(token)) return;
  state.vendorsData = data;
  if (key === 'stamp_shop' && data.stampShop) { renderStampShop(data); return; }
  const v = data.vendors.find((x) => x.key === key);
  if (!v) { notFound('Vendor not found', `No vendor named “${key}” exists in the extracted shop data.`); return; }
  document.title = `${v.name} — vendor · SULFUR Drop Lab`;
  const tags = [];
  if (v.hiddenTable) tags.push(badge('secret stock', 'accent'));
  if (v.expansions && v.expansions.length) tags.push(badge(`${v.expansions.length} expansions`, 'warn'));
  tags.push(badge(`${fmtInt(v.numberOfRandoms)} random picks`, 'blue'));
  const expHtml = v.expansions && v.expansions.length ? `<section class="section">${sectionHead('Expansion stock', 'These vendor tables are appended to the base table when the listed environment/reach checkpoint is reached. The number of random picks stays equal to the base table.', v.expansions.length)}<div class="card pad">${v.expansions.map((e) => `<div class="expansion-row">${badge(e.label, 'accent')}<span class="muted">from</span> <code>${esc(e.table)}</code></div>`).join('')}</div></section>` : '';
  app.innerHTML = `<div class="page">
    ${breadcrumbs([{ label: 'Vendors', href: '#/vendors' }, { label: v.name }])}
    <header class="card vendor-hero">
      <div>
        <h1 class="page-title">${esc(v.name)}</h1>
        <div class="item-sub"><span><code>${esc(v.internalName)}</code></span><span>Unit ID ${esc(v.unitId)}</span><span>Vendor table <code>${esc(v.vendorTable)}</code></span></div>
        <div class="badge-row">${tags.join('')}</div>
        <div class="vendor-conditions">${(v.prefabNames || []).map((p) => badge(p, '')).join('')}</div>
      </div>
      <div class="source-list">${sourceChips(v.sourceIds, 4)}</div>
    </header>
    <div class="note-box"><strong>Chance per restock.</strong> ${esc(data.chanceExplanation)} ${sourceChips(data.restockSourceIds, 2)}</div>
    ${expHtml}
    <section class="stock-section">
      ${sectionHead('Base stock', 'Stock rolled when the shop refreshes without expansion reach checkpoints. The table is the canonical VendorTable asset.', v.baseStock.length)}
      ${vendorStockTable(v.baseStock, 'base stock')}
    </section>
    ${v.allExpansionsStock && v.allExpansionsStock.length ? `<section class="stock-section">${sectionHead('Base + all expansions', 'Chance if every expansion whose reach checkpoint you have reached is unlocked. This is the upper-bound stock table; base stock above is the initial state.', v.allExpansionsStock.length)}${vendorStockTable(v.allExpansionsStock, 'all expansions')}</section>` : ''}
    ${v.hiddenStock && v.hiddenStock.length ? `<section class="stock-section">${sectionHead('Secret stock', 'Separate hidden shop table for this vendor. Requires the vendor’s secret shop to be unlocked.', v.hiddenStock.length)}${vendorStockTable(v.hiddenStock, 'secret stock')}</section>` : ''}
    <details class="disclosure bottom-source"><summary>Source references for this vendor</summary><div class="details-body">${sourceChips(v.sourceIds, 30)}<p class="muted small" style="margin-bottom:0">Stock rows are calculated from the VendorTable entries and ShopKeeper.AddItems()/SelectOneItem() logic.</p></div></details>
  </div>`;
}

/* ---------- organs ---------- */
function organsFiltered() {
  const q = normalizeSearch(state.organsFilter || '').trim();
  let rows = (state.organsData ? state.organsData.units : []).filter((u) => !q || normalizeSearch(u.unitName).includes(q) || normalizeSearch(u.unitInternal).includes(q) || normalizeSearch(u.faction).includes(q));
  rows.sort((a, b) => (a.unitName || '').localeCompare(b.unitName || '') || (a.unitInternal || '').localeCompare(b.unitInternal || ''));
  return rows;
}
function organUnitsTable() {
  const cols = [
    { label: 'Unit', tip: 'Unit asset that owns the organ-bearing hitboxes. Click to see the hitboxes and organ items.' },
    { label: 'Faction', tip: 'FactionId from the UnitSO asset.' },
    { label: 'Organ hitboxes', tip: 'Number of distinct hitboxes with at least one organItems entry.' },
    { label: 'Any organ if all hitboxes hit once', tip: '1-(11/12)^n if every organ-bearing hitbox on the body is hit once.' },
    { label: 'Expected organs', tip: 'n/12: expected whole-organ drops if every organ-bearing hitbox is hit once.' },
    { label: 'Organ item count', tip: 'Distinct organ item assets that can come from this unit.' },
  ];
  const rows = organsFiltered();
  const body = rows.map((u) => `<tr>
    <td><a class="item-link" href="#/organ/${encodeURIComponent(u.unitInternal)}">${esc(u.unitName)}</a><div class="item-key">${esc(u.unitInternal)}</div></td>
    <td>${esc(u.faction)}</td>
    <td class="num">${u.organHitboxes}</td>
    <td class="num">${fmtPct(u.chanceAnyOrganIfEveryHitboxHitOncePct)}</td>
    <td class="num">${fmtNum(u.expectedOrgansIfEveryHitboxHitOnce, 3)}</td>
    <td class="num">${u.items.length}</td>
  </tr>`).join('');
  return dataTable(cols, body ? [body] : [], { empty: 'No units match that filter.' });
}
async function renderOrgans(token) {
  const data = await loadJSON('organs.json');
  if (stale(token)) return;
  state.organsData = data;
  document.title = 'Organ drops · SULFUR Drop Lab';
  const totalHitboxes = data.units.reduce((a, u) => a + u.organHitboxes, 0);
  const totalItems = new Set(data.units.flatMap((u) => u.items.map((i) => i.itemKey))).size;
  app.innerHTML = `<div class="page">
    ${srHeading('Organ drops')}
    <div class="note-box"><strong>Rules.</strong> 1/12 per organ-bearing hitbox per non-melee hit on a dead enemy · ${esc(data.rules.brokenOrganGoreChance)} · melee ${esc(data.rules.meleeOrgans)} · alwaysSpawnOrgans ${esc(data.rules.alwaysSpawnOrgans)}. ${sourceChips(data.sourceIds, 3)}</div>
    <div class="stat-grid stat-grid-3">
      <div class="stat-card"><b>${fmtInt(data.units.length)}</b><span>Units</span></div>
      <div class="stat-card"><b>${fmtInt(totalHitboxes)}</b><span>Organ hitboxes</span></div>
      <div class="stat-card"><b>${fmtInt(totalItems)}</b><span>Organ items</span></div>
    </div>
    <div class="controls"><div class="control grow"><label for="organ-search">Filter units</label><input id="organ-search" type="search" placeholder="Unit, internal name or faction…" value="${attr(state.organsFilter || '')}"></div></div>
    <div id="organs-table">${organUnitsTable()}</div>
    <section class="section">
      ${sectionHead('Disable-on-hit organ drops', 'Hitmesh.HandleDisableOnHit() also rolls 1/12 when a disable-on-hit hitmesh is disabled. Only one such entry exists in this build.', data.onDisable.length)}
      ${data.onDisable.length ? dataTable([{ label: 'Unit', tip: 'Unit whose disable-on-hit hitmesh triggers the drop.' }, { label: 'Organ item', tip: 'Item granted on a successful 1/12 roll.' }, { label: 'Chance', tip: 'Chance per disable event, not per hit.' }], data.onDisable.map((r) => `<tr><td>${esc(r.Unit)} <span class="item-key">${esc(r.InternalName)}</span></td><td>${itemLink(r.OrganItemInternal ? (state.search.find((x) => x.internalName === r.OrganItemInternal) || {}).slug || '' : '', r.OrganItem)}</td><td class="num">${fmtPct(r.ChancePerDisableEventPct)}</td></tr>`)) : emptyState('No disable-on-hit organ drops', 'No organItemsOnDisable arrays had entries.')}
    </section>
  </div>`;
  const input = $id('organ-search');
  const table = $id('organs-table');
  input.addEventListener('input', () => { state.organsFilter = input.value; table.innerHTML = organUnitsTable(); });
}
async function renderOrgan(unitInternal, token) {
  const data = await loadJSON('organs.json');
  if (stale(token)) return;
  state.organsData = data;
  const u = data.units.find((x) => x.unitInternal === unitInternal);
  if (!u) { notFound('Organ unit not found', `No organ data exists for “${unitInternal}”.`); return; }
  document.title = `${u.unitName} — organ drops · SULFUR Drop Lab`;
  const itemRows = u.items.map((it) => {
    let bestPerHit = 0;
    let hitboxCount = 0;
    for (const hb of u.hitboxes) for (const hi of hb.items) {
      if (hi.itemKey === it.itemKey) { hitboxCount++; bestPerHit = Math.max(bestPerHit, Number(hi.chancePerHitPct) || 0); }
    }
    return `<tr><td>${itemLink(it.itemSlug, it.itemName)}</td><td class="num">${fmtPct(bestPerHit)}</td><td class="num">${hitboxCount}</td><td class="num">${fmtPct(it.chanceIfEveryHitboxHitOncePct)}</td></tr>`;
  }).join('');
  const hitboxRows = u.hitboxes.map((hb) => `<tr><td>${esc(hb.part)}</td><td class="num">${esc(hb.hitboxId)}</td><td class="wrap">${hb.items.map((x) => `${itemLink(x.itemSlug, x.itemName)} <span class="muted">(${fmtPct(x.chancePerHitPct)} per hit)</span>`).join('<br>')}</td></tr>`).join('');
  app.innerHTML = `<div class="page">
    ${breadcrumbs([{ label: 'Organs', href: '#/organs' }, { label: u.unitName }])}
    <header class="page-header">
      <h1 class="page-title">${esc(u.unitName)}</h1>
      <p class="source-note"><code>${esc(u.unitInternal)}</code> · Unit ID ${esc(u.unitId)} · faction ${esc(u.faction)} · ${esc(u.organHitboxes)} organ hitboxes. ${sourceChips(u.sourceIds, 2)}</p>
    </header>
    <div class="stat-grid stat-grid-3">
      <div class="stat-card"><b>${fmtPct(u.chanceAnyOrganIfEveryHitboxHitOncePct)}</b><span>Any organ if all hitboxes hit once</span></div>
      <div class="stat-card"><b>${fmtNum(u.expectedOrgansIfEveryHitboxHitOnce, 3)}</b><span>Expected organs</span></div>
      <div class="stat-card"><b>${u.items.length}</b><span>Organ item types</span></div>
    </div>
    <section class="section">
      ${sectionHead('Organ items', 'Per-hit is the best per-hit chance among this unit’s hitboxes that contain this item. Each-hitbox-once is the chance at least one of this item drops if every organ-bearing hitbox is hit once.', u.items.length)}
      ${dataTable([{ label: 'Item', tip: 'Organ item.' }, { label: 'Best per hit', tip: '1/(12×m) for the best hitbox containing this item.' }, { label: 'Hitboxes containing it', tip: 'Number of organ-bearing hitboxes that can roll this item.' }, { label: 'If all hitboxes hit once', tip: 'Chance at least one of this item drops if every organ-bearing hitbox is hit once.' }], [itemRows])}
    </section>
    <section class="section">
      ${sectionHead('Hitboxes', 'The raw Hitmesh hitShapes organ lists. Each row is one hitbox; each item row shows its uniform per-hit chance in that hitbox.', u.hitboxes.length)}
      ${dataTable([{ label: 'Part', tip: 'Hitbox part. Eye 1.5x, Head 1x, Thorax 0.75x, Body 0.5x, Arm/Leg 0.25x damage multipliers.' }, { label: 'Hitbox id', tip: 'ShapeId id byte.' }, { label: 'Items / per-hit chance', tip: 'Uniform organItems in this hitbox; each item gets 1/(12×items) per hit.' }], [hitboxRows])}
    </section>
    <details class="disclosure bottom-source"><summary>Source references</summary><div class="details-body">${sourceChips(u.sourceIds, 30)}</div></details>
  </div>`;
}

/* ---------- mechanics ---------- */
function tableMaybe(name) {
  if (!name) return '<span class="faint">—</span>';
  return `<a href="#/table/${encodeURIComponent(name)}"><code>${esc(name)}</code></a>`;
}
function weightCard(title, rows, total) {
  const max = Math.max(...rows.map((r) => Number(r.probabilityPct) || 0), 0);
  return `<div class="card weights-card"><h3 class="panel-title">${esc(title)}</h3><p class="muted small">Total weight ${fmtNum(total, 2)}</p>${rows.map((r) => `<div class="weight-row"><span>${esc(r.type)}</span><span class="weight-track"><span class="weight-fill" style="--v:${max ? Math.min(100, r.probabilityPct) : 0}"></span></span><span class="weight-value">${fmtPct(r.probabilityPct)}</span></div>`).join('')}</div>`;
}
async function renderMechanics(token) {
  const data = await loadJSON('mechanics.json');
  if (stale(token)) return;
  state.mechanicsData = data;
  document.title = 'Mechanics · SULFUR Drop Lab';
  const audit = data.audit || {};
  const groups = [];
  if (audit.noDropTables && audit.noDropTables.length) {
    groups.push({ title: `No-drop tables (${audit.noDropTables.length})`, body: dataTable([{ label: 'Table', tip: 'LootTable asset with null no-drop entries.' }, { label: 'No-drop chance', tip: 'Chance one roll produces nothing.' }], audit.noDropTables.map((x) => `<tr><td><a href="#/table/${encodeURIComponent(x.table)}">${esc(x.table)}</a></td><td class="num">${fmtPct(x.noDropChancePct)}</td></tr>`)) });
  }
  if (audit.filteredEntries && audit.filteredEntries.length) {
    groups.push({ title: `Filtered entries (${audit.filteredEntries.length})`, body: dataTable([{ label: 'Table', tip: 'Table containing the entry.' }, { label: 'Item', tip: 'Item whose ItemDefinition fails AllowedInGame in the Full build.' }, { label: 'Weight', tip: 'Serialized weight.' }], audit.filteredEntries.map((x) => `<tr><td><a href="#/table/${encodeURIComponent(x.table)}">${esc(x.table)}</a></td><td>${esc(x.item)} <span class="item-key">${esc(x.internal || '')}</span></td><td class="num">${fmtNum(x.weight, 2)}</td></tr>`)) });
  }
  const listCards = [];
  if (audit.emptyTables && audit.emptyTables.length) listCards.push(`<div class="audit-card card"><h3>Empty tables</h3><ul class="audit-list">${audit.emptyTables.map((x) => `<li><code>${esc(x)}</code></li>`).join('')}</ul></div>`);
  if (audit.demoOrTestTables && audit.demoOrTestTables.length) listCards.push(`<div class="audit-card card"><h3>Demo/test tables (${audit.demoOrTestTables.length})</h3><ul class="audit-list">${audit.demoOrTestTables.map((x) => `<li><code>${esc(x)}</code></li>`).join('')}</ul></div>`);
  if (audit.implementedKeysWithoutDbEntry && audit.implementedKeysWithoutDbEntry.length) listCards.push(`<div class="audit-card card"><h3>Implemented keys with no DB card</h3><ul class="audit-list">${audit.implementedKeysWithoutDbEntry.map((x) => `<li><code>${esc(x)}</code></li>`).join('')}</ul></div>`);
  if (audit.vendorVariantsExcluded && audit.vendorVariantsExcluded.length) listCards.push(`<div class="audit-card card"><h3>Duplicate vendor prefabs excluded</h3><ul class="audit-list">${audit.vendorVariantsExcluded.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`);
  if (audit.unimplementedCardKeys && audit.unimplementedCardKeys.length) listCards.push(`<div class="audit-card card"><h3>Unimplemented cards (${audit.unimplementedCardKeys.length})</h3><ul class="audit-list">${audit.unimplementedCardKeys.map((x) => `<li><code>${esc(x)}</code></li>`).join('')}</ul></div>`);

  app.innerHTML = `<div class="page">
    ${srHeading('Mechanics')}
    <section class="section">
      ${sectionHead('Global rules', 'Core kill, breakable, bonus-loot, card and shop formulas. Every row links to the asset or class it comes from.', data.metrics.length)}
      <div class="metric-grid">${data.metrics.map((m) => `<div class="metric-card"><div class="metric-label">${esc(m.label)}</div><div class="metric-value">${esc(m.value)}</div>${sourceChips(m.sourceIds, 2)}</div>`).join('')}</div>
    </section>
    <section class="section">
      ${sectionHead('Loot-type weights', 'Bonus-loot type decision and the non-bonus ammo/scavenge decision. These are weights, not percentages; shares are shown for readability.', data.typeWeights.bonusTotalWeight)}
      <div class="weights-grid">${weightCard('Bonus-loot type weights', data.typeWeights.bonus, data.typeWeights.bonusTotalWeight)}${weightCard('Non-bonus type weights', data.typeWeights.nonBonus, data.typeWeights.nonBonusTotalWeight)}</div>
    </section>
    <section class="section">
      ${sectionHead('Environment table mapping', 'WorldEnvironment assets map each region to its scavenge, weapons, valuables and armor tables. The debug chapter is excluded from the full-game derived channels.', data.environments.length)}
      ${dataTable([
        { label: 'Environment', tip: 'WorldEnvironment asset. The debug chapter is excluded from full-game channels.' },
        { label: 'Scavenge', tip: 'ScavengeTable used by this environment.' },
        { label: 'Weapons', tip: 'WeaponsTable used by this environment.' },
        { label: 'Valuables', tip: 'ValuablesTable used by this environment.' },
        { label: 'Armor', tip: 'ArmorTable used by this environment.' },
        { label: 'Source', tip: 'WorldEnvironment asset bundle.' },
      ], data.environments.map((e) => `<tr><td>${esc(e.label)}${e.debug ? ' ' + badge('debug', 'bad') : ''}<div class="item-key">${esc(e.name)}</div></td><td>${tableMaybe(e.scavengeTable)}</td><td>${tableMaybe(e.weaponsTable)}</td><td>${tableMaybe(e.valuablesTable)}</td><td>${tableMaybe(e.armorTable)}</td><td>${sourceChips(e.sourceIds, 2)}</td></tr>`))}
    </section>
    <section class="section">
      ${sectionHead('Quirks and stale data', 'Places where the live ${esc(state.meta.version)} data disagrees with the obvious reading of the UI, old patch notes, or the stored descriptions.', data.quirks.length)}
      <div class="quirk-list">${data.quirks.map((q) => `<div class="quirk"><h3>${esc(q.title)}</h3><p>${esc(q.detail)}</p>${sourceChips(q.sourceIds, 2)}</div>`).join('')}</div>
    </section>
    <section class="section">
      ${sectionHead('Extraction audit', `${fmtInt(audit.items)} item definitions · ${fmtInt(audit.tables)} LootTables · ${fmtInt(audit.entries)} entries · ${fmtInt(audit.drawableCards)} drawable cards · ${fmtInt(audit.organUnits)} organ units.`)}
      <div class="audit-grid">${listCards.join('')}</div>
      <p class="muted small">Source control notes: demo/test tables are kept in the raw table browser and flagged; ${fmtInt(audit.itemsWithNoChannels)} item definitions have no traced acquisition channel. Static cards are part of every draft but not the weighted pool.</p>
    </section>
    <details class="disclosure bottom-source"><summary>Mechanics source references</summary><div class="details-body">${sourceChips(data.sourceIds, 60)}${data.sourceIds && data.sourceIds.length ? '' : '<span class="muted">No mechanic-level source list.</span>'}</div></details>
  </div>`;
}

/* ---------- data & sources ---------- */
async function renderData(token) {
  const [sources, downloads] = await Promise.all([loadJSON('sources.json'), loadJSON('downloads.json')]);
  if (stale(token)) return;
  const meta = state.meta;
  const c = meta.counts;
  document.title = 'Data & sources · SULFUR Drop Lab';
  const fileRows = sources.files.map((f) => `<tr><td><code>${esc(f.name)}</code></td><td>${esc(f.kind)}</td><td class="source-file-path">${esc(f.path)}</td><td class="num">${fmtInt(f.references)}</td></tr>`).join('');
  const downloadsHtml = downloads.downloads.map((d) => `<a class="download-row" href="${attr(d.href)}" download><span><span class="download-name">${esc(d.label)}</span><span class="download-desc">${esc(d.description)}</span></span><span class="download-size">${esc(d.size || '')}</span></a>`).join('');
  const rawLinks = ['items.json', 'tables.json', 'cards.json', 'vendors.json', 'organs.json', 'mechanics.json', 'gunbuilder.json', 'sources.json', 'meta.json'].map((x) => `<a class="raw-link" href="./data/${x}">${x}</a>`).join('');
  app.innerHTML = `<div class="page">
    ${srHeading('Data & sources')}
    <div class="stat-grid stat-grid-4">
      <div class="stat-card"><b>${fmtInt(c.itemChannels)}</b><span>Item channels</span></div>
      <div class="stat-card"><b>${fmtInt(c.itemPools)}</b><span>Pool links</span></div>
      <div class="stat-card"><b>${fmtInt(sources.refs.length)}</b><span>Source references</span></div>
      <div class="stat-card"><b>${fmtInt(sources.files.length)}</b><span>Source files</span></div>
    </div>
    <div class="data-grid">
      <section>
        ${sectionHead('Game source files', 'Short filenames used by the source chips, with their paths inside the SULFUR install. Bundles are Unity Addressables assets; DLLs are shipped managed assemblies.', sources.files.length)}
        ${dataTable([
          { label: 'File', tip: 'Short game filename used in source chips.' },
          { label: 'Type', tip: 'Unity Addressables bundle or managed .NET assembly.' },
          { label: 'Install path', tip: 'Path relative to the SULFUR install directory.' },
          { label: 'Refs', tip: 'Number of catalog references (count is not a measure of importance).' },
        ], [fileRows])}
      </section>
      <aside class="stack">
        ${sectionHead('Downloads', 'The original analysis outputs plus the site-ready datasets.', downloads.downloads.length)}
        <div class="download-list">${downloadsHtml}</div>
        <div class="card pad">
          <h3 class="panel-title">Raw site data</h3>
          <p class="muted small">The JSON files the site loads directly. They can be fetched from any static host at the same relative paths.</p>
          <div class="raw-links">${rawLinks}</div>
        </div>
      </aside>
    </div>
    <section class="section">
      ${sectionHead('Method & caveats')}
      <div class="feature-grid">
        <div class="card pad"><h3 class="panel-title">Extraction</h3><p class="muted">LootTables, ItemDefinitions, CardRewards, VendorTables, UnitSOs, WorldEnvironment assets and Hitmesh arrays were read from the installed ${esc(state.meta.version)} bundles with UnityPy. Selection logic was reconstructed from the shipped .NET assemblies. This build indexes ${fmtInt(c.lootTables)} loot tables, ${fmtInt(c.lootEntries)} weighted entries and ${fmtInt(c.items)} item definitions.</p></div>
        <div class="card pad"><h3 class="panel-title">Scope</h3><p class="muted">The site indexes random drops, NPC vendors, Endless cards, organ drops and raw pools. Crafting recipes, quests, starting kits and placed world pickups are not treated as acquisition sources unless they appear in a LootTable. No per-hour rate is claimed because encounter rates, loot cooldowns and run length are not modelled.</p></div>
        <div class="card pad"><h3 class="panel-title">Known limits</h3><p class="muted">Vendor odds assume the shop’s stock rolls are independent and the cache refreshes on GAME_TICK. Card rates are initial-pool rates. Demo/test tables and unavailable cards are retained for audit. Source chips identify the asset bundle or DLL and the asset/class used; hover or tap them for details.</p></div>
      </div>
    </section>
    <details class="disclosure bottom-source"><summary>Source reference catalogs</summary><div class="details-body"><p class="muted small">The site uses ${fmtInt(sources.refs.length)} distinct asset/method references. The source-file manifest above maps every short bundle/DLL name to its install path.</p><p class="muted small">Build: ${esc(meta.version)} · Unity ${esc(meta.unity)} · ${esc(meta.build)} · generated ${esc(meta.generatedAt)}</p></div></details>
  </div>`;
}

/* ---------- boot ---------- */
async function boot() {
  setupHeader();
  setupTooltips();
  setupModal();
  try {
    const [meta, search, sources] = await Promise.all([loadJSON('meta.json'), loadJSON('search.json'), loadJSON('sources.json')]);
    state.meta = meta;
    state.search = search;
    state.sources = sources;
    state.sourceById = new Map(sources.refs.map((r) => [r.id, r]));
  } catch (err) {
    app.innerHTML = errorPage(err);
    return;
  }
  setupSearch();
  setupBuilderWeaponGlobalEvents();
  if (!location.hash) history.replaceState(null, '', '#/');
  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}
boot();
