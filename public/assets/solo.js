"use strict";
// El Turno Nocturno · interfaz, deslizamiento, sustos, sonido y guardado.
const $=id=>document.getElementById(id);
const T=Turno, SAVE="turno-nocturno-v2";
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;

// ── Guardado ────────────────────────────────────────────
let store={run:null,endings:[]};
try{store={...store,...JSON.parse(localStorage.getItem(SAVE)||"{}")};}catch{}
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(store));}catch{}};
let s=store.run;

// ── Barras ──────────────────────────────────────────────
const ICONS={
 luz:'<path d="M12 2a7 7 0 0 0-4.6 12.3c.9.8 1.6 1.9 1.6 3.2V18h6v-.5c0-1.3.7-2.4 1.6-3.2A7 7 0 0 0 12 2Z"/><rect x="9" y="19" width="6" height="1.6"/><rect x="10" y="21.2" width="4" height="1.4"/>',
 nervios:'<path d="M12 21.5S2.5 15.8 2.5 8.8A5 5 0 0 1 12 6.1a5 5 0 0 1 9.5 2.7c0 7-9.5 12.7-9.5 12.7Z"/>',
 puertas:'<path d="M5 2h14v20H5Z"/><circle cx="15.5" cy="12.5" r="1.3" fill="#0d0e0d"/>',
 empresa:'<path d="M9 3h6v3h6v15H3V6h6Zm2 2v1h2V5Z"/>'
};
const LABEL={luz:"Luz",nervios:"Nervios",puertas:"Puertas",empresa:"Empresa"};
$("meters").innerHTML=T.METERS.map(k=>
 `<div class="meter" data-k="${k}" role="meter" aria-label="${LABEL[k]}" aria-valuemin="0" aria-valuemax="100">
  <span class="dot"></span>
  <div class="icon"><svg viewBox="0 0 24 24" class="base">${ICONS[k]}</svg><svg viewBox="0 0 24 24" class="fill">${ICONS[k]}</svg></div>
  <small>${LABEL[k]}</small></div>`).join("");
const meterEl=k=>document.querySelector(`.meter[data-k="${k}"]`);

function drawMeters(prev){
 for(const k of T.METERS){
  const el=meterEl(k),v=s.m[k];
  el.style.setProperty("--v",v/100);
  el.setAttribute("aria-valuenow",v);
  el.classList.toggle("edge",v<=15||v>=85);
  if(prev&&prev[k]!==v){el.classList.remove("up","down");void el.offsetWidth;el.classList.add(v>prev[k]?"up":"down");}
 }
 document.body.classList.toggle("dark",s.m.luz<=25);
 document.body.classList.toggle("panic",s.m.nervios>=75);
 document.body.classList.toggle("numb",s.m.nervios<=20);
}
function preview(side){
 const o=side&&s?.phase==="card"?T.view(s)[side]:null;
 for(const k of T.METERS){
  const d=Math.abs(o?.fx?.[k]||0),dot=meterEl(k).querySelector(".dot");
  dot.className="dot"+(d?d>=14?" big":" small":"");
 }
}

