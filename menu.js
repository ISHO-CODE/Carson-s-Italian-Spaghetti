/* Menu page: category tabs, drink sub-tabs, search, sorting and the order list */
const money = n => 'NLe ' + n.toLocaleString('en-US');
const DRINKS = { wine: 'Alcoholic Wine', spirits: 'Other Alcoholic Beverages', soft: 'Non-Alcoholic Beverages' };
const TITLES = { starters: 'Starters', mains: 'Mains', desserts: 'Desserts', ...DRINKS };
const all = Object.values(MENU).flat();
let tab = 'starters', drink = 'wine';
let order = store.get('cis-order', {});

function card(i) {
  return `<article class="dish">
    <div class="photo"><img data-item="${i.id}" loading="lazy" width="500" height="320" alt="">
      <a class="credit" target="_blank" rel="noopener" hidden>Photo credit</a></div>
    <div class="dish-body"><h3>${i.name}</h3><p>${i.desc}</p>
      <div class="dish-foot"><span class="price">${money(i.price)}</span>
      <button type="button" class="add" data-add="${i.id}" aria-label="Add ${i.name} to order">+ Add</button></div></div></article>`;
}

function render() {
  const term = $('#search').value.trim().toLowerCase();
  const sort = $('#sort').value;
  const key = tab === 'drinks' ? drink : tab;
  const keys = term ? Object.keys(TITLES) : [key];   // searching looks through the whole menu
  let count = 0;
  $('#menu-list').innerHTML = keys.map(k => {
    const list = MENU[k].filter(i => (i.name + ' ' + i.desc).toLowerCase().includes(term));
    if (sort === 'low') list.sort((a, b) => a.price - b.price);
    if (sort === 'high') list.sort((a, b) => b.price - a.price);
    count += list.length;
    return list.length ? `<h2 class="group-title">${TITLES[k]} <small>${list.length} items</small></h2>
      <div class="dish-grid">${list.map(card).join('')}</div>` : '';
  }).join('') || '<p class="empty">No items match your search.</p>';
  $('#result-count').textContent = term ? `${count} result(s) across the whole menu` : '';
  $('#drink-tabs').hidden = tab !== 'drinks' || !!term;
  $('#age-note').hidden = !(tab === 'drinks' && drink !== 'soft');
  $$('[data-tab]').forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  $$('[data-drink]').forEach(b => { const on = b.dataset.drink === drink; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  Photos.load();
}

function renderOrder() {
  const lines = Object.entries(order).map(([id, q]) => [all.find(i => i.id === id), q]).filter(x => x[0]);
  const total = lines.reduce((s, [i, q]) => s + i.price * q, 0);
  const qty = lines.reduce((s, [, q]) => s + q, 0);
  $('#order-toggle').textContent = `My Order (${qty}) · ${money(total)}`;
  $('#order-lines').innerHTML = lines.map(([i, q]) => `<li><span>${i.name}<small>${money(i.price * q)}</small></span>
    <span class="qty"><button data-less="${i.id}" aria-label="Remove one ${i.name}">−</button>${q}<button data-add="${i.id}" aria-label="Add one ${i.name}">+</button></span></li>`).join('')
    || '<li class="empty">Nothing added yet.</li>';
  $('#order-total').textContent = money(total);
  store.set('cis-order', order);
}

document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.tab) { tab = d.tab; $('#search').value = ''; history.replaceState(null, '', '#' + tab); render(); }
  if (d.drink) { drink = d.drink; render(); }
  if (d.add) { order[d.add] = (order[d.add] || 0) + 1; renderOrder(); }
  if (d.less) { if (--order[d.less] < 1) delete order[d.less]; renderOrder(); }
  if (b.id === 'order-toggle') { const p = $('#order-panel'); p.hidden = !p.hidden; b.setAttribute('aria-expanded', !p.hidden); }
  if (b.id === 'order-clear') { order = {}; renderOrder(); }
});
$('#search').addEventListener('input', render);
$('#sort').addEventListener('change', render);

function fromHash() {
  const h = location.hash.slice(1);
  if (['starters', 'mains', 'desserts', 'drinks'].includes(h)) tab = h;
  render();
}
window.addEventListener('hashchange', fromHash);
fromHash();
renderOrder();
window.syncOrder = () => { order = store.get('cis-order', {}); renderOrder(); };
