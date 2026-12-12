(() => {
  const menus = document.querySelectorAll('.guide-menu');
  function closeMenus(except) {
    for (const menu of menus) if (menu !== except) menu.open = false;
  }
  for (const menu of menus) {
    menu.addEventListener('toggle', () => {
      if (!menu.open) return;
      closeMenus(menu);
      const services = menu.closest('header')?.querySelector('.service-menu');
      if (services) services.open = false;
    });
  }
  document.addEventListener('click', event => {
    closeMenus(event.target.closest('.guide-menu > summary')?.parentElement);
  });
  document.addEventListener('focusin', event => closeMenus(event.target.closest('.guide-menu')));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const menu = document.querySelector('.guide-menu[open]');
    if (!menu) return;
    event.stopPropagation();
    event.preventDefault();
    menu.open = false;
    menu.querySelector('summary').focus();
  }, true);
  window.addEventListener('pageshow', () => closeMenus());
})();
