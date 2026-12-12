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


const hero = document.querySelector('.hero');
const dots = document.querySelector('.dust');
let seed = 227;
function random() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647;
}
for (let i=0; i<270; i++) {
  const point = document.createElementNS('http://www.w3.org/2000/svg','circle');
  const angle = random()*Math.PI*2;
  const radius = Math.sqrt(random());
  point.setAttribute('cx',380+355*radius*Math.cos(angle));
  point.setAttribute('cy',320+295*radius*Math.sin(angle));
  point.setAttribute('r',random()*1.25+.3);
  point.setAttribute('opacity',random()*(1-radius*.7));
  dots.append(point);
}
hero.addEventListener('pointermove', e => {
  if (reducedMotion.matches || e.pointerType!=='mouse') return;
  const offset = (e.clientY-hero.getBoundingClientRect().top)/hero.offsetHeight-.5;
  hero.style.setProperty('--shift', (offset*32).toFixed(1)+'px');
});
hero.addEventListener('pointerleave',()=>hero.style.removeProperty('--shift'));

const jump = document.querySelector('.jump');
const toc = document.querySelector('.contents');
const links = [...toc.querySelectorAll('a')];
const chapters = links.map(a=>document.querySelector(a.hash));
const bar = document.querySelector('.reading-progress');
const guide = document.querySelector('article');
function closeIndex(){
  jump.setAttribute('aria-expanded','false');
}
jump.addEventListener('click',()=>{
  jump.setAttribute('aria-expanded',jump.getAttribute('aria-expanded')!=='true');
});
document.addEventListener('click',e=>{
  if (!jump.contains(e.target)) closeIndex();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && jump.getAttribute('aria-expanded')==='true'){
    closeIndex();
    jump.focus();
  }
});
function updateProgress(){
  const index=Math.max(0,chapters.findLastIndex(section=>section.getBoundingClientRect().top<=Math.max(165,innerHeight*.28)));
  links.forEach((a,i)=>{
    if (i===index) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  const title=links[index].lastChild.textContent;
  if(jump.firstElementChild.textContent!==title) jump.firstElementChild.textContent=title;
  const rect=guide.getBoundingClientRect();
  const amount=Math.max(0,Math.min(1,(104-rect.top)/Math.max(1,rect.height-innerHeight+104)));
  bar.style.transform='scaleX('+amount+')';
}
updateProgress();
window.addEventListener('scroll',updateProgress,{passive:true});
window.addEventListener('resize',updateProgress);
new ResizeObserver(updateProgress).observe(guide);
document.querySelectorAll('.copy').forEach(button=>{
  const label=button.querySelector('span');
  button.setAttribute('aria-label','Copy '+button.closest('.example').querySelector('.eyebrow').textContent.toLowerCase());
  let reset;
  button.addEventListener('click',async ()=>{
    const source=button.closest('.example').querySelector('.payload');
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(source.textContent);
      button.classList.add('done');
      label.textContent='Copied';
    } catch {
      const selection=window.getSelection();
      selection.selectAllChildren(source);
      label.textContent='Selected. Use Copy';
    }
    reset=setTimeout(()=>{
      button.classList.remove('done');
      label.textContent='Copy';
    },2500);
  });
});

const inputs=[...document.querySelectorAll('.calculator input')];
const result=document.querySelector('.total output');
function calculate(){
  const [count,before,after]=inputs.map(input=>{
    const value=Number(input.value);
    const unit=input.id==='count'?'':' min';
    input.closest('label').querySelector('b').textContent=value+unit;
    input.setAttribute('aria-valuetext',value+unit);
    return value;
  });
  const delta=count*(before-after);
  const minutes=Math.abs(delta);
  const h=Math.floor(minutes/60);
  const m=minutes%60;
  document.querySelector('.total span').textContent=delta<0?'Extra time per week':'Time saved per week';
  result.textContent=[h?h+' hr':'',m||!h?m+' min':''].filter(Boolean).join(' ');
}
inputs.forEach(input=>input.addEventListener('input',calculate));
calculate();
let previouslyClosed=[];
window.addEventListener('beforeprint',()=>{
  previouslyClosed=[...document.querySelectorAll('.case:not([open])')];
  previouslyClosed.forEach(d=>d.open=true);
});
window.addEventListener('afterprint',()=>previouslyClosed.forEach(d=>d.open=false));
