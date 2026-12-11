// El Turno Nocturno · motor de cartas (sin interfaz). Funciona en el navegador y en Node.
(function (root) {
"use strict";
const C = typeof module!=="undefined" ? require("./cartas.js") : root.Cartas;

const H=typeof module!=="undefined"?require("./historia.js"):root.Historia;
let story=typeof module!=="undefined"?require("./historia-datos.js"):HistoriaDatos;
const cards=H.cards(story);
const nights=C.nights.map(n=>({...n,...story.noches[n.n]}));
const endings=Object.fromEntries(Object.entries(C.endings).map(([id,e])=>[id,{...e,...story.finales[id]}]));
const METERS=["luz","nervios","puertas","empresa"];
const SLOTS=12, START=23*60, STEP=35;
const NAMES=["Celia Duarte","Jairo Salas","Marleny Benítez","Rafael Quintero","Nohora Prieto","Tomás Aranda","Luz Dary Pons","Benito Garrido","Ana Lobo","Wilson Rey","Yolanda Mata","Fabio Cifuentes","Rocío Vela","Hernán Moll"];
const byId=Object.fromEntries(cards.map(c=>[c.id,c]));
function applyStory(updated){
 story=updated;
 cards.splice(0,cards.length,...H.cards(story));
 for(const id of Object.keys(byId))delete byId[id];
 for(const c of cards)byId[c.id]=c;
 for(const [i,n] of C.nights.entries())nights[i]={...n,...story.noches[n.n]};
 for(const [id,e] of Object.entries(C.endings))endings[id]={...e,...story.finales[id]};
}
const clone=o=>JSON.parse(JSON.stringify(o));
const pickName=(used=[])=>{const free=NAMES.filter(n=>!used.includes(n));const list=free.length?free:NAMES;return list[Math.floor(Math.random()*list.length)];};

// La nota de voz se intercala antes de una ronda. No desplaza la reja ni el teléfono rojo.
const phoneSlot=()=>[2,3,5,6][Math.floor(Math.random()*4)];
function newRun(){
 const s={v:2,night:1,slot:0,m:{luz:50,nervios:50,puertas:50,empresa:50},flags:{},items:[],seen:[],beats:[],queue:[],
  phoneSlot:phoneSlot(),card:null,phase:"intro",ending:null,last:null,lastScare:false,log:[],guard:{n:8,name:pickName()},prev:null,fallen:[]};
 snapshot(s);return s;
}
function snapshot(s){s.snap=clone({flags:s.flags,items:s.items,seen:s.seen});}

const night=s=>nights[s.night-1];
function clock(s){const t=Math.min(START+s.slot*STEP,START+7*60-1)%1440;return String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0");}
const first=n=>n.split(" ")[0];
function fill(text,s){return text.replace(/\{guardia\}/g,first(s.guard.name)).replace(/\{anterior\}/g,s.prev||"Vera").replace(/\{hora\}/g,clock(s));}

const sceneArt=H.sceneArt;

// Una carta "resuelta": textos y opciones ya evaluados para el estado actual.
function view(s,id=s.card){
 const c=byId[id];if(!c)return null;
 const content=H.resolve(c,s,story);
 const side=k=>{const o=content[k];return {...o,l:fill(o.l,s),r:o.r?fill(o.r,s):"",...(o.late?{late:{...o.late,text:fill(o.late.text,s)}}:{})};};
 let art=c.art;
 if(c.id==="n5_bajar"){
  if(s.items.includes("zapato"))art+="-zapato";
  if(s.items.includes("cuerda"))art+="-cuerda";
 }
 return {id:c.id,who:c.who,art:sceneArt(s,art),device:content.device,snd:c.snd,scare:!!c.scare,puzzle:c.puzzle||"",lado:c.lado?s.lado||"L":"",text:fill(content.text,s),L:side("L"),R:side("R")};
}

function eligible(s){
 return cards.filter(c=>H.belongs(c,s.night)&&c.beat===undefined&&!c.chain&&c.id!=="relevo"

  &&(c.repeat||!s.seen.includes(c.id))&&(!c.if||c.if(s)));
}
function pendingBeat(c,s){
 return c.n===s.night&&c.beat!==undefined&&!s.beats.includes(c.id);
}
// Las cartas de escucha sortean de qué lado suenan cada vez que salen.
function draw(s){
 pick(s);
 if(byId[s.card]?.lado)s.lado=Math.random()<.5?"L":"R";
}
function pick(s){
 if(s.queue.length){s.card=s.queue.shift();return;}
 if(s.night===1&&!s.seen.includes("n1_celular")){
  // Las partidas de la edición anterior pueden estar a mitad de la primera noche.
  s.phoneSlot??=Math.max(s.slot,phoneSlot());
  if(s.slot===s.phoneSlot&&s.slot<=7){s.card="n1_celular";return;}
 }
 // Si una partida anterior ya pasó la nueva ronda, se respeta la hora guardada.
 const beat=cards.find(c=>pendingBeat(c,s)&&(s.night===1?c.beat===s.slot:c.beat<=s.slot));
 if(beat){s.card=beat.id;return;}
 const pool=eligible(s),total=pool.reduce((a,c)=>a+(c.w??1),0);
 let r=Math.random()*total;
 s.card=(pool.find(c=>(r-=(c.w??1))<0)||byId.g_nada).id;
}

function begin(s){s=clone(s);if(s.phase!=="intro")return s;s.phase="card";s.last=null;if(!s.card)draw(s);return s;}

function waitingDevice(s){
 if(s?.phase!=="card"||s.outcome)return "";
 const device=view(s)?.device;
 return device&&s.usedDevice!==device?device:"";
}
function touchDevice(s){
 const device=waitingDevice(s);
 if(!device)return s;
 const next={...s,usedDevice:device};
 if(s.card==="n1_celular"&&device==="celular")next.flags={...s.flags,celular_apagado:true};
 return next;
}
function choose(s,side){
 if(s.phase!=="card"||!["L","R"].includes(side))return s;
 const waiting=waitingDevice(s);
 if(waiting&&!(s.card==="n1_8"&&side==="L"))return s;
 const c=byId[s.card],v=view(s),o=v[side];s=clone(s);
 delete s.usedDevice;
 if(!s.seen.includes(c.id))s.seen.push(c.id);
 if(c.beat!==undefined&&!s.beats.includes(c.id))s.beats.push(c.id);
 for(const k of METERS)if(o.fx?.[k])s.m[k]=Math.max(0,Math.min(100,s.m[k]+o.fx[k]));
 Object.assign(s.flags,o.set||{});
 for(const [k,v] of Object.entries(o.inc||{}))s.flags[k]=(s.flags[k]||0)+v;
 for(const it of o.add||[])if(!s.items.includes(it))s.items.push(it);
 s.last=o.r||null;s.lastScare=!!o.scare;
 const original=typeof c[side]==="function"?c[side](s):c[side];
 let art=original.r?c.art+"-"+side:c.art;
 if(c.id==="n5_bajar"&&side==="L"){
  if(s.items.includes("zapato"))art+="-zapato";
  if(s.items.includes("cuerda"))art+="-cuerda";
 }
 if(c.id==="n5_8"&&side==="L"&&(s.flags.confesion||s.flags.director))art+="-confesion";
 if(c.lado)art=c.art+(side===(v.lado||"L")?"-ok":"-mal");
 if(c.id==="n5_4"&&side==="L"){
  art=c.art+"-L"+(s.items.includes("llave")?"-llave":"-forzar");

 }
 s.outcome=s.last?{key:c.id+"."+side,art:sceneArt(s,art),title:o.l,sound:o.snd||(v.device?"relay":c.snd),scare:!!o.scare,late:o.late||null}:null;
 s.log.push({night:s.night,time:clock(s),who:c.who,pick:o.l,r:o.r||""});
 if(o.end)return finish(s,o.end);
 const broke=METERS.find(k=>s.m[k]<=0||s.m[k]>=100);
 if(broke)return finish(s,broke+(s.m[broke]<=0?"0":"100"));
 if(o.next)s.queue.unshift(o.next);
 if(!c.free&&o.sameRound&&byId[o.next]?.free)s.sameRound=o.next;
 else if(!c.free||s.sameRound===c.id){
  s.slot++;
  delete s.sameRound;
 }
 const remaining=s.night!==1&&cards.some(x=>pendingBeat(x,s));
 if(s.slot>=SLOTS&&!s.queue.length&&!remaining){if(s.night===nights.length)return finish(s,"amanecer");s.phase="dawn";s.card=null;return s;}
 draw(s);
 // El auricular ya está en la mano cuando Inés contesta por la misma línea.
 if(c.id==="n1_8"&&side==="R"&&s.card==="n1_ines"&&view(s).device==="telefono")s.usedDevice="telefono";
 return s;
}

function finish(s,id){
 s.phase="end";s.ending=id;s.card=null;
 if(!C.endings[id].final)s.fallen.push({name:s.guard.name,n:s.guard.n,night:s.night,time:clock(s),ending:id});
 return s;
}

// Amanece: siguiente noche. Dormir templa un poco las barras.
function nextNight(s){
 s=clone(s);if(s.phase!=="dawn")return s;
 delete s.incidents;
 for(const k of METERS)s.m[k]=Math.round(s.m[k]+(50-s.m[k])*.3);
 s.night++;s.slot=0;s.beats=[];s.queue=[];s.card=null;s.last=null;s.phase="intro";snapshot(s);return s;
}

// Llega otro celador y repite la noche desde las 23:00.
function relevo(s){
 s=clone(s);if(s.phase!=="end"||C.endings[s.ending].final)return s;
 Object.assign(s,clone(s.snap));
 delete s.sameRound;
 delete s.incidents;
 if(s.night===1)s.phoneSlot=phoneSlot();
 s.prev=s.guard.name;s.guard={n:s.guard.n+1,name:pickName(s.fallen.map(f=>f.name))};delete s.lado;
 s.m={luz:50,nervios:50,puertas:50,empresa:50};s.slot=0;s.beats=[];s.queue=["relevo"];s.card=null;s.last=null;s.ending=null;s.phase="intro";
 return s;
}

const api={METERS,SLOTS,nights,endings,items:{
  zapato:{name:"Zapato rojo",hint:"De Inés. Le falta el otro."},
  pulsera:{name:"Pulsera de ingreso",hint:"Inés Ruiz · Sector B · 04"},
  tiza:{name:"Tiza azul",hint:"Siempre mojada."},
  llave:{name:"Llave B",hint:"Abre el Sector B."},
  cuerda:{name:"Cuerda",hint:"Para bajar sin que te lleve el agua."},
  copia:{name:"Copia al carbón",hint:"El traslado 31 del Santa Lucía. Puedes reconstruir el registro aunque destruyan la lista."},
  lista:{name:"Lista alterada",hint:"Bajo el 6 del año se adivina un 5."}},
 applyStory,waitingDevice,touchDevice,newRun,begin,choose,nextNight,relevo,view,clock,night,fill,byId};
if(typeof module!=="undefined")module.exports=api;else root.Turno=api;
})(globalThis);
