/* Contact form validation */
const form = $('#contact-form');
form.addEventListener('submit', e => {
  e.preventDefault();
  $('#contact-ok').hidden = true;
  // "name" is looked up with namedItem to read the field safely
  if (!validate(form, { name: need(2, 'your name'), email: isEmail, msg: need(10, 'a message') })) return;
  const f = form.elements;
  const name = f.namedItem('name').value.trim();
  const email = f.email.value.trim();
  const message = f.msg.value.trim();
  sendForm(form, $('#contact-ok'), FORMSPREE.contact, { name, email, message },
    `Thank you, ${name}. Your message has been sent.`,
    'Website message from ' + name, message + '\n\n' + email);
});
