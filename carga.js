/* Pantalla de carga: descarga los archivos del juego y llena la franja verde de la combi. */
(()=>{'use strict';
const $=i=>document.getElementById(i), A=JSON.parse($('archivos').textContent), total=A.reduce((s,a)=>s+a.b,0), web=/^http/.test(location.protocol), calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FRASES=['Calentando el motor','Acomodando el pasaje','Buscando cambio de a veinte','Sirviendo el pozol','Tapando un bache','¡Vámonos!'];
let ver=0,obj=0,listo=false,mal=false,ult=0;
/* la franja va del 11.35 % al 89.7 % del ancho de la imagen */
function pinta(){const v=Math.floor(ver*100+.01);$('verde').style.clipPath='inset(0 '+(100-11.35-ver*78.35)+'% 0 0)';$('pct').textContent=v+'%';$('carga').setAttribute('aria-valuenow',v);if(!mal)$('frase').textContent=FRASES[Math.min(5,Math.floor(ver*5.01))]}
function cuadro(t){const dt=Math.min((t-(ult||t))/1000,.05);ult=t;if(mal)return;ver=Math.min(obj,ver+Math.max(.12,(obj-ver)*5)*dt*(calmo?4:1));if(obj===1&&ver>.995)ver=1;pinta();if(ver===1&&listo)sale();else requestAnimationFrame(cuadro)}
function sale(){const c=$('carga');c.classList.add('sale');setTimeout(()=>c.classList.add('ido'),calmo?0:520);setTimeout(()=>c.remove(),calmo?400:950)}
function falla(t){if(mal||listo)return;mal=true;$('frase').textContent=t;$('fallo').hidden=false;$('otravez').onclick=()=>location.reload();$('otravez').focus()}
const avanza=()=>{obj=Math.max(obj,.92*A.reduce((s,a)=>s+Math.min(a.n||0,a.b),0)/total)};
async function baja(a,vez=0){try{const r=await fetch(a.f+(a.v?'?v='+a.v:''));if(!r.ok)throw new Error(r.status);if(!r.body)return await r.blob();
    const R=r.body.getReader(),p=[];a.n=0;for(;;){const{done,value}=await R.read();if(done)break;p.push(value);a.n+=value.length;avanza()}return new Blob(p,{type:'text/javascript'})}
  catch(e){if(vez>1)throw e;await new Promise(s=>setTimeout(s,900*(vez+1)));return baja(a,vez+1)}}
const corre=(src,a)=>new Promise((si,no)=>{const s=document.createElement('script');s.src=src;s.onload=()=>{a.n=a.b;avanza();si()};s.onerror=()=>no(new Error(a.f));document.body.append(s)});
let roto='';addEventListener('error',e=>{if(e.message)roto=e.message});
(async()=>{requestAnimationFrame(cuadro);
  try{
    if(web){const b=await Promise.all(A.map(a=>baja(a)));for(let i=0;i<A.length;i++){const u=URL.createObjectURL(b[i]);await corre(u,A[i]);URL.revokeObjectURL(u)}}
    else for(const a of A)await corre(a.f,a); /* abierto con doble clic: sin servidor no se puede medir la descarga */
  }catch(e){falla('No se pudo descargar el juego. Revisa tu internet.');return}
  if(!window.juegoListo){falla('Tu navegador no pudo abrir el juego. Actualízalo o prueba con otro.');console.error(roto);return}
  listo=true;obj=1})();
})();
