// =====================================================================
//  INTELIGÊNCIA DA CPU: olha a luta com um pequeno atraso (reflexo) e
//  devolve os mesmos botões que uma pessoa apertaria.
// =====================================================================

// atraso = quadros até perceber o que o rival fez. O resto são chances de 0 a 1.
const NIVEIS = [
  { nome: 'Fácil',   atraso: 24, defesa: .22, combo: .16, aereo: .12, pune: .12, agarra: .4,  escapa: .02, super: .25, perfeita: 0,   pensa: 30, para: .34 },
  { nome: 'Normal',  atraso: 16, defesa: .48, combo: .5,  aereo: .38, pune: .4,  agarra: .8,  escapa: .15, super: .55, perfeita: .02, pensa: 20, para: .16 },
  { nome: 'Difícil', atraso: 11, defesa: .7,  combo: .8,  aereo: .66, pune: .7,  agarra: 1,   escapa: .38, super: .85, perfeita: .06, pensa: 13, para: .06 },
  { nome: 'Insano',  atraso: 7,  defesa: .88, combo: .96, aereo: .88, pune: .9,  agarra: 1.1, escapa: .62, super: 1,   perfeita: .14, pensa: 9,  para: .01 },
];
const chance = p => Math.random() < p;
// sorteia uma opção de { nome: peso }
function escolhe(pesos) {
  let s = Object.values(pesos).reduce((a, b) => a + b, 0) * Math.random();
  for (const k in pesos) if ((s -= pesos[k]) <= 0) return k;
}

