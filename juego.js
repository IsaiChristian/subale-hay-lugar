/* Súbale, hay lugar. Lo abre carga.js después de los modelos; las pantallas están en index.html. */
/* ---------- Ajustes fáciles de cambiar ---------- */
const FARE=10, PRIZE=[500,300,150,50];
/* rivales: nombre, color de franja, número, velocidad. Siempre verdes, como los colectivos de Tuxtla; el color distinto es solo tuyo */
const VERDE='#12936a', RIVALS=[['La Consentida',VERDE,'15',11.9],['El Correcaminos',VERDE,'27',11.5],['Don Prisas',VERDE,'61',11.1]];
/* tu combi: lo que sale la primera vez; el jugador lo cambia en el menú */
const MIA={num:'48',color:'#e5196e'}, FRANJAS=[['Rosa','#e5196e'],['Amarillo','#ffc928'],['Azul','#2f6fde'],['Naranja','#ff6b3d'],['Morado','#7a48c9']];
try{const m=JSON.parse(localStorage.getItem('subale-combi'));if(m&&/^\d{1,3}$/.test(m.num)&&FRANJAS.some(f=>f[1]===m.color))Object.assign(MIA,{num:m.num,color:m.color})}catch(e){}
const SAY={go:['¡Vámonos, que es tarde!','¡Súbale, hay lugar!'],pax:['¡Recórranse para atrás!','¡Ahí cabe otro!','¡Uno más y nos vamos!','¡Pásele, sin pena!'],full:['¡En las piernas, joven!','¡Todavía cabe su suegra!'],
 hit:['¡Ese bache no estaba ayer!','¡Agárrense!','¡Se me cayó el pasaje!'],bump:['¡Fíjate, compadre!','¡Esa pintura es nueva!'],pay:['¡Pasaje a la mano!','¡No traigo cambio!'],pozol:['¡Con pozol, ni los siento!'],fall:['¡Por ahí no era!','¡Era un atajo!'],first:['¡Primero, como debe ser!'],bridge:['¡Puente de la Araña, no miren abajo!'],
 marimba:['¡La Marimba! Bajan los bailadores'],maya:['¡Cabeza Maya! Saluden a Pakal'],torre:['¡Torre Chiapas! Bajan los de traje'],cat:['¡Catedral! Persígnense y paguen'],cristo:['¡Copoya! Récenle a mis frenos'],rio:['¡El puente! No se asomen'],sanCat:['¡La Catedral! Abríguense bien'],arco:['¡El Arco! Sumen la panza'],pila:['¡La Pila! Ahí se refrescan'],canon:['¡El Cañón! Cuidado, cocodrilos'],templo:['¡Las Inscripciones! Suban ustedes'],palacio:['¡El Palacio! Bajan los reyes'],
 diana:['¡La Diana! Agáchense, trae arco'],last:['¡Última vuelta, agárrense!']};
const RANKS=['Rey de la ruta','Casi, casi','Chofer de planta','Chalán en prácticas'], LINES=['Los demás choferes te piden consejo.','Te ganaron por un semáforo.','Llegaste, que ya es ganancia.','El pasaje se bajó a empujar.'];
/* ------------------------------------------------ */
const $=i=>document.getElementById(i), calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=a=>a[Math.random()*a.length|0], RR=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* S.mode: menu, race o end. vista: qué pantalla del menú se ve (inicio, rutas, records o como) */
let vw=0,vh=0,S={mode:'menu',t:0}, vista='inicio', LAPS=2;

/* ---------- Dibujo 2D del chofer ---------- */
let g=null;
function rr(x,y,w,h,r,c){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}
function el(x,y,a,b,c){g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=c;g.fill()}
function poly(c,...p){g.beginPath();p.forEach(q=>g.lineTo(q[0],q[1]));g.closePath();g.fillStyle=c;g.fill()}
function txt(t,x,y,px,c,f='Chango, Arial Black'){g.font=px+'px '+f;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)}
/* Chofer plano: solo se usa si el navegador no puede con el de 3D (ver chofer 3D más abajo). */
function driver(x,y,r,m){
  rr(x-r*1.5,y+r*.95,r*3,r*1.6,r*.6,'#2f6fde'); poly('#fff',[x-r*.4,y+r*.9],[x+r*.4,y+r*.9],[x,y+r*1.6]);
  rr(x-r*.4,y+r*.6,r*.8,r*.7,r*.2,'#a96b43'); el(x-r*1.02,y+r*.1,r*.2,r*.28,'#b5764c'); el(x+r*1.02,y+r*.1,r*.2,r*.28,'#a0633c');
  el(x,y,r,r*1.12,'#c98a5e'); g.save(); g.beginPath(); g.ellipse(x,y,r,r*1.12,0,0,7); g.clip(); g.fillStyle='#8a432a33'; g.fillRect(x+r*.45,y-r*1.2,r,r*2.6); g.restore();
  const o=m==='ouch';
  if(m==='cool'){ rr(x-r*.78,y-r*.2,r*.7,r*.42,r*.14,'#2b1530'); rr(x+r*.08,y-r*.2,r*.7,r*.42,r*.14,'#2b1530'); g.fillStyle='#2b1530'; g.fillRect(x-r*.2,y-r*.12,r*.4,r*.1) }
  else for(const k of [-1,1]){ el(x+k*r*.4,y,r*.2,r*(o?.27:.17),'#fff'); el(x+k*r*.4+(calm?0:clamp(S.lane-S.x,-1,1)*r*.08),y+r*.02,r*.1,r*.1,'#2a1620'); g.lineCap='round'; g.lineWidth=r*.13; g.strokeStyle='#2a1620'; g.beginPath(); g.moveTo(x+k*r*.22,y-r*(o?.5:.3)); g.lineTo(x+k*r*.62,y-r*(o?.38:.36)); g.stroke() }
  el(x,y+r*.25,r*.16,r*.13,'#a9683f');
  if(o) el(x,y+r*.68,r*.22,r*.26,'#5a1524'); else { g.beginPath(); g.arc(x,y+r*.42,r*.42,.35,2.8); g.closePath(); g.fillStyle='#fff'; g.fill() }
  g.fillStyle='#2a1620'; g.beginPath(); g.moveTo(x,y+r*.36); g.quadraticCurveTo(x+r*.5,y+r*.32,x+r*.6,y+r*.58); g.quadraticCurveTo(x+r*.3,y+r*.56,x,y+r*.5); g.quadraticCurveTo(x-r*.3,y+r*.56,x-r*.6,y+r*.58); g.quadraticCurveTo(x-r*.5,y+r*.32,x,y+r*.36); g.fill();
  g.beginPath(); g.ellipse(x,y-r*.42,r*1.06,r*.95,0,Math.PI,0); g.fillStyle=MIA.color; g.fill(); el(x,y-r*.45,r*1.18,r*.2,MIA.color); el(x,y-r*.45,r*1.18,r*.2,'#0005'); el(x,y-r*.88,r*.3,r*.24,'#fff8ea'); txt(MIA.num,x,y-r*.87,r*(MIA.num.length>2?.22:.28),'#2b1530') }

function face(id,w,h,f){const c=$(id);if(c.width!==w*2||c.height!==h*2){c.width=w*2;c.height=h*2}g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,w,h);f()}
let mood='ok',moodT=0,sayT=0;
function speak(k,m){$('say').textContent=rnd(SAY[k]);$('say').hidden=false;sayT=1.9;if(m){mood=m;moodT=1.4}}
let popN=0;function pop(t,c){const s=document.createElement('span');s.textContent=t;s.style.color=c;if(t.length>12)s.style.fontSize='20px';s.style.marginTop=(popN++%3)*38+'px';$('pops').append(s);setTimeout(()=>s.remove(),1000)}
let ac,out,mute=false,beat=0,nextT=0; const TUNE=[72,0,76,79,0,76, 77,0,81,84,0,81, 79,0,83,86,83,79, 84,79,76,72,0,0], BASS=[48,53,55,48];
function audio(){ try{ ac=ac||new (window.AudioContext||webkitAudioContext)(); if(!out){out=ac.createGain();out.gain.value=mute?0:.5;out.connect(ac.destination)} ac.resume(); nextT=ac.currentTime+.1; beat=0 }catch(e){ac=null} }
function tone(m,t,v,l){ const f=440*2**((m-69)/12); for(const [k,a,d] of [[1,v,l],[4,v*.3,l*.25]]){ const o=ac.createOscillator(),q=ac.createGain(); o.frequency.value=f*k; q.gain.setValueAtTime(a,t); q.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(q).connect(out); o.start(t); o.stop(t+d) } }
function note(m,w=0){ if(ac&&out&&S.mode!=='menu') tone(m,ac.currentTime+w,.3,.35) }
function thud(){ if(!ac||!out||S.mode==='menu') return; const o=ac.createOscillator(),q=ac.createGain(),t=ac.currentTime; o.type='square'; o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(40,t+.25); q.gain.setValueAtTime(.3,t); q.gain.exponentialRampToValueAtTime(.001,t+.28); o.connect(q).connect(out); o.start(t); o.stop(t+.3) }
function music(){ if(!ac||!out||S.mode!=='race'||ac.state!=='running') return; if(nextT<ac.currentTime) nextT=ac.currentTime+.05; while(nextT<ac.currentTime+.15){ const i=beat%24; if(TUNE[i]) tone(TUNE[i],nextT,.13,.4); if(i%3===0) tone(BASS[i/6|0]+(i%6?7:0),nextT,.2,.5); beat++; nextT+=S.last?.105:.13 } }



/* ---------- Escena ---------- */
const T=THREE, scene=new T.Scene(); scene.background=new T.Color('#a8452f');
const cam=new T.OrthographicCamera(-1,1,1,-1,-30,170); let ren;
try{ren=new T.WebGLRenderer({canvas:$('c'),antialias:true})}catch(e){for(const b of['jugar','play']){$(b).disabled=true;$(b).textContent='Tu navegador no muestra 3D'}}
if(ren){ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap}
scene.add(new T.HemisphereLight('#fff6e6','#c9ab98',2.15));
const sun=new T.DirectionalLight('#fff0d0',2.5); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:90}); sun.shadow.bias=-.0006; sun.shadow.normalBias=.04; scene.add(sun,sun.target);
const mats={}, M=(c,r=.75)=>mats[c+r]||(mats[c+r]=new T.MeshStandardMaterial({color:c,roughness:r}));
const mesh=(geo,c,x=0,y=0,z=0,r)=>{const m=new T.Mesh(geo,typeof c==='string'?M(c,r):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d), cyl=(a,b,h,n=20)=>new T.CylinderGeometry(a,b,h,n), ball=(r,n=16)=>new T.SphereGeometry(r,n,n*.75|0);
let fontsOk=false;const redo=[], tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;g=c.getContext('2d');f(w,h);const t=new T.CanvasTexture(c);if(!fontsOk)redo.push(()=>{g=c.getContext('2d');f(w,h);t.needsUpdate=true});t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const label=(w,h,cw,ch,f)=>new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex(cw,ch,f),roughness:.8,side:T.DoubleSide}));

const SHIRT=['#e5196e','#ffc928','#2f6fde','#7a48c9','#ff6b3d','#fff4dc'];
/* comida gigante: [tipo, x, z, radio, giro] */