// ── Sonido ──────────────────────────────────────────────
let ctx=null,sound=false,drone=null,beatTimer=0;
let gameOutput, volumeTimer;
let volume = Number.isFinite(store.volume) ? Math.max(0, Math.min(100, store.volume)) : 100;
function changeVolume(step){
 volume = Math.max(0, Math.min(100, volume + step));
 store.volume = volume;
 save();
 if(gameOutput) gameOutput.gain.setTargetAtTime(volume / 100, ctx.currentTime, .015);
 if(!sound && step > 0) setSound(true);
 const notice = $("volumeNotice");
 notice.textContent = "Volumen del juego ? " + volume + " %";
 notice.hidden = false;
 clearTimeout(volumeTimer);
 volumeTimer = setTimeout(() => { notice.hidden = true; }, 1800);
}
$("quieter").onclick = () => changeVolume(-10);
$("louder").onclick = () => changeVolume(10);
document.addEventListener("keydown", event => {
 const step = {AudioVolumeUp:10, VolumeUp:10, AudioVolumeDown:-10, VolumeDown:-10}[event.key];
 if(!step || !event.cancelable) return;
 event.preventDefault();
 changeVolume(step);
});
const guide = $("guide");
$("guideOpen").onclick = () => guide.showModal();
$("guideClose").onclick = () => guide.close();
guide.addEventListener("close", () => { store.guideSeen = true; save(); });
if(!store.guideSeen) guide.showModal();
async function setSound(on){
 try{
  if(on){if(!gameOutput){
   ctx = new AudioContext();
   gameOutput = ctx.createGain();
   gameOutput.gain.value = volume / 100;
   gameOutput.connect(ctx.destination);
  }
  await ctx.resume();}
  sound=on&&!!ctx;Interfono.enable(sound,ctx,gameOutput);
 }catch{sound=false;}
 $("sound").textContent="Sonido: "+(sound?"sí":"no");$("sound").setAttribute("aria-pressed",String(sound));
 if(!sound)clearSceneSound();
 store.sound=sound;save();ambience();syncAlert();
}
function ambience(){
 if(!ctx)return;
 if(sound&&!drone){
  const o1=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
  o1.frequency.value=48;o2.frequency.value=48.7;o2.type="sawtooth";f.type="lowpass";f.frequency.value=180;g.gain.value=.028;
  o1.connect(f);o2.connect(f);f.connect(g).connect(gameOutput);o1.start();o2.start();drone={o1,o2,g};
 }else if(!sound&&drone){drone.o1.stop();drone.o2.stop();drone=null;}
 if(drone){
  const hz=[48,61,35,73,42][(s?.night||1)-1];
  drone.o1.frequency.setTargetAtTime(hz,ctx.currentTime,.6);
  drone.o2.frequency.setTargetAtTime(hz+(s?.night===3?2.2:.6),ctx.currentTime,.6);
 }
 clearInterval(beatTimer);
 if(sound&&s?.phase==="card"&&s.m.nervios>=70){const ms=s.m.nervios>=85?520:780;beatTimer=setInterval(heartbeat,ms);}
}
function blip(freq,end,vol,dur,type="sine",when=0){
 if(!sound)return;const t=ctx.currentTime+when,o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g).connect(gameOutput);o.start(t);o.stop(t+dur+.05);
}
function heartbeat(){if(!Interfono.play("latido",.85,0,{wet:false})){blip(62,40,.32,.16);blip(58,38,.22,.14,"sine",.2);}}
function whoosh(){if(!sound)return;Interfono.play("whoosh",.3,0,{wet:false});}
let sceneTimers=[];
function clearSceneSound(){
 for(const timer of sceneTimers)clearTimeout(timer);
 sceneTimers=[];
}
const devices={
 radio:{file:Cartas.artFile("n1_0"),name:"la radio",prompt:"Se escucha estática. Toca la radio para escuchar.",area:[23,33,51,46]},
 celular:{file:"escena-g-madre.webp",name:"el celular",prompt:"El celular vibra. Toca la pantalla para revisarlo.",area:[31,30,34,40]},
 telefono:{file:Cartas.artFile("n1_8"),name:"el teléfono rojo",prompt:"Suena el teléfono rojo. Toca el auricular para contestar.",area:[16,17,66,62]}
};
let alertTimer=0,alertBus=null,alertKey="",alertSources=[];
// Tres timbres cortos y uno largo: el mismo ritmo de los golpes en la reja.
const callRhythm=[0,.32,.64,1.45];
function stopAlert(){
 clearInterval(alertTimer);alertTimer=0;alertKey="";
 for(const src of alertSources)try{src.stop()}catch{}
 alertSources=[];
 if(alertBus){alertBus.disconnect();alertBus=null;}
}
function deviceTone(type,start,end,at,length,volume){
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=type;osc.frequency.setValueAtTime(start,at);osc.frequency.exponentialRampToValueAtTime(end,at+length);
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.016);
 gain.gain.exponentialRampToValueAtTime(.0001,at+length);
 osc.connect(gain).connect(alertBus);osc.onended=()=>{osc.disconnect();gain.disconnect()};
 osc.start(at);osc.stop(at+length+.01);
}
function syncAlert(){
 const device=T.waitingDevice(s);
 const key=sound&&device&&!document.hidden&&!$("file").open&&!$("sGame").hidden?s.card+"/"+device:"";
 if(key===alertKey)return;
 stopAlert();
 if(!key)return;
 alertKey=key;alertBus=ctx.createGain();alertBus.connect(gameOutput);
 function signal(){
  const t=ctx.currentTime;
  const rec=src=>{if(src)alertSources.push(src);return src;};
  alertSources=alertSources.slice(-8);
  if(device==="radio"){
   if(rec(Interfono.play("estatica",.38,-.3,{dur:1.7})))rec(Interfono.play("squelch",.55,-.3,{at:1.7}));
   else{Interfono.foley("relay",-.24);deviceTone("triangle",1070,770,t+.05,.15,.055);}
  }else if(device==="celular"){
   if(!rec(Interfono.play("vibrar",.6,.15,{wet:false})))for(const delay of [0,.33])deviceTone("sawtooth",104,88,t+delay,.22,.046);
  }else{
   const firstNightCall=s.card==="n1_8";
   const delays=firstNightCall?callRhythm:[0];
   for(const [i,delay] of delays.entries()){
    const length=firstNightCall?(i<3?.2:1.1):2.3;
    if(!rec(Interfono.play("telefono",.75,.35,{at:delay,dur:length})))
     for(const hz of [440,490])deviceTone("triangle",hz,hz+5,t+delay,Math.min(length,.29),.07);
   }
  }
 }
 signal();alertTimer=setInterval(signal,device==="radio"?3400:device==="celular"?4600:3200);
}
document.addEventListener("visibilitychange",syncAlert);
window.addEventListener("pagehide",stopAlert);
window.addEventListener("pageshow",syncAlert);
function incoming(v,device){
 const info=devices[device],phoneChoice=v.id==="n1_8";
 $("text").textContent=phoneChoice?v.text+" Toca el auricular para atender.":info.prompt;
 $("deviceImage").src="assets/"+info.file;
 const target=$("deviceTarget"),[x,y,w,h]=info.area;
 Object.assign(target.style,{left:x+"%",top:y+"%",width:w+"%",height:h+"%"});
 target.setAttribute("aria-label",phoneChoice?v.R.l:"Tocar "+info.name);
 $("ignoreCall").hidden=!phoneChoice;$("ignoreCall").textContent=v.L.l;
 target.onclick=()=>{
  if(!T.waitingDevice(s))return;
  stopAlert();
  if(sound)Interfono.play(device==="telefono"?"descolgar":device==="radio"?"squelch":"whoosh",.8,device==="telefono"?.3:-.3);
  s=T.touchDevice(s);
  if(phoneChoice)s=T.choose(s,"R");
  render();
  if(!phoneChoice)card.focus({preventScroll:true});
 };
 $("ignoreCall").onclick=()=>{if(T.waitingDevice(s)&&s.card==="n1_8"){stopAlert();s=T.choose(s,"L");render()}};
 syncAlert();
}
// Sonidos propios de cada escena: [grabación, retraso en ms, paneo, volumen, opciones].
const SCENE_SFX={
 relevo:[["squelch",0,-.3,.6],["estatica",120,-.3,.22,{dur:2.4}]],
 n1_0:[["squelch",0,-.3,.6],["estatica",120,-.3,.22,{dur:3}]],
 n1_patrol:[["estatica",0,-.2,.28,{dur:1.2}]],
 n1_gato:[["maullido",700,.45,.75]],
 n1_clip:[["reja",0,.55,.55,{dur:3.2}]],
 n1_reja:[["exterior",0,0,.55,{dur:8}],["pasos",0,0,.45,{dur:3}],["reja",1700,.25,.4,{dur:2}]],
 n1_desague:[["exterior",0,.2,.4,{dur:7}],["desague",250,.3,.75]],
 n1_zapato:[["goteo",0,.1,.6,{dur:5}]],
 n1_wait:[["pagina",500,0,.45]],
 // Inés se oye bajito por el auricular: una conversación que no se entiende.
 n1_ines:[["cinta",200,.1,.15,{dur:7}],["ines",1100,.15,.35,{wet:false}]],
 n1_quiet:[["goteo",0,.35,.28,{dur:5}]],
 n1_registro:[["pagina",0,0,.6],["escribir",1100,0,.8]],
 n1_11:[["exterior",0,0,.3,{dur:6}]],
 g_cafe:[["cafetera",0,.4,.7]],
 g_ronda:[["fluorescente",0,.2,.45,{dur:5}],["pasos",400,-.2,.4,{dur:4}]],
 g_portazos:[["portazo",0,-.7,.45],["portazo",900,-.35,.6],["portazo",1700,0,.8]],
 g_silla:[["arrastre",0,.3,.8]],
 g_ascensor:[["ascensor",0,.2,.6]],
 g_farola:[["chispas",0,-.4,.5,{dur:1.5}]],
 g_cuadro:[["fluorescente",0,.2,.5,{dur:3}],["chispas",600,.2,.45,{dur:1.6}]],
 g_gato_bufa:[["bufido",0,.2,.85]],
 g_gato_monitor:[["estatica",0,0,.2,{dur:.8}],["ronroneo",300,0,.5,{dur:7}]],
 g_espejo:[["goteo",0,0,.5,{dur:4}]],
 g_voz:[["respiracion",0,-.6,.6,{dur:4}]],
 g_canica:[["golpe",0,-.3,.35,{rate:1.8}],["golpe",380,-.1,.3,{rate:1.9}],["golpe",700,.1,.25,{rate:2}]],
 n2_tubos:[["fluorescente",0,0,.5,{dur:5}]],
 n2_cama:[["ruedas",0,-.3,.7]],
 n3_rata:[["arrastre",0,.4,.5,{rate:1.4}]],
 n4_organo:[["organo",0,0,.5,{dur:8}]]
};
// Sonido del resultado de cada decisión (carta.lado). Lista vacía: solo queda la lluvia de fondo.
const OUTCOME_SFX={
 "n1_0.L":[["squelch",0,-.3,.5]],
 "n1_patrol.L":[["estatica",0,-.2,.15,{dur:.6}]],"n1_patrol.R":[],
 "n1_gato.L":[["maullido",300,.4,.45,{rate:1.08}]],"n1_gato.R":[["ronroneo",0,.3,.5,{dur:5}]],
 "n1_clip.L":[["reja",0,.5,.4,{dur:2}]],"n1_clip.R":[["estatica",0,-.3,.12,{dur:1}]],
 "n1_4.R":[],
 "n1_reja.L":[["exterior",0,0,.45,{dur:6}],["papel",400,0,.5,{dur:2}]],
 "n1_reja.R":[["exterior",0,0,.45,{dur:6}],["reja",0,.2,.5,{dur:2.5}]],
 "n1_desague.L":[["exterior",0,.2,.35,{dur:6}],["desague",0,.2,.85]],"n1_desague.R":[["exterior",0,.2,.35,{dur:6}],["desague",0,.2,.85]],
 "n1_zapato.L":[["cajon",0,.1,.9],["goteo",4700,.1,.35,{dur:3}]],
 "n1_zapato.R":[["portazo",300,0,.2],["goteo",900,.2,.3,{dur:4}]],
 "n1_wait.L":[],"n1_wait.R":[["escribir",0,0,.8]],
 "n1_8.L":[],
 "n1_ines.L":[["cinta",0,0,.15,{dur:5}],["ines2",250,.15,.3,{wet:false}]],"n1_ines.R":[["colgar",0,.3,.8]],
 "n1_quiet.L":[],"n1_quiet.R":[["pasos",0,0,.35,{dur:2.5}]],
 "n1_registro.L":[["escribir",0,0,.8]],"n1_registro.R":[["escribir",0,0,.8],["pagina",2200,0,.5]],
 "n1_11.L":[["exterior",0,0,.45,{dur:6}]],"n1_11.R":[["escribir",0,0,.8]]
};
function outcomeSound(o){
 const list=OUTCOME_SFX[o.key];
 if(!list||(list.length&&!Interfono.has(list[0][0]))){Interfono.foley(o.sound);return;}
 for(const [name,delay,pan,vol,opts] of list)sceneTimers.push(setTimeout(()=>Interfono.play(name,vol,pan,opts)||Interfono.foley(name,pan),delay));
}
function soundScene(v){
 clearSceneSound();
 if(!sound)return;
 const list=SCENE_SFX[v.id];
 if(list&&Interfono.has(list[0][0])){
  for(const [name,delay,pan,vol,opts] of list)sceneTimers.push(setTimeout(()=>Interfono.play(name,vol,pan,opts)||Interfono.foley(name,pan),delay));
  return;
 }
 if(v.id==="n4_organo"){organ();return;}
 if(!v.device)Interfono.foley(v.snd);
 const play=(cue,delay,pan)=>sceneTimers.push(setTimeout(()=>Interfono.foley(cue,pan),delay));
 if(v.id==="g_portazos"){
  play("knock",540,-.25);play("knock",890,.1);
 }else if(["n1_4","n3_golpes","n5_4"].includes(v.id)){
  for(const [i,delay] of callRhythm.slice(1).entries())play("knock",delay*1000,[-.3,0,.25][i]);
 }else if(v.id==="n2_cama"||v.id==="n1_celador"){
  play("wheel",930,-.25);play("wheel",1860,.15);
 }else if(v.id==="n2_gotera"||v.id==="n4_confesion"){
  play("water",1120,.25);play("water",2580,.2);
 }
}
function organ(){
 for(const [i,f] of [196,247,220,202].entries())blip(f,f*.997,.055,.85,"triangle",i*.55);
}
function sting(){
 if(!sound)return;
 for(const [f,d] of [[880,.9],[932,.85],[1245,.7],[415,1.1]])blip(f,f*.42,.09,d,"sawtooth");
 Interfono.foley("knock",0);
}
function toll(){if(Interfono.play("campana",.7,0))return;for(let i=0;i<3;i++)blip(110,104,.25,2.4,"triangle",i*1.4),blip(220*1.19,220,.06,2,"sine",i*1.4);}