function cpu(f, o, nivel) {
  const V = NIVEIS[nivel], a = f.ia, fr = f.lado > 0 ? 'dir' : 'esq', tr = f.lado > 0 ? 'esq' : 'dir';
  const d = Math.abs(o.x - f.x), cheia = f.barra >= BARRA && !(luta.times && guardaBarra(f, a));
  f.cpu = true; a.perfeita = V.perfeita;

  // lembra dos últimos quadros: "v" é o rival como a CPU o enxerga agora
  (a.mem ||= []).push({ st: o.st, golpe: o.golpe, t: o.t, y: o.y, vy: o.vy, n: o.nAtaque });
  const v = a.mem.length > V.atraso ? a.mem.shift() : a.mem[0];

  if (luta.times) { const junto = cpuEquipe(f, o, V); if (junto) { a.fila = null; return junto; } }

  if (f.st !== 'agarrado') a.tentou = false;
  else if (!a.tentou) { a.tentou = true; if (chance(V.escapa)) return { agarra: true }; }

  // continua o combo quando um golpe encosta
  if (f.st === 'golpe') {
    if (!f.acertou) a.emendou = false;
    else if (!a.emendou) {
      a.emendou = true; a.fila = null;
      const pegou = o.st === 'apanha' || o.st === 'caido';
      if (chance(V.combo * (pegou ? 1 : .6))) {
        if (pegou && cheia && f.golpe !== 'voadora' && chance(V.super * (f.golpe === 'soco' ? .35 : .8))) return { super: true };
        if (f.golpe === 'gancho' && pegou) return { cima: true };
        if (f.golpe === 'soco' && !f.socos && chance(.4)) return { soco: true };
        if (f.golpe === 'soco') return chance(.62) ? { chute: true } : chance(.5) ? { baixo: true, chute: true } : { magia: true };
        if (f.golpe === 'chute') return { magia: true };
      }
    }
    if (f.golpe !== 'voadora') return {};
  }
  if (f.st === 'pula' && o.st === 'caido' && o.y > 12 && d < 70 && Math.abs(o.y - f.y) < 26 && !a.voou) { a.voou = true; return { chute: true }; }
  if (f.st === 'pula' && f.vy < .9 && d < 84 && !a.voou) { a.voou = true; if (chance(.85)) return { chute: true }; }
  if (f.y <= 0) a.voou = false;
  if (!livre(f) && f.st !== 'defende') { a.fila = null; return f.st === 'apanha' && chance(V.defesa) ? { [tr]: true, baixo: true } : {}; }

  // defesa: segura para trás por um tempo
  if (a.guarda > 0) { a.guarda--; if (o.st === 'golpe' && o.golpe === 'voadora') a.baixo = false; return { [tr]: true, baixo: a.baixo }; }
  const vem = luta.magias.find(m => m.dono.k !== f.k && m !== a.vista && (m.super ? Math.abs(m.x - f.x) < 95 : (m.x - f.x) * m.vx < 0 && Math.abs(m.x - f.x) - m.w < Math.abs(m.vx) * 20 + 14));
  if (vem) {
    a.vista = vem;
    if (vem.super ? chance(V.defesa + .1) : chance(V.defesa)) {
      if (!vem.super && !vem.chao && d > 75 && chance(.42)) return pulo(a, fr, d < 170 && chance(.7));
      a.guarda = vem.super ? 46 : 22; a.baixo = chance(.5); a.fila = null; return { [tr]: true, baixo: a.baixo };
    }
  }
  if (luta.dono === o && luta.gelo > 20 && !a.viuSuper) { a.viuSuper = true; if (chance(V.defesa)) { a.guarda = 64; a.baixo = false; return { [tr]: true }; } }
  if (!luta.gelo) a.viuSuper = false;
  if (v.st === 'golpe' && v.n !== a.visto && d < 88) {
    a.visto = v.n; const g = GOLPES[v.golpe], sobra = v.t > g.ini + g.ativo - 2;
    if (sobra && d < 62 && v.golpe !== 'soco' && chance(V.pune)) { a.fila = null; return d < 40 && chance(.3) ? { agarra: true } : chance(.6) ? { chute: true } : { baixo: true, chute: true }; }
    if (!g.projetil && chance(V.defesa)) { a.guarda = 16; a.baixo = v.golpe !== 'voadora'; a.fila = null; return { [tr]: true, baixo: a.baixo }; }
  }
  if (v.y > 14 && v.vy < 1.5 && v.st !== 'caido' && d < 64 && !a.viuPulo) { a.viuPulo = true; if (chance(V.aereo)) { a.fila = null; return chance(.75) ? { baixo: true, soco: true } : { [tr]: true }; } }
  if (o.y <= 0) a.viuPulo = false;
  if (cheia && o.st !== 'caido' && chance(V.super * (v.st === 'golpe' && d < 170 ? .06 : d < 130 ? .006 : .002))) return { super: true };

  // plano em andamento
  if (a.fila?.length) { const p = a.fila[0]; if (--p.q <= 0) a.fila.shift(); return p.i; }

  // novo plano, conforme a distância
  const caido = o.st === 'caido', P = V.para, G = V.agarra, alcanca = !f.F.magia.alcance || d < f.F.magia.alcance + 30;          // magia curta não sai de longe
  const longo = LUT[f.corpo][Q.soco][5] / 2 + (f.F.estica?.soco || 0) > d - 10;                                                         // braço comprido alcança de mais longe
  const opcao = caido ? escolhe({ chega: d > 60 ? 5 : 0, espera: 2, afasta: d < 60 ? 2 : .6, magia: d > 90 && alcanca ? 1 : 0 })
    : d > 165 ? escolhe({ espera: 4 * P, chega: 3.2, magia: alcanca ? 2.6 : 0, corre: 1.4, pula: .8 })
    : d > 92 ? escolhe({ espera: 4 * P, chega: 2.6, magia: 1.5, corre: 1.5, pula: 1.5, afasta: .7, recua: .3 })
    : d > 52 ? escolhe({ espera: 4 * P, chute: 2, soco: longo ? 2 : 0, rasteira: 1.2, chega: 1.6, pula: .8, guarda: 1.4, recua: .6, corre: .7, magia: .5 })
    : escolhe({ espera: 4 * P, soco: 3, chute: 1.2, rasteira: 1.1, agarra: 1.5 * G, guarda: 1.6, recua: .8, gancho: .35 });
  const solta = { i: {}, q: 3 + Math.random() * V.pensa * .6 | 0 }, n = V.pensa * (.6 + Math.random()) | 0;
  a.fila = {
    espera: [{ i: {}, q: n }], chega: [{ i: { [fr]: true }, q: Math.max(6, n) }], afasta: [{ i: { [tr]: true }, q: n }], guarda: [{ i: { [tr]: true, baixo: chance(.6) }, q: 8 + n }],
    corre: [{ i: { [fr]: true }, q: 2 }, { i: {}, q: 2 }, { i: { [fr]: true }, q: 7 }, ...(d < 120 ? [{ i: chance(.45 * G) ? { agarra: true } : { soco: true }, q: 1 }] : []), solta],
    recua: [{ i: { [tr]: true }, q: 2 }, { i: {}, q: 2 }, { i: { [tr]: true }, q: 3 }, solta],
    pula: [{ i: { cima: true, [fr]: true }, q: 3 }, solta],
    magia: [{ i: { magia: true }, q: 1 }, solta], soco: [{ i: { soco: true }, q: 1 }, solta], chute: [{ i: { chute: true }, q: 1 }, solta], agarra: [{ i: { agarra: true }, q: 1 }, solta],
    rasteira: [{ i: { baixo: true, chute: true }, q: 2 }, solta], gancho: [{ i: { baixo: true, soco: true }, q: 2 }, solta],
  }[opcao];
  return {};
}
function pulo(a, fr, frente) { a.fila = [{ i: { cima: true, ...(frente ? { [fr]: true } : {}) }, q: 3 }]; return {}; }
