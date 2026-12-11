"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { existsSync } = require("node:fs");
const path = require("node:path");
const T = require("../public/assets/turno.js");
const Cartas = require("../public/assets/cartas.js");
const Datos = require("../public/assets/historia-datos.js");
const Archivo = require("../public/assets/archivo-historia.js");
const H = require("../public/assets/historia.js");
const Incidentes = require("../public/assets/incidentes.js");

function randomFrom(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// Pasar la pantalla de resultado como lo hace el botón Continuar.
function play(s, side) {
  const next = T.choose(T.touchDevice(s), side);
  assert.equal(next.log.length, s.log.length + 1);
  return { ...next, outcome: null, last: null };
}

test("el celular se intercala una vez sin desplazar las doce rondas ni duplicar el timbre", () => {
  for (const slot of [2, 3, 5, 6]) {
    for (const call of ["L", "R"]) {
      let s = T.begin({ ...T.newRun(), phoneSlot: slot });
      let phoneCount = 0;
      while (s.phase === "card") {
        assert.ok(s.log.length < 16);
        if (s.card === "n1_celular") {
          assert.equal(s.slot, slot);
          assert.equal(T.waitingDevice(s), "celular");
          assert.equal(T.choose(s, "L"), s);
          s = JSON.parse(JSON.stringify(T.touchDevice(s)));
          assert.equal(T.waitingDevice(s), "");
          assert.ok(s.flags.celular_apagado);
          phoneCount++;
        }
        if (s.card === "n1_8") {
          assert.equal(T.clock(s), "03:40");
          assert.equal(T.waitingDevice(s), "telefono");
          if (call === "L") {
            s = T.choose(s, "L");
            assert.equal(s.outcome.key, "n1_8.L");
            s.outcome = null;
            continue;
          }
        }
        if (s.card === "n1_ines") {
          assert.equal(T.clock(s), "03:40");
          assert.equal(T.waitingDevice(s), "");
        }
        s = play(s, s.card === "n1_8" ? call : "L");
      }
      assert.equal(phoneCount, 1);
      assert.equal(s.phase, "dawn");
      assert.equal(s.slot, T.SLOTS);
      assert.deepEqual(s.beats.map(k => T.byId[k].beat), Array.from({ length: 12 }, (_, i) => i));
      assert.equal(s.seen.includes("n1_ines"), call === "R");
    }
  }
});

test("la clave cambia el silencio de las 04:15 y el último golpe suma confianza", () => {
  let s = { ...T.newRun(), phase:"card", slot:2, phoneSlot:2, card:"n1_celular" };
  for (const side of ["L","R"]) {
    let run = play(s, side);
    while (run.card !== "n1_quiet") {
      assert.ok(run.log.length < 12);
      run = play(run, run.card === "n1_8" ? "L" : "R");
    }
    assert.equal(T.clock(run), "04:15");
    assert.equal(T.view(run).L.l === "Dar el golpe largo", side === "L");
    const answer = T.choose(run,"L");
    assert.equal(!!answer.flags.espera, side === "L");
    assert.equal(answer.flags.ines || 0, side === "L" ? 2 : 0);
    assert.equal(answer.outcome.art === "n1_clip", side === "L");
    assert.equal(T.choose(run, "R").flags.espera, undefined);
  }
});

test("las partidas anteriores siguen desde su hora y el primer amanecer abre la noche 2", () => {
  const old = T.newRun();
  delete old.phoneSlot;
  let s = play({ ...old, slot: 6, phase: "card", card: "n1_zapato" }, "L");
  assert.equal(s.card, "n1_celular");
  s = play(s, "R");
  assert.equal(s.card, "n1_wait");
  s = play(s, "L");
  assert.equal(s.card, "n1_8");
  assert.equal(s.flags.cotejo, undefined);
  assert.ok(!s.items.includes("copia"));
  const dawn = { ...old, phase: "dawn", slot: 12, items: ["zapato"] };
  const next = T.nextNight(dawn);
  assert.equal(next.night, 2);
  assert.equal(T.begin(next).card, "n2_0");
  assert.deepEqual(next.items, ["zapato"]);
});

test("se puede terminar la campaña con la copia del primer turno, incluso sin tiza ni lista", t => {
  t.mock.method(Math, "random", randomFrom(883));
  const choices = {
    n1_4:"L", n1_reja:"L", n1_celular:"L", n1_wait:"R", n1_registro:"L",
    n1_zapato:"L", n1_8:"R", n1_ines:"L", n2_4:"L", n2_sabana:"L", n2_11:"L",
    n3_8:"L", n3_cubo:"R", n3_11:"R", n3_rata:"R", n4_4:"R",
    n5_4:"L", n5_bajar:"L", n5_11:"R",
  };
  let s = T.newRun();
  for (let n = 1; n <= T.nights.length; n++) {
    assert.equal(s.phase, "intro");
    assert.equal(s.night, n);
    s = T.begin(s);
    while (s.phase === "card") {
      assert.ok(s.log.length < 75);
      const v = T.view(s);
      const score = o => T.METERS.reduce((sum, k) => sum + (s.m[k] + (o.fx?.[k] || 0) - 50)**2, 0);
      if (v.id === "n1_registro") assert.equal(v.art, "n1_copia");
      if (v.id === "n5_11") assert.match(v.R.l, /copia/);
      s = play(s, choices[v.id] || (score(v.L) < score(v.R) ? "L" : "R"));
    }
    assert.ok(s.items.includes("copia"));
    if (n < T.nights.length) {
      assert.equal(s.phase, "dawn");
      assert.equal(s.slot, T.SLOTS);
      s = T.nextNight(JSON.parse(JSON.stringify(s)));
    }
  }
  assert.ok(!s.items.some(k => ["lista","tiza"].includes(k)));
  assert.equal(s.ending, "verdad");
});

test("los cuatro finales distinguen la firma, las pruebas y la confianza de Inés", () => {
  const last = { ...T.newRun(), phase: "card", night: 5, slot: 11, card: "n5_11" };
  assert.equal(play(last, "L").ending, "fijo");
  assert.equal(play(last, "R").ending, "amanecer");
  for (const item of ["lista", "tiza", "copia"]) {
    const s = { ...last, items: [item] };
    for (const flags of [{ines: 4}, {de_la_mano: true, ines: 3}]) {
      assert.equal(play({ ...s, flags }, "R").ending, "a_medias");
    }
    const end = play({ ...s, flags: {de_la_mano: true, ines: 4} }, "R");
    assert.equal(end.ending, "verdad");
    assert.equal(T.relevo(end).ending, "verdad");
  }
});

test("el relevo restaura las pruebas del amanecer y vuelve a sortear los incidentes", () => {
  const day = { ...T.newRun(), items: ["copia"], phase: "dawn", slot: 12 };
  let s = T.begin(T.nextNight(day));
  s.items.push("tiza");
  s.incidents = Incidentes.plan(2);
  s.m.empresa = 99;
  s = play(s, "R");
  assert.equal(s.ending, "empresa100");
  const repeat = T.relevo(s);
  assert.deepEqual(repeat.items, ["copia"]);
  assert.equal(repeat.incidents, undefined);
  assert.equal(repeat.guard.n, s.guard.n + 1);
  assert.equal(repeat.night, 2);
  assert.equal(T.clock(repeat), "23:00");
  assert.equal(T.begin(repeat).card, "relevo");
});

test("los incidentes respetan las rondas narrativas y los ajustes de volumen", () => {
  const types = new Set(), random = randomFrom(8733);
  for (let i = 0; i < 100; i++) {
    const phone = [2, 3, 5, 6][i % 4];
    const plan = Incidentes.plan(1, phone, random);
    assert.equal(Object.keys(plan).length, 3);
    for (const slot of [0, 4, 7, 8, 11, phone]) assert.equal(plan[slot], undefined);
    const effects = Object.values(plan).map(x => x.type);
    assert.equal(effects.filter(x => ["sube","baja"].includes(x)).length, 1);
    for (const effect of effects) types.add(effect);
  }
  assert.equal(types.size, 6);
  for (let volume = 0; volume <= 100; volume++) {
    const up = Incidentes.levels("sube", volume);
    const down = Incidentes.levels("baja", volume);
    assert.equal(up.at(-1), volume);
    assert.ok(up.every((n, i) => n >= 0 && n <= volume && (!i || up[i-1] <= n)));
    assert.deepEqual(up, down.reverse());
  }
});

test("el editor acepta la historia y las variantes de las cartas tienen imágenes locales", () => {
  const exists = id => {
    const file = Cartas.artFile(id);
    assert.ok(existsSync(path.join(__dirname, "../public/assets", file)), file);
  };
  Archivo.validate(Datos);
  for (const c of Cartas.cards) {
    exists(c.art);
    const variants = H.variants[c.id] || [null];
    for (const i of variants.keys()) {
      const s = T.touchDevice({ ...T.newRun(), ...H.sample(c.id, i), card: c.id, phase: "card", night: c.n || 2 });
      assert.equal(H.variant(c.id, s), i);
      exists(T.view(s).art);
      for (const side of ["L","R"]) {
        const result = T.choose(s, side);
        if (result.outcome) exists(result.outcome.art);
      }
    }
  }
  for (const n of T.nights) {
    exists(n.art);
    if (n.n < T.nights.length) exists("dawn-" + n.n);
  }
  for (const end of Object.values(T.endings)) exists(end.art);
});

// Las noches 1 y 2 se leen rápido, no nombran la tragedia y nadie más entra al sanatorio.
test("las noches 1 y 2 son breves, sugieren sin nombrar y el celador está solo", () => {
  const explicit = /armero|tolima|volc[aá]n|avalancha|nevado|erupci/i;
  for (const n of T.nights.slice(0, 2)) {
    assert.ok(n.intro.length <= 260 && n.dawn.length <= 240, n.name);
    assert.doesNotMatch(n.intro + n.dawn, explicit);
  }
  for (const id of ["n1_mateo", "n1_mateo2", "n3_mateo", "g_inspectora", "n1_celador"]) assert.equal(T.byId[id], undefined, id);
  for (const c of Cartas.cards.filter(c => c.n <= 2)) {
    for (const i of (H.variants[c.id] || [null]).keys()) {
      const s = { ...T.newRun(), ...H.sample(c.id, i), card: c.id, phase: "card", night: c.n || 2 };
      const v = T.view(s);
      assert.ok(v.text.length <= 250, c.id + " texto " + v.text.length);
      assert.doesNotMatch(v.text, explicit, c.id);
      for (const side of ["L", "R"]) {
        const o = v[side];
        assert.ok(o.r.length <= 160, c.id + "." + side + " resultado " + o.r.length);
        assert.doesNotMatch(o.r + (o.late?.text || ""), explicit, c.id);
        if (o.late) assert.ok(o.r && o.late.text && o.late.cue, c.id + "." + side + " susto sin preparar");
      }
    }
  }
});

test("el susto diferido viaja con el resultado y los pasos se oyen de un solo lado", () => {
  let s = { ...T.newRun(), phase: "card", slot: 9, card: "n1_quiet", phoneSlot: 2 };
  const calm = T.choose(s, "L");
  assert.equal(calm.outcome.late.cue, "vidrio");
  assert.match(calm.outcome.late.text, /espalda/);
  for (const lado of ["L", "R"]) {
    const n2 = { ...T.newRun(), night: 2, phase: "card", slot: 8, card: "n2_8", lado };
    assert.equal(T.view(n2).lado, lado);
    const right = T.choose(n2, lado), wrong = T.choose(n2, lado === "L" ? "R" : "L");
    assert.equal(right.flags.ines, 1);
    assert.ok(right.outcome.art.endsWith("-ok") && !right.outcome.late);
    assert.ok(wrong.outcome.art.endsWith("-mal") && wrong.outcome.late.cue === "paso");
    assert.match(wrong.outcome.late.text, lado === "L" ? /izquierda/ : /derecha/);
  }
  assert.equal(T.view({ ...T.newRun(), card: "n1_ines", phase: "card" }).puzzle, "cama");
  assert.equal(T.view({ ...T.newRun(), night: 2, card: "n2_4", phase: "card" }).puzzle, "plano");
});