// ── Texto ───────────────────────────────────────────────
// Con los nervios de punta, el texto miente un poco.
const WHISPERS=["baja","sótano","cama cuatro","detrás","mojado","Inés","quédate"];
function setText(el,text){
 el.textContent="";
 if(!s||s.night===1||s.m.nervios<78||Math.random()<.35){el.textContent=text;return;}
 const words=text.split(" "),pick=words.findIndex((w,i)=>i>2&&w.length>4&&Math.random()<.25);
 if(pick<0){el.textContent=text;return;}
 const em=document.createElement("em");em.className="whisper";em.textContent=WHISPERS[Math.floor(Math.random()*WHISPERS.length)];
 el.append(words.slice(0,pick).join(" ")+" ",em," "+words.slice(pick+1).join(" "));
}

// ── Pantallas ───────────────────────────────────────────
function show(id){for(const x of ["sTitle","sGame","sPanel"])$(x).hidden=x!==id;}
const card=$("card");
let busy=false;

const artUrl=id=>'url("'+new URL("assets/"+Cartas.artFile(id),document.baseURI).href+'")';

function render(prev){
 if(!s){titleScreen();return;}
 store.run=s;save();
 if(s.outcome){
  const o=s.outcome;
  panel({art:o.art,kicker:"Noche "+s.night,title:o.title,text:s.last,buttons:[["Continuar",()=>{
   s.outcome=null;s.last=null;s.lastScare=false;render(prev);
  }]]});
  if(sound)outcomeSound(o);
  if(o.scare)scare(o.art,o.sound);
  return;
 }
 // Solo está abierta hasta ULTIMA_NOCHE: lo demás queda en «Continuará».
 if(s.night>ULTIMA_NOCHE&&s.phase!=="end")return panelContinuara();
 if(s.phase==="intro")return panelIntro();
 if(s.phase==="dawn")return panelDawn();
 if(s.phase==="end")return panelEnd();
 show("sGame");
 const v=T.view(s),n=T.night(s);
 $("hudNight").textContent="Noche "+s.night+" · Base: "+n.place;
 $("hudTime").textContent=T.clock(s);
 $("hudGuard").textContent="Guardia nº "+s.guard.n;
 $("result").textContent=s.last||"";$("result").hidden=!s.last;
 const device=T.waitingDevice(s);
 $("incoming").hidden=!device;$("decisionTable").hidden=!!device;$("decisionActions").hidden=!!device;
 if(device){
  clearSceneSound();held=null;drag=null;
  drawMeters(prev);preview(null);ambience();
  $("items").replaceChildren(...s.items.map(id=>{const li=document.createElement("li");li.textContent=T.items[id].name;return li;}));
  incoming(v,device);return;
 }
 stopAlert();
 setText($("text"),v.text);
 $("who").textContent=v.who;
 const inscriptions={
  n2_sabana:"INÉS RUIZ · SECTOR B · CAMA 04",
  n2_11:"GUARDIA DE NOCHE: "+s.guard.name+" · ALTA: NUNCA",
  n3_4:s.guard.name,
  n4_4:"LISTA DE EVACUACIÓN · 14-XI-1986",
  n5_11:"31 · "+s.guard.name
 };
 $("inscription").textContent=inscriptions[v.id]||"";
 $("inscription").hidden=!inscriptions[v.id];
 $("art").style.backgroundImage=artUrl(v.art);
 $("bL").querySelector("span").textContent=v.L.l;
 $("bR").querySelector("span").textContent=v.R.l;
 $("items").replaceChildren(...s.items.map(id=>{const li=document.createElement("li"),it=T.items[id];li.textContent=it.name;li.title=it.hint;return li;}));
 drawMeters(prev);preview(null);tilt(0);
 card.classList.remove("enter");void card.offsetWidth;card.classList.add("enter");
 ambience();
 soundScene(v);
 $("art").dataset.event=v.id;
 if(v.scare)scare(v.art,v.snd);

}

