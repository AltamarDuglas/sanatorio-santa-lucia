(function (root) {
"use strict";
const cameras = ["Entrada principal","Pasillo norte","Enfermería","Sala de máquinas"];
const incidents = [
 {title:"La cama 04",cam:0,desc:"En la riada del 86, el celador tachó a su hija de la lista: «Inés, cama 04. Evacuada». Esta noche, un hombre con su impermeable espera en la puerta. Suena el interfono de aquella cama.",actions:["Dejar entrar al celador","Sellar la entrada","Apagar la luz del porche"],flags:["visitante_dentro","puerta_golpeada","luces_fuera"],result:["Ha dejado un zapato de niña en recepción. Todavía gotea.","El hombre se sienta en el escalón. Apoya el oído contra la puerta.","El porche queda a oscuras. Una suela mojada chirría al otro lado."]},
 {title:"Una rueda torcida",cam:3,desc:"El montacamas sube desde el sótano. Cada vuelta de la rueda izquierda acaba en un chillido. El motor está parado desde 1986.",actions:["Abrir el Sector B","Parar el montacamas","Alimentar solo la cabina"],flags:["sector_abierto","sin_generador","circuito_aislado"],result:["La jaula llega al rellano. Bajo la sábana asoma un pie descalzo.","El motor se apaga. La rueda da otra vuelta.","Queda luz en la cabina. En el sótano, alguien busca a tientas el pulsador."]},
 {title:"La extensión de abajo",cam:2,desc:"El teléfono rojo da media campanada. Es la voz de {name} desde el sótano. Al fondo, una niña pregunta quién se ha quedado con su zapato.",actions:["Bajar a buscarla","Cortar la línea","Rastrear la extensión"],flags:["grupo_dividido","cortar_linea","origen_detectado"],result:["La reja cae detrás del guardia. En su pantalla se enciende una cámara bajo tierra.","El hilo queda muerto. En el cristal se refleja un guardia de más.","La llamada viene del pulsador de la cama 04. Su cable llega hasta vuestra mesa."]},
 {title:"La marca del agua",cam:1,desc:"Una raya de barro cruza la puerta del Sector B a la altura de un niño. En la pintura se leen dos palabras arañadas: «Aquí, papá». El picaporte baja despacio.",actions:["Abrir el Sector B","Atrancar la puerta","Iluminar la rendija"],flags:["sector_abierto","bloqueo","infrarrojos"],result:["El agua sale al pasillo. Una rueda cruza el umbral.","La puerta resiste. El agua empieza a salir por el altavoz.","En el haz aparece una mano pequeña. Sobre ella descansa otra."]},
 {title:"El padre al otro lado",cam:1,desc:"En el pasillo, el celador se arrodilla junto a la cama. Tiene una mano cerrada alrededor de algo. Cuando abre el puño, cae una tiza azul.",actions:["Seguir al celador","Cerrar el pasillo","Hablar por el interfono"],flags:["espejo","pasillo_cerrado","eco"],result:["Lo seguís hasta una pared: treinta rayas de tiza, una por cada año de guardia.","El celador queda detrás del cristal. Escribe el nombre de Inés al revés para que podáis leerlo.","Acerca el oído al altavoz. Por primera vez en toda la noche, sonríe."]},
 {title:"La última casilla",cam:2,desc:"05:58. La misma hora que figura en el parte de la riada. Hay una línea para certificar la salida de Inés y un espacio para vuestra firma. La rueda se detiene.",actions:["Llamar a Inés hasta la salida","Firmar la evacuación","Dejar constancia de la falta"],flags:["llamada_final","relevo","sin_registro"],result:["El relé abre durante diez segundos. La llamada viaja hasta el sótano.","La impresora sella la hoja. Un nuevo turno aparece en la pantalla.","El papel sale con una línea sin tachar: «Inés. Todavía abajo»."]}
];
const scene = (title,cam,desc,actions,flags,result,clue,sound) =>
 ({title,cam,desc,actions,flags,result,clue,sound});
const chapters = [
 [incidents[0],
 scene("El zapato en recepción",0,"Hay un zapato rojo en el felpudo. En el forro, escrito por una mano adulta: «Inés, cama 04». El segundo zapato cae por el buzón desde dentro.",["Abrir para buscar a la niña","Sellar el buzón","Seguir el barro"],["visitante_dentro","puerta_golpeada","rastro"],["Un hombre mojado recoge los dos zapatos.","Algo araña la tapa desde abajo.","Las huellas pequeñas terminan bajo la mesa del puesto."],"Una hebilla roza la chapa. El otro zapato está colgado del pulsador.","metal"),
 scene("La ficha de ingreso",2,"La impresora de enfermería escupe el parte de la riada del 86. Inés figura como evacuada. Una gota sube por el papel y borra la firma de su padre.",["Aceptar el ingreso","Retener la ficha","Cortar la impresora"],["ficha_abierta","ficha_retenida","luces_fuera"],["La impresora asigna cama a alguien que respira en el pasillo.","En el reverso hay una impresión diminuta de cinco dedos.","Se apaga la luz. El rodillo sigue girando."],"Tras la rejilla se mueve un papel húmedo. Alguien ha escrito «sigo aquí».","paper")],
 [incidents[1],
 scene("Agua en el contrapeso",3,"La aguja del ascensor marca un piso que no existe. Tras la puerta del Sector B se oye agua a grifos abiertos. El indicador de carga pesa como una niña.",["Abrir el Sector B","Purgar el depósito","Soltar el freno"],["sector_abierto","deposito_vacio","jaula_libre"],["El charco deja un camino hasta la cama.","La tubería escupe una pulsera con el nombre de Inés.","La cabina baja. Desde el techo alguien pide subir."],"La tubería vibra al otro lado de la placa. Un pequeño puño mueve el agua.","water"),
 scene("La llave de latón",1,"Una llave cuelga de un sedal en el ojo de la cerradura. En el llavero pone «B». Desde dentro, alguien tira del hilo una vez por cada guardia.",["Girar la llave del Sector B","Cortar el hilo","Devolver la llave"],["sector_abierto","hilo_cortado","llave_devuelta"],["La cerradura cede. Al otro lado hay una cama atada al hilo.","La llave cae. Un anzuelo araña el suelo.","Una mano recoge la llave y otra mano sigue buscándola."],"Una llave tintinea debajo de la puerta. El hilo sigue tenso.","metal")],
 [incidents[2],
 scene("La cinta sin bobina",2,"El casete del relevo empieza a girar. Primero se oye al padre dictar «cama evacuada». Después se oye a una niña dictarle cómo se escribe su nombre.",["Rebobinar la cinta","Cortar la línea","Archivar la confesión"],["origen_detectado","cortar_linea","confesion"],["La primera voz sale de un altavoz bajo el colchón.","El cabezal calla. En el vidrio hay un reflejo nuevo.","La fecha de hoy queda grabada junto a la firma del padre."],"Un carrete gira en seco. Entre dos vueltas se oye a Inés deletrear la ese.","paper"),
 scene("El cubo del celador",3,"El cubo de fregar emerge del pozo del montacamas. Sube vacío y vuelve a bajar pesadísimo. Alguien ha anudado al asa la manga de un pijama.",["Descender por la cuerda","Izar el cubo","Soltar el asa"],["grupo_dividido","pulsera","cubo_perdido"],["La cuerda se recoge sola. Un guardia queda abajo con la niña.","Dentro hay una pulsera de ingreso y una piedra de río.","El cubo tarda demasiado en tocar fondo."],"La cuerda chirría sobre la chapa. Hay otra mano tirando hacia abajo.","wheel")],
 [incidents[3],
 scene("El plano bajo la cal",1,"La humedad despega el plano de incendios. Debajo aparece otro, firmado por el celador. El pasillo de servicio pasaba por donde hoy hay una pared.",["Abrir el paso al Sector B","Marcar la salida real","Volver a pegar el plano"],["sector_abierto","salida_marcada","plano_oculto"],["En el ladrillo aparece una junta. La cama cabe por muy poco.","Una raya de tiza avanza desde el otro extremo hasta la vuestra.","La pared traga la hoja. Desaparece una puerta del plano."],"Se oye raspar tiza donde el plano solo dibuja ladrillos.","paper"),
 scene("La campana sumergida",3,"El nivel del agua alcanza la campana de alarma. Suena bajo el suelo, grave y lenta. Una burbuja con olor a jabón estalla en la rejilla.",["Abrir el desagüe del Sector B","Responder con la campana","Cerrar la válvula"],["sector_abierto","campana","bloqueo"],["El sumidero traga el agua. La cama toca el suelo del pasillo.","La respuesta llega desde una habitación más cerca.","La campana enmudece. El agua gotea ahora dentro del puesto."],"El badajo golpea debajo del agua. La chapa os moja los dedos.","water")],
 [incidents[4],
 scene("El pijama en la tendedera",2,"El uniforme del celador gotea sobre una silla. De su bolsillo cae un recibo de mercería: cuarenta centímetros de cinta roja, para el pelo.",["Atar la cinta a la cama","Guardar el recibo","Tender el uniforme"],["cinta_roja","recibo","eco"],["Por fin hay algo en la cama que se puede ver desde lejos.","La tinta traspasa el bolsillo de quien guarda el recibo.","Una manga se alza y señala hacia el sótano."],"Un lazo asoma entre los tornillos. El hilo vibra cuando la cama se mueve.","wheel"),
 scene("El cristal empañado",0,"En el vaho de la mirilla aparecen cuatro rayas y una quinta mucho más baja. Una palma borra las cuatro de arriba.",["Dibujar la quinta raya","Limpiar la mirilla","Abrir el ventanuco"],["quinta_raya","espejo","eco"],["Un dedo pequeño rodea vuestra raya con un círculo.","La palma que limpia el otro lado lleva vuestro anillo.","Entra un aire frío que huele a tiza mojada."],"Alguien respira contra la rejilla. El vaho forma la cifra cuatro.","air")],
 [incidents[5],
 scene("El último ascensor",3,"El ascensor espera con las puertas abiertas. En el panel hay sitio para un último destino. La cama ha llegado sola hasta la raya amarilla.",["Guiar la cama a la salida","Enviar la cabina vacía","Trabar las puertas"],["llamada_final","relevo","sin_registro"],["Las puertas se cierran alrededor de una llamada.","El indicador marca cero pasajeros. La impresora certifica la evacuación.","El ascensor sigue abierto cuando empieza a clarear."],"El motor aguanta su carga en silencio. Solo se oye la rueda torcida.","wheel"),
 scene("La megafonía del alba",2,"El parte de evacuación se lee solo por megafonía. Antes del nombre de Inés, la aguja del tocadiscos salta. Queda tiempo para una intervención.",["Guiarla por el altavoz","Dejar que termine el disco","Leer la lista de ausentes"],["llamada_final","relevo","sin_registro"],["Unas pisadas pequeñas siguen la voz hacia el vestíbulo.","La aguja salta el nombre. El altavoz da las gracias.","Por primera vez se oye el nombre entero de la niña en el edificio."],"La aguja roza la misma sílaba. Desde el sótano alguien intenta completarla.","paper")]
];
const baseClues = [
 ["Dos golpes juntos. Una pausa. Un tercero. El celador mantiene las manos a la vista.","metal"],
 ["Cada chirrido termina en el mismo punto. La rueda izquierda está torcida.","wheel"],
 ["Suena media campanada. El cable del cuarto de Inés vibra en vuestra mano.","phone"],
 ["El agua lame el borde de la chapa desde dentro del tabique.","water"],
 ["La tiza cae y rueda hasta el altavoz. El celador está esperando una respuesta.","air"],
 ["La cama se detiene frente a la puerta. Inés tiene el oído pegado al cristal.","wheel"]
];
const traces=[
 ["04","Una chapa de cama bajo el impermeable"],["I.V.","Las iniciales de Inés en la hebilla"],["05:58","La hora del sello de evacuación"],
 ["IZQ.","Una muesca en la rueda izquierda"],["−1","La raya de agua bajo el último piso"],["B-04","El número limado en la llave"],
 ["EXT. 4","El ramal de cobre de la habitación"],["LADO B","La segunda cara de la confesión"],["INÉS","Un pespunte con su nombre en el asa"],
 ["PAPÁ","La cal levantada por unas uñas pequeñas"],["SALIDA","El corredor borrado del plano"],["1986","La fecha fundida en la campana"],
 ["30","Treinta marcas de guardia en la pared"],["40 cm","La medida de la cinta en el recibo"],["V","La quinta raya a la altura de la niña"],
 ["I. VEGA","El apellido ausente del último parte"],["PB","La parada oculta tras la botonera"],["PISTA 4","El nombre de Inés en el surco del disco"]
];
chapters.forEach((variants,round)=>variants.forEach((e,i)=>{
 e.id=round*3+i;
 [e.inscription,e.evidence]=traces[e.id];
 if(i===0)[e.clue,e.sound]=baseClues[round];
}));
function drawNight(memory=[]){
 return chapters.map((variants,i)=>{
  const past=Array.isArray(memory[i])?memory[i]:[];
  let pool=variants.filter(e=>!past.includes(e.id));
  if(!pool.length)pool=variants.filter(e=>e.id!==past.at(-1));
  return pool[Math.floor(Math.random()*pool.length)].id;
 });
}
function rememberNight(memory,night){
 return night.map((id,i)=>{const past=Array.isArray(memory[i])?memory[i]:[];return past.length>=chapters[i].length?[id]:[...past,id];});
}
function eventAt(s,round=s.round){
 return chapters[round].find(e=>e.id===s.night?.[round])||incidents[round];
}
function describe(s){
 const e=eventAt(s),flags=s.flags;
 const text=e.desc.replace("{name}",s.players.find(p=>p.id===s.voiceId)?.name||"un guardia");
 switch(s.round){
  case 1:
   if(flags.includes("visitante_dentro"))return "Desde recepción llega el olor del impermeable mojado. "+text;
   if(flags.includes("ficha_retenida"))return "La ficha húmeda se ha pegado al escritorio. "+text;
   break;
  case 2:
   if(flags.includes("sector_abierto"))return "Por el Sector B abierto llega olor a barro. "+text;
   if(flags.includes("hilo_cortado"))return "El hilo cortado vuelve a tensarse bajo la puerta. "+text;
   break;
  case 3:
   if(flags.includes("confesion"))return "En la cinta, el padre dice que se equivocó de puerta. "+text;
   if(flags.includes("grupo_dividido"))return "El guardia atrapado golpea una tubería bajo vuestros pies. "+text;
   break;
  case 4:
   if(flags.includes("salida_marcada"))return "Alguien ha seguido las flechas de tiza que dejasteis. "+text;
   if(flags.includes("bloqueo"))return "El agua que encerrasteis en el Sector B asoma por el zócalo. "+text;
   break;
  case 5:
   if(flags.includes("cinta_roja"))return "Una punta de la cinta roja asoma por debajo de la puerta. "+text;
   if(flags.includes("quinta_raya"))return "En el libro de salida hay cinco rayas como las que dibujasteis. "+text;
   break;
 }
 return text;
}
function inspect(s,id,round,now=Date.now()){
 if(!s.players.some(p=>p.id===id)||round!==s.round||!["ready","vote","result"].includes(s.phase)||s.deadline&&now>=s.deadline)return false;
 const e=eventAt(s);s.findings??=[];
 if(!s.findings.includes(e.id)){s.findings.push(e.id);log(s,"PRUEBA",e.evidence+".");}
 return true;
}
function transmit(s,id,round,taps,now=Date.now()){
 if(s.signal||!["ready","vote"].includes(s.phase)||round!==s.round||s.phase==="vote"&&now>=s.deadline)return false;
 if(!s.players.some(p=>p.id===id)||!Array.isArray(taps)||taps.length<2||taps.length>4||taps[0]!==0||
  !taps.every((n,i)=>Number.isInteger(n)&&(!i||(n-taps[i-1]>=120&&n-taps[i-1]<=3000))))return false;
 s.signal={id,round,taps:taps.slice()};log(s,"LÍNEA","Habitación 04 ha recibido una llamada de "+taps.length+" golpes.");return true;
}
const pad=n=>String(n).padStart(2,"0");
const clock=n=>(n===0?"12":pad(n))+":00";
function create(players,mode="local",memory=[]){
 return {mode,night:drawNight(memory),signal:null,players:players.map(p=>({...p})),round:0,phase:"ready",deadline:0,votes:{},ballots:[],flags:[],log:[{hour:"12:00",tag:"SYS",msg:"Terminal 04 conectada. Cuatro cámaras en línea."},{hour:"12:00",tag:"ALERTA",msg:"Habitación 04 solicita línea. Última llamada archivada en 1986."}],chat:[],energy:100,voiceId:players[Math.floor(Math.random()*players.length)]?.id||null,history:[],roles:{},serial:0};
}
function roles(s){
 const order=s.players.slice();
 for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 s.roles={};order.forEach((p,i)=>s.roles[p.id]=i===0?"infiltrado":i===1&&order.length>=3?"testigo":"guardia");
}
function log(s,tag,msg){s.log.push({hour:clock(s.round),tag,msg});}
function begin(s,now=Date.now()){
 if(!Object.keys(s.roles).length)roles(s);
 s.phase="vote";s.deadline=now+30000;s.votes={};s.ballots=[];
 if(s.round===2&&s.flags.includes("visitante_dentro")){
  s.muted=s.voiceId;log(s,"ALERTA","Una silla se balancea en el pasillo. Un comunicador ha quedado mudo.");
 }
}
function cast(s,id,option,now=Date.now()){
 if(s.phase!=="vote"||s.deadline<=now||!Number.isInteger(option)||option<0||option>2||!s.players.some(p=>p.id===id))return false;
 s.votes[id]=option;s.ballots=s.ballots.filter(x=>x!==id);s.ballots.push(id);return true;
}
function resolve(s,now){
 const counts=[0,0,0];s.ballots.forEach(id=>counts[s.votes[id]]++);
 const max=Math.max(...counts),tied=[0,1,2].filter(i=>counts[i]===max);
 const winner=max?tied.length===1?tied[0]:s.votes[s.ballots.find(id=>tied.includes(s.votes[id]))]:1;
 const id=s.ballots.filter(id=>s.votes[id]===winner).at(-1)||null;
 const e=eventAt(s),flag=e.flags[winner];s.flags.push(flag);
 if(flag==="cortar_linea")s.flags.push("paranoia_alta");
 if(flag==="grupo_dividido")s.trapped=s.voiceId;
 if(flag==="sector_abierto"&&s.round<4){const who=s.players.find(p=>s.roles[p.id]==="infiltrado"&&s.votes[p.id]===winner);if(who)s.secretWinner=who.id;}
 s.history.push({round:s.round,winner,id,flag,counts,decisive:!!id&&counts[winner]-1<=Math.max(...counts.filter((_,i)=>i!==winner))});
 log(s,"VOTO",(max?"":"Sin votos. Protocolo automático. ")+e.result[winner]);
 s.phase="result";s.deadline=now+15000;
}
function tick(s,now=Date.now()){
 if(!["vote","result"].includes(s.phase))return false;
 let changed=false;
 if(s.phase==="vote"){
  s.players.forEach((p,i)=>{
   if(p.bot&&s.votes[p.id]===undefined&&s.deadline-now<22000-i*2300){
    const pick=s.roles[p.id]==="infiltrado"&&[1,3].includes(s.round)?0:Math.floor(Math.random()*3);
    cast(s,p.id,pick,Math.min(now,s.deadline-1));changed=true;
   }
  });
 }
 if(now<s.deadline)return changed;
 const end=s.deadline;
 if(s.phase==="vote")resolve(s,end);
 else if(s.round===5){s.phase="done";s.deadline=0;log(s,"SYS","06:00 AM. Informe de cierre disponible.");}
 else{s.round++;begin(s,end);log(s,"ALERTA","Incidente detectado. "+eventAt(s).title+".");}
 return true;
}
function snapshot(s,id){
 const {roles:privateRoles,votes,ballots,...rest}=s;
 return {...rest,night:s.night.slice(0,s.round+1),me:id,role:privateRoles[id]||"guardia",myVote:votes[id],voteCount:Object.keys(votes).length,secretWinner:s.phase==="done"?s.secretWinner:undefined};
}
function report(s){
 const name=id=>s.players.find(p=>p.id===id)?.name||"el sistema";
 const h=s.history.find(x=>x.decisive&&["visitante_dentro","sin_generador","cortar_linea"].includes(x.flag))||s.history.find(x=>x.decisive)||s.history.find(x=>x.id);
 return [
 {img:4,art:"cabina",title:"El parte de 1986",text:s.flags.includes("confesion")?"En la cinta entera oís al padre firmar. Por debajo de su voz, Inés sigue llamando. La fecha coincide con la riada.":"El padre firmó antes de llegar al sótano. Cuando volvió por su hija, el montacamas ya estaba bajo el agua. Desde entonces la cama espera cada relevo."},
 {img:6,art:s.flags.includes("relevo")?"relevo":"sotano",title:"La cama 04",text:s.flags.includes("llamada_final")&&s.signal&&s.flags.includes("sector_abierto")?"Suena vuestra llamada. Una rueda torcida cruza el umbral del Sector B. Al amanecer hay dos pares de huellas que se alejan juntos del sanatorio.":s.flags.includes("relevo")?"La hoja vuelve a decir «evacuada». En la cama del sótano una niña escucha la impresora. Mañana volverá a pedir línea.":s.flags.includes("sin_registro")?(s.findings?.length?"El parte llega al relevo con una prueba: "+traces[s.findings.at(-1)][1].toLowerCase()+". Bajan con una manta seca. El padre espera en el descansillo.":"El relevo lee por primera vez que falta una niña. Baja con una manta seca. En el primer descansillo lo espera su padre."):s.signal?"Inés reconoce vuestro ritmo. Al otro lado de la reja lo repite hasta que amanece. El guardia del relevo también lo oye.":"El altavoz la llama por su nombre. Desde abajo contesta una rueda. Nadie sabe qué puerta abrir antes de que el reloj dé las seis."},
 {img:5,title:s.secretWinner?"Victoria en solitario":"La firma del turno",text:s.secretWinner?name(s.secretWinner)+" consiguió que abrierais el Sector B. Su orden privada se ha cumplido.":h?name(h.id)+(h.decisive?" inclinó la votación":" apoyó la decisión")+" a las "+clock(h.round)+" AM. La orden fue «"+eventAt(s,h.round).actions[h.winner]+"».":"Nadie emitió un voto. El protocolo automático firmó todas las órdenes."}
 ];
}
const api={cameras,incidents,chapters,eventAt,describe,drawNight,rememberNight,transmit,inspect,pad,clock,create,roles,begin,cast,tick,snapshot,report,log};
if(typeof module!=="undefined")module.exports=api;else root.Game=api;
})(globalThis);
