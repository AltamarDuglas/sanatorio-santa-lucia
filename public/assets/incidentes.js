"use strict";
// Los momentos se sortean una vez por noche y viajan con el guardado.
const Incidentes = (() => {
 function plan(night, phoneSlot, random = Math.random) {
  const pick = list => list[Math.floor(random() * list.length)];
  const events = {};
  function place(slots, types) {
   const available = slots.filter(i => !events[i] && (night !== 1 || i !== phoneSlot));
   if (!available.length) return;
   const slot = pick(available);
   events[slot] = {
    type: pick(types), pan: random() < .5 ? -.88 : .88,
    delay: 950 + Math.floor(random() * 1750)
   };
  }
  if (night === 1) {
   place([1, 2], ["corte", "vaho"]);
   place([3, 5, 6], ["sube", "baja"]);
   place([9, 10], ["linea", "pasos"]);
  } else {
   place([1, 2, 3], ["pasos", "corte", "vaho"]);
   place([5, 6, 7], ["sube", "baja"]);
   place([9, 10], ["portazo", "linea", "vaho"]);
  }
  return events;
 }

 // Una subida parte de un silencio previo. El volumen elegido siempre es el techo.
 function levels(direction, volume) {
  const down = [1, .8, .59, .36, .14].map(ratio => Math.round(volume * ratio));
  return direction === "sube" ? down.reverse() : down;
 }

 // Una sola textura por avería. El recorte animado descubre las columnas dañadas.
 function paintFault(canvas) {
  const c = canvas?.getContext("2d");
  if (!c) return;
  const {width:w, height:h} = canvas;
  const colors = ["#d7e7d6", "#90d3a8", "#cc5592", "#7974be", "#c7b1ba"];
  c.fillStyle = "#060908";
  c.fillRect(0, 0, w, h);
  for (let x = 0; x < w;) {
   const band = 5 + Math.ceil(Math.random() * 78);
   const top = Math.random() < .5 ? 0 : Math.floor(Math.random()*h*.55);
   const brightness = .18 + Math.random() * .82;
   for (let j = x; j < x+band; j += 1+Math.floor(Math.random()*4)) {
    c.fillStyle = colors[Math.floor(Math.random()*colors.length)];
    c.globalAlpha = brightness * (.15 + Math.random()*.85);
    c.fillRect(j, top, Math.random() < .84 ? 1 : 3, h);
   }
   x += band;
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 42; i++) {
   const y = Math.floor(h * (.57 + (Math.random()-.5)*Math.random()*.21));
   c.fillStyle = i % 4 === 0 ? "#deffffaa" : "#040c1288";
   c.fillRect(0,y,w,1);
  }
  for (const [x,y,r] of [[.16,.82,.32],[.29,.53,.11],[.21,.38,.06],[.74,.18,.21],[.78,.33,.14]]) {
   const ink = c.createRadialGradient(w*x,h*y,0,w*x,h*y,h*r);
   ink.addColorStop(0,"#000");ink.addColorStop(.8,"#020203");
   ink.addColorStop(.95,"#110827da");ink.addColorStop(1,"#3b325600");
   c.fillStyle=ink;c.fillRect(0,0,w,h);
  }
 }

 // Cada efecto tiene el mismo tiempo de vida que la carta que lo inició.
 function create({reduced, blocked, save, audio, imageUrl}) {
  const surface = document.getElementById("disturbance");
  const preload = new Image();
  const pictures = {pasos: "g_ronda", linea: "n1_ines", portazo: "n5_4"};
  const nextRoom = ["n2_4","n3_11","n4_8","n5_4","n1_patrol"];
  let timers = [], sources = [], changing = false;
  const after = (ms, fn) => timers.push(setTimeout(fn, ms));
  function cue(name, vol, pan, options, fallback) {
   if (!audio.active()) return;
   const source = Interfono.play(name, vol, pan, options);
   if (source) sources.push(source);
   else if (fallback) Interfono.foley(fallback, pan);
  }
  function restore() {
   if (!changing) return;
   changing = false;
   audio.restore();
  }
  function stop() {
   timers.forEach(clearTimeout);
   timers = [];
   for (const source of sources) {
    try { source.stop(); } catch {}
   }
   sources = [];
   surface.hidden = true;
   surface.removeAttribute("data-type");
   restore();
  }
  function volume(type) {
   const steps = levels(type, audio.volume());
   changing = true;
   if (type === "sube") audio.mix(steps[0], .16);
   steps.forEach((level, i) => {
    after((type === "sube" ? 470 : 0) + [0, 200, 380, 565, 960][i], () => {
     if (!audio.active()) return;
     audio.mix(level, .025);
     audio.show(level);
     audio.click();
    });
   });
   after(2840, restore);
  }
  function reveal(type, picture, text, ms) {
   surface.style.backgroundImage = picture ? 'url("' + imageUrl(picture) + '")' : "";
   surface.textContent = text;
   surface.dataset.type = type;
   surface.hidden = false;
   after(ms, () => { surface.hidden = true; });
  }
  function start({type, pan}, night) {
   if (type === "sube" || type === "baja") {
    if (audio.active()) return volume(type);
    type = "corte";
   }
   switch (type) {
    case "corte":
     cue("estatica", .36, pan, {dur: .72}, "relay");
     reveal(type, nextRoom[night-1], "CAM 04", 950);
     break;
    case "vaho":
     cue("respiracion", .52, pan, {dur: 2.1, rate: .9}, "breath");
     reveal(type, null, "04", 2370);
     break;
    case "pasos":
     cue("pasos", .5, pan, {dur: 1.35}, "drag");
     after(1280, () => {
      cue("golpe", .64, -pan, {rate: .86}, "knock");
      reveal(type, pictures[type], "DETRÁS", 920);
     });
     break;
    case "linea":
     cue("descolgar", .6, -pan, {}, "phone");
     reveal(type, pictures[type], "EXT. 04", 1560);
     after(450, () => cue("ines", .28, pan, {dur: 1, wet: false}, "breath"));
     break;
    case "portazo":
     cue("portazo", .69, pan, {}, "knock");
     reveal(type, pictures[type], "−1", 1040);
     break;
   }
  }
  function schedule(s, v) {
   const event = s.incidents?.[s.slot];
   if (!event || event.done || v.scare || v.id === "relevo" || v.id === "n1_celular" || blocked()) return;
   const cut = event.type === "corte" || (!audio.active() && ["sube","baja"].includes(event.type));
   const picture = cut ? nextRoom[s.night-1] : pictures[event.type];
   if (picture) preload.src = imageUrl(picture);
   // Dejar que se oigan los tres golpes antes de interrumpir esta ronda.
   const lead = v.id === "n1_quiet" && s.flags.clave ? 1450 : 0;
   after(lead + event.delay, () => {
    if (blocked()) return;
    event.done = true;
    save();
    start(event, s.night);
   });
  }

  // El primer fallo nace en la pantalla fotografiada. El diálogo cubre después el juego.
  function breakPhone(target, finish) {
   stop();
   const blackout = document.getElementById("blackout");
   const back = document.getElementById("backToDesk");
   const align = () => {
    const rect = target.getBoundingClientRect();
    for (const key of ["left","top","width","height"]) {
     blackout.style.setProperty("--" + key, rect[key] + "px");
    }
   };
   paintFault(blackout.querySelector("canvas"));
   blackout.dataset.stage = "scratch";
   blackout.onclose = () => {
    window.removeEventListener("resize", align);
    stop();
    blackout.onclose = null;
    finish();
   };
   back.onclick = () => blackout.close();
   blackout.showModal();
   align();
   window.addEventListener("resize", align);
   changing = true;
   cue("nota", .82, 0, {wet: false}, "tape");
   after(1280, () => {
    blackout.dataset.stage = "fracture";
    cue("chispas", .26, .25, {dur: .4}, "relay");
   });
   after(2520, () => {
    blackout.dataset.stage = "broken";
    cue("estatica", .28, 0, {dur: .66, wet: false}, "relay");
   });
   after(3170, () => {
    blackout.dataset.stage = "off";
    audio.mix(0, .018);
   });
   after(reduced ? 3780 : 4510, () => { blackout.dataset.stage = "return"; });
  }
  function answerRadio() {
   if (audio.active()) volume("sube");
  }
  return {stop, schedule, breakPhone, answerRadio};
 }
 return {plan, levels, create};
})();
if(typeof module !== "undefined") module.exports = Incidentes;
