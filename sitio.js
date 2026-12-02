const menu = document.querySelector('#menu');
const toggle = document.querySelector('#menu-toggle');
document.documentElement.classList.add('js');

function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
toggle.parentElement.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !menu.classList.contains('open')) return;
  setMenu(false);
  toggle.focus();
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -5% 0px' });

  for (const element of document.querySelectorAll('[data-reveal]')) {
    observer.observe(element);
  }
}

const dialog = document.querySelector('#consulta');
for (const link of document.querySelectorAll('[data-consulta]')) {
  link.addEventListener('click', event => {
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    const topic = link.dataset.consulta;
    const message = topic
      ? 'Buen día. Deseo realizar una consulta sobre ' + topic + '.'
      : 'Buen día. Deseo solicitar una cita de asesoría jurídica.';
    for (const option of dialog.querySelectorAll('[data-linea]')) {
      option.href = 'https://wa.me/' + option.dataset.linea + '?text=' + encodeURIComponent(message);
    }
    dialog.showModal();
  });
}
