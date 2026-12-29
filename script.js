(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 801px) and (pointer: fine)');
  const desktopTimeline = matchMedia('(min-width: 801px)');
  const root = document.documentElement;
  const header = document.querySelector('header');
  const prog = document.querySelector('.progress');
  const glow = document.querySelector('.hero-glow');
  const contact = document.querySelector('.contact');
  const timeline = document.querySelector('.method-grid');
  const steps = [...timeline.querySelectorAll('article')];
  const clamp = (n, min, max) => Math.max(min,Math.min(max,n));
  let pending = false;
  let furthest = 0;
  let observer, counterRAF = 0;
  const animations = new Map();
  const numberFormat = places => new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: places, maximumFractionDigits: places
  });
  const counterGroups = new Map();
  const allCounters = [];
  const formatterCache = new Map();

  function updateScroll() {
    const y = window.scrollY, vh = innerHeight;
    header.classList.toggle('scrolled', y>60);
    const max = root.scrollHeight-vh;
    prog.style.transform='scaleX('+(max>0?clamp(y/max,0,1):0)+')';
    if (root.classList.contains('motion-ready') && !reduced.matches) {
      if (wide.matches) {
        if (y<vh) glow.style.setProperty('--parallax', Math.min(12,y*.025)+'px');
        const rect=contact.getBoundingClientRect();
        if(rect.top<vh && rect.bottom>0) contact.style.setProperty('--contact-parallax',clamp((vh/2-(rect.top+rect.height/2))*.035,-12,12)+'px');
      } else {
        glow.style.removeProperty('--parallax');
        contact.style.removeProperty('--contact-parallax');
      }
      const rect=timeline.getBoundingClientRect();
      if (rect.top<vh && rect.bottom>0) {
        const vertical=!desktopTimeline.matches;
        const extent=vertical?rect.height:Math.min(rect.height+vh*.10,vh*.45);
        const progress=clamp((vh*.82-rect.top)/Math.max(1,extent),0,1);
        furthest=Math.max(furthest,progress);
        timeline.style.setProperty('--method-progress',furthest.toFixed(4));
        steps.forEach((step,i)=>{
          const position=vertical?step.offsetTop/Math.max(1,rect.height):i/steps.length;
          if(furthest>0 && furthest>=position) step.classList.add('step-active');
        });
      } else if (rect.bottom<=0) {
        furthest=1;
        timeline.style.setProperty('--method-progress','1');
        steps.forEach(s=>s.classList.add('step-active'));
      }
    }
    pending=false;
  }
  function requestScroll(){if(!pending){pending=true;requestAnimationFrame(updateScroll)}}
  addEventListener('scroll',requestScroll,{passive:true});
  addEventListener('resize',requestScroll,{passive:true});

  function registerCounter(el, group) {
    const final=el.textContent.trim();
    const match=final.match(/^(.*?)(\d+(?:[.,]\d+)?)(.*)$/);
    if(!match)return;
    const numeric=Number(match[2].replace(',','.'));
    const places=match[2].includes(',')?match[2].split(',')[1].length:0;
    if(!Number.isFinite(numeric))return;
    if(!formatterCache.has(places))formatterCache.set(places,numberFormat(places));
    const item={el,final,numeric,prefix:match[1],suffix:match[3],formatter:formatterCache.get(places)};
    el.dataset.motionCounter='';
    allCounters.push(item);
    el.textContent=item.prefix+item.formatter.format(0)+item.suffix;
    if(!counterGroups.has(group))counterGroups.set(group,[]);
    counterGroups.get(group).push(item);
  }
  function renderCounters(now) {
    animations.forEach((start,item)=>{
      const t=reduced.matches?1:clamp((now-start)/750,0,1);
      const value=1-Math.pow(1-t,3);
      item.el.textContent=t===1?item.final:item.prefix+item.formatter.format(item.numeric*value)+item.suffix;
      if(t===1)animations.delete(item);
    });
    counterRAF=animations.size?requestAnimationFrame(renderCounters):0;
  }
  function startCounters(group) {
    const items=counterGroups.get(group);
    if(!items || reduced.matches)return;
    counterGroups.delete(group);
    const start=performance.now()+100;
    for(const item of items) {
      item.el.textContent=item.prefix+item.formatter.format(0)+item.suffix;
      animations.set(item,start);
    }
    if(!counterRAF)counterRAF=requestAnimationFrame(renderCounters);
  }
  function reveal(el,delay=0) {
    el.classList.add('motion-reveal');
    el.style.setProperty('--reveal-delay',Math.min(delay,260)+'ms');
  }
  function cascade(elements, gap=90, base=0) {
    [...elements].forEach((el,i)=>reveal(el,base+i*gap));
  }
  function initializeMotion(){
    if(reduced.matches || !('IntersectionObserver' in window))return;
    // Ensure the content remains readable when JavaScript is unavailable.
    document.querySelectorAll('.reveal,.hero-in').forEach(el=>reveal(el));
    cascade(document.querySelectorAll('.hero-copy > .hero-in'),90);
    reveal(document.querySelector('.dashboard-wrap'),120);
    document.querySelectorAll('section:not(.hero) .container').forEach(container=>{
      cascade([...container.children].filter(el=>el.classList.contains('reveal')),90);
    });
    document.querySelectorAll('.split-intro,.gov-copy,.about-grid > div:first-child').forEach(group=>{
      cascade([...group.children].filter(el=>el.classList.contains('reveal')),95,group.classList.contains('split-intro')?90:0);
    });
    document.querySelectorAll('.stagger:not(.method-grid)').forEach(group=>cascade(group.children,80));
    document.querySelectorAll('.demo-row').forEach(row=>{
      row.classList.remove('motion-reveal');
      reveal(row.querySelector('.demo-preview'));
      cascade(row.querySelector('.demo-copy').children,90);
    });
    // The timeline's border and marker remain in place while its text enters.
    steps.forEach((step,i)=>{
      step.classList.remove('motion-reveal');
      cascade(step.children,65,desktopTimeline.matches?i*55:0);
    });
    const aboutCopy=document.querySelector('.about-copy');
    aboutCopy.classList.remove('motion-reveal');
    cascade(aboutCopy.children,90);
    reveal(document.querySelector('.hero-footer'));
    cascade(document.querySelector('.footer-content').children,70);
    document.querySelectorAll('[data-count]').forEach(el=>registerCounter(el,el.closest('.metrics')));
    registerCounter(document.querySelector('.gov-stat strong'),document.querySelector('.gov-stat'));
    document.querySelectorAll('.preview-metrics:not(.fin-metrics):not(.access-metrics) strong').forEach(el=>registerCounter(el,el.closest('.preview-metrics')));
    
    document.querySelectorAll('.bars rect,.mini-graph span').forEach((el,i)=>{
      const index=Array.from(el.parentElement.children).indexOf(el);
      el.style.setProperty('--bar-index',index);
    });
    const trend=document.querySelector('.trend');
    trend.style.setProperty('--length',trend.getTotalLength());
    const charts=[...document.querySelectorAll('.chart,.mini-graph,.gov-track')];
    // A single observer handles the reveals and the panel animations independently.
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const el=entry.target;
        if(el.classList.contains('motion-reveal'))el.classList.add('visible');
        if(charts.includes(el))el.classList.add('motion-play');
        if(counterGroups.has(el))startCounters(el);
        observer.unobserve(el);
      }
    },{threshold:.12,rootMargin:'0px 0px -8px 0px'});
    const targets=new Set([...document.querySelectorAll('.motion-reveal'),...charts,...counterGroups.keys()]);
    targets.forEach(el=>observer.observe(el));
    root.classList.add('motion-ready');
    requestScroll();
  }
  initializeMotion();
  updateScroll();
  reduced.addEventListener('change',()=>{
    if(!reduced.matches)return;
    observer?.disconnect();
    if(counterRAF)cancelAnimationFrame(counterRAF);
    allCounters.forEach(item=>item.el.textContent=item.final);
    animations.clear();
    root.classList.remove('motion-ready');
    glow.style.removeProperty('--parallax');
    contact.style.removeProperty('--contact-parallax');
  });

  if(wide.matches && !reduced.matches) document.querySelectorAll('.solution-card').forEach(card=>{
    let raf=0,x=0,y=0;
    card.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||reduced.matches)return;
      const r=card.getBoundingClientRect();x=e.clientX-r.left;y=e.clientY-r.top;
      if(!raf)raf=requestAnimationFrame(()=>{card.style.setProperty('--x',x+'px');card.style.setProperty('--y',y+'px');raf=0;});
    },{passive:true});
  });

})();

// JNS motion polish v1.2: subtle dashboard tilt on desktop.
(() => {
  const wrap = document.querySelector('.dashboard-wrap');
  const dash = document.querySelector('.dashboard');
  const fine = matchMedia('(min-width: 801px) and (pointer: fine)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!wrap || !dash) return;
  let raf = 0;
  wrap.addEventListener('pointermove', e => {
    if (!fine.matches || reducedMotion.matches || e.pointerType !== 'mouse') return;
    const r = wrap.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    if (!raf) raf = requestAnimationFrame(() => {
      dash.style.transform = `rotateY(${(x * 5).toFixed(2)}deg) rotateX(${(-y * 5).toFixed(2)}deg) translateY(-2px)`;
      raf = 0;
    });
  }, { passive: true });
  wrap.addEventListener('pointerleave', () => { dash.style.transform = ''; });
})();

