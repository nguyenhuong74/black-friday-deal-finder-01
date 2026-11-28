// HTML for Bargain Beacon's pages, built from the deal data.
// Every value is escaped before it goes into the page.

import { discountPercent, savings } from './filters.js';
import { CHECKED_LABEL } from './deals.js';

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const usd = (n) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const SIGNAL_LABEL = {
  'new-low': 'New low',
  strong: 'Strong price',
  routine: 'Routine sale',
  inflated: 'Inflated list price',
};

export function signalBadge(signal) {
  return `<span class="signal signal-${signal}">${SIGNAL_LABEL[signal] || signal}</span>`;
}

function dealCard(d) {
  const pct = discountPercent(d);
  const save = savings(d);
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="category">${escape(d.category)}</span></div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="price-line"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="pct">−${pct}%</span></p>
  <p class="save-line">You save ${usd(save)}${d.note ? ` · ${escape(d.note)}` : ''}</p>
  <p>${signalBadge(d.signal)}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="checked">Checked ${CHECKED_LABEL} · <a href="${escape(d.sourceUrl)}" rel="noopener">Source: ${escape(d.source)}</a></p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} ↗</a>
  <a class="btn ghost" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

export function dealRows(deals) {
  if (deals.length === 0) {
    return '<p class="empty">No deal matches these filters. Loosen the search or clear a filter.</p>';
  }
  return `<div class="grid">${deals.map(dealCard).join('')}</div>`;
}

export function listPage(deals, total, state) {
  return `<section class="intro">
  <h1>Real Black Friday deals, checked by hand</h1>
  <p>${total} deals from ${escape(state.storeCount)} stores, each with its price read at the store or in a deals roundup that names the store — never guessed. Every card says when its price was checked, where it was read, and whether the discount is really a deal.</p>
</section>
${dealRows(deals)}`;
}

export function dealPage(d, elsewhere) {
  const pct = discountPercent(d);
  const save = savings(d);
  const also =
    elsewhere.length === 0
      ? ''
      : `<section class="also"><h2>Same product at another store</h2><ul>${elsewhere
          .map(
            (o) =>
              `<li><a href="#/deal/${encodeURIComponent(o.id)}">${escape(o.title)}</a> — ${escape(o.store)}: <strong>${usd(o.price)}</strong> (was ${usd(o.was)}, −${discountPercent(o)}%)</li>`,
          )
          .join('')}</ul><p>Compare before you buy: the cheapest listing is not always the one with the biggest headline discount.</p></section>`;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="category">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price-line big"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="pct">−${pct}%</span></p>
  <p class="save-line">You save ${usd(save)}${d.note ? ` · ${escape(d.note)}` : ''}</p>
  <p>${signalBadge(d.signal)}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${pct}% off (you save ${usd(save)})</dd>
    <dt>Price checked</dt><dd>${CHECKED_LABEL}</dd>
    <dt>Read in</dt><dd><a href="${escape(d.sourceUrl)}" rel="noopener">${escape(d.source)}</a></dd>
  </dl>
  <p class="actions"><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} ↗</a></p>
  <p class="fineprint">Prices move fast on Black Friday weekend. The price above is the one read at the time shown; confirm it at the store before you pay.</p>
</article>
${also}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}

export function countsLine(shown, total) {
  return shown === total
    ? `${total} deals`
    : `${shown} of ${total} deals`;
}
