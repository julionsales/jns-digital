(() => {
  'use strict';
  const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const format=(n,places=0)=>new Intl.NumberFormat('pt-BR',{minimumFractionDigits:places,maximumFractionDigits:places}).format(n);
  const announce=message=>document.dispatchEvent(new CustomEvent('jns-reaction',{detail:message}));
  // Figures are in thousands of BRL; weekly pairs sum to the displayed month.
  const months={
    abr:{name:'Abril',weeks:[[22,17],[24,20],[28,19],[34,23]]},
    mai:{name:'Maio',weeks:[[26,21],[20,13],[35,25],[38,23]]},
    jun:{name:'Junho',weeks:[[21,16],[33,22],[35,24],[39,22]]}
  };
  function totals(month){
    const revenue=month.weeks.reduce((sum,w)=>sum+w[0],0);
    const expenses=month.weeks.reduce((sum,w)=>sum+w[1],0);
    const profit=revenue-expenses;
    return {revenue,expenses,margin:profit/revenue*100,profit};
  }
  const finPanel=$('.bi-preview'),monthSelect=$('#dash-period'),weeks=$$('.fin-week',finPanel);
  let selectedMonth='jun',selectedWeek=-1,financialState=totals(months.jun),frame=0,highlightTimer;
  const fields={revenue:$('#fin-revenue'),expenses:$('#fin-expenses'),margin:$('#fin-margin'),profit:$('#fin-profit')};
  function writeMetrics(state){
    fields.revenue.textContent='R$ '+format(state.revenue)+' mil';
    fields.expenses.textContent='R$ '+format(state.expenses)+' mil';
    fields.margin.textContent=format(state.margin,1)+'%';
    fields.profit.textContent='R$ '+format(state.profit)+' mil';
  }
  function weekText(index){
    const [r,e]=months[selectedMonth].weeks[index];
    return 'Semana '+(index+1)+' · Receita R$ '+format(r)+' mil · Despesas R$ '+format(e)+' mil';
  }
  function inspectWeek(i,selected=false){
    $('#fin-insight').textContent=weekText(i);
    if(selected){
      selectedWeek=i;
      weeks.forEach((w,j)=>w.setAttribute('aria-pressed',String(j===i)));
      announce('Semana '+(i+1)+' selecionada');
    }
  }
  function monthChange(key,initial=false){
    if(!months[key])return;
    selectedMonth=key;
    const target=totals(months[key]), from={...financialState};
    monthSelect.value=key;
    $('#fin-month-title').textContent=months[key].name+' · visão mensal';
    $$('[data-fin-period]',finPanel).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.finPeriod===key)));
    weeks.forEach((w,i)=>{
      const [r,e]=months[key].weeks[i];
      $('.revenue',w).style.setProperty('--bar-value',r/40*100+'%');
      $('.expense',w).style.setProperty('--bar-value',e/40*100+'%');
      w.setAttribute('aria-label',weekText(i));
      w.setAttribute('aria-pressed','false');
    });
    selectedWeek=-1;
    $('#fin-insight').textContent=initial?'Selecione uma semana para explorar os valores.':months[key].name+' · gráfico atualizado. Selecione uma semana.';
    $('#fin-balance-track').style.setProperty('--margin',target.margin+'%');
    $('#demo-result').textContent='Receita: R$ '+format(target.revenue*1000)+' · Despesas: R$ '+format(target.expenses*1000)+' · Margem: '+format(target.margin,1)+'%';
    cancelAnimationFrame(frame);
    const metrics=$('.fin-metrics',finPanel);
    clearTimeout(highlightTimer);
    if(!initial){metrics.classList.add('updating');highlightTimer=setTimeout(()=>metrics.classList.remove('updating'),650);announce(months[key].name+' atualizado')}
    if(initial||reduced.matches){financialState=target;writeMetrics(target);return}
    const start=performance.now();
    function tick(now){
      const t=Math.max(0,Math.min(1,(now-start)/625)),e=1-Math.pow(1-t,3);
      for(const key in target)financialState[key]=from[key]+(target[key]-from[key])*e;
      writeMetrics(financialState);
      if(t<1)frame=requestAnimationFrame(tick);else financialState=target;
    }
    frame=requestAnimationFrame(tick);
  }
  $$('[data-fin-period]',finPanel).forEach(b=>b.addEventListener('click',()=>monthChange(b.dataset.finPeriod)));
  monthSelect.addEventListener('change',()=>monthChange(monthSelect.value));
  weeks.forEach((w,i)=>{
    w.addEventListener('pointerenter',()=>inspectWeek(i));
    w.addEventListener('focus',()=>inspectWeek(i));
    w.addEventListener('click',()=>inspectWeek(i,true));
    w.addEventListener('pointerleave',()=>{if(selectedWeek>=0)inspectWeek(selectedWeek);else $('#fin-insight').textContent='Selecione uma semana para explorar os valores.'});
  });
  monthChange('jun',true);
  if(!reduced.matches&&'IntersectionObserver'in window){
    const chart=$('.fin-chart');
    const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){chart.classList.add('ready');observer.disconnect()}},{threshold:.2});
    observer.observe(chart);
  }
  // The access filter changes actual example rows and the selected metric, not just a text label.
  const accessPanel=$('.access-preview'),accessSelect=$('#access-filter'),sampleRows=$$('[data-user-status]',accessPanel);
  const accessLabels={all:'20 usuários · 18 ativos · 2 em revisão',active:'18 usuários ativos no ambiente fictício',review:'2 usuários em revisão no ambiente fictício'};
  function accessView(key,initial=false){
    if(!accessLabels[key])return;
    accessSelect.value=key;accessPanel.dataset.accessView=key;
    $$('[data-access-view]',accessPanel).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.accessView===key)));
    let visible=0;
    sampleRows.forEach(row=>{
      const match=key==='all'||row.dataset.userStatus===key;
      row.hidden=!match;
      row.classList.remove('row-enter');
      if(match){visible++;if(!initial&&!reduced.matches){void row.offsetWidth;row.classList.add('row-enter')}}
    });
    $('#access-example-count').textContent=visible+' '+(visible===1?'perfil exibido':'perfis exibidos')+' · universo fictício de 20 usuários';
    $('#access-result').textContent=accessLabels[key];
    if(!initial)announce(key==='all'?'Usuários exibidos':key==='active'?'Acessos ativos':'Acessos em revisão');
  }
  $$('[data-access-view]',accessPanel).forEach(b=>b.addEventListener('click',()=>accessView(b.dataset.accessView)));
  accessSelect.addEventListener('change',()=>accessView(accessSelect.value));
  accessView('all',true);
  // Visualize the workload for the 22 working days as the simulation sliders move.
  const timeVisual=$('#time-visual'),team=$('#team-range'),time=$('#time-range');
  for(let day=0;day<22;day++)timeVisual.appendChild(document.createElement('i'));
  function updateDays(){
    const percentage=Math.max(6,(Number(team.value)*Number(time.value))/(Number(team.max)*Number(time.max))*100);
    $$('i',timeVisual).forEach(el=>el.style.setProperty('--day-height',percentage+'%'));
  }
  team.addEventListener('input',updateDays);time.addEventListener('input',updateDays);updateDays();
})();
