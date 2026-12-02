"use strict";
const $=id=>document.getElementById(id), G=Game;
const icons={
 grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
 alert:'<path d="M12 3 2 20h20L12 3Z"/><path d="M12 9v5m0 2v1"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5"/>',
 user:'<circle cx="12" cy="8" r="3.4"/><path d="M5 20c0-7 14-7 14 0Z"/>',
 terminal:'<path d="m4 6 5 5-5 5m8 1h8"/>',pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
 bolt:'<path d="m14 2-10 12h7l-1 8 10-13h-7Z"/>',audio:'<path d="M3 9h4l5-5v16l-5-5H3Zm12-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3Zm13 0 5 6m0-6-5 6"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 2v1"/>',
 expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
 clock:'<circle cx="12" cy="13" r="8"/><path d="M12 13V8m-3-6h6m3 4 2-2"/>',lock:'<rect x="4" y="10" width="16" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
 chat:'<path d="M3 4h18v13H9l-6 4Z"/><path d="M7 8h10m-10 4h7"/>',
 arrow:'<path d="M4 12h15m-5-5 5 5-5 5"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 radio:'<path d="M6 10h12v11H6Zm2 0V2m2 13h4"/>'
};
const ic=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="round" aria-hidden="true">'+(icons[k]||"")+'</svg>';
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
document.querySelectorAll("[data-icon]").forEach(e=>e.innerHTML=ic(e.dataset.icon));
let rotation=[];
try {rotation=JSON.parse(localStorage.getItem("vigilia-night-rotation"))||[];}catch{}
const solo=()=>{const s=G.create([{id:"me",name:"Tú"},{id:"vera",name:"Vera",bot:true},{id:"leon",name:"León",bot:true},{id:"iris",name:"Iris",bot:true}],"local",rotation);
 rotation=G.rememberNight(rotation,s.night);try{localStorage.setItem("vigilia-night-rotation",JSON.stringify(rotation));}catch{}
 G.roles(s);return s;};
