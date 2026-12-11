"use strict";
const $=id=>document.getElementById(id);
const by=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const option=(select,value,label)=>select.add(new Option(label,value));
const local=location.protocol==="file:";
let baseline=structuredClone(HistoriaDatos),doc=structuredClone(baseline),night=1,id="intro",version=0,fileHandle,saving=false,ready=local;
const cards=()=>Historia.cards(doc);
const find=key=>cards().find(c=>c.id===key);
const dirty=()=>JSON.stringify(baseline)!==JSON.stringify(doc);
function status(text){$("status").textContent=text}
function buttons(){ $("save").disabled=saving||!ready||!dirty() }
function changed(){buttons();status("Hay cambios sin guardar.")}
function field(parent,label,value,update,multiline=true){
 const wrap=by("label",label),input=by(multiline?"textarea":"input");
 input.value=value;input.maxLength=5000;if(multiline)input.rows=3;
 input.oninput=()=>{update(input.value);changed()};wrap.append(input);parent.append(wrap);return input;
}
function action(parent,label,run){const b=by("button",label);b.type="button";b.onclick=run;parent.append(b);return b}
const conditions={n1_mateo2:"Requiere que una partida previa haya dejado entrar a Mateo.",n1_celador:"Requiere que una partida previa haya dejado entrar al hombre de la reja.",g_gato_bufa:"Requiere que Lázaro esté contigo.",g_gato_monitor:"Puede aparecer si Lázaro todavía no está contigo.",n4_relevos:"Disponible desde la segunda noche si hubo relevo.",n2_relevo_monja:"Requiere haber recibido los remedios.",n3_mateo:"Requiere que una partida previa haya dejado entrar a Mateo."};
function menu(){
 const nav=$("nodes");nav.replaceChildren();
 function group(name,entries){
  if(!entries.length)return;nav.append(by("h3",name));
  for(const [key,label] of entries){const b=action(nav,label,()=>select(key));b.setAttribute("aria-current",String(id===key))}
 }
 const pool=cards().filter(c=>Historia.belongs(c,night)&&c.id!=="relevo");
 const fixed=pool.filter(c=>c.beat!==undefined).sort((a,b)=>a.beat-b.beat);
 group("Recorrido de la noche",[["intro","Inicio del turno"],...fixed.map(c=>[c.id,c.who+" · ronda "+(1+c.beat)]),...(night<5?[["dawn","Amanecer"]]:[])]);
 group("Pueden salir entre rondas",pool.filter(c=>!c.chain&&c.beat===undefined).map(c=>[c.id,c.who]));
 group("Interrupciones",pool.filter(c=>c.id==="n1_celular").map(c=>[c.id,c.who+" · momento aleatorio"]));
 group("Por una decisión",pool.filter(c=>c.chain&&c.id!=="n1_celular").map(c=>[c.id,c.who]));
 group("Cambio de guardia",[["relevo","Relevo"]]);
 group("Finales",Object.entries(Cartas.endings).map(([k,e])=>["fin."+k,doc.finales[k]?.title||e.title]));
}
function select(key){id=key;version=0;render();if(innerWidth<760)$("workspace").scrollIntoView({block:"start"})}
function heading(parent,title,art,caption){
 const row=by("div",undefined,"scenehead"),img=by("img");img.alt="";img.src="assets/"+Cartas.artFile(art);
 const block=by("div");block.append(by("small",caption),by("h2",title));row.append(img,block);parent.append(row)
}
function render(){
 menu();const scene=$("scene"),branches=$("branches");scene.replaceChildren();branches.replaceChildren();
 if(id==="intro"||id==="dawn"){
  const n=Cartas.nights[night-1],key=id;
  heading(scene,n.name,key+"-"+night,"NOCHE "+night+" · "+(key==="intro"?"INICIO":"AMANECER"));
  field(scene,"Narración",doc.noches[night]?.[key]??n[key],val=>(doc.noches[night]??={})[key]=val);
  const first=cards().find(c=>c.n===night&&c.beat===0);
  if(key==="intro"&&first)action(scene,"Seguir a "+first.who+" →",()=>select(first.id));
  if(key==="dawn")action(scene,"Seguir a la noche "+(night+1)+" →",()=>changeNight(night+1));
  return;
 }
 if(id.startsWith("fin.")){
  const k=id.slice(4),e=Cartas.endings[k],data={...e,...doc.finales[k]};
  heading(scene,data.title,e.art,"FINAL");
  field(scene,"Título",data.title,val=>(doc.finales[k]??={}).title=val,false);
  field(scene,"Desenlace",data.text,val=>(doc.finales[k]??={}).text=val);
  scene.append(by("p",e.final?"Aquí termina la historia.":"Después puedes llamar al relevo y repetir esta noche.","hint"));return;
 }
 const c=find(id),state=Historia.sample(id,version),v=Historia.resolve(c,state,doc),key=id+"."+version;
 const patch=()=>doc.escenas[key]??={};
 heading(scene,c.who,Historia.sceneArt(state,c.art),c.n?"NOCHE "+c.n:"ESCENA COMPARTIDA");
 if(!c.n)scene.append(by("p","Los cambios a esta escena se aplican en las noches donde aparece.","hint"));
 if(conditions[id])scene.append(by("p",conditions[id],"hint"));
 if(Historia.variants[id]){
  const label=by("label","Variante de la historia"),sel=by("select");
  Historia.variants[id].forEach(([name],i)=>option(sel,i,name));sel.value=version;
  sel.onchange=()=>{version=Number(sel.value);render()};label.append(sel);scene.append(label);
 }
 const deviceLabel=by("label","Objeto que avisa antes del diálogo"),deviceSelect=by("select");
 for(const [key,label] of [["","Ninguno"],["radio","Radio"],["celular","Celular"],["telefono","Teléfono rojo"]])option(deviceSelect,key,label);
 deviceSelect.value=v.device;deviceSelect.onchange=()=>{patch().device=deviceSelect.value;changed()};deviceLabel.append(deviceSelect);scene.append(deviceLabel);
 field(scene,"Qué ocurre",v.text,val=>patch().text=val);
 for(const k of ["L","R"]){
  const box=by("article",undefined,"branch"),o=v[k],put=(f,val)=>((patch()[k]??={})[f]=val);
  box.append(by("h3",k==="L"?"Decisión izquierda":"Decisión derecha"));
  field(box,"El jugador elige",o.l,val=>put("l",val),false);
  field(box,"Qué pasa al elegir",o.r,val=>put("r",val));
  const wrap=by("label","Después de esta decisión"),sel=by("select");
  option(sel,"","Continuar el turno según las rondas");
  const destinations=ArchivoHistoria.targets(c,cards());
  for(const t of destinations)option(sel,t.id,t.who+" · "+t.id);
  for(const [eid,e] of Object.entries(Cartas.endings))option(sel,"fin."+eid,"Final · "+(doc.finales[eid]?.title||e.title));
  sel.value=o.end?"fin."+o.end:(o.next||"");
  wrap.append(sel);box.append(wrap);
  const route=by("div");box.append(route);
  function drawRoute(){
   route.replaceChildren();
   if(sel.value)action(route,"Ver destino →",()=>select(sel.value));
   else route.append(by("p","Se revisa el horario. Si no hay una escena fija pendiente, se sortea una disponible. Al terminar las rondas, amanece.","hint"));
  }
  sel.onchange=()=>{put("dest",sel.value);changed();drawRoute()};drawRoute();
  action(box,"＋ Crear escena para esta rama",()=>newScene(c,put));
  branches.append(box);
 }
}
function newScene(c,put){
 const dialog=$("create"),name=$("newName"),art=$("newArt");name.value="";art.replaceChildren();
 Cartas.cards.forEach(x=>option(art,x.art,x.who+" · "+x.id));art.value=c.art;
 dialog.returnValue="cancel";dialog.onclose=()=>{
  if(dialog.returnValue!=="ok"||!name.value.trim())return;
  const newId="autor_"+crypto.randomUUID().replaceAll("-","").slice(0,12);
  const nueva={id:newId,n:c.n,who:name.value.trim(),art:art.value};
  if(!c.n)nueva.origen=c.origen||c.id;
  doc.nuevas.push(nueva);put("dest",newId);changed();select(newId);
 };dialog.showModal();name.focus();
}
function changeNight(n){night=n;$("night").value=n;select("intro")}
Cartas.nights.forEach(n=>option($("night"),n.n,"Noche "+n.n+" · "+n.name));
$("night").onchange=e=>changeNight(+e.target.value);
window.addEventListener("beforeunload",e=>{if(dirty()){e.preventDefault();e.returnValue=""}});
async function save(){
 if(saving)return;
 saving=true;buttons();
 try{
  ArchivoHistoria.validate(doc);
  const snapshot=structuredClone(doc);
  if(local){
   if(!window.showOpenFilePicker)throw Error("Para guardar, abre «Abrir mapa de decisiones.cmd» en la carpeta del juego.");
   if(!fileHandle){status("Selecciona assets/historia-datos.js en la carpeta del juego.");[fileHandle]=await showOpenFilePicker({types:[{description:"Datos de la historia",accept:{"text/javascript":[".js"]}}]})}
   if(fileHandle.name!=="historia-datos.js"){fileHandle=null;throw Error("Selecciona assets/historia-datos.js.")}
   const previous=ArchivoHistoria.decode(await(await fileHandle.getFile()).text());
   if(JSON.stringify(previous)!==JSON.stringify(baseline))throw Error("El archivo cambió. Recarga el editor antes de guardar.");
   const stream=await fileHandle.createWritable();await stream.write(ArchivoHistoria.encode(snapshot));await stream.close();
  }else{
   const r=await fetch("/api/historia",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({anterior:baseline,mapa:snapshot})});
   if(!r.ok)throw Error((await r.json()).error||"No se pudo guardar.");
  }
  baseline=snapshot;
  const notice={version:crypto.randomUUID(),mapa:snapshot};
  try{localStorage.setItem("turno-historia-guardada",JSON.stringify(notice))}catch{}
  if("BroadcastChannel" in window){const channel=new BroadcastChannel("turno-edicion");channel.postMessage(notice);channel.close()}
  status(dirty()?"Guardado. Quedan cambios posteriores sin guardar.":"Guardado en el juego.");menu();
 }catch(e){status(e.name==="AbortError"?"Guardado cancelado. Tus cambios siguen en el editor.":e.message)}
 finally{saving=false;buttons()}
}
$("save").onclick=save;
async function start(){
 if(!local){
  try{const response=await fetch("/api/historia",{cache:"no-store"});if(!response.ok)throw Error();baseline=await response.json();ArchivoHistoria.validate(baseline);doc=structuredClone(baseline);ready=true}
  catch{status("Para guardar, abre «Abrir mapa de decisiones.cmd» desde la carpeta del juego.")}
 }else status("Al guardar por primera vez, selecciona assets/historia-datos.js. También puedes abrir el editor con «Abrir mapa de decisiones.cmd».");
 render();buttons();
}
start();