function panel({art,kicker,title,text,note="",buttons}){
 stopAlert();clearSceneSound();
 show("sPanel");
 $("pArt").style.backgroundImage=artUrl(art);
 $("pKicker").textContent=kicker;$("pTitle").textContent=title;$("pText").textContent=text;
 $("pNote").textContent=note;$("pNote").hidden=!note;
 $("pBtns").replaceChildren(...buttons.map(([label,fn,cls])=>{const b=document.createElement("button");b.type="button";b.className="big "+(cls||"");b.textContent=label;b.onclick=fn;return b;}));
 $("sPanel").classList.remove("enter");void $("sPanel").offsetWidth;$("sPanel").classList.add("enter");
 $("pBtns").querySelector("button")?.focus({preventScroll:true});
 ambience();
 clearInterval(beatTimer);
}
function panelIntro(){
 const n=T.night(s),relevo=s.queue[0]==="relevo";
 panel({art:n.art,kicker:"Noche "+s.night+" de 5 · "+n.place,title:n.name,
  text:n.intro,note:"Guardia nº "+s.guard.n+" · "+s.guard.name+(relevo?" · sustituye a "+s.prev:""),
  buttons:[["Empezar a las 23:00",()=>{s=T.begin(s);render();}]]});
}
function panelDawn(){
 const n=T.night(s);
 panel({art:"dawn-"+s.night,kicker:"06:00 · Fin de la noche "+s.night,title:"Sigues aquí",text:n.dawn,
  note:"Dormir de día te templa un poco. Las barras se acercan al centro.",
  buttons:[s.night>=ULTIMA_NOCHE?["Continuar",panelContinuara]:["Volver a las 23:00",()=>{const p={...s.m};s=T.nextNight(s);render(p);}]]});
}
// ── Continuará ──────────────────────────────────────────
const ULTIMA_NOCHE=1;
function panelContinuara(){
 const n=T.nights[ULTIMA_NOCHE];
 panel({art:n.art,kicker:"Fin de la noche "+ULTIMA_NOCHE+" · "+s.guard.name+", guardia nº "+s.guard.n,title:"Continuará…",
  text:"Mañana te toca el "+n.place.toLowerCase()+". Treinta camas de hierro, olor a lejía vieja y un puesto al fondo, junto a la cama 04. La noche "+n.n+" todavía no está abierta.",
  note:"Puedes volver a jugar la noche 1 para descubrir otras decisiones y finales.",
  buttons:[["Jugar otra vez la noche 1",()=>{s=T.newRun();render();}],["Ver expediente",openFile,"ghost"]]});
}
function panelEnd(){
 const e=T.endings[s.ending],isNew=!store.endings.includes(s.ending);
 if(isNew){store.endings.push(s.ending);save();}
 const total=Object.keys(T.endings).length,count=`Finales descubiertos: ${store.endings.length}/${total}`+(isNew?" · nuevo":"");
 if(sound)toll();
 if(e.final){
  const hint=s.ending==="verdad"?"Lo has conseguido. Puedes volver a jugar para encontrar los demás finales."
   :"Hay un final mejor. Inés tiene que fiarse de ti, alguien tiene que bajar a por ella, y en el libro hay que escribir la verdad.";
  store.run=null;save();
  panel({art:e.art,kicker:"Final · "+s.guard.name+", guardia nº "+s.guard.n,title:e.title,text:e.text,note:count+". "+hint,
   buttons:[["Otro turno desde el principio",()=>{s=T.newRun();render();}],["Ver expediente",openFile,"ghost"]]});
 }else{
  panel({art:e.art,kicker:"Turno perdido · Noche "+s.night+", "+T.clock(s),title:e.title,text:e.text,
   note:count+". "+s.guard.name+" deja el puesto. La empresa ya tiene a otra persona en camino.",
   buttons:[["Llamar al relevo",()=>{s=T.relevo(s);render();}],["Ver expediente",openFile,"ghost"]]});
 }
}
function titleScreen(){
 stopAlert();
 show("sTitle");
 const r=store.run;
 $("continue").hidden=!r;
 if(r)$("continue").textContent="Continuar · Noche "+r.night+" · Guardia nº "+r.guard.n;
 $("play").textContent=r?"Empezar de cero":"Empezar el turno";
 $("play").classList.toggle("ghost",!!r);
}
$("play").onclick=()=>{if(store.run&&!confirm("¿Empezar de cero? Se pierde el turno en curso (los finales descubiertos se quedan)."))return;s=T.newRun();render();if(!sound&&store.sound!==false)setSound(true);};
$("continue").onclick=()=>{s=store.run;render();if(!sound&&store.sound!==false)setSound(true);};
$("sound").onclick=()=>setSound(!sound);