function prop(x,z,r,...m){const G=new T.Group();G.add(...m);G.position.set(x,0,z);world.add(G);solid.push({x,z,r});return G}
const lathe=(p,c,y=0)=>mesh(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),36),new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.7}),0,y,0);
function jicara(x,z,k){const G=prop(x,z,3.1*k,lathe([[0,0],[1.3,.05],[2.4,.7],[3,1.8],[3.05,2.5],[2.85,2.5],[2.8,1.8]],'#8a4524'),mesh(cyl(2.8,2.8,.1,36),'#fff6e4',0,2.1,0));for(let i=0;i<9;i++)G.add(mesh(ball(.2,8),'#f0dcae',Math.cos(i*2.4)*(.4+i*.22),2.17,Math.sin(i*2.4)*(.4+i*.22)));for(let i=0;i<14;i++)G.add(mesh(box(.5,.3,.1),i%2?'#ffc928':'#e5196e',Math.sin(i*.4488)*2.85,1.42,Math.cos(i*.4488)*2.85));G.children.slice(-14).forEach((m,i)=>m.rotation.y=i*.4488);G.scale.setScalar(k)}
function lime(x,z,h){if(h){const G=prop(x,z,1.1,mesh(new T.SphereGeometry(1.1,24,12,0,7,Math.PI/2,Math.PI/2),'#3f9b3a',0,1.1,0),mesh(cyl(1.1,1.1,.06,28),'#eaf5c0',0,1.1,0));for(let i=0;i<8;i++){const s=mesh(new T.CircleGeometry(.92,6,i*.7854+.08,.62),'#a9d65a',0,1.14,0);s.rotation.x=-Math.PI/2;G.add(s)}G.rotation.z=.0}else{const m=mesh(ball(1.15,24),'#4fae45',0,1.05,0,.45);m.scale.set(1.12,.95,1);prop(x,z,1.15,m)}}
function tamal(x,z,a){const b=mesh(new T.CapsuleGeometry(1.15,2.6,6,16),'#4d9a4a',0,.95,0);b.rotation.z=Math.PI/2;b.scale.set(.85,1,1.1);const G=prop(x,z,2.1,b);for(const k of[-.95,.95]){const t=mesh(new T.TorusGeometry(1.12,.09,8,24),'#e6cf8c',k,.95,0);t.rotation.y=Math.PI/2;t.scale.set(1.1,.88,1);G.add(t)}G.rotation.y=a}
function chile(x,z,a){const c=new T.CatmullRomCurve3([[-2,.4,0],[-.8,.45,.5],[.6,.45,.5],[2.2,.35,-.4]].map(p=>new T.Vector3(...p))),q=new T.TubeGeometry(c,24,.42,10),v=q.attributes.position;for(let i=0;i<=24;i++){const o=c.getPointAt(i/24),s=Math.max(.06,1-Math.pow(i/24,2.2));for(let j=0;j<=10;j++){const n=i*11+j;v.setXYZ(n,o.x+(v.getX(n)-o.x)*s,o.y+(v.getY(n)-o.y)*s,o.z+(v.getZ(n)-o.z)*s)}}q.computeVertexNormals();const st=mesh(cyl(.09,.13,.9,8),'#3f8a3a',-2.35,.55,-.1);st.rotation.z=1.1;prop(x,z,1.7,mesh(q,'#d6231c',0,0,0,.35),st).rotation.y=a}
function salsa(x,z){const l=label(2.5,1.7,320,220,(w,h)=>{g.fillStyle='#ffc928';g.fillRect(0,0,w,h);g.fillStyle='#e5196e';g.fillRect(0,0,w,22);g.fillRect(0,h-22,w,22);txt('SALSA',w/2,88,54,'#2b1530');txt('de la casa',w/2,152,42,'#2b1530',"'Baloo 2'")});const n=new T.CylinderGeometry(1.33,1.33,1.7,30,1,true,-1,2);l.geometry=n;l.position.y=1.7;l.rotation.y=Math.PI/4;prop(x,z,1.5,lathe([[0,0],[1.3,0],[1.3,3.1],[.55,4.2],[.5,5]],'#c2281c'),mesh(cyl(.62,.62,.9),'#2f8a45',0,5.3,0),l)}
function plato(x,z){const G=prop(x,z,3.4,lathe([[0,.1],[2.1,.12],[3.3,.6],[3.4,.6],[2.2,0],[0,0]],'#fffaf0'),lathe([[2.75,.4],[3.05,.53]],'#2f6fde',.03));for(let i=0;i<3;i++){const s=new T.Shape();s.absarc(0,0,1.35,0,Math.PI);const e=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2,curveSegments:20});for(const d of[-.32,.32]){const m=mesh(e,'#f2c14e',0,.25,(i-1)*1.35+d);m.rotation.x=d*.55;G.add(m)}for(let j=0;j<7;j++)G.add(mesh(ball(.2,8),['#8a3b20','#4fae45','#fff4dc'][j%3],(j-3)*.33,1.55-Math.abs(j-3)**2*.09,(i-1)*1.35+.08))}G.rotation.y=.7}
function salero(x,z){const G=prop(x,z,1,mesh(cyl(.75,.95,2,8),new T.MeshStandardMaterial({color:'#eaf6f6',roughness:.25}),0,1,0),mesh(cyl(.6,.78,.55,20),'#c9c3d2',0,2.25,0,.3));for(let i=0;i<5;i++)G.add(mesh(ball(.07,6),'#2b1530',Math.cos(i*1.257)*.32,2.53,Math.sin(i*1.257)*.32))}

/* ---------- Hitos ---------- El frente de cada uno mira hacia +z. */
const grp=(...m)=>{const G=new T.Group();G.add(...m);return G}, sc3=(m,x,y,z)=>(m.scale.set(x,y,z),m), rot=(m,x,y,z)=>(m.rotation.set(x,y,z),m), WH='#fffaf0';
/* monumentos chibi: modelos de Blender (monumentos-modelo.js), una sola pieza cada uno */
function monumento(k){const q=MONUMENTOS.m[k],G=new T.BufferGeometry(),c=deB64(q.c,Uint8Array),C=new Float32Array(c.length*3),L=MONUMENTOS.paleta.map(h=>new T.Color(h));c.forEach((m,i)=>L[m].toArray(C,i*3));
  G.setAttribute('position',new T.BufferAttribute(Float32Array.from(deB64(q.p,Int16Array),v=>v/3500),3));G.setAttribute('normal',new T.BufferAttribute(Float32Array.from(deB64(q.v,Int8Array),v=>v/127),3));G.setAttribute('color',new T.BufferAttribute(C,3));G.setIndex(new T.BufferAttribute(deB64(q.i,Uint16Array),1));
  const m=new T.Mesh(G,new T.MeshStandardMaterial({vertexColors:true,roughness:.65}));m.castShadow=m.receiveShadow=true;return m}

/* ---------- Mapas ----------
   pts: por dónde pasa la pista. tb: tamaño de la mesa. stops: [clave del monumento y de su frase, nombre, x, z, radio]. */
const flor=(x,y,r,c,k,h='#0b7a5d')=>{el(x-r*1.5,y+r*1.1,r*.9,r*.42,h);el(x+r*1.5,y+r*1.1,r*.9,r*.42,h);for(let a=0;a<6;a++)el(x+Math.cos(a*1.047)*r*.8,y+Math.sin(a*1.047)*r*.8,r*.56,r*.56,c);el(x,y,r*.45,r*.45,k)};
const MAPS=[
{id:'tuxtla',name:'Tuxtla',color:'#12a5a0',laps:2,arana:1,road:'#5a4560',kerb:['#e5196e','#fff8ea'],edge:'#0c7f80',floor:['#b5503a','#a8452f','#8c3725'],
 pts:[[10,38],[-12,38.5],[-34,37],[-50,30],[-54,17],[-45,7],[-32,6],[-20,13],[-6,16],[8,9.5],[24,-3.5],[38,-14],[52,-21],[54,-34],[40,-40],[22,-37],[8,-26],[-6,-35],[-24,-39],[-46,-38],[-56,-25],[-46,-13],[-28,-14],[-10,-7],[8,1.5],[28,12],[44,17],[53,28],[46,38],[28,39.5]],
 tb:{x0:-65,x1:62,z0:-50,z1:47},pozol:[182,470,624],
 stops:[['marimba','Parque de la Marimba',-26,28,3.6],['maya','Cabeza Maya',-38,-3,3.2],['torre','Torre Chiapas',22,-15,3.2],['cat','Catedral San Marcos',8,-39,3.8],['cristo','Cristo de Copoya',-39,-26,3.4],['diana','Diana Cazadora',37,28.5,3.8]],
 /* mantel de hule con flores */
 cloth(w){g.fillStyle='#12a5a0';g.fillRect(0,0,w,w);g.fillStyle='#0f9893';for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)g.fillRect(i*128,j*128,128,128);flor(128,128,34,'#ff5c9a','#ffd23c');flor(384,384,34,'#fff4dc','#ff7a3d');flor(384,128,20,'#ffd23c','#e5196e');flor(128,384,20,'#ff8a4c','#fff4dc')},
 food:[[3,3.5,1,(x,z)=>plato(x,z)],[3,3.3,3,(x,z)=>jicara(x,z,1.05)],[3,1.5,6,(x,z)=>salsa(x,z)],[5,2.2,1,(x,z,q)=>tamal(x,z,q)],[3,1,2.5,(x,z)=>salero(x,z)],[5,2.2,0,(x,z,q)=>chile(x,z,q)],[6,1.2,1,(x,z)=>lime(x,z,1)],[6,1.2,1,(x,z)=>lime(x,z,0)]]},
{id:'sancris',name:'San Cristóbal',color:'#7a2f8f',laps:3,road:'#4c4a58',kerb:['#ffc928','#fff8ea'],edge:'#4d1a5e',floor:['#8a5a34','#7a4c2a','#5e3a20'],
 pts:[[10,28],[-8,28.5],[-26,26.5],[-37,15],[-31,2],[-17,-1],[-10,-12],[-19,-24],[-8,-36],[10,-35],[17,-22],[10,-10],[16,2],[30,4],[38,15],[29,27]],
 tb:{x0:-46,x1:47,z0:-45,z1:37},pozol:[150],
 stops:[['sanCat','Catedral de San Cristóbal',-18,14,4.2],['arco','Arco del Carmen',28,-6,3.6]],
 /* textil de Zinacantán: flores bordadas sobre morado */
 cloth(w){g.fillStyle='#6d2a86';g.fillRect(0,0,w,w);g.fillStyle='#7b3396';for(let i=0;i<w;i+=32)g.fillRect(i,0,16,w);const c=[['#ff4f9a','#ffd23c'],['#4fb8ff','#fff4dc'],['#ff7a3d','#ffd23c'],['#d9b3ff','#e5196e']];for(let i=0;i<3;i++)for(let j=0;j<3;j++){const q=c[(i+j*2)%4];flor(85+i*171,85+j*171,(i+j)%2?20:32,q[0],q[1],'#2fae7a')}},
 food:[[6,1.7,1.5,(x,z)=>cafe(x,z)],[7,1.4,1,(x,z,q)=>ambar(x,z,q)],[5,1.9,1,(x,z,q)=>pan(x,z,q)],[3,2.2,1,(x,z,q)=>tamal(x,z,q)],[2,3.3,3,(x,z)=>jicara(x,z,1.05)]]},
{id:'chiapa',name:'Chiapa de Corzo',color:'#231a22',laps:3,road:'#7a5a52',kerb:['#e2431e','#fff8ea'],edge:'#120c12',floor:['#d9a05a','#cf944e','#b57c3c'],
 pts:[[-22,31],[-36,25],[-43,12],[-35,0],[-18,-3],[-2,2],[14,9],[30,14],[45,8],[47,-8],[37,-20],[21,-22],[9,-12],[5,3],[1,17],[-7,28]],
 tb:{x0:-53,x1:57,z0:-32,z1:41},pozol:[60],
 stops:[['pila','La Pila',-21,-13,3.9],['canon','Cañón del Sumidero',28,-4,4.6]],
 /* laca negra con flores, como las jícaras de Chiapa */
 cloth(w){g.fillStyle='#231a22';g.fillRect(0,0,w,w);const q=(x,y,r,c,d)=>{for(const k of[-1,1]){el(x+k*r*1.5,y+r*.7,r*.7,r*.3,'#3f9b4a');el(x+k*r*1.1,y-r*1.1,r*.5,r*.24,'#6fc25a')}for(let a=0;a<8;a++)el(x+Math.cos(a*.785)*r*.75,y+Math.sin(a*.785)*r*.75,r*.42,r*.42,c);el(x,y,r*.6,r*.6,d);el(x,y,r*.25,r*.25,'#ffd23c')};q(130,130,44,'#e5352b','#ff8a7a');q(390,380,44,'#ff8ab8','#fff4dc');q(390,120,26,'#4fb8ff','#fff4dc');q(130,390,26,'#ffc928','#e2571e');for(let i=0;i<14;i++)el((i*197)%512,(i*311+60)%512,5,5,i%2?'#ffd23c':'#fff4dc')},
 food:[[6,1.7,2,(x,z,q)=>chinchin(x,z,q)],[3,3.3,3,(x,z)=>jicara(x,z,1.05)],[4,1.8,3,(x,z)=>parachico(x,z)],[3,3.5,1,(x,z)=>plato(x,z)],[5,2.2,0,(x,z,q)=>chile(x,z,q)]]},
{id:'palenque',name:'Palenque',color:'#c79a4b',laps:3,road:'#66705c',kerb:['#1f8f5c','#f7ecd0'],edge:'#8a6428',floor:['#2f6b45','#28603d','#1d4a2e'],
 pts:[[12,30],[-8,30.5],[-28,30],[-42,22],[-43,7],[-31,-4],[-30,-18],[-18,-30],[0,-33],[17,-27],[21,-13],[9,-3],[11,11],[25,14],[39,6],[49,17],[36,29.5]],
 tb:{x0:-54,x1:59,z0:-43,z1:40},pozol:[170],
 stops:[['templo','Templo de las Inscripciones',-24,15,5],['palacio','El Palacio',-4,-15,4.8]],
 /* petate tejido */
 cloth(w){g.fillStyle='#c79a4b';g.fillRect(0,0,w,w);const s=64;for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=(i+j)%2;g.fillStyle=v?'#d8ae5e':'#bd8e40';g.fillRect(i*s+2,j*s+2,s-4,s-4);g.fillStyle=v?'#c89c4e':'#ab7f36';for(let k=1;k<4;k++)v?g.fillRect(i*s+2,j*s+k*16-1,s-4,2.5):g.fillRect(i*s+k*16-1,j*s+2,2.5,s-4)}},
 food:[[9,2,1,(x,z,q)=>hoja(x,z,q)],[7,1.7,1,(x,z,q)=>cacao(x,z,q)],[2,3.3,3,(x,z)=>jicara(x,z,1.05)],[4,2.2,1,(x,z,q)=>tamal(x,z,q)],[5,1.3,1.5,(x,z)=>piedra(x,z)]]}
];
/* antojos y artesanías de los mapas nuevos */
function cafe(x,z){const h=mesh(new T.TorusGeometry(.55,.14,8,18),'#2f6fde',1.35,1,0);prop(x,z,1.7,lathe([[0,0],[1.6,.05],[1.7,.18],[0,.14]],'#fffaf0'),lathe([[0,.15],[.8,.15],[1.2,.9],[1.25,1.7],[1.13,1.7],[1.08,1.4]],'#2f6fde'),mesh(cyl(1.1,1.1,.05,28),'#4a2413',0,1.5,0),mesh(cyl(.45,.45,.06,20),'#b5794a',.1,1.51,.1),h).rotation.y=-.8}
function ambar(x,z,a){const c=new T.MeshStandardMaterial({color:'#ff9a1f',emissive:'#b84a00',emissiveIntensity:.35,roughness:.12}),m=mesh(new T.DodecahedronGeometry(1.15,0),c,0,.8,0);m.scale.set(1.15,.75,.9);const n=mesh(new T.DodecahedronGeometry(.5,0),c,1.05,.4,.7);prop(x,z,1.4,m,n).rotation.y=a}
function pan(x,z,a){const m=mesh(ball(1.6,24),'#d98f45',0,.35,0);m.scale.set(1.15,.62,1);const G=prop(x,z,1.9,m);for(let i=0;i<5;i++){const s=mesh(new T.TorusGeometry(1.45,.09,6,20,Math.PI),'#fbe3b0',0,.15,0);s.scale.set(1.12,.82,1);s.rotation.y=i*.628;G.add(s)}G.rotation.y=a}
function chinchin(x,z,a){const s=mesh(cyl(.13,.17,1.9,10),'#8a4524',-1.5,.75,0);s.rotation.z=Math.PI/2;const G=prop(x,z,1.7,mesh(ball(.95,22),'#e2431e',.2,.92,0),s);for(let i=0;i<6;i++){const c=i*1.047;G.add(mesh(ball(.2,8),i%2?'#ffc928':'#fffaf0',.2+Math.cos(c)*.62,1.5,Math.sin(c)*.62))}G.add(mesh(ball(.24,8),'#4fb8ff',.2,1.78,0));G.rotation.y=a}
function parachico(x,z){/* máscara y montera de ixtle */const G=prop(x,z,1.8,mesh(cyl(1.3,1.5,.35,20),'#6b3218',0,.17,0),mesh(new T.CapsuleGeometry(.72,.55,6,16),'#f0b48c',0,1.45,.1)),I='#f2d27a';const m=mesh(new T.SphereGeometry(1.2,22,10,0,7,0,1.75),I,0,1.95,-.2);G.add(m);for(let i=0;i<20;i++){const a=i*.314;const f=mesh(new T.CapsuleGeometry(.11,.8,3,6),i%2?I:'#e3bb58',Math.sin(a)*1.15,2.2,-.2+Math.cos(a)*1.0);f.rotation.set(Math.cos(a)*.75,0,-Math.sin(a)*.75);G.add(f)}for(const k of[-1,1])G.add(mesh(ball(.09,8),'#2b1530',k*.27,1.62,.8),mesh(ball(.14,8),'#e58a78',k*.42,1.32,.7));G.add(mesh(box(.42,.09,.1),'#c2281c',0,1.12,.8),mesh(box(.5,.08,.1),'#5a2c1a',0,1.27,.82));G.rotation.y=Math.PI/4}
function hoja(x,z,a){const s=new T.Shape();s.moveTo(-2,0);s.bezierCurveTo(-1,1.35,1,1.2,2.1,0);s.bezierCurveTo(1,-1.2,-1,-1.35,-2,0);const m=mesh(new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false,curveSegments:16}),'#2f8f4a',0,.15,0);m.rotation.x=-Math.PI/2;const G=prop(x,z,1.9,m,mesh(box(3.9,.05,.1),'#8fd07a',0,.25,0));for(let i=0;i<5;i++)for(const k of[-1,1]){const v=mesh(box(.75,.04,.05),'#8fd07a',-1+i*.55,.25,k*.35);v.rotation.y=-k*.8;G.add(v)}G.rotation.y=a}
function cacao(x,z,a){const b=mesh(ball(1,20),'#b5481f',0,.7,0,.5);b.scale.set(1.65,.72,.72);const G=prop(x,z,1.7,b,mesh(cyl(.09,.12,.6,8),'#5a3a1e',-1.8,.75,0));G.children[1].rotation.z=1.4;for(let i=0;i<6;i++){const r=mesh(new T.TorusGeometry(.98,.07,6,22,Math.PI),'#d96a2f',0,.7,0);r.scale.set(1.66,.74,.74);r.rotation.x=i*.52-1.3;G.add(r)}G.rotation.y=a}
function piedra(x,z){const m=mesh(new T.DodecahedronGeometry(1.2,0),'#a8a595',0,.6,0);m.scale.y=.75;prop(x,z,1.3,m,mesh(new T.DodecahedronGeometry(.55,0),'#8f8c7c',1,.3,.8),mesh(ball(.5,8),'#4fae45',-.3,1.2,.1)).children[2].scale.y=.4}

