'use strict';
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
function closeMenu() {
 nav.classList.remove('open');
 menu.setAttribute('aria-expanded', 'false');
 menu.setAttribute('aria-label', 'Open navigation');
}
menu.addEventListener('click', () => {
 const open = menu.getAttribute('aria-expanded') !== 'true';
 nav.classList.toggle('open', open);
 menu.setAttribute('aria-expanded', String(open));
 menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
const progress = document.querySelector('.scroll-progress');
let pending = false;
function updateProgress() {
 const total = document.documentElement.scrollHeight - innerHeight;
 progress.style.width = `${total > 0 ? scrollY / total * 100 : 0}%`;
 pending = false;
}
addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(updateProgress); } }, {passive:true});
addEventListener('resize', updateProgress);
updateProgress();
