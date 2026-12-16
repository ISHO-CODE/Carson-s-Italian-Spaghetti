/* Order Online: browse the menu, fill a basket, choose a delivery area and send the order */
const DELIVERY = {
  // Edit areas, fees and limits here (all amounts in new leones, NLe)
  zones: [
    { name: 'Wilkinson Road, Aberdeen, Lumley, Murray Town', fee: 30 },
    { name: 'Central Freetown, Brookfields, Hill Station, Congo Cross', fee: 45 },
    { name: 'East End: Kissy, Wellington, Calaba Town', fee: 60 },
    { name: 'Goderich, Juba, Hastings, Regent', fee: 80 }
  ],
  minOrder: 150,      // smallest basket we deliver
  freeOver: 1200      // delivery is free from this amount
};
const money = n => 'NLe ' + n.toLocaleString('en-US');
const TITLES = { starters: 'Starters', mains: 'Mains', desserts: 'Desserts', wine: 'Alcoholic Wine', spirits: 'Other Alcoholic Beverages', soft: 'Non-Alcoholic Beverages' };
const everything = Object.values(MENU).flat();
const root = $('#dlv-root');
const form = $('#dlv-form');
let cat = 'mains';
let cart = store.get('cis-order', {});     // same basket as the Menu page

const lines = () => Object.entries(cart).map(([id, q]) => [everything.find(i => i.id === id), q]).filter(x => x[0]);
const subtotal = () => lines().reduce((s, [i, q]) => s + i.price * q, 0);
const zone = () => DELIVERY.zones[form.elements.darea.selectedIndex - 1];
const feeFor = sub => { const z = zone(); return !z ? null : sub >= DELIVERY.freeOver ? 0 : z.fee; };
const hasAlcohol = () => lines().some(([i]) => MENU.wine.includes(i) || MENU.spirits.includes(i));

function card(i) {
  return `<article class="dish">
    <div class="photo"><img data-item="${i.id}" loading="lazy" width="500" height="320" alt="">
      <a class="credit" target="_blank" rel="noopener" hidden>Photo credit</a></div>
    <div class="dish-body"><h3>${i.name}</h3><p>${i.desc}</p>
      <div class="dish-foot"><span class="price">${money(i.price)}</span>
      <button type="button" class="add" data-oadd="${i.id}" aria-label="Add ${i.name} to basket">+ Add</button></div></div></article>`;
}