/* pasajeros: seis modelos de Blender (pasajeros-modelo.js); aquí cambian de ropa y tono de piel */
const SKIN=['#d2946a','#b87850','#e6b186','#96603f'], ROPA=['#e5196e','#ffc928','#2f6fde','#7a48c9','#ff6b3d','#1fa38c'];
const deB64=(b,A)=>new A(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer), GMAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.6});
const GPAL=GENTE.paleta.map(c=>new T.Color(c)), iPiel=GENTE.nombres.indexOf('Piel'), iRopa=GENTE.nombres.indexOf('Ropa');
const TIPOS=GENTE.tipos.map(q=>({c:deB64(q.c,Uint8Array),i:new T.BufferAttribute(deB64(q.i,Uint16Array),1),v:{},p:new T.BufferAttribute(Float32Array.from(deB64(q.p,Int16Array),v=>v/20000),3),n:new T.BufferAttribute(Float32Array.from(deB64(q.v,Int8Array),v=>v/127),3)}));
function person(t=Math.random()*TIPOS.length|0){const q=TIPOS[t],s=Math.random()*SKIN.length|0,r=Math.random()*ROPA.length|0,k=s+'-'+r;
  if(!q.v[k]){const G=q.v[k]=new T.BufferGeometry(),a=new T.Color(SKIN[s]),b=new T.Color(ROPA[r]),c=new Float32Array(q.c.length*3);q.c.forEach((m,i)=>(m===iPiel?a:m===iRopa?b:GPAL[m]).toArray(c,i*3));G.setAttribute('position',q.p);G.setAttribute('normal',q.n);G.setAttribute('color',new T.BufferAttribute(c,3));G.setIndex(q.i)}
  const m=new T.Mesh(q.v[k],GMAT);m.castShadow=m.receiveShadow=true;return m}

/* combis: el modelo viene de Blender (combi-modelo.js); el número y la franja se pintan aquí */
const CK=.93, TECHO=1.86, INK='#2b2430', buf=(b,A)=>new A(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);
const PAL=COMBI.paleta.map(c=>new T.Color(c)), PIEZAS=COMBI.piezas.map(p=>({n:p.n,p:p.p.map(v=>v*CK),g:p.g.map(q=>{const G=new T.BufferGeometry();
  G.setAttribute('position',new T.BufferAttribute(Float32Array.from(buf(q.p,Int16Array),v=>v/12000*CK),3));G.setAttribute('normal',new T.BufferAttribute(Float32Array.from(buf(q.n,Int8Array),v=>v/127),3));G.setIndex(new T.BufferAttribute(buf(q.i,Uint16Array),1));
  if(q.u)G.setAttribute('uv',new T.BufferAttribute(buf(q.u,Uint16Array),2,true));
  if(q.c)G.setAttribute('color',new T.BufferAttribute(Float32Array.from([...buf(q.c,Uint8Array)].flatMap(i=>PAL[i].toArray())),3));return{m:q.m,G}})}));
const imgTex=src=>{const t=new T.Texture(),i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true};i.src=src;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const ROT=imgTex(COMBI.rotulos), calca=(map,color='#fff')=>new T.MeshStandardMaterial({map,color,roughness:.6,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const CM={fijo:new T.MeshStandardMaterial({vertexColors:true,roughness:.42}),brillo:new T.MeshStandardMaterial({vertexColors:true,roughness:.16}),rotulos:calca(ROT)};
/* escribe con la tira de números: 0-9, R y guion */
const DIG=new Image(), pend=new Set();DIG.onload=()=>{pend.forEach(f=>f());pend.clear()};DIG.src=COMBI.digitos;
function cifra(t,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),X=new T.CanvasTexture(c);X.colorSpace=T.SRGBColorSpace;X.anisotropy=8;let v=t,tinta=INK,placa='';
  const pinta=()=>{x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);const L=[...v],H=placa?h*.86:h,cw=Math.min(H*.57,w*(placa?.92:1)/L.length);L.forEach((k,i)=>{const q='0123456789R-'.indexOf(k);x.drawImage(DIG,q*100,0,100,176,w/2+(i-L.length/2)*cw,(h-H)/2,cw,H)});x.globalCompositeOperation='source-in';x.fillStyle=tinta;x.fillRect(0,0,w,h);if(placa){x.globalCompositeOperation='destination-over';x.fillStyle=placa;x.beginPath();x.roundRect(2,2,w-4,h-4,h*.2);x.fill()}X.needsUpdate=true};
  return{X,pon(n,c=INK,f=''){v=n;tinta=c;placa=f;if(DIG.complete&&DIG.naturalWidth)pinta();else pend.add(pinta)}}}
function combi(color,num,me){const G=new T.Group(),B=new T.Group();G.add(B);G.B=B;G.W=[];
  const nt=cifra(num,512,352),rt=cifra(num,512,176),mt={...CM,banda:new T.MeshStandardMaterial({roughness:.4}),texto:calca(ROT),numero:calca(nt.X),ruta:calca(rt.X)};
  for(const p of PIEZAS){const o=p.n==='Cuerpo'?B:new T.Group();if(o!==B){o.position.set(...p.p);o.rotation.order='YXZ';o.del=p.n[6]==='F';G.add(o);G.W.push(o)}
    for(const q of p.g){const m=new T.Mesh(q.G,mt[q.m]);m.castShadow=q.m==='fijo';m.receiveShadow=true;o.add(m)}}
  /* cambia franja y número en cualquier momento */
  G.pinta=(c,n)=>{const k=new T.Color(c);t=k.r*.21+k.g*.72+k.b*.07>.3?INK:'#fffdf6';mt.banda.color.copy(k);mt.texto.color.set(t);nt.pon(n,t,c);rt.pon('R-'+n)};G.pinta(color,num);
  G.seats=new T.Group();B.add(G.seats);if(me){G.ar=mesh(new T.ConeGeometry(.6,1,4),new T.MeshBasicMaterial({color:'#fffaf0',depthTest:false}),0,4.1,0);G.ar.castShadow=false;G.ar.renderOrder=9;G.ar.rotation.x=Math.PI;G.add(G.ar)}
  G.sh=new T.Mesh(ball(2,20),new T.MeshBasicMaterial({color:'#fff3a0',transparent:true,opacity:.3,depthWrite:false}));G.sh.position.y=1;G.add(G.sh);scene.add(G);return G}
