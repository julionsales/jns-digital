(() => {
  'use strict';
  const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const announce=message=>document.dispatchEvent(new CustomEvent('jns-reaction',{detail:message}));
  const architecture=$('#ms-architecture'), architectureButtons=$$('[data-architecture-choice]');
  const models={
    cloud:{title:'Ambiente na nuvem',description:'Entra ID e Intune permitem administrar identidades e dispositivos compatíveis sem exigir um servidor AD local. Uma opção a avaliar para pequenas empresas que querem mobilidade e menor dependência de infraestrutura local.',tag:'Cloud-first'},
    hybrid:{title:'Ambiente híbrido',description:'O AD local pode continuar atendendo aplicações e recursos dependentes do domínio. Com sincronização configurada, o Entra ID integra identidades à nuvem e o Intune pode gerenciar dispositivos elegíveis. A JNS avalia dependências, compatibilidade e licenças antes da migração.',tag:'AD local + nuvem'}
  };
  function chooseArchitecture(key){
    if(!models[key])return;
    const hybrid=key==='hybrid';
    architecture.dataset.architecture=key;
    $('#ms-local').hidden=!hybrid;$('#ms-hybrid-line').hidden=!hybrid;
    architectureButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.architectureChoice===key)));
    $('#ms-model-name').textContent=models[key].title;$('#ms-model-detail').textContent=models[key].description;$('#ms-model-tag').textContent=models[key].tag;
    if(!reduced.matches){architecture.classList.remove('reconnecting');void architecture.offsetWidth;architecture.classList.add('reconnecting')}
    announce(models[key].title);
  }
  architectureButtons.forEach(button=>button.addEventListener('click',()=>chooseArchitecture(button.dataset.architectureChoice)));

  const rows=$$('.offboard-choice'), inputs=rows.map(row=>$('input',row));
  const selectAll=$('#offboard-all'), execute=$('#identity-toggle'), reset=$('#offboard-reset');
  const applied=new Set(); let running=false;
  const pending=()=>inputs.filter(input=>!applied.has(input.value));
  const selected=()=>pending().filter(input=>input.checked);
  function update(){
    const eligible=pending(),selection=selected(),blocked=applied.has('identity');
    inputs.forEach(input=>{input.disabled=running||applied.has(input.value)});
    execute.disabled=running||selection.length===0;
    selectAll.disabled=running||eligible.length===0;
    reset.disabled=running||applied.size===0;
    selectAll.textContent=eligible.length&&selection.length===eligible.length?'Limpar seleção':'Selecionar todas';
    $('#offboard-selected').textContent=selection.length+' selecionada'+(selection.length===1?'':'s');
    $('#offboard-count').textContent=applied.size+' de '+rows.length+' ações aplicadas';
    const pct=Math.round(applied.size/rows.length*100);
    $('#offboard-percentage').textContent=pct+'%';$('#offboard-fill').style.width=pct+'%';
    $('#identity-state').textContent=blocked?'Bloqueado':applied.size?'Parcial':'Ativo';
    $('#identity-state').classList.toggle('review',blocked||applied.size>0);
    $('.gov-track span').style.width=blocked?'85%':'90%';
    const states=$$('.gov-sub span');states[0].textContent=blocked?'17 acessos ativos':'18 acessos ativos';states[1].textContent=blocked?'2 em revisão · 1 bloqueado':'2 em revisão';
    if(!running)execute.textContent=applied.size===rows.length?'Todas as ações aplicadas':'Aplicar ações selecionadas';
  }
  inputs.forEach(input=>input.addEventListener('change',update));
  selectAll.addEventListener('click',()=>{
    if(running)return;
    const eligible=pending(),clear=eligible.length===selected().length;
    eligible.forEach(input=>input.checked=!clear);update();
  });
  execute.addEventListener('click',async()=>{
    if(running)return;
    const batch=selected();if(!batch.length)return;
    running=true;update();execute.textContent='Executando simulação…';
    for(const input of batch){
      const row=input.closest('.offboard-choice'),status=$('.offboard-state',row);
      row.classList.add('processing');status.textContent='Processando…';
      if(!reduced.matches)await new Promise(resolve=>setTimeout(resolve,440));
      row.classList.remove('processing');row.classList.add('done');status.textContent=status.dataset.final;
      applied.add(input.value);input.checked=true;update();
    }
    running=false;update();
    $('#identity-feedback').textContent=batch.length+' '+(batch.length===1?'ação aplicada':'ações aplicadas')+' nesta simulação. '+(applied.has('identity')?'Entrada bloqueada; as demais permissões são tratadas separadamente.':'A identidade permaneceu ativa; somente as ações selecionadas foram aplicadas.');
    announce('Desligamento simulado');
  });
  reset.addEventListener('click',()=>{
    if(running)return;
    applied.clear();inputs.forEach(input=>{input.checked=false});
    rows.forEach(row=>{row.classList.remove('done','processing');$('.offboard-state',row).textContent='Pendente'});
    $('#identity-feedback').textContent='Simulação restaurada. Nenhum ambiente real foi alterado.';update();announce('Simulação restaurada');
  });
  update();
})();
