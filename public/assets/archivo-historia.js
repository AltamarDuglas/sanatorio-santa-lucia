(function(root){
"use strict";
const H=typeof module==="undefined"?root.Historia:require("./historia.js");
const C=typeof module==="undefined"?root.Cartas:require("./cartas.js");
const prefix="const HistoriaDatos = ",suffix=";\nif(typeof module!==\"undefined\")module.exports=HistoriaDatos;";
function encode(doc){return prefix+JSON.stringify(doc,null,2)+suffix+"\n";}
function decode(source){
 source=source.replace(/^\uFEFF/,"").replace(/\r\n/g,"\n").trim();
 if(!source.startsWith(prefix)||!source.endsWith(suffix))throw Error("Selecciona el archivo assets/historia-datos.js de este juego.");
 const doc=JSON.parse(source.slice(prefix.length,-suffix.length));validate(doc);return doc;
}
function targets(c,cards){
 return cards.filter(t=>t.id!=="relevo"&&t.id!==c.id&&[1,2,3,4,5].every(n=>!H.belongs(c,n)||H.belongs(t,n)));
}
function validate(doc){
 const fail=()=>{throw Error("El mapa contiene datos o destinos inválidos.")};
 function object(v,keys){if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).some(k=>!keys.includes(k)))fail()}
 function str(v,empty=false){if(typeof v!=="string"||v.length>5000||(!empty&&!v.trim()))fail()}
 object(doc,["escenas","noches","finales","nuevas"]);
 for(const key of ["escenas","noches","finales"])if(!doc[key]||Array.isArray(doc[key])||typeof doc[key]!=="object")fail();
 if(!Array.isArray(doc.nuevas)||doc.nuevas.length>200)fail();
 const ids=new Set(C.cards.map(c=>c.id));
 for(const c of doc.nuevas){
  object(c,["id","n","who","art","origen"]);str(c.who);
  if(!/^autor_[a-f0-9]{12}$/.test(c.id)||ids.has(c.id)||!Number.isInteger(c.n)||c.n<0||c.n>5||!C.cards.some(x=>x.art===c.art))fail();
  if(c.n===0?!C.cards.some(x=>x.id===c.origen&&x.n===0):c.origen!==undefined)fail();
  ids.add(c.id);
 }
 const cards=H.cards(doc);
 for(const [key,p] of Object.entries(doc.escenas)){
  const [id,v]=key.split(".");const c=cards.find(x=>x.id===id);
  if(!c||!/^\w+\.\d+$/.test(key)||String(+v)!==v||+v>=(H.variants[id]?.length||1))fail();
  object(p,["device","text","L","R"]);if(p.device!==undefined&&!["","radio","celular","telefono"].includes(p.device))fail();if(p.text!==undefined)str(p.text);
  for(const k of ["L","R"])if(p[k]!==undefined){
   const o=p[k];object(o,["l","r","dest"]);
   if(o.l!==undefined)str(o.l);if(o.r!==undefined)str(o.r,true);
   if(o.dest!==undefined&&o.dest!==""&&!targets(c,cards).some(t=>t.id===o.dest)&&!(typeof o.dest==="string"&&o.dest.startsWith("fin.")&&Object.hasOwn(C.endings,o.dest.slice(4))))fail();
  }
 }
 for(const [key,p] of Object.entries(doc.noches)){if(!C.nights.some(n=>String(n.n)===key))fail();object(p,["intro","dawn"]);Object.values(p).forEach(x=>str(x))}
 for(const [key,p] of Object.entries(doc.finales)){if(!Object.hasOwn(C.endings,key))fail();object(p,["title","text"]);Object.values(p).forEach(x=>str(x))}
}
const api={encode,decode,validate,targets};
if(typeof module==="undefined")root.ArchivoHistoria=api;else module.exports=api;
})(globalThis);