/* chofer 3D: modelo de Blender (chofer-modelo.js). Sale de cuerpo entero en el menú y manejando en el espejo */
/* se pinta en el mismo lienzo del juego, recortado al lugar del espejo o del menú: así no cuesta otro contexto 3D */
const CH=(()=>{if(!ren)return null;
  const sc=new T.Scene(),cm=new T.PerspectiveCamera(20,1,.1,20),luz=new T.DirectionalLight('#fff0d8',2.1),G=new T.Group(),H=new T.Group(),q={};
  sc.add(new T.HemisphereLight('#fff8ee','#c79a86',2.1),luz,G);luz.position.set(-1.6,2.6,3);
  const col=CHOFER.paleta.map(c=>new T.Color(c)),iG=CHOFER.nombres.indexOf('Gorra'),iV=CHOFER.nombres.indexOf('Visera'),num=cifra(MIA.num,512,352),mt=new T.MeshStandardMaterial({vertexColors:true,roughness:.55});let cab,ci;
  G.add(H);H.position.set(0,.55,0);
  for(const p of CHOFER.piezas){const g=new T.BufferGeometry(),c=deB64(p.c,Uint8Array),C=new Float32Array(c.length*3);c.forEach((m,i)=>col[m].toArray(C,i*3));
    g.setAttribute('position',new T.BufferAttribute(Float32Array.from(deB64(p.p,Int16Array),v=>v/20000),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(deB64(p.v,Int8Array),v=>v/127),3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(deB64(p.i,Uint16Array),1));
    if(p.u)g.setAttribute('uv',new T.BufferAttribute(deB64(p.u,Uint16Array),2,true));
    const m=q[p.n]=new T.Mesh(g,p.u?new T.MeshStandardMaterial({map:num.X,roughness:.6}):mt);m.position.set(...p.o);
    if(/^(Cabeza|Parche|Ojos|Boca|Lentes)/.test(p.n)){m.position.y-=.55;H.add(m)}else G.add(m);if(p.n==='Cabeza'){cab=g;ci=c}}
  const eje=new T.Vector3(0,.435,.9).normalize();let t=0,ojo=2;
  /* ventanillas del espejo: el paisaje pasa según lo que avanzas */
  const F=new T.Group();sc.add(F);const VT=[-1,1].map(k=>{const X=tex(128,96,(w,h)=>{g.fillStyle='#8fd3d6';g.fillRect(0,0,w,h);g.fillStyle='#5fb98a';g.fillRect(0,66,w,30);g.fillStyle='#3f9b6a';for(const u of[14,58,98]){g.beginPath();g.arc(u,66,13+u%5,0,7);g.fill()}});X.wrapS=T.RepeatWrapping;
    const a=.13,b=.16,c=.03,S=new T.Shape();S.moveTo(-a+c,-b);S.lineTo(a-c,-b);S.quadraticCurveTo(a,-b,a,-b+c);S.lineTo(a,b-c);S.quadraticCurveTo(a,b,a-c,b);S.lineTo(-a+c,b);S.quadraticCurveTo(-a,b,-a,b-c);S.lineTo(-a,-b+c);S.quadraticCurveTo(-a,-b,-a+c,-b);
    const Q=new T.ShapeGeometry(S,4),u=Q.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(u.getX(i)+a)/(2*a)*.8,(u.getY(i)+b)/(2*b));const m=new T.Mesh(Q,new T.MeshBasicMaterial({map:X}));m.position.set(k*.60,1.0,-.6);m.scale.set(1.25,1.25,1);F.add(m);return{X,k}});
  return{tinte(){const a=new T.Color(MIA.color),b=a.clone().multiplyScalar(.5),C=cab.attributes.color;ci.forEach((m,i)=>{const k=m===iG?a:m===iV?b:0;if(k)C.setXYZ(i,k.r,k.g,k.b)});C.needsUpdate=true;num.pon(MIA.num,INK,'#fff8ea')},
    foto(cara,dt){const b=$(cara?'mir':'hero').getBoundingClientRect(),o=$('c').getBoundingClientRect(),m=cara?7:0,w=b.width-2*m,h=b.height-2*m;if(w<2||h<2)return;const X=b.left-o.left+m,Y=o.bottom-b.bottom+m,st=cara?-me.steer:0,md=cara?mood:'ok';t+=calm?0:dt;ojo-=dt;if(ojo<-.13)ojo=1.6+Math.random()*2.6;
      const on={BrazosVolante:cara,Volante:cara,Zapatito:cara,Saluda:!cara,Cadera:!cara,OjosOk:md==='ok',BocaOk:md==='ok',OjosSusto:md==='ouch',BocaSusto:md==='ouch',Lentes:md==='cool'};for(const k in on)q[k].visible=on[k];
      H.rotation.set(md==='ouch'?-.06:0,st*.38,-st*.10+(cara?0:Math.sin(t*2.6)*.05),'YXZ');q.OjosOk.rotation.y=st*.12;q.OjosOk.scale.y=ojo<0&&!calm?.12:1;
      const habla=cara&&sayT>0&&!calm?Math.abs(Math.sin(t*13)):0;q.BocaOk.scale.y=1+habla*.07;q.BocaSusto.scale.y=1+habla*.05;
      q.Volante.quaternion.setFromAxisAngle(eje,-st*.6);q.Zapatito.rotation.z=st*.45+Math.sin(t*4)*.07;q.Saluda.rotation.z=Math.sin(t*7)*.16-.04;
      G.position.y=cara?(calm?0:Math.sin(t*19)*.004*clamp(me.v/6,0,1)):Math.abs(Math.sin(t*2.6))*.018;G.position.x=st*.03;G.rotation.y=cara?0:.10;
      F.visible=cara;for(const v of VT)v.X.offset.x=-v.k*me.prog*.045;cm.aspect=w/h;
      if(cara){cm.fov=11.6;cm.position.set(0,.95,4.4);cm.lookAt(0,.84,0)}else{cm.fov=16.6;cm.position.set(.05,1.15,4.4);cm.lookAt(.05,.61,0)}cm.updateProjectionMatrix();
      ren.autoClear=false;ren.setViewport(X,Y,w,h);ren.setScissor(X,Y,w,h);ren.setScissorTest(true);if(cara){ren.setClearColor('#ffe9b8',1);ren.clear(true,true,false)}else ren.clearDepth();
      ren.render(sc,cm);ren.setScissorTest(false);ren.setViewport(0,0,vw,vh);ren.setClearColor('#000',0);ren.autoClear=true}}})();
const cars=[['Tú',MIA.color,MIA.num,12.7],...RIVALS].map((r,i)=>({name:r[0],me:!i,top:r[3],m:combi(r[1],r[2],!i),color:r[1],on:[]})), me=cars[0];

/* ---------- Construcción del mapa elegido ---------- */
let dots=null,fondo=null,piso=null;let MP=MAPS[0],N,P,TA,HT,STEP,BR,LOW,TB,STOPS=[],items=[],solid=[],world=new T.Group();
const SMOOTH=130, HW=3.3, BH=4.3, mod=i=>((Math.round(i)%N)+N)%N;
const ground=q=>{const a=Math.floor(q),f=q-a;return HT[mod(a)]*(1-f)+HT[mod(a+1)]*f}, onBr=q=>Math.abs(mod(q)-BR)*STEP;
const RAD=()=>Math.min(...P.map((p,i)=>Math.hypot(P[i].x-P[(i+4)%N].x,P[i].z-P[(i+4)%N].z)/Math.max(1e-6,TA[i].angleTo(TA[(i+4)%N]))));
const at=(i,o=0,y=0)=>{i=((Math.round(i)%N)+N)%N;return new T.Vector3(P[i].x+TA[i].z*o,P[i].y+y,P[i].z-TA[i].x*o)}, dir=i=>{const t=TA[((Math.round(i)%N)+N)%N];return Math.atan2(t.x,t.z)};
function ribbon(o0,o1,y,col,from=0,to=N){ const v=[],c=[],ix=[],k=new T.Color(); for(let i=from;i<=to;i++){const a=at(i,o0,y),b=at(i,o1,y);v.push(a.x,a.y,a.z,b.x,b.y,b.z);k.set(typeof col==='function'?col(i):col);c.push(k.r,k.g,k.b,k.r,k.g,k.b)} for(let i=0;i<to-from;i++){const q=i*2;ix.push(q,q+2,q+1,q+1,q+2,q+3)}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(v,3));G.setAttribute('color',new T.Float32BufferAttribute(c,3));G.setIndex(ix);G.computeVertexNormals();const m=new T.Mesh(G,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}));m.receiveShadow=true;world.add(m);return m }
const add=(type,i,o,n)=>{const G=new T.Group();G.position.copy(at(i,o));items.push({type,i,o,n,G,off:0,y:HT[mod(i)]});world.add(G);return G};
function fill(it){it.G.clear();const t0=Math.random()*TIPOS.length|0,sal=rnd([1,5]);it.people=Array.from({length:it.n},(_,k)=>person((t0+k*sal)%TIPOS.length));it.people.forEach((p,k)=>{const e=(k-(it.n-1)/2)*.8;p.position.set(e*.7+(k%2)*.3,.02,-e*.7+(k%2)*.3);p.rotation.set(-.3,Math.PI/4,0,'YXZ');p.scale.setScalar(1.25);it.G.add(p)})}

function build(m){
  if(world.parent){world.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const q of[].concat(o.material)){q.map?.dispose()}}});scene.remove(world)}
  world=new T.Group();scene.add(world);MP=m;TB=m.tb;LAPS=m.laps;items=[];solid=[];fondo=new T.Color(m.floor[1]);
/* circuito */
const curve=new T.CatmullRomCurve3(MP.pts.map(p=>new T.Vector3(p[0],0,p[1])),true,'centripetal');
curve.arcLengthDivisions=3000; N=Math.round(curve.getLength()/.6); P=curve.getSpacedPoints(N).slice(0,N);
/* suaviza las curvas para que ninguna sea más cerrada que la pista */
for(let k=0;k<SMOOTH;k++)P=P.map((p,i)=>p.clone().multiplyScalar(.5).addScaledVector(P[(i+1)%N],.25).addScaledVector(P[(i+N-1)%N],.25));
{const c=new T.CatmullRomCurve3(P,true);c.arcLengthDivisions=6000;P=c.getSpacedPoints(N).slice(0,N)}
TA=P.map((p,i)=>P[(i+1)%N].clone().sub(P[(i+N-1)%N]).normalize()), STEP=P[0].distanceTo(P[1]);
/* cruce: el tramo de regreso pasa por arriba, en el puente */
BR=LOW=-9999;{let b=1.2;for(let i=0;i<N;i++)for(let j=i+80;j<N-45;j++){const d=P[i].distanceTo(P[j]);if(d<b){b=d;LOW=i;BR=j}}}
HT=P.map((p,i)=>{const d=Math.abs(i-BR)*STEP,k=clamp((21-d)/14,0,1);return BH*k*k*(3-2*k)});P.forEach((p,i)=>p.y=HT[i]);
{ /* mesa con mantel de hule */
  const t=tex(512,512,MP.cloth); t.wrapS=t.wrapT=T.RepeatWrapping; const w=TB.x1-TB.x0,d=TB.z1-TB.z0; t.repeat.set(w/13,d/13);
  const top=mesh(box(w,1,d),M('#7c3d22'),(TB.x0+TB.x1)/2,-.55,(TB.z0+TB.z1)/2); top.material=[M(MP.edge),M(MP.edge),new T.MeshStandardMaterial({map:t,roughness:.55}),M(MP.edge),M(MP.edge),M(MP.edge)]; world.add(top);
  const f=tex(256,256,w=>{g.fillStyle=MP.floor[0];g.fillRect(0,0,w,w);g.fillStyle=MP.floor[1];g.fillRect(0,0,128,128);g.fillRect(128,128,128,128);g.strokeStyle=MP.floor[2];g.lineWidth=4;g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128)}); f.wrapS=f.wrapT=T.RepeatWrapping; f.repeat.set(18,18);
  const fl=new T.Mesh(new T.PlaneGeometry(260,260),new T.MeshBasicMaterial({map:f,color:'#c9a59a'}));fl.rotation.x=-Math.PI/2;fl.position.y=-22;world.add(fl);piso=fl;
}
ribbon(-HW-.15,HW+.15,.0,MP.road); const kerb=i=>(i/4|0)%2?MP.kerb[0]:MP.kerb[1]; ribbon(HW-.05,HW+.5,.03,kerb); ribbon(-HW-.5,-HW+.05,.03,kerb);
for(let i=6;i<N;i+=12) ribbon(-.09,.09,.025,'#f3d9a0',i,i+5);
{ /* meta y parada */
  for(let r=0;r<2;r++)for(let k=0;k<11;k++){const m=mesh(box(HW*2/11,.02,.6),(r+k)%2?'#fff8ea':'#2b1530');m.position.copy(at(0,-HW+(k+.5)*HW*2/11,.05));m.position.x+=(r-.5)*.6*Math.sin(dir(0));m.position.z+=(r-.5)*.6*Math.cos(dir(0));m.rotation.y=dir(0);m.castShadow=false;world.add(m)}
  ribbon(-HW+.2,HW-.2,.03,'#19b36b',-11,-2);
  const A=new T.Group();A.position.copy(at(0));A.rotation.y=dir(0);for(const k of[-1,1])A.add(mesh(cyl(.16,.16,4.6),'#e5196e',k*(HW+1),2.3,0),mesh(ball(.3),'#ffc928',k*(HW+1),4.7,0));
  for(const s of[0,Math.PI]){const b=label(HW*2+2,1.3,1024,156,(w,h)=>{g.fillStyle='#0c7f4a';g.fillRect(0,0,w,h);g.fillStyle='#ffc928';g.fillRect(0,0,w,10);g.fillRect(0,h-10,w,10);txt('PARADA Y META',w/2,h/2+4,72,'#fff')});b.position.set(0,4,s?-.03:.03);b.rotation.y=s;b.material.side=T.FrontSide;b.castShadow=true;A.add(b)}
  const pc=['#e5196e','#ffc928','#fff8ea','#7a48c9','#ff6b3d'];for(let k=0;k<9;k++){const f=mesh(new T.PlaneGeometry(.78,.62),new T.MeshStandardMaterial({color:pc[k%5],side:T.DoubleSide}),(k-4)*.93,3.02,0);A.add(f)} world.add(A)
}
/* ---------- Puente de la Araña: atirantado, con dos pilones al centro ---------- */
if(BR>0){ const a=BR-Math.round(21/STEP),b=BR+Math.round(21/STEP), side=(o,fn,c)=>{const v=[],ix=[];for(let i=a;i<=b;i++){const p=at(i,o),y=p.y;v.push(p.x,y+.02,p.z,p.x,fn(i,y),p.z)}for(let i=0;i<b-a;i++){const q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(v,3));G.setIndex(ix);G.computeVertexNormals();const m=new T.Mesh(G,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.9}));m.castShadow=m.receiveShadow=true;world.add(m)};
  for(const k of[-1,1]){side(k*(HW+.5),(i,y)=>onBr(i)<9?y-.8:0,'#e9dfe0');side(k*(HW+.35),(i,y)=>y+(y>.3?.55:0),MP.arana?'#ecebe6':'#c98a5e')}
  const un=ribbon(-HW-.5,HW+.5,-.8,'#8d7f8f',BR-Math.round(9/STEP),BR+Math.round(9/STEP));un.castShadow=true;
  const beam=(p,q,r,c)=>{const m=mesh(cyl(r,r,p.distanceTo(q),6),c);m.position.copy(p).add(q).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.clone().sub(p).normalize());world.add(m)};
  if(MP.arana){for(const k of[-1,1]){const i=BR+k*Math.round(6.2/STEP),g0=new T.Group();g0.position.copy(at(i));g0.rotation.y=dir(i);g0.add(mesh(new T.CylinderGeometry(.92,.5,4.3,4),'#d9d5cc',0,2.15,0),mesh(box(1.3,.12,1.3),'#c2bdb3',0,4.34,0));g0.children[0].rotation.y=Math.PI/4;const pl=mesh(box(1.3,BH,1.3),'#cfc3cb',0,-BH/2-.4,0);g0.add(pl);world.add(g0);
    for(const d of[-1,1])for(let q=1;q<=4;q++){const e=i+d*Math.round(q*1.45/STEP);for(const w of[-.16,.16])beam(at(i,w,3.95-(4-q)*.5),at(e,w,.1),.05,'#fbfaf5')}}
  for(let i=BR-Math.round(9/STEP);i<BR+Math.round(9/STEP);i+=2){const m=mesh(box(.5,.28,1.05),'#e6e2d9');m.position.copy(at(i,0,.14));m.rotation.y=dir(i);world.add(m)} } }
