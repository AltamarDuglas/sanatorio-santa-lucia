"use strict";
// El Turno Nocturno · interfaz, deslizamiento, sustos, sonido y guardado.
const $=id=>document.getElementById(id);
const T=Turno, SAVE="turno-nocturno-v2";
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;

// ── Guardado ────────────────────────────────────────────
let store={run:null,endings:[]};
try{store={...store,...JSON.parse(localStorage.getItem(SAVE)||"{}")};}catch{}
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(store));}catch{}};
let s=null;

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

// ── Ajustes y salida común de audio ────────────────────
let ctx=null, sound=false, drone=null, beatTimer=0;
let gameOutput, volumeTimer, soundRequest=0;
const guide=$("guide");
const defaultTest="Usa audífonos a un volumen cómodo para ubicar los pasos.";
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
let volume=Number.isFinite(store.volume)?clamp(store.volume,0,100):65;
const enabled=()=>store.incidents!==false;
const inDialog=()=>!!document.querySelector("dialog[open]");
const mutedByScene=()=>document.hidden||["off","return"].includes($("blackout").dataset.stage)&&$("blackout").open;

function mix(level,time=.025){
 if(!gameOutput)return;
 const gain=gameOutput.gain;
 gain.cancelScheduledValues(ctx.currentTime);
 gain.setTargetAtTime(sound&&!mutedByScene()?clamp(level,0,volume)/100:0,ctx.currentTime,time);
}
function showVolume(level){
 const notice=$("volumeNotice");
 notice.style.setProperty("--level",level+"%");
 $("volPercent").textContent=level+"%";
 notice.hidden=false;
 clearTimeout(volumeTimer);
 volumeTimer=setTimeout(()=>{notice.hidden=true;},1500);
}
function restoreVolume(){
 mix(volume,.1);
 clearTimeout(volumeTimer);
 $("volumeNotice").hidden=true;
}
function setVolume(value){
 events.stop();
 volume=clamp(value,0,100);
 store.volume=volume;save();
 $("guideVolume").value=volume;
 $("volValue").textContent=volume+"%";
 mix(volume);
 soundLabel();
}
function changeVolume(step){
 setVolume(volume+step);
 if(!sound&&step>0)setSound(true);
 showVolume(volume);
}
$("quieter").onclick=()=>changeVolume(-5);
$("louder").onclick=()=>changeVolume(5);

function soundLabel(){
 const active=sound&&volume>0;
 $("sound").setAttribute("aria-pressed",String(active));
 $("sound").title=active?"Silenciar el juego":"Activar sonido";
 $("guideSound").checked=store.sound!==false;
 $("testSound").disabled=!$("guideSound").checked;
}
async function setSound(on,remember=true){
 const request=++soundRequest;
 try{
  if(on){
   if(!gameOutput){
    ctx=new AudioContext();
    gameOutput=ctx.createGain();
    gameOutput.gain.value=0;
    gameOutput.connect(ctx.destination);
   }
   if(ctx.state!=="running")await ctx.resume();
  }
  if(request!==soundRequest)return;
  sound=on&&!!ctx;
  Interfono.enable(sound,ctx,gameOutput);
 }catch{
  sound=false;
  $("testState").textContent="No se pudo iniciar el audio. Puedes jugar en silencio.";
 }
 if(!sound)clearSceneSound();
 if(remember){store.sound=sound;save();}
 mix(volume);
 soundLabel();ambience();syncAlert();
}
$("sound").onclick=()=>{
 events.stop();
 const activate=!sound||!volume;
 if(!volume)setVolume(35);
 setSound(activate);
};
function setBrightness(value){
 const brightness=clamp(value,65,155);
 document.documentElement.style.setProperty("--brightness",brightness/100);
 $("brightness").value=brightness;
 $("lightValue").textContent=brightness+"%";
 store.brightness=brightness;
}
let testTimer=0,testSource=null;
function cancelTest(){
 clearTimeout(testTimer);
 if(testSource){testSource.stop();testSource=null;}
 $("testState").textContent=defaultTest;
}
$("testSound").onclick=async()=>{
 cancelTest();
 if(!volume){$("testState").textContent="Sube un poco el volumen para hacer la prueba.";return;}
 await setSound(true);
 if(!sound||!guide.open)return;
 const stepsLoaded=Interfono.has("pasos");
 const ear=(pan,label)=>{
  $("testState").textContent=label;
  testSource=stepsLoaded&&Interfono.play("pasos",.5,pan,{dur:.86,wet:false});
  if(!testSource)blip(540,320,.085,.42,"sine",0,pan);
 };
 ear(-1,"Canal izquierdo");
 testTimer=setTimeout(()=>{ear(1,"Canal derecho");testTimer=setTimeout(cancelTest,1250);},1100);
};
$("guideSound").onchange=e=>{cancelTest();setSound(e.target.checked);};
$("guideVolume").oninput=e=>setVolume(+e.target.value);
$("brightness").oninput=e=>{setBrightness(+e.target.value);save();};
$("incidentsOn").onchange=e=>{
 store.incidents=e.target.checked;
 document.body.classList.toggle("calm",!enabled());save();
};

function syncFullscreen(){
 const active=!!document.fullscreenElement;
 const supported=!!document.fullscreenEnabled&&!!document.documentElement.requestFullscreen;
 $("fullscreen").hidden=$("guideFull").hidden=active||!supported;
 $("fullHint").hidden=!active;
 $("fullHint").textContent="Usa Esc o el gesto de salida del navegador para salir de pantalla completa.";
}
async function fullscreen(){
 try{await document.documentElement.requestFullscreen();}
 catch{
  $("fullHint").hidden=false;
  $("fullHint").textContent="Tu navegador no permitió la pantalla completa. Puedes seguir jugando.";
 }
}
$("fullscreen").onclick=$("guideFull").onclick=fullscreen;
document.addEventListener("fullscreenchange",syncFullscreen);

