// =====================================================================
//  POSE DE BASE: o jeito de cada um ficar parado.
//  ritmo = como o corpo se mexe (lista RITMOS), mania = pose que aparece depois de um tempo esperando,
//  extra(x, y, l, q, k, s) = o que é desenhado junto. x, y = ponto do corpo dado em "mao" [frente, altura], k = quadro da base, s = roupa.
//  anima = [ordem dos quadros, duração de cada um], para quem tem a base desenhada em 4 quadros (poses 16 a 19).
//  flutua = fica no ar. tique = treme de vez em quando.
// =====================================================================

// dx e dy = quanto o tronco anda e desce (em pontos do sprite). sobe = tira o corpo do chão
const RITMOS = {
  respira: q => ({ dy: 1.2 - Math.cos(q * .07) * 1.2 }),
  pesado:  q => ({ dy: 1.8 - Math.cos(q * .052) * 1.8, sx: 1 + (1 - Math.cos(q * .052)) * .008 }),
  batida:  q => { const t = q % 29; return { dy: t < 5 ? t * .7 : Math.max(0, 3.5 - (t - 5) * .24), dx: q % 58 < 29 ? 1 : -1 }; },
  quica:   q => { const s = Math.abs(Math.sin(q * .125)); return { sobe: s * 2.4, dy: (1 - s) * 2.6 }; },
  ginga:   q => ({ dx: Math.sin(q * .075) * 6, dy: 1.4 - Math.cos(q * .15) * 1.4 }),
  balanca: q => ({ dx: Math.sin(q * .042) * 3.4, dy: .7 - Math.cos(q * .084) * .7 }),
  pisa:    q => ({ dx: Math.sin(q * .085) * 5, dy: Math.abs(Math.cos(q * .085)) * 3 }),
  tique:   q => { const t = q % 140; return t < 12 ? { dx: t % 4 < 2 ? 4 : -4, dy: 1 } : { dx: Math.sin(q * .03) * 2, dy: .8 - Math.cos(q * .06) * .8 }; },
  flutua:  q => ({ sobe: 8 + Math.sin(q * .05) * 3, dx: Math.sin(q * .031) * 2.6 }),
};
const vapor = (x, y, q, cor, n = 3) => { for (let k = 0; k < n; k++) { const o = (q * .45 + k * 30 / n) % 30; c.globalAlpha = .5 * (1 - o / 30); pinta(x + Math.sin(o * .2 + k * 2) * 3, y - o * .8, 1.5 + o * .1, cor); } c.globalAlpha = 1; };
const faisca = (x, y, r) => { c.fillStyle = '#ffffff'; c.fillRect(x - r | 0, y | 0, r * 2 + 1, 1); c.fillRect(x | 0, y - r | 0, 1, r * 2 + 1); };

