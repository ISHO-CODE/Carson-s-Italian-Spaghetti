/* Reservation form: validates details against opening hours */
const form = $('#reserve-form');
const pad = n => String(n).padStart(2, '0');
const now = new Date();
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
form.elements.date.min = today;

// Carry over the order built on the menu page
const items = Object.values(MENU).flat();
const chosen = Object.entries(store.get('cis-order', {}))
  .map(([id, q]) => { const i = items.find(x => x.id === id); return i && `${q} x ${i.name}`; }).filter(Boolean);
if (chosen.length) form.elements.request.value = 'Pre-order: ' + chosen.join(', ');

form.addEventListener('submit', e => {
  e.preventDefault();
  const f = form.elements;
  $('#reserve-ok').hidden = true;
  const ok = validate(form, {
    gname: need(2, 'your name'),
    phone: isPhone,
    date: v => !v ? 'Please choose a date.' : v < today ? 'The date cannot be in the past.' : '',
    time: v => {
      if (!v) return 'Please choose a time.';
      if (!f.date.value) return '';
      const [o, c] = HOURS[new Date(f.date.value + 'T00:00:00Z').getUTCDay()];
      const [h, m] = v.split(':').map(Number);
      const t = h * 60 + m;
      if (f.date.value === today && t <= now.getHours() * 60 + now.getMinutes()) return 'That time has already passed today.';
      return t >= o && t <= c - 30 ? '' : `Choose a time from ${clock(o)} to ${clock(c - 30)} on that day.`;
    },
    people: v => /^\d+$/.test(v) && +v >= 1 && +v <= 12 ? '' : 'Enter a number from 1 to 12.',
    request: () => ''
  });
  if (!ok) return;
  const details = `Name: ${f.gname.value}\nPhone: ${f.phone.value}\nDate: ${f.date.value}\nTime: ${f.time.value}\nPeople: ${f.people.value}\nRequest: ${f.request.value}`;
  const name = f.gname.value.trim();
  const fields = { name, phone: f.phone.value, date: f.date.value, time: f.time.value, people: f.people.value, request: f.request.value };
  sendForm(form, $('#reserve-ok'), FORMSPREE.reservation, fields,
    `Thank you, ${name}. Your reservation request has been sent. We will contact you to confirm.`,
    'Table reservation from ' + name, details);
});
