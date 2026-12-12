"use strict";
// The intercom is both a sound instrument and a view into the service lift.
const Interfono = (() => {
 let ctx, master, dull, noise, room, rain, enabled=false;
 // Ganancia general: +4 dB sobre el nivel antiguo (0,72) para compensar distancias y filtros 3D.
 // El compresor de salida evita que sature.
 const LEVEL=.72*1.585;
 const live=new Set();
 // Todo lo que suena queda anotado hasta que termina: silence() lo corta de una vez (al salir del juego).
 function track(h,seconds){if(!h)return h;live.add(h);setTimeout(()=>live.delete(h),(seconds+1)*1000);return h;}
 function silence(){for(const h of live)try{h.stop();}catch{}live.clear();}
 let animation=0, timers=[], echoes=[], kick=0, travel=0, sourceTime=0;
 let canvas, caption, pulseLamp, reduced=false, kind="metal";
 let beam, mark, found, inscription, onFind;
 // Grabaciones CC0 y la nota de voz sintética. foley() cubre los efectos mientras se cargan.
 const samples={escribir:"assets/lapiz-escribiendo.mp3",nota:"assets/sonidos/nota.wav"}, buffers={};
 for(const k of ["telefono","estatica","squelch","vibrar","maullido","bufido","ronroneo","lluvia","trueno","golpe","golpes",
  "reja","pasos","arrastre","ruedas","goteo","desague","papel","pagina","cinta","exterior","cajon","fluorescente",
  "chispas","latido","campana","ascensor","cafetera","portazo","descolgar","colgar","organo","whoosh"])samples[k]="assets/sonidos/"+k+".mp3";
 // Cada señal de las cartas usa una grabación; el sintetizador queda de respaldo.
 const CUES={knock:["golpe",.95],wheel:["ruedas",.7],water:["goteo",.75,{dur:4}],paper:["papel",.75],phone:["descolgar",.9],
tape:["cinta",.45,{dur:2.5}],drag:["arrastre",.8],relay:["estatica",.4,{dur:1.3}],metal:["golpe",.55,{rate:1.25}]};
 let thunder=0;
 function init(context,output){
  if(ctx)return;
  ctx=context;master=ctx.createGain();master.gain.value=LEVEL;
  const limit=ctx.createDynamicsCompressor();limit.threshold.value=-17;limit.ratio.value=6;
  dull=ctx.createBiquadFilter();dull.type="lowpass";dull.frequency.value=20000;
  master.connect(dull).connect(limit).connect(output || ctx.destination);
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
 // ── Espacio 3D ─────────────────────────────────────────
 // Cada sonido tiene un lugar alrededor del celador: pan (-1 izquierda … 1 derecha), dist en metros,
 // up (altura: + techo, − piso/sótano) y behind (a la espalda). Con audífonos, el HRTF lo ubica de verdad.
 // to/toDist/toUp/toBehind mueven la fuente durante travel segundos (un carrito que pasa, pasos que se acercan).
 function where(pan=0,dist=1,up=0,behind=false){
  const a=Math.max(-1,Math.min(1,pan))*Math.PI/2;
  return [Math.sin(a)*dist,up,(behind?1:-1)*Math.cos(a)*dist];
 }
 function setPos(p,[x,y,z],t,ramp){
  if(p.positionX){
   for(const [param,v] of [[p.positionX,x],[p.positionY,y],[p.positionZ,z]])ramp?param.linearRampToValueAtTime(v,t):param.setValueAtTime(v,t);
  }else p.setPosition(x,y,z);
 }
 function place(pan=0,o={},t=ctx.currentTime,length=2){
  const dist=Math.max(.2,o.dist??1),p=ctx.createPanner();
  p.panningModel="HRTF";p.distanceModel="inverse";p.refDistance=Math.min(1,dist);p.rolloffFactor=.75;p.maxDistance=60;
  setPos(p,where(pan,dist,o.up||0,o.behind),t);
  const far=Math.max(dist,o.toDist||0);
  if(o.to!==undefined||o.toDist!==undefined||o.toUp!==undefined){
   // Se mueve en arco: los pasos rodean al jugador en vez de atravesarle la cabeza.
   const travel=o.travel||length,steps=14;
   for(let i=1;i<=steps;i++){
    const k=i/steps,mix=(a,b)=>a+(b-a)*k;
    setPos(p,where(mix(pan,o.to??pan),mix(dist,o.toDist??dist),mix(o.up||0,o.toUp??(o.up||0)),k<.5?o.behind:(o.toBehind??o.behind)),t+travel*k,true);
   }
  }
  // El aire se come los agudos de lo que está lejos; la cabeza tapa lo que viene de atrás;
  // el piso y las paredes dejan pasar solo los graves (muro: detrás de un vidrio o una puerta).
  const air=ctx.createBiquadFilter();air.type="lowpass";
  let cutoff=far>1.3?Math.max(1400,19000*Math.exp(-(far-1)*.22)):20000;
  if(o.behind)cutoff=Math.min(cutoff,4200);
  if((o.up||0)<-.6)cutoff=Math.min(cutoff,1700);
  if(o.muro)cutoff=Math.min(cutoff,850);
  air.frequency.value=cutoff;air.Q.value=.5;
  p.connect(air);
  // Lo que está arriba suena un poco más brillante; ayuda a ubicar el techo.
  const lift=ctx.createBiquadFilter();lift.type="highshelf";lift.frequency.value=5000;lift.gain.value=(o.up||0)>.8?4:0;
  air.connect(lift);
  return {input:p,output:lift,far,hidden:!!o.muro||(o.up||0)<-.6,nodes:[p,air,lift]};
 }
 // Conecta una fuente con su lugar: seco al master y, según la distancia, más eco de sala.
 function route(node,pan,o,t,length,wet=true){
  const spot=place(pan,o,t,length);
  node.connect(spot.input);spot.output.connect(master);
  const nodes=[...spot.nodes];
  // Lo cercano llega casi seco (se ubica mejor); lo lejano o tapado llega con más sala.
  if(wet){const send=ctx.createGain();send.gain.value=Math.min(2.4,(spot.far<=1.1?.3:.45+spot.far*.3)+(spot.hidden?.6:0));spot.output.connect(send).connect(room);nodes.push(send);}
  return ()=>nodes.forEach(n=>n.disconnect());
 }
 // Reproduce una grabación en su lugar. Devuelve la fuente para poder cortarla, o null si aún no cargó.
 function sample(type,vol,pan,{rate=1,dur,at=0,wet=true,...pos}={}){
  const buf=buffers[type];if(!buf||!ctx)return null;
  const t=ctx.currentTime+at,src=ctx.createBufferSource(),g=ctx.createGain();
  src.buffer=buf;src.playbackRate.value=rate;g.gain.value=vol;
  src.connect(g);const free=route(g,pan,pos,t,dur||buf.duration/rate,wet);
  src.onended=()=>{src.disconnect();g.disconnect();free();};
  if(dur&&dur<buf.duration/rate){
   g.gain.setValueAtTime(vol,t+Math.max(0,dur-.12));g.gain.linearRampToValueAtTime(.0001,t+dur);
   src.start(t);src.stop(t+dur+.02);
  }else src.start(t);
  return track(src,at+(dur||buf.duration/rate));
 }
 function play(type,vol=.8,pan=0,opts){return enabled&&ctx?.state==="running"?sample(type,vol,pan,opts):null;}
 // ── Lluvia viva ────────────────────────────────────────
 // No es un bucle: tres capas (ventana izquierda, ventana derecha, techo) tocan trozos distintos de la
 // grabación con fundidos largos, a velocidades levemente distintas. Encima, la intensidad camina al azar,
 // hay ráfagas de viento que cruzan, goterones del canal y gotas sueltas contra el vidrio.
 let stormBase=1;
 const RAIN_LAYERS=[{pan:-1,dist:3.5,up:.6,vol:.55},{pan:1,dist:3.8,up:.4,vol:.5},{pan:0,dist:3,up:3,behind:true,vol:.4}];
 function startRain(){
  const t=ctx.currentTime,bus=ctx.createGain(),tone=ctx.createBiquadFilter();
  tone.type="lowpass";tone.frequency.value=7000;
  bus.gain.setValueAtTime(.0001,t);bus.gain.exponentialRampToValueAtTime(.3,t+2.5);
  bus.connect(tone).connect(master);
  const r={g:bus,level:.3,tone,real:!!buffers.lluvia,timers:[],sources:new Set(),layers:[],alive:true,intensity:1};
  rain=r;
  const later=(ms,fn)=>{const id=setTimeout(()=>{r.timers=r.timers.filter(x=>x!==id);if(r.alive)fn();},ms);r.timers.push(id);};
  const keep=src=>{r.sources.add(src);src.addEventListener("ended",()=>r.sources.delete(src));return src;};
  for(const L of RAIN_LAYERS){
   const g=ctx.createGain();g.gain.value=L.vol;
   const spot=place(L.pan,L,t);g.connect(spot.input);spot.output.connect(bus);
   const layer={g,vol:L.vol};r.layers.push(layer);
   if(r.real){
    // Un trozo de 7 a 15 s, cruzado con el siguiente durante 2,5 s.
    const grain=when=>{
     const buf=buffers.lluvia,fade=2.5,len=Math.min(buf.duration-.5,7+Math.random()*8),rate=.93+Math.random()*.14;
     const off=Math.random()*Math.max(0,buf.duration-len*rate),src=keep(ctx.createBufferSource()),env=ctx.createGain();
     src.buffer=buf;src.playbackRate.value=rate;
     env.gain.setValueAtTime(.0001,when);env.gain.linearRampToValueAtTime(1,when+fade);
     env.gain.setValueAtTime(1,when+len-fade);env.gain.linearRampToValueAtTime(.0001,when+len);
     src.connect(env).connect(g);src.onended=()=>{src.disconnect();env.disconnect();};
     src.start(when,off,len*rate);src.stop(when+len+.05);
     later(Math.max(0,(when+len-fade-ctx.currentTime-1.5)*1000),()=>grain(when+len-fade));
    };
    grain(t+Math.random()*.4);
   }else{
    const src=keep(ctx.createBufferSource()),f=ctx.createBiquadFilter();
    src.buffer=noise;src.loop=true;src.playbackRate.value=.9+Math.random()*.2;f.type="lowpass";f.frequency.value=1250;
    src.connect(f).connect(g);g.gain.value=L.vol*.11;layer.vol=L.vol*.11;src.start();
   }
  }
  // La intensidad no se queda quieta: amaina, arrecia, y cada capa va a su ritmo.
  const walk=()=>{
   if(!r.alive)return;
   const now=ctx.currentTime;
   r.intensity=Math.max(.45,Math.min(1.5,r.intensity+(Math.random()-.5)*.35+(stormBase-r.intensity)*.25));
   for(const layer of r.layers)layer.g.gain.setTargetAtTime(layer.vol*r.intensity*(.8+Math.random()*.4),now,1.6+Math.random()*2);
   r.tone.frequency.setTargetAtTime(3800+r.intensity*3600,now,2);
   later(2600+Math.random()*4200,walk);
  };
  walk();
  // Ráfaga: el viento cruza el edificio de un lado a otro y la lluvia golpea más fuerte un momento.
  const gust=()=>{
   if(!r.alive)return;
   if(ctx.state==="running"){
    const now=ctx.currentTime,len=4+Math.random()*4,src=keep(ctx.createBufferSource()),f=ctx.createBiquadFilter(),env=ctx.createGain();
    src.buffer=noise;src.loop=true;f.type="bandpass";f.Q.value=1.3;
    f.frequency.setValueAtTime(260,now);f.frequency.linearRampToValueAtTime(520+Math.random()*380,now+len*.45);f.frequency.linearRampToValueAtTime(240,now+len);
    env.gain.setValueAtTime(.0001,now);env.gain.exponentialRampToValueAtTime(.05+Math.random()*.05,now+len*.45);env.gain.exponentialRampToValueAtTime(.0001,now+len);
    const side=Math.random()<.5?-1:1;
    const spot=place(-.9*side,{dist:5,up:1,to:.9*side,toDist:5},now,len);
    src.connect(f).connect(env).connect(spot.input);spot.output.connect(bus);
    src.start(now);src.stop(now+len+.1);src.onended=()=>{src.disconnect();f.disconnect();env.disconnect();spot.nodes.forEach(n=>n.disconnect());};
    r.intensity=Math.min(1.5,r.intensity+.35);
   }
   later(18000+Math.random()*42000,gust);
  };
  later(9000+Math.random()*15000,gust);
  // Goterones del canal y gotas sueltas contra el vidrio, cada uno en un sitio distinto.
  const drip=()=>{
   if(!r.alive)return;
   // Una gotera en algún punto del edificio: cae dos o tres veces y calla.
   if(ctx.state==="running"){
    const where={dist:4+Math.random()*6,up:Math.random()*2-.6,behind:Math.random()<.5},pan=Math.random()*2-1,n=1+Math.floor(Math.random()*3);
    for(let i=0;i<n;i++)drop((.05+Math.random()*.05)*rain.g.gain.value/.3,pan,{...where,at:i*(.7+Math.random()*.5)});
   }
   later(6000+Math.random()*16000,drip);
  };
  later(5000,drip);
  const glass=()=>{
   if(!r.alive)return;
   if(ctx.state==="running"){
    const n=Math.random()<.5?0:Math.round(Math.random()*2*r.intensity),side=Math.random()<.5?-.9:.9;
    for(let i=0;i<n;i++)drop(.03+Math.random()*.03,side+(Math.random()-.5)*.15,{kind:"vidrio",dist:2.2,up:.3,at:Math.random()*1.5});
   }
   later(1800+Math.random()*2600,glass);
  };
  glass();
 }
 function stopRain(){
  if(!rain)return;
  const r=rain;rain=null;r.alive=false;
  r.timers.forEach(clearTimeout);
  const t=ctx.currentTime;r.g.gain.cancelScheduledValues(t);r.g.gain.setTargetAtTime(.0001,t,.08);
  setTimeout(()=>{for(const src of r.sources)try{src.stop();}catch{}r.g.disconnect();},400);
 }
 // Fuera del juego la tormenta se apaga; vuelve al entrar.
 function weather(on){if(!ctx||!enabled)return;if(on&&!rain)startRain();else if(!on)stopRain();}
 // La tormenta crece con la noche y los nervios (0.7 … 1.3).
 function storm(level){stormBase=Math.max(.6,Math.min(1.35,level));}
 // ── Voces que no se entienden ──────────────────────────
 // Habla de verdad, pero hecha pedazos: trozos de sílaba de una grabación, muchos al revés, en otro
 // orden y con otro tono. Sale por el parlante chico de un celular (sin graves ni agudos, saturado),
 // con cortes de señal y eco en la sala. Se reconoce quién habla; no qué dice.
 const VOICE_RATE={ortega:.76,hombre:.84,mujer:1,nina:1.2};
 const LINES={
  // level: el parlante del teléfono suena a la mitad de bajo que la radio, como un secreto.
  celular:{hp:750,lp:2500,peak:1500,drive:4.5,hiss:.008,cuts:.4,echo:.55,level:.45},
  radio:{hp:560,lp:2100,peak:1200,drive:4,hiss:.02,cuts:.5,echo:.45,level:.5},
  vieja:{hp:800,lp:1650,peak:1100,drive:5.5,hiss:.05,cuts:.65,echo:.4,level:.55},
  aire:{hp:160,lp:2200,peak:0,drive:1.3,hiss:0,cuts:0,echo:.6}
 };
 let speech=null;
 // Una sola vez: la grabación al revés y los tramos donde de verdad hay voz.
 function prepareSpeech(){
  const buf=buffers.nota;if(!buf)return null;
  if(speech?.buf===buf)return speech;
  const rev=ctx.createBuffer(buf.numberOfChannels,buf.length,buf.sampleRate);
  for(let ch=0;ch<buf.numberOfChannels;ch++){const a=buf.getChannelData(ch),b=rev.getChannelData(ch);for(let i=0;i<a.length;i++)b[i]=a[a.length-1-i];}
  const data=buf.getChannelData(0),frame=Math.floor(buf.sampleRate*.02),rms=[];
  for(let i=0;i+frame<data.length;i+=frame){let e=0;for(let j=i;j<i+frame;j++)e+=data[j]*data[j];rms.push(Math.sqrt(e/frame));}
  const top=Math.max(...rms),voiced=rms.map((v,i)=>v>top*.22?i*.02:-1).filter(x=>x>=0);
  speech={buf,rev,voiced,dur:buf.duration};
  return speech;
 }
 function shaper(drive){const c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;c[i]=Math.tanh(drive*x)/Math.tanh(drive);}return c;}
 // La cadena del parlante: banda estrecha, resonancia de parlante chico, saturación, cortes, siseo y eco.
 function speaker(line,vol,t0,end,pan,pos,wet){
  const L=LINES[line]||LINES.celular,nodes=[],sources=[],keep=n=>(nodes.push(n),n);
  const input=keep(ctx.createGain()),hp=keep(ctx.createBiquadFilter()),lp=keep(ctx.createBiquadFilter()),pk=keep(ctx.createBiquadFilter());
  const shape=keep(ctx.createWaveShaper()),cut=keep(ctx.createGain()),out=keep(ctx.createGain()),sum=keep(ctx.createGain());
  hp.type="highpass";hp.frequency.value=L.hp;hp.Q.value=.9;lp.type="lowpass";lp.frequency.value=L.lp;lp.Q.value=.9;
  pk.type="peaking";pk.frequency.value=L.peak||1000;pk.gain.value=L.peak?9:0;pk.Q.value=1.1;
  vol*=L.level||1;
  shape.curve=shaper(L.drive);out.gain.value=vol;
  input.connect(hp).connect(lp).connect(pk).connect(shape).connect(cut).connect(out).connect(sum);
  if(L.hiss){
   const s=keep(ctx.createBufferSource()),bp=keep(ctx.createBiquadFilter()),g=keep(ctx.createGain());
   s.buffer=noise;s.loop=true;bp.type="bandpass";bp.frequency.value=1900;bp.Q.value=.6;g.gain.value=L.hiss;
   s.connect(bp).connect(g).connect(cut);sources.push(s);
  }
  // Eco: la voz rebota en las paredes del puesto y se apaga.
  const d=keep(ctx.createDelay(1)),fb=keep(ctx.createGain()),dl=keep(ctx.createBiquadFilter()),eg=keep(ctx.createGain());
  d.delayTime.value=.19+Math.random()*.06;fb.gain.value=.38;dl.type="lowpass";dl.frequency.value=1500;eg.gain.value=L.echo;
  out.connect(d).connect(dl).connect(fb).connect(d);dl.connect(eg).connect(sum);
  if(L.cuts)for(let c=t0+.3;c<end;c+=.4+Math.random()*1)if(Math.random()<L.cuts){
   const len=.04+Math.random()*.16;cut.gain.setValueAtTime(1,c);cut.gain.linearRampToValueAtTime(.03,c+.008);cut.gain.setValueAtTime(.03,c+len);cut.gain.linearRampToValueAtTime(1,c+len+.008);
  }
  const free=route(sum,pan,pos,t0,end-t0,wet);
  for(const s of sources){s.start(t0);s.stop(end+.05);}
  out.gain.setValueAtTime(vol,end-.06);out.gain.linearRampToValueAtTime(.0001,end);
  setTimeout(()=>{nodes.forEach(n=>n.disconnect());free();},(end-ctx.currentTime+2.5)*1000);
  return {input,sources};
 }
 function murmur({voice="hombre",line="celular",dur=3,vol=.2,pan=0,at=0,wet=true,...pos}={}){
  if(!enabled||!ctx||ctx.state!=="running")return null;
  if(voice==="susurro")return whisper({dur,vol,pan,at,wet,...pos});
  const sp=prepareSpeech();if(!sp)return null;
  const t0=ctx.currentTime+at,end=t0+dur,rate=VOICE_RATE[voice]||.85;
  const chain=speaker(line,vol*.28,t0,end,pan,pos,wet),grains=[];
  let t=t0+.05;
  while(t<end-.15){
   const phrase=Math.min(end-.05,t+.8+Math.random()*1.6);
   while(t<phrase-.08){
    const len=.08+Math.random()*.16,r=rate*(.95+Math.random()*.1),back=Math.random()<.6;
    let off=sp.voiced[Math.floor(Math.random()*sp.voiced.length)];
    off=Math.min(off,sp.dur-len*r-.01);if(back)off=Math.max(0,sp.dur-off-len*r);
    const s=ctx.createBufferSource(),e=ctx.createGain();
    s.buffer=back?sp.rev:sp.buf;s.playbackRate.value=r;
    e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.7+Math.random()*.3,t+.012);
    e.gain.setValueAtTime(.7,t+len-.016);e.gain.linearRampToValueAtTime(0,t+len);
    s.connect(e).connect(chain.input);s.start(t,off,len*r+.02);
    s.onended=()=>{s.disconnect();e.disconnect();};grains.push(s);
    t+=len-.008;
   }
   t+=.2+Math.random()*.5;
  }
  const all=[...grains,...chain.sources];
  return track({stop(){for(const x of all)try{x.stop();}catch{}}},at+dur+2);
 }
 // Susurro: aire con forma de sílabas, sin tono. Corto, pegado a la oreja.
 function whisper({dur=1.2,vol=.3,pan=0,at=0,wet=false,...pos}){
  const t0=ctx.currentTime+at,end=t0+dur,src=ctx.createBufferSource(),bus=ctx.createGain(),nodes=[src,bus];
  src.buffer=noise;src.loop=true;bus.gain.value=.0001;
  const fs=[[650,4],[1700,6],[3300,5]].map(([f,q])=>{const b=ctx.createBiquadFilter();b.type="bandpass";b.frequency.value=f;b.Q.value=q;src.connect(b);b.connect(bus);nodes.push(b);return b;});
  const free=route(bus,pan,pos,t0,dur,wet);
  for(let t=t0+.03;t<end-.1;){
   const len=.07+Math.random()*.1;
   fs[0].frequency.setTargetAtTime(400+Math.random()*500,t,.02);fs[1].frequency.setTargetAtTime(1000+Math.random()*1400,t,.02);
   bus.gain.setTargetAtTime(vol*(.6+Math.random()*.4),t,.012);bus.gain.setTargetAtTime(vol*.12,t+len*.7,.015);
   t+=len+(Math.random()<.25?.12:.02);
  }
  bus.gain.setTargetAtTime(.0001,end-.08,.02);
  src.start(t0);src.stop(end+.05);src.onended=()=>{nodes.forEach(n=>n.disconnect());free();};
  return track({stop(){try{src.stop();}catch{}}},at+dur);
 }
 // Respiración de un adulto, lenta y pesada: inhala, pausa, exhala. Nada de jadeos.
 // line:"celular" la pasa por el parlante del teléfono.
 function breathe({count=2,vol=.2,pan=0,at=0,pace=1,line,wet=true,...pos}={}){
  if(!enabled||!ctx||ctx.state!=="running")return null;
  const t0=ctx.currentTime+at,src=ctx.createBufferSource(),env=ctx.createGain(),f1=ctx.createBiquadFilter(),f2=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter();
  src.buffer=noise;src.loop=true;env.gain.value=.0001;
  f1.type="bandpass";f1.Q.value=1.1;f1.frequency.value=700;f2.type="bandpass";f2.Q.value=1.6;f2.frequency.value=1600;lp.type="lowpass";lp.frequency.value=2600;
  const g2=ctx.createGain();g2.gain.value=.45;
  src.connect(f1).connect(env);src.connect(f2).connect(g2).connect(env);env.connect(lp);
  let t=t0;
  for(let i=0;i<count;i++){
   const inh=(1+Math.random()*.3)/pace,exh=(1.3+Math.random()*.4)/pace,v=vol*3.2*(.85+Math.random()*.3);
   f1.frequency.setValueAtTime(950,t);env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(v*.55,t+inh*.8);env.gain.linearRampToValueAtTime(.0001,t+inh);
   t+=inh+.18/pace;
   f1.frequency.setValueAtTime(620,t);env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(v,t+.18);env.gain.exponentialRampToValueAtTime(.0001,t+exh);
   t+=exh+(.5+Math.random()*.5)/pace;
  }
  const end=t;
  let free;
  if(line){const chain=speaker(line,.1,t0,end,pan,pos,wet);lp.connect(chain.input);free=()=>{};}
  else free=route(lp,pan,pos,t0,end-t0,wet);
  src.start(t0);src.stop(end+.05);
  src.onended=()=>{[src,env,f1,f2,g2,lp].forEach(n=>n.disconnect());free();};
  return track({stop(){try{src.stop();}catch{}}},end-ctx.currentTime);
 }
 // Una gota de verdad: al caer en agua atrapa una burbuja que resuena y sube de tono en milisegundos.
 // kind "agua" (charco, balde), "vidrio" (contra la ventana), "piel" (en la nuca: sin burbuja, solo el golpe frío).
 function drop(vol=.2,pan=0,{kind="agua",at=0,wet=true,...pos}={}){
  if(!enabled||!ctx||ctx.state!=="running")return null;
  const t=ctx.currentTime+at,bus=ctx.createGain(),nodes=[bus];bus.gain.value=vol;
  const free=route(bus,pan,pos,t,.4,wet);
  const tick=ctx.createBufferSource(),tf=ctx.createBiquadFilter(),tg=ctx.createGain();
  tick.buffer=noise;tf.type=kind==="piel"?"lowpass":"bandpass";tf.frequency.value=kind==="piel"?900:kind==="vidrio"?3200:2400;tf.Q.value=1.2;
  tg.gain.setValueAtTime(.0001,t);tg.gain.exponentialRampToValueAtTime(kind==="piel"?.9:kind==="vidrio"?.5:.25,t+.0015);tg.gain.exponentialRampToValueAtTime(.0001,t+(kind==="piel"?.05:.018));
  tick.connect(tf).connect(tg).connect(bus);tick.start(t,Math.random()*1.5,.06);nodes.push(tick,tf,tg);
  if(kind==="agua"){
   const o=ctx.createOscillator(),og=ctx.createGain(),f=900+Math.random()*1500,decay=.05+Math.random()*.05;
   o.frequency.setValueAtTime(f,t+.002);o.frequency.exponentialRampToValueAtTime(f*(1.6+Math.random()*.6),t+decay);
   og.gain.setValueAtTime(.0001,t+.002);og.gain.exponentialRampToValueAtTime(.6,t+.004);og.gain.exponentialRampToValueAtTime(.0001,t+decay+.02);
   o.connect(og).connect(bus);o.start(t);o.stop(t+decay+.05);nodes.push(o,og);
  }
  setTimeout(()=>{nodes.forEach(n=>n.disconnect());free();},(at+1.2)*1000);
  return track({stop(){try{tick.stop();}catch{}}},at+.5);
 }
 // Frascos de vidrio que tintinean en un carrito.
 function glass(vol=.05,pan=0,pos={}){
  if(!enabled||!ctx||ctx.state!=="running")return null;
  const t0=ctx.currentTime,bus=ctx.createGain();bus.gain.value=vol;
  const free=route(bus,pan,pos,t0,pos.travel||2.5);
  const oscs=[];
  for(let i=0;i<9;i++){
   const at=t0+Math.random()*(pos.travel||2.2),o=ctx.createOscillator(),e=ctx.createGain(),f=2400+Math.random()*2600;
   o.frequency.value=f;e.gain.setValueAtTime(.0001,at);e.gain.exponentialRampToValueAtTime(.5,at+.003);e.gain.exponentialRampToValueAtTime(.0001,at+.35);
   o.connect(e).connect(bus);o.start(at);o.stop(at+.4);oscs.push(o);o.onended=()=>{o.disconnect();e.disconnect();};
  }
  setTimeout(()=>{bus.disconnect();free();},((pos.travel||2.5)+.6)*1000);
  return track({stop(){oscs.forEach(o=>{try{o.stop();}catch{}});}},(pos.travel||2.5)+.5);
 }
 // Lluvia que cae sobre algo de tela, en un solo punto del patio.
 function patter(dur=5,vol=.05,pan=0,pos={}){
  if(!enabled||!ctx||ctx.state!=="running")return null;
  const t0=ctx.currentTime,bus=ctx.createGain(),srcs=[];bus.gain.setValueAtTime(.0001,t0);
  bus.gain.linearRampToValueAtTime(vol,t0+1.2);bus.gain.setValueAtTime(vol,t0+dur-1);bus.gain.linearRampToValueAtTime(.0001,t0+dur);
  const free=route(bus,pan,pos,t0,dur);
  for(let at=t0;at<t0+dur;at+=.012+Math.random()*.03){
   const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),e=ctx.createGain();
   s.buffer=noise;f.type="bandpass";f.frequency.value=700+Math.random()*700;f.Q.value=3;
   e.gain.setValueAtTime(.0001,at);e.gain.exponentialRampToValueAtTime(.4+Math.random()*.6,at+.002);e.gain.exponentialRampToValueAtTime(.0001,at+.04);
   s.connect(f).connect(e).connect(bus);s.start(at,Math.random()*1.5,.05);srcs.push(s);s.onended=()=>{s.disconnect();f.disconnect();e.disconnect();};
  }
  setTimeout(()=>{bus.disconnect();free();},(dur+.5)*1000);
  return track({stop(){srcs.forEach(s=>{try{s.stop();}catch{}});}},dur);
 }
 // Todo se apaga como bajo el agua (la pastilla del carrito).
 function muffle(on,seconds=1.5){
  if(!ctx||!dull)return;
  const t=ctx.currentTime;dull.frequency.cancelScheduledValues(t);dull.frequency.setValueAtTime(dull.frequency.value,t);
  dull.frequency.setTargetAtTime(on?380:20000,t,seconds/3);
 }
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
  // El trueno rueda por el cielo: nace en un lado y se apaga en el otro.
  thunder=setTimeout(()=>{const from=Math.random()*1.6-.8;play("trueno",.42+Math.random()*.3,from,{rate:.85+Math.random()*.2,wet:false,dist:12,up:6,to:-from*.6,travel:5});if(rain)rain.intensity=Math.min(1.5,rain.intensity+.25);rumble();},45000+Math.random()*65000);
 }
 function enable(on,context,output){
  if(on)init(context,output);enabled=on;if(!ctx)return;
  master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(on?LEVEL:0,ctx.currentTime,.025);
  if(on&&!rain)startRain();
  else if(!on){stopRain();silence();}
  if(on)rumble();else clearTimeout(thunder);
 }
 function voice(src,filter,vol,duration,pan){
  const t=ctx.currentTime,g=ctx.createGain();
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);src.connect(filter).connect(g);const free=route(g,pan,{},t,duration);
  src.onended=()=>{src.disconnect();filter.disconnect();g.disconnect();free();};src.start(t);src.stop(t+duration+.02);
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
  if(type==="crt"){tone(7600,7400,.012,1.4,0);tone(95,38,.22,.16,0);hiss(3000,.7,.06,.08,0);return;}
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
   case "breath":breathe({count:2,vol:.16,pan,dist:1.5});break;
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
 return {enable,foley,play,hush,silence,weather,murmur,breathe,drop,glass,patter,muffle,storm,has:k=>!!buffers[k],choice,mount,listen,stop,touch,answer,distant,stopEcho};
})();
