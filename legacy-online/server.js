
"use strict";
const http=require("node:http"), fs=require("node:fs"), path=require("node:path"), crypto=require("node:crypto");
const G=require("./game.js"),rooms=new Map(),port=Number(process.env.PORT||process.argv.find((v,i,a)=>a[i-1]==="--port")||3000);
const storyFile=path.join(__dirname,"assets","historia-datos.js");
const storyFormat=require("./assets/archivo-historia.js");
const editorMode=process.argv.includes("--editor");
const projectId=crypto.createHash("sha256").update(__dirname).digest("hex").slice(0,16);
let recentNights=[];
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".webp":"image/webp",".png":"image/png",".svg":"image/svg+xml"};
const cleanName=v=>String(v||"Guardia").trim().slice(0,18)||"Guardia";
const key=()=>crypto.randomBytes(16).toString("hex");
function send(res,status,obj){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(obj));}
function state(r,id){
 return {...G.snapshot(r.game,id),code:r.code,host:r.host,now:Date.now(),hasVoice:!!r.voices[r.game.voiceId],ownVoice:!!r.voices[id]};
}
function broadcast(r){r.game.serial=++r.seq;r.touched=Date.now();for(const [res,id] of r.streams)res.write("data: "+JSON.stringify(state(r,id))+"\n\n");}
function add(r,name){const id=crypto.randomBytes(5).toString("hex"),token=key();r.tokens.set(token,id);r.game.players.push({id,name:cleanName(name)});return {id,token,code:r.code};}
async function body(req,limit=260000){
 let size=0;const parts=[];
 for await(const chunk of req){size+=chunk.length;if(size>limit)throw Error("Mensaje demasiado grande.");parts.push(chunk);}
 return JSON.parse(Buffer.concat(parts).toString("utf8")||"{}");
}
const server=http.createServer(async(req,res)=>{
 try{
 const u=new URL(req.url,"http://localhost");
 if(u.pathname==="/api/historia"){
  const doc=storyFormat.decode(fs.readFileSync(storyFile,"utf8"));
  if(req.method==="GET")return send(res,200,doc);
  const host=req.headers.host||"";
  if(req.method!=="POST"||!["127.0.0.1","::1","::ffff:127.0.0.1"].includes(req.socket.remoteAddress)||
     !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)||req.headers.origin!=="http://"+host)
   return send(res,403,{error:"Para guardar, abre el editor en localhost."});
  const {anterior,mapa}=await body(req,12*1024*1024);
  storyFormat.validate(mapa);
  // Releer después de recibir el cuerpo evita sobrescribir otro guardado concurrente.
  if(JSON.stringify(storyFormat.decode(fs.readFileSync(storyFile,"utf8")))!==JSON.stringify(anterior))
   return send(res,409,{error:"Otra ventana cambió el mapa. Recarga antes de guardar."});
  const tmp=storyFile+"."+crypto.randomUUID()+".tmp";
  try{fs.writeFileSync(tmp,storyFormat.encode(mapa),{flag:"wx"});fs.renameSync(tmp,storyFile);}
  finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp);}
  return send(res,200,{ok:true});
 }
 if(!u.pathname.startsWith("/api/")){
  const file=u.pathname==="/"?"/index.html":u.pathname;
  if(!/^\/(index\.html|editor\.html|app\.js|game\.js|style\.css|assets\/[a-z0-9.-]+)$/.test(file)){res.writeHead(404);return res.end();}
  const p=path.join(__dirname,file);if(!fs.existsSync(p)){res.writeHead(404);return res.end();}
  res.writeHead(200,{"Content-Type":mime[path.extname(p)]||"application/octet-stream","Cache-Control":"no-cache"});return fs.createReadStream(p).pipe(res);
 }
 if(req.method==="GET"&&u.pathname==="/api/health")return send(res,200,{ok:true,projectId});
 const b=req.method==="POST"?await body(req):{};
 const action=u.pathname.slice(5);
 if(action==="create"&&req.method==="POST"){
  if(rooms.size>=300)return send(res,429,{error:"Capacidad de salas alcanzada."});
  let code;do{code=crypto.randomBytes(3).toString("hex").toUpperCase();}while(rooms.has(code));
  const g=G.create([],"online",recentNights);recentNights=G.rememberNight(recentNights,g.night);g.phase="lobby";
  const r={code,rotation:recentNights,seq:0,game:g,streams:new Map(),tokens:new Map(),voices:{},charges:{},touched:Date.now()};rooms.set(code,r);const auth=add(r,b.name);r.host=auth.id;
  return send(res,201,{...auth,state:state(r,auth.id)});
 }
 const r=rooms.get(String(b.code||u.searchParams.get("code")||"").toUpperCase());
 if(!r)return send(res,404,{error:"Sala no encontrada."});
 if(action==="join"&&req.method==="POST"){
  if(r.game.phase!=="lobby"||r.game.players.length>=8)return send(res,409,{error:"La sala está llena o el turno ya comenzó."});
  const auth=add(r,b.name);broadcast(r);return send(res,200,{...auth,state:state(r,auth.id)});
 }
 const id=r.tokens.get(b.token||u.searchParams.get("token"));if(!id)return send(res,403,{error:"Credencial de sala caducada."});
 const g=r.game;
 if(action==="events"&&req.method==="GET"){
  res.writeHead(200,{"Content-Type":"text/event-stream","Cache-Control":"no-cache","Connection":"keep-alive"});r.streams.set(res,id);res.write("data: "+JSON.stringify(state(r,id))+"\n\n");req.on("close",()=>r.streams.delete(res));return;
 }
 if(action==="voice"&&req.method==="GET"){
  if(g.round!==2||!r.voices[g.voiceId])return send(res,404,{error:"Sin grabación."});
  const v=r.voices[g.voiceId];res.writeHead(200,{"Content-Type":v.type,"Cache-Control":"no-store"});return res.end(Buffer.from(v.data,"base64"));
 }
 if(req.method!=="POST")return send(res,405,{error:"Método no admitido."});
 if(action==="start"&&id===r.host&&g.phase==="lobby"&&g.players.length>=2){
  const ids=Object.keys(r.voices);g.voiceId=(ids.length?ids:g.players.map(p=>p.id))[Math.floor(Math.random()*(ids.length||g.players.length))];G.begin(g);
 }else if(action==="restart"&&id===r.host&&g.phase==="done"){r.game=G.create(g.players,"online",r.rotation);r.rotation=G.rememberNight(r.rotation,r.game.night);r.game.phase="lobby";r.charges={};}
 else if(action==="record"&&g.phase==="lobby"&&typeof b.audio==="string"&&b.audio.length<245000&&["audio/webm","audio/ogg","audio/mp4"].includes(b.type)){r.voices[id]={data:b.audio,type:b.type};}
 else if(action==="vote"&&b.round===g.round&&G.cast(g,id,b.option)){}
 else if(action==="inspect"&&G.inspect(g,id,b.round)){}
 else if(action==="signal"&&G.transmit(g,id,b.round,b.taps)){}
 else if(action==="chat"&&id!==g.muted&&typeof b.msg==="string"&&b.msg.trim()){
  g.chat.push({id,msg:b.msg.trim().slice(0,240)});g.chat=g.chat.slice(-80);
 }else if(action==="light"&&g.energy>=10&&["vote","result"].includes(g.phase)){g.energy-=10;}
 else if(action==="reward"&&g.round>=4&&g.energy<=10){r.charges[id]??=Date.now()+15000;}
 else if(action==="recharge"&&r.charges[id]&&Date.now()>=r.charges[id]){g.energy=100;r.charges={};G.log(g,"SYS","Generador recargado para todo el equipo.");}
 else if(action==="leave"){r.tokens.delete(b.token);const i=g.players.findIndex(p=>p.id===id);if(g.phase==="lobby")g.players.splice(i,1);if(id===r.host)r.host=[...r.tokens.values()][0];if(!r.tokens.size)rooms.delete(r.code);}
 else return send(res,409,{error:"Esta acción ya no está disponible."});
 broadcast(r);return send(res,200,{state:state(r,id)});
 }catch{if(!res.headersSent)send(res,400,{error:"Solicitud no válida."});}
});
setInterval(()=>{for(const [code,r] of rooms){if(!r.streams.size&&Date.now()-r.touched>3600000){rooms.delete(code);continue;}if(G.tick(r.game))broadcast(r);}},200).unref();
setInterval(()=>{for(const r of rooms.values())for(const res of r.streams.keys())res.write(": pulso\n\n");},15000).unref();
function openLocal(portNumber){
 const url="http://127.0.0.1:"+portNumber+(editorMode?"/editor.html":"");
 console.log("Santa Lucía en "+url);
 if(editorMode&&process.platform==="win32")require("node:child_process").spawn("rundll32.exe",["url.dll,FileProtocolHandler",url],{windowsHide:true,stdio:"ignore"}).unref();
}
if(editorMode)server.once("error",async error=>{
 if(error.code!=="EADDRINUSE")throw error;
 try{
  const response=await fetch("http://127.0.0.1:43186/api/health");
  if((await response.json()).projectId!==projectId)throw Error("Otro proyecto");
  openLocal(43186);
 }catch{server.listen(0,"127.0.0.1");}
});
server.on("listening",()=>openLocal(server.address().port));
server.listen(editorMode?43186:port,editorMode?"127.0.0.1":"0.0.0.0");
