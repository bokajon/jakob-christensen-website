document.querySelectorAll('[data-contact-popover]').forEach((wrap) => {
  const trigger = wrap.querySelector('[data-act="mail"]');
  const card = wrap.querySelector('.contact-copied');
  const status = card.querySelector('[role="status"]');
  const address = trigger.getAttribute('href').slice('mailto:'.length);
  let timer;

  function close() {
    clearTimeout(timer);
    wrap.classList.remove('is-copied');
    trigger.setAttribute('aria-expanded', 'false');
  }

  function hide() {
    if (card.matches(':hover') || card.contains(document.activeElement)) {
      timer = setTimeout(hide, 800);
      return;
    }
    close();
  }

  function scheduleHide(delay) {
    clearTimeout(timer);
    timer = setTimeout(hide, delay);
  }

  function show(copied) {
    wrap.classList.add('is-copied');
    trigger.setAttribute('aria-expanded', 'true');
    status.classList.toggle('is-ok', copied);
    status.textContent = copied ? 'Email copied' : address;
    scheduleHide(4000);
  }

  card.addEventListener('mouseleave', () => scheduleHide(1200));
  card.addEventListener('focusout', () => scheduleHide(1200));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !wrap.classList.contains('is-copied')) return;
    if (card.contains(document.activeElement)) trigger.focus();
    close();
  });

  trigger.addEventListener('click', async (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(address);
        show(true);
        return;
      } catch {
        // Try the clipboard API supported by older browsers.
      }
    }

    const field = document.createElement('textarea');
    field.value = address;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      // The popover makes the address selectable when copying is unavailable.
    }
    field.remove();
    trigger.focus({ preventScroll: true });
    show(copied);
  });
});
