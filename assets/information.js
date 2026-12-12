const header = document.querySelector('.site-header');
const navigation = document.getElementById('navigation');
const toggle = document.querySelector('.nav-toggle');
const dropdown = document.querySelector('.service-menu');
const mobile = matchMedia('(max-width: 900px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function setNavigation(open) {
  navigation.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (!open) dropdown.open = false;
}
toggle.addEventListener('click', () => setNavigation(!navigation.classList.contains('open')));
mobile.addEventListener('change', () => setNavigation(false));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setNavigation(false);
});
document.addEventListener('click', event => {
  if (!header.contains(event.target)) setNavigation(false);
});
header.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (dropdown.open) {
    dropdown.open = false;
    dropdown.querySelector('summary').focus();
  } else if (navigation.classList.contains('open')) {
    setNavigation(false);
    toggle.focus();
  }
});
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 30);
}
updateHeader();
window.addEventListener('scroll', updateHeader, {passive:true});


