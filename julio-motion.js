(() => {
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const $=(s,r=document)=>r.querySelector(s);
 const $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const intro=$('.hero .julio-question'), heroCopy=$('.hero-copy'), heroFooter=$('.hero-footer');
 if(intro&&heroCopy&&heroFooter)heroFooter.before(intro);
 const stages=$$('.julio-portrait');
 const running=new Map(), pending=new Set();
 const frames=16, frameMs=68, totalMs=frames*frameMs;
 let ready=false, loading=false;
 function paint(stage,position){
   const sprite=$('.julio-motion-sprite',stage);
   if(!sprite)return;
   const a=Math.floor(position)%frames, b=(a+1)%frames;
   const blend=position-Math.floor(position);
   sprite.style.setProperty('--frame-a',a*100/(frames-1)+'%');
   sprite.style.setProperty('--frame-b',b*100/(frames-1)+'%');
   sprite.style.setProperty('--alpha-a',String(1-blend));
   sprite.style.setProperty('--alpha-b',String(blend));
 }
 function prepare(stage){
   paint(stage,0);
   stage.classList.add('julio-ready');
 }
 function preload(){
   if(ready||loading||reduce.matches)return;
   loading=true;
   const sprite=new Image();
   sprite.onload=async()=>{
     try{await sprite.decode()}catch{}
     ready=true;loading=false;
     document.documentElement.style.setProperty('--julio-sprite','url("mini-julio-gesture.webp?v=8")');
     if(reduce.matches){pending.clear();return}
     stages.forEach(prepare);
     pending.forEach(stage=>{const b=stage.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight)play(stage)});
     pending.clear();
   };
   sprite.onerror=()=>{loading=false;pending.clear()};
   sprite.src='mini-julio-gesture.webp?v=8';
 }
 function stop(stage){
   const token=running.get(stage);
   if(token)cancelAnimationFrame(token.id);
   running.delete(stage);
   stage.classList.remove('julio-performing');
   paint(stage,0);
 }
 function play(stage){
   if(!stage||reduce.matches||running.has(stage))return;
   if(!ready){pending.add(stage);preload();return}
   if(!stage.classList.contains('julio-ready'))prepare(stage);
   const token={id:0,start:null};
   running.set(stage,token);
   stage.classList.add('julio-performing');
   function step(now){
     if(reduce.matches||document.hidden){stop(stage);return}
     if(token.start===null)token.start=now;
     const elapsed=now-token.start;
     if(elapsed>=totalMs){stop(stage);return}
     paint(stage,elapsed/frameMs);
     token.id=requestAnimationFrame(step);
   }
   token.id=requestAnimationFrame(step);
 }
 let io;
 function observe(){
   if(reduce.matches)return;
   preload();
   if(!('IntersectionObserver'in window))return;
   io?.disconnect();
   io=new IntersectionObserver(entries=>{
     entries.forEach(entry=>{if(entry.isIntersecting){play(entry.target);io.unobserve(entry.target)}});
   },{threshold:.35});
   stages.forEach(el=>io.observe(el));
 }
 observe();
 document.addEventListener('click',e=>{
   const choice=e.target.closest('.julio-options button,.julio-demo-link');
   const box=choice?.closest('.julio-question');
   if(box)play($('.julio-portrait',box));
 });
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)[...running.keys()].forEach(stop);
 });
 reduce.addEventListener('change',()=>{
   if(reduce.matches){
     io?.disconnect();pending.clear();[...running.keys()].forEach(stop);
     stages.forEach(el=>el.classList.remove('julio-ready'));
   }else{
     if(ready)stages.forEach(prepare);
     observe();
   }
 });
})();
