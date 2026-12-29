(() => {
  'use strict';
  const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const number=(n,d=0)=>n.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  // Demo interactions remain local and notify the in-content guide when relevant.
  function react(message){
    if(message)document.dispatchEvent(new CustomEvent('jns-reaction',{detail:message}));
  }

  // Hero data is fictional and all three views are explicitly illustrative.
  const data={
    '1':{eff:97.2,hours:24,process:8,series:[64,70,68,74,77,82,80,86,87,90,92,97.2],labels:['S1','S1','S2','S2','S3','S4']},
    '3':{eff:95.6,hours:72,process:16,series:[48,54,52,68,65,76,72,80,84,90,91,95.6],labels:['ABR','ABR','MAI','MAI','JUN','JUN']},
    '6':{eff:94.8,hours:128,process:24,series:[41,51,47,61,58,72,68,82,77,91,88,94.8],labels:['JAN','FEV','MAR','ABR','MAI','JUN']}
  };
  const bars=$$('.chart .bars rect'), trend=$('.chart .trend');
  const metrics=[['hero-efficiency','eff',1],['hero-hours','hours',0],['hero-processes','process',0]];
  let period='6',shown={eff:94.8,hours:128,process:24},series=[...data['6'].series],chartRAF=0,chartTouched=false;
  function setBarLabels(){
    bars.forEach((bar,i)=>{
      const label=data[period].labels[Math.floor(i/2)];
      bar.setAttribute('aria-label',label+': índice ilustrativo '+data[period].series[i]+'%');
    });
  }
  function drawSeries(values){
    bars.forEach((bar,i)=>{
      const h=values[i]*1.6;bar.setAttribute('height',h.toFixed(1));bar.setAttribute('y',(180-h).toFixed(1));
    });
    const coords=values.map((v,i)=>[68+i*42,180-v*1.6]);
    trend.setAttribute('d',coords.map(([x,y],i)=>i===0?'M'+x+' '+y.toFixed(1):'L'+x+' '+y.toFixed(1)).join(' '));
  }
  function choosePeriod(value,initial=false){
    if(!data[value])return;
    if(!initial){chartTouched=true;react('Painel atualizado')}
    period=value;const target=data[period],startVals=initial?{eff:0,hours:0,process:0}:{...shown},startSeries=[...series];
    $$('.dash-controls button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.period===period)));
    $$('.chart svg .chart-labels:last-child text').forEach((el,i)=>el.textContent=target.labels[i]);
    bars.forEach(b=>b.classList.remove('selected-bar'));
    setBarLabels();
    $('#chart-insight').textContent=initial?'Selecione um período ou explore uma barra do gráfico.':('Período de '+period+' '+(period==='1'?'mês':'meses')+' · dados ilustrativos atualizados.');
    cancelAnimationFrame(chartRAF);const start=performance.now();
    function frame(now){
      const t=reduce.matches?1:clamp((now-start)/650,0,1),e=1-Math.pow(1-t,3);
      metrics.forEach(([id,key,d])=>{shown[key]=startVals[key]+(target[key]-startVals[key])*e;$('#'+id).textContent=number(shown[key],d)});
      series=target.series.map((v,i)=>startSeries[i]+(v-startSeries[i])*e);
      drawSeries(series);
      if(t<1)chartRAF=requestAnimationFrame(frame);
    }
    chartRAF=requestAnimationFrame(frame);
  }
  $$('.dash-controls button').forEach(b=>b.addEventListener('click',()=>choosePeriod(b.dataset.period)));
  function inspectBar(i,select=false){
    const label=data[period].labels[Math.floor(i/2)];$('#chart-insight').textContent=label+' · Índice ilustrativo: '+data[period].series[i]+'%.';
    if(select){bars.forEach((bar,j)=>bar.classList.toggle('selected-bar',j===i));react()}
  }
  // The chart uses a focusable group to support pointer and keyboard exploration.
  $('.chart svg').setAttribute('role','group');
  bars.forEach((bar,i)=>{bar.setAttribute('tabindex','0');bar.setAttribute('role','button');bar.addEventListener('pointerenter',()=>inspectBar(i));bar.addEventListener('focus',()=>inspectBar(i));bar.addEventListener('click',()=>inspectBar(i,true));bar.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspectBar(i,true)}})});
  setBarLabels();
  if(!reduce.matches&&'IntersectionObserver'in window){const startChart=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){if(!chartTouched)choosePeriod('6',true);startChart.disconnect()}},{threshold:.2});startChart.observe($('.metrics'))}

  const diag={
    data:['Unificar antes de analisar.','Organizar fontes, validar registros e construir indicadores confiáveis para a tomada de decisão.','Ver painel','#top'],
    manual:['Transformar repetição em fluxo.','Mapear etapas repetitivas, automatizar validações e acompanhar o resultado da rotina.','Simular automação','#simulador'],
    access:['Organizar identidades e permissões.','Centralizar concessões, revisar perfis e registrar a retirada de acessos.','Ver gestão de acessos','#governanca']
  };
  $$('[data-diagnostic]').forEach(b=>b.addEventListener('click',()=>{
    const [title,desc,action,url]=diag[b.dataset.diagnostic];
    $$('[data-diagnostic]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
    $('#diag-heading').textContent=title;$('#diag-description').textContent=desc;$('#diag-action').textContent=action;$('#diag-action').href=url;
    const box=$('.diag-result');box.classList.remove('reacting');void box.offsetWidth;box.classList.add('reacting');react('Diagnóstico selecionado');
  }));
  $$('.service-details').forEach(details=>details.addEventListener('toggle',()=>{if(details.open)react('Solução expandida')}));

  const team=$('#team-range'),time=$('#time-range');
  function updateEstimate(){
    const n=+team.value,m=+time.value;
    $('#team-value').textContent=n;$('#time-value').textContent=m+' min';
    $('#time-total').textContent=number(n*m*22/60,1).replace(/,0$/,'');
    $('#time-summary').textContent=n+' pessoas × '+m+' min × 22 dias úteis';
    [team,time].forEach(input=>input.style.setProperty('--range-progress',((+input.value-+input.min)/(+input.max-+input.min)*100)+'%'));
  }
  [team,time].forEach(el=>{el.addEventListener('input',updateEstimate);el.addEventListener('change',()=>react('Estimativa recalculada'))});updateEstimate();
  const run=$('#run-flow'), pipeline=$('#flow-pipeline'), flowSteps=$$('.flow-step'), runStatus=$('#run-status');
  let running=false;
  run.addEventListener('click',async()=>{
    if(running)return;running=true;run.disabled=true;runStatus.textContent='Em execução';runStatus.className='run-status running';pipeline.style.setProperty('--step-progress','0');
    flowSteps.forEach(step=>{step.classList.remove('active','done');$('.step-state',step).textContent='Pronto'});
    react('Fluxo iniciado');
    for(let i=0;i<flowSteps.length;i++){
      const step=flowSteps[i];step.classList.add('active');$('.step-state',step).textContent='Processando';
      $('#flow-feedback').textContent=$('b',step).textContent+'…';
      if(!reduce.matches)await new Promise(resolve=>setTimeout(resolve,430));
      step.classList.remove('active');step.classList.add('done');$('.step-state',step).textContent='Concluído';pipeline.style.setProperty('--step-progress',(i+1)/flowSteps.length);
    }
    runStatus.textContent='Concluído';runStatus.className='run-status complete';$('#flow-feedback').textContent='Fluxo simulado concluído. Nenhum sistema real foi acionado.';run.textContent='Executar novamente';running=false;run.disabled=false;react('Fluxo concluído');
  });
  const docs={
    procedure:['POP · Solicitação de acesso','Identifique a necessidade, solicite a aprovação e registre a concessão.'],
    policy:['Política · Uso de dispositivos','Use equipamentos autorizados, proteja a sessão e reporte incidentes ao responsável.'],
    access:['Solicitação · Novo colaborador','Registre o departamento, o perfil e a aprovação do gestor antes da criação de acessos.'],
    news:['Comunicado · Revisão de documentos','Equipe fictícia: revise os procedimentos internos e encaminhe dúvidas à área responsável.']
  };
  $$('[data-doc]').forEach(b=>b.addEventListener('click',()=>{
    $$('[data-doc]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
    const doc=docs[b.dataset.doc];$('#doc-title').textContent=doc[0];$('#doc-text').textContent=doc[1];
    const box=$('.intranet-open');box.classList.remove('change');void box.offsetWidth;box.classList.add('change');react('Documento aberto');
  }));
})();
