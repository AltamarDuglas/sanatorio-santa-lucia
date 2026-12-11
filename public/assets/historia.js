(function(root){
"use strict";
const base=typeof module==="undefined"?root.Cartas:require("./cartas.js");
const variants={
 n1_ines:[["Sin zapato"],["Con zapato","zapato"]],
 n1_quiet:[["Sin responder la nota"],["Con la clave de la buseta","","clave"]],
 n1_registro:[["Sin hablar con Inés"],["Después de hablar con Inés","","ines_hablo"],["Con la nota de Vera","","cotejo"]],
 n4_4:[["Sin copia"],["Con copia al carbón","copia"]],
 n5_4:[["Sin llave"],["Con llave","llave"]],
 n5_bajar:[["Sin objetos"],["Con zapato","zapato"],["Con cuerda","cuerda"],["Con ambos","zapato cuerda"]],
 n5_8:[["Sin confesión"],["Con confesión","","confesion"]],
 n5_11:[["Sin pruebas"],["Con lista","lista"],["Con tiza","tiza"],["Lista e Inés","lista","rescate"],["Tiza e Inés","tiza","rescate"],["Con copia","copia"],["Copia e Inés","copia","rescate"]]
};
function variant(id,s){
 const has=k=>s.items.includes(k);
 switch(id){
 case "n1_ines":return +has("zapato");
 case "n1_quiet":return +!!s.flags.clave;
 case "n1_registro":return s.flags.cotejo?2:+!!s.flags.ines_hablo;
 case "n4_4":return +has("copia");
 case "n5_4":return +has("llave");
 case "n5_bajar":return +has("zapato")+2*has("cuerda");
 case "n5_8":return +(!!(s.flags.confesion||s.flags.director));
 case "n5_11":{
  const together=s.flags.de_la_mano&&s.flags.ines>=4;
  if(has("lista"))return together?3:1;
  if(has("copia"))return together?6:5;
  if(has("tiza"))return together?4:2;
  return 0;
 }
 default:return 0;
 }
}
function sample(id,v){
 const [,items="",flag]=(variants[id]||[["Normal"]])[v];
 return {items:items.split(" ").filter(Boolean),flags:flag==="rescate"?{de_la_mano:true,ines:4}:flag?{[flag]:true}:{}};
}
function sceneArt(s,art){
 if(s.flags.espera&&art==="n1_quiet-L")return "n1_clip";
 if(s.flags.cotejo&&["n1_registro","n1_registro-L"].includes(art))return "n1_copia";
 return s.flags.etiqueta_reja&&art==="n1_quiet-L"?"n1_reja-L":art;
}
function belongs(c,n){
 if(c.origen)return belongs(base.cards.find(source=>source.id===c.origen),n);
 if(n===1)return c.id==="relevo"||(c.n===1&&c.id!=="n1_mateo");
 if(c.n)return c.n===n;
 if(c.id==="n4_relevos")return n>=2;
 return true;
}
function cards(doc){
 return base.cards.concat(doc.nuevas.map(x=>({...x,chain:true,snd:"air",text:"Escribe lo que pasa.",L:{l:"Investigar"},R:{l:"Esperar"}})));
}
function resolve(c,s,doc){
 const patch=doc.escenas[c.id+"."+variant(c.id,s)]||{};
 const get=x=>typeof x==="function"?x(s):x;
 const side=k=>{
  const original=get(c[k]), change=patch[k]||{};
  const o={...original,l:change.l??original.l,r:change.r??original.r??""};
  if(change.dest!==undefined){
   delete o.next;delete o.end;
   if(change.dest.startsWith("fin."))o.end=change.dest.slice(4);
   else if(change.dest)o.next=change.dest;
  }
  return o;
 };
 return {device:patch.device??c.device??"",text:patch.text??get(c.text),L:side("L"),R:side("R")};
}
const api={variants,variant,sample,sceneArt,belongs,cards,resolve};
if(typeof module==="undefined")root.Historia=api;else module.exports=api;
})(globalThis);
