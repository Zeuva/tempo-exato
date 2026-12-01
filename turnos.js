// Tempo Exato — turnos de indicadores e microfones volantes (reunião) e de indicadores (assembleias e congressos).
// Usa as variáveis globais E (estado) e agora() da página.
function baseTurnos(d){
  if(d&&d.inicio){const [h,m]=d.inicio.split(':').map(Number);const x=new Date(agora());x.setHours(h,m,0,0);return x.getTime();}
  return (E&&E.reuniaoIni)||0;
}
function turnoDe(d){
  if(!d||!d.ativo||!d.turnos||!d.turnos.length)return null;
  const iv=(d.intervalo||30)*60000,n=d.turnos.length,base=baseTurnos(d),auto=!d.fixo,now=agora();
  let i,troca=null,antes=false;
  if(!auto)i=Math.min(d.fixo-1,n-1);
  else if(!base)i=0;
  else if(now<base){i=0;antes=true;troca=base-now;}
  else{i=Math.floor((now-base)/iv);if(i<n-1)troca=base+(i+1)*iv-now;i=Math.max(0,Math.min(i,n-1));}
  return {d,i,n,iv,base,auto,antes,troca,t:d.turnos[i]||{},prox:antes?d.turnos[0]:(d.turnos[i+1]||null),
    ini:k=>base?base+k*iv:null};
}
// assembleia/congresso tem prioridade sobre a reunião
function turnoAtivo(){return turnoDe(E&&E.evento)||turnoDe(E&&E.desig);}
function ehEvento(ti){return !!ti&&!!E&&ti.d===E.evento;}
function nomesDe(txt){
  return String(txt||'').split('\n').flatMap(l=>{const c=l.indexOf(':');return (c>=0?l.slice(c+1):l).split(/,|;|\/| e /i);})
    .map(s=>s.trim()).filter(Boolean);
}
const normNome=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
function postoDe(txt,nome){
  for(const l of String(txt||'').split('\n')){const c=l.indexOf(':');if(nomesDe(l).some(x=>normNome(x)===normNome(nome)))return c>=0?l.slice(0,c).trim():'';}
  return '';
}
function todosNomes(){
  const s=new Map();
  [E&&E.desig,E&&E.evento].forEach(d=>{if(d&&d.ativo)(d.turnos||[]).forEach(t=>[t.indicadores,t.microfones].forEach(x=>nomesDe(x).forEach(n=>{if(!s.has(normNome(n)))s.set(normNome(n),n);})));});
  return [...s.values()].sort((a,b)=>a.localeCompare(b,'pt'));
}
function horaMin(ms){const d=new Date(ms);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
function rotuloTurno(d,k){
  const iv=(d&&d.intervalo)||30, base=baseTurnos(d);
  if(base)return `${k+1}º turno · ${horaMin(base+k*iv*60000)}–${horaMin(base+(k+1)*iv*60000)}`;
  return `${k+1}º turno · ${k*iv}–${(k+1)*iv} min`;
}
// Em que turnos (futuros ou o atual) a pessoa aparece, e como
function turnosDaPessoa(nome){
  const r=[];
  [[E&&E.desig,false],[E&&E.evento,true]].forEach(([d,ev])=>{
    if(!d||!d.ativo)return;const base=baseTurnos(d),iv=(d.intervalo||30)*60000;
    (d.turnos||[]).forEach((t,k)=>{
      let papel='';
      if(nome==='*')papel='troca';
      else if(nomesDe(t.indicadores).some(x=>normNome(x)===normNome(nome)))papel='indicador';
      else if(!ev&&nomesDe(t.microfones).some(x=>normNome(x)===normNome(nome)))papel='microfone volante';
      if(papel)r.push({k,ev,papel,posto:papel==='indicador'?postoDe(t.indicadores,nome):'',ini:base?base+k*iv:null,t});
    });
  });
  return r;
}
