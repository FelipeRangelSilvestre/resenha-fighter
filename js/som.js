// =====================================================================
//  SOM: tudo é gerado na hora com WebAudio, sem nenhum arquivo de áudio.
//  toca('nome', lutador) toca um efeito. trocaMusica('nome') troca a música.
// =====================================================================

let au = null;                 // AudioContext, criado no primeiro clique ou tecla
let S = {};                    // saídas: S.efeito, S.voz, S.musica, S.eco (reverberação), S.sujo (distorção)
let CHIADO, PULSO;             // ruído branco e onda quadrada fina, usados por quase todo som

function ligaSom() {
  try {
    if (!au) { au = new AudioContext(); montaSaidas(au); }
    if (au.state !== 'running') au.resume().catch(() => { });            // no iPhone ele também fica 'interrupted', depois de uma ligação
  } catch { /* sem áudio neste navegador: o jogo segue mudo */ }
}

function montaSaidas(ctx) {
  au = ctx;
  const ganho = (v, dest) => { const g = ctx.createGain(); g.gain.value = v; g.connect(dest); return g; };
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .002; comp.release.value = .12; const teto = ctx.createGain(); teto.gain.value = .86; comp.connect(teto).connect(ctx.destination);      // folga para as pancadas não estourarem
  S = {}; S.geral = ganho(1, comp); S.efeito = ganho(1, S.geral); S.voz = ganho(1, S.geral); S.musica = ganho(1, S.geral);
  // ruído branco de 1 segundo
  CHIADO = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = CHIADO.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // onda de pulso 25%, o timbre clássico de videogame antigo
  const n = 32, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) { re[k] = Math.sin(Math.PI * k / 2) / k; im[k] = (1 - Math.cos(Math.PI * k / 2)) / k; }
  PULSO = ctx.createPeriodicWave(re, im);
  // reverberação: um eco de ruído que vai sumindo
  const eco = ctx.createConvolver(), tam = ctx.sampleRate * 1.5 | 0, ir = ctx.createBuffer(2, tam, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let lp = 0; for (let i = 0; i < tam; i++) { lp += ((Math.random() * 2 - 1) - lp) * .45; q[i] = lp * (1 - i / tam) ** 3.2; } }
  eco.buffer = ir; S.eco = ganho(.5, eco); eco.connect(S.geral);
  // distorção para dar corpo às pancadas
  const w = ctx.createWaveShaper(), curva = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; curva[i] = Math.tanh(x * 3.2); } w.curve = curva;
  S.sujo = ganho(1, w); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; w.connect(lp).connect(S.efeito);
  // voz "de cartucho": poucos degraus de volume
  const v = ctx.createWaveShaper(), deg = new Float32Array(513); for (let i = 0; i < 513; i++) { const x = i / 256 - 1; deg[i] = Math.round(Math.tanh(x * 2) * 22) / 22; } v.curve = deg;
  S.cartucho = ganho(1, v); const lv = ctx.createBiquadFilter(); lv.type = 'lowpass'; lv.frequency.value = 4200; v.connect(lv).connect(S.voz);
  ajustaVolumes();
}
function ajustaVolumes() {
  if (!S.geral) return;
  const v = k => (OPC[k] / 10) ** 1.6;
  S.geral.gain.value = v('volGeral'); S.efeito.gain.value = v('volEfeitos') * 1.15; S.voz.gain.value = v('volVozes'); S.musica.gain.value = v('volMusica') * 2.3;
}

// ---------------------------------------------------------------- peças básicas
let ONDE;                      // saída do som atual (com o lado esquerdo/direito já aplicado)
const uns = v => v * (.94 + Math.random() * .12);       // pequena variação para o som não ficar repetitivo

// nota que desliza de f0 a f1
function tom(tipo, f0, f1, t, dur, v, { atk = .002, dest = ONDE, corte, vib, sustenta } = {}) {
  const o = au.createOscillator(), g = au.createGain();
  if (tipo === 'pulso') o.setPeriodicWave(PULSO); else o.type = tipo;
  o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + atk); if (sustenta) g.gain.setValueAtTime(v, t + dur * sustenta);
  g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  if (vib) { const l = au.createOscillator(), lg = au.createGain(); l.frequency.value = vib[0]; lg.gain.value = f0 * vib[1]; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur); }
  if (corte) { const q = au.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = corte; o.connect(q).connect(g); } else o.connect(g);
  g.connect(dest); o.start(t); o.stop(t + dur + .02);
}
// chiado filtrado que desliza de f0 a f1
function sopro(tipo, f0, f1, t, dur, v, { q = 1, atk = .001, dest = ONDE } = {}) {
  const s = au.createBufferSource(), b = au.createBiquadFilter(), g = au.createGain();
  s.buffer = CHIADO; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + atk); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  s.connect(b).connect(g).connect(dest); s.start(t, Math.random() * .9); s.stop(t + dur + .02);
}
// batida metálica: vários tons que não combinam entre si
const metal = (t, base, dur, v, dest = ONDE) => [1, 1.51, 2.03, 2.74, 3.76].forEach((m, k) => tom('sine', base * m, base * m * .995, t, dur * (1 - k * .13), v / (1 + k * .7), { dest }));
const arpejo = (t, notas, passo, dur, v, tipo = 'pulso', dest = ONDE) => notas.forEach((n, k) => tom(tipo, 440 * 2 ** ((n - 69) / 12), 440 * 2 ** ((n - 69) / 12), t + k * passo, dur, v, { dest, sustenta: .4 }));

// ---------------------------------------------------------------- voz dos lutadores
// uma onda "dente de serra" passa por três filtros que imitam a boca. Cada vogal tem as suas frequências
const VOGAL = { a: [760, 1180, 2500], o: [520, 880, 2400], u: [340, 760, 2250], e: [540, 1750, 2500] };
function fala(t, f, de, ate, dur, p0, p1, v, { ar = .25, eco = 0, treme = 0 } = {}) {
  const base = f?.F?.voz ?? f?.voz ?? 120, corpo = limita((base / 118) ** .35, .88, 1.18), abafa = (f?.F?.id ?? f?.id) === 'crimson' ? .62 : 1;
  const o = au.createOscillator(), s = au.createBufferSource(), sg = au.createGain(), g = au.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(uns(base * p0), t); o.frequency.exponentialRampToValueAtTime(base * p1, t + dur);
  if (treme) { const l = au.createOscillator(), lg = au.createGain(); l.frequency.value = 7; lg.gain.value = base * treme; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur); }
  s.buffer = CHIADO; s.loop = true; sg.gain.value = ar;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .018); g.gain.setValueAtTime(v, t + dur * .45); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  VOGAL[de].forEach((a, k) => { const b = au.createBiquadFilter(), bg = au.createGain(); b.type = 'bandpass'; b.Q.value = 7 + k * 2; bg.gain.value = [1.5, .95, .5][k] * (k ? abafa : 1);
    b.frequency.setValueAtTime(a * corpo * abafa, t); b.frequency.linearRampToValueAtTime(VOGAL[ate][k] * corpo * abafa, t + dur); o.connect(b); s.connect(sg).connect(b); b.connect(bg).connect(g); });
  g.connect(S.cartucho); if (eco) { const e = au.createGain(); e.gain.value = eco; g.connect(e).connect(S.eco); }
  o.start(t); o.stop(t + dur + .02); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
