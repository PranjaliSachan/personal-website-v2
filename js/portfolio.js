'use strict';
// Preserve section URLs shared by the previous version of the portfolio.
const legacySections = {'#live-websites':'#work', '#project':'#work', '#edu-work':'#experience', '#articles':'#notes'};
if (legacySections[location.hash]) {
 const currentHash = legacySections[location.hash];
 history.replaceState(null, '', currentHash);
 requestAnimationFrame(() => document.querySelector(currentHash)?.scrollIntoView());
}
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Open navigation'); }
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation'); });
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
const filters = document.querySelectorAll('[data-filter]');
filters.forEach(button => button.addEventListener('click', () => {
 filters.forEach(filter => { filter.classList.toggle('active', filter === button); filter.setAttribute('aria-pressed', String(filter === button)); });
 let count = 0;
 document.querySelectorAll('.work-card').forEach(card => { const visible = button.dataset.filter === 'All' || card.dataset.category === button.dataset.filter; card.hidden = !visible; if (visible) count++; });
 document.querySelector('#work-count').textContent = `${count} selected projects`;
}));
const progress = document.querySelector('.scroll-progress');
let scrollPending = false;
function updateProgress() { const total = document.documentElement.scrollHeight - innerHeight; progress.style.width = `${total > 0 ? scrollY / total * 100 : 0}%`; scrollPending = false; }
addEventListener('scroll', () => { if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateProgress); } }, {passive:true});
addEventListener('resize', updateProgress); updateProgress();
if ('IntersectionObserver' in window) {
 const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) { nav.querySelectorAll('a').forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`)); } }); }, {rootMargin:'-15% 0px -55% 0px'});
 document.querySelectorAll('main > section[id]').forEach(section => observer.observe(section));
}
const dialog = document.querySelector('.project-dialog');
const content = document.querySelector('#dialog-content');
let returnFocus;
let projectData;
function openDialog(trigger) { returnFocus = trigger; dialog.showModal(); document.body.classList.add('dialog-open'); }
function closeDialog() { dialog.close(); }
dialog.querySelector('.dialog-close').addEventListener('click', closeDialog);
dialog.addEventListener('click', event => { if (event.target === dialog) { const bounds = dialog.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog(); } });
dialog.addEventListener('close', () => { const video = content.querySelector('video'); if (video) { video.pause(); video.removeAttribute('src'); video.load(); } content.replaceChildren(); document.body.classList.remove('dialog-open'); returnFocus?.focus(); });
function element(tag, text, className) { const el = document.createElement(tag); if (text) el.textContent = text; if (className) el.className = className; return el; }
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', async () => {
 try {
  if (!projectData) { const response = await fetch('js/project-data.json'); if (!response.ok) throw new Error('Project data unavailable'); projectData = await response.json(); }
  const project = projectData[Number(button.dataset.project)];
  content.replaceChildren();
  const image = element('img'); image.src = `images/project/${project.image}`; image.alt = `${project.name} website preview`;
  const title = element('h2', project.name); title.id = 'dialog-title';
  const visit = element('a', 'Visit website', 'button button-dark'); visit.href = project.url; visit.target = '_blank'; visit.rel = 'noopener';
  const links = element('div', '', 'dialog-links'); links.append(visit);
  content.append(image, title, element('p', project.stack, 'dialog-stack'), element('p', project.detail), links);
  document.querySelector('#dialog-type').textContent = 'PROJECT NOTES'; openDialog(button);
 } catch (error) { content.replaceChildren(); const title = element('h2', 'Project details unavailable'); title.id = 'dialog-title'; content.append(title, element('p', 'Please use the project title on the page to visit the website directly.')); openDialog(button); }
}));
document.querySelectorAll('[data-demo]').forEach(button => button.addEventListener('click', () => {
 content.replaceChildren(); const video = element('video'); video.src = button.dataset.demo; video.controls = true; video.playsInline = true; video.preload = 'metadata';
 const title = element('h2', button.dataset.title); title.id = 'dialog-title'; content.append(video, title, element('p', button.dataset.stack), element('p', 'Select play to watch the project walkthrough.'));
 video.addEventListener('error', () => { const fallback = element('a', 'Open the original video', 'underlined-link'); fallback.href = button.dataset.demo; fallback.target = '_blank'; fallback.rel = 'noopener'; content.append(fallback); }, {once:true});
 document.querySelector('#dialog-type').textContent = 'FROM THE DEVELOPMENT PLAYGROUND'; openDialog(button);
}));
document.querySelector('.copy-email').addEventListener('click', async () => {
 const status = document.querySelector('.copy-status');
 try { await navigator.clipboard.writeText('pranjalisachan98@gmail.com'); status.textContent = 'Copied!'; } catch { status.textContent = 'Copy this address: pranjalisachan98@gmail.com'; }
});
const form = document.querySelector('form');
const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
if (localPreview) document.querySelector('.form-note').textContent = 'Local preview · use email to get in touch.';
form.addEventListener('submit', async event => {
 event.preventDefault(); const status = form.querySelector('.form-status');
 if (localPreview) { status.textContent = 'This is a local preview, so messages aren’t sent here. Please use the email link to get in touch.'; return; }
 const submit = form.querySelector('[type="submit"]'); submit.disabled = true; status.textContent = 'Sending your message…';
 try { const response = await fetch('/', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body:new URLSearchParams(new FormData(form)).toString()}); if (!response.ok) throw new Error('Submission failed'); location.assign('/success.html'); }
 catch { status.textContent = 'Your message couldn’t be sent. Please try again or use the email link.'; submit.disabled = false; }
});


const portraitButton = document.querySelector('.portrait-button');
const portraitGreeting = document.querySelector('#portrait-greeting');
let portraitHovered = false;
let portraitFocused = false;
let portraitTouchVisible = false;
let portraitTouchTimer;
function updatePortraitGreeting() {
  const show = portraitHovered || portraitFocused || portraitTouchVisible;
  portraitGreeting.hidden = !show;
  portraitButton.setAttribute('aria-expanded', String(show));
}
portraitButton.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'touch') { portraitHovered = true; updatePortraitGreeting(); }
});
portraitButton.addEventListener('pointerleave', () => {
  portraitHovered = false;
  portraitTouchVisible = false;
  clearTimeout(portraitTouchTimer);
  updatePortraitGreeting();
});
portraitButton.addEventListener('focus', () => {
  portraitFocused = portraitButton.matches(':focus-visible');
  updatePortraitGreeting();
});
portraitButton.addEventListener('blur', () => {
  portraitFocused = false; portraitTouchVisible = false;
  clearTimeout(portraitTouchTimer);
  updatePortraitGreeting();
});
portraitButton.addEventListener('click', event => {
  if (window.matchMedia('(hover: none)').matches && event.detail > 0) {
    portraitTouchVisible = !portraitTouchVisible;
    clearTimeout(portraitTouchTimer);
    updatePortraitGreeting();
    if (portraitTouchVisible) portraitTouchTimer = setTimeout(() => {
      portraitTouchVisible = false; updatePortraitGreeting();
    }, 2200);
  }
});
portraitButton.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    portraitHovered = false; portraitFocused = false; portraitTouchVisible = false;
    clearTimeout(portraitTouchTimer);
    updatePortraitGreeting();
  }
});

// Restrict the native image menu and dragging only within the portrait.
portraitButton.addEventListener('contextmenu', event => event.preventDefault());
portraitButton.addEventListener('dragstart', event => event.preventDefault());
