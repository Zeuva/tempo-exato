// Tempo Exato — instalar no celular como aplicativo (abre sem a barra do navegador),
// do mesmo jeito do Zeuvastec Finance.
(function(){
  if(location.port==='8090')return; // no computador não precisa
  const instalado=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent);
  let pedido=null;
  if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{});
  const I={pronto:false,instalado:instalado(),iOS,ouvintes:[]};
  const avisar=()=>I.ouvintes.forEach(f=>{try{f(I);}catch(e){}});
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pedido=e;I.pronto=true;avisar();});
  window.addEventListener('appinstalled',()=>{pedido=null;I.pronto=false;I.instalado=true;avisar();});
  I.instalar=async()=>{
    if(pedido){pedido.prompt();const r=await pedido.userChoice.catch(()=>({}));pedido=null;I.pronto=false;avisar();return r&&r.outcome==='accepted';}
    if(iOS){alert('Para instalar no iPhone:\n\n1. Toque em Compartilhar (o quadrado com a seta) no Safari\n2. Toque em "Adicionar à Tela de Início"\n3. Toque em "Adicionar"');return false;}
    alert('Para instalar: abra o menu do Chrome (⋮) e toque em "Instalar app" ou "Adicionar à tela inicial".');return false;
  };
  I.aoMudar=f=>{I.ouvintes.push(f);f(I);};
  window.INSTALAR=I;

  // faixa discreta "Instalar no celular" nas páginas do cronômetro e do controle
  if(document.body&&document.body.dataset.semFaixa!==undefined)return;
  function faixa(){
    if(I.instalado||sessionStorage.getItem('te_semInstalar'))return;
    if(!I.pronto&&!iOS)return;
    if(document.getElementById('teInstalar'))return;
    const d=document.createElement('div');d.id='teInstalar';
    d.style.cssText='position:fixed;left:10px;right:10px;top:10px;z-index:50;display:flex;gap:10px;align-items:center;background:#10213f;border:1px solid #3cc8ff;color:#eaf1ff;border-radius:14px;padding:10px 12px;font:14px "Segoe UI",system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5)';
    d.innerHTML='<img src="/icone-192.png" style="width:34px;height:34px;border-radius:8px" alt=""><div style="flex:1"><b>Instalar o Tempo Exato</b><br><span style="color:#8ea3c7;font-size:12.5px">Abre como aplicativo, sem o navegador</span></div><button style="background:#3cc8ff;color:#02121c;border:0;border-radius:10px;padding:9px 14px;font-weight:700">Instalar</button><button aria-label="Fechar" style="background:none;border:0;color:#8ea3c7;font-size:20px;padding:4px 6px">×</button>';
    const [bI,bX]=d.querySelectorAll('button');
    bI.onclick=async()=>{await I.instalar();d.remove();};
    bX.onclick=()=>{sessionStorage.setItem('te_semInstalar','1');d.remove();};
    document.body.appendChild(d);
  }
  I.aoMudar(()=>{if(I.instalado){document.getElementById('teInstalar')?.remove();}else setTimeout(faixa,1500);});
})();
