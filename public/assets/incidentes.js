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
   if (typeof Vaho !== "undefined") Vaho.clear("incidente");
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
     if (audio.active()) { const b = Interfono.breathe({count: 1, vol: .3, pan, dist: .5, behind: true, wet: false}); if (b) sources.push(b); }
     // Alguien respira contra la pantalla: se empaña entera y asoma algo escrito que no se lee.
     if (typeof Vaho !== "undefined") Vaho.show({dur: 4600, who: "incidente"});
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
     // Alguien al otro lado de la extensión: se oye que habla, no qué dice.
     after(450, () => {
      if (!audio.active()) return;
      const voice = Interfono.murmur({voice: "nina", line: "celular", dur: 1.1, vol: .26, pan, dist: .5, wet: false});
      if (voice) sources.push(voice);
     });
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

  // Mamá habla y el celular se apaga. No se rompe aquí: el daño queda en la pantalla del juego
  // (ver «Pantalla dañada» en solo.js), en líneas blancas y negras que crecen con las rondas.
  function breakPhone(target, finish) {
   stop();
   const blackout = document.getElementById("blackout");
   const back = document.getElementById("backToDesk");
   blackout.dataset.stage = "listen";
   blackout.onclose = () => {
    stop();
    blackout.onclose = null;
    finish();
   };
   // Nada de botones con texto: el celular está muerto. Si lo tocas (como haría cualquiera)
   // se despierta; si no, vuelve solo al rato. La luz de fondo parpadea y el escritorio reaparece.
   const wake = () => {
    if (blackout.dataset.stage === "wake") return;
    blackout.dataset.stage = "wake";
    after(reduced ? 150 : 1250, () => blackout.close());
   };
   back.onclick = () => { if (blackout.dataset.stage === "return") wake(); };
   blackout.showModal();
   changing = true;
   // Mamá habla, pero por el parlante roto no se le entiende: se adivina que es ella, no lo que dice.
   if (audio.active()) {
    const voice = Interfono.murmur({voice: "mujer", line: "celular", dur: 3.1, vol: .2, pan: .3, dist: .7, up: -.3});
    if (voice) sources.push(voice);
   }
   after(2520, () => cue("estatica", .22, 0, {dur: .5, wet: false}, "relay"));
   after(3170, () => {
    blackout.dataset.stage = "off";
    audio.mix(0, .018);
   });
   after(reduced ? 3780 : 4510, () => { blackout.dataset.stage = "return"; });
   after(reduced ? 6500 : 8800, wake);
  }
  function answerRadio() {
   if (audio.active()) volume("sube");
  }
  return {stop, schedule, breakPhone, answerRadio};
 }
 return {plan, levels, create};
})();
if(typeof module !== "undefined") module.exports = Incidentes;
