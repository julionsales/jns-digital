(() => {
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const $=(s,r=document)=>r.querySelector(s);
 const $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const small=matchMedia('(max-width:800px)');
 const intro=$('.hero .julio-question'), heroCopy=$('.hero-copy'), heroFooter=$('.hero-footer');
 function positionIntro(){if(!intro||!heroCopy||!heroFooter)return;heroFooter.before(intro)}
 positionIntro();small.addEventListener('change',positionIntro);
 const timers=new WeakMap(), pending=new Set();
 let ready=false, loading=false;
 function preload(){
   if(ready||loading||reduce.matches)return;
   loading=true;
   const sprite=new Image();
   sprite.onload=()=>{
     ready=true;document.documentElement.style.setProperty('--julio-sprite','url("mini-julio-gesture.webp?v=8")');
     pending.forEach(stage=>{const b=stage.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight)play(stage)});pending.clear();
   };
   sprite.onerror=()=>{loading=false;pending.clear()};
   sprite.src='mini-julio-gesture.webp?v=8';
 }
 function play(stage){
   if(!stage||reduce.matches)return;
   if(!ready){pending.add(stage);preload();return}
   clearTimeout(timers.get(stage));
   stage.classList.remove('julio-performing');
   void stage.offsetWidth;
   stage.classList.add('julio-performing');
   timers.set(stage,setTimeout(()=>stage.classList.remove('julio-performing'),1460));
 }
 if(!reduce.matches){
   preload();
   if('IntersectionObserver'in window){
     const io=new IntersectionObserver(entries=>{
       entries.forEach(entry=>{if(entry.isIntersecting){play(entry.target);io.unobserve(entry.target)}});
     },{threshold:.35});
     $$('.julio-portrait').forEach(el=>io.observe(el));
   }
 }
 document.addEventListener('click',e=>{
   const choice=e.target.closest('.julio-options button,.julio-demo-link');
   if(choice)play($('.julio-portrait',choice.closest('.julio-question')));
 });
 reduce.addEventListener('change',()=>{
   if(!reduce.matches){preload()}
   else {pending.clear();$$('.julio-performing').forEach(el=>{clearTimeout(timers.get(el));el.classList.remove('julio-performing')})}
 });
})();
