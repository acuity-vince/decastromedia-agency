const navigation = document.getElementById('navigation');
const toggle = document.querySelector('.nav-toggle');
const header = toggle.closest('header');
const mobile = matchMedia('(max-width: 900px)');

function setNavigation(open) {
  navigation.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (!open) {
    navigation.querySelectorAll('details[open]').forEach(menu => {
      menu.open = false;
    });
  }
}

toggle.addEventListener('click', () => setNavigation(!navigation.classList.contains('open')));
mobile.addEventListener('change', () => setNavigation(false));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setNavigation(false);
});
document.addEventListener('click', event => {
  if (!header.contains(event.target) && navigation.classList.contains('open')) setNavigation(false);
});
header.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const openMenu = navigation.querySelector('details[open]');
  if (openMenu) {
    openMenu.open = false;
    openMenu.querySelector('summary').focus();
  } else if (navigation.classList.contains('open')) {
    setNavigation(false);
    toggle.focus();
  }
});