function torcida(t, dur, v) {
  for (const [f, q] of [[850, .8], [1600, 1.1], [2500, 1.4]]) {
    const s = au.createBufferSource(), b = au.createBiquadFilter(), g = au.createGain(), l = au.createOscillator(), lg = au.createGain();
    s.buffer = CHIADO; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; l.frequency.value = 5 + Math.random() * 4; lg.gain.value = v * .25;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .22); g.gain.linearRampToValueAtTime(0, t + dur);
    l.connect(lg).connect(g.gain); s.connect(b).connect(g).connect(S.efeito); s.start(t, Math.random() * .5); s.stop(t + dur); l.start(t); l.stop(t + dur);
  }
}

// ---------------------------------------------------------------- efeitos
const pancada = (t, k, eco = 0) => {                       // k = 1 fraco, 2 médio, 3 forte
  const p = uns(1), d = [0, .07, .12, .24][k], v = [0, .55, .8, 1][k];
  sopro('highpass', 3200, 2600, t, .012 + k * .006, .34 + k * .06);                                                     // estalo
  sopro('bandpass', [0, 2100, 1600, 1250][k] * p, [0, 900, 480, 260][k], t, .05 + k * .04, .42 + k * .14, { q: .9 });  // tapa
  tom('sawtooth', [0, 190, 165, 140][k] * p, 46, t, d, .1 + k * .13, { dest: S.sujo });                                // corpo
  tom('sine', [0, 215, 175, 135][k] * p, [0, 72, 46, 33][k], t, d * 1.35, v);                                          // grave
  if (eco) { sopro('bandpass', 900, 200, t, .2, eco, { dest: S.eco }); tom('sine', 120, 34, t, .3, eco, { dest: S.eco }); }
};
const explosao = (t, v = 1) => { sopro('lowpass', 3200, 120, t, .55, .75 * v); sopro('lowpass', 1500, 90, t, .4, .5 * v, { dest: S.eco }); tom('sine', 110, 26, t, .5, .8 * v); tom('sawtooth', 90, 30, t, .25, .3 * v, { dest: S.sujo }); };