STOPS=MP.stops.map(([key,name,x,z,r])=>{
    let i=0,b=1e9;P.forEach((p,j)=>{const d=Math.hypot(p.x-x,p.z-z);if(d<b&&p.y<.05&&Math.hypot(p.x-x-.1,p.z-z)<99&&(p.x-x)+(p.z-z)>2){b=d;i=j}});
  /* se acerca a la orilla para que quepa completo en pantalla de celular */
  {const k=(HW+r+1.4)/b;x=P[i].x+(x-P[i].x)*k;z=P[i].z+(z-P[i].z)*k;b=HW+r+1.4}
  const G=monumento(key);G.position.set(x,0,z);G.rotation.y=Math.PI/4;world.add(G);solid.push({x,z,r:r+.2,hito:1});
  const s=Math.sign((x-P[i].x)*TA[i].z-(z-P[i].z)*TA[i].x);
  ribbon(s*.25,s*(HW-.15),.03,'#19b36b',i-9,i+9);for(const k of[-9,8])ribbon(s*.25,s*(HW-.15),.035,WH,i+k,i+k+1);
  const px=1024,lb=label(6.4,1.25,px,200,(w,h)=>{g.fillStyle='#0c7f4a';g.fillRect(0,0,w,h);g.strokeStyle='#ffc928';g.lineWidth=14;g.strokeRect(10,10,w-20,h-20);txt(name,w/2,h/2+5,Math.min(96,1220/name.length),'#fff')});
  const B=new T.Group();B.add(lb);lb.position.y=1.1;for(const k of[-1,1])B.add(mesh(cyl(.09,.09,1.6,8),'#2b1530',k*2.2,.8,-.2));const e=new T.Vector3(x,0,z).add(new T.Vector3(1,0,1).normalize().multiplyScalar(r+.55));B.position.copy(e);B.rotation.y=Math.PI/4;world.add(B);
  const coin=grp(rot(mesh(cyl(.75,.75,.16,28),'#ffc928',0,0,0,.35),Math.PI/2,0,0));for(const k of[0,Math.PI]){const d=label(1.1,1.1,128,128,()=>{g.clearRect(0,0,128,128);txt('$',64,70,104,'#a8620c')});d.material.transparent=true;d.material.side=T.FrontSide;d.rotation.y=k;d.position.z=k?-.09:.09;coin.add(d)}coin.position.copy(at(i-13,s*(HW+1.4),2.3));world.add(coin,mesh(cyl(.07,.07,1.5,6),'#2b1530',coin.position.x,.75,coin.position.z));
  return{key,name,x,z,i,s,coin,gap:b-HW-r}});

/* comida gigante repartida en los huecos; la semilla fija siempre da el mismo acomodo */
{ let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647, free=(x,z,r,h)=>{if(x-r<TB.x0+1||x+r>TB.x1-1||z-r<TB.z0+1||z+r>TB.z1-1)return false;for(const s of solid)if(Math.hypot(s.x-x,s.z-z)<s.r+r+(s.hito?1.6:.8))return false;for(const p of P)if(Math.hypot(p.x-x,p.z-z)<HW+r+1.1)return false;
    for(let t=0;t<h;t+=1)for(const p of P)if(Math.hypot(p.x-(x-t*.7),p.z-(z-t*.7))<HW+r*.5)return false;for(const q of STOPS)if(Math.hypot(q.x+3-x,q.z+3-z)<r+4)return false;return true};
  const put=(n,r,h,f)=>{for(let k=0,t=0;k<n&&t<900;t++){const x=TB.x0+rn()*(TB.x1-TB.x0),z=TB.z0+rn()*(TB.z1-TB.z0);if(free(x,z,r,h)){f(x,z);k++}}};
  for(const [n,r,h,f] of MP.food)put(n,r,h,(x,z)=>f(x,z,rn()*6.28)) }
const sm=(w,G)=>w.forEach(m=>{m.rotation.x=-Math.PI/2;m.castShadow=false;G.add(m)});
const nearStop=i=>STOPS.some(t=>Math.abs(mod(i)-t.i)<26)||mod(i)<20||mod(i)>N-26;
for(let i=30,k=0;i<N-24;i+=38,k++){add('pax',i,(k%2?-1:1)*(1.3+k%3*.3),1+(k*2+1)%3);fill(items.at(-1))}
for(let i=50,k=0;i<N-30;i+=38,k++){if(nearStop(i)||onBr(i)<16)continue;const G=add('hole',i,[-1.2,.9,-1.8,.4,1.5][k%5]);const r=mesh(new T.CircleGeometry(.95,14),'#8b7490',0,.035,0),v=r.geometry.attributes.position;for(let q=1;q<v.count-1;q++)if(q%2)v.setXY(q,v.getX(q)*.86,v.getY(q)*.86);sm([r,mesh(new T.CircleGeometry(.78,12),'#1f0e24',0,.045,0),mesh(new T.CircleGeometry(.42,12),'#58a4b0',.12,.05,.1)],G)}
for(const [i,o] of MP.pozol.map((i,k)=>[i,k%2?2:-2])){const G=add('pozol',i,o);G.add(lathe([[0,0],[.35,.04],[.62,.4],[.68,.75],[.6,.75]],'#8a4524',.5),mesh(cyl(.6,.6,.04,20),'#fff6e4',0,1.15,0));const h=mesh(new T.TorusGeometry(.95,.07,8,28),new T.MeshBasicMaterial({color:'#fff3a0'}),0,.12,0);h.rotation.x=Math.PI/2;h.castShadow=false;G.add(h)}


  world.traverse(o=>{o.matrixAutoUpdate=true});
  {const a=P.map(mx),b=P.map(my),x=Math.min(...a)-6,y=Math.min(...b)-6;$('map').setAttribute('viewBox',[x,y,Math.max(...a)+6-x,Math.max(...b)+6-y].join(' '))}$('map').innerHTML='<path fill="none" stroke="#2b1530" stroke-width="8" stroke-linejoin="round"/><path fill="none" stroke="#fff8ea" stroke-width="4.500" stroke-linejoin="round"/>';
{const d='M'+P.filter((_,i)=>i%4===0).map(p=>mx(p).toFixed(1)+' '+my(p).toFixed(1)).join('L')+'Z';$('map').querySelectorAll('path').forEach(p=>p.setAttribute('d',d))}
  if(dots)$('map').append(...dots.slice().reverse()); /* los puntos van encima de la pista nueva */
}

/* polvo y pasaje volador */
const dust=Array.from({length:36},()=>{const m=new T.Mesh(ball(.3,8),new T.MeshBasicMaterial({transparent:true,color:'#f6e3c6'}));m.visible=false;m.l=0;scene.add(m);return m});let di=0;
function puff(y,x,z,c,s=1){const m=dust[di=(di+1)%36];m.material.color.set(c);m.position.set(x+RR(-.3,.3),y+.3,z+RR(-.3,.3));m.l=.5;m.s=s;m.visible=true}
let fly=[];

/* ---------- Reglas ---------- */
const mult=n=>n>=10?3:n>=6?2:1;
function seat(c,p){c.on.push(p);p.position.set(0,0,0);p.rotation.set(0,0,0);const n=c.on.length-1;if(n<14){const r=n<8?0:n<12?1:2,j=n-[0,8,12][r];p.scale.setScalar(.82);p.rotation.y=RR(-.55,.55);if(r===0)p.position.set(j%2?.27:-.27,TECHO,.46-(j>>1)*.47);else if(r===1)p.position.set(j%2?.24:-.24,TECHO+.76,.2-(j>>1)*.6);else p.position.set(0,TECHO+1.52,.1-j*.5);c.m.seats.add(p)}}
function drop(c,n){if(c.me&&S.paseo)return 0;n=Math.min(n,c.on.length);for(let i=0;i<n;i++){const p=c.on.pop();p.position.set(c.x,c.gy+2,c.z);p.scale.setScalar(1.1);scene.add(p);fly.push({p,vx:RR(-6,6),vy:RR(8,12),vz:RR(-6,6),r:RR(-9,9)})}return n}
const clearOn=c=>{c.on=[];c.m.seats.clear()};
function setup(mode){S={mode,t:0,cd:mode==='race'?3.6:0,cash:0,max:0,last:false,done:[]};fly.forEach(f=>scene.remove(f.p));fly=[];$('pops').textContent='';
  cars.forEach((c,k)=>{clearOn(c);const slot=c.me?3:k-1,pr=-8-(slot>>1)*6-(slot%2)*2,o=slot%2?-1.6:1.6,p=at(pr,o);Object.assign(c,{x:p.x,z:p.z,y:0,vy:0,h:dir(pr),v:0,mx:0,mz:0,prog:pr,off:o,lane:o,laneT:0,at:-1,br:0,gy:0,turbo:0,shield:0,cool:0,fall:0,end:0,lap:0,steer:0,auto:mode!=='race'||!c.me})});
  items.forEach(i=>{i.off=0;i.G.visible=true;if(i.type==='pax')fill(i)}); look.set(me.x,me.gy,me.z)}