const BASES = {
  victor:     { anima: [[0, 0, 1, 1, 2, 2, 3], 9], mao: [5, 81], extra: (x, y, l, q) => { const t = q % 200; if (t < 14) faisca(x, y, Math.round(Math.sin(t / 14 * Math.PI) * 4)); } },
  gusta:      { anima: [[0, 1, 2, 2, 1, 3], 12], mao: [12, 69], extra: (x, y, l, q) => vapor(x, y, q, '#d8d8e0') },
  kaioba:     { anima: [[0, 1, 2, 3], 6], mania: 15 },
  marcelo:    { anima: [[0, 0, 0, 1, 2, 2, 3], 7], mao: [22, 73], extra: (x, y, l, q, k) => { if (k === 2) faisca(x, y, q % 8 < 4 ? 3 : 2); } },
  flavin:     { anima: [[0, 1, 2, 3], 10], mao: [18, 77], extra: (x, y, l, q) => { for (let k = 0; k < 3; k++) { const o = (q * .4 + k * 9) % 27; c.globalAlpha = 1 - o / 27; pinta(x + Math.sin(o * .3 + k) * 3, y - o * .8, 1.5, '#8ae4ff'); } c.globalAlpha = 1; } },
  leaninho:   { anima: [[0, 1, 0, 2, 3, 2], 7], mao: [11, 54], extra: (x, y, l, q) => luz(x, y, 15 + (q % 40 < 6 ? 5 : 0), '#8ad8ff55') },
  brayar:     { anima: [[0, 0, 0, 1, 1, 2, 2, 2, 3], 10] },
  gregolino:  { anima: [[0, 1, 1, 0, 2, 2], 9] },
  crimson:    { anima: [[0, 1, 2, 3], 7], flutua: true, mao: [26, 56], extra: (x, y, l, q, k, s) => luz(x, y, 20 + Math.sin(q * .1) * 4, ['#5ab0ff66', '#ff6a6a66', '#5affb866', '#ffe27a66'][s]) },
  olvie:      { anima: [[0, 1, 2, 3], 6], tique: true },
  barauna:    { anima: [[0, 0, 1, 2, 2, 1, 3], 12] },
  bandoleiro: { anima: [[0, 0, 1, 2, 1, 3], 11], mao: [27, 90], extra: (x, y, l, q) => { const t = q % 210; if (t < 7) { luz(x, y, 46 * (1 - t / 7), '#ffffffcc'); faisca(x, y, 9 - t); } } },
  abneias:    { anima: [[0, 1, 1, 0, 2, 2], 8], mania: 15 },
  bumbum:     { anima: [[0, 1, 2, 2, 0, 3, 3], 10], mao: [33, 60], extra: (x, y, l, q) => vapor(x, y, q, '#ffe9d6') },
  tundis:     { anima: [[0, 1, 2, 1, 2, 1, 2, 3, 3], 7], mao: [11, 62], extra: (x, y, l, q, k) => { if (k === 1 || k === 2) { c.fillStyle = '#ffd86a'; c.fillRect(x + Math.sin(q * .8) * 3 | 0, y - 3 | 0, 1, 1); } } },
  vitinho:    { anima: [[0, 1, 2, 1, 0, 1, 2, 1, 3, 3], 7] },
  nadia:      { anima: [[0, 1, 2, 1], 7], mania: 15 },
  marcos:     { anima: [[0, 1, 2, 3], 6] },
  ricky:      { anima: [[0, 0, 1, 1, 2, 2, 3, 3], 13] },
  tyler:      { anima: [[0, 1, 2, 3], 11], mao: [41, 69], extra: (x, y, l, q) => { for (let k = 0; k < 4; k++) { const o = (q * .35 + k * 8) % 32; c.globalAlpha = 1 - o / 32; pinta(x + Math.sin(o * .22 + k * 1.7) * 5, y - o * .8, 2.4 - o * .05, k % 2 ? '#7a5ae0' : '#140c22'); } c.globalAlpha = 1; } },
  isa:        { anima: [[0, 1, 2, 2, 1, 3], 9], mao: [11, 50], extra: (x, y, l, q, k) => { y -= [0, 1, 3, 0][k]; luz(x, y, 20 + Math.sin(q * .08) * 5, '#d8b0ff77'); const a = q * .05; faisca(x + Math.cos(a) * 12, y + Math.sin(a * 1.7) * 9, 1); } },
  elenita:    { anima: [[0, 0, 1, 2, 2, 3], 11], mania: 10 },
  karen:      { anima: [[0, 1, 2, 1], 8], mao: [35, 62], extra: (x, y, l, q) => { const t = q % 170; if (t < 18) estrela(x + l * 4, y - 8 - t * .4, Math.sin(t / 18 * Math.PI) * 6, '#ffe27a'); } },
  gui:        { anima: [[0, 2, 0, 2, 0, 2, 0, 3, 3, 3], 7] },
  fernando:   { anima: [[0, 1, 2, 2, 1, 3], 11], mania: 15 },
  lucas:      { anima: [[0, 1, 2, 2, 1, 3], 8], mao: [24, 68], extra: (x, y, l, q, k, s) => luz(x, y - [0, 3, 5, 0][k], 16 + Math.sin(q * .1) * 3, ['#ff5a5a55', '#5a8aff55', '#5aff8a55', '#ffe27a55'][s]) },
  pedro:      { anima: [[0, 0, 1, 2, 2, 1, 3], 11] },
  viturino:   { anima: [[0, 1, 2, 3], 6], mania: 15 },
  rangel:     { anima: [[0, 1, 2, 3], 6], mao: [24, 78], extra: (x, y, l, q, _, s) => { const azul = s === 1; luz(x, y, 28 + Math.sin(q * .3) * 3, azul ? '#4aa8ff66' : '#ff9a3a66'); for (let k = 0; k < 3; k++) { const o = (q * .5 + k * 8) % 24; c.fillStyle = k % 2 ? (azul ? '#d0fbff' : '#ffd86a') : azul ? '#2a9cff' : '#ff8a3a'; c.globalAlpha = 1 - o / 24; c.fillRect(x + Math.sin(o * .3 + k * 2) * 4 | 0, y - 8 - o | 0, 2, 2); } c.globalAlpha = 1; } },
  rainer:     { anima: [[0, 0, 0, 0, 3, 1, 1, 2, 2, 1, 3], 12], mao: [12, 70], extra: (x, y, l, q, k) => { if (k === 0 || k === 3) vapor(x, y, q, '#ffffff'); } },
};
const y0 = () => CHAO;

// quadro da base neste instante (0 a 3)
function quadroDaBase(id, q) { const a = BASES[id].anima; return a ? a[0][(q / a[1] | 0) % a[0].length] : 0; }
// desenha alguém na pose de base. t = há quanto tempo está parado, op = opções que vão para o sprite
function desenhaBase(id, skin, x, y, lado, t = 0, fase = 0, op = {}) {
  const B = BASES[id], q = quadro + fase * 37; if (B.mania && t % 460 > 380) return sprite(id, skin, B.mania === 10 ? Q.gancho : B.mania, x, y + (B.mania === 10 ? -Math.sin((t % 460 - 380) / 80 * Math.PI) * 14 : 0), lado, { ...op, sy: 1 + Math.sin(q * .1) * .012 });
  if (B.anima) { const k = quadroDaBase(id, q); if (B.flutua) y -= 8 + Math.sin(q * .05) * 3; if (B.tique && q % 140 < 12) x += q % 4 < 2 ? 1.5 : -1.5; sprite(id, skin, Q.base + k, x, y, lado, op); if (B.extra && !op.cor) B.extra(x + lado * B.mao[0], y - B.mao[1], lado, q, k, skin); return; }
  const M = RITMOS[B.ritmo](q), sobe = M.sobe || 0;
  sprite(id, skin, Q.base, x, y - sobe, lado, { ...op, sx: (op.sx ?? 1) * (M.sx || 1), mexe: { dx: M.dx || 0, dy: M.dy || 0 } });
  if (B.extra && !op.cor) B.extra(x + lado * B.mao[0], y - sobe - B.mao[1] + (M.dy || 0) * .5, lado, q);
}
