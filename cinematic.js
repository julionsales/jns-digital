(() => {
 'use strict';
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const $ = (q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)];
 const root = document.documentElement;
 const replay=(el,cls,ms=850)=>{
  if(!el||reduced.matches)return;
  const old=timers.get(el);if(old)clearTimeout(old);
  el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);
  timers.set(el,setTimeout(()=>el.classList.remove(cls),ms));
 };
 const timers=new WeakMap();
 const sections=$$('main>section:not(.hero)');
 sections.forEach(section=>{
  const line=document.createElement('div');line.className='cinema-chapter';line.setAttribute('aria-hidden','true');section.prepend(line);
 });
 let io;
 function start(){
  if(reduced.matches||!('IntersectionObserver' in window))return;
  root.classList.add('cinematic-enabled');
  io=new IntersectionObserver(entries=>{
   for(const e of entries){
    if(!e.isIntersecting)continue;
    const el=e.target;
    if(el.tagName==='SECTION')el.classList.add('cinema-section-on');
    else el.classList.add('cinema-live');
    io.unobserve(el);
   }
  },{threshold:.08,rootMargin:'0px 0px -16px 0px'});
  [...sections,...$$('.dashboard-wrap,.ms-architecture,.brand-emblem')].forEach(el=>io.observe(el));
 }
 start();
 reduced.addEventListener('change',()=>{if(reduced.matches){io?.disconnect();root.classList.remove('cinematic-enabled');}else start()});
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-period]')){
   replay($('.chart'),'cinema-pulse');$$('.metrics strong').forEach(el=>replay(el,'cinema-value',650));
  }
  if(e.target.closest('[data-fin-period],.fin-week')){
   replay($('.bi-preview'),'cinema-pulse');$$('.fin-metrics strong').forEach(el=>replay(el,'cinema-value',650));
  }
  if(e.target.closest('.julio-options button'))replay(e.target.closest('.julio-question'),'cinema-answer',600);
 });
 const lab=$('#offboarding-demo');
 if(!lab)return;
 const rows=$$('.offboard-choice',lab);
 const icons=['ID','EX','SP','GR','AP','MD'];
 const diagram=document.createElement('div');diagram.className='access-circuit';diagram.setAttribute('aria-hidden','true');
 diagram.innerHTML='<div class="circuit-hub">Mariana Costa · mapa de ações</div><div class="circuit-items"></div>';
 const chips=rows.map((row,i)=>{
  const item=document.createElement('div');item.className='circuit-item';item.dataset.state='pending';
  const chip=document.createElement('div');chip.className='circuit-chip';
  const label=document.createElement('b');label.textContent=icons[i];const symbol=document.createElement('i');symbol.textContent='●';
  chip.append(label,symbol);item.append(chip);$('.circuit-items',diagram).append(item);
  return {row,item,symbol,input:$('input',row)};
 });
 $('.offboard-progress',lab).after(diagram);
 function updateCircuit(){
  chips.forEach(({row,item,symbol,input})=>{
   const state=row.classList.contains('done')?'done':row.classList.contains('processing')?'working':input.checked?'selected':'pending';
   if(item.dataset.state!==state){item.dataset.state=state;symbol.textContent=state==='done'?'×':state==='working'?'…':state==='selected'?'◇':'●'}
  });
  diagram.dataset.blocked=String(rows[0].classList.contains('done'));
 }
 const observer=new MutationObserver(updateCircuit);
 rows.forEach(row=>observer.observe(row,{attributes:true,attributeFilter:['class']}));
 lab.addEventListener('change',updateCircuit);
 lab.addEventListener('click',()=>queueMicrotask(updateCircuit));
 updateCircuit();
})();
