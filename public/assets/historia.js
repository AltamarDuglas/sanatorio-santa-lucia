(function(root){
"use strict";
const base=typeof module==="undefined"?root.Cartas:require("./cartas.js");
const variants={
 n1_ines:[["Sin zapato"],["Con zapato","zapato"]],
 n1_registro:[["Sin hablar con Inés"],["Después de hablar con Inés","","ines_hablo"]],
 n5_4:[["Sin llave"],["Con llave","llave"]],
 n5_bajar:[["Sin objetos"],["Con zapato","zapato"],["Con cuerda","cuerda"],["Con ambos","zapato cuerda"]],
 n5_8:[["Sin confesión"],["Con confesión","","confesion"]],
 n5_11:[["Sin pruebas"],["Con lista","lista"],["Con tiza","tiza"],["Lista e Inés","lista","rescate"],["Tiza e Inés","tiza","rescate"]]
};
function variant(id,s){
 const has=k=>s.items.includes(k);
 switch(id){
 case "n1_ines":return +has("zapato");
 case "n1_registro":return +!!s.flags.ines_hablo;
 case "n5_4":return +has("llave");
 case "n5_bajar":return +has("zapato")+2*has("cuerda");
 case "n5_8":return +(!!(s.flags.confesion||s.flags.director));
 case "n5_11":return (has("lista")?1:has("tiza")?2:0)+((has("lista")||has("tiza"))&&s.flags.de_la_mano&&s.flags.ines>=4?2:0);
 default:return 0;
 }
}
function sample(id,v){
 const [,items="",flag]=(variants[id]||[["Normal"]])[v];
 return {items:items.split(" ").filter(Boolean),flags:flag==="rescate"?{de_la_mano:true,ines:4}:{[flag]:true}};
}
function belongs(c,n){
 if(c.origen)return belongs(base.cards.find(source=>source.id===c.origen),n);
 if(n===1)return c.id==="relevo"||(c.n===1&&c.id!=="n1_mateo");
 if(c.n)return c.n===n;
 if(c.id==="n1_celador")return n===2;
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
const api={variants,sample,belongs,cards,resolve};
if(typeof module==="undefined")root.Historia=api;else module.exports=api;
})(globalThis);