const SONS = {
  // golpes
  fraco: t => pancada(t, 1), medio: t => pancada(t, 2), forte: t => pancada(t, 3, .5),
  vento: t => sopro('bandpass', uns(900), 2300, t, .11, .6, { q: 1.3, atk: .035 }),
  ventoForte: t => { sopro('bandpass', uns(480), 1500, t, .17, .95, { q: 1.1, atk: .06 }); sopro('bandpass', 1500, 420, t + .1, .12, .42, { q: 1.1, atk: .02 }); },
  defesa: t => { tom('triangle', uns(860), 640, t, .055, .5); tom('square', uns(1420), 1180, t, .028, .1); sopro('bandpass', 2700, 1500, t, .045, .4, { q: 1.5 }); tom('sine', 170, 90, t, .08, .5); },
  perfeita: t => { metal(t, 1180, .5, .3); metal(t, 1180, .4, .2, S.eco); sopro('highpass', 5000, 7000, t, .08, .22); tom('sine', 200, 90, t, .1, .4); },
  agarra: t => { sopro('bandpass', 1300, 700, t, .07, .45, { q: 1 }); tom('sine', 150, 80, t, .09, .6); sopro('bandpass', 1000, 500, t + .07, .08, .3); },
  // corpo
  pulo: t => { sopro('bandpass', 500, 1300, t, .12, .34, { atk: .02 }); tom('triangle', 150, 270, t, .1, .2); },
  pisa: t => { sopro('lowpass', 700, 180, t, .07, .32); tom('sine', 110, 55, t, .07, .35); },
  corre: t => { sopro('bandpass', 1300, 380, t, .19, .6, { q: .9, atk: .015 }); tom('sine', 120, 70, t, .06, .25); },
  queda: t => { tom('sine', 100, 34, t, .26, .95); sopro('lowpass', 900, 110, t, .24, .6); sopro('lowpass', 500, 100, t + .07, .16, .25); },
  // energia
  magia: (t, f) => (SOM_MAGIA[f?.corpo] || SOM_MAGIA.rangel)[0](t),
  magiaAcerta: (t, f) => (SOM_MAGIA[f?.corpo] || SOM_MAGIA.rangel)[1](t),
  rugido: t => { tom('sawtooth', 88, 150, t, .22, .5, { dest: S.sujo, corte: 1300, vib: [27, .12], atk: .03 }); tom('sawtooth', 150, 52, t + .2, .5, .55, { dest: S.sujo, corte: 1100, vib: [23, .14] }); sopro('bandpass', 500, 1300, t, .3, .5, { atk: .06 }); sopro('lowpass', 1600, 260, t + .26, .5, .6); },
  dado: t => { for (let k = 0; k < 11; k++) { const q = t + k * .03 + k * k * .0016; tom('triangle', uns(820), 480, q, .02, .3); sopro('bandpass', uns(2500), 1700, q, .012, .34, { q: 2 }); } arpejo(t + .56, [79, 84, 91], .05, .2, .08); },
  impressora: t => { for (let k = 0; k < 6; k++) { const f = 164.8 * 2 ** ([0, 7, 12, 7, 15, 12][k] / 12); tom('square', f, f, t + k * .033, .03, .1, { sustenta: .7, corte: 1900 }); } },
  porta: t => { tom('sawtooth', 70, 52, t, .13, .3, { corte: 500 }); sopro('lowpass', 900, 300, t, .12, .5); arpejo(t + .04, [84, 91], .03, .1, .05, 'triangle'); },
  buzina: t => { for (const a of [0, .16]) for (const q of [392, 494]) tom('square', q, q, t + a, .11, .08, { sustenta: .8, corte: 2600 }); },
  motor: t => { for (const [q, v] of [[52, .4], [78, .22], [104, .16]]) tom('sawtooth', q, q * 2.3, t, .8, v, { dest: S.sujo, atk: .05, vib: [31, .07], sustenta: .6 }); sopro('lowpass', 500, 1400, t, .8, .3, { atk: .1 }); },
  planta: t => { sopro('lowpass', 700, 260, t, .16, .7); tom('sine', 90, 190, t, .13, .5); sopro('highpass', 2600, 1800, t + .08, .04, .5); tom('square', 210, 120, t + .08, .05, .16); },
  sapo: t => { for (const [a, q] of [[0, 150], [.11, 120]]) tom('sawtooth', q, q * 1.35, t + a, .09, .3, { corte: 950, vib: [48, .3], atk: .008 }); },
  carimbo: t => { tom('sine', 130, 48, t, .12, .9); sopro('lowpass', 1800, 300, t, .07, .8); sopro('highpass', 3000, 2400, t + .1, .02, .2); },
  fita: t => { for (let k = 0; k < 9; k++) sopro('bandpass', uns(2300), 3100, t + k * .022, .02, .34, { q: 2 }); },
  moeda: t => arpejo(t, [83, 88], .05, .16, .07),
  risca: t => sopro('bandpass', uns(2600), 1500, t, .09, .3, { q: 3, atk: .02 }),
  brilho: t => arpejo(t, [84, 88, 91, 96], .035, .09, .04, 'triangle'),
  canto: (t, f) => { const u = limita(((luta?.final?.t ?? 60) - 20) / 92, 0, 1), q = 392 * 2 ** (u * 2.1); for (const [k, v] of [[1, .2], [2, .07], [3, .035]]) tom('triangle', q * k, q * k * 1.03, t, .24, v, { atk: .02, vib: [7.5, .018], sustenta: .7 }); tom('triangle', q, q * 1.03, t, .3, .1, { dest: S.eco, atk: .02 }); },       // cada vez mais agudo
  estilhaco: t => { sopro('highpass', 6200, 3600, t, .32, .6); for (let k = 0; k < 16; k++) tom('triangle', uns(2300 + Math.random() * 3200), 1700, t + k * .021, .09, .11); metal(t, 2400, .5, .1, S.eco); tom('sine', 190, 60, t, .12, .5); },
  apito: t => { for (const [a, d] of [[0, .13], [.17, .42]]) { tom('square', 2350, 2300, t + a, d, .09, { vib: [42, .045], sustenta: .8 }); sopro('highpass', 4200, 4200, t + a, d, .06); } },
  aplauso: t => torcida(t, 2.6, .13),
  boing: t => { tom('triangle', 520, 190, t, .1, .3); tom('triangle', 210, 330, t + .09, .06, .16); },
  borracha: t => { sopro('bandpass', uns(900), 1700, t, .11, .4, { q: 2.4, atk: .03 }); },
  barra: t => arpejo(t, [81, 88], .07, .16, .1),
  super: t => { explosao(t, .8); sopro('bandpass', 300, 6500, t + .05, .62, .24, { q: 1.6, atk: .5 }); arpejo(t + .08, [57, 60, 64, 69, 72, 76, 81], .065, .13, .085); tom('sawtooth', 80, 640, t + .05, .6, .16, { dest: S.sujo, atk: .3 }); metal(t + .66, 980, .4, .14); metal(t + .66, 980, .4, .12, S.eco); pancada(t + .66, 2); },
  estouro: t => explosao(t), fogo: t => { sopro('lowpass', 900, 260, t, .34, 1.1, { atk: .05 }); sopro('bandpass', 1600, 500, t, .22, .4, { atk: .03 }); },
  raio: t => { for (let k = 0; k < 6; k++) sopro('highpass', 2600, 4200, t + k * .024 * Math.random() * 1.4, .02, .5); tom('sawtooth', 120, 55, t, .22, .5, { dest: S.sujo }); sopro('lowpass', 2200, 140, t, .3, .5); tom('sine', 90, 34, t, .24, .7); },
  pinga: (t, f) => { const id = f?.sup?.sprite; if (id === 'marcelo') metal(t, uns(2100), .16, .1); else if (id === 'barauna') { tom('sine', uns(320), 900, t, .035, .3); sopro('highpass', 2500, 3500, t, .015, .25); } else { tom('triangle', uns(1500), 900, t, .035, .2); sopro('bandpass', 3000, 2000, t, .02, .2); } },
  // vozes
  grito: (t, f) => { if (Math.random() < .55) fala(t, f, 'a', 'e', .15, 1.7, 1.35, .5, { ar: .5 }); },
  dor: (t, f) => { if (Math.random() < .7) fala(t, f, 'o', 'u', .17, 1.55, .92, .5, { ar: .35 }); },
  morre: (t, f) => fala(t, f, 'a', 'o', .85, 2, .72, .62, { ar: .3, eco: .5, treme: .06 }),
  vence: (t, f) => { for (let k = 0; k < 3; k++) fala(t + k * .17, f, 'a', 'e', .14, 1.5 - k * .1, 1.2 - k * .1, .45, { ar: .5 }); if (luta?.palco === 'quadra' || luta?.palco === 'laje') torcida(t, 2.4, .1); },
  // regras do round
  round: (t, f, n) => { tom('sine', 98, 49, t, .5, .7); metal(t, 196, .9, .1, S.eco); narra(n === 'final' ? 'Round final!' : typeof n === 'string' ? 'Duelo de ' + n + '!' : 'Round ' + ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete'][n] + '!'); },
  lutem: t => { for (const n of [45, 52, 57, 61, 64]) tom('sawtooth', 440 * 2 ** ((n - 69) / 12), 440 * 2 ** ((n - 69) / 12), t, .4, .07, { corte: 2600, sustenta: .3 }); pancada(t, 2, .4); SONS.gongo(t, null, .5); narra('Lutem!'); },
  gongo: (t, f, v = 1) => { [110, 163, 221, 297, 371, 492, 655].forEach((q, k) => tom('sine', q, q * .985, t, 2.2 - k * .22, .24 * v / (1 + k * .45), { atk: .004 })); sopro('bandpass', 1800, 500, t, .4, .14 * v); metal(t, 220, 1.4, .1 * v, S.eco); },
  relogio: t => { tom('square', 1050, 1050, t, .03, .12); tom('sine', 520, 500, t, .05, .2); },
  nocaute: t => { pancada(t, 3, .7); explosao(t, .55); tom('sine', 92, 24, t, 1.3, .6); sopro('lowpass', 1200, 80, t, 1.1, .3, { dest: S.eco }); if (luta?.palco === 'quadra' || luta?.palco === 'laje') torcida(t + .2, 2.6, .13); narra('Nocaute!'); },
  finaliza: t => { for (const n of [33, 45, 51]) tom('sawtooth', 440 * 2 ** ((n - 69) / 12), 440 * 2 ** ((n - 69) / 12), t, 1.4, .12, { corte: 900, sustenta: .4, atk: .03 }); SONS.gongo(t, null, .7); narra('Finalize!'); },
  finalizacao: (t, f) => { SONS.super(t); if (f) fala(t + .1, f, 'a', 'a', .6, 1.6, 1.9, .5, { eco: .4, treme: .05 }); },
  // menus
  mexe: t => { tom('pulso', 620, 620, t, .035, .16); tom('sine', 1240, 1240, t, .03, .1); },
  ok: t => { arpejo(t, [72, 79, 84], .035, .09, .075); tom('sine', 170, 80, t, .1, .35); },
  escolhe: t => { pancada(t, 2, .3); arpejo(t, [64, 71, 76, 83], .04, .16, .075); metal(t + .05, 1320, .35, .06, S.eco); },
  volta: t => arpejo(t, [71, 64], .045, .09, .16),
  erro: t => { tom('square', 130, 110, t, .09, .16); tom('square', 130, 100, t + .11, .12, .16); },
  digita: (t, f) => { const b = (f?.voz ?? 120) * 2.1; tom('pulso', uns(b), b * .92, t, .034, .2, { corte: 1700 }); },
  corte: t => { sopro('bandpass', 420, 3400, t, .2, .2, { q: 1, atk: .1 }); pancada(t + .17, 2); },
  versus: t => { explosao(t, .6); metal(t, 180, 1.6, .16); metal(t, 180, 1.4, .16, S.eco); pancada(t + .02, 3, .6); },
  libera: t => { arpejo(t, [60, 64, 67, 72, 76, 79, 84, 88, 91], .075, .3, .085); arpejo(t + .72, [72, 76, 79, 84], 0, 1.3, .06); metal(t + .7, 1050, 1.2, .08, S.eco); },
  falha: t => { for (let k = 0; k < 9; k++) tom('square', 90 + Math.random() * 1500, 60 + Math.random() * 900, t + k * .045, .035, .09); sopro('bandpass', 3000, 300, t, .4, .25, { q: 3 }); },
  conta: t => { tom('pulso', 440, 440, t, .16, .1); tom('sine', 110, 70, t, .2, .5); },
};

// som da magia de cada um: [quando sai da mão, quando acerta]
const SOM_MAGIA = {
  fernando: [t => { for (let k = 0; k < 4; k++) sopro('bandpass', uns(2500), 1700, t + k * .045, .035, .34, { q: 3, atk: .008 }); arpejo(t + .06, [72, 76, 79, 84], .035, .12, .06, 'triangle'); sopro('bandpass', 600, 1900, t + .04, .2, .34, { atk: .07 }); },          // giz e acorde
    t => { pancada(t, 3); sopro('highpass', 3200, 2200, t + .02, .16, .22); arpejo(t + .02, [84, 79], .03, .09, .06, 'triangle'); }],
  lucas: [t => { for (let k = 0; k < 7; k++) { tom('triangle', uns(900), 520, t + k * .038, .022, .26); sopro('bandpass', uns(2600), 1800, t + k * .038, .012, .3, { q: 2 }); } sopro('bandpass', 500, 1600, t, .26, .28, { atk: .08 }); },          // dado rolando
    t => { tom('triangle', 780, 300, t, .06, .4); tom('sine', 190, 64, t, .12, .8); sopro('lowpass', 2400, 300, t, .08, .7); arpejo(t + .04, [88, 93], .04, .12, .06); }],
  pedro: [t => { tom('sine', 640, 820, t, .06, .3); tom('sine', 1280, 1500, t, .05, .1); sopro('bandpass', 900, 2200, t + .03, .16, .36, { atk: .05 }); sopro('lowpass', 700, 240, t, .06, .4); },          // tampa do pote
    t => { sopro('lowpass', 1300, 180, t, .2, .8); sopro('bandpass', 700, 240, t + .03, .14, .5, { q: 1.4 }); metal(t, 2100, .16, .09); }],
  viturino: [t => { for (let k = 0; k < 6; k++) tom('square', 220 * 2 ** ([0, 4, 7, 12, 7, 12][k] / 12), 230 * 2 ** ([0, 4, 7, 12, 7, 12][k] / 12), t + k * .032, .03, .07, { corte: 2200 }); sopro('bandpass', 700, 2000, t, .2, .34, { atk: .05 }); },          // motor de passo
    t => { tom('square', 330, 120, t, .07, .2, { corte: 1500 }); pancada(t, 3); for (let k = 0; k < 4; k++) tom('triangle', uns(1300), 900, t + .05 + k * .035, .02, .13); }],
  tyler: [t => { sopro('bandpass', 700, 220, t, .16, .5, { q: 1.2, atk: .02 }); tom('sawtooth', 440, 350, t + .05, .3, .17, { corte: 1700, vib: [23, .09], atk: .02 }); for (let k = 0; k < 4; k++) tom('sine', uns(120), 60, t + .06 + k * .07, .04, .4); },          // tinta, berro e casco
    t => { sopro('bandpass', 1000, 220, t, .2, .6, { q: 1 }); for (let k = 0; k < 6; k++) tom('sine', uns(520), 180, t + .03 + k * .028, .03, .22); tom('sine', 170, 60, t, .1, .6); }],
  isa: [t => { arpejo(t, [76, 80, 83, 88], .045, .16, .075, 'triangle'); sopro('highpass', 5200, 7600, t, .3, .12, { atk: .1 }); tom('sine', 220, 440, t, .3, .14, { vib: [9, .04] }); },
    t => { metal(t, 1240, .34, .16); arpejo(t + .02, [88, 83, 80], .04, .12, .07, 'triangle'); tom('sine', 190, 70, t, .12, .55); }],
  elenita: [t => { sopro('bandpass', 3600, 700, t, .17, .5, { q: 2.2 }); tom('sawtooth', 980, 190, t, .15, .12); metal(t, 1900, .22, .09); },
    t => { metal(t, 1700, .28, .2); sopro('highpass', 4200, 2400, t, .07, .55); tom('sine', 200, 70, t, .1, .55); }],
  karen: [t => { tom('sine', 90, 260, t, .16, .55, { atk: .03 }); sopro('bandpass', 420, 2100, t, .24, .5, { q: 1.3, atk: .08 }); tom('pulso', 330, 660, t + .02, .16, .07); },
    t => { pancada(t, 3); tom('pulso', 660, 220, t, .12, .1); }],
  gui: [t => { tom('sine', 150, 80, t, .08, .6); sopro('bandpass', 1300, 600, t, .07, .4); for (let k = 0; k < 6; k++) sopro('bandpass', uns(3600), 2600, t + .05 + k * .034, .018, .26, { q: 3 }); sopro('bandpass', 700, 2200, t + .03, .16, .25, { atk: .05 }); },          // caixa e comprimidos
    t => { sopro('lowpass', 1500, 260, t, .13, .8); tom('sine', 140, 62, t, .11, .7); for (let k = 0; k < 8; k++) tom('triangle', uns(1500), 1000, t + .04 + k * .026, .02, .11); }],
  rainer: [t => { for (let k = 0; k < 6; k++) tom('sine', uns(300 + k * 40), 560 + k * 60, t + k * .035, .045, .2); sopro('bandpass', 500, 1600, t, .32, .46, { atk: .05 }); sopro('highpass', 5000, 6400, t + .06, .3, .1, { atk: .1 }); },          // café e vapor
    t => { sopro('bandpass', 2100, 380, t, .26, .6, { q: .8 }); sopro('highpass', 6000, 4600, t + .03, .34, .16); tom('sine', 180, 66, t, .1, .5); }],
  nadia: [t => { sopro('highpass', 2600, 1400, t, .05, .55); tom('sine', 235, 90, t, .1, .6); tom('sawtooth', 92, 158, t + .03, .13, .3, { dest: S.sujo, vib: [27, .18] }); tom('sawtooth', 158, 60, t + .15, .3, .36, { dest: S.sujo, vib: [31, .22] }); sopro('bandpass', 430, 900, t + .04, .34, .4, { q: 1.6, atk: .08 }); },          // tapa na bola e rugido
    t => { sopro('highpass', 2300, 1500, t, .04, .6); tom('sine', 220, 66, t, .13, .75); tom('sawtooth', 150, 62, t + .02, .24, .34, { dest: S.sujo, vib: [30, .2] }); }],
  marcos: [t => { for (let k = 0; k < 6; k++) sopro('highpass', 2500 + k * 340, 2600, t + k * .013, .012, .46); sopro('bandpass', 520, 2500, t + .07, .42, .46, { q: 1.4, atk: .13 }); arpejo(t + .1, [88, 91, 95, 100], .045, .09, .035, 'triangle'); },          // leque abrindo e vento
    t => { sopro('bandpass', 2500, 480, t, .25, .56, { q: 1.2 }); arpejo(t + .02, [95, 91, 88], .04, .08, .06, 'triangle'); tom('sine', 170, 70, t, .1, .5); }],
  ricky: [t => { for (let k = 0; k < 8; k++) sopro('highpass', uns(2300), 3700, t + k * .026, .017, .34); sopro('bandpass', 850, 2300, t + .05, .18, .3, { atk: .04 }); },          // páginas virando
    t => { tom('sine', 158, 56, t, .11, .8); sopro('highpass', 1800, 1300, t, .045, .55); for (let k = 0; k < 4; k++) sopro('highpass', uns(2500), 3400, t + .05 + k * .03, .015, .26); }],
  tundis: [t => { sopro('highpass', 2000, 4400, t, .07, .4); sopro('bandpass', 800, 2600, t + .04, .2, .3, { atk: .05 }); tom('triangle', uns(230), 150, t, .09, .35); },           // folha arrancada e paçoca voando
    t => { for (let k = 0; k < 10; k++) sopro('highpass', uns(3000), 2100, t + k * .019, .014, .42); tom('sine', 170, 66, t, .1, .55); }],
  vitinho: [t => { tom('triangle', 130, 780, t, .16, .42, { atk: .01 }); tom('triangle', 780, 430, t + .15, .1, .2); sopro('bandpass', 600, 2400, t, .16, .2, { atk: .05 }); },          // boing
    t => { sopro('highpass', 2600, 1500, t, .045, .6); for (let k = 0; k < 4; k++) tom('triangle', 430 - k * 55, 240 - k * 30, t + .03 + k * .05, .05, .3 - k * .055); }],
  victor: [t => { for (let k = 0; k < 5; k++) tom('triangle', uns(1700), 1100, t + k * .028, .03, .16); sopro('bandpass', 700, 2400, t, .2, .26, { atk: .04 }); },
    t => { for (let k = 0; k < 6; k++) { sopro('bandpass', uns(3400), 2200, t + k * .022, .02, .3, { q: 3 }); tom('triangle', uns(1300), 800, t + k * .022, .03, .12); } }],
  gusta: [t => { sopro('lowpass', 900, 300, t, .4, .45, { atk: .07 }); for (let k = 0; k < 9; k++) tom('sawtooth', uns(88 - k * 3), 62, t + .02 + k * .027, .024, .3, { dest: S.sujo }); },                // sim, é isso mesmo
    t => { sopro('lowpass', 1400, 160, t, .34, .6, { atk: .01 }); sopro('bandpass', 500, 240, t, .3, .3); }],
  kaioba: [t => { tom('sine', 190, 88, t, .1, .7); sopro('bandpass', 900, 500, t, .05, .3); sopro('lowpass', 1500, 380, t + .04, .4, .42, { atk: .07 }); },
    t => { tom('sine', 230, 80, t, .14, .7); sopro('lowpass', 2600, 200, t, .32, .55); }],
  marcelo: [t => { for (let k = 0; k < 5; k++) metal(t + k * .035, uns(2050 + k * 90), .13, .085); sopro('bandpass', 900, 2600, t, .14, .18, { atk: .03 }); },
    t => { for (let k = 0; k < 7; k++) metal(t + k * .03, uns(1700 + Math.random() * 1200), .16, .075); }],
  flavin: [t => { for (let k = 0; k < 7; k++) tom('sine', uns(260 + k * 70), 620 + k * 120, t + k * .03, .045, .24); sopro('bandpass', 700, 1900, t, .3, .36, { atk: .05 }); },
    t => { sopro('bandpass', 2400, 420, t, .28, .55, { q: .8 }); for (let k = 0; k < 5; k++) tom('sine', uns(500), 900 + k * 90, t + .04 + k * .035, .04, .2); }],
  leaninho: [t => { for (let k = 0; k < 7; k++) sopro('highpass', 2800, 4600, t + Math.random() * .2, .018, .34); tom('sawtooth', 110, 230, t, .24, .32, { dest: S.sujo }); tom('square', 1760, 1760, t, .05, .05); tom('square', 2350, 2350, t + .06, .07, .05); },
    t => { for (let k = 0; k < 9; k++) sopro('highpass', 2400, 4000, t + k * .02, .016, .42); tom('sawtooth', 130, 60, t, .26, .5, { dest: S.sujo }); }],
  brayar: [t => { sopro('bandpass', 500, 3800, t, .2, .32, { q: 1.6, atk: .13 }); sopro('bandpass', 700, 2600, t + .02, .16, .16, { atk: .08 }); },
    t => { sopro('highpass', 3800, 2600, t, .045, .75); tom('square', 1500, 300, t, .03, .14); sopro('bandpass', 1700, 700, t + .02, .14, .3, { dest: S.eco }); }],
  gregolino: [t => { tom('sawtooth', 175, 88, t, .5, .5, { dest: S.sujo, atk: .04, vib: [27, .16] }); sopro('bandpass', 750, 380, t, .46, .4, { q: 2, atk: .05 }); tom('sawtooth', 262, 120, t + .03, .4, .14, { corte: 1300, vib: [33, .2] }); },
    t => { sopro('highpass', 2000, 1500, t, .03, .6); pancada(t + .01, 2); tom('sawtooth', 120, 60, t + .02, .22, .4, { dest: S.sujo, vib: [30, .2] }); }],
  crimson: [t => { tom('sine', 62, 128, t, .6, .8, { atk: .16, vib: [9, .08] }); tom('sine', 930, 230, t, .5, .1, { vib: [13, .1] }); sopro('bandpass', 2200, 260, t, .5, .22, { q: 4, atk: .2 }); },
    t => { tom('sine', 330, 32, t, .4, .85); sopro('bandpass', 2600, 160, t, .34, .4, { q: 2 }); }],
  olvie: [t => { for (const [k, v] of [[0, .6], [.075, .6], [.15, 1]]) { tom('triangle', uns(560), 380, t + k, .075, .6 * v); tom('sine', 270, 180, t + k, .09, .6 * v); sopro('bandpass', 1900, 1200, t + k, .025, .4 * v); } },        // tung, tung, tung
    t => { tom('triangle', 700, 420, t, .08, .7); sopro('highpass', 2600, 2000, t, .03, .5); tom('sine', 240, 90, t, .1, .6); }],
  barauna: [t => { sopro('bandpass', 600, 2600, t, .2, .3, { atk: .05 }); tom('pulso', 300, 720, t, .16, .07); for (let k = 0; k < 3; k++) tom('sine', uns(300), 900, t + .05 + k * .05, .03, .24); },
    t => { for (let k = 0; k < 10; k++) { const q = t + Math.random() * .2; tom('sine', uns(300), 1000, q, .03, .34); sopro('highpass', 2600, 3600, q, .012, .3); } }],
  bandoleiro: [t => { tom('sine', 700, 2600, t, .2, .12, { atk: .02 }); tom('sine', 1400, 5200, t, .2, .04, { atk: .02 }); sopro('highpass', 3800, 5200, t + .19, .02, .5); sopro('highpass', 2600, 3400, t + .225, .022, .36); },   // flash carregando e o clique
    t => { sopro('highpass', 3200, 5200, t, .025, .6); sopro('highpass', 2400, 3000, t + .05, .03, .45); tom('sine', 2600, 900, t, .18, .12); sopro('bandpass', 1800, 500, t, .16, .32); }],
  abneias: [t => { sopro('bandpass', 900, 3200, t, .18, .28, { atk: .05 }); for (let k = 0; k < 4; k++) metal(t + .03 + k * .04, uns(2800 + k * 320), .12, .05); },
    t => { for (let k = 0; k < 8; k++) sopro('highpass', uns(4200), 2600, t + k * .018, .014, .42); for (let k = 0; k < 4; k++) metal(t + k * .03, uns(3000 + Math.random() * 1400), .2, .06); tom('triangle', 900, 260, t, .08, .35); }],         // gelo quebrando
  bumbum: [t => { sopro('highpass', 2600, 4600, t, .42, .22, { atk: .08 }); sopro('bandpass', 700, 2400, t, .2, .35, { atk: .05 }); for (let k = 0; k < 6; k++) sopro('highpass', 3500, 5000, t + Math.random() * .36, .01, .3); },          // gordura na brasa
    t => { sopro('lowpass', 2200, 200, t, .24, .6); sopro('highpass', 3000, 2200, t, .3, .2); tom('sine', 170, 60, t, .14, .65); }],
  rangel: [t => { sopro('lowpass', 2400, 320, t, .5, .62, { atk: .06 }); tom('sawtooth', 82, 48, t, .42, .4, { dest: S.sujo, vib: [21, .12] }); sopro('bandpass', 1200, 3000, t, .22, .18, { atk: .1 }); },
    t => { sopro('lowpass', 3000, 160, t, .42, .7); tom('sine', 120, 40, t, .26, .7); }],
};

const ultimoSom = {};
function toca(nome, f, extra) {
  if (!au || au.state !== 'running' || SEM_SOM.has(nome)) return;
  const t = au.currentTime; if (t - (ultimoSom[nome] ?? -9) < .028) return; ultimoSom[nome] = t;
  const pan = f?.x !== undefined && luta ? limita((f.x - luta.cam) / 260, -.6, .6) : 0;
  if (pan) { ONDE = au.createStereoPanner(); ONDE.pan.value = pan; ONDE.connect(S.efeito); } else ONDE = S.efeito;
  SONS[nome]?.(t + .001, f, extra);
  if (nome === 'super' || nome === 'nocaute') { const g = canal?.gain; if (g) { g.cancelScheduledValues(t); g.setTargetAtTime(.25, t, .03); g.setTargetAtTime(.75, t + .9, .3); } }   // abaixa a música um instante
}
const SEM_SOM = new Set();     // sons desligados (a tela de título usa para lutar em silêncio)

// ---------------------------------------------------------------- narrador (voz do próprio aparelho, se houver uma em português)
let vozNarrador;
function achaNarrador() { try { const v = speechSynthesis.getVoices().filter(v => /^pt/i.test(v.lang)); vozNarrador = v.find(x => /BR/i.test(x.lang) && x.localService) || v.find(x => /BR/i.test(x.lang)) || v[0]; } catch { } }
try { achaNarrador(); speechSynthesis.addEventListener('voiceschanged', achaNarrador); } catch { }
// no aplicativo quem fala é a voz do Android, porque o navegador de dentro dele não tem uma
const temNarrador = () => !!vozNarrador || !!globalThis.App?.temVoz?.();
function calaNarrador() { try { globalThis.App?.cala?.(); speechSynthesis.cancel(); } catch { } }
function narra(texto) {
  if (!OPC.narrador || !OPC.volGeral) return; if (globalThis.App?.narra) return App.narra(texto, Math.min(1, OPC.volGeral * OPC.volVozes / 70)); if (!vozNarrador) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(texto); u.voice = vozNarrador; u.lang = vozNarrador.lang; u.pitch = .55; u.rate = 1.02; u.volume = Math.min(1, OPC.volGeral * OPC.volVozes / 70); speechSynthesis.speak(u); } catch { }
}

// =====================================================================
//  MÚSICA (chiptune gerado na hora)
//  melodia: 8 notas por compasso. 0-9 e a-e = grau da escala, _ segura a nota, - pausa.
//  baixo: 16 passos. 0 = nota do acorde, 4 = quinta, 8 = oitava. k/s/h = bumbo, caixa, chimbal.
// =====================================================================
const MENOR = [0,2,3,5,7,8,10], HARM = [0,2,3,5,7,8,11], MAIOR = [0,2,4,5,7,9,11], FRIGIO = [0,1,3,5,7,8,10];
const MUSICAS = {
  titulo: { bpm:124, tom:45, escala:MENOR, acordes:[0,5,6,0,0,5,3,4], baixo:'0..0..0.0..0.0.8', k:'x..x..x.x..x..x.', s:'....x.......x..x', h:'x.x.x.x.x.x.x.xx', arp:1, peso:1, coro:1,
    melodia:'4_4-4_7_ 9_7_5_4_ 8_6_8_a_ b_____a9 b_9_7_9_ a_9_7_5_ 3_5_7_a_ 8_6_4_6_' },
  selecao: { bpm:112, tom:50, escala:HARM, acordes:[0,5,3,4,0,5,3,4], baixo:'0.....0.0...0...', k:'x.......x.x.....', s:'....x.......x...', h:'..x...x...x...x.', arp:.7,
    melodia:'0_4_2_4_ 5_7_5_2- 3_5_7_5_ 4_____2_ 7_4_2_4_ 9_7_5_7_ a_7_5_3_ 4_6_8___' },
  templo: { bpm:132, tom:52, escala:MENOR, acordes:[0,5,6,0,3,5,6,6], baixo:'0.0.8.0.0.8.0.8.', k:'x...x...x...x.x.', s:'....x.......x..x', h:'x.x.x.x.x.x.x.x.', arp:1,
    melodia:'4_24_579 7_5_7_97 8_6_8_a8 7_4_2_-- 5_35_67_ 9_7_5_78 8_a8_6_5 6_8_a___' },
  farmacia: { bpm:138, tom:48, escala:MAIOR, acordes:[0,3,4,0,5,3,4,4], baixo:'0..0..8.0..0..4.', k:'x..x..x.x..x....', s:'....x.......x...', h:'x.xxx.xxx.xxx.xx', arp:1,
    melodia:'4_7-4-24 5_3-5-78 8_6-4-68 7_4-2-0- 5_7-9-75 7_5-3-57 8_b-8-68 4_6_8___' },
  loterica: { bpm:150, tom:53, escala:MAIOR, acordes:[0,5,1,4,0,5,1,4], baixo:'0...4...0...4.8.', k:'x.....x.x.....x.', s:'...x..x....x.x..', h:'x.x.x.x.x.x.x.x.', arp:1.1,
    melodia:'7--4-7-9 9--7-5-7 8--5-3-5 6-8-b-8- 7--9-b-9 c-b-9-7- 8-a-8-5- 4-6-8-6-' },
  quadra: { bpm:96, tom:43, escala:MENOR, acordes:[0,0,5,6,0,0,5,6], baixo:'0..0....0.0...8.', k:'x..x....x.x.....', s:'....x.......x..x', h:'x.xxx.x.x.xxx.xx', arp:.8,
    melodia:'0--2--4- 4-2-0--- 5--7--9- 8-6-4-6- 7--4--2- 0-2-4-7- 9--7--5- 6-8-a---' },
  laje: { bpm:104, tom:48, escala:MAIOR, acordes:[0,5,1,4,0,5,1,4], baixo:'0..04...0..04.8.', k:'x..x....x..xx...', s:'..x..x.x..x..x.x', h:'x.xxx.x.xx.x.xx.', arp:1.7,
    melodia:'7-9-b-97 9--7-5-7 8-5-8-a8 8--6-4-6 7-9-b-c- c-b-9-7- 8-a-8-53 4-6-8---' },
  estudio: { bpm:126, tom:45, escala:MENOR, acordes:[0,0,5,5,3,3,6,6], baixo:'..0...0...0...08', k:'x...x...x...x...', s:'....x.......x...', h:'..x...x...x...xx', arp:1.5, coro:.8,
    melodia:'7-7-9-7- b---9--- 7-7-9-7- 5---4--- 5-5-7-5- 9---7--- 6-6-8-6- d---b-9-' },
  dindin: { bpm:148, tom:55, escala:MAIOR, acordes:[0,0,4,4,3,0,4,0], baixo:'0..4..8.0..4..8.', k:'x..x..x.x..x..x.', s:'......x.......x.', h:'x.xxx.xxx.xxx.xx', arp:.9,
    melodia:'4-4-7--9 7-4-2--- 8-8-6--8 6-4-1--- 5-5-7--a 9-7-4--- 8-6-4-6- 7-----4-' },
  churrasco: { bpm:112, tom:43, escala:MAIOR, acordes:[0,5,1,4,2,5,1,4], baixo:'0...0..40...0.8.', k:'....x.......x.x.', s:'x..x..x...x.x...', h:'x.xxx.xxx.xxx.xx', arp:1.3,
    melodia:'b-b-9-7- 9--7-5-7 8-8-a-8- b--8-6-- 9-9-b-d- c--9-7-- 8-a-c-a- b-----7-' },
  cantina: { bpm:118, tom:50, escala:MAIOR, acordes:[0,5,1,4,0,3,1,4], baixo:'0..4..0.0..4.8..', k:'x..x....x..x....', s:'..x..x.x..x..x.x', h:'x.xxx.xxx.xxx.xx', arp:1.3,
    melodia:'4-7-9-97 5--4--2- 3-5-8-85 6--4---- 7-9-b-b9 a--7--5- 3-5-8-a- 8---6-4-' },
  caderno: { bpm:94, tom:53, escala:MAIOR, acordes:[0,3,5,4,0,3,1,4], baixo:'0.....0...4.....', k:'x.....x...x.....', s:'....x.......x..x', h:'x.x.x.x.x.x.x.xx', arp:1.7,
    melodia:'7---4-2- 5-7-9--- 9---7-5- 6-4-6--- b---9-7- 5-7-a--- 8-a-8-5- 6---4---' },
  ginasio: { bpm:142, tom:50, escala:MAIOR, acordes:[0,4,5,3,0,4,3,4], baixo:'0.0.8.0.0.8.0.8.', k:'x...x...x...x.x.', s:'....x.......x..x', h:'x.x.x.x.x.x.x.xx', arp:1, peso:1,
    melodia:'7-7-b_9_ 8-6-4___ 9-9-c_b_ a_9_7___ 7-7-b_e_ d_b_9_b_ c-b-a_7_ 8_b_8---' },
  arena: { bpm:126, tom:45, escala:MENOR, acordes:[0,5,2,6,0,5,3,6], baixo:'0.8.0.8.0.8.0.8.', k:'x...x...x...x...', s:'....x.......x...', h:'..x...x...x...xx', arp:1.3, coro:1,
    melodia:'7-7-b_-9 a_9-7_-5 6-6-9_-b d_b-9_8_ e-e-b_-9 a_9-7_-c c-b-a_-9 8_9_b___' },
  manga: { bpm:154, tom:47, escala:MENOR, acordes:[5,6,0,0,5,6,2,4], baixo:'0.000.000.000.88', k:'x..x..x.x..x..x.', s:'....x.......x..x', h:'x.x.x.x.x.x.x.xx', arp:1, peso:1,
    melodia:'9-b-c_b_ d_c_b_a- b_9_7_-9 b___--9b c-c-e_c_ d_b_8_a- b-b-d_b_ b_a_8___' },
  bosque: { bpm:120, tom:45, escala:HARM, acordes:[0,5,3,4,0,5,1,4], baixo:'0...4...0...4.8.', k:'x.....x.x.......', s:'....x.......x..x', h:'..x.x.x...x.x.x.', arp:1.3, coro:1.2,
    melodia:'7_b_9_b_ c_b_9_7_ a_9_7_5_ 8_6_4___ 7_b_e_b_ c_9_7_9_ a_8_5_8_ b_d_b-8-' },
  castelo: { bpm:156, tom:50, escala:MENOR, acordes:[0,6,5,4,0,6,3,4], baixo:'0.0.0.0.8.0.4.0.', k:'x...x.x.x...x.x.', s:'....x.......x..x', h:'x.x.x.x.x.x.x.xx', arp:1.2, peso:1, coro:.8,
    melodia:'b_a_9_7_ a_8_6_8_ 9_7_5_7_ 8_b_8_6_ b-b-c_b_ a-a-b_a_ c_a_7_a_ b_d_b_8_' },
  circo: { bpm:152, tom:48, escala:MAIOR, acordes:[0,0,4,4,4,4,0,0], baixo:'0...4...0...4...', k:'x.......x.......', s:'....x.......x.x.', h:'..x...x...x...x.', arp:.9,
    melodia:'45457_9_ b_9_7_4_ 8_6_8_b_ d_b_8_6_ 6_8_a_8_ b_a_8_6_ 7_9_b_9_ 7_4_7-7-' },
  avenida: { bpm:132, tom:43, escala:MENOR, acordes:[0,0,3,3,5,5,6,4], baixo:'0..0..8.0..0.8.4', k:'x..x..x.x...x...', s:'....x.......x..x', h:'x.xxx.xxx.xxx.xx', arp:1.2, peso:1, coro:.8,
    melodia:'7-79-7b- b-9-7-4- a-ac-a7- 7-5-7-a- c-ce-c9- 9-7-9-c- d-d-a-8- b-8-6---' },
  jardim: { bpm:144, tom:48, escala:MAIOR, acordes:[0,5,1,4,0,5,3,4], baixo:'0..04...0..04.8.', k:'x..x....x..x....', s:'....x..x....x...', h:'x.x.x.x.x.x.x.x.', arp:1, coro:1.1,
    melodia:'b__9b___ c__b9___ a__8a___ b__a8___ b__9b_e_ c_b_9_7_ a_9_7_5_ 8_6_8_b_' },
  calculo: { bpm:140, tom:50, escala:MAIOR, acordes:[0,3,4,0,5,3,1,4], baixo:'0..04.0.8..04.0.', k:'x..x..x.x..x..x.', s:'....x.......x...', h:'x.x.x.x.x.x.x.xx', arp:1.1, coro:.7,
    melodia:'4_7_9_7_ a_9_7_5_ 8_b_a_8_ 9_7_4___ c_b_9_7_ a_c_a_7_ 8_a_8_5_ b_8_6_4_' },
  taverna: { bpm:126, tom:45, escala:MENOR, acordes:[0,6,0,4,0,6,3,4], baixo:'0..0..0.4..4..4.', k:'x.....x.x.....x.', s:'...x..x....x..x.', h:'x..x..x.x..x..x.', arp:1.2, coro:1,
    melodia:'7_79b_9_ a_8a8_6_ 7_9bc_b_ b___8_6_ e_dcb_9_ a_8ad_a_ c_a_7_a_ 8_b_8___' },
  praca: { bpm:112, tom:52, escala:MAIOR, acordes:[0,4,5,3,0,4,3,3], baixo:'0..0...04..4...4', k:'x.......x.......', s:'....x.......x...', h:'..x...x...x...x.', arp:.8, coro:1.1,
    melodia:'9_7_4_7_ 8___6_4_ 7_9_c_9_ a___7___ b_9_7_9_ 8_b_8_6_ a_c_a_7_ 5_7_5___' },
  oficina: { bpm:164, tom:46, escala:MAIOR, acordes:[0,0,1,4,5,1,4,0], baixo:'0.4.8.4.0.4.8.4.', k:'x...x...x...x...', s:'..xx..x...xx..xx', h:'x.x.x.x.x.x.x.x.', arp:1, peso:1,
    melodia:'79b9e-b- b97b9-7- 8ac-a-8- b-8-6-4- 9bc-b-9- a-c-a-8- 6-8-b-d- e-b-7---' },
  chefao: { bpm:164, tom:50, escala:HARM, acordes:[0,5,3,4,0,5,3,4], baixo:'0000800000008080', k:'x.x.x.x.x.x.x.xx', s:'....x.......x...', h:'x.x.x.x.x.x.x.x.', arp:1.2, peso:1, coro:1,
    melodia:'7_78_7_4 5_57_9_7 5_35_7_a 8_6_4_6_ 7_9_b_9_ c_b_9_7_ a_7_5_3_ 4_6_8_b-' },
  vazio: { bpm:146, tom:41, escala:FRIGIO, acordes:[0,1,0,5,0,1,3,1], baixo:'0.00.00.0.00.080', k:'x..x..x...x.x.x.', s:'....x..x....x...', h:'x.xxx.xxx.xxxxxx', arp:1.3, peso:1, falha:1,
    melodia:'7-7-8-7- 8--5--8- b-b-a-8- 9---7-5- 7-b-e-b- d--c--8- a-7-5-3- 8-8-1-8-' },
  treino: { bpm:100, tom:50, escala:MAIOR, acordes:[0,3,5,4], baixo:'0.....0...0.....', k:'x.......x.......', s:'....x.......x...', h:'..x...x...x...x.', arp:1.2,
    melodia:'4___2___ 5___7___ 7___5_4_ 6___----' },
  dialogo: { bpm:84, tom:45, escala:MENOR, acordes:[0,5,3,4], baixo:'0.......0.0.....', k:'x.........x.....', s:'................', h:'....x.......x...', arp:.6, coro:1.3,
    melodia:'4_____2_ 0_____2_ 3___5___ 4_______' },
  perigo: { bpm:150, tom:45, escala:FRIGIO, acordes:[0,1,0,1], baixo:'0.0.0.0.0.0.0.0.', k:'x...x...x...x...', s:'................', h:'..x...x...x...xx', arp:.9,
    melodia:'7---7--- 8---8--- 7---7--- 8-7-8-b-' },
  vitoria: { bpm:126, tom:48, escala:MAIOR, acordes:[0,3,4,0], baixo:'0...0.4.8...4...', k:'x...x...x...x...', s:'....x.......x.x.', h:'x.x.x.x.x.x.x.x.', arp:1,
    melodia:'4-4-4_7_ 9_7_5_7_ 8-8-8_b_ e___b_--' },
  final: { bpm:82, tom:50, escala:MAIOR, acordes:[0,5,3,4,5,3,4,0], baixo:'0.......0...4...', k:'x.......x.......', s:'....x.......x...', h:'..x...x...x...x.', arp:1, coro:1.2,
    melodia:'4___7___ 9_7_5___ a___7___ 8_6_4___ 5___7_9_ a_9_7___ 8_6_8_b_ 9___7___' },
};
let faixa = null, querMusica = null, passoM = 0, proxM = 0, canal = null;
const nota = (M, g, oit = 0) => 440 * 2 ** ((M.tom + oit * 12 + M.escala[g % 7] + 12 * (g / 7 | 0) - 69) / 12);

function instrumento(tipo, f, t, dur, v, corte, dest = canal) {
  const o = au.createOscillator(), g = au.createGain(); if (tipo === 'pulso') o.setPeriodicWave(PULSO); else o.type = tipo; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.setValueAtTime(v * .75, t + Math.max(.01, dur * .6)); g.gain.linearRampToValueAtTime(0, t + dur);
  if (corte) { const q = au.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = corte; o.connect(q).connect(g); } else o.connect(g);
  g.connect(dest); o.start(t); o.stop(t + dur + .02); return o;
}
const prato = (t, dur, v, freq) => sopro('highpass', freq, freq, t, dur, v, { dest: canal });
function bumbo(t) { tom('sine', 150, 42, t, .16, .36, { dest: canal }); sopro('highpass', 2500, 2500, t, .008, .08, { dest: canal }); }

function tocaPasso(M, p, t, d16) {
  M.notas ||= M.melodia.replaceAll(' ', '');
  const comp = (p / 16 | 0) % M.acordes.length, s = p % 16, ac = M.acordes[comp], b = M.baixo[s];
  if (M.falha && Math.random() < .08) { for (let k = 0; k < 4; k++) instrumento('square', nota(M, 7 + (Math.random() * 7 | 0), 1), t + k * d16 / 4, d16 / 5, .03, 5000); }   // o Vazio "engasga"
  if (M.k[s] === 'x') bumbo(t);
  if (M.s[s] === 'x') { prato(t, .14, .17, 1400); instrumento('triangle', 190, t, .07, .12); }
  if (M.h[s] === 'x') prato(t, .035, s % 4 === 2 ? .06 : .035, 7500);
  if (b !== '.') { const f = nota(M, ac + (b === '4' ? 4 : 0), b === '8' ? 0 : -1); instrumento('triangle', f, t, d16 * 1.7, .23); instrumento('sawtooth', f, t, d16 * 1.5, M.peso ? .085 : .045, M.peso ? 900 : 600); }
  instrumento('pulso', nota(M, ac + [0, 2, 4, 7][s % 4], 1), t, d16 * .8, .02 * M.arp, 2600);                              // arpejo
  if (M.coro && s === 0) for (const g of [0, 2, 4]) { const f = nota(M, ac + g, 0); for (const q of [.996, 1.004]) { const o = instrumento('sawtooth', f * q, t, d16 * 16, .016 * M.coro, 900); o.detune.value = q > 1 ? 3 : -3; } }   // coro de fundo
  if (s % 2 === 0) {
    const i = comp * 8 + s / 2, q = M.notas[i];
    if (q !== '-' && q !== '_') {
      let len = 1; while (M.notas[i + len] === '_') len++;
      const f = nota(M, parseInt(q, 16), 1), dur = len * d16 * 2 * .92, o = instrumento('pulso', f, t, dur, .06, 4200); instrumento('square', f * 1.003, t, dur, .022, 3000);
      if (len > 2) { const l = au.createOscillator(), lg = au.createGain(); l.frequency.value = 5.5; lg.gain.value = f * .008; l.connect(lg).connect(o.frequency); l.start(t + d16 * 2); l.stop(t + dur); }
      instrumento('pulso', f, t + d16 * 3, dur * .6, .016, 2200);                                                          // eco
      if (M.peso) instrumento('sawtooth', f / 2, t, dur, .03, 1800);
    }
  }
}
const trocaMusica = nome => { querMusica = nome; };
function cuidaMusica() {
  if (!au || au.state !== 'running') return;
  if (!canal) { canal = au.createGain(); canal.gain.value = .75; canal.connect(S.musica); }
  const t = au.currentTime;
  if (querMusica !== faixa) { faixa = querMusica; passoM = 0; proxM = t + .06; canal.gain.cancelScheduledValues(t); canal.gain.setValueAtTime(0, t); canal.gain.linearRampToValueAtTime(.75, t + .12); }
  if (!faixa || !OPC.volMusica) return;
  if (proxM < t - .3) proxM = t + .05;                                                                                    // voltou de uma pausa
  const M = MUSICAS[faixa], aperto = luta && PALCOS[faixa] && luta.fase === 'luta' && Math.min(luta.p[0].vida, luta.p[1].vida) < VIDA / 4 ? 1.14 : 1;   // acelera com vida baixa
  while (proxM < t + .2) { const d = 60 / M.bpm / 4 / aperto; tocaPasso(M, passoM++, proxM, d); proxM += d; }
}
