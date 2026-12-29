(() => {
 'use strict';
 const board=document.querySelector('#transformacao');
 if(!board)return;
 const $=s=>board.querySelector(s);
 const set=(id,value)=>{$(id).textContent=value};
 const nodes=[...board.querySelectorAll('.transform-node')];
 const states={
  false:{
   hub:'Recursos isolados',hubDetail:'Cada área trabalha por conta própria',caption:'Cenário inicial',title:'Cada recurso, uma preocupação.',
   description:'Sem uma estrutura centralizada, fica mais difícil saber quem possui acesso, onde estão os arquivos e como os equipamentos são administrados.',
   button:'Estruturar minha empresa',nodes:[['Contas pessoais','Identidades dispersas'],['Arquivos espalhados','Documentos sem organização'],['Dispositivos isolados','Gestão inconsistente'],['Acessos esquecidos','Revisões manuais']]
  },
  true:{
   hub:'Gestão centralizada',hubDetail:'Identidades, documentos e dispositivos conectados',caption:'Cenário estruturado',title:'Uma gestão integrada.',
   description:'Com planejamento, Microsoft Entra ID, SharePoint, OneDrive e Intune podem apoiar o controle de identidades, documentos, dispositivos e processos de desligamento.',
   button:'Ver cenário inicial',nodes:[['Entra ID / AD','Identidades corporativas'],['SharePoint / OneDrive','Documentos organizados'],['Intune','Dispositivos administrados'],['Offboarding','Acesso revisado por serviço']]
  }
 };
 let timer;
 function choose(managed){
  const key=String(managed), data=states[key];
  board.dataset.managed=key;
  board.querySelectorAll('[data-transform]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.transform===key)));
  set('#transform-hub',data.hub);set('#transform-hub-description',data.hubDetail);
  set('#transform-caption',data.caption);set('#transform-title',data.title);set('#transform-description',data.description);set('#transform-toggle',data.button);
  nodes.forEach((node,i)=>{node.querySelector('strong').textContent=data.nodes[i][0];node.querySelector('small').textContent=data.nodes[i][1]});
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   clearTimeout(timer);board.classList.remove('is-transforming');void board.offsetWidth;board.classList.add('is-transforming');timer=setTimeout(()=>board.classList.remove('is-transforming'),780);
  }
 }
 board.querySelectorAll('[data-transform]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.transform==='true')));
 $('#transform-toggle').addEventListener('click',()=>choose(board.dataset.managed!=='true'));
})();