let local=solo(),auth=null,state=G.snapshot(local,"me"),stream=null,pane="",focusCam=0,offset=0,lightUntil=0,lightCam=-1,zoom=false,toastTimer=0,voiceAudio=null,lastKey="",lastMessages=0;
let audioCtx=null,hum=null,sound=false,lastSound="",recorder=null,explicitMute=false,audioBusy=false;
let lineRound=-1,tapTimes=[],lineBusy=false,observedSignal=false,lineToken=0;
const roomTime=()=>Date.now()+offset;
const name=id=>state.players.find(p=>p.id===id)?.name||"Guardia";
function notify(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),3200);}
function openPane(k,title,html){if(pane==="line"&&k!=="line"){Interfono.stop();lineToken++;}pane=k;$("dialogTitle").textContent=title;$("dialogBody").innerHTML=html;if(!$("dialog").open)$("dialog").showModal();}
function closePane(){$("dialog").close();}
$("close").onclick=closePane;$("dialog").addEventListener("click",e=>{if(e.target===$("dialog")){const b=$("dialog").getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePane();}});
$("dialog").addEventListener("close",()=>{if($("dialog").open)return;Interfono.stop();lineToken++;pane="";zoom=false;if(recorder?.state==="recording")recorder.stop();});
function beep(freq=80,dur=.1,vol=.055,type="sine"){if(!sound||!audioCtx)return;const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.frequency.value=freq;osc.type=type;gain.gain.setValueAtTime(vol,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+dur);osc.connect(gain).connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+dur);}
function staticSound(){if(!sound)return;const len=Math.floor(audioCtx.sampleRate*.12),buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()-.5)*.13*(1-i/len);const src=audioCtx.createBufferSource();src.buffer=buf;src.connect(audioCtx.destination);src.start();}
function audioButton(){$("audio").innerHTML=ic(sound?"audio":"mute")+"<span>Audio "+(sound?"ON":"OFF")+"</span>";$("audio").setAttribute("aria-pressed",String(sound));}
async function setAudio(on){
 if(audioBusy||sound===on)return;audioBusy=true;
 try{
  if(!audioCtx)audioCtx=new AudioContext();
  if(on)await audioCtx.resume();
  sound=on;Interfono.enable(sound,audioCtx);
  if(sound){hum=audioCtx.createOscillator();const g=audioCtx.createGain();g.gain.value=.014;hum.frequency.value=52;hum.connect(g).connect(audioCtx.destination);hum.start();}
  else{hum?.stop();voiceAudio?.pause();}
  audioButton();if($("lineAudio"))$("lineAudio").textContent=sound?"Silenciar":"Activar sonido";
 }catch{notify("Audio no disponible. Los pulsos también se ven en el piloto.");}finally{audioBusy=false;}
}
async function toggleAudio(){explicitMute=sound;await setAudio(!sound);}
$("audio").onclick=toggleAudio;
audioButton();$("manual").innerHTML=ic("help");$("roleBtn").innerHTML=ic("lock")+"Orden privada";$("chatBtn").innerHTML=ic("chat")+"Radio";
function rows(all=false){return (all?state.log:state.log.slice(-3)).map(l=>'<div class="logrow '+(l.tag==="ALERTA"?"warn":"")+'"><time>'+esc(l.hour)+'</time><span class="sys">['+esc(l.tag)+']</span><span class="message">'+esc(l.msg)+'</span></div>').join("");}
function camFx(i){
 const f=state.flags;let fx="";
 if(f.includes("puerta_golpeada")&&i===0)fx+='<span class="handmarks">✋︎</span>';
 if((f.includes("paranoia_alta")&&i===1)||(state.role==="testigo"&&i===2&&state.round>=1)||(state.trapped===state.me&&i===3))fx+='<span class="figure"></span>';
 if(f.includes("visitante_dentro")&&state.round>=2&&i===1)fx+='<span class="rocker"></span>';
 return '<span class="camfx '+((f.includes("luces_fuera")&&i===0)||(f.includes("sin_generador")&&i===3)?"blackout":"")+'">'+fx+'</span>';
}
function feed(i,large=false){
 const isolated=state.trapped===state.me,basement=isolated&&i===3;
 const image=basement?"sotano":state.flags.includes("puerta_golpeada")&&i===0?"huellas":"cam-"+(i+1);
 if(isolated&&!basement)return '<span class="lostsignal">SEÑAL INTERRUMPIDA</span><span class="scan"></span><span class="camcode">CAM '+G.pad(i+1)+'</span><span class="camname">'+G.cameras[i]+'</span>';
 return '<span class="camphoto" style="background-image:url(assets/'+image+'.webp)"></span>'+camFx(i)+'<span class="motion-feed feed-'+i+'"></span><span class="scan"></span><span class="camshade"></span><span class="camcode">CAM '+G.pad(i+1)+'</span><span class="rec"><i></i> REC</span><span class="camname">'+(basement?"Sótano · señal privada":G.cameras[i])+'</span>'+(large?'':'<span class="expand">'+ic("expand")+'</span>');
}
function render(){
 const e=G.eventAt(state),done=state.phase==="done",inLobby=state.phase==="lobby",result=state.phase==="result",key=state.mode+":"+state.round+":"+state.phase;
 $("hour").innerHTML=G.clock(done?6:state.round)+' <small>AM</small>';$("roundText").textContent="RONDA "+G.pad(state.round+1)+" / 06";$("steps").innerHTML=G.incidents.map((_,i)=>'<i class="'+(i<=state.round?"on":"")+'"></i>').join("");
 $("cameras").innerHTML=G.cameras.map((c,i)=>'<button class="cam '+(!done&&i===e.cam?"active":"")+'" data-cam="'+i+'" aria-label="Ampliar cámara '+(i+1)+', '+c+'">'+feed(i)+'</button>').join("");
 $("caseNo").textContent="EXP. "+String(state.round+1).padStart(3,"0");$("filetag").textContent="CAM "+G.pad(e.cam+1)+" / EVIDENCIA";$("storyart").style.backgroundImage="url(assets/"+(e.id%3===0?"incidente-"+(state.round+1):"cam-"+(e.cam+1))+".webp)";
 $("title").textContent=done?"Fin del turno":e.title;$("desc").textContent=done?"El sistema ha recuperado las últimas imágenes de la noche.":result?e.result[state.history.at(-1).winner]:G.describe(state);
 $("lineBtn").hidden=done||inLobby;$("lineBtn").removeAttribute("aria-label");
 $("lineBtn").innerHTML=ic("radio")+(state.signal?"Escuchar la línea 04":"Descolgar el interfono")+' <span class="linepilot"></span>';
 if(pane==="line"&&lineRound!==state.round){Interfono.stop();closePane();}
 else if(pane==="line"&&$("replyLine")){updateLineControls();if(state.signal&&!observedSignal){observedSignal=true;Interfono.answer(state.signal.taps);}}
 $("voteLabel").textContent=done?"INFORME DISPONIBLE":result?"VOTACIÓN CERRADA":inLobby?"SALA DE ESPERA":state.myVote!==undefined?"VOTO REGISTRADO":state.phase==="ready"?"VOTA PARA INICIAR":"DECISIÓN DEL EQUIPO";
 $("choices").innerHTML=done?'<button class="choice" id="reportBtn">Abrir informe final →</button>':inLobby?'<button class="choice" id="lobbyBtn">Abrir sala de espera →</button>':e.actions.map((a,i)=>{
 const chosen=result?state.history.at(-1).winner===i:state.myVote===i;
 return '<button class="choice '+(chosen?"chosen":"")+'" data-option="'+i+'" aria-pressed="'+chosen+'" '+(result?"disabled":"")+'><kbd>'+String.fromCharCode(65+i)+'</kbd>'+a+'<span class="arrow">'+(result?state.history.at(-1).counts[i]+" v.":chosen?"✓":ic("arrow"))+'</span></button>';}).join("");
 $("battery").textContent=state.energy+"%";$("batteryBar").style.opacity=String(.3+.7*state.energy/100);$("logrows").innerHTML=rows();
 $("teamlist").innerHTML=state.players.map(p=>'<span class="guard '+(p.id===state.me?"you":"")+'" title="'+(p.bot?"Guardia simulado":p.id===state.me?"Tu puesto":"Guardia conectado")+'"><span class="avatar">'+ic(p.id===state.muted?"mute":"user")+'</span>'+esc(p.name)+'</span>').join("");
 if(auth)$("roomBtn").textContent=auth.code+" ↗";else $("roomBtn").textContent="Sala ↗";
 if($("reportBtn"))$("reportBtn").onclick=report;if($("lobbyBtn"))$("lobbyBtn").onclick=room;
 if(pane==="logs")logs();if(pane==="camera")camera(focusCam,false);if(pane==="chat")chatRender();if(pane==="room"&&auth)onlineRoom();
 if(state.chat.length>lastMessages&&pane!=="chat"&&state.chat.at(-1).id!==state.me)notify("Nuevo mensaje en la radio.");lastMessages=state.chat.length;
 if(key!==lastKey){Interfono.stopEcho();
 if(state.phase==="vote"&&state.signal&&state.round>state.signal.round&&pane!=="line"){
  Interfono.distant(state.signal.taps,()=>{if(pane==="line")return;$("lineBtn").animate?.([{backgroundColor:"#72564a"},{backgroundColor:"#29312a"}],{duration:420});$("lineBtn").setAttribute("aria-label","El ritmo del equipo vuelve desde la cabina. Escuchar.");});
 }
 if(state.phase==="result")Interfono.foley(e.flags[state.history.at(-1).winner]==="sector_abierto"?"wheel":"metal",.68);if(done)report();if(state.phase==="vote"&&pane==="room")closePane();if(state.phase==="vote"){Interfono.foley(e.sound);if(e.sound==="phone")playVoice();}if(state.phase==="vote"&&state.trapped===state.me){notify("La puerta se ha cerrado. Recibes la señal del sótano.");camera(3);}lastKey=key;}
 timer();
}
function timer(){
 const voting=state.phase==="vote",result=state.phase==="result",remaining=voting||result?Math.max(0,Math.ceil((state.deadline-roomTime())/1000)):30;
 if(voting||result){
  const elapsed=(voting?30000:45000)-(state.deadline-roomTime());
  const minute=Math.max(0,Math.min(59,Math.floor(elapsed/750)));
  const time=(state.round===0?"12":G.pad(state.round))+":"+G.pad(minute);
  if($("hour").firstChild.nodeValue!==time+" ")$("hour").firstChild.nodeValue=time+" ";
 }
 $("timeleft").innerHTML=ic("clock")+(state.phase==="done"?"06:00":"00:"+G.pad(remaining));
 $("timerbar").style.width=(state.phase==="done"?100:Math.min(100,remaining/(result?15:30)*100))+"%";
 const beat=state.round+":"+state.phase+":"+remaining;
 if(sound&&beat!==lastSound){if(voting&&remaining<=5&&remaining>0)beep(62,.18,.1);if(state.flags.includes("puerta_golpeada")&&remaining%Math.max(2,7-state.round)===0)beep(92,.08,.05+state.round*.01,"triangle");lastSound=beat;}
 if(pane==="camera"){$("bigcam")?.classList.toggle("lit",lightCam===focusCam&&Date.now()<lightUntil);}
}
function localUpdate(){state=G.snapshot(local,"me");render();}
async function api(action,data={}){
 const response=await fetch("/api/"+action,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...auth,...data})});
 const json=await response.json();if(!response.ok)throw Error(json.error||"Sin conexión con la sala.");return json;
}
async function command(action,data){try{const reply=await api(action,data);take(reply.state);return true;}catch(e){notify(e.message);return false;}}
function take(s){if(!auth||s.code!==auth.code||(state.code===s.code&&state.serial>s.serial))return;state=s;offset=s.now-Date.now();render();}
async function vote(i){
 if(!["ready","vote"].includes(state.phase)||state.myVote===i)return;
 const audioReady=!sound&&!explicitMute?setAudio(true):Promise.resolve();
 let accepted;
 if(auth)accepted=await command("vote",{round:state.round,option:i});
 else{if(local.phase==="ready")G.begin(local);accepted=G.cast(local,"me",i);localUpdate();}
 await audioReady;if(accepted&&sound)Interfono.choice(i);
}
$("choices").onclick=e=>{const b=e.target.closest("[data-option]");if(b)vote(+b.dataset.option);};
$("cameras").onclick=e=>{const b=e.target.closest("[data-cam]");if(b)camera(+b.dataset.cam);};
function camera(i,noise=true){
 if(noise){staticSound();zoom=false;}focusCam=i;
 const canUse=["ready","vote","result"].includes(state.phase);
 openPane("camera","Monitor individual",'<div class="bigcam cam '+(zoom?"zoomed ":"")+(Date.now()<lightUntil&&lightCam===i?"lit":"")+'" id="bigcam">'+feed(i,true)+'</div><div class="camnav">'+G.cameras.map((c,j)=>'<button data-switch="'+j+'" class="'+(j===i?"current":"")+'">CAM '+G.pad(j+1)+'</button>').join("")+'</div><div class="controls"><button id="zoom" '+(!canUse?"disabled":"")+'>'+ic("expand")+' Zoom '+(zoom?"×1":"×2")+'</button><button id="ir" '+(!canUse?"disabled":"")+'>'+ic("eye")+' Infrarrojo</button><span>'+state.energy+'% batería</span></div><p class="hint">Zoom e infrarrojo consumen 10% de batería por activación.</p>'+(state.energy<=10&&state.round>=4?'<button class="primary" id="reward">Recargar generador · 15 s</button>':''));
 $("dialogBody").querySelectorAll("[data-switch]").forEach(b=>b.onclick=()=>camera(+b.dataset.switch));
 if(i===G.eventAt(state).cam&&canUse){const line=document.createElement("button");line.className="dialogbodybtn camline";line.textContent="Conectar con el interfono 04";line.onclick=openLine;$("dialogBody").appendChild(line);}
 async function use(){if(state.energy<10){notify("Batería agotada.");return false;}if(auth)return await command("light",{});local.energy-=10;localUpdate();return true;}
 $("zoom").onclick=async()=>{if(!zoom&&!await use())return;zoom=!zoom;camera(i,false);};$("ir").onclick=async()=>{if(await use()){lightCam=i;lightUntil=Date.now()+7000;camera(i,false);}};if($("reward"))$("reward").onclick=reward;
}
function updateLineControls(){
 const has=!!state.signal,live=["ready","vote"].includes(state.phase),n=tapTimes.length;
 $("replyLine").disabled=has||!live||n<2||lineBusy;
 $("strikeLine").disabled=has||!live||n>=4||lineBusy;
 $("eraseLine").disabled=has||!live||!n||lineBusy;
 $("tapCount").textContent=has?"Llamada del equipo · "+state.signal.taps.length+" golpes":live?"Tu llamada · "+n+" / 4 golpes":"La línea solo recibe";
}
function openLine(){
 if(["lobby","done"].includes(state.phase))return;
 Interfono.stopEcho();if(!sound&&!explicitMute)setAudio(true);
 lineRound=state.round;tapTimes=[];lineBusy=false;observedSignal=!!state.signal;
 const token=++lineToken,e=G.eventAt(state);
 openPane("line","Interfono de servicio · habitación 04",
 '<div class="scope"><canvas width="720" height="300" id="scope" tabindex="0" aria-describedby="traceLabel" aria-label="Vista animada del montacamas y la cama 04"></canvas><span>MIRILLA / SECTOR B</span></div><div class="lineconsole"><p id="traceLabel" class="traceLabel" role="status"></p><div class="linerow"><h3>El otro lado de la chapa</h3><button id="lineAudio" class="plain">'+(sound?"Silenciar":"Activar sonido")+'</button></div><p id="lineCaption" role="status"></p><div class="tapstrip"><button id="strikeLine">Golpear la chapa</button><span id="pulseLamp"></span><small id="tapCount"></small></div><div class="lineactions"><button id="listenLine">Escuchar otra vez</button><button id="eraseLine">Borrar golpes</button><button id="replyLine">Transmitir llamada</button></div><div class="linebottom"><small>Dos a cuatro golpes. Tú marcas las pausas.</small><button class="plain" id="hangLine">Colgar ↘</button></div></div>');
 const known=!!state.findings?.includes(e.id);
 $("traceLabel").textContent=known?e.evidence+".":"Busca el reflejo en la mirilla con el dedo, el ratón o las flechas.";
 Interfono.mount($("scope"),$("lineCaption"),$("pulseLamp"),e,known,async()=>{
  const r=state.round;let ok;
  if(auth)ok=await command("inspect",{round:r});else{ok=G.inspect(local,"me",r);if(ok)localUpdate();}
  if(ok&&pane==="line"&&token===lineToken)$("traceLabel").textContent="Prueba archivada · "+e.evidence+".";
 });
 const listen=()=>{const echo=!!state.signal;Interfono.listen(echo,state.signal?.taps,e.clue);};
 listen();updateLineControls();
 $("lineAudio").onclick=toggleAudio;$("hangLine").onclick=closePane;
 $("listenLine").onclick=listen;
 $("eraseLine").onclick=()=>{tapTimes=[];updateLineControls();listen();};
 $("strikeLine").onclick=()=>{const t=performance.now(),last=tapTimes.at(-1);
 if(last!==undefined&&t-last<120)return;
 if(last!==undefined&&t-last>3000)tapTimes=[];
 tapTimes.push(t);Interfono.touch();updateLineControls();};
 $("replyLine").onclick=async()=>{
  if(lineBusy||tapTimes.length<2)return;
  lineBusy=true;updateLineControls();const taps=tapTimes.map(t=>Math.round(t-tapTimes[0]));
  if(auth)await command("signal",{round:lineRound,taps});
  else if(G.transmit(local,"me",lineRound,taps)){localUpdate();}
  if(token===lineToken&&pane==="line"){lineBusy=false;updateLineControls();}
 };
}
$("lineBtn").onclick=openLine;
function logs(){openPane("logs","Registro del turno",'<div class="history">'+rows(true)+'</div>');}$("allLogs").onclick=logs;
$("manual").onclick=()=>openPane("manual","Manual de guardia",'<div class="dialogcopy"><h3>Sobrevive hasta las 6:00 AM</h3><p>Cada turno reconstruye la última noche de Inés, la niña de la cama 04. Descuelga el interfono para mirar por la mirilla, escucha y da entre dos y cuatro golpes en la chapa. La primera llamada transmitida queda guardada para todo el equipo. Vigila cuatro cámaras durante seis rondas. Cada hora tienes 30 segundos para votar y 15 para observar las consecuencias. Puedes cambiar tu voto mientras el contador esté abierto.</p><h4>Trabaja con tu equipo</h4><p>Usa la radio para debatir. Gana la mayoría. En un empate prevalece el primer voto entre las acciones empatadas. Si nadie vota, se activa la segunda acción.</p><h4>Consulta tu orden privada</h4><p>Un guardia tiene una misión secreta. Otro puede ver anomalías que el resto del turno no percibe.</p><h4>Modo de juego</h4><p>En práctica, el primer voto inicia el reloj y los otros tres guardias son simulados. Abre Sala para crear o unirte a una partida con amigos.</p></div>');
$("roleBtn").onclick=()=>{const r=state.role;openPane("role","Orden privada",'<div class="dialogcopy"><div class="ordericon">'+ic("lock")+'</div><h3>'+(state.phase==="lobby"?"Pendiente de asignación":r==="infiltrado"?"El infiltrado":r==="testigo"?"El testigo":"Guardia de vigilancia")+'</h3><p>'+(state.phase==="lobby"?"Recibirás tu orden al iniciar el turno.":r==="infiltrado"?"Antes de las 4:00 AM, vota por abrir el Sector B y consigue que el equipo apruebe esa orden. Si lo logras, ganas en solitario.":r==="testigo"?"Desde la segunda ronda verás una figura en la enfermería. Solo aparece en tu señal. Decide qué contar al equipo.":"Llega al amanecer con el equipo. Examina las cámaras y vigila quién insiste en abrir el Sector B.")+'</p></div>');};
function chatRender(){if(!$("messages"))return;$("messages").innerHTML=state.chat.length?state.chat.map(m=>'<p><b>'+esc(name(m.id))+'</b> '+esc(m.msg)+'</p>').join(""):'<p class="hint">Canal abierto. Ningún mensaje recibido.</p>';$("messages").scrollTop=$("messages").scrollHeight;const muted=state.muted===state.me;$("chatText").disabled=muted;$("chatText").placeholder=muted?"Tu comunicador está silenciado":"Transmitir al equipo…";$("sendChat").disabled=muted;}
$("chatBtn").onclick=()=>{openPane("chat","Radio del equipo",'<div class="dialogcopy"><div id="messages"></div><form class="chatForm" id="chatForm"><input id="chatText" maxlength="240" aria-label="Mensaje al equipo" required><button id="sendChat">Enviar</button></form></div>');chatRender();$("chatForm").onsubmit=async e=>{e.preventDefault();const msg=$("chatText").value.trim();if(!msg||state.muted===state.me)return;if(auth){if(!await command("chat",{msg}))return;}else{local.chat.push({id:"me",msg});local.chat.push({id:local.players.find(p=>p.bot&&p.id!==local.muted).id,msg:G.eventAt(state).clue});localUpdate();}$("chatText").value="";};};
function saveAuth(a){auth=a;try{if(a)sessionStorage.setItem("vigilia-room",JSON.stringify(a));else sessionStorage.removeItem("vigilia-room");}catch{}}
function disconnect(){stream?.close();stream=null;saveAuth(null);offset=0;local=solo();lastMessages=0;localUpdate();}
function connect(a){saveAuth({code:a.code,id:a.id,token:a.token});stream?.close();stream=new EventSource("/api/events?"+new URLSearchParams({code:a.code,token:a.token}));let warned=false;
 stream.onmessage=ev=>{warned=false;const s=JSON.parse(ev.data);take(s);if(s.phase==="lobby"&&!$("dialog").open)onlineRoom();};
 stream.onerror=()=>{if(stream?.readyState===EventSource.CLOSED){disconnect();notify("La sala se ha cerrado. Práctica disponible.");}else if(!warned){notify("Reconectando con la sala…");warned=true;}};
}
function sponsor(){return '<div class="sponsor"><small>AUTOPROMOCIÓN</small><strong>'+ic("radio")+' Frecuencia 04</strong><span>La emisora del turno nocturno.</span></div>';}
function room(){
 if(auth)return onlineRoom();openPane("room","Sala de guardias",'<div class="dialogcopy"><h3>Reúne a tu equipo</h3><p>Estás en práctica con tres guardias simulados. Crea una sala para jugar con 2 a 8 personas.</p><form class="roomform" id="roomform"><label>Nombre de guardia<input id="nickname" maxlength="18" required value="Guardia"></label><button class="primary" id="createRoom">Crear una sala</button><label>Código de sala<input id="roomcode" maxlength="6" placeholder="6 caracteres" autocapitalize="characters"></label><button id="joinRoom">Unirme al turno</button></form><p id="roomerror" role="status" class="error"></p>'+sponsor()+'</div>');
 $("roomform").onsubmit=async e=>{e.preventDefault();const action=e.submitter?.id==="joinRoom"?"join":"create",code=$("roomcode").value.trim().toUpperCase();if(action==="join"&&!/^[A-F0-9]{6}$/.test(code)){$("roomerror").textContent="Introduce el código de seis caracteres.";return;}
 if(location.protocol==="file:"){$("roomerror").textContent="Para jugar en red, abre el juego desde el servidor Node (npm start).";return;}
 e.submitter.disabled=true;try{const a=await api(action,{name:$("nickname").value.trim(),code});connect(a);take(a.state);onlineRoom();}catch(err){if($("roomerror"))$("roomerror").textContent=err instanceof SyntaxError?"El multijugador requiere el servidor del juego (npm start).":err.message;e.submitter.disabled=false;}};
}
function onlineRoom(){
 const lobby=state.phase==="lobby",host=state.host===state.me;
 openPane("room","Sala "+auth.code,'<div class="dialogcopy"><div class="rowhead"><h3>'+auth.code+'</h3><button class="dialogbodybtn" id="copy">Copiar código</button></div><p>Comparte este código con los guardias que tengan abierta la misma dirección del servidor.</p><div class="roster">'+state.players.map(p=>'<div>'+ic("user")+' '+esc(p.name)+(p.id===state.host?' <small>ANFITRIÓN</small>':'')+'</div>').join("")+'</div>'+
 (lobby?'<p>La sala admite de 2 a 8 guardias.</p><button class="dialogbodybtn" id="record">'+ic("audio")+(recorder?.state==="recording"?"Grabando…":state.ownVoice?"Volver a grabar mi voz":"Grabar llamada de auxilio · 3 s")+'</button><p class="hint">Grabación opcional para la llamada del sótano. Di «Estoy abajo, venid a buscarme».</p>'+(host?'<button class="primary" id="start" '+(state.players.length<2?'disabled':'')+'>Iniciar turno</button>':'<p>Esperando al anfitrión…</p>')+sponsor():'')+'<button class="plain leave" id="leaveRoom">Salir de la sala</button></div>');
 $("copy").onclick=async()=>{try{await navigator.clipboard.writeText(auth.code);notify("Código copiado.");}catch{notify("Código de sala: "+auth.code);}};
 if($("start"))$("start").onclick=()=>command("start",{});if($("record"))$("record").onclick=recordVoice;
 $("leaveRoom").onclick=async()=>{if(await command("leave",{})){disconnect();closePane();}};
}
async function recordVoice(){
 if(recorder?.state==="recording")return;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){notify("El micrófono requiere HTTPS o localhost y un navegador compatible.");return;}
 const button=$("record");button.disabled=true;
 try{const audioStream=await navigator.mediaDevices.getUserMedia({audio:true});const code=auth?.code;recorder=new MediaRecorder(audioStream);const chunks=[];recorder.ondataavailable=e=>chunks.push(e.data);
 recorder.onstop=async()=>{audioStream.getTracks().forEach(t=>t.stop());if(auth?.code!==code||state.phase!=="lobby")return;const type=recorder.mimeType.split(";")[0],reader=new FileReader();reader.onload=async()=>{if(await command("record",{audio:reader.result.split(",")[1],type}))notify("Mensaje de auxilio guardado.");};reader.readAsDataURL(new Blob(chunks,{type}));};
 recorder.start();button.textContent="Grabando…";setTimeout(()=>{if(recorder?.state==="recording")recorder.stop();},3000);}catch{button.disabled=false;notify("No se ha podido acceder al micrófono.");}
}
function playVoice(){if(auth&&state.hasVoice&&sound){voiceAudio=new Audio("/api/voice?"+new URLSearchParams({code:auth.code,token:auth.token}));voiceAudio.play().catch(()=>{});}}
$("roomBtn").onclick=room;
async function reward(){
 if(auth&&!await command("reward",{}))return;const until=Date.now()+15000;
 openPane("reward","Recarga del generador",'<div class="dialogcopy">'+sponsor()+'<p>Mensaje de la emisora local. La recarga se habilita tras 15 segundos.</p><button id="claim" class="primary" disabled></button></div>');
 const update=()=>{if(pane!=="reward")return;const n=Math.max(0,Math.ceil((until-Date.now())/1000));$("claim").textContent=n?"Recarga en "+n+" s":"Restablecer batería";$("claim").disabled=!!n;if(n)setTimeout(update,300);};update();
 $("claim").onclick=async()=>{if(auth){if(!await command("recharge",{}))return;}else{local.energy=100;G.log(local,"SYS","Generador recargado para todo el equipo.");localUpdate();}camera(focusCam);notify("Batería del equipo al 100%.");};
}
function report(){staticSound();openPane("report","Informe final · 06:00 AM",'<div class="dialogcopy reports">'+G.report(state).map((c,i)=>'<article><img alt="" src="assets/'+(c.art||"incidente-"+c.img)+'.webp"><div><span class="badge">ACTA 0'+(i+1)+'</span><h3>'+c.title+'</h3><p>'+esc(c.text)+'</p></div></article>').join("")+'<button class="primary" id="finishReport">Cerrar expediente →</button></div>');$("finishReport").onclick=()=>{openPane("ending","Fin de transmisión",'<div class="dialogcopy">'+sponsor()+'<p>El archivo de este turno se ha cerrado.</p><button class="primary" id="restartGame">'+(auth&&state.me!==state.host?"Volver a la consola":"Iniciar nuevo turno")+'</button></div>');$("restartGame").onclick=async()=>{if(auth){if(state.me===state.host){if(await command("restart",{}))onlineRoom();}else closePane();}else{local=solo();lightUntil=0;localUpdate();closePane();}};};}
document.addEventListener("keydown",e=>{if($("dialog").open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const i=["a","b","c"].indexOf(e.key.toLowerCase());if(i>=0)vote(i);});
render();
try{const a=JSON.parse(sessionStorage.getItem("vigilia-room"));if(a&&location.protocol!=="file:")connect(a);}catch{}
setInterval(()=>{if(!auth&&G.tick(local))localUpdate();else timer();},200);
