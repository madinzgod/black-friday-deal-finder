// The HTML for each view, built from the deal data in data.js. Every value taken from a
// deal is escaped before it reaches the page. Views: the board (hero deal, filters, card
// grid), one deal's own page (with its cross-store price comparison when there is one),
// and the how-we-check page that says what the verdicts mean and where prices were read.

import { deals } from './data.js';
import { checkedWhen, percentOff, saved, usd, verdictLabel, verdictRank } from './format.js';
import { mark } from './marks.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const categories = [...new Set(deals.map((d) => d.category))];
export const stores = [...new Set(deals.map((d) => d.store))].sort();

// Board order: strongest verdict first, then the deepest discount.
export const boardOrder = (a, b) =>
  verdictRank[a.verdict.level] - verdictRank[b.verdict.level] || percentOff(b) - percentOff(a);

const chip = (deal) =>
  `<span class="chip chip-${deal.verdict.level}">${verdictLabel[deal.verdict.level]}</span>`;

const glyph = (deal) => `<div class="glyph" aria-hidden="true">${mark(deal)}</div>`;

export function card(deal) {
  return `<article class="card">
  ${glyph(deal)}
  <div class="card-body">
    <p class="card-meta"><span class="store">${esc(deal.store)}</span> · ${esc(deal.category)}</p>
    <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${esc(deal.title)}</a></h3>
    <p class="prices"><span class="price">${usd(deal.price)}</span> <s>${usd(deal.was)}</s>
      <span class="off">-${percentOff(deal)}%</span></p>
    <p class="save">Save ${usd(saved(deal))} ${chip(deal)}</p>
    <p class="checked">Checked ${esc(checkedWhen(deal.checked))}</p>
    <p class="card-links"><a href="#/deal/${encodeURIComponent(deal.id)}">Details</a> ·
      <a href="${esc(deal.url)}" rel="noopener">See it at ${esc(deal.store)} →</a></p>
  </div>
</article>`;
}

export function heroCard(deal) {
  return `<section class="hero">
  <p class="hero-tag">★ Deal of the day</p>
  <div class="hero-main">
    ${glyph(deal)}
    <div>
      <h2><a href="#/deal/${encodeURIComponent(deal.id)}">${esc(deal.title)}</a></h2>
      <p class="prices big"><span class="price">${usd(deal.price)}</span> <s>${usd(deal.was)}</s>
        <span class="off">-${percentOff(deal)}%</span> ${chip(deal)}</p>
      <p class="hero-note">${esc(deal.verdict.note)}</p>
      <p class="checked hero-checked">At ${esc(deal.store)} · checked ${esc(checkedWhen(deal.checked))}</p>
      <p class="checked hero-source">Read in: ${esc(deal.source)}</p>
      <p class="card-links"><a class="cta" href="${esc(deal.url)}" rel="noopener">See it at ${esc(deal.store)} →</a>
        <a href="#/deal/${encodeURIComponent(deal.id)}">Full check &amp; store comparison</a></p>
    </div>
    ${heroCompare(deal)}
  </div>
</section>`;
}

// The hero deal's cross-store comparison, compact, so the cover shows the
// proof instead of the empty right half of the hero box.
function heroCompare(deal) {
  if (!deal.compare) return '';
  return `<div class="hero-compare"><h3>Same product, other stores</h3>
<table class="compare compact"><thead><tr><th>Store</th><th>Price</th><th>vs this deal</th></tr></thead><tbody>${compareRows(deal)}</tbody></table></div>`;
}

export function board(hero) {
  const catOptions = ['All categories', ...categories]
    .map((c) => `<option${c === 'All categories' ? ' selected' : ''}>${esc(c)}</option>`).join('');
  const storeOptions = ['All stores', ...stores]
    .map((s) => `<option${s === 'All stores' ? ' selected' : ''}>${esc(s)}</option>`).join('');
  return `${hero ? heroCard(hero) : ''}
<section class="toolbar" aria-label="Find a deal">
  <label class="search">Search <input id="q" type="search" placeholder="headphones, TV, LEGO…"></label>
  <label>Category <select id="f-cat">${catOptions}</select></label>
  <label>Store <select id="f-store">${storeOptions}</select></label>
  <label>Discount <select id="f-off">
    <option value="0" selected>Any discount</option>
    <option value="30">30% off or more</option>
    <option value="50">50% off or more</option>
  </select></label>
  <label>Sort <select id="f-sort">
    <option value="best" selected>Best deals first</option>
    <option value="off">Biggest % off</option>
    <option value="save">Biggest $ saving</option>
    <option value="cheap">Lowest price</option>
  </select></label>
</section>
<p id="count" class="count" role="status"></p>
<div id="grid" class="grid"></div>`;
}