// ── Decidir ─────────────────────────────────────────────
function decide(side){
 if(busy||s?.phase!=="card"||T.waitingDevice(s))return;
 busy=true;preview(null);
 const prev={...s.m},dir=side==="L"?-1:1;
 if(sound)Interfono.choice(side==="L"?0:2);
 whoosh();
 card.style.transition="transform .32s ease-in, opacity .32s ease-in";
 card.style.transform=`translateX(${dir*130}%) rotate(${dir*24}deg)`;card.style.opacity="0";
 setTimeout(()=>{
  s=T.choose(s,side);
  card.style.transition="none";card.style.transform="";card.style.opacity="";
  busy=false;held=null;render(prev);
 },reduced?0:320);
}
for(const b of [$("bL"),$("bR")]){
 b.onclick=()=>decide(b.dataset.side);
 b.onpointerenter=b.onfocus=()=>{if(!busy){preview(b.dataset.side);tilt(b.dataset.side==="L"?-1:1,true);}};
 b.onpointerleave=b.onblur=()=>{if(!busy){preview(null);tilt(0);}};
}

// Inclinar la carta muestra la opción sobre ella (como en Reigns).
function tilt(dir,soft){
 const ch=$("choice");
 if(!dir||s?.phase!=="card"){ch.textContent="";ch.className="choice";if(!drag)card.style.transform="";return;}
 const side=dir<0?"L":"R";
 ch.textContent=T.view(s)[side].l;ch.className="choice show "+(dir<0?"left":"right");
 if(soft&&!drag)card.style.transform=`translateX(${dir*14}px) rotate(${dir*3}deg)`;
}
let drag=null,held=null;
card.onpointerdown=e=>{
 if(busy||s?.phase!=="card"||!e.isPrimary)return;
 if(T.waitingDevice(s))return;
 card.setPointerCapture(e.pointerId);
 drag={x:e.clientX,id:e.pointerId,dx:0,width:card.offsetWidth,touch:e.pointerType==="touch",dir:null,frame:0};
 card.classList.remove("enter");
 card.style.transition="none";
};
card.onpointermove=e=>{
 if(!drag&&e.pointerType==="mouse"&&document.body.classList.contains("dark")){
  const r=card.getBoundingClientRect();
  card.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");
  card.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%");
 }
 if(drag?.id!==e.pointerId)return;
 drag.dx=e.clientX-drag.x;
 if(!drag.frame)drag.frame=requestAnimationFrame(paintDrag);
};
function paintDrag(){
 drag.frame=0;
 const {dx,touch,width}=drag;
 const limit=width*.075;
 const shift=touch?limit*Math.tanh(dx/limit):dx;
 card.style.transform=`translate3d(${shift}px,0,0) rotate(${touch?0:shift/16}deg)`;
 const dir=Math.abs(dx)<(touch?12:28)?0:Math.sign(dx);
 if(dir===drag.dir)return;
 drag.dir=dir;
 tilt(dir);preview(dir<0?"L":dir>0?"R":null);
}
function endDrag(e,cancel){
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,width=drag.width;
 cancelAnimationFrame(drag.frame);
 drag=null;card.style.transition="";
 if(!cancel&&Math.abs(dx)>width*.32)return decide(dx<0?"L":"R");
 card.style.transform="";tilt(0);preview(null);
}
card.onpointerup=e=>endDrag(e,false);
card.onpointercancel=e=>endDrag(e,true);
card.onlostpointercapture=e=>endDrag(e,true);
card.onpointerleave=()=>{if(!drag){card.style.removeProperty("--mx");}};

