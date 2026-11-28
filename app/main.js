// Bargain Beacon wiring: filter controls, hash routing and rendering.
// The list reads its starting state from the page URL (?category=,
// ?store=, ?min=, ?signal=, ?sort=, ?q=) so a filtered view can be
// linked to — and screenshotted — directly.
//
//   #/            the deal list, with search and filters
//   #/deal/<id>   one deal, with the same product at other stores
//
// window.__shotReady is false while a page renders and true once it
// is on screen, so a screenshot script knows when to capture.

import { DEALS, CATEGORIES, STORES, CHECKED_LABEL } from './deals.js';
import { applyFilters, sameProductElsewhere, countBySignal } from './filters.js';
import { listPage, dealPage, missingPage, countsLine } from './views.js';

const app = document.getElementById('app');
const countEl = document.getElementById('count');
const searchEl = document.getElementById('q');
const categoryEl = document.getElementById('category');
const storeEl = document.getElementById('store');
const discountEl = document.getElementById('discount');
const signalEl = document.getElementById('signal');
const sortEl = document.getElementById('sort');
const clearEl = document.getElementById('clear');

function option(value, label, current) {
  const sel = value === current ? ' selected' : '';
  return `<option value="${value}"${sel}>${label}</option>`;
}

function fillControls(state) {
  categoryEl.innerHTML =
    option('all', 'All categories', state.category) +
    CATEGORIES.map((c) => option(c, c, state.category)).join('');
  storeEl.innerHTML =
    option('all', 'All stores', state.store) +
    STORES.map((s) => option(s, s, state.store)).join('');
  discountEl.innerHTML =
    option('0', 'Any discount', state.minDiscount) +
    option('20', '20% off or more', state.minDiscount) +
    option('40', '40% off or more', state.minDiscount) +
    option('50', '50% off or more', state.minDiscount);
  signalEl.innerHTML =
    option('all', 'Any verdict', state.signal) +
    option('new-low', 'New lows only', state.signal) +
    option('strong', 'Strong prices', state.signal) +
    option('routine', 'Routine sales', state.signal) +
    option('inflated', 'Inflated list prices', state.signal);
  sortEl.innerHTML =
    option('discount', 'Biggest discount first', state.sort) +
    option('savings', 'Biggest saving ($) first', state.sort) +
    option('price-asc', 'Lowest price first', state.sort) +
    option('price-desc', 'Highest price first', state.sort) +
    option('name', 'Name A–Z', state.sort);
  searchEl.value = state.q || '';
}

function readStateFromUrl() {
  const params = new URLSearchParams(location.search);
  return {
    q: params.get('q') || '',
    category: params.get('category') || 'all',
    store: params.get('store') || 'all',
    minDiscount: params.get('min') || '0',
    signal: params.get('signal') || 'all',
    sort: params.get('sort') || 'discount',
  };
}

function stateFromControls() {
  return {
    q: searchEl.value,
    category: categoryEl.value,
    store: storeEl.value,
    minDiscount: discountEl.value,
    signal: signalEl.value,
    sort: sortEl.value,
  };
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = DEALS.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Deal not found'} | Bargain Beacon`;
    app.innerHTML = found ? dealPage(found, sameProductElsewhere(DEALS, found)) : missingPage();
    document.getElementById('filters').hidden = true;
  } else {
    const state = stateFromControls();
    const shown = applyFilters(DEALS, {
      ...state,
      minDiscount: Number(state.minDiscount),
    });
    document.title = 'Bargain Beacon — Black Friday deals, checked by hand';
    document.getElementById('filters').hidden = false;
    app.innerHTML = listPage(shown, DEALS.length, { storeCount: STORES.length });
    countEl.textContent = countsLine(shown.length, DEALS.length);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function rerender() {
  if (!location.hash.startsWith('#/deal/')) render();
}

for (const el of [searchEl, categoryEl, storeEl, discountEl, signalEl, sortEl]) {
  el.addEventListener('input', rerender);
  el.addEventListener('change', rerender);
}

clearEl.addEventListener('click', () => {
  searchEl.value = '';
  categoryEl.value = 'all';
  storeEl.value = 'all';
  discountEl.value = '0';
  signalEl.value = 'all';
  sortEl.value = 'discount';
  history.replaceState(null, '', location.pathname);
  render();
});

window.addEventListener('hashchange', render);

// Verdict tallies in the header, so the honest signals are visible
// before any scrolling.
const counts = countBySignal(DEALS);
document.getElementById('tally').textContent =
  `${counts['new-low']} new lows · ${counts.strong} strong prices · ${counts.routine} routine sales · ${counts.inflated} inflated list price`;
document.getElementById('checked-note').textContent =
  `All prices checked ${CHECKED_LABEL}.`;

fillControls(readStateFromUrl());
render();
