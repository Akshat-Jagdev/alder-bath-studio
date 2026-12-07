const form = document.querySelector('#enquiry-form');
const status = document.querySelector('#form-status');
for (const button of document.querySelectorAll('[data-service]')) button.addEventListener('click', () => {
  form.elements.service.value = button.dataset.service;
  document.querySelector('#enquire').scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  });
  form.elements.name.focus({
    preventScroll: true
  });
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('[type=submit]');
  if (button.disabled) return;
  status.textContent = '';
  for (const key of ['name', 'email', 'service', 'message']) {
    document.getElementById(key + '-error').textContent = '';
    form.elements[key].removeAttribute('aria-invalid');
  }
  const data = Object.fromEntries(new FormData(form));
  const errors = {};
  if (data.name.trim().length < 2) errors.name = 'Please enter a demo name.';
  if (!/^\S+@\S+\.\S+$/.test(data.email)) errors.email = 'Please enter a valid demo email.';
  if (!data.service) errors.service = 'Please choose a service.';
  if (data.message.trim().length < 10) errors.message = 'Please use at least 10 characters.';
  function showErrors(errors) {
    for (const [key, value] of Object.entries(errors)) {
      const field = form.elements[key];
      if (field) {
        field.setAttribute('aria-invalid', 'true');
        document.getElementById(key + '-error').textContent = value;
      }
    }
    form.querySelector('[aria-invalid]')?.focus();
  }
  if (Object.keys(errors).length) {
    showErrors(errors);
    return;
  }
  button.disabled = true;
  status.textContent = 'Saving to the local demo server…';
  try {
    const response = await fetch('/api/enquiries', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(8000)
    });
    const result = await response.json();
    if (!response.ok) {
      if (result.errors) showErrors(result.errors);
      throw Error(result.error || 'Please check the fields and try again.');
    }
    status.textContent = result.message + ' Reference ' + result.id.slice(0, 8) + '.';
    form.reset();
  } catch (error) {
    status.textContent = error.name === 'TimeoutError' ? 'The response could not be confirmed. A local record may have been saved; do not retry immediately.' : error.message === 'Failed to fetch' ? 'Could not confirm a response from the local server. Your entries are preserved.' : error.message;
  } finally {
    button.disabled = false;
  }
});