function renderList() {
  const term = $('#dsearch').value.trim().toLowerCase();
  const keys = term ? Object.keys(TITLES) : [cat];
  let count = 0;
  $('#dlv-list').innerHTML = keys.map(k => {
    const list = MENU[k].filter(i => (i.name + ' ' + i.desc).toLowerCase().includes(term));
    count += list.length;
    return list.length ? `<h2 class="group-title">${TITLES[k]} <small>${list.length} items</small></h2><div class="dish-grid">${list.map(card).join('')}</div>` : '';
  }).join('') || '<p class="empty">No items match your search.</p>';
  $('#dlv-count').textContent = term ? `${count} result(s) across the whole menu` : '';
  $$('[data-otab]').forEach(b => { const on = b.dataset.otab === cat && !term; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  Photos.load();
}

function renderBasket() {
  const rows = lines(), sub = subtotal(), qty = rows.reduce((s, [, q]) => s + q, 0), fee = feeFor(sub);
  $('#dlv-lines').innerHTML = rows.map(([i, q]) => `<li><span>${i.name}<small>${money(i.price * q)}</small></span>
    <span class="qty"><button type="button" data-oless="${i.id}" aria-label="Remove one ${i.name}">−</button>${q}<button type="button" data-oadd="${i.id}" aria-label="Add one ${i.name}">+</button></span></li>`).join('')
    || '<li class="empty">Your basket is empty. Add dishes from the menu.</li>';
  $('#dlv-subtotal').textContent = money(sub);
  $('#dlv-fee').textContent = fee === null ? 'Choose your area' : fee === 0 ? 'Free' : money(fee);
  $('#dlv-total').textContent = money(sub + (fee || 0));
  $('#dlv-hint').textContent = !rows.length ? '' : sub < DELIVERY.minOrder ? `Minimum order is ${money(DELIVERY.minOrder)}. Add ${money(DELIVERY.minOrder - sub)} more.`
    : sub < DELIVERY.freeOver ? `Spend ${money(DELIVERY.freeOver - sub)} more for free delivery.` : 'Your delivery is free.';
  $('#dlv-age-box').hidden = !hasAlcohol();
  const bar = $('#dlv-bar');
  bar.hidden = !qty;
  bar.textContent = `View basket (${qty}) · ${money(sub)}`;
  $('#dlv-basket-error').textContent = '';
  store.set('cis-order', cart);
}

// Delivery times that fit the opening hours (Freetown time = UTC)
function timeOptions() {
  const now = new Date(), day = now.getUTCDay();
  const m = now.getUTCHours() * 60 + now.getUTCMinutes();
  const [o, c] = HOURS[day];
  const opts = [];
  if (m >= o && m + 60 <= c) opts.push(['asap', 'As soon as possible (about 45–60 minutes)']);
  for (let t = Math.max(Math.ceil((m + 60) / 30) * 30, o + 30); t <= c - 30; t += 30) opts.push([clock(t), `Today at ${clock(t)}`]);
  opts.push(['tomorrow', `Tomorrow, after we open at ${clock(HOURS[(day + 1) % 7][0])}`]);
  return opts;
}
function renderTimes() {
  const keep = form.elements.dtime.value;
  const opts = timeOptions();
  form.elements.dtime.innerHTML = opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  if (opts.some(([v]) => v === keep)) form.elements.dtime.value = keep;
  const now = new Date(), [o, c] = HOURS[now.getUTCDay()], m = now.getUTCHours() * 60 + now.getUTCMinutes();
  const open = m >= o && m < c;
  const s = $('#dlv-status');
  s.textContent = open ? `Open now · orders accepted until ${clock(c - 30)}` : 'Closed now · you can order for tomorrow';
  s.className = 'dlv-status ' + (open ? 'is-open' : 'is-closed');
}

form.elements.darea.innerHTML = '<option value="">Choose your area</option>' +
  DELIVERY.zones.map(z => `<option>${z.name} (${money(z.fee)})</option>`).join('');

root.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.otab) { cat = d.otab; $('#dsearch').value = ''; renderList(); }
  if (d.oadd) { cart[d.oadd] = (cart[d.oadd] || 0) + 1; renderBasket(); }
  if (d.oless) { if (--cart[d.oless] < 1) delete cart[d.oless]; renderBasket(); }
  if (b.id === 'dlv-bar') $('#dlv-basket').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
$('#dsearch').addEventListener('input', renderList);
form.elements.darea.addEventListener('change', renderBasket);

form.addEventListener('submit', async e => {
  e.preventDefault();
  const f = form.elements, ok = $('#dlv-ok');
  ok.hidden = true;
  renderTimes();
  const rows = lines(), sub = subtotal();
  const basketMsg = !rows.length ? 'Please add at least one dish to your basket.'
    : sub < DELIVERY.minOrder ? `The minimum order is ${money(DELIVERY.minOrder)}.` : '';
  const valid = validate(form, {
    dname: need(2, 'your name'),
    dphone: isPhone,
    darea: v => v ? '' : 'Please choose your delivery area.',
    daddress: need(8, 'your delivery address'),
    dtime: v => v ? '' : 'Please choose a delivery time.'
  });
  const age = hasAlcohol() && !f.dage.checked;
  $('#dage-error').textContent = age ? 'Please confirm that you are 18 or older.' : '';
  $('#dlv-basket-error').textContent = basketMsg;
  if (basketMsg && valid && !age) $('#dlv-list').scrollIntoView({ behavior: 'smooth' });
  if (basketMsg || !valid || age) return;

  const fee = feeFor(sub), total = sub + fee;
  const id = 'CIS-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + String(Math.floor(Math.random() * 9000) + 1000);
  const when = f.dtime.options[f.dtime.selectedIndex].text;
  const pay = form.querySelector('input[name=dpay]:checked').value;
  const items = rows.map(([i, q]) => `${q} x ${i.name} (${money(i.price * q)})`).join('\n');
  const name = f.dname.value.trim();
  const fields = { order_id: id, name, phone: f.dphone.value.trim(), area: zone().name, address: f.daddress.value.trim(),
    delivery_time: when, payment: pay, items, subtotal: money(sub), delivery_fee: fee ? money(fee) : 'Free', total: money(total), notes: f.dnotes.value.trim() };
  const body = Object.entries(fields).map(([k, v]) => `${k.replace('_', ' ')}: ${v}`).join('\n');
  const sent = await sendForm(form, ok, FORMSPREE.order, fields,
    `Thank you, ${name}. Your order ${id} has been sent. Total ${money(total)}, ${pay.toLowerCase()}. We will call you to confirm.`,
    `Online order ${id} from ${name}`, body);
  if (sent) { cart = {}; renderBasket(); renderTimes(); }
});

// The phone version calls this when the page is shown again, to pick up changes made on the Menu page
window.loadCart = () => { cart = store.get('cis-order', {}); renderBasket(); renderTimes(); };
renderList();
renderBasket();
renderTimes();
