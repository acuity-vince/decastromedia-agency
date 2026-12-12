// The form's normal POST remains available if JavaScript is disabled.
(() => {
  if (!window.fetch || !window.AbortController || !window.FormData) return;
  for (const form of document.querySelectorAll('form[data-enquiry]')) {
    const button = form.querySelector('button[type="submit"]');
    const label = button.querySelector('span');
    const status = form.querySelector('[role="status"]');
    const fields = [...form.querySelectorAll('input, textarea, select')];
    let pending = false;
    function report(state, message) {
      status.dataset.state = state;
      status.textContent = message;
    }
    form.addEventListener('input', event => {
      event.target.setCustomValidity('');
      if (!pending) report('', '');
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (pending) return;
      for (const field of fields) {
        if (field.required && !field.value.trim()) {
          field.setCustomValidity('Please fill in this field.');
          field.reportValidity();
          return;
        }
      }
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      pending = true;
      button.disabled = true;
      label.textContent = 'Sending…';
      for (const field of fields) field.disabled = true;
      report('pending', 'Sending your message…');
      try {
        const response = await fetch(form.action, {
          method: 'POST', body: data, headers: {Accept: 'application/json'},
          credentials: 'omit', referrerPolicy: 'strict-origin', redirect: 'error',
          signal: controller.signal
        });
        if (!response.ok || (await response.json()).success !== true) {
          throw new Error('Unconfirmed submission');
        }
        form.reset();
        report('sent', 'Thank you. Your message has been submitted. We’ll reply by email.');
      } catch {
        report('error', 'We couldn’t confirm delivery. Your message is still here. Please try again or contact us directly below.');
      } finally {
        clearTimeout(timeout);
        pending = false;
        for (const field of fields) field.disabled = false;
        button.disabled = false;
        label.textContent = 'Send message';
        status.focus({preventScroll:true});
        status.scrollIntoView({block:'nearest',behavior:'instant'});
      }
    });
  }
})();