export function grid(shown) {
  if (shown.length === 0) {
    return '<p class="empty">No deal matches that search yet — try a shorter word, or clear a filter.</p>';
  }
  return shown.map(card).join('');
}

function compareRows(deal) {
  return [...deal.compare]
    .sort((a, b) => a.price - b.price)
    .map((c) => {
      if (c.store === deal.store) return `<tr class="here"><td>${esc(c.store)}</td><td>${usd(c.price)}</td><td>this listing</td></tr>`;
      const diff = c.price - deal.price;
      const vs = diff === 0 ? '+$0' : diff > 0 ? `+${usd(diff)}` : `-${usd(-diff)}`;
      return `<tr><td>${esc(c.store)}</td><td>${usd(c.price)}</td><td>${vs}</td></tr>`;
    })
    .join('');
}

function compareTable(deal) {
  if (!deal.compare) return '';
  return `<h2>Same product, other stores</h2>
<table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Against this deal</th></tr></thead><tbody>${compareRows(deal)}</tbody></table>`;
}

// Up to three more deals from the same category, best first, so a deal page
// ends with somewhere to go instead of empty space.
function moreLike(deal) {
  const more = deals
    .filter((d) => d.category === deal.category && d.id !== deal.id)
    .sort(boardOrder)
    .slice(0, 3);
  if (more.length === 0) return '';
  return `<section class="more"><h2>More ${esc(deal.category)} deals</h2>
<div class="grid">${more.map(card).join('')}</div></section>`;
}

export function dealPage(deal) {
  return `<p class="back"><a href="#/">← All deals</a></p>
<article class="deal-page">
  <div class="deal-layout">
    <div class="deal-main">
      ${glyph(deal)}
      <h1>${esc(deal.title)}</h1>
      <p class="prices big"><span class="price">${usd(deal.price)}</span> <s>${usd(deal.was)}</s>
        <span class="off">-${percentOff(deal)}% — save ${usd(saved(deal))}</span></p>
      <p class="verdict-line">${chip(deal)} <span>${esc(deal.verdict.note)}</span></p>
      <p><a class="cta" href="${esc(deal.url)}" rel="noopener">See it at ${esc(deal.store)} →</a></p>
      <aside class="price-check">
        <h2>Price check</h2>
        <p>Checked <strong>${esc(checkedWhen(deal.checked))}</strong> — read in ${esc(deal.source)}.</p>
        <p>Prices can change or sell out; confirm the price at the store before you pay.</p>
      </aside>
    </div>
    <div class="deal-side">
      ${compareTable(deal)}
      <dl class="facts">
        <dt>Store</dt><dd>${esc(deal.store)}</dd>
        <dt>Category</dt><dd>${esc(deal.category)}</dd>
        <dt>Sale price</dt><dd>${usd(deal.price)} (usually ${usd(deal.was)})</dd>
        <dt>Price checked</dt><dd>${esc(checkedWhen(deal.checked))}</dd>
        <dt>Read in</dt><dd>${esc(deal.source)}</dd>
      </dl>
    </div>
  </div>
  ${moreLike(deal)}
</article>`;
}

export function howPage() {
  return `<p class="back"><a href="#/">← All deals</a></p>
<article class="how">
  <h1>How these deals were checked</h1>
  <p>Every deal on this board was found and read by a person-checked process on
  <strong>Sat 28 Nov 2026 (UTC)</strong>: the price was read at the store itself, or in a named
  deals source that names the store, and each listing says which and when. Nothing is listed
  that no store or source showed, and no price is copied from another deal site’s say-so alone —
  the hero deals were confirmed by two or three independent trackers.</p>
  <h2>What the verdicts mean</h2>
  <dl class="facts">
    <dt>${verdictLabel.low}</dt><dd>A tracker recorded this price as the lowest seen for the
    product — the note on the deal says who recorded it.</dd>
    <dt>${verdictLabel.strong}</dt><dd>A deep cut (usually 40% or more) confirmed by more than
    one tracker, or checked live on the store’s own page on Black Friday.</dd>
    <dt>${verdictLabel.fair}</dt><dd>A real discount, but a modest one — worth it if you need
    the thing, not a once-a-year steal. A big percentage off a price nobody really charged is
    marked Fair, never Real.</dd>
  </dl>
  <h2>Before you buy</h2>
  <p>Prices were checked on the morning of Sat 28 Nov 2026 (UTC) and can change or sell out —
  Best Buy’s doorbusters were announced to end that Saturday. The store link on each deal opens
  the product at its store, so you can confirm the price before you pay.</p>
</article>`;
}

export function missingPage() {
  return `<p class="back"><a href="#/">← All deals</a></p>
<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all ${deals.length} deals</a>.</p>`;
}
