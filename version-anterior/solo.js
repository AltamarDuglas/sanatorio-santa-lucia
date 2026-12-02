"use strict";
const $=id=>document.getElementById(id);
const {fresh,scene,select,outcome}=Rescate;
const still=$("still"),caseCard=$("case"),actions=$("actions"),scopeCue=$("swipecue");
let state=fresh(),audio,sound=false,muted=false,drag=null;
const adaStatus={below:"En el sótano",trapped:"Atrapada",free:"Libre, abajo",safe:"A salvo"};

async function setSound(on){
 if(on){
  try{
   audio??=new AudioContext();
   await audio.resume();
   sound=!muted;
  }catch{sound=false;}
 }else{
  sound=false;
 }
 Interfono.enable(sound,audio);
 $("sound").textContent=sound?"Sonido activo":"Activar sonido";
 $("sound").setAttribute("aria-pressed",String(sound));
}

$("sound").onclick=async()=>{
 muted=sound;
 await setSound(!muted);
 if(sound)Interfono.foley((state.ending?outcome(state):scene(state)).sound);
};

function drawLog(){
 $("journal").hidden=!state.log.length;
 $("events").replaceChildren(...state.log.map(entry=>{
  const li=document.createElement("li"),label=document.createElement("b");
  label.textContent=entry.label;
  li.append(label,". "+entry.result);
  return li;
 }));
}

function drawStatus(){
 $("step").textContent=state.ending?"Fin del rescate":"Decisión "+(state.log.length+1);
 $("clock").hidden=Boolean(state.ending);
 $("clock").classList.toggle("urgent",state.minutes<=2);
 $("minutes").textContent=state.minutes+" min";
 $("rosa").textContent=state.rosa?"A salvo":"En el sótano";
 $("ada").textContent=adaStatus[state.ada];
 $("rosa").classList.toggle("safe",state.rosa);
 $("ada").classList.toggle("safe",state.ada==="safe");
 const equipment=[state.route==="lift"?"Montacargas listo":state.route==="stairs"?"Escalera despejada":"",state.help?"Bomberos arriba":"",state.rope?"Cuerda lista":""].filter(Boolean);
 $("equipment").textContent=equipment.join(" · ");
 $("equipment").hidden=Boolean(state.ending)||!equipment.length;
}

function actionButton(pick,index){
 const blocked=pick.cost>state.minutes;
 const button=document.createElement("button");
 button.type="button";
 button.className="action";
 button.dataset.choice=index;
 const arrow=document.createElement("span");
 arrow.className="arrow";
 arrow.setAttribute("aria-hidden","true");
 arrow.textContent=index===0?"←":"→";
 const label=document.createElement("strong"),hint=document.createElement("small");
 label.textContent=pick.label;
 hint.textContent=blocked?"El agua cierra el paso antes":pick.hint;
 const time=document.createElement("span");
 time.className="cost";
 time.textContent=pick.cost===0?"Salida inmediata":pick.cost<0?"+1 min":"−"+pick.cost+" min";
 button.classList.toggle("blocked",blocked);
 button.append(arrow,label,time,hint);
 return button;
}

function render(){
 const card=state.ending?outcome(state):scene(state);
 const recap=state.log.at(-1)?.result||"";
 $("speaker").textContent=state.ending?"Sanatorio Santa Lucía":card.speaker;
 $("title").textContent=card.title;
 $("line").textContent=card.line;
 $("after").textContent=recap;
 $("after").hidden=!recap;
 still.style.setProperty("--art","url("+card.art+".webp)");
 still.dataset.noise=card.sound;
 caseCard.classList.toggle("urgent",!state.ending&&state.minutes<=2);
 caseCard.classList.toggle("rescued",state.ending==="evacuated");
 $("keys").hidden=Boolean(state.ending);
 if(state.ending){
  const restart=document.createElement("button");
  restart.type="button";
  restart.className="action restart";
  restart.textContent="Intentar otro rescate";
  actions.replaceChildren(restart);
 }else{
  actions.replaceChildren(...card.choices.map(actionButton));
 }
 drawStatus();
 drawLog();
 caseCard.classList.remove("arrive");
 requestAnimationFrame(()=>caseCard.classList.add("arrive"));
}

async function decide(index){
 const next=select(state,index);
 if(next===state)return;
 const focused=actions.contains(document.activeElement);
 state=next;
 render();
 if(focused)actions.querySelectorAll("button")[state.ending?0:index].focus();
 if(!sound&&!muted)await setSound(true);
 if(state===next&&sound)Interfono.foley((state.ending?outcome(state):scene(state)).sound);
}

actions.onclick=e=>{
 const button=e.target.closest("button");
 if(!button)return;
 if(!state.ending){decide(Number(button.dataset.choice));return;}
 const focused=document.activeElement===button;
 state=fresh();
 $("journal").open=false;
 render();
 if(focused)actions.querySelector("button").focus();
};

function resetDrag(){
 drag=null;
 scopeCue.textContent="";
 caseCard.classList.remove("dragging");
 caseCard.style.removeProperty("--shift");
}

still.onpointerdown=e=>{
 if(state.ending||!e.isPrimary||e.button!==0)return;
 still.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,id:e.pointerId};
 caseCard.classList.add("dragging");
};
still.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;
 if(Math.abs(e.clientY-drag.y)>30&&Math.abs(dx)<30){resetDrag();return;}
 caseCard.style.setProperty("--shift",Math.max(-36,Math.min(36,dx*.4))+"px");
 scopeCue.textContent=Math.abs(dx)<24?"":scene(state).choices[Number(dx>0)].label;
};
still.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 resetDrag();
 if(Math.abs(dx)>54&&Math.abs(dx)>Math.abs(dy))decide(Number(dx>0));
};
still.onpointercancel=resetDrag;

document.addEventListener("keydown",e=>{
 if(state.ending||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 const i=["ArrowLeft","ArrowRight"].indexOf(e.key);
 if(i>=0){e.preventDefault();decide(i);}
});

render();