// Teclado: la primera flecha inclina y enseña; la segunda (o Enter) confirma.
document.addEventListener("keydown",e=>{
 if($("file").open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 if(s?.phase!=="card"||$("sGame").hidden||T.waitingDevice(s))return;
 const side={ArrowLeft:"L",ArrowRight:"R"}[e.key];
 if(side){e.preventDefault();if(held===side)return decide(side);held=side;preview(side);tilt(side==="L"?-1:1,true);}
 else if(e.key==="Enter"&&held&&document.activeElement===card){e.preventDefault();decide(held);}
 else if(e.key==="Escape"){held=null;preview(null);tilt(0);}
});

// ── Sustos ──────────────────────────────────────────────
function scare(art,cue){
 const f=$("flash");
 if(art==="g_camara")sting();
 if(reduced)return;
 f.style.backgroundImage=artUrl(art);
 f.dataset.cue=cue;
 f.classList.remove("go");void f.offsetWidth;f.classList.add("go");
 if(cue==="knock"||cue==="relay"){document.body.classList.remove("shake");void document.body.offsetWidth;document.body.classList.add("shake");}
}

// ── Expediente ──────────────────────────────────────────
function lockedHint(id,e){
 const m=id.match(/^(luz|nervios|puertas|empresa)(0|100)$/);
 if(m)return LABEL[m[1]]+(m[2]==="0"?" a cero.":" al máximo.");
 return {fijo:"Última noche. Hacer lo que dice Ortega.",amanecer:"Última noche. Negarte sin pruebas.",a_medias:"Última noche. La verdad, pero sin ella.",verdad:"Última noche. Ella, de tu mano, y la verdad por escrito."}[id]||"???";
}
function openFile(){
 const total=Object.entries(T.endings);
 const h=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;};
 const body=[];
 body.push(h("h3",null,`Finales · ${store.endings.length}/${total.length}`));
 const grid=h("ul","endings");
 for(const [id,e] of total){
  const got=store.endings.includes(id),li=h("li",got?"got":"locked");
  li.append(h("b",null,got?e.title:"???"),h("span",null,got?e.text:lockedHint(id,e)));
  if(got)li.style.setProperty("--art",artUrl(e.art));
  grid.append(li);
 }
 body.push(grid);
 if(s?.fallen?.length){
  body.push(h("h3",null,"Guardias que no terminaron el turno"));
  const ol=h("ol","fallen");
  for(const f of s.fallen)ol.append(h("li",null,`Nº ${f.n} · ${f.name} — ${T.endings[f.ending].title} (noche ${f.night}, ${f.time})`));
  body.push(ol);
 }
 if(s?.log?.length){
  body.push(h("h3",null,"Registro de rondas"));
  const ol=h("ol","log");
  for(const l of s.log.slice(-14).reverse()){const li=h("li");li.append(h("time",null,`N${l.night} ${l.time}`),h("b",null,l.pick),h("span",null,l.r));ol.append(li);}
  body.push(ol);
 }
 $("fileBody").replaceChildren(...body);
 $("file").showModal();syncAlert();
}
$("file").addEventListener("close",syncAlert);
$("fileBtn").onclick=openFile;
$("fileClose").onclick=()=>$("file").close();
$("file").addEventListener("click",e=>{if(e.target===$("file"))$("file").close();});

// Si guardaste el turno a mitad, se abre en el título con "Continuar".
s=null;
if(store.sound)$("sound").textContent="Sonido: no (pulsa)";
titleScreen();
// Las decisiones ya tomadas conservan su registro. Las siguientes usan la nueva edición.
let appliedVersion="";
function applyEdition(message){
 if(!message?.mapa||message.version===appliedVersion)return;
 if(busy){setTimeout(()=>applyEdition(message),80);return;}
 appliedVersion=message.version;
 T.applyStory(message.mapa);
 if(s&&$("sTitle").hidden&&s.phase!=="end")render();
}
window.addEventListener("storage",e=>{
 if(e.key==="turno-historia-guardada"&&e.newValue){
  try{applyEdition(JSON.parse(e.newValue))}catch{}
 }
});
const storyChannel="BroadcastChannel" in window?new BroadcastChannel("turno-edicion"):null;
if(storyChannel)storyChannel.onmessage=e=>applyEdition(e.data);