let launch="";
function openGuide(mode=""){
 if(busy||drag)return;
 pauseScene();
 resetChoice();
 launch=mode;
 $("guideStart").textContent=mode==="new"?"Iniciar campaña":mode==="resume"?"Continuar el turno":"Entendido";
 $("guideTitle").textContent=s&&!mode?"Ajustes del turno":"Antes de fichar";
 $("backToTitle").hidden=!s||!!mode;
 syncFullscreen();
 guide.showModal();
 guide.scrollTop=0;
}
$("guideOpen").onclick=$("settings").onclick=()=>openGuide();
$("guideClose").onclick=()=>guide.close();
$("backToTitle").onclick=()=>{
 guide.close();
 pauseScene();
 setSound(false,false);
 s=null;
 titleScreen();
};
guide.addEventListener("close",()=>{cancelTest();resumeScene();});
$("guideStart").onclick=()=>{
 if(launch==="new"&&store.run&&!confirm("¿Reemplazar la campaña en curso? Se conservan los finales descubiertos."))return;
 guide.close();
 if(!launch)return;
 store.guideVersion=2;
 const run=launch==="new"?T.newRun():store.run;
 launch="";
 enterRun(run);
};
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
 if(sound&&!document.hidden&&!inDialog()&&s?.phase==="card"&&!s.outcome&&s.m.nervios>=70){const ms=s.m.nervios>=85?520:780;beatTimer=setInterval(heartbeat,ms);}
}
function blip(freq,end,vol,dur,type="sine",when=0,pan=0){
 if(!sound)return;const t=ctx.currentTime+when,o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);
 if(pan&&ctx.createStereoPanner){
  const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p).connect(gameOutput);
 }else g.connect(gameOutput);
 o.start(t);o.stop(t+dur+.05);
}
function heartbeat(){if(!Interfono.play("latido",.85,0,{wet:false})){blip(62,40,.32,.16);blip(58,38,.22,.14,"sine",.2);}}
function whoosh(){if(!sound)return;Interfono.play("whoosh",.3,0,{wet:false});}
let sceneTimers=[],sceneSources=[];
function clearSceneSound(){
 for(const timer of sceneTimers)clearTimeout(timer);
 for(const src of sceneSources)try{src.stop();}catch{}
 sceneTimers=[];sceneSources=[];
}
function playList(list){
 for(const [name,delay,pan,vol,opts] of list)sceneTimers.push(setTimeout(()=>{
  const src=Interfono.play(name,vol,pan,opts);
  if(src)sceneSources.push(src);
  else Interfono.foley(name,pan);
 },delay));
}
const devices={
 radio:{file:Cartas.artFile("n1_0"),name:"la radio",prompt:"Se escucha estática. Toca la radio para escuchar.",area:[23,33,51,46]},
 celular:{file:Cartas.artFile("n1_celular"),name:"el celular",prompt:"El celular vibra. Toca la pantalla para revisarlo.",area:[35.5,6,29,85.4]},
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
 const key=sound&&device&&!document.hidden&&!inDialog()&&!$("sGame").hidden?s.card+"/"+device:"";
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
const events=Incidentes.create({
 reduced,imageUrl,save,
 blocked:()=>!enabled()||busy||!!drag||document.hidden||inDialog()||$("sGame").hidden||!!T.waitingDevice(s),
 audio:{
  active:()=>sound&&volume>0&&!document.hidden,volume:()=>volume,mix,
  restore:restoreVolume,show:showVolume,click:()=>blip(700,345,.042,.06,"triangle")
 }
});
function pauseScene(){
 if(!$("blackout").open)events.stop();
 stopAlert();clearSceneSound();
 clearInterval(beatTimer);
 $("flash").classList.remove("go");
 document.body.classList.remove("shake");
}
function resumeScene(){
 if(document.hidden||inDialog())return;
 mix(volume);syncAlert();
 if(!s||$("sGame").hidden)return;
 ambience();
 events.stop();
 events.schedule(s,T.view(s));
}
document.addEventListener("visibilitychange",()=>{
 if(document.hidden){pauseScene();mix(0);cancelTest();}
 else{mix(volume);resumeScene();}
});
window.addEventListener("pagehide",pauseScene);
window.addEventListener("pageshow",resumeScene);

function incoming(v,device){
 const info=devices[device],phoneChoice=v.id==="n1_8",note=v.id==="n1_celular"&&device==="celular";
 $("text").textContent=phoneChoice?v.text+" Toca el auricular para atender.":note?"Tu celular vibra sobre el registro. Toca la pantalla para escuchar la nota de mamá.":info.prompt;
 $("deviceImage").src="assets/"+info.file;
 const target=$("deviceTarget"),[x,y,w,h]=info.area;
 target.dataset.device=device;
 Object.assign(target.style,{left:x+"%",top:y+"%",width:w+"%",height:h+"%"});
 target.setAttribute("aria-label",phoneChoice?v.R.l:note?"Reproducir la nota de mamá":"Tocar "+info.name);
 target.querySelector(".phoneScreen").hidden=!note;
 target.querySelector(".lamp").hidden=note;
 $("phoneTime").textContent=T.clock(s);
 $("ignoreCall").hidden=!phoneChoice;$("ignoreCall").textContent=v.L.l;
 target.onclick=()=>{
  if(busy||!T.waitingDevice(s))return;
  stopAlert();
  if(sound)Interfono.play(device==="telefono"?"descolgar":device==="radio"?"squelch":"whoosh",.65,device==="telefono"?.3:-.3);
  s=T.touchDevice(s);
  if(phoneChoice)s=T.choose(s,"R");
  const finish=()=>{
   busy=false;
   render();
   if(!phoneChoice)card.focus({preventScroll:true});
  };
  if(note&&enabled()){
   busy=true;
   store.run=s;save();
   $("volumeNotice").hidden=true;
   events.breakPhone(target,finish);
  }else finish();
 };
 $("ignoreCall").onclick=()=>{if(T.waitingDevice(s)&&s.card==="n1_8"){stopAlert();s=T.choose(s,"L");render()}};
 syncAlert();
}
// Sonidos propios de cada escena: [grabación, retraso en ms, paneo, volumen, opciones].
// Cada sonido sale de lo que pasa en la carta: el golpe de la reja suena a fierro, el del vidrio a nudillo.
const KNOCK_GATE=[0,320,640,2000];
const gate=(pan,vol=.7)=>KNOCK_GATE.map((ms,i)=>["golpe",300+ms,pan,i<3?vol:vol+.12,{dur:i<3?.35:.9,rate:i<3?1:.88}]);
const SCENE_SFX={
 relevo:[["squelch",0,-.3,.6],["estatica",120,-.3,.22,{dur:2.4}]],
 n1_0:[["squelch",0,-.3,.6],["estatica",120,-.3,.22,{dur:3}]],
 n1_patrol:[["estatica",0,-.2,.28,{dur:1.2}],["fluorescente",400,.3,.12,{dur:4}]],
 n1_gato:[["exterior",0,0,.3,{dur:5}],["maullido",900,.45,.7]],
 n1_clip:[["reja",0,.55,.55,{dur:3.2}],["golpe",1500,.55,.28,{dur:.3,rate:1.1}]],
 n1_4:[["exterior",0,.4,.3,{dur:6}],...gate(.55)],
 n1_reja:[["exterior",0,0,.55,{dur:8}],["pasos",0,0,.45,{dur:3}],["reja",1700,.25,.4,{dur:2}]],
 n1_desague:[["exterior",0,.2,.4,{dur:7}],["desague",250,.3,.75]],
 n1_zapato:[["goteo",0,.1,.6,{dur:5}]],
 n1_wait:[["pagina",300,0,.5],["papel",1300,0,.4,{dur:1.5}]],
 n1_celular:[["golpe",380,-.25,.38,{dur:.18,rate:1.4}],["golpe",700,-.1,.38,{dur:.18,rate:1.4}],["golpe",1020,.15,.38,{dur:.18,rate:1.4}],["golpe",1830,.25,.47,{dur:.65,rate:.8}]],
 // Inés se oye bajito por el auricular, con agua corriendo detrás.
 n1_ines:[["cinta",200,.1,.15,{dur:7}],["goteo",300,.1,.18,{dur:6}],["ines",1100,.15,.35,{wet:false}]],
 n1_quiet:[["goteo",0,.35,.22,{dur:5}]],
 n1_registro:[["pagina",0,0,.6],["escribir",1100,0,.8]],
 n1_11:[["exterior",0,0,.3,{dur:6}]],
 n2_0:[["squelch",0,-.3,.6],["estatica",120,-.3,.22,{dur:3}]],
 n2_4:[["fluorescente",0,0,.22,{dur:7}],["pasos",200,-.2,.32,{dur:3,rate:.9}]],
 n2_sabana:[["goteo",0,.2,.4,{dur:5}]],
 n2_11:[["escribir",500,.2,.35]],
 n2_cama:[["ruedas",0,-.7,.45],["ruedas",1900,-.1,.75]],
 n2_tubos:[["fluorescente",0,0,.5,{dur:5}],["chispas",2600,.2,.25,{dur:.6}]],
 n2_vera:[["cajon",0,.3,.5,{rate:1.15}],["papel",700,0,.5,{dur:1.5}]],
 n2_gotera:[["goteo",0,0,.55,{dur:6}]],
 n2_carrito:[["ruedas",0,.45,.45,{rate:1.1}]],
 n2_relevo_monja:[["papel",0,0,.45,{dur:1.5}]],
 n4_relevos:[["portazo",0,.3,.25,{rate:1.3}],["papel",900,0,.3,{dur:1}]],
 g_cafe:[["cafetera",0,.4,.7]],
 g_camara:[["estatica",0,0,.25,{dur:1}]],
 g_ronda:[["fluorescente",0,.2,.45,{dur:5}],["pasos",400,-.2,.4,{dur:4}]],
 g_portazos:[["portazo",0,-.7,.45],["portazo",900,-.35,.6],["portazo",1700,0,.8]],
 g_silla:[["arrastre",0,.3,.8]],
 g_ascensor:[["ascensor",0,.2,.6]],
 g_farola:[["chispas",0,-.4,.5,{dur:1.5}],["exterior",300,-.3,.3,{dur:6}]],
 g_cuadro:[["fluorescente",0,.2,.5,{dur:3}],["chispas",600,.2,.45,{dur:1.6}]],
 g_gato_bufa:[["bufido",0,.2,.85]],
 g_gato_monitor:[["estatica",0,0,.2,{dur:.8}],["ronroneo",300,0,.5,{dur:7}]],
 g_espejo:[["goteo",0,0,.5,{dur:4}]],
 g_voz:[["respiracion",0,-.6,.45,{dur:3}]],
 g_canica:[["golpe",0,-.3,.35,{rate:1.8,dur:.2}],["golpe",380,-.1,.3,{rate:1.9,dur:.2}],["golpe",700,.1,.25,{rate:2,dur:.2}]],
 g_sueno:[["respiracion",0,0,.3,{dur:4,rate:.85}]],
 g_fichar:[["golpe",300,.3,.4,{dur:.15,rate:2.2}]],
 g_walkie:[["squelch",0,.2,.5],["estatica",100,.2,.25,{dur:3}]],
 g_nada:[["fluorescente",0,.2,.12,{dur:5}]],
 n3_rata:[["arrastre",0,.4,.5,{rate:1.4}]],
 n4_organo:[["organo",0,0,.5,{dur:8}]]
};
// Sonido del resultado de cada decisión (carta.lado). Lista vacía: solo queda la lluvia de fondo.
const OUTCOME_SFX={
 "n1_0.L":[["squelch",0,-.3,.5]],
 "n1_patrol.L":[["estatica",0,-.2,.15,{dur:.6}]],"n1_patrol.R":[["exterior",0,0,.3,{dur:4}]],
 "n1_gato.L":[["maullido",300,.4,.45,{rate:1.08}]],"n1_gato.R":[["ronroneo",0,.3,.5,{dur:5}]],
 "n1_clip.L":[["reja",0,.5,.4,{dur:2}]],"n1_clip.R":[["estatica",0,-.3,.26,{dur:2.5}]],
 "n1_4.R":[["exterior",0,0,.35,{dur:4}],["papel",500,.5,.3,{dur:1}]],
 "n1_reja.L":[["exterior",0,0,.45,{dur:6}],["papel",400,0,.5,{dur:2}]],
 "n1_reja.R":[["exterior",0,0,.45,{dur:3}],["reja",0,.2,.5,{dur:1.5}],["portazo",1900,0,.3,{rate:1.2}]],
 "n1_desague.L":[["exterior",0,.2,.35,{dur:6}],["desague",0,.2,.85]],"n1_desague.R":[["exterior",0,.2,.35,{dur:6}],["desague",0,.2,.85]],
 "n1_zapato.L":[["cajon",0,.1,.9]],
 "n1_zapato.R":[["portazo",300,0,.2],["goteo",900,.2,.3,{dur:4}]],
 "n1_wait.L":[["pagina",0,0,.5],["squelch",1100,-.5,.35]],"n1_wait.R":[["papel",0,0,.5,{dur:1.5}]],
 "n1_celular.L":[["goteo",0,.15,.42,{dur:1.2}],["golpe",910,-.68,.6]],
 "n1_celular.R":[["vibrar",500,0,.5,{dur:.18,wet:false}],["vibrar",800,0,.5,{dur:.18,wet:false}],["vibrar",1100,0,.5,{dur:.18,wet:false}],["vibrar",1700,0,.55,{dur:.75,wet:false}]],
 "n1_8.L":[],
 "n1_ines.L":[["cinta",0,0,.15,{dur:5}],["ines2",250,.15,.3,{wet:false}]],"n1_ines.R":[["colgar",0,.3,.8]],
 "n1_quiet.L":[],"n1_quiet.R":[["pasos",0,0,.35,{dur:2.5}]],
 "n1_registro.L":[["escribir",0,0,.8]],"n1_registro.R":[["escribir",0,0,.8]],
 "n1_11.L":[["exterior",0,0,.45,{dur:6}]],"n1_11.R":[["escribir",0,0,.8]],
 "n2_0.L":[["squelch",0,-.3,.5]],"n2_0.R":[["squelch",0,-.3,.5]],
 "n2_4.R":[["escribir",0,0,.7]],
 "n2_sabana.L":[["goteo",0,.1,.35,{dur:3}]],"n2_sabana.R":[["pasos",900,.5,.22,{dur:2,rate:1.25}]],
 "n2_11.L":[["papel",0,0,.3,{dur:1}],["golpe",500,-.2,.15,{dur:.1,rate:2.3}],["golpe",800,-.45,.12,{dur:.1,rate:2.3}],["golpe",1050,-.7,.1,{dur:.1,rate:2.3}]],
 "n2_11.R":[["escribir",0,0,.7]],
 "n2_cama.L":[["ruedas",0,0,.4,{dur:.8}]],"n2_cama.R":[["ruedas",0,.5,.6],["ascensor",1600,.6,.5]],
 "n2_tubos.L":[["fluorescente",0,0,.3,{dur:3}],["respiracion",1800,0,.35,{dur:2.5}]],"n2_tubos.R":[["fluorescente",0,0,.5,{dur:4}]],
 "n2_vera.L":[["papel",0,0,.5]],"n2_vera.R":[["squelch",0,-.3,.5],["estatica",200,-.3,.25,{dur:2}]],
 "n2_radio.L":[["squelch",0,-.3,.4]],"n2_radio.R":[],
 "n2_gotera.L":[["goteo",0,.3,.4,{dur:3}]],"n2_gotera.R":[["pasos",0,0,.35,{dur:2}]],
 "n2_carrito.L":[],"n2_carrito.R":[["ruedas",900,-.6,.45]],
 "n2_relevo_monja.L":[["papel",0,0,.4,{dur:1}]],"n2_relevo_monja.R":[["papel",0,0,.4,{dur:1}]]
};
// El segundo golpe de un resultado: llega cuando la escena ya parecía cerrada.
// strong: además del sonido, la imagen da un sacudón.
const LATE_SFX={
 vidrio:{strong:true,list:[0,230,460].map(ms=>["golpe",ms,0,.75,{dur:.12,rate:1.8,wet:false}])},
 timbre:{list:[["telefono",0,.35,.8,{dur:.35}]]},
 hebilla:{list:[["golpe",0,.15,.45,{dur:.15,rate:2.1,wet:false}]]},
 reja:{strong:true,list:[["golpe",0,0,.95,{dur:1,rate:.85}]]},
 colchon:{strong:true,list:[["arrastre",0,-.45,.65,{dur:.9,rate:.7}]]},
 paso:{strong:true,list:[["pasos",0,0,.75,{dur:.45,rate:.95,wet:false}]]},
 susurro:{strong:true,list:[["respiracion",0,-.95,.9,{dur:1.6,rate:1.15,wet:false}]]},
 radio:{strong:true,list:[["squelch",0,-.6,.7],["estatica",120,-.6,.3,{dur:1.5}]]},
 gota:{strong:true,list:[["goteo",0,0,.9,{dur:.6,wet:false}]]},
 pagina:{list:[["pagina",0,0,.7]]},
 tiza:{list:[["escribir",0,.1,.6]]},
 manija:{strong:true,list:[["reja",0,.5,.45,{dur:.7,rate:1.4}]]},
 aliento:{strong:true,list:[["respiracion",0,.2,.7,{dur:2,wet:false}]]},
 goteo:{strong:true,list:[["goteo",0,0,.7,{dur:3}]]},
 estatica:{strong:true,list:[["estatica",0,0,.45,{dur:.8}]]}
};
// Una canción de cuna de caja de música, como si saliera de la radio.
function lullaby(vol=.05,pan=0){
 if(!sound)return;
 const E=330,G=392,C=523,B=494,A=440;
 const notes=[[E,1],[E,1],[G,3],[E,1],[E,1],[G,3],[E,1],[G,1],[C,2],[B,2],[A,2],[A,2],[G,3]];
 let t=.15;
 for(const [hz,len] of notes){blip(hz,hz*.998,vol,len*.32+.3,"sine",t,pan);blip(hz*2,hz*1.996,vol*.25,len*.2+.2,"triangle",t,pan);t+=len*.3;}
}
function outcomeSound(o){
 if(o.key.startsWith("n2_8.")){
  if(o.art.endsWith("-ok"))playList([["goteo",0,.2,.3,{dur:3}]]);
  return;
 }
 if(o.key==="n2_radio.L"){playList(OUTCOME_SFX[o.key]);sceneTimers.push(setTimeout(()=>lullaby(.018,.7),900));return;}
 if(o.key==="n2_radio.R"){lullaby(.05,-.2);return;}
 if(o.key==="n1_quiet.L"&&s.flags.espera){
  playList([["golpe",60,0,.51,{dur:.7,rate:.78}],["goteo",1200,.32,.38,{dur:2}]]);
  return;
 }
 const list=OUTCOME_SFX[o.key];
 if(!list||(list.length&&!Interfono.has(list[0][0]))){Interfono.foley(o.sound);return;}
 playList(list);
}
function soundScene(v){
 clearSceneSound();
 if(!sound)return;
 const list=SCENE_SFX[v.id];
 if(v.id==="n1_celular"&&!enabled()){
  playList([["nota",0,0,.82,{wet:false}]]);
  return;
 }
 if(v.id==="n1_quiet"){
  // La lluvia afloja de verdad: el silencio prepara el susto.
  Interfono.hush(true,2.5);
  if(s.flags.clave){playList(SCENE_SFX.n1_celular.slice(0,3));return;}
 }
 if(v.id==="n2_8"){
  // Escucha: los pasos salen solo de un lado.
  Interfono.hush(true,1.2);
  const pan=v.lado==="R"?.92:-.92;
  playList([["pasos",700,pan,.55,{dur:2.2,rate:.92}],["goteo",3200,pan,.22,{dur:1}],["pasos",4300,pan,.45,{dur:2.4,rate:.9}]]);
  return;
 }
 if(v.id==="n2_radio"){playList([["estatica",0,-.3,.2,{dur:1.6}]]);sceneTimers.push(setTimeout(()=>lullaby(.04,-.3),1400));return;}
 if(list&&Interfono.has(list[0][0])){
  playList(list);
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
 if(!enabled()||!s||s.night===1||s.m.nervios<78||Math.random()<.35){el.textContent=text;return;}
 const words=text.split(" "),pick=words.findIndex((w,i)=>i>2&&w.length>4&&Math.random()<.25);
 if(pick<0){el.textContent=text;return;}
 const em=document.createElement("em");em.className="whisper";em.textContent=WHISPERS[Math.floor(Math.random()*WHISPERS.length)];
 el.append(words.slice(0,pick).join(" ")+" ",em," "+words.slice(pick+1).join(" "));
}

// ── Pantallas ───────────────────────────────────────────
function show(id){
 document.body.dataset.screen=id;
 for(const x of ["sTitle","sGame","sPanel"])$(x).hidden=x!==id;
 if(id!=="sGame")document.body.classList.remove("panic","dark","numb");
 window.scrollTo(0,0);
}
const card=$("card");
let busy=false;

function imageUrl(id){return new URL("assets/"+Cartas.artFile(id),document.baseURI).href;}
const artUrl=id=>'url("'+imageUrl(id)+'")';

function render(prev){
 pauseScene();
 Interfono.hush(false);
 if(!s){titleScreen();return;}
 s.incidents??=Incidentes.plan(s.night,s.phoneSlot);
 store.run=s;save();
 if(s.outcome){
  const o=s.outcome;
  panel({art:o.art,kicker:"Noche "+s.night,title:o.title,text:s.last,buttons:[["Continuar",()=>{
   s.outcome=null;s.last=null;s.lastScare=false;render(prev);
  }]]});
  if(sound)outcomeSound(o);
  if(o.scare)scare(o.art,o.sound);
  if(o.late)lateBeat(o);
  return;
 }
 // Solo están abiertas las noches hasta ULTIMA_NOCHE: lo demás queda en «Continuará».
 if(s.night>ULTIMA_NOCHE&&s.phase!=="end")return panelContinuara();
 if(s.phase==="intro")return panelIntro();
 if(s.phase==="dawn")return panelDawn();
 if(s.phase==="end")return panelEnd();
 show("sGame");
 const v=T.view(s),n=T.night(s);
 $("hudNight").textContent="Noche "+s.night+" · "+n.place;
 $("hudTime").textContent=T.clock(s);
 $("hudGuard").textContent="Celador nº "+s.guard.n;
 $("result").textContent=s.last||"";$("result").hidden=!s.last;
 const device=T.waitingDevice(s);
 $("pressScene").hidden=true;
 if($("pressScene").hidden)$("pressScene").querySelector("details").open=false;
 $("incoming").hidden=!device;$("decisionTable").hidden=!!device;$("decisionActions").hidden=!!device;
 if(device){
  clearSceneSound();held=null;drag=null;
  drawMeters(prev);preview(null);ambience();
  $("items").replaceChildren(...s.items.map(id=>{const li=document.createElement("li");li.textContent=T.items[id].name;return li;}));
  incoming(v,device);return;
 }
 stopAlert();
 setText($("text"),v.text);
 if(v.id==="n2_8"&&(!sound||volume===0))$("text").append(" Sin sonido te guías por la linterna: la baldosa brilla mojada a la "+(v.lado==="R"?"derecha":"izquierda")+".");
 $("who").textContent=v.who;
 const inscriptions={
  n2_sabana:"INÉS RUIZ · SECTOR B · CAMA 04",
  n2_11:"CELADOR DE NOCHE: "+s.guard.name+" · ALTA: NUNCA",
  n3_4:s.guard.name,
  n4_4:"TRASLADOS · 14-XI-1986",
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
 events.schedule(s,v);

}

// ── Susto diferido ──────────────────────────────────────
// El resultado se lee tranquilo, la lluvia baja y el botón tarda. Cuando ya parece que no pasa
// nada, llega la última línea con su sonido. Si el jugador apagó los sustos, la línea sale sin espera.
function lateBeat(o){
 const late=o.late;
 if(late.p&&o.lateRoll===undefined){o.lateRoll=Math.random()<late.p;save();}
 if(late.p&&!o.lateRoll)return;
 const text=$("pText"),btns=$("pBtns");
 const reveal=jolt=>{
  if($("sPanel").hidden||s?.outcome!==o)return;
  const line=document.createElement("span");line.className="late"+(jolt?" jolt":"");line.textContent=late.text;
  text.append(" ",line);
  o.lateShown=true;save();
  btns.classList.remove("waiting");
  Interfono.hush(false);
  if(!jolt)return;
  const fx=LATE_SFX[late.cue]||{list:[]};
  if(sound){
   const pan=late.cue==="paso"?(s.lado==="R"?.92:-.92):null;
   playList(fx.list.map(([name,ms,p,...rest])=>[name,ms,pan??p,...rest]));
  }
  if(fx.strong&&!reduced){
   document.body.classList.remove("shake");void document.body.offsetWidth;document.body.classList.add("shake");
   $("pArt").classList.remove("jolt");void $("pArt").offsetWidth;$("pArt").classList.add("jolt");
  }
 };
 if(o.lateShown||!enabled()){reveal(!o.lateShown);return;}
 btns.classList.add("waiting");
 Interfono.hush(true,1.4);
 sceneTimers.push(setTimeout(()=>reveal(!document.hidden),late.at||3400+Math.random()*1400));
}
function panel({art,kicker,title,text,note="",buttons,press=false}){
 stopAlert();clearSceneSound();
 show("sPanel");
 $("pressPanel").hidden=!press;
 $("pressPanel").querySelector("details").open=false;
 $("pArt").style.backgroundImage=artUrl(art);
 $("glassWriting").hidden=!(s.outcome?.key==="n1_quiet.L"&&s.flags.espera);
 $("pKicker").textContent=kicker;$("pTitle").textContent=title;$("pText").textContent=text;
 $("pNote").textContent=note;$("pNote").hidden=!note;
 $("pBtns").classList.remove("waiting");$("pArt").classList.remove("jolt");
 $("pBtns").replaceChildren(...buttons.map(([label,fn,cls])=>{const b=document.createElement("button");b.type="button";b.className="big "+(cls||"");b.textContent=label;b.onclick=fn;return b;}));
 $("sPanel").classList.remove("enter");void $("sPanel").offsetWidth;$("sPanel").classList.add("enter");
 $("pBtns").querySelector("button")?.focus({preventScroll:true});
 ambience();
 clearInterval(beatTimer);
}
function panelIntro(){
 const n=T.night(s),relevo=s.queue[0]==="relevo";
 panel({art:n.art,kicker:"Noche "+s.night+" de "+T.nights.length+" · "+n.place,title:n.name,
  text:n.intro,note:"Celador nº "+s.guard.n+" · "+s.guard.name+(relevo?" · sustituye a "+s.prev:""),
  buttons:[["Empezar a las 23:00",()=>{s=T.begin(s);render();}]]});
}
function panelDawn(){
 const n=T.night(s);
 panel({art:"dawn-"+s.night,kicker:"06:00 · Fin de la noche "+s.night,title:"Sigues aquí",text:n.dawn,
  note:"Al descansar recuperas el equilibrio de los indicadores.",
  buttons:[s.night>=ULTIMA_NOCHE?["Continuar",panelContinuara]:["Noche "+(s.night+1)+" · "+T.nights[s.night].name,()=>{const p={...s.m};s=T.nextNight(s);render(p);}]]});
}
// ── Continuará ──────────────────────────────────────────
// Las noches 3 a 5 esperan su reescritura (ver arte/pautas-noches-3-a-5.md).
const ULTIMA_NOCHE=2;
function panelContinuara(){
 const n=T.nights[ULTIMA_NOCHE];
 panel({art:n.art,kicker:"Fin de la noche "+ULTIMA_NOCHE+" · "+s.guard.name+", celador nº "+s.guard.n,title:"Continuará…",
  text:"El dibujo del boleto tenía una escalera que baja al agua. Mañana te toca la "+n.place.toLowerCase()+". Al pie de esa escalera hay una puerta con un letrero torcido: «Sector B».",
  note:"La noche "+n.n+" todavía no está abierta. Puedes empezar otra vez y probar otras decisiones.",
  buttons:[["Empezar otra vez",()=>{s=T.newRun();render();}],["Ver expediente",openFile,"ghost"]]});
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
  panel({art:e.art,kicker:"Final · "+s.guard.name+", celador nº "+s.guard.n,title:e.title,text:e.text,note:count+". "+hint,press:true,
   buttons:[["Nueva campaña",()=>openGuide("new")],["Ver expediente",openFile,"ghost"]]});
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
 if(r)$("continue").textContent="Continuar · Noche "+r.night+" · Celador nº "+r.guard.n;
 $("play").textContent=r?"Empezar de cero":"Nueva campaña";
 $("play").classList.toggle("ghost",!!r);
}
function enterRun(run){
 s=run;
 const starting=setSound(store.sound!==false);
 const waitingForAudio=!sound;
 render();
 // En una pestaña nueva el navegador puede tardar en iniciar el contexto de audio.
 if(waitingForAudio)starting.then(()=>{
  if(!sound||s!==run||busy||inDialog()||document.hidden)return;
  if(s.outcome)outcomeSound(s.outcome);
  else if(s.phase==="card"&&!T.waitingDevice(s))soundScene(T.view(s));
 });
}
$("play").onclick=()=>openGuide("new");
$("continue").onclick=()=>{
 if(store.guideVersion!==2)return openGuide("resume");
 enterRun(store.run);
};

// La clave se reconoce por el orden de los golpes, sin exigir precisión motriz.
const knock=$("knock");
let taps=[],knockTimer=0;
function clearTaps(){
 taps=[];
 for(const dot of $("knockPattern").children)dot.className="";
}
function openKnock(){
 pauseScene();resetChoice();clearTaps();
 $("knockStatus").textContent="Tres golpes cortos y uno largo.";
 knock.showModal();
}
function tap(long){
 if(!knock.open||taps.length>=4)return;
 $("knockPattern").children[taps.length].className=long?"long":"short";
 taps.push(long);
 if(sound&&!Interfono.play("golpe",.46,0,{dur:long?.65:.18,rate:long?.8:1.4,wet:false}))
  blip(460,145,.12,long?.45:.13);
 $("knockStatus").textContent=taps.map(x=>x?"largo":"corto").join(" · ");
 if(taps.length!==4)return;
 const correct=taps.every((long,i)=>long===(i===3));
 $("knockStatus").textContent=correct?"Alguien responde desde abajo.":"Prueba otra vez. Tres cortos y uno largo.";
 knockTimer=setTimeout(()=>{
  if(!knock.open)return;
  if(correct){knock.close();decide("L",true);}
  else clearTaps();
 },correct?590:950);
}
$("tapShort").onclick=()=>tap(false);
$("tapLong").onclick=()=>tap(true);
$("knockClose").onclick=()=>knock.close();
knock.addEventListener("close",()=>{clearTimeout(knockTimer);resumeScene();});

// ── Acertijos ───────────────────────────────────────────
// Se resuelven con lo que el jugador ya vio: el papel de la reja y el zapato dicen «04».
// Si acierta, la carta sigue por la izquierda. Si agota los intentos, sale por la derecha.
const PUZZLES={
 cama:{title:"Teléfono rojo",tone:true,max:2,answers:["4","04"],
  prompt:"«Márqueme mi cama, para saber que es usted». Marca el número en el teclado del teléfono.",
  ok:"Del otro lado, la niña suelta el aire.",
  wrong:"«Esa no es». Solo se oye agua. «Le doy otra».",
  fail:"«Usted no es de aquí». Cuelga."},
 plano:{title:"Plano del pabellón",sheet:true,max:3,answers:["4","04"],
  prompt:"El plano tiene treinta camas. En el pabellón hay treinta y una. ¿Qué número no aparece en el plano?",
  ok:"La 04. Al fondo, contra la pared.",
  wrong:"Ese número sí está. Empiezas a contar otra vez. Al fondo, una cama cruje.",
  fail:"Pierdes la cuenta. Te rindes y anotas treinta."}
};
const puzzle=$("puzzle");
let puzzleState=null,puzzleTimers=[];
const DTMF={1:[697,1209],2:[697,1336],3:[697,1477],4:[770,1209],5:[770,1336],6:[770,1477],7:[852,1209],8:[852,1336],9:[852,1477],0:[941,1336]};
function puzzleSheet(){
 // Treinta números sin la 04, en el orden desordenado en que alguien los fue anotando.
 const nums=Array.from({length:31},(_,i)=>i+1).filter(n=>n!==4);
 for(let i=nums.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[nums[i],nums[j]]=[nums[j],nums[i]];}
 $("puzzleSheet").replaceChildren(...nums.map(n=>{const li=document.createElement("li");li.textContent=String(n).padStart(2,"0");return li;}));
}
function openPuzzle(id){
 const p=PUZZLES[id];if(!p)return;
 pauseScene();resetChoice();
 puzzleState={id,p,typed:"",tries:0,locked:false};
 $("puzzleTitle").textContent=p.title;
 $("puzzlePrompt").textContent=p.prompt;
 $("puzzleSheet").hidden=!p.sheet;
 if(p.sheet)puzzleSheet();
 $("puzzleDisplay").textContent="—";
 $("puzzleStatus").textContent=p.sheet?"Toca los números o escríbelos.":"La línea sigue abierta.";
 puzzle.classList.remove("flicker");
 puzzle.showModal();
 if(sound)Interfono.hush(true,1);
 // El pabellón no espera: parpadean los tubos y algo rueda lejos mientras cuentas.
 if(p.sheet&&enabled()){
  const flicker=()=>{
   puzzle.classList.remove("flicker");void puzzle.offsetWidth;puzzle.classList.add("flicker");
   if(sound)Interfono.play("fluorescente",.28,0,{dur:.9});
  };
  puzzleTimers.push(setInterval(flicker,4600));
  puzzleTimers.push(setTimeout(()=>{if(sound)Interfono.play("ruedas",.35,-.8,{dur:2.5,rate:.9});},9000));
 }
 if(!p.sheet&&sound)puzzleTimers.push(setInterval(()=>Interfono.play("goteo",.15,.2,{dur:1.5}),3800));
}
function closePuzzle(){
 for(const t of puzzleTimers){clearInterval(t);clearTimeout(t);}
 puzzleTimers=[];
 if(puzzle.open)puzzle.close();
}
function pressKey(key){
 const st=puzzleState;if(!st||st.locked||!puzzle.open)return;
 if(key==="borrar"){st.typed=st.typed.slice(0,-1);}
 else if(key==="ok"){return checkPuzzle();}
 else if(/^\d$/.test(key)&&st.typed.length<2){
  st.typed+=key;
  if(sound){
   if(st.p.tone)for(const hz of DTMF[key])blip(hz,hz,.05,.16,"sine");
   else Interfono.play("escribir",.35,0,{dur:.25});
  }
 }
 $("puzzleDisplay").textContent=st.typed||"—";
}
function checkPuzzle(){
 const st=puzzleState;if(!st.typed)return;
 const right=st.p.answers.includes(st.typed);
 st.tries++;
 if(right){
  st.locked=true;
  $("puzzleStatus").textContent=st.p.ok;
  if(sound)Interfono.play("goteo",.3,.1,{dur:1.2});
  puzzleTimers.push(setTimeout(()=>{closePuzzle();decide("L",true);},1100));
  return;
 }
 if(st.tries>=st.p.max){
  st.locked=true;
  $("puzzleStatus").textContent=st.p.fail;
  if(sound)Interfono.play(st.p.tone?"colgar":"arrastre",.6,0,st.p.tone?{}:{dur:.9,rate:.7});
  puzzleTimers.push(setTimeout(()=>{closePuzzle();decide("R",true);},1500));
  return;
 }
 $("puzzleStatus").textContent=st.p.wrong;
 st.typed="";$("puzzleDisplay").textContent="—";
 if(sound)Interfono.play(st.p.tone?"respiracion":"arrastre",.45,st.p.tone?.3:-.6,{dur:1.2,rate:st.p.tone?1:.7});
 if(!reduced&&enabled()){document.body.classList.remove("shake");void document.body.offsetWidth;document.body.classList.add("shake");}
}
for(const b of $("keypad").querySelectorAll("button"))b.onclick=()=>pressKey(b.dataset.key);
puzzle.addEventListener("keydown",e=>{
 if(/^\d$/.test(e.key)){e.preventDefault();pressKey(e.key);}
 else if(e.key==="Backspace"){e.preventDefault();pressKey("borrar");}
 else if(e.key==="Enter"){e.preventDefault();pressKey("ok");}
});
$("puzzleClose").onclick=()=>closePuzzle();
puzzle.addEventListener("close",()=>{
 for(const t of puzzleTimers){clearInterval(t);clearTimeout(t);}
 puzzleTimers=[];
 const finished=puzzleState?.locked;puzzleState=null;
 Interfono.hush(false);
 if(!finished)resumeScene();
});

// ── Decidir ─────────────────────────────────────────────
function decide(side,matched=false){
 if(busy||drag||inDialog()||s?.phase!=="card"||T.waitingDevice(s))return;
 if(s.card==="n1_celular"&&side==="L"&&!matched)return openKnock();
 const pz=T.view(s).puzzle;
 if(pz&&side==="L"&&!matched)return openPuzzle(pz);
 events.stop();clearSceneSound();held=null;
 busy=true;preview(null);
 const prev={...s.m},dir=side==="L"?-1:1;
 if(sound)Interfono.choice(side==="L"?0:2);
 whoosh();
 card.style.transition="transform .32s ease-in, opacity .32s ease-in";
 card.style.transform=`translateX(${dir*130}%) rotate(${dir*24}deg)`;card.style.opacity="0";
 setTimeout(()=>{
  const radio=s.card==="n1_clip"&&side==="R"&&!s.incidents[s.slot]?.done;
  s=T.choose(s,side);
  card.style.transition="none";card.style.transform="";card.style.opacity="";
  busy=false;held=null;render(prev);
  if(radio&&s.outcome&&enabled())events.answerRadio();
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
function resetChoice(){held=null;preview(null);tilt(0);}
card.onpointerdown=e=>{
 if(busy||drag||s?.phase!=="card"||!e.isPrimary)return;
 if(T.waitingDevice(s))return;
 held=null;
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
 if(inDialog()||busy||drag||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 if(s?.phase!=="card"||$("sGame").hidden||T.waitingDevice(s))return;
 const side={ArrowLeft:"L",ArrowRight:"R"}[e.key];
 if(side){e.preventDefault();if(held===side)return decide(side);card.focus({preventScroll:true});held=side;preview(side);tilt(side==="L"?-1:1,true);}
 else if(e.key==="Enter"&&held&&document.activeElement===card){e.preventDefault();decide(held);}
 else if(e.key==="Escape")resetChoice();
});

// ── Sustos ──────────────────────────────────────────────
function scare(art,cue){
 if(!enabled())return;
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
 if(busy||drag)return;
 const total=Object.entries(T.endings);
 const h=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;};
 pauseScene();
 resetChoice();
 const body=[],run=s||store.run;
 if(run){
  body.push(h("h3",null,"Campaña · Noche "+run.night+" de "+T.nights.length));
  const nights=h("ol","chapters");
  for(const n of T.nights){
   const li=h("li",n.n<run.night?"past":n.n===run.night?"current":"",n.n+" · "+n.name);
   if(n.n===run.night)li.setAttribute("aria-current","step");
   nights.append(li);
  }
  body.push(nights);
  const clues=h("ul","evidence");
  const add=text=>clues.append(h("li",null,text));
  if(run.flags.celular_apagado)add("La señal de la niña en la buseta: tres golpes cortos y uno largo.");
  if(run.flags.clave)add("Alguien respondió desde el escritorio con el número 04.");
  if(run.flags.espera)add("Después del último golpe apareció «ESPERE» en el lado de adentro de la ventana.");
  if(run.flags.etiqueta_reja)add("El papel de la reja dice «CAMA 04». Por detrás: 14-XI · TRASLADO.");
  if(run.flags.ines_hablo)add("Inés solo habló cuando marcaste su cama.");
  if(run.flags.cotejo)add("Vera dejó una nota: bajo el papel carbón de la última hoja hay una copia.");
  for(const id of run.items)add(T.items[id].name+" · "+T.items[id].hint);
  if(clues.childElementCount)body.push(h("h3",null,"Pistas del turno"),clues);
  if(run.items.includes("copia")){
   const proof=h("details","proof"),img=h("img");
   img.src="assets/"+Cartas.artFile("n1_copia");
   img.alt="Traslado 31. Inés Ruiz, cama 04. 14 de noviembre. Recibido sin firma.";
   proof.append(h("summary",null,"Examinar la copia al carbón"),img);
   body.push(proof);
  }
 }
 body.push(h("h3",null,`Finales · ${store.endings.length}/${total.length}`));
 const grid=h("ul","endings");
 for(const [id,e] of total){
  const got=store.endings.includes(id),li=h("li",got?"got":"locked");
  li.append(h("b",null,got?e.title:"???"),h("span",null,got?e.text:lockedHint(id,e)));
  if(got)li.style.setProperty("--art",artUrl(e.art));
  grid.append(li);
 }
 body.push(grid);
 if(run?.fallen?.length){
  body.push(h("h3",null,"Celadores que no terminaron el turno"));
  const ol=h("ol","fallen");
  for(const f of run.fallen)ol.append(h("li",null,`Nº ${f.n} · ${f.name} — ${T.endings[f.ending].title} (noche ${f.night}, ${f.time})`));
  body.push(ol);
 }
 if(run?.log?.length){
  body.push(h("h3",null,"Registro de rondas"));
  const ol=h("ol","log");
  for(const l of run.log.slice(-16).reverse()){const li=h("li");li.append(h("time",null,`N${l.night} ${l.time}`),h("b",null,l.pick),h("span",null,l.r));ol.append(li);}
  body.push(ol);
 }
 $("pressFile").hidden=!store.endings.some(id=>T.endings[id]?.final);
 $("fileBody").replaceChildren(...body);
 $("file").showModal();$("file").scrollTop=0;
}
$("file").addEventListener("close",resumeScene);
$("fileBtn").onclick=openFile;
$("fileClose").onclick=()=>$("file").close();
$("file").addEventListener("click",e=>{if(e.target===$("file"))$("file").close();});

// Si guardaste el turno a mitad, se abre en el título con "Continuar".
setBrightness(Number.isFinite(store.brightness)?store.brightness:100);
$("guideVolume").value=volume;
$("volValue").textContent=volume+"%";
$("incidentsOn").checked=enabled();
document.body.classList.toggle("calm",!enabled());
soundLabel();syncFullscreen();
titleScreen();
// Las decisiones ya tomadas conservan su registro. Las siguientes usan la nueva edición.
let appliedVersion="";
function applyEdition(message){
 if(!message?.mapa||message.version===appliedVersion)return;
 if(busy||$("knock").open){setTimeout(()=>applyEdition(message),180);return;}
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