const pp=c=>c.end?1e6-c.end:c.prog;
const place=()=>[...cars].sort((a,b)=>pp(b)-pp(a)).indexOf(me);
function back(c){const p=at(c.prog,0);c.x=p.x;c.z=p.z;c.h=dir(c.prog);c.v=c.mx=c.mz=0;c.y=2.500;c.vy=0;c.fall=0;c.cool=1.2}
function carStep(c,dt){
  if(c.fall>0){c.fall-=dt;c.vy-=30*dt;c.y+=c.vy*dt;c.x+=c.mx*dt;c.z+=c.mz*dt;if(c.fall<=0)back(c);return}
  c.turbo=Math.max(0,c.turbo-dt);c.shield=Math.max(0,c.shield-dt);c.cool=Math.max(0,c.cool-dt);
  const tr=dir(c.prog+3); let st=0;
  if(c.auto){c.laneT-=dt;if(c.laneT<0){c.laneT=RR(1,2.5);c.lane=RR(-1.9,1.9)}
    for(const i of items)if(i.type==='hole'){const d=((i.i-c.prog)%N+N)%N;if(d<18&&Math.abs(i.o-c.lane)<1.4&&(c.me||c.top>11.3))c.lane=clamp(i.o+(i.o>0?-2.1:2.1),-2.4,2.4)}
    if(MP.arana&&onBr(c.prog+8)<11)c.lane=c.lane<0?-1.9:1.9;const q=at(c.prog+9,c.lane);st=clamp(wrap(Math.atan2(q.x-c.x,q.z-c.z)-c.h)*3.2,-1,1)}
  else{st=(key.l?1:0)-(key.r?1:0);if(!st)c.h+=clamp(wrap(tr-c.h),-.6,.6)*2.4*dt}
  c.steer+=(st-c.steer)*Math.min(1,dt*14);
  const out=Math.abs(c.off)>HW+.4; let top=c.top-Math.min(c.on.length,14)*.05; if(c.end)top=6;
  if(!c.me&&S.mode==='race')top+=clamp((me.prog-c.prog)*.02,-1,1.3);
  if(out)top*=.5; if(c.turbo>0)top*=1.38; if(key.b&&!c.auto)top=3;
  if(S.paseo)top=c.me?top*.62:clamp((me.prog-6*cars.indexOf(c)-c.prog)*1.5,0,top*.8); /* en la portada las verdes van formadas atrás */
  c.v+=clamp(top-c.v,-22*dt,(c.turbo>0?20:9)*dt); c.h+=c.steer*3*dt*clamp(c.v/6,0,1);
  const f=Math.min(1,dt*(c.turbo>0?5.5:7)); c.mx+=(Math.sin(c.h)*c.v-c.mx)*f;c.mz+=(Math.cos(c.h)*c.v-c.mz)*f; c.x+=c.mx*dt;c.z+=c.mz*dt;
  if(c.y>0||c.vy>0){c.vy-=30*dt;c.y=Math.max(0,c.y+c.vy*dt);if(!c.y)c.vy=0}
  for(const s of solid){const dx=c.x-s.x,dz=c.z-s.z,d=Math.hypot(dx,dz),m=s.r+.8;if(d<m){c.x=s.x+dx/d*m;c.z=s.z+dz/d*m;c.v*=.9}}
  /* avance: solo cuenta siguiendo la pista, así no hay atajos */
  let bi=0,bd=1e9;const b=Math.round(c.prog);for(let k=-8;k<=8;k++){const p=P[((b+k)%N+N)%N],d=(p.x-c.x)**2+(p.z-c.z)**2;if(d<bd){bd=d;bi=b+k}} const p=P[mod(bi)],t=TA[mod(bi)];c.prog=bi+clamp(((c.x-p.x)*t.x+(c.z-p.z)*t.z)/STEP,-.5,.5);c.off=(c.x-p.x)*t.z-(c.z-p.z)*t.x;c.gy=ground(c.prog);
  const push=o=>{c.x+=t.z*o;c.z-=t.x*o;c.off+=o}, bd2=onBr(c.prog);
  if(c.gy>.25){const m=HW-.45;if(Math.abs(c.off)>m){push(Math.sign(c.off)*m-c.off);c.v*=1-dt*2}} /* barandal */
  if(MP.arana&&bd2<9.5&&Math.abs(c.off)<1.15)push((c.off<0?-1:1)*Math.min(1.15-Math.abs(c.off),dt*9)); /* camellón del puente */
  if(c.me&&S.mode==='race'){if(bd2<20&&!c.br){c.br=1;speak(MP.arana?'bridge':'rio','ok')}else if(bd2>40)c.br=0}
  {let k=-1;STOPS.forEach((q,j)=>{if(Math.abs(mod(c.prog)-q.i)<9&&c.off*q.s>-.2&&Math.abs(c.off)<HW+.6)k=j});if(k>=0&&k!==c.at)pay(c,STOPS[k]);c.at=k}
  if(c.x<TB.x0||c.x>TB.x1||c.z<TB.z0||c.z>TB.z1){c.fall=.9;c.vy=2;if(c.me){speak('fall','ouch');thud();const n=drop(c,4);if(n)pop('−'+n,'#ff9ac2')}return}
  if(Math.sqrt(bd)>9.5){back(c);if(c.me)speak('fall','ouch');return}
  if((out||Math.abs(c.steer)>.9||c.turbo>0)&&c.v>6&&Math.random()<dt*(c.turbo>0?40:14))puff(c.gy,c.x-Math.sin(c.h)*1.3,c.z-Math.cos(c.h)*1.3,c.turbo>0?'#ffc928':'#f6e3c6');
  for(const i of items){if(i.off>0)continue;const q=i.G.position,d=Math.abs(i.y-c.gy)>2?99:Math.hypot(q.x-c.x,q.z-c.z);
    if(i.type==='hole'){if(d<1.15&&c.cool<=0&&c.y<.2){c.cool=1.1;c.vy=6;c.y=.01;if(c.shield>0){if(c.me)pop('¡Ni lo sentí!','#fff')}else{c.v*=.4;const n=drop(c,3);if(c.me){thud();speak('hit','ouch');if(n)pop('−'+n,'#ff9ac2')}}}}
    else if(d<1.75&&c.y<1){i.off=i.type==='pax'?(c.me?7:2):9;i.G.visible=false;if(i.type==='pax'){i.people.forEach(p=>seat(c,p));if(c.me){S.max=Math.max(S.max,c.on.length);pop('+'+i.n,'#fff');note(72+Math.min(c.on.length,14));if(Math.random()<.4)speak(c.on.length>9?'full':'pax','ok')}}
      else{c.shield=5;c.turbo=Math.max(c.turbo,1.4);if(c.me){speak('pozol','cool');[72,76,79,84].forEach((n,k)=>note(n,k*.07))}}}}
  const L=Math.floor(c.prog/N)+0;if(L>c.lap){c.lap=L;cross(c)}
}
function pay(c,q){if(c.me&&S.paseo)return;const n=c.on.length;if(!n)return;c.turbo=Math.max(c.turbo,Math.min(2.2,.5+n*.15));
  if(c.me&&S.mode==='race'){const m=mult(n),x=n*FARE*m;S.cash+=x;c.on.slice(0,8).forEach(p=>{p.position.set(c.x,c.gy+1.6,c.z);p.scale.setScalar(1.1);scene.add(p);const l=q.x===undefined?at(c.prog+16,HW+3):q;fly.push({p,vx:(l.x-c.x)*RR(.7,1.1),vy:RR(9,13),vz:(l.z-c.z)*RR(.7,1.1),r:RR(-4,4)})});
    pop('+$'+x+(m>1?' ×'+m:''),'#ffe25c');pop(q.name,'#fff');speak(q.key,'cool');[79,83,86,91].forEach((k,j)=>note(k,j*.06))}
  clearOn(c)}
function cross(c){pay(c,{name:'La Terminal',key:'pay'});
  if(c.me&&S.mode==='race'){
    if(c.lap===LAPS-1){S.last=true;big('¡Última vuelta!');speak('last','ok')}}
  if(S.mode==='race'&&c.lap>=LAPS&&!c.end){c.end=S.t;S.done.push(c);if(c.me)finish()}}
let bigT=0;function big(t,s=1.1){$('big').textContent=t;$('big').style.fontSize=t.length>4?'clamp(30px,9vw,60px)':'';$('big').hidden=false;bigT=s}
function finish(){const k=place();me.auto=true;S.place=k;S.total=S.cash+PRIZE[k];big('¡Meta!',1.5);speak(k?'pay':'first','cool');S.endT=1.7;[72,76,79,84,88].forEach((n,i)=>note(n,i*.1))}
function results(){S.mode='end';const k=S.place,c={mapa:MP.id,lugar:k+1,pasaje:S.max,cobrado:S.cash,dinero:S.total,tiempo:+me.end.toFixed(1)},ant=mejor(MP.id),nw=anota(c),h=ant?ant.dinero:0;
  $('rank').textContent=(k+1)+'º: '+RANKS[k];$('total').textContent=pesos(S.total);$('line').textContent=LINES[k]+(nw.dinero?(h?' Tu récord era '+pesos(h)+'.':''):' Tu récord es '+pesos(h)+'.');
  $('table').replaceChildren(...[['Pasaje cobrado',pesos(S.cash)],['Premio por el '+(k+1)+'º lugar',pesos(PRIZE[k])],['Máximo a bordo',S.max,h&&nw.pasaje],['Tiempo',reloj(c.tiempo),h&&nw.tiempo]].map(r=>{const l=document.createElement('li');for(const t of r.slice(0,2)){const s=document.createElement('span');s.textContent=t;l.append(s)}if(r[2]){const e=document.createElement('em');e.textContent='récord';l.children[0].append(' ',e)}return l}));
  $('copy').textContent='Retar';$('copytxt').hidden=true;ui();$('again').focus({preventScroll:true});manda(c)}
function step(dt){S.t+=S.cd>.6?0:dt;
  if(S.cd>0){const a=Math.ceil(S.cd-.6);S.cd-=dt;const b=Math.ceil(S.cd-.6);if(a!==b||!S.shown){S.shown=1;if(b>0){big(String(b),1);note(67)}else if(a>0){big('¡Vámonos!',.8);note(79);speak('go','ok')}}}
  if(S.cd<=.6)for(const c of cars)carStep(c,dt);
  for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){const A=cars[a],B=cars[b];if(A.fall>0||B.fall>0||Math.abs(A.gy-B.gy)>1.8)continue;const dx=B.x-A.x,dz=B.z-A.z,d=Math.hypot(dx,dz)||.01,m=1.75;if(d<m){const nx=dx/d,nz=dz/d,o=(m-d)/2;A.x-=nx*o;A.z-=nz*o;B.x+=nx*o;B.z+=nz*o;const rv=(A.mx-B.mx)*nx+(A.mz-B.mz)*nz;if(rv>0){A.mx-=nx*rv*.8;A.mz-=nz*rv*.8;B.mx+=nx*rv*.8;B.mz+=nz*rv*.8;if(A.me&&rv>4.5&&A.cool<=0&&!A.auto){A.cool=1;thud();speak('bump','ouch');if(A.shield<=0){const n=drop(A,1);if(n)pop('−1','#ff9ac2')}}}}}
  for(const i of items)if(i.off>0){i.off-=dt;if(i.off<=0){i.G.visible=true;if(i.type==='pax')fill(i)}}
  for(const f of fly){f.vy-=26*dt;f.p.position.x+=f.vx*dt;f.p.position.y+=f.vy*dt;f.p.position.z+=f.vz*dt;f.p.rotation.x+=f.r*dt;if(f.p.position.y<0)scene.remove(f.p)}fly=fly.filter(f=>f.p.position.y>=0);
  for(const m of dust)if(m.l>0){m.l-=dt;m.position.y+=dt*1.6;m.scale.setScalar(m.s*(1.6-m.l*1.6));m.material.opacity=m.l*1.6;m.visible=m.l>0}
  if(S.endT>0){S.endT-=dt;if(S.endT<=0)results()}
  if(bigT>0){bigT-=dt;if(bigT<=0)$('big').hidden=true} if(sayT>0){sayT-=dt;if(sayT<=0)$('say').hidden=true} moodT-=dt;if(moodT<0)mood='ok';
}

