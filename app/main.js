// DealHunt's router and board wiring. Hash routes:
//   #/            the board: hero deal, working search + filters, the card grid
//   #/deal/<id>   one deal, with its cross-store comparison when there is one
//   #/how         how the deals were checked, and what the verdicts mean
// The deals live in data.js, so the site needs no network to show them; each deal
// links out to its store. window.__shotReady is false while a page renders and true
// once it is on screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { percentOff, saved } from './format.js';
import { board, boardOrder, dealPage, grid, howPage, missingPage } from './views.js';

const app = document.getElementById('app');
const hero = deals.find((d) => d.hero) ?? deals[0];

const state = { q: '', cat: 'All categories', store: 'All stores', off: 0, sort: 'best' };

function shownDeals() {
  const q = state.q.trim().toLowerCase();
  const shown = deals.filter(
    (d) =>
      (state.cat === 'All categories' || d.category === state.cat) &&
      (state.store === 'All stores' || d.store === state.store) &&
      percentOff(d) >= state.off &&
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  const by = {
    best: boardOrder,
    off: (a, b) => percentOff(b) - percentOff(a),
    save: (a, b) => saved(b) - saved(a),
    cheap: (a, b) => a.price - b.price,
  }[state.sort];
  return shown.sort(by);
}

function paintGrid() {
  const shown = shownDeals();
  document.getElementById('grid').innerHTML = grid(shown);
  document.getElementById('count').textContent =
    `Showing ${shown.length} of ${deals.length} checked deals`;
}

function wireBoard() {
  const on = (id, key, parse = (v) => v) => {
    document.getElementById(id).addEventListener('input', (e) => {
      state[key] = parse(e.target.value);
      paintGrid();
    });
  };
  on('q', 'q');
  on('f-cat', 'cat');
  on('f-store', 'store');
  on('f-off', 'off', Number);
  on('f-sort', 'sort');
  paintGrid();
}

function render() {
  window.__shotReady = false;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | DealHunt`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else if (location.hash.startsWith('#/how')) {
    document.title = 'How the deals were checked | DealHunt';
    app.innerHTML = howPage();
  } else {
    document.title = 'DealHunt — Black Friday deals, checked';
    app.innerHTML = board(hero);
    wireBoard();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
