/* Pawloaf motion (built with the brief2motion kit, MIT). Kept small on purpose (ui-ux-pro-max: 150-400 ms, transform/opacity only).
 *  On load: home headline and hero photo slide 10 px (never hidden, so LCP is not delayed); product title settles.
 *  On scroll (once): product grid and the 3 steps come in as groups.
 *  On input: filters glide (same-page View Transition); gallery swaps once the new photo is decoded (inline script);
 *   add to cart pulses the count and opens the cart drawer.
 *  Reduced motion: kit.css stops CSS transitions and every script animation below is skipped.
 */
import { reducedMotion, signal, inView } from './kit/motion-core.js';
import { reveal } from './kit/reveal.js';
import { transition } from './kit/view-transitions.js';

const OUT = 'cubic-bezier(.33, 1, .68, 1)';      // power3.out: arrives and settles
const OUT4 = 'cubic-bezier(.25, 1, .5, 1)';      // power4.out: headlines and hero media
const calm = reducedMotion();
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
// Slide in without hiding: used for above-the-fold content that may be the LCP element.
const settle = (els, { y = 14, duration = 700, each = 0, delay = 0, easing = OUT4 } = {}) => [els].flat().filter(Boolean).forEach((el, i) => el.animate(
  [{ transform: `translate3d(0,${y}px,0)` }, { transform: 'none' }], { duration, delay: delay + i * each, easing, fill: 'backwards' }));

/* ---------- same-page helpers used by the inline scripts ---------- */
// Filter: give every card a name for the length of the change, so each one glides.
window.pnFilter = (update) => {
  const cards = $$('#grid .card');
  if (calm || !('startViewTransition' in document)) return update();
  cards.forEach((c, i) => { c.style.viewTransitionName = c.style.display === 'none' ? '' : `pn-card-${i}`; });
  transition(update).then(() => cards.forEach((c) => { c.style.viewTransitionName = ''; }));
};
// Cart: one small pulse on the count, toast in slower than out.
window.pnAdded = () => {
  const t = $('#toast');
  document.getElementById('toastt').textContent = 'Added to cart';
  t.classList.add('show');
  clearTimeout(window.pnAdded.t);
  window.pnAdded.t = setTimeout(() => t.classList.remove('show'), 1700);
  if (!calm) $('#cc')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 320, easing: OUT });
};

/* ---------- entrances: few and short (ui-ux-pro-max: 150-400 ms, 1-2 moving things per view) ---------- */
if (!calm) {
  const hero = $('.hero');
  if (hero) {                                                                 // home: hero slides only, never hidden (LCP)
    settle([hero.querySelector('h1'), hero.querySelector('.hero-media')], { y: 10, duration: 400, each: 80 });
    reveal('#grid .card', { group: '#grid', y: 12, stagger: 50, duration: 350, amount: 0.02 });
    reveal('.steps .step', { group: '.steps', y: 12, stagger: 70, duration: 350 });
  }
  if ($('.info')) settle($('.info h1'), { y: 8, duration: 350 });             // product page: title settles
}
signal(calm ? 'reduced' : 'ready');