/* ---------- Cuadro ---------- */
const look=new T.Vector3();
function size(){const c=$('c');vw=c.clientWidth;vh=c.clientHeight;if(!vw||!ren)return;ren.setSize(vw,vh,false);const a=vw/vh,hh=Math.max(10.5,9.8/a);cam.left=-hh*a;cam.right=hh*a;cam.top=hh;cam.bottom=-hh;cam.updateProjectionMatrix();encuadra()}
const ro=new ResizeObserver(size);ro.observe($('c'));
function draw(dt){
  for(const c of cars){const m=c.m;m.position.set(c.x,c.gy+c.y,c.z);m.rotation.order='YXZ';m.rotation.y=c.h;m.rotation.x=-Math.atan((ground(c.prog+2)-ground(c.prog-2))/(4*STEP))*Math.cos(wrap(c.h-dir(c.prog)));const n=c.on.length;m.B.rotation.z=-c.steer*(.09+Math.min(n,14)*.008)*clamp(c.v/8,0,1)+(calm?0:Math.sin(S.t*16)*.012*clamp(c.v/6,0,1));m.B.rotation.x=c.y>.05&&!c.fall?-c.vy*.02:0;for(const w of m.W){w.rotation.x+=c.v*dt/(.335*CK);if(w.del)w.rotation.y=c.steer*.38}m.sh.visible=c.shield>0&&(c.shield>1.2||Math.sin(S.t*20)>0);if(m.ar)m.ar.position.y=(n>11?5.5:n>7?4.8:n?4:3.3)+(calm?0:Math.sin(S.t*5)*.15),m.ar.visible=S.mode==='race'}
  for(const i of items)if(i.type==='pozol')i.G.children[0].rotation.y=S.t*2;else if(i.type==='pax'&&!calm&&i.G.visible)i.people.forEach((p,k)=>p.position.y=.02+Math.abs(Math.sin(S.t*6+k))*.16);
  if(S.paseo){portada(dt);return}
  scene.background=fondo;piso.visible=true;
  let tx=me.x+me.mx*.28,tz=me.z+me.mz*.28;for(const q of STOPS){const d=Math.abs(mod(me.prog)-q.i);if(d<44){const w=.4*(1-d/44);tx+=(q.x-me.x)*w;tz+=(q.z-me.z)*w}} /* asoma el hito */
  const k=dt?Math.min(1,dt*5):1;look.x+=(tx-look.x)*k;look.z+=(tz-look.z)*k;
  look.y+=((me.fall>0?0:me.gy)-look.y)*k;for(const q of STOPS)q.coin.rotation.y=S.t*2.4;const sh=S.mode==='menu'?-2.5:0;cam.position.set(look.x+30-sh,look.y+40,look.z+30-sh);cam.lookAt(look.x-sh,look.y,look.z-sh);sun.target.position.copy(look);sun.position.set(look.x-5,33,look.z+22);
  if(ren)ren.render(scene,cam);
  if(CH&&vw&&S.mode!=='end')CH.foto(S.mode==='race',dt);
}
/* ---------- Portada ---------- La cámara va delante de tu combi llena, con el cielo de fondo. */
const pc=new T.PerspectiveCamera(42,1,.5,220);let cielo=null,cr=5.6,cd2=5.6,ch=0,cy=0,corte=true;
function encuadra(){const a=vw/vh;pc.aspect=a;pc.fov=a>1?36:2*Math.atan(.23/clamp((vh-300)/vh,.4,.64))*57.3;pc.setViewOffset(vw,vh,a>1?-vw*.2:0,a>1?0:vh*.03,vw,vh); /* la combi cabe entre el título y los botones */
  /* cielo a la medida de la pantalla, para que las nubes no se estiren. Mismos colores que la pantalla de carga */
  const h=640,w=Math.round(h*a);if(cielo&&Math.abs(cielo.image.width-w)<3)return;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),G=x.createLinearGradient(0,0,0,h);G.addColorStop(0,'#4db9ea');G.addColorStop(.55,'#a8e2f3');G.addColorStop(.8,'#fff0cf');x.fillStyle=G;x.fillRect(0,0,w,h);
  x.fillStyle='#ffffffc0';for(let q=0,X=40;X<w+60;q++,X+=105)for(const[i,j,r]of[[-34,6,20],[-12,-6,28],[16,-2,24],[38,8,17]]){const k=[.62,.8,.5,.7][q%4];x.beginPath();x.arc(X+i*k,[70,235,150,300][q%4]+j*k,r*k,0,7);x.fill()}
  cielo?.dispose();cielo=new T.CanvasTexture(c);cielo.colorSpace=T.SRGBColorSpace}
/* de los lugares posibles para la cámara, el que no choca con monumentos ni comida */
function lugarCam(){const libre=r=>{let m=9;for(const k of[0,9,18]){const a=at(me.prog+k),h=dir(me.prog+k+2),s=Math.sin(h),c=Math.cos(h),f=9.9-Math.abs(r)*.25,x=a.x+s*f-c*r,z=a.z+c*f+s*r;for(const q of solid)m=Math.min(m,Math.hypot(q.x-x,q.z-z)-q.r-.6)}return m};
  return[5.6,-5.6,4,-4,2,-2,0].map(r=>[r,Math.min(libre(r),1.4)*4+Math.abs(r)*.35-Math.abs(r-cr)*.18]).sort((a,b)=>b[1]-a[1])[0][0]}
function portada(dt){
  if(LOW>0){const d=mod(me.prog)-LOW;if(d>-26&&d<20){forma(LOW+22);corte=true}} /* no pasa por debajo del puente: la cámara no cabe */
  const h=dir(me.prog+2);S.camT=(S.camT||0)-dt;if(S.camT<=0){S.camT=.3;cd2=lugarCam()}
  if(corte){corte=false;ch=h;cr=cd2=lugarCam();cy=me.gy}const k=Math.min(1,dt*2.6);ch+=wrap(h-ch)*Math.min(1,dt*3.4);cr+=(cd2-cr)*Math.min(1,dt*1.5);cy+=(me.gy-cy)*k;
  const s=Math.sin(ch),c=Math.cos(ch),f=9.9-Math.abs(cr)*.25,m=mod(me.prog+f/STEP),arco=clamp(1.5-Math.min(m,N-m)*STEP/8,0,1);pc.position.set(me.x+s*f-c*cr,cy+4.3+arco*arco*(3-2*arco)*2.1, /* libra el letrero de la meta */me.z+c*f+s*cr);for(const q of solid){const x=pc.position.x-q.x,z=pc.position.z-q.z,d=Math.hypot(x,z)||.01,l=q.r+1;if(d<l){pc.position.x=q.x+x/d*l;pc.position.z=q.z+z/d*l}}
  pc.lookAt(me.x+s*.5,cy+2.2,me.z+c*.5);
  look.set(me.x,me.gy,me.z);sun.target.position.copy(look);sun.position.set(look.x-5,33,look.z+22);for(const q of STOPS)q.coin.rotation.y=S.t*2.4;
  scene.background=cielo;piso.visible=false;if(ren&&vw)ren.render(scene,pc)}
/* pone las cuatro combis en fila desde el punto pr */
function forma(pr){cars.forEach((c,i)=>{const q=pr-i*6.5,o=i?(i%2?1.5:-1.5):0,p=at(q,o),h=dir(q),v=6;Object.assign(c,{x:p.x,z:p.z,h,v,mx:Math.sin(h)*v,mz:Math.cos(h)*v,prog:q,off:o,lane:o,gy:ground(q),y:0,vy:0,fall:0,at:-1,lap:Math.floor(q/N)})})}
function escena(){setup('menu');if(vista==='rutas'){for(let k=0;k<400;k++)step(1/60)}else{S.paseo=1;corte=true;for(const i of items)if(i.type!=='hole'){i.off=1e9;i.G.visible=false}forma(LOW>0?LOW+22:40);cars.forEach((c,i)=>{for(let k=0;k<(i?4:12);k++)seat(c,person(k%TIPOS.length))})}}
let hk='';function hud(){const n=me.on.length,k=place(),l=clamp(me.lap+1,1,LAPS),q=[n,k,l,S.cash]+'';if(q!==hk){hk=q;$('pos').textContent=(k+1)+'º';$('lap').textContent=l+'/'+LAPS;$('cash').textContent='$'+S.cash;$('load').textContent=n?n+' a bordo'+(mult(n)>1?', pagan ×'+mult(n):''):'Combi vacía'}
  cars.forEach((c,i)=>{dots[i].setAttribute('cx',mx(c));dots[i].setAttribute('cy',my(c))})}
/* mapa girado igual que la vista */
const mx=p=>(p.x-p.z), my=p=>(p.x+p.z)*.62;
dots=cars.map(c=>{const e=document.createElementNS('http://www.w3.org/2000/svg','circle');e.setAttribute('r',c.me?4.6:3.2);e.setAttribute('fill',c.color);e.setAttribute('stroke','#2b1530');e.setAttribute('stroke-width',1.4);return e});$('map').append(...dots.slice().reverse());

/* ---------- Controles ---------- */
const key={l:0,r:0,b:0},touches=new Map();
const sync=()=>{const v=[...touches.values()];key.l=v.includes('l')||kb.l;key.r=v.includes('r')||kb.r;key.b=kb.b;$('L').classList.toggle('on',!!key.l);$('R').classList.toggle('on',!!key.r)}, kb={l:0,r:0,b:0};
const side=e=>e.clientX<$('c').getBoundingClientRect().left+vw/2?'l':'r', G0=$('game');
G0.addEventListener('pointerdown',e=>{if(S.mode!=='race'||e.target.closest('button'))return;e.preventDefault();touches.set(e.pointerId,side(e));sync()});
G0.addEventListener('pointermove',e=>{if(touches.has(e.pointerId)){touches.set(e.pointerId,side(e));sync()}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{touches.delete(e.pointerId);sync()});
G0.addEventListener('contextmenu',e=>e.preventDefault());
const KM={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',ArrowDown:'b',s:'b',S:'b'};
addEventListener('keydown',e=>{const k=KM[e.key];if(k&&S.mode==='race'){kb[k]=1;sync();e.preventDefault()}});addEventListener('keyup',e=>{const k=KM[e.key];if(k){kb[k]=0;sync()}});
addEventListener('blur',()=>{touches.clear();kb.l=kb.r=kb.b=0;sync()});
let pick=0;
const botones=pre=>MAPS.map((m,i)=>{const x=m.pts.map(p=>p[0]-p[1]),y=m.pts.map(p=>(p[0]+p[1])*.62),a=Math.min(...x)-9,b=Math.min(...y)-9;let d='';const n=x.length;for(let k=0;k<n;k++){const j=(k+1)%n;d+=(k?'Q':'M'+(x[n-1]+x[0])/2+' '+(y[n-1]+y[0])/2+'Q')+x[k]+' '+y[k]+' '+(x[k]+x[j])/2+' '+(y[k]+y[j])/2}
  return '<button role="radio" id="'+pre+'-'+m.id+'"><svg viewBox="'+[a,b,Math.max(...x)+9-a,Math.max(...y)+9-b].join(' ')+'" style="background:'+m.color+'"><path d="'+d+'Z" fill="none" stroke="#fff8ea" stroke-width="7"/></svg><span>'+m.name+'</span></button>'}).join('');
$('maps').innerHTML=botones('map');
const btns=[...$('maps').children];
function choose(i){pick=i;btns.forEach((b,k)=>{b.setAttribute('aria-checked',k===i);b.tabIndex=k===i?0:-1});build(MAPS[i]);escena();draw(0)}
btns.forEach((b,i)=>{b.onclick=()=>{if(i!==pick)choose(i)};b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const j=(i+d+4)%4;choose(j);btns[j].focus()}}});
/* número y franja de tu combi */
$('franja').innerHTML=FRANJAS.map(f=>'<button role="radio" aria-label="'+f[0]+'" title="'+f[0]+'" style="background:'+f[1]+'"></button>').join('');
const fr=[...$('franja').children];
function miCombi(o){Object.assign(MIA,o);me.color=MIA.color;me.m.pinta(MIA.color,MIA.num);dots[0].setAttribute('fill',MIA.color);fr.forEach((b,i)=>{const y=FRANJAS[i][1]===MIA.color;b.setAttribute('aria-checked',y);b.tabIndex=y?0:-1});hero();if(o)try{localStorage.setItem('subale-combi',JSON.stringify(MIA))}catch(e){}}
fr.forEach((b,i)=>{b.onclick=()=>miCombi({color:FRANJAS[i][1]});b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const j=(i+d+fr.length)%fr.length;miCombi({color:FRANJAS[j][1]});fr[j].focus()}}});
$('num').value=MIA.num;$('num').onfocus=()=>$('num').select();
$('num').oninput=()=>{const v=$('num').value.replace(/\D/g,'').slice(0,3);$('num').value=v;if(v)miCombi({num:v})};
$('num').onblur=()=>{$('num').value=MIA.num};$('num').onkeydown=e=>{if(e.key==='Enter')$('num').blur()};
/* ---------- Pantallas ---------- */
const PANT=['inicio','rutas','como','records'], guarda=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}, lee=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const pesos=n=>'$'+n.toLocaleString('es-MX'), reloj=t=>(t/60|0)+':'+(t%60).toFixed(1).padStart(4,'0');
function ui(){const m=S.mode==='menu',R=vista==='records';for(const v of PANT)$(v).hidden=!((m||v==='records')&&vista===v);$('end').hidden=S.mode!=='end'||R;$('hud').hidden=$('snd').hidden=$('pau').hidden=S.mode!=='race';$('pausa').hidden=!S.pausa;$('tag').hidden=S.mode==='race'||vista!=='inicio'}
/* el botón de regresar del celular vuelve una pantalla en lugar de cerrar el juego */
let hist=false;const lejos=()=>S.mode!=='menu'||vista!=='inicio', marca=()=>{if(lejos()&&!hist){try{history.pushState({j:1},'');hist=true}catch(e){}}};
addEventListener('popstate',()=>{hist=false;atras(false);marca()});
function atras(tecla){if(S.mode==='race'){if(!S.pausa)pausa(true);else if(tecla)pausa(false);else ir('rutas')}else if(S.mode==='end')vista==='records'?ir(''):ir('rutas');else if(vista!=='inicio')ir('inicio')}
addEventListener('keydown',e=>{if(e.key==='Escape'){atras(true);marca()}});
function ir(v){const era=S.mode==='menu'&&!!S.paseo;vista=v;if(!(S.mode==='end'&&(v==='records'||!v))){const va=v!=='rutas';if(S.mode!=='menu'||era!==va)escena()}
  if(v==='records')abreRecords();ui();marca();const f={inicio:'jugar',rutas:'play',como:'listo',records:'cierra','':'again'}[v];$(f).focus({preventScroll:true})}
