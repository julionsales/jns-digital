(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // 1) Logo se monta conforme o scroll, depois sai e revela o site.
  const story = document.createElement('div');
  story.className = 'story-logo';
  story.setAttribute('aria-hidden', 'true');
  story.innerHTML = '<img src="brand-emblem.jpg" alt=""><div class="story-word">JNS<span>.</span> Digital</div>';
  document.body.prepend(story);
  const logoImg = story.querySelector('img');
  const word = story.querySelector('.story-word');
  const intro = gsap.timeline({
    scrollTrigger: { trigger: document.body, start: 'top top', end: '+=140%', scrub: 1, pin: false }
  });
  intro
    .fromTo(logoImg, { clipPath: 'inset(50% 50% 50% 50%)', scale: .7, rotate: -6 },
      { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, rotate: 0, ease: 'power2.out', duration: 1 })
    .to(word, { opacity: 1, y: -10, duration: .4 }, '-=.3')
    .to(story, { opacity: 0, scale: 1.06, duration: .5, onComplete: () => story.remove() });

  // 2) Cada seção entra flutuando, sai apagando e encolhendo (pisca e volta).
  gsap.utils.toArray('section').forEach(sec => {
    gsap.fromTo(sec, { opacity: .25, scale: .965, y: 60 },
      { opacity: 1, scale: 1, y: 0, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top 92%', end: 'top 38%', scrub: 1 } });
    gsap.to(sec, { opacity: .35, scale: .975, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'bottom 62%', end: 'bottom 8%', scrub: 1 } });
  });

  // 3) Cards e painéis flutuam e chegam um a um.
  gsap.utils.toArray('.solution-card,.demo-preview,.gov-panel,.problem-row,.sector-grid>div,.method-grid article,.brand-principles article')
    .forEach((el, i) => {
      gsap.fromTo(el, { opacity: 0, y: 70, rotateX: 10 },
        { opacity: 1, y: 0, rotateX: 0, ease: 'power3.out', duration: .9, delay: (i % 4) * .07,
          scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none reverse' } });
    });

  // 4) Títulos deslizam de lados alternados.
  gsap.utils.toArray('.section-title').forEach((el, i) => {
    gsap.fromTo(el, { opacity: 0, x: i % 2 ? 70 : -70 },
      { opacity: 1, x: 0, ease: 'power3.out', duration: 1,
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' } });
  });

  // 5) Painel principal gira conforme a rolagem do hero.
  const dash = document.querySelector('.hero .dashboard');
  if (dash) {
    gsap.fromTo(dash, { rotateY: -14, rotateX: 7, y: 30 },
      { rotateY: 0, rotateX: 0, y: -16, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
  }
})();
