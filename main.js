/* Shared behaviour for every page */

// ===== FORMSPREE: replace YOUR_..._ID with the form IDs from your formspree.io account =====
const FORMSPREE = {
  contact: 'https://formspree.io/f/YOUR_CONTACT_ID',
  reservation: 'https://formspree.io/f/YOUR_RESERVATION_ID',
  order: 'https://formspree.io/f/YOUR_ORDER_ID'
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

// Mobile navigation
const menuBtn = $('.menu-btn');
menuBtn.addEventListener('click', () => {
  const open = $('nav').classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? '✕' : '☰';
});

// Back to top
const top_ = $('.to-top');
window.addEventListener('scroll', () => top_.classList.toggle('show', window.scrollY > 500));
top_.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Opening hours in minutes after midnight, Sunday first (Freetown time = UTC)
const HOURS = [[720, 1200], [660, 1260], [660, 1260], [660, 1260], [660, 1260], [660, 1350], [660, 1350]];
const clock = m => `${(Math.floor(m / 60) % 12) || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
const status = $('#open-status');
if (status) {
  const now = new Date();
  const [o, c] = HOURS[now.getUTCDay()];
  const m = now.getUTCHours() * 60 + now.getUTCMinutes();
  const open = m >= o && m < c;
  status.textContent = open ? `Open now · closes ${clock(c)}`
    : m < o ? `Closed · opens today at ${clock(o)}` : 'Closed · opens again tomorrow';
  status.classList.add(open ? 'is-open' : 'is-closed');
}

// Reusable form validation: each rule returns an error message or ''
function validate(form, rules) {
  let first = null;
  Object.entries(rules).forEach(([id, rule]) => {
    const field = form.elements[id];
    const msg = rule(field.value.trim());
    $('#' + id + '-error').textContent = msg;
    field.setAttribute('aria-invalid', !!msg);
    if (msg && !first) first = field;
  });
  if (first) first.focus();
  return !first;
}
const need = (min, label) => v => v.length >= min ? '' : `Please enter ${label} (at least ${min} characters).`;
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address.';
const isPhone = v => /^\+?[\d\s-]{8,16}$/.test(v) ? '' : 'Please enter a valid phone number (8–16 digits).';
const mail = (subject, body) => `mailto:carsonsitalian@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
function success(el, text, href) {
  el.textContent = text + ' ';
  const a = document.createElement('a');
  a.href = href; a.textContent = 'Send it to us by email';
  el.append(a);
  el.hidden = false;
}

// Sends a validated form to Formspree. Until an ID is added, or if sending fails, offers an email link.
async function sendForm(form, el, url, fields, sentText, subject, body) {
  el.classList.remove('failed');
  if (url.includes('YOUR_')) { success(el, 'Your details are ready.', mail(subject, body)); return false; }
  const data = new FormData();
  Object.entries({ ...fields, _subject: subject }).forEach(([k, v]) => data.append(k, v));
  const button = form.querySelector('[type="submit"]');
  const label = button.textContent;
  button.disabled = true;
  button.textContent = 'Sending...';
  try {
    const reply = await fetch(url, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
    if (!reply.ok) throw new Error(reply.status);
    form.reset();
    el.textContent = sentText;
    el.hidden = false;
    return true;
  } catch (e) {
    el.classList.add('failed');
    success(el, 'Sorry, that could not be sent.', mail(subject, body));
    return false;
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
}