$('jugar').onclick=()=>ir(lee('subale-visto')?'rutas':'como');
$('listo').onclick=()=>{const p=!lee('subale-visto');guarda('subale-visto','1');ir(p?'rutas':'inicio')};
$('verComo').onclick=()=>ir('como');$('verRec').onclick=$('finRec').onclick=()=>ir('records');$('cierra').onclick=()=>ir(S.mode==='end'?'':'inicio');
$('volver').onclick=()=>ir('inicio');$('other').onclick=()=>ir('rutas');
function pausa(si){if(S.mode!=='race'||(si&&me.end)||!!S.pausa===si)return;S.pausa=si;touches.clear();kb.l=kb.r=kb.b=0;sync();if(ac)si?ac.suspend():ac.resume();ui();if(si)$('sigue').focus({preventScroll:true})}
$('pau').onclick=()=>pausa(true);$('sigue').onclick=()=>pausa(false);$('salir').onclick=()=>ir('rutas');
function begin(){vista='';setup('race');mood='ok';hk='';$('say').hidden=$('big').hidden=true;ui();marca();audio();pideFicha()}
$('play').onclick=$('again').onclick=$('reinicia').onclick=begin;
$('snd').onclick=()=>{mute=!mute;$('snd').setAttribute('aria-pressed',mute);if(out)out.gain.value=mute?0:.5;$('snd').blur()};
/* retar: abre el menú de compartir del celular; si no se puede, copia el texto; si tampoco, lo muestra */
$('copy').onclick=async()=>{const web=/^http/.test(location.protocol),u=web?location.origin+location.pathname:'',t='Llegué en '+(S.place+1)+'º y junté '+pesos(S.total)+' en la combi, en '+MP.name+'. ¿Me ganas?';
  if(navigator.share&&web&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'Súbale, hay lugar',text:t,url:u});return}catch(e){if(e.name==='AbortError')return}}
  const todo=u?t+' '+u:t;try{await navigator.clipboard.writeText(todo);$('copy').textContent='Copiado'}catch(e){$('copytxt').textContent=todo;$('copytxt').hidden=false}};

/* ---------- Récords ----------
   En internet los guarda el servidor (servidor/server.mjs). Si no hay servidor, se quedan en este celular. */
const CATS=[{id:'dinero',de:'dinero',v:pesos},{id:'tiempo',de:'tiempo',v:reloj},{id:'pasaje',de:'pasaje',v:n=>n+' a bordo'}], gana=(c,a,b)=>c==='tiempo'?a<b:a>b;
let MIOS={};try{MIOS=JSON.parse(lee('subale-marcas'))||{}}catch(e){}
for(const m of MAPS){const v=+lee('subale-'+m.id);if(v&&!MIOS[m.id])MIOS[m.id]={dinero:[{v,num:MIA.num,color:MIA.color}]}} /* récords de la versión 8 */
const mejor=id=>{const q=MIOS[id];if(!q)return null;const r={};for(const c of CATS)r[c.id]=q[c.id]?.[0]?.v;return r.dinero?r:null};
/* apunta la carrera en este celular; regresa en qué categorías es la mejor */
function anota(c){const q=MIOS[c.mapa]=MIOS[c.mapa]||{},n={};for(const k of CATS){const l=q[k.id]=q[k.id]||[],v=c[k.id];n[k.id]=!l.length||gana(k.id,v,l[0].v);l.push({v,num:MIA.num,color:MIA.color,apodo:apodo||undefined});l.sort((a,b)=>k.id==='tiempo'?a.v-b.v:b.v-a.v);l.length=Math.min(l.length,10)}guarda('subale-marcas',JSON.stringify(MIOS));return n}
let apodo=lee('subale-apodo')||'', yo=lee('subale-yo'), ficha=null, espera=null;
if(!/^[0-9a-f]{32}$/.test(yo||'')){yo=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');guarda('subale-yo',yo)}
const RED=/^http/.test(location.protocol);
async function api(ruta,cuerpo){if(!RED)throw new Error('sin red');const a=new AbortController(),t=setTimeout(()=>a.abort(),8000);
  try{const r=await fetch('api/'+ruta,{method:cuerpo?'POST':'GET',headers:{'X-Jugador':yo,...(cuerpo?{'Content-Type':'application/json'}:{})},body:cuerpo?JSON.stringify(cuerpo):undefined,signal:a.signal,cache:'no-store'}),j=await r.json();if(!r.ok){const e=new Error(j.error||'Error');e.dice=j.error;throw e}return j}finally{clearTimeout(t)}}
/* cada carrera pide una ficha al arrancar; sin ella el servidor no acepta el récord */
function pideFicha(){espera=null;const f=ficha=api('partida',{mapa:MP.id}).then(r=>r.ficha);f.catch(()=>{})}
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a.at(-1);
function dice(t,error){$('puesto').textContent=t;$('puesto').hidden=!t;$('puesto').classList.toggle('mal',!!error)}
async function manda(c){dice('');$('apodar').hidden=true;espera=null;let f;try{f=await ficha}catch(e){dice(RED?'Sin conexión: tu marca se quedó en este celular.':'');return}
  if(S.mode!=='end')return;espera={...c,ficha:f};if(apodo)envia();else{$('apodar').hidden=false;$('apodo').value=''}}
async function envia(){const c=espera;if(!c)return;dice('Guardando tu marca…');
  try{const r=await api('record',{...c,apodo,num:MIA.num,color:MIA.color});if(espera!==c)return;espera=null;$('apodar').hidden=true;const n=CATS.filter(k=>r.nuevas[k.id]).map(k=>r.lugares[k.id]+'º en '+k.de),m=MAPS.find(m=>m.id===c.mapa).name;
    dice(n.length?apodo+', vas '+lista(n)+' en '+m+'.':'No mejoraste tus marcas. Sigues '+r.lugares.dinero+'º en dinero en '+m+'.');return true}
  catch(e){if(espera!==c)return;if(e.dice==='apodo'){apodo='';$('apodar').hidden=false;dice('Ese apodo no se puede usar. Prueba con otro.',1)}else{espera=null;$('apodar').hidden=true;dice(e.dice||'Sin conexión: tu marca se quedó en este celular.',1)}}}
const limpio=t=>t.normalize('NFC').replace(/[^\p{Script=Latin}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trimStart().slice(0,12);
for(const i of['apodo','otro'])$(i).oninput=e=>{if(!e.isComposing)$(i).value=limpio($(i).value)};
$('apodar').onsubmit=e=>{e.preventDefault();const v=limpio($('apodo').value).trim();if(v.length<2){dice('Escribe al menos 2 letras.',1);return}apodo=v;$('apodo').blur();envia().then(()=>{if(apodo)guarda('subale-apodo',apodo)})};
/* tabla */
let rm=0,rc='dinero',pide=0;
$('recMapas').innerHTML=botones('rec');const rb=[...$('recMapas').children],cb=[...$('recCats').children];
const radios=(b,f)=>b.forEach((x,i)=>{x.onclick=()=>f(i);x.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const j=(i+d+b.length)%b.length;f(j);b[j].focus();e.stopPropagation()}}}), prende=(b,k)=>b.forEach((x,i)=>{x.setAttribute('aria-checked',i===k);x.tabIndex=i===k?0:-1});
radios(rb,i=>{rm=i;tabla()});radios(cb,i=>{rc=CATS[i].id;tabla()});
function abreRecords(){rm=pick;$('cambia').hidden=true;tabla()}
const claro=c=>{const k=parseInt(c.slice(1),16);return((k>>16)*.3+(k>>8&255)*.59+(k&255)*.11)>140};
function fila(n,q,c,mia){const l=document.createElement('li'),p=document.createElement('b'),t=document.createElement('i'),a=document.createElement('span'),v=document.createElement('strong');p.textContent=n;t.textContent=q.num;t.style.cssText='background:'+q.color+';color:'+(claro(q.color)?'#2b1530':'#fff');a.textContent=q.apodo||'Tú';v.textContent=c.v(q.v);if(mia)l.className='mia';l.append(p,t,a,v);return l}
async function tabla(){prende(rb,rm);prende(cb,CATS.findIndex(c=>c.id===rc));const c=CATS.find(c=>c.id===rc),m=MAPS[rm],n=++pide,L=$('lista');
  const pinta=(q,aviso,red)=>{const f=q.top.map((x,i)=>fila(i+1,x,c,red&&x.yo));if(q.yo&&q.yo.lugar>10)f.push(Object.assign(fila(q.yo.lugar,q.yo,c,1),{className:'mia lejos'}));L.replaceChildren(...f);L.hidden=!f.length;L.scrollTop=0;$('nadie').hidden=!!f.length;$('nadie').textContent=q.nada||'Nadie ha corrido en '+m.name+'. El primer lugar está libre.';$('alcance').textContent=aviso;$('mios').hidden=!red||!apodo;$('soy').textContent=apodo};
  const local=t=>pinta({top:MIOS[m.id]?.[rc]||[]},t,false);
  if(!RED){local('Tus 10 mejores carreras en este celular');return}
  $('alcance').textContent='Cargando…';
  try{const r=await api('records?mapa='+m.id);if(n===pide)pinta(r[rc],'Los 10 mejores de todos los que juegan',true)}catch(e){if(n===pide)local('Sin conexión: solo tus carreras en este celular')}}
$('cambiar').onclick=()=>{$('cambia').hidden=!$('cambia').hidden;if(!$('cambia').hidden){$('otro').value=apodo;$('otro').focus()}};
const avisa=t=>{$('alcance').textContent=t};
$('cambia').onsubmit=async e=>{e.preventDefault();const v=limpio($('otro').value).trim();if(v.length<2){avisa('Escribe al menos 2 letras.');return}try{await api('apodo',{apodo:v,num:MIA.num,color:MIA.color});apodo=v;guarda('subale-apodo',v);$('cambia').hidden=true;tabla()}catch(e){avisa(e.dice==='apodo'?'Ese apodo no se puede usar. Prueba con otro.':'No se pudo cambiar. Intenta en un rato.')}};
let seguro=0;$('borrar').onclick=async()=>{if(!seguro){seguro=1;$('borrar').textContent='¿Seguro? Toca otra vez';setTimeout(()=>{seguro=0;$('borrar').textContent='Borrar mis marcas'},4000);return}
  try{await api('borrar',{});apodo='';MIOS={};for(const k of['subale-apodo','subale-marcas',...MAPS.map(m=>'subale-'+m.id)])try{localStorage.removeItem(k)}catch(e){}tabla()}catch(e){avisa('No se pudo borrar. Intenta en un rato.')}};
/* medidor de cuadros para pruebas: abre el juego con ?fps */
if(/[?&]fps\b/.test(location.search)){const e=document.createElement('div');e.style.cssText='position:fixed;left:6px;bottom:6px;z-index:30;background:#000b;color:#fff;font:700 12px/1.35 monospace;padding:4px 7px;border-radius:7px;pointer-events:none;white-space:pre';document.body.append(e);let n=0,t0=performance.now(),k=0,sum=0,peor=999,modo='';addEventListener('error',x=>{e.textContent='ERROR '+x.message;e.style.background='#b00'});document.addEventListener('visibilitychange',()=>{n=0;t0=performance.now();modo=''});
  requestAnimationFrame(function f(t){n++;if(t-t0>=1000){const v=Math.round(n*1000/(t-t0)),q=S.mode+vista;if(q!==modo){modo=q;k=sum=0;peor=999}else{k++;sum+=v;peor=Math.min(peor,v)}if(e.textContent.slice(0,5)!=='ERROR')e.textContent=v+' fps'+(k?'\nprom '+Math.round(sum/k)+'\npeor '+peor:'');n=0;t0=t}requestAnimationFrame(f)})}
let last=0,held=false;document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)pausa(true);if(ac)document.hidden||S.pausa?ac.suspend():ac.resume()});
function hero(){if(CH){CH.tinte();return}S.lane=S.x=0;face('hero',150,138,()=>{g.strokeStyle='#2f6fde';g.lineCap='round';g.lineWidth=24;g.beginPath();g.moveTo(108,112);g.lineTo(128,60);g.stroke();el(130,42,13,14,'#c98a5e');driver(68,66,36,'ok');rr(14,122,108,30,0,'#2f6fde')})}
function loop(t){if(!held){const dt=last?Math.min((t-last)/1000,.1):0;last=t;const n=Math.max(1,Math.ceil(dt/.017));if(!S.pausa)for(let i=0;i<n;i++)step(dt/n);draw(S.pausa?0:dt);if(S.mode==='race'&&!S.pausa){hud();if(S.cd<=.6)music()}}requestAnimationFrame(loop)}
size();choose(0);ui();miCombi();document.fonts&&Promise.all(['40px Chango','40px "Baloo 2"'].map(f=>document.fonts.load(f,'ÁPay'))).then(()=>{fontsOk=true;redo.forEach(f=>f());redo.length=0;hero()}).catch(()=>{});requestAnimationFrame(loop);
window.juegoListo=true;
