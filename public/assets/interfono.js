"use strict";
// The intercom is both a sound instrument and a view into the service lift.
const Interfono = (() => {
 let ctx, master, noise, room, rain, enabled=false;
 let animation=0, timers=[], echoes=[], kick=0, travel=0, sourceTime=0;
 let canvas, caption, pulseLamp, reduced=false, kind="metal";
 let beam, mark, found, inscription, onFind;
 // Grabaciones CC0 y la nota de voz sintética. foley() cubre los efectos mientras se cargan.
 const samples={escribir:"assets/lapiz-escribiendo.mp3",nota:"assets/sonidos/nota.wav"}, buffers={};
 for(const k of ["telefono","estatica","squelch","vibrar","maullido","bufido","ronroneo","lluvia","trueno","golpe","golpes",
  "reja","pasos","arrastre","ruedas","goteo","desague","papel","pagina","cinta","respiracion","exterior","cajon","ines","ines2","fluorescente",
  "chispas","latido","campana","ascensor","cafetera","portazo","descolgar","colgar","organo","whoosh"])samples[k]="assets/sonidos/"+k+".mp3";
 // Cada señal de las cartas usa una grabación; el sintetizador queda de respaldo.
 const CUES={knock:["golpe",.95],wheel:["ruedas",.7],water:["goteo",.75,{dur:4}],paper:["papel",.75],phone:["descolgar",.9],
  breath:["respiracion",.7,{dur:5}],tape:["cinta",.45,{dur:2.5}],drag:["arrastre",.8],relay:["estatica",.4,{dur:1.3}],metal:["golpe",.55,{rate:1.25}]};
 let thunder=0;
 function init(context,output){
  if(ctx)return;
  ctx=context;master=ctx.createGain();master.gain.value=.72;
  const limit=ctx.createDynamicsCompressor();limit.threshold.value=-17;limit.ratio.value=6;
  master.connect(limit).connect(output || ctx.destination);
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  room=ctx.createConvolver();const ir=ctx.createBuffer(2,Math.floor(ctx.sampleRate*.65),ctx.sampleRate);
  for(let ch=0;ch<2;ch++){const a=ir.getChannelData(ch);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,4)*.26;}
  room.buffer=ir;const wet=ctx.createGain();wet.gain.value=.22;room.connect(wet).connect(master);
  for(const [k,url] of Object.entries(samples))fetch(new URL(url,document.baseURI)).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(buf=>{
   buffers[k]=buf;
   if(k==="lluvia"&&rain&&!rain.real){stopRain();startRain();}
  }).catch(()=>{});
 }
 // Reproduce una grabación. Devuelve la fuente para poder cortarla, o null si aún no cargó.
 function sample(type,vol,pan,{rate=1,dur,at=0,wet=true}={}){
  const buf=buffers[type];if(!buf||!ctx)return null;
  const t=ctx.currentTime+at,src=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
  src.buffer=buf;src.playbackRate.value=rate;g.gain.value=vol;if(p.pan)p.pan.value=Math.max(-1,Math.min(1,pan));
  src.connect(g).connect(p);p.connect(master);if(wet)p.connect(room);
  src.onended=()=>{src.disconnect();g.disconnect();p.disconnect();};
  if(dur&&dur<buf.duration/rate){
   g.gain.setValueAtTime(vol,t+Math.max(0,dur-.12));g.gain.linearRampToValueAtTime(.0001,t+dur);
   src.start(t);src.stop(t+dur+.02);
  }else src.start(t);
  return src;
 }
 function play(type,vol=.8,pan=0,opts){return enabled&&ctx?.state==="running"?sample(type,vol,pan,opts):null;}
 function startRain(){
  if(buffers.lluvia){
   const src=ctx.createBufferSource(),g=ctx.createGain();
   src.buffer=buffers.lluvia;src.loop=true;g.gain.setValueAtTime(.0001,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.3,ctx.currentTime+2);
   src.connect(g).connect(master);src.start();rain=src;rain.real=true;rain.g=g;rain.level=.3;
  }else{
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();
   src.buffer=noise;src.loop=true;filter.type="lowpass";filter.frequency.value=1250;g.gain.value=.032;
   src.connect(filter).connect(g).connect(master);src.start();rain=src;rain.g=g;rain.level=.032;
  }
 }
 function stopRain(){if(rain){rain.stop();rain=null;}}
 // Antes de un susto la lluvia amaina: la calma es parte de la trampa.
 function hush(on,seconds=1.6){
  if(!rain?.g||!ctx)return;
  const g=rain.g.gain,t=ctx.currentTime;
  g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);
  g.setTargetAtTime(on?rain.level*.22:rain.level,t,on?seconds/3:.04);
 }
 // Truenos lejanos cada minuto y pico, a un lado u otro.
 function rumble(){
  clearTimeout(thunder);if(!enabled)return;
  thunder=setTimeout(()=>{play("trueno",.32+Math.random()*.25,Math.random()*1.4-.7,{rate:.85+Math.random()*.2,wet:false});rumble();},45000+Math.random()*65000);
 }
 function enable(on,context,output){
  if(on)init(context,output);enabled=on;if(!ctx)return;
  master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(on?.72:0,ctx.currentTime,.025);
  if(on&&!rain)startRain();
  else if(!on)stopRain();
  if(on)rumble();else clearTimeout(thunder);
 }
 function voice(src,filter,vol,duration,pan){
  const t=ctx.currentTime,g=ctx.createGain(),p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
  if(p.pan)p.pan.value=pan;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);src.connect(filter).connect(g).connect(p);p.connect(master);p.connect(room);
  src.onended=()=>{src.disconnect();filter.disconnect();g.disconnect();p.disconnect();};src.start(t);src.stop(t+duration+.02);
 }
 function tone(freq,end,vol,dur,pan,type="sine"){
  const o=ctx.createOscillator(),f=ctx.createBiquadFilter();o.type=type;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,ctx.currentTime+dur);f.type="lowpass";f.frequency.value=3100;voice(o,f,vol,dur,pan);
 }
 function hiss(freq,q,vol,dur,pan){const o=ctx.createBufferSource(),f=ctx.createBiquadFilter();o.buffer=noise;o.loop=true;f.type="bandpass";f.Q.value=q;f.frequency.value=freq;voice(o,f,vol,dur,pan);}
 function choice(option){
  if(!enabled||ctx.state!=="running")return;
  const t=ctx.currentTime,root=[294,330,262][option],pan=(option-1)*.22;
  hiss(root*4.3,2.2,.12,.16,pan);
  // A bowed attack blooms into three damped glass modes: root, fifth and ninth.
  for(const [n,ratio] of [1,1.5,2.25].entries()){
   const start=t+.018*n,stop=start+1.03+n*.11;
   const osc=ctx.createOscillator(),gain=ctx.createGain(),vibrato=ctx.createOscillator(),depth=ctx.createGain();
   osc.type=n===0?"triangle":"sine";
   osc.frequency.setValueAtTime(root*ratio*.82,start);
   osc.frequency.exponentialRampToValueAtTime(root*ratio,start+.13);
   osc.frequency.exponentialRampToValueAtTime(root*ratio*.995,stop);
   vibrato.frequency.value=5.3;depth.gain.value=2+n;
   vibrato.connect(depth).connect(osc.detune);
   gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.10/(1+n*.7),start+.095);
   gain.gain.exponentialRampToValueAtTime(.0001,stop);
   osc.connect(gain);gain.connect(master);gain.connect(room);
   osc.onended=()=>{osc.disconnect();gain.disconnect();vibrato.disconnect();depth.disconnect();};
   vibrato.start(start);osc.start(start);vibrato.stop(stop);osc.stop(stop);
  }
 }
 function foley(type,pan=-.68){
  // "air" era una brisa sintética: la lluvia de fondo ya hace ese papel.
  if(!enabled||ctx.state!=="running"||type==="air")return;
  if(type!=="escribir"&&buffers[type]){sample(type,.8,pan*.5);return;}
  const cue=CUES[type];
  if(cue&&buffers[cue[0]]){
   const opts={...cue[2]};if(type==="knock")opts.rate=.94+Math.random()*.12;
   sample(cue[0],cue[1],pan*.6,opts);
   if(type==="relay")sample("squelch",.5,pan*.6);
   return;
  }
  switch(type){
   case "knock":tone(213,75,.29,.19,pan);tone(697,621,.073,.14,pan);hiss(1200,1,.23,.075,pan);break;
   case "wheel":hiss(570,.9,.15,.75,pan);tone(930,760,.035,.52,pan,"triangle");break;
   case "water":tone(780,246,.13,.24,pan);hiss(1200,.4,.12,.4,pan);break;
   case "paper":hiss(2260,1.3,.27,.29,pan);tone(130,90,.028,.36,pan,"sawtooth");break;
   case "escribir":if(!sample("escribir",.95,pan*.3)){hiss(2260,1.3,.27,.29,pan);tone(130,90,.028,.36,pan,"sawtooth");}break;
   case "phone":tone(443,445,.07,.65,pan);tone(520,518,.055,.62,pan);break;
   case "breath":hiss(370,1.7,.17,1.2,pan);hiss(880,1.9,.08,.85,pan);break;
   case "relay":tone(173,112,.11,.27,pan,"triangle");hiss(770,.9,.14,.16,pan);break;
   case "tape":hiss(2550,.45,.085,1.1,pan);tone(248,183,.064,.72,pan,"triangle");break;
   case "drag":hiss(420,1.3,.21,.85,pan);tone(134,52,.11,.86,pan,"triangle");break;
   case "air":hiss(660,1.8,.21,.95,pan);break;
   default:tone(1375,1310,.07,.36,pan);tone(327,290,.12,.24,pan);hiss(1720,.8,.18,.1,pan);
  }
 }
 function delay(ms,fn){timers.push(setTimeout(fn,ms));}
 function strike(text,pan){kick=performance.now();foley("knock",pan);if(caption)caption.textContent=text;if(pulseLamp)pulseLamp.animate?.([{opacity:1},{opacity:.2}],{duration:260});}
 function pattern(taps,label,side,after){
  for(const [i,ms] of taps.entries())delay(ms,()=>strike(label+" · "+(i+1),side));
  if(after)delay(taps.at(-1)+520,after);
 }
 function clear(){timers.forEach(clearTimeout);timers=[];}
 function stopEcho(){echoes.forEach(clearTimeout);echoes=[];}
 function distant(taps,onBeat,pans=[]){stopEcho();for(const [i,ms] of taps.entries())echoes.push(setTimeout(()=>{foley("knock",pans[i]??.85);onBeat(i);},ms+550));}
 function stop(){clear();cancelAnimationFrame(animation);animation=0;canvas=null;caption=null;pulseLamp=null;}
 function listen(useEcho,taps,clue){
  clear();travel=0;sourceTime=performance.now();foley(kind);
  caption.textContent=clue;
  delay(1700,()=>pattern(useEcho?taps:[0,280,1170],useEcho?"Golpe junto a vuestra silla":"Golpe en el sótano",useEcho?.82:-.8,()=>{
   caption.textContent=useEcho?"La misma pausa. Esta vez viene de este lado de la puerta.":"Silencio en la línea. La rueda queda a la altura de la mirilla.";
  }));
 }
 function touch(){clear();travel=Math.min(4,travel+1);strike("Tu golpe en la chapa",.05);}
 function answer(taps){clear();caption.textContent="El relé se cierra. Algo rueda hacia el puesto.";delay(750,()=>{foley("wheel",.7);pattern(taps,"Respuesta detrás de la silla",.82,()=>caption.textContent="Quien está dentro ya conoce vuestra llamada.");});}
 function paint(now){
  if(!canvas)return;
  const w=720,h=300,c=canvas.getContext("2d"),t=reduced?2:(now-sourceTime)/1000;
  if(!c)return;
  const target=Math.min(.93,.11+.065*Math.min(t,5)+travel*.115);
  paint.position+=(target-paint.position)*.055;
  const near=paint.position,hit=reduced?0:Math.max(0,1-(now-kick)/260);
  c.fillStyle="#090e0e";c.fillRect(0,0,w,h);
  const glow=c.createRadialGradient(365,114,5,365,114,365);glow.addColorStop(0,"#728579");glow.addColorStop(.38,"#3e4c45");glow.addColorStop(1,"#101917");c.fillStyle=glow;c.fillRect(0,0,w,h);
  const line=(x,y,X,Y,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();};
  const poly=(points,color)=>{c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
  c.fillStyle="#27342f";c.fillRect(314,67,95,83);c.fillStyle="#12201c";c.fillRect(322,76,77,73);
  for(let i=0;i<7;i++){const z=(i+1)/7,dx=53+345*z*z,dy=40+97*z*z;
   line(360-dx,111-dy,360-dx,141+dy,"#252e28",2+2*z);line(360+dx,111-dy,360+dx,141+dy,"#222b26",2+2*z);
   line(360-dx,141+dy,360+dx,141+dy,"#73837538");}
  for(const x of [-570,-196,0,720,925,1260])line(360,126,x,300,"#78928438",1);
  for(const dx of [0,1]){const a=dx?720:0,b=dx?402:318;line(a,210,b,124,"#929b8860",5);line(a,219,b,126,"#1c251e",3);}
  for(let i=0;i<4;i++){const z=i/3,x=351-z*41,y=83-z*z*88;c.fillStyle="#b6c3a8";c.fillRect(x,y,14+z*74,1+z*4);}
  // An iron bed and both eccentric casters move in perspective under the inspection lamp.
  const scale=.22+near*.92,x=363-42*near,y=142+112*near;
  c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(reduced?0:Math.sin(t*4)*.008);
  c.fillStyle="#10161188";c.beginPath();c.ellipse(0,4,88,12,0,0,7);c.fill();
  for(const ax of [-58,57]){line(ax,-28,ax,0,"#222e26",5);c.strokeStyle="#0b110e";c.lineWidth=5;c.beginPath();c.arc(ax,0,8,0,7);c.stroke();line(ax,0,ax+Math.cos(t*2.6)*6,Math.sin(t*2.6)*6,"#a0ab97",2);}
  poly([[-73,-42],[-30,-54],[52,-51],[74,-36],[65,-23],[-70,-27]],"#606e5e");
  poly([[-72,-42],[-52,-48],[-38,-61],[-18,-64],[-5,-53],[26,-48],[55,-48],[71,-36],[36,-32],[-4,-38],[-39,-33]],"#b7c0aa");
  for(const ax of [-72,70])line(ax,-13,ax,-62,"#303d33",5);
  line(-72,-59,70,-59,"#909c86",3);line(-72,-26,70,-26,"#313e34",5);
  c.fillStyle="#9f4032";c.fillRect(-17,-43,32,18);c.fillStyle="#e5dac2";c.font="bold 14px monospace";c.fillText("04",-10,-29);c.restore();
  for(let i=0;i<16;i++){const a=(i*127.7+17)%w,b=(i*31+t*(49+i*2))%h;line(a,b,a-1,b+3,"#b1c2b148");}
  if(kind==="water"){
   const level=232-Math.min(t,9)*1.5-travel*3;c.fillStyle="#283c38b8";c.fillRect(0,level,w,h-level);
   for(let i=0;i<9;i++){const x=80+(i*107)%548,y=level+7+(i*23)%43,rad=(t*12+i*5)%31;c.strokeStyle="rgba(181,198,176,"+(.42*(1-rad/32))+")";c.lineWidth=1;c.beginPath();c.ellipse(x,y,3+rad,1+rad*.12,0,0,7);c.stroke();}
  }else if(kind==="paper"){
   c.save();c.translate(239,116);c.rotate(-.16+Math.sin(t*2)*.055+hit*.13);poly([[-22,-2],[21,0],[18,48],[-19,50]],"#9f9f83");
   c.fillStyle="#4a5140";c.font="bold 8px monospace";c.fillText("ARCHIVO",-17,10);for(let i=0;i<5;i++)line(-15,14+i*5,12-i,14+i*5,"#646c57");c.restore();
  }else if(kind==="phone"||kind==="metal"){
   c.save();c.translate(491,0);c.rotate(Math.sin(t*1.5)*.035+hit*.065);line(0,0,0,118,"#242e29",3);
   if(kind==="phone"){c.strokeStyle="#18231e";c.lineWidth=10;c.beginPath();c.arc(0,132,21,3.4,6.0);c.stroke();c.fillStyle="#445143";c.fillRect(-22,119,12,13);c.fillRect(10,117,12,13);}
   else{c.strokeStyle="#a69c71";c.lineWidth=3;c.beginPath();c.arc(0,127,7,0,7);c.stroke();line(0,133,0,153,"#a69c71",4);line(0,148,7,148,"#a69c71",3);}c.restore();
  }else if(kind==="air"){
   const mist=c.createRadialGradient(474,143,3,474,143,88);mist.addColorStop(0,"rgba(187,199,177,"+(.13+.12*Math.sin(t*1.7))+")");mist.addColorStop(1,"transparent");c.fillStyle=mist;c.fillRect(380,50,180,190);
  }
  c.fillStyle="#141c1780";for(let j=1;j<h;j+=4)c.fillRect(0,j,w,1);
  const door=Math.max(16,106-64*Math.min(t/2,1)-travel*6);c.fillStyle="#101611";c.fillRect(0,0,door,h);c.fillRect(w-door,0,door,h);
  line(door,0,door,h,"#6c7767",3);line(w-door,0,w-door,h,"#6c7767",3);
  const dist=Math.hypot(beam.x-mark.x,beam.y-mark.y);
  const light=c.createRadialGradient(beam.x,beam.y,8,beam.x,beam.y,108);light.addColorStop(0,"#e6e1b233");light.addColorStop(1,"#080b0c64");c.fillStyle=light;c.fillRect(0,0,w,h);
  c.save();c.translate(mark.x,mark.y);c.rotate(-.09);
  if(dist<60||found){c.font="bold 17px monospace";c.textAlign="center";c.fillStyle="#d6d3ac";c.fillText(inscription,0,0);}
  else{c.fillStyle="#c4c7a5";c.fillRect(-4,0,8,1);c.fillRect(0,-3,1,7);}
  c.restore();
  if(hit){c.fillStyle="rgba(188,202,173,"+(hit*.09)+")";c.fillRect(0,0,w,h);}
  animation=requestAnimationFrame(paint);
 }
 function mount(el,status,lamp,event,known,claim){
  stop();canvas=el;caption=status;pulseLamp=lamp;kind=event.sound;inscription=event.inscription;
  beam={x:360,y:150};mark={x:152+(event.id*163)%400,y:70+(event.id*37)%146};found=known;onFind=claim;
  function move(x,y){beam={x:Math.max(0,Math.min(720,x)),y:Math.max(0,Math.min(300,y))};
   if(!found&&Math.hypot(beam.x-mark.x,beam.y-mark.y)<44){found=true;onFind();foley("metal",-.2);}
  }
  function point(e){const r=el.getBoundingClientRect();move((e.clientX-r.left)*720/r.width,(e.clientY-r.top)*300/r.height);}
  el.onpointerdown=point;el.onpointermove=point;
  el.onkeydown=e=>{const v={ArrowLeft:[-18,0],ArrowRight:[18,0],ArrowUp:[0,-18],ArrowDown:[0,18]}[e.key];if(v){e.preventDefault();move(beam.x+v[0],beam.y+v[1]);}};
  reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;sourceTime=performance.now();travel=0;paint.position=.1;animation=requestAnimationFrame(paint);
 }
 return {enable,foley,play,hush,has:k=>!!buffers[k],choice,mount,listen,stop,touch,answer,distant,stopEcho};
})();
