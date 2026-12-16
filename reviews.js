/* Customer reviews: star rating, validation, average score, filtering */
const form = $('#review-form');
let reviews = store.get('cis-reviews', []);
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);

function render() {
  const filter = +$('#filter').value;
  const list = reviews.filter(r => !filter || r.rating === filter);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  $('#avg').textContent = reviews.length ? avg.toFixed(1) : '–';
  $('#avg-stars').textContent = stars(Math.round(avg));
  $('#total').textContent = `${reviews.length} review(s)`;
  $('#bars').replaceChildren(...[5, 4, 3, 2, 1].map(n => {
    const c = reviews.filter(r => r.rating === n).length;
    const row = document.createElement('div');
    row.className = 'bar';
    row.innerHTML = `<span>${n} ★</span><i><b style="width:${reviews.length ? c / reviews.length * 100 : 0}%"></b></i><span>${c}</span>`;
    return row;
  }));
  const box = $('#review-list');
  box.replaceChildren(...list.map(r => {
    // textContent keeps anything a visitor types from running as code
    const a = document.createElement('article');
    a.className = 'review';
    [['div', 'stars', stars(r.rating)], ['p', '', r.text], ['small', '', `${r.name} · ${r.date}${r.dish ? ' · ' + r.dish : ''}`]]
      .forEach(([tag, cls, text]) => { const el = document.createElement(tag); el.className = cls; el.textContent = text; a.append(el); });
    return a;
  }));
  if (!list.length) box.innerHTML = `<p class="empty">${reviews.length ? 'No reviews with this rating yet.' : 'No reviews yet. Be the first to share your visit!'}</p>`;
}

$('#dish').append(...MENU.mains.concat(MENU.starters, MENU.desserts).map(i => new Option(i.name)));
$('#review-text').addEventListener('input', e => $('#chars').textContent = `${e.target.value.length}/300`);
form.addEventListener('submit', e => {
  e.preventDefault();
  $('#review-ok').hidden = true;
  const ok = validate(form, { rname: need(2, 'your name'), 'review-text': need(10, 'your review') });
  const picked = form.querySelector('input[name=rating]:checked');
  $('#rating-error').textContent = picked ? '' : 'Please choose a star rating.';
  if (!ok || !picked) return;
  reviews.unshift({ name: form.elements.rname.value.trim(), rating: +picked.value, dish: form.elements.dish.value,
    text: form.elements['review-text'].value.trim(), date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) });
  store.set('cis-reviews', reviews);
  form.reset();
  $('#chars').textContent = '0/300';
  $('#review-ok').hidden = false;
  render();
});
$('#filter').addEventListener('change', render);
render();
