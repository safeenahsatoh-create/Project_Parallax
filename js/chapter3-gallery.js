/* Chapter 3, scene 3.1 — prev / next gallery inside the paper frame.
   Buttons, dots, arrow keys and swipe. Each slide keeps its own "tap to read the label" plaque
   (the page's existing .obj logic opens it). Clicking a gallery control also closes an open plaque
   through the page's own "click outside" handler. */
(() => {
  'use strict';
  const gal = document.querySelector('.gal');
  if (!gal) return;
  const track = gal.querySelector('.gal-track');
  const slides = [...gal.querySelectorAll('.gal-slide')];
  const foot = gal.parentElement.querySelector('.gal-foot');
  const dots = [...foot.querySelectorAll('.gal-dots button')];
  const caps = [...foot.querySelectorAll('.cap')];
  const n = slides.length;
  let i = 0;

  function go(k) {
    i = (k + n) % n;
    track.style.transform = `translateX(${-i * 100}%)`;
    slides.forEach((s, j) => { s.inert = j !== i; s.setAttribute('aria-hidden', j === i ? 'false' : 'true'); });
    dots.forEach((d, j) => d.setAttribute('aria-current', j === i ? 'true' : 'false'));
    caps.forEach((c, j) => c.classList.toggle('on', j === i));
  }

  gal.querySelector('.sl-btn.prev').addEventListener('click', () => go(i - 1));
  gal.querySelector('.sl-btn.next').addEventListener('click', () => go(i + 1));
  dots.forEach((d, j) => d.addEventListener('click', () => go(j)));

  gal.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { go(i - 1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { go(i + 1); e.preventDefault(); }
  });

  // swipe: a horizontal drag moves the slide, and does not count as a tap on the picture
  const view = gal.querySelector('.gal-view');
  let x0 = null, y0 = 0, swiped = false;
  view.addEventListener('pointerdown', e => { if (e.target.closest('.sl-btn')) return; x0 = e.clientX; y0 = e.clientY; swiped = false; });
  view.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; go(i + (dx < 0 ? 1 : -1)); }
  });
  view.addEventListener('pointercancel', () => { x0 = null; });
  view.addEventListener('click', e => { if (swiped) { e.stopPropagation(); e.preventDefault(); swiped = false; } }, true);

  go(0);
})();
