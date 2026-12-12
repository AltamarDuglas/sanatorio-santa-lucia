"use strict";
// Vaho sobre toda la pantalla, como aliento contra un vidrio.
// Es casi transparente: desenfoca un poco lo que hay detrás, tiene manchas desiguales y gotitas,
// y se evapora de los bordes hacia el centro. Al empañarse aparece una escritura hecha con el dedo
// (la grasa de la yema deja el vidrio limpio): se genera cada vez distinta y queda demasiado borrosa
// para leerse. La máscara se dibuja en un canvas a media resolución; el vaho es un div con
// backdrop-filter recortado por esa máscara.
const Vaho = (() => {
 if (typeof document === "undefined") return {show() {}, clear() {}};
 const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
 try { CSS.registerProperty({name: "--ev", syntax: "<percentage>", inherits: false, initialValue: "170%"}); } catch {}
 // «ESPERE» trazado a dedo (lienzo de 327 × 105).
 const ESPERE = [
  "M51 15 16 17Q15 56 13 86L49 84 M15 50 43 48",
  "M101 27C95 9 66 12 65 34S106 51 100 72Q91 96 61 77",
  "M116 91 119 20C163 9 167 60 119 55",
  "M205 19 170 22 167 92 202 89 M169 54 195 53",
  "M219 90 223 16C270 7 265 54 223 52L258 88",
  "M308 20 276 21 273 88 312 90 M275 52 303 49"
 ];
 let el = null, anim = null, owner = "", url = "", hideTimer = 0;

 function surface() {
  if (el) return el;
  el = document.createElement("div");
  el.id = "vaho";
  el.setAttribute("aria-hidden", "true");
  el.hidden = true;
  document.body.appendChild(el);
  return el;
 }
 const rnd = (a, b) => a + Math.random() * (b - a);

 // Curva suave que pasa por todos los puntos (Catmull-Rom).
 function spline(ctx, pts) {
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length - 1; i++) {
   const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
   ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
    p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
 }
 // Una palabra en cursiva inventada: subidas, lazos y jorobas que parecen letras y no lo son.
 function word(x, base, h, letters) {
  const pts = [[x, base - h * .15]], lows = [];
  for (let i = 0; i < letters; i++) {
   const w = h * rnd(.55, .9), kind = Math.random();
   if (kind < .22) { // asta alta con lazo (l, b, h)
    pts.push([x + w * .45, base - h * rnd(1.2, 1.6)], [x + w * .15, base - h * 1.1], [x + w * .3, base]);
   } else if (kind < .34) { // cola que baja (g, y)
    pts.push([x + w * .5, base - h * .55], [x + w * .55, base + h * rnd(.6, .9)], [x + w * .2, base + h * .5]);
   } else if (kind < .62) { // joroba doble (n, m)
    pts.push([x + w * .25, base - h * .55], [x + w * .45, base], [x + w * .7, base - h * .5]);
   } else { // ojo cerrado (e, o, a)
    pts.push([x + w * .65, base - h * .6], [x + w * .2, base - h * .45], [x + w * .45, base]);
   }
   lows.push([x + w * .45, base]);
   pts.push([x + w, base - h * rnd(.05, .25)]);
   x += w;
   for (const p of pts.slice(-4)) { p[0] += rnd(-h, h) * .08; p[1] += rnd(-h, h) * .1; }
  }
  return {pts, lows, end: x};
 }

 // Trazo de dedo: grueso, de bordes muy blandos. Sin ctx.filter (Safari) se apilan pasadas.
 function finger(ctx, draw, width, blur) {
  ctx.lineCap = ctx.lineJoin = "round";
  if ("filter" in ctx) {
   ctx.filter = `blur(${blur}px)`;
   ctx.lineWidth = width;
   ctx.beginPath(); draw(); ctx.stroke();
   ctx.filter = "none";
  } else {
   for (let k = 4; k >= 0; k--) {
    ctx.globalAlpha = .28;
    ctx.lineWidth = width * (1 + k * .45);
    ctx.beginPath(); draw(); ctx.stroke();
   }
   ctx.globalAlpha = 1;
  }
 }

 function paint(W, H, text) {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d"), m = Math.min(W, H);
  const cx = W * rnd(.38, .62), cy = H * rnd(.42, .62);

  // Aliento: denso en el centro, desigual, deshilachado hacia los bordes.
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .78);
  g.addColorStop(0, "rgba(0,0,0,.95)"); g.addColorStop(.55, "rgba(0,0,0,.7)"); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) {
   const x = rnd(0, W), y = rnd(0, H), r = m * rnd(.12, .45), b = ctx.createRadialGradient(x, y, 0, x, y, r);
   const clear = Math.random() < .45;
   b.addColorStop(0, `rgba(0,0,0,${rnd(.15, .4)})`); b.addColorStop(1, "rgba(0,0,0,0)");
   ctx.globalCompositeOperation = clear ? "destination-out" : "source-over";
   ctx.fillStyle = b; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Microgotas: puntitos más densos y poros más limpios.
  for (let i = 0; i < W * H / 260; i++) {
   ctx.globalCompositeOperation = Math.random() < .5 ? "destination-out" : "source-over";
   ctx.fillStyle = `rgba(0,0,0,${rnd(.15, .5)})`;
   ctx.beginPath(); ctx.arc(rnd(0, W), rnd(0, H), rnd(.4, 1.6), 0, 7); ctx.fill();
  }

  // Lo escrito con el dedo deja el vidrio limpio: se borra de la máscara.
  ctx.globalCompositeOperation = "destination-out";
  ctx.strokeStyle = ctx.fillStyle = "#000";
  const drips = [];
  if (text === "ESPERE") {
   const w = Math.min(W * .82, H * 1.6), s = w / 327, ox = (W - w) / 2 + rnd(-.03, .03) * W, oy = H * rnd(.3, .4);
   const a = rnd(-.08, -.02), mx = new DOMMatrix().translate(ox, oy).rotate(a * 57.3).scale(s), lw = 12 * s;
   for (const d of ESPERE) {
    const p = new Path2D();
    p.addPath(new Path2D(d), mx);
    ctx.lineCap = ctx.lineJoin = "round";
    if ("filter" in ctx) { ctx.filter = `blur(${lw * .75}px)`; ctx.lineWidth = lw; ctx.stroke(p); ctx.filter = "none"; }
    else { for (let k = 4; k >= 0; k--) { ctx.globalAlpha = .28; ctx.lineWidth = lw * (1 + k * .45); ctx.stroke(p); } ctx.globalAlpha = 1; }
   }
   for (let i = 0; i < 6; i++) drips.push([ox + w * (i + .5) / 6 + rnd(-8, 8), oy + 85 * s + rnd(-6, 6), 11 * s]);
  } else {
   // Una o dos líneas de cursiva que no dicen nada, cada vez distinta.
   const h = m * rnd(.07, .1), lines = Math.random() < .55 ? 2 : 1;
   ctx.save();
   ctx.translate(cx, cy); ctx.rotate(rnd(-.14, .06)); ctx.transform(1, 0, rnd(-.35, -.15), 1, 0, 0);
   for (let l = 0; l < lines; l++) {
    let x = -W * rnd(.26, .36);
    const base = (l - (lines - 1) / 2) * h * 2.6;
    for (let n = Math.floor(rnd(2, 4)); n > 0 && x < W * .32; n--) {
     const wd = word(x, base + rnd(-h, h) * .25, h, Math.floor(rnd(3, 7)));
     const lw = h * rnd(.3, .4);
     finger(ctx, () => spline(ctx, wd.pts), lw, lw * .5);
     for (const p of wd.lows) if (Math.random() < .18) drips.push([...p, lw]);
     x = wd.end + h * rnd(.7, 1.3);
    }
   }
   // Un barrido de palma que no termina de limpiar.
   ctx.globalAlpha = .35;
   finger(ctx, () => { ctx.moveTo(-W * .4, h * 3.2); ctx.quadraticCurveTo(0, h * rnd(2, 4), W * .25, h * rnd(2.5, 4.5)); }, h * 1.2, h * .8);
   ctx.globalAlpha = 1;
   const t = ctx.getTransform();
   ctx.restore();
   for (const d of drips) { const p = t.transformPoint({x: d[0], y: d[1]}); d[0] = p.x; d[1] = p.y; }
  }
  // Gotas que escurren desde lo escrito.
  for (const [x, y, lw] of drips.slice(0, 6)) {
   const len = lw * rnd(1.2, 3.5), wd = Math.max(2, lw * .32), ex = x + rnd(-2, 2);
   ctx.globalAlpha = .8;
   finger(ctx, () => { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + rnd(-2, 2), y + len * .5, ex, y + len); }, wd, wd * .7);
   finger(ctx, () => { ctx.moveTo(ex, y + len); ctx.lineTo(ex, y + len + .1); }, wd * 1.7, wd * .8);
   ctx.globalAlpha = 1;
  }
  return {canvas: c, cx: cx / W * 100, cy: cy / H * 100};
 }

 function clear(who, fast) {
  if (!el || el.hidden || (who && who !== owner)) return;
  clearTimeout(hideTimer);
  anim?.cancel();
  anim = el.animate([{opacity: getComputedStyle(el).opacity}, {opacity: 0}], {duration: fast ? 0 : 450, fill: "forwards"});
  hideTimer = setTimeout(() => { el.hidden = true; owner = ""; }, fast ? 0 : 460);
 }

 // text: "ESPERE" para el vidrio de la primera noche; sin texto, cursiva ilegible.
 function show({text = "", dur = 4600, who = "incidente"} = {}) {
  const v = surface(), scale = .5;
  const W = Math.max(80, Math.round(innerWidth * scale)), H = Math.max(80, Math.round(innerHeight * scale));
  const {canvas, cx, cy} = paint(W, H, text);
  clearTimeout(hideTimer);
  owner = who;
  canvas.toBlob(blob => {
   if (owner !== who || !blob) return;
   if (url) URL.revokeObjectURL(url);
   url = URL.createObjectURL(blob);
   v.style.setProperty("--mask", `url("${url}")`);
   v.style.setProperty("--cx", cx + "%");
   v.style.setProperty("--cy", cy + "%");
   v.hidden = false;
   anim?.cancel();
   anim = v.animate(reduced ? [
    {opacity: 0}, {opacity: 1, offset: .1}, {opacity: 1, offset: .8}, {opacity: 0}
   ] : [
    // Exhalación rápida, un momento quieto y luego se evapora de los bordes hacia dentro.
    {opacity: 0, "--ev": "170%", easing: "ease-out"},
    {opacity: 1, "--ev": "170%", offset: .09},
    {opacity: 1, "--ev": "150%", offset: .3, easing: "ease-in"},
    {opacity: 1, "--ev": "35%", offset: .9, easing: "ease-out"},
    {opacity: 0, "--ev": "0%"}
   ], {duration: dur, fill: "forwards"});
   hideTimer = setTimeout(() => { v.hidden = true; owner = ""; }, dur + 30);
  });
 }
 return {show, clear};
})();
if (typeof module !== "undefined") module.exports = Vaho;
