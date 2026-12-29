(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pre = document.createElement('div');
  pre.className = 'ref-preloader';
  pre.setAttribute('aria-hidden', 'true');
  pre.innerHTML = '<div class="ref-preloader-mark">JNS<span>.</span></div><div class="ref-preloader-line"></div>';
  if (!reduced.matches) {
    document.body.appendChild(pre);
    setTimeout(() => { pre.classList.add('done'); setTimeout(() => pre.remove(), 800); }, 1450);
  }
  const dash = document.querySelector('.hero .dashboard');
  const hero = document.querySelector('.hero');
  if (!dash || !hero) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    if (reduced.matches) return;
    const r = hero.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
    dash.style.transform = 'rotateY(' + (-9 + p * 9).toFixed(2) + 'deg) rotateX(' + (5 - p * 5).toFixed(2) + 'deg) translateY(' + (-p * 22).toFixed(1) + 'px)';
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();
