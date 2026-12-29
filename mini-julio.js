(() => {
  'use strict';
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const sections=[
    {mount:'.hero-footer',after:false,key:'diagnosis',question:'Qual é o maior desafio da sua empresa hoje?',detail:'Escolha o que você quer resolver e eu te levo direto à demonstração mais relevante.',options:[['Dados dispersos','Veja como receitas, despesas e margem podem aparecer em um único painel.','.bi-preview','Explorar dashboard'],['Tarefas manuais','Calcule o tempo que tarefas repetitivas consomem e execute uma automação de exemplo.','.automation-workbench','Testar automação'],['Controle de acessos','Experimente um desligamento seletivo sem alterar contas ou permissões reais.','#offboarding-demo','Simular desligamento'],['Organizar a tecnologia','Compare uma empresa sem gestão centralizada com um ambiente estruturado.','#transformacao','Comparar ambientes']],action:'Explorar soluções',target:'#solucoes'},
    {mount:'.automation-workbench',after:false,key:'automation',question:'Você sabe quantas horas sua equipe perde com tarefas repetitivas?',detail:'Faça uma estimativa com a sua equipe ou acompanhe uma automação do início ao fim.',options:[['Ainda não','Informe quantas pessoas fazem a tarefa e quantos minutos ela consome por dia. Veja o tempo mensal estimado.','.workbench-left','Calcular horas da equipe'],['Já tenho uma estimativa','Veja como uma rotina pode receber, validar e processar dados até gerar um relatório.','.workbench-right','Experimentar automação']],action:'Explorar simulador',target:'.automation-workbench'},
    {mount:'#transformacao',after:false,key:'microsoft',question:'Sua empresa já possui contas corporativas e gerenciamento centralizado de dispositivos?',detail:'Compare uma estrutura sem gestão centralizada com um ambiente Microsoft organizado.',options:[['Já usamos Microsoft 365','Vamos comparar a gestão na nuvem com um ambiente híbrido que pode integrar o Active Directory local.','#ms-architecture','Comparar arquiteturas'],['Ainda não temos controle','Veja como identidades corporativas, documentos e dispositivos podem ser administrados de forma integrada.','#transformacao','Comparar ambientes']],action:'Explorar ambiente Microsoft',target:'#transformacao'},
    {mount:'.gov-panel',after:false,container:'.gov-copy',key:'security',question:'E se uma pessoa sair da empresa hoje?',detail:'Na simulação, você decide quais acessos de Mariana serão retirados.',options:[['Quero simular','Escolha as ações que deseja aplicar: identidade, e-mail, arquivos, grupos, aplicações e dispositivo.'],['Quero entender','Veja as etapas de desligamento e os serviços Microsoft relacionados. Nenhuma conta real será alterada.']],action:'Abrir demo de offboarding',target:'#offboarding-demo'},
  ];
  function jump(selector){
    const target=$(selector); if(!target)return;
    target.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});
    target.classList.remove('guide-target');void target.offsetWidth;target.classList.add('guide-target');
    const control=$('button:not(:disabled),input:not(:disabled),a[href]',target);
    if(control)control.focus({preventScroll:true});
    document.dispatchEvent(new CustomEvent('jns-reaction',{detail:'Vamos explorar!'}));
  }
  const cards=[];
  sections.forEach(config=>{
    const mount=$(config.mount);if(!mount)return;
    const box=document.createElement('aside');box.className='julio-question'+(config.key==='diagnosis'?' consultive-guide':'');box.setAttribute('aria-label','Pergunta do Mini Julio');box.dataset.guide=config.key;
    box.innerHTML='<div class="julio-portrait" aria-hidden="true"><img src="mini-julio.webp" alt="" width="480" height="720" decoding="async" loading="lazy"><span class="julio-motion-sprite" aria-hidden="true"></span></div><div class="julio-question-copy"><div class="julio-label">Mini Julio <span>· Guia interativo</span></div><h3></h3><p class="julio-answer" aria-live="polite"></p><div class="julio-options" role="group" aria-label="Responda se desejar"></div><button type="button" class="julio-demo-link"></button></div>';
    $('h3',box).textContent=config.question;
    const answer=$('.julio-answer',box);answer.textContent=config.detail;
    const options=$('.julio-options',box);
    let destination=config.target;
    config.options.forEach(([label,response,target,action])=>{
      const button=document.createElement('button');button.type='button';button.textContent=label;button.setAttribute('aria-pressed','false');
      button.addEventListener('click',()=>{
        $$('button',options).forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        answer.textContent=response;box.classList.add('answered');
        if(target){destination=target;go.textContent=action;}
        box.classList.remove('julio-react');void box.offsetWidth;box.classList.add('julio-react');
        document.dispatchEvent(new CustomEvent('jns-reaction',{detail:'Boa! Vamos testar.'}));
      });
      options.append(button);
    });
    const go=$('.julio-demo-link',box);go.textContent=config.action;go.addEventListener('click',()=>jump(destination));
    if(config.container)$(config.container).append(box);
    else if(config.after)mount.after(box);
    else mount.before(box);
    cards.push(box);
  });
  // Questions reveal independently; no idle loops or scroll-blocking popups.
  if(!reduce.matches&&'IntersectionObserver'in window){
    const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('julio-enter');io.unobserve(entry.target)}
    }),{threshold:.08});
    cards.forEach(card=>io.observe(card));
  }
  // Keep responses visible inside the relevant demo, even on mobile.
  const feedbacks=[
    ['#offboard-count','.offboard-lab','Desligamento em andamento'],
    ['#flow-feedback','.workbench-right','Automação executada'],
    ['#fin-month-title','.bi-preview','Período atualizado'],
    ['#ms-model-name','#ms-architecture','Arquitetura atualizada'],
    ['#doc-title','.intranet-preview','Documento consultado'],
    ['#access-example-count','.access-preview','Filtro atualizado']
  ];
  if('MutationObserver'in window)feedbacks.forEach(([selector,container,label])=>{
    const el=$(selector),host=$(container);if(!el||!host)return;
    const wrap=document.createElement('div');wrap.className='julio-demo-feedback';wrap.setAttribute('role','status');
    wrap.innerHTML='<span class="julio-mini" aria-hidden="true"><img src="mini-julio.webp" alt="" width="480" height="720"></span><span></span>';
    wrap.hidden=true;host.append(wrap);let previous=el.textContent, timer;
    const observer=new MutationObserver(()=>{
      if(el.textContent===previous)return;previous=el.textContent;
      const msg=selector==='#offboard-count'?('Simulação: '+previous+'. Nenhum acesso real foi alterado.'):label+'.';
      wrap.lastElementChild.textContent=msg;wrap.hidden=false;
      clearTimeout(timer);timer=setTimeout(()=>{wrap.hidden=true},5200);
      if(!reduce.matches){wrap.classList.remove('julio-enter');void wrap.offsetWidth;wrap.classList.add('julio-enter')}
    });
    observer.observe(el,{childList:true,characterData:true,subtree:true});
  });
})();
