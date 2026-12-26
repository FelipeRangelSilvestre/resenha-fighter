// =====================================================================
//  DESENHO: imagens, lutadores, magias, partículas e placar.
// =====================================================================

const tela = document.getElementById('tela'), c = tela.getContext('2d');
let ESC = 4;                                   // quantos pixels reais cada pixel do mundo ocupa

// ---------------------------------------------------------------- imagens
const IMG = {}, CARGAS = {};
function carrega(nome) {
  return CARGAS[nome] ||= new Promise((ok, erro) => { const i = new Image(); i.onload = () => { IMG[nome] = i; ok(i); }; i.onerror = () => { delete CARGAS[nome]; erro(new Error(nome)); }; i.src = 'sprites/' + nome + '.png'; });
}
const arquivo = (id, skin) => id + '_' + skin;                          // victor + 2 = sprites/victor_2.png
// tudo que uma luta precisa: folhas de golpes e figuras grandes dos dois
function carregaLutador(n, skin) {
  const nome = arquivo(ELENCO[n].id, skin);
  return Promise.all([carrega(nome), carrega('g_' + nome)]);
}
// silhueta de uma cor só (clarão ao apanhar, rastro da corrida, churrasco...)
const TINTAS = {};
// o sprite inteiro refeito a lápis: tira a cor, clareia e risca por cima
function esbocoDe(nome) {
  const k = nome + 'lapis', i = IMG[nome]; if (TINTAS[k] || !i) return TINTAS[k];
  return TINTAS[k] = camada(i.width, i.height, g => {
    const cobre = (modo, cor) => { g.globalCompositeOperation = modo; g.fillStyle = cor; g.fillRect(0, 0, i.width, i.height); };
    g.drawImage(i, 0, 0); cobre('saturation', '#808080'); cobre('color-dodge', '#9a9a9a'); cobre('lighten', '#34343f'); g.globalCompositeOperation = 'multiply'; g.strokeStyle = '#b4b4c4'; g.lineWidth = 1; for (let x = -i.height; x < i.width; x += 5) { g.beginPath(); g.moveTo(x, i.height); g.lineTo(x + i.height * .7, 0); g.stroke(); }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0);
  });
}
function tinta(nome, cor, modo = 'source-in') {
  const k = nome + cor; if (TINTAS[k] || !IMG[nome]) return TINTAS[k];
  const i = IMG[nome]; return TINTAS[k] = camada(i.width, i.height, g => { g.drawImage(i, 0, 0); g.globalCompositeOperation = modo; g.fillStyle = cor; g.fillRect(0, 0, i.width, i.height); });
}
function limpaTintas() { for (const k in TINTAS) delete TINTAS[k]; }

const meio = v => Math.round(v * 2) / 2;
// desenha uma pose com os pés em (x, y). Os sprites têm o dobro da resolução do cenário
function sprite(id, skin, q, x, y, lado, { rot = 0, branco, carvao, cor, esboco, estica = 0, sx: largo = 1, sy = 1, esc = 1, mexe } = {}) {
  const [sx, sY, w, h, ax, alc, , corte] = LUT[id][q]; let nome = arquivo(id, skin); if (!IMG[nome]) { carrega(nome).catch(() => {}); nome = arquivo(id, 0); if (!IMG[nome]) return; }
  const img = esboco ? esbocoDe(nome) : branco ? tinta(nome, '#ffffff') : carvao ? tinta(nome, '#1c1614e8', 'source-atop') : cor ? tinta(nome, cor) : IMG[nome];
  c.save(); c.translate(meio(x), meio(y)); c.scale(lado * .5 * esc * largo, .5 * sy * esc);
  if (rot) { c.translate(0, -h / 2); c.rotate(rot); c.translate(0, h / 2); }
  if (esboco) for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) c.drawImage(tinta(nome, '#3a3a48'), sx, sY, w, h, -Math.round(ax) + a, -h + b, w, h);          // contorno a lápis
  if (mexe) {                                                                                        // pose de base: as pernas ficam, o tronco balança em fatias
    const X = -Math.round(ax), n = 4, pe = h - corte, d = Math.round(mexe.dy); c.drawImage(img, sx, sY + corte, w, pe, X, -pe + d, w, pe - d);
    for (let k = 0; k < n; k++) { const a = Math.round(corte * k / n), b = Math.round(corte * (k + 1) / n); c.drawImage(img, sx, sY + a, w, b - a, X + Math.round(mexe.dx * (n - k) / n), -h + a + d, w, b - a); }
  } else if (estica) {                                                                               // braço de borracha: só o antebraço estica, a mão vai junto
    const X = -Math.round(ax), a = Math.round(ax + alc - 42), b = a + 20, e = Math.round(estica * 2);
    c.drawImage(img, sx, sY, a, h, X, -h, a, h); c.drawImage(img, sx + a, sY, b - a, h, X + a, -h, b - a + e, h); c.drawImage(img, sx + b, sY, w - b, h, X + b + e, -h, w - b, h);
  } else c.drawImage(img, sx, sY, w, h, -Math.round(ax), -h, w, h);
  c.restore();
}
// figura grande (seleção, falas, telas de vitória). x = meio, y = pés
function figura(id, skin, x, y, esc, lado = 1, { cor, alfa = 1 } = {}) {
  let nome = 'g_' + arquivo(id, skin); if (!IMG[nome]) { carrega(nome).catch(() => {}); nome = 'g_' + arquivo(id, 0); if (!IMG[nome]) return; }
  const [w, h] = GRD[id]; c.save(); c.globalAlpha *= alfa; c.translate(meio(x), meio(y)); c.scale(lado * esc, esc);
  c.drawImage(cor ? tinta(nome, cor) : IMG[nome], -Math.round(w / 2), -h);
  c.restore();
}
function rosto(id, skin, x, y, t, lado = 1) {
  let nome = 'g_' + arquivo(id, skin); if (!IMG[nome]) nome = 'g_' + arquivo(id, 0); if (!IMG[nome]) return;
  const [, , cx, cy, cs] = GRD[id]; c.save(); c.beginPath(); c.rect(x, y, t, t); c.clip(); c.translate(lado > 0 ? x : x + t, y); c.scale(lado, 1); c.drawImage(IMG[nome], cx, Math.max(0, cy), cs, cs, 0, 0, t, t); c.restore();
}

// ---------------------------------------------------------------- texto
function texto(s, x, y, cor, alinha = 'center', tam = 8, borda = '#14090c') {
  c.font = tam + 'px "Resenha Pixel",monospace'; c.textAlign = alinha; c.textBaseline = 'top';
  if (borda) { const b = tam / 8; c.fillStyle = borda; for (const [a, d] of [[b, 0], [-b, 0], [0, b], [0, -b], [b, b], [-b, b]]) c.fillText(s, x + a, y + d); }
  c.fillStyle = cor; c.fillText(s, x, y);
}
// letras grandes com degradê, para ROUND 1, NOCAUTE!...
function textao(s, x, y, tam, cores = ['#fff6c0', '#ffd24a', '#ff8a2a', '#e8401a'], borda = '#14090c') {
  c.font = tam + 'px "Resenha Pixel",monospace'; c.textAlign = 'center'; c.textBaseline = 'top'; const b = tam / 8;
  c.fillStyle = borda; for (const a of [-.9, 0, .9]) for (const d of [-.9, 0, .9, 1.7]) c.fillText(s, x + a * b, y + d * b);
  const g = c.createLinearGradient(0, y, 0, y + tam); cores.forEach((k, i) => { g.addColorStop(i / cores.length, k); g.addColorStop((i + 1) / cores.length - .001, k); });
  c.fillStyle = g; c.fillText(s, x, y);
}

// ---------------------------------------------------------------- partículas e impactos
let PART = [];
// estrela de impacto, desenhada ponto a ponto para ficar pixelada
const IMPACTOS = {};
function impacto(tipo) {
  if (IMPACTOS[tipo]) return IMPACTOS[tipo];
  const cores = { golpe: ['#ffffff', '#fff3a0', '#ffc23a', '#ff6a2a'], defesa: ['#ffffff', '#c8f4ff', '#6fc8ff', '#2f7fd0'], perfeita: ['#ffffff', '#d8ffe8', '#5affb0', '#1fa870'] }[tipo], N = 72, F = 7;
  return IMPACTOS[tipo] = Array.from({ length: F }, (_, k) => camada(N, N, g => {
    const R = [14, 26, 33, 35, 36, 36, 36][k], furo = [0, 0, 3, 10, 18, 25, 31][k], pontas = tipo === 'golpe' ? 9 : 12;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = x - N / 2 + .5, dy = y - N / 2 + .5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), p = Math.abs(Math.cos(a * pontas / 2 + Math.sin(a * 3) * .5)) ** 5, lim = R * (.34 + p * .66 * (.7 + .3 * Math.sin(a * 5)));
      if (r < lim && r > furo * (.5 + p * .5)) { const v = (r - furo * .5) / (lim - furo * .5); g.fillStyle = cores[v < .34 ? 0 : v < .56 ? 1 : v < .8 ? 2 : 3]; g.fillRect(x, y, 1, 1); } }
  }));
}
const ONDA = (() => { const F = []; for (let k = 0; k < 9; k++) F.push([10 + k * 7, 5 - k * .5]); return F; })();
function anel(x, y, r, larg, cor) { c.save(); c.strokeStyle = cor; c.lineWidth = Math.max(.5, larg); c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore(); }

function efeito(tipo, x, y, op = {}) {
  const solta = (n, v0, cores, extra = {}) => { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = v0 * (.4 + Math.random() * .8); PART.push({ t: 0, dura: 14 + Math.random() * 16, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .12, cor: cores[k % cores.length], tam: Math.random() < .3 ? 3 : 2, ...extra }); } };
  if (tipo === 'golpe') { PART.push({ tipo: 'impacto', arte: 'golpe', t: 0, dura: 14, x, y, giro: Math.random() * 6, esc: [0, .55, .8, 1.25][op.forca] }); solta([0, 6, 11, 20][op.forca], 2.4 + op.forca * .5, ['#ffffff', '#ffe27a', op.cor]); if (op.forca > 2) PART.push({ tipo: 'onda', t: 0, dura: 14, x, y, cor: '#fff3c0' }); }
  else if (tipo === 'defesa') { PART.push({ tipo: 'impacto', arte: 'defesa', t: 0, dura: 11, x, y, giro: Math.random() * 6, esc: .5 }); solta(5, 1.8, ['#ffffff', '#a8e8ff']); }
  else if (tipo === 'perfeita') { PART.push({ tipo: 'impacto', arte: 'perfeita', t: 0, dura: 14, x, y, giro: 0, esc: .9 }, { tipo: 'onda', t: 0, dura: 16, x, y, cor: '#8affc8' }); solta(12, 2.6, ['#ffffff', '#5affb0']); }
  else if (tipo === 'poeira') { const n = op.forte ? 9 : 5, l = op.lado || 0; for (let k = 0; k < n; k++) PART.push({ tipo: 'poeira', t: 0, dura: 16 + Math.random() * 12, x: x + (Math.random() - .5) * (op.forte ? 40 : 14), y: 1 + Math.random() * 3, vx: l ? l * (.5 + Math.random()) : (Math.random() - .5) * (op.forte ? 2.6 : 1.4), vy: .2 + Math.random() * .5, r: (op.forte ? 4 : 3) + Math.random() * 2 }); }
  else if (tipo === 'respingo') { solta(5, 1.6, ['#ffffff', op.cor], { g: .16 }); PART.push({ tipo: 'poeira', t: 0, dura: 14, x, y: 2, vx: 0, vy: .3, r: 3 }); }
}
function passoParticulas() {
  for (const p of PART) { p.t++; if (p.vx !== undefined) { p.x += p.vx; p.y += p.vy; if (p.g) p.vy -= p.g; } }
  if (PART.length) PART = PART.filter(p => p.t < p.dura);
}
function desenhaParticulas() {
  for (const p of PART) {
    const x = p.x - cam + L / 2, y = CHAO - p.y;
    if (p.tipo === 'impacto') { const q = impacto(p.arte), k = Math.min(q.length - 1, p.t / p.dura * q.length | 0); c.save(); c.translate(x, y); c.rotate(p.giro); c.scale(p.esc, p.esc); c.drawImage(q[k], -36, -36); c.restore(); if (p.t < 4) luz(x, y, 44 * p.esc, '#ffdf9a88'); }
    else if (p.tipo === 'onda') { const u = p.t / p.dura; c.globalAlpha = 1 - u; anel(x, y, 8 + u * 62, 5 * (1 - u), p.cor); c.globalAlpha = 1; }
    else if (p.tipo === 'poeira') { const u = p.t / p.dura; c.globalAlpha = .75 * (1 - u); pinta(x, y, p.r * (.6 + u * .7), u < .4 ? '#f0e4d0' : '#c8b8a4'); c.globalAlpha = 1; }
    else { c.fillStyle = p.t < p.dura * .7 ? p.cor : '#ff8a3a'; const n = p.t < p.dura * .5 ? p.tam : 1; c.fillRect(meio(x), meio(y), n, n); }
  }
}

// ---------------------------------------------------------------- lutadores
// escolhe a pose de cada estado: [pose, avanço em x, subida em y, rotação]
// pose de quem faz um super diferente do comum (atira e soca)
const POSE_SUPER = {
  rugido: t => t < 10 ? Q.agacha : Q.gancho,
  show: t => [Q.gancho, Q.vence, Q.magia, Q.vence][(t / 13 | 0) % 4],
  paineis: t => t < 6 ? Q.agacha : t < 50 ? Q.gancho : Q.magia,
  manada: t => t < 6 ? Q.agacha : Q.magia,
  lua: t => t < 54 ? Q.magia : Q.gancho,
  portas: () => Q.magia,
  guardia: t => t < 12 ? Q.agacha : (t / 11 | 0) % 2 ? Q.vence : Q.magia,
  lousa: t => t < 56 ? Q.magia : Q.vence,
  dragao: t => t < 26 ? Q.vence : Q.magia,
  textao: t => (t / 20 | 0) % 2 ? Q.vence : Q.magia,
  impressora: t => t < 62 ? Q.magia : Q.gancho,
  jardim: t => t < 54 ? Q.vence : Q.magia,                                   // toma café enquanto as plantas trabalham
};
function pose(f) {
  const t = f.t;
  if (f.st === 'golpe') {
    const g = GOLPES[f.golpe], fim = g.ini + g.ativo;
    if (f.golpe === 'voadora') return [Q.voadora, 0, 0, 0];
    if (f.golpe === 'agarra') return t <= 3 ? [Q.parado, -3, 0, 0] : [Q.soco, t < fim + 6 ? 5 : 0, 0, 0];
    if (t <= g.ini - 2) return [f.golpe === 'gancho' || f.golpe === 'rasteira' ? Q.agacha : Q.parado, -3, 0, 0];
    if (f.golpe === 'gancho') { const u = (t - g.ini + 2) / 22; return u < 1 ? [Q.gancho, 3, f.corpo === 'flavin' ? 0 : Math.sin(u * Math.PI) * 18, 0] : [Q.agacha, 0, 0, 0]; }
    return t < fim + g.rec * .6 ? [Q[f.golpe], t < fim + 3 ? 3 : 0, 0, 0] : [f.golpe === 'rasteira' ? Q.agacha : Q.parado, 0, 0, 0];
  }
  if (f.st === 'anda') return [(t / 9 | 0) % 2 ? Q.andaB : Q.andaA, 0, (t / 9 | 0) % 2 ? 1 : 0, 0];
  if (f.st === 'corre') return [(t / 5 | 0) % 2 ? Q.andaB : Q.andaA, 0, 0, .2];
  if (f.st === 'recua') return [Q.pula, 0, Math.sin(Math.min(1, t / 18) * Math.PI) * 9, -.12];
  if (f.st === 'caido') return f.y > 0 ? [Q.apanha, 0, 0, -Math.min(1.35, t * .06)] : [Q.caido, 0, 0, 0];
  if (f.st === 'agarrado') return [Q.apanha, 0, 0, -.15 - Math.max(0, t - 9) * .05];
  if (f.st === 'preso') return [Q.apanha, 0, 0, f.giro || 0];
  if (f.st === 'agarrando') return t < 14 ? [Q.agacha, 2, 0, 0] : t < 26 ? [Q.gancho, 0, 0, 0] : [Q.parado, 0, 0, 0];
  if (f.st === 'laçando' && f.sup.tipo === 'estilingue') return t < 52 ? [t % 13 < 3 || t % 13 > 10 ? Q.voadora : Q.agacha, 0, 0, t * .5] : t < 66 ? [Q.pula, 0, 0, 0] : t < 76 ? [Q.voadora, 0, 0, .9] : [Q.pula, 0, 0, 0];
  if (f.st === 'super' && f.sup.tipo === 'estilingue' && !luta.gelo) return t < 14 ? [Q.agacha, 0, 0, -.12] : t < 38 ? [Q.voadora, 0, 0, .1] : [Q.agacha, 0, 0, 0];
  if (f.st === 'laçando' && f.sup.tipo === 'portas') return t < 75 ? [[Q.soco, Q.chute, Q.voadora, Q.rasteira, Q.soco][t / 15 | 0], 0, 0, 0] : [t < 83 ? Q.agacha : t < 102 ? Q.gancho : Q.pula, 0, 0, 0];
  if (f.st === 'super' && f.sup.tipo === 'moto' && !luta.gelo) return t < 14 ? [Q.magia, 0, 0, 0] : t < 54 ? [Q.agacha, -3, 15, 0] : [Q.vence, 0, 0, 0];
  if (f.st === 'laçando') return [t < 60 ? Q.vence : Q.soco, 0, 0, 0];
  if (f.st === 'defende') return [f.agach ? Q.defendeB : Q.defende, t < 4 ? -2 : 0, 0, 0];
  if (f.st === 'pula') return [Q.pula, 0, 0, 0];
  if (f.st === 'chega' || f.st === 'vai') return [Q.pula, 0, 0, f.st === 'vai' ? -.12 : .1];                     // parceiro entrando e saindo
  if (f.st === 'morto') return [Q.caido, 0, 0, 0];
  if (f.st === 'comemora') return [f.y > 0 ? Q.pula : Q.vence, 0, 0, 0];
  if (f.st === 'agacha') return [f.tras ? Q.defendeB : Q.agacha, 0, 0, 0];
  if (f.st === 'super' && !luta.gelo && POSE_SUPER[f.sup.tipo]) return [POSE_SUPER[f.sup.tipo](t), 0, 0, 0];
  if (f.st === 'super' || f.st === 'junto') return [t % 14 < 8 || luta.gelo ? Q.magia : Q.soco, 0, 0, 0];
  if (f.st === 'tonto') return [Q.apanha, Math.sin(quadro * .07) * 3, 0, Math.sin(quadro * .07) * .07];
  if (f.st === 'apanha') return [Q.apanha, t % 4 < 2 && t < 10 ? -2 : 0, 0, 0];
  if (f.st === 'vence') return [Q.vence, 0, Math.abs(Math.sin(t * .15)) * Math.max(0, 13 - t * .21), 0];                     // comemora com três pulinhos
  return [Q.base, 0, 0, 0];
}
function sombra(x, y, larg = 26) { const w = Math.max(10, larg - y * .12); c.fillStyle = '#00000050'; c.fillRect(x - w | 0, CHAO - 1, w * 2, 3); c.fillRect(x - w + 4 | 0, CHAO - 2, w * 2 - 8, 5); }
const naTela = x => x - cam + L / 2;

function desenhaLutador(f) {
  const J = luta, fin = J.final, s = f.skin, X = naTela(f.x);
  if (fin && f === fin.o) return desenhaAlvo();
  if (J.fase === 'final' && f === fin.w) { const F = FINAIS[fin.id]; if (F.vencedor) return vencedorSolto(f, s, F, X); sombra(X, 0); return sprite(f.corpo, s, typeof F.pose === 'function' ? F.pose(fin.t) : F.pose ?? Q.magia, X, CHAO + 1, F.vira ? -f.lado : f.lado); }
  const [q, dx, dy, rot] = pose(f), luta1 = f === J.p[f.k]; if (f.st === 'morto') c.globalAlpha = limita((80 - f.t) / 30, 0, 1); sombra(X, f.y + dy);
  if (['corre', 'recua', 'chega', 'vai'].includes(f.st) || (f.st === 'super' || f.st === 'junto') && !J.gelo) for (let k = 3; k > 0; k--) { c.globalAlpha = .13 * (4 - k); sprite(f.corpo, s, q, X - f.vx * k * 3 - (f.st === 'super' || f.st === 'junto' ? Math.sin(quadro * .4 + k) * 4 : 0), CHAO + 1 - f.y - dy, f.lado, { rot, cor: f.F.cor }); c.globalAlpha = 1; }
  if (luta1 && f.barra >= BARRA && J.fase === 'luta') luz(X, CHAO - 40 - f.y, 52 + Math.sin(quadro * .15) * 4, f.F.cor + '30');
  const g = f.st === 'golpe' && GOLPES[f.golpe], estica = g && f.F.estica?.[f.golpe] && f.t > g.ini ? f.F.estica[f.golpe] * limita(1 - (f.t - g.ini - g.ativo) / 6, 0, 1) : 0;
  const pisca = f.invul && !J.gelo && f.st !== 'recua' && f.st !== 'super' && quadro % 4 < 2;
  if (f.st === 'super' && f.sup.tipo === 'moto' && !J.gelo) moto(X - f.lado * (f.t < 14 ? (14 - f.t) * 15 : 0), CHAO + 2, f.lado, f.t < 54 ? f.t * .6 : 32, f.t > 14 && f.t < 54);
  if (f.st === 'laçando' && f.sup.tipo === 'portas' && f.t < 75) portaMagica(X - f.lado * 7, f.t % 15 / 15, f.y);
  if (q === Q.base) { if (!pisca) desenhaBase(f.corpo, s, X, CHAO + 1 - f.y, f.lado, f.t, f.k * 2 + (luta1 ? 0 : 1), { branco: f.brilho > 3 && J.pausa > 3 && OPC.clarao }); }
  else if (!pisca && !(f.st === 'laçando' && f.sup.tipo === 'portas' && f.t < 75 && f.t % 15 < 4)) sprite(f.corpo, s, q, X + dx * f.lado, CHAO + 1 - f.y - dy, f.lado, { rot, estica, branco: f.brilho > 3 && J.pausa > 3 && OPC.clarao, sy: q === Q.parado ? 1 + Math.sin(quadro * .1 + f.k * 2) * .012 : 1 });
  if (f.st === 'golpe' && f.golpe === 'magia' && f.t <= GOLPES.magia.ini) { luz(X + f.lado * 24, CHAO - 50, 10 + f.t * 2, f.F.cor + '99'); pinta(X + f.lado * 24, CHAO - 50, 2 + f.t * .4, quadro % 4 < 2 ? f.F.cor : '#ffffff'); }
  if (f.gelado > 0) gelo(f.corpo, s, q === Q.base ? Q.base + quadroDaBase(f.corpo, quadro + (f.k * 2 + (luta1 ? 0 : 1)) * 37) : q, X + dx * f.lado, CHAO + 1 - f.y - dy, f.lado, rot, Math.min(1, f.gelado / 14));
  c.globalAlpha = 1;
  if (luta1 && J.modo === 'dois' && J.fase !== 'final') { const cor = f.k ? '#6fd0ff' : '#ff8a3d', y = CHAO - f.F.alt - 16 - f.y; texto(REDE.on ? (f.k === REDE.eu ? 'VOCÊ' : 'RIVAL') : (f.k + 1) + 'P', X, y, cor, 'center', 6); c.fillStyle = cor; c.fillRect(X - 1 | 0, y + 8, 3, 1); c.fillRect(X | 0, y + 9, 1, 1); }
}

// camada de gelo por cima do lutador
function gelo(corpo, s, q, x, y, lado, rot, forca, esc = 1) {
  c.save(); c.globalAlpha *= .6 * forca; sprite(corpo, s, q, x, y, lado, { rot, cor: '#9fe9ff', esc }); c.restore();
  const h = LUT[corpo][q][3] / 2 * esc;
  for (let k = 0; k < 7; k++) { const px = x + (acaso(k) - .5) * 30, py = y - acaso(k + 9) * h * .9, t = (2 + acaso(k + 5) * 3) * forca | 0; c.fillStyle = k % 2 ? '#ffffff' : '#c8f4ff'; c.fillRect(px - t | 0, py | 0, t * 2 + 1, 1); c.fillRect(px | 0, py - t | 0, 1, t * 2 + 1); }
}

// ---------------------------------------------------------------- magias
function quadroMagia(id, t, gira) { return gira || ['victor', 'marcelo', 'crimson', 'abneias'].includes(id) ? (t / 5 | 0) % 4 : t < 5 ? 0 : t < 10 ? 1 : 2 + (t / 5 | 0) % 2; }
// um quadro da folha de magias em qualquer tamanho, centralizado em (x, y)
function grande(id, k, x, y, esc, lado = 1, rot = 0) { if (!IMG.magias) return; const [sx, sy, w, h] = MAG[id][k]; c.save(); c.translate(meio(x), meio(y)); c.rotate(rot); c.scale(lado * .5 * esc, .5 * esc); c.drawImage(IMG.magias, sx, sy, w, h, -w / 2 | 0, -h / 2 | 0, w, h); c.restore(); }
function desenhaMagia(m) {
  const x = naTela(m.x), y = CHAO - m.y, cor = m.dono.F.cor, k = quadroMagia(m.id, m.t, m.gira), [sx, sy, w, h] = MAG[m.id][k];
  if (m.raio) {                                                              // PIX instantâneo: anel no chão e raio do céu
    if (m.t <= m.atraso) { c.globalAlpha = m.t / m.atraso; grande(m.id, 2 + (quadro / 3 | 0) % 2, x, CHAO - 8, 1.1); c.globalAlpha = 1; return; }
    const u = 1 - (m.t - m.atraso) / (m.dura - m.atraso); luz(x, 110, 110, '#ffe14a66', u);
    for (const [cor2, larg] of [['#ff9a1e', 9], ['#ffe14a', 5], ['#ffffff', 2]]) { c.fillStyle = cor2; let px = x; for (let q = -10; q < CHAO; q += 9) { const nx = x + (acaso(q + (quadro / 3 | 0) * 7) - .5) * 26 * (q < CHAO - 14 ? 1 : 0), e = larg * u; c.beginPath(); c.moveTo(px - e, q); c.lineTo(px + e, q); c.lineTo(nx + e, q + 10); c.lineTo(nx - e, q + 10); c.fill(); px = nx; } }
    return grande(m.id, 3, x, CHAO - 12, 1.3 * u + .3);
  }
  if (m.nuvem) {                                                             // nuvem proibida
    const e = Math.min(1, m.t / 14) * Math.min(1, (m.dura - m.t) / 14);
    for (let i = 0; i < 22; i++) { const a = acaso(i) * 6.28 + quadro * .015 * (i % 2 ? 1 : -1), r = acaso(i + 9) * 44 * e, px = x + Math.cos(a) * r, py = CHAO - 38 + Math.sin(a) * r * .8 - Math.sin(quadro * .06 + i) * 3, R = (8 + acaso(i + 30) * 9) * e; pinta(px, py, R + 1, '#3f6a1c'); pinta(px, py, R, i % 3 ? '#8cc94a' : '#9a9aa4'); pinta(px - R * .3, py - R * .3, R * .5, i % 3 ? '#c4ec84' : '#d4d4dc'); }
    return;
  }
  if (m.oculta) return; if (m.rabisco) return monstroRabiscado(m, x); if (m.rugido) return ondasDeRugido(m); if (m.holofote) return holofotes(m, x); if (m.painel !== undefined) return quadroDeManga(m, x); if (m.selos) return selos(m, x); if (m.lua) return luaCheia(m, x); if (m.conta !== undefined) return contaVoando(m, x); if (m.dragao) return fogoDoDragao(m); if (m.texto !== undefined) return balaoDeTexto(m, x); if (m.bico) return bicoGigante(m, x); if (m.guardia) return guardia(m, true); if (m.planta) return plantaCarnivora(x, m.t < m.atraso ? m.t / m.atraso * .35 : Math.min(1, (m.t - m.atraso) / 4) * Math.min(1, (m.dura - m.t) / 8), m.t > m.atraso + 4 ? .15 + Math.abs(Math.sin(m.t * .5)) * .5 : 1, m.lado);
  if (m.super) luz(x, y, Math.max(m.w, m.h) * 1.7, cor + '55');
  if (m.coluna) { const e = Math.min(1, m.t / 7) * Math.min(1, (m.dura - m.t) / 8); for (let i = 0; i < 9; i++) { const o = (quadro * 1.1 + i * 9) % 78; pinta(x + Math.sin(quadro * .3 + i * 2) * 8, CHAO - o * e, (11 - o * .11) * e, o < 22 ? '#fff0b0' : o < 48 ? '#ffb13d' : '#f2562a'); } return grande(m.id, 2 + (m.t / 4 | 0) % 2, x, CHAO - 20 * e, 1.1 * e, m.lado); }
  if (m.super) { if (m.puxa) { const e = Math.min(1, m.t / 12) * Math.min(1, (m.dura - m.t) / 12); for (let i = 0; i < 18; i++) { const a = acaso(i) * 6.28 + quadro * .07, r = (1 - (quadro * .022 + acaso(i + 9)) % 1) * 92; c.fillStyle = i % 2 ? '#ffb45a' : '#7cd8ff'; c.fillRect(x + Math.cos(a) * r | 0, y + Math.sin(a) * r * .75 | 0, 2, 2); } return grande(m.id, (m.t / 4 | 0) % 4, x, y, m.esc * e, 1, m.t * .06); }
    if (m.laca) corda(naTela(m.dono.x) + m.lado * 20, CHAO - 52, x, y);
    return grande(m.id, k, x - m.lado * (m.base === 'frente' ? 8 : 0), m.arrasta && m.id !== 'crimson' ? CHAO - (h * .25 * m.esc) + 4 : y, m.esc, m.lado, m.cai ? m.t * .25 : 0); }
  if (m.id === 'brayar') corda(naTela(m.dono.x) + m.lado * 20, CHAO - 52, x - m.lado * 12, y);
  if (m.id === 'vitinho') {                                                  // o elástico liga o punho à mão dele
    const mao = naTela(m.dono.x) + m.lado * 25, ponta = x - m.lado * (w / 2 - m.w - 6); if ((ponta - mao) * m.lado > 0) elastico(mao, CHAO - 38 - m.dono.y, ponta, y, 4, 2.5);
    c.save(); c.beginPath(); c.rect(m.lado > 0 ? mao : mao - L * 2, 0, L * 2, A); c.clip(); c.translate(meio(x), meio(y)); c.scale(m.lado * .5, .5); c.drawImage(IMG.magias, sx, sy, w, h, -w + m.w * 2, -Math.round(h / 2), w, h); return c.restore();
  }
  c.save(); c.translate(meio(x), meio(y)); c.scale(m.lado * .5, .5); c.drawImage(IMG.magias, sx, sy, w, h, m.base === 'centro' ? -Math.round(w / 2) : -w + m.w * 2, m.chao ? Math.round((CHAO + 2 - y) * 2) - h : -Math.round(h / 2), w, h); c.restore();
}
// faixa de elástico: quanto mais estica, mais fina fica no meio
function elastico(x0, y0, x1, y1, a = 4, b = 4) {
  const n = Math.max(2, Math.abs(x1 - x0) | 0), fino = limita(1 - n / 360, .4, 1), d = x1 > x0 ? 1 : -1;
  for (let k = 0; k <= n; k++) { const v = k / n, x = x0 + d * k | 0, y = y0 + (y1 - y0) * v, e = Math.max(1, (a + (b - a) * v) * (1 - Math.sin(v * Math.PI) * (1 - fino))); c.fillStyle = '#4a300a'; c.fillRect(x, y - e - .75, 1, e * 2 + 1.5); c.fillStyle = '#dca52e'; c.fillRect(x, y - e, 1, e * 2); c.fillStyle = '#f6d060'; c.fillRect(x, y - e, 1, e * .7); c.fillStyle = '#a8741c'; c.fillRect(x, y + e * .5, 1, e * .5); }
}
// super do Vitinho: elásticos presos nas bordas da tela
function estilingue(f) {
  const X = naTela(f.x), y = CHAO - 34 - f.y, sup = f.st === 'super', l = f.lado;
  if (sup && f.t < 14) { for (const dy of [-26, 10]) elastico(l > 0 ? L + 4 : -4, CHAO - 48 + dy, X, y, 5, 4); }
  else if (f.st === 'laçando' && f.t < 52) { const u = Math.sin(f.t * Math.PI / 13) * f.vai, borda = u > 0 ? L + 4 : -4; if (Math.abs(u) > .3) for (const dy of [-22, 14]) elastico(borda, CHAO - 50 + dy, X, y, 5, 4); }
}

// super da Nadia: leão gigante atrás dela e ondas de som na frente
function leaoDourado(m) {
  const f = m.dono, e = Math.min(1, m.t / 10) * Math.min(1, (m.dura - m.t) / 12), X = naTela(f.x) + m.lado * 4, y = CHAO - 78 + Math.sin(quadro * .5) * 1.5;
  luz(X, y, 120 * e, '#ffb42a66'); c.save(); c.globalAlpha = .9 * e; grande('nadia', 2 + (quadro / 6 | 0) % 2, X, y, 2.5 * (.7 + e * .3), m.lado); c.restore();
}
function ondasDeRugido(m) {
  const X = naTela(m.dono.x) + m.lado * 52, y = CHAO - 58, fim = Math.min(1, (m.dura - m.t) / 12); c.save(); c.translate(X, y); c.scale(m.lado, 1); c.lineCap = 'round';
  for (let k = 0; k < 6; k++) { const q = (m.t * 3.4 + k * 21) % 126; if (q > m.t * 4) continue; const a = (1 - q / 126) * fim; for (const [cor, larg] of [['#7a3a00', 5.5], ['#ffb42a', 4], ['#fff2b0', 1.6]]) { c.globalAlpha = a; c.strokeStyle = cor; c.lineWidth = larg * (.5 + a * .6); c.beginPath(); c.arc(0, 0, 10 + q, -.5, .5); c.stroke(); } }
  c.restore();
}
// super do Marcos: globo de luz e três holofotes em cima do rival
function holofotes(m, x) {
  const e = Math.min(1, m.t / 8) * Math.min(1, (m.dura - m.t) / 10), forte = m.espera > 4 ? 1.5 : 1; c.save(); c.globalCompositeOperation = 'lighter';
  for (const [cor, d, f2] of [['#ff4aa8', -86, .07], ['#4adcff', 0, .05], ['#ffd83a', 86, .06]]) { const topo = x + d + Math.sin(quadro * f2 + d) * 26; c.fillStyle = cor; c.globalAlpha = .26 * e * forte; c.beginPath(); c.moveTo(topo - 3, -4); c.lineTo(topo + 3, -4); c.lineTo(x + 19, CHAO + 4); c.lineTo(x - 19, CHAO + 4); c.fill(); c.globalAlpha = .4 * e * forte; c.beginPath(); c.moveTo(topo - 1, -4); c.lineTo(topo + 1, -4); c.lineTo(x + 9, CHAO + 4); c.lineTo(x - 9, CHAO + 4); c.fill(); }
  c.globalAlpha = .5 * e; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, CHAO + 3, 21, 5, 0, 0, 7); c.fill(); c.restore();
  const gx = L / 2, gy = 34 + 34 * e; c.fillStyle = '#c8d4e8'; c.fillRect(gx, 0, 1, gy - 12); pinta(gx, gy, 13, '#14090c'); pinta(gx, gy, 12, '#8a98b8');
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j < 7) { const b = acaso(i + j * 7 + (quadro / 4 | 0) * 3 + 40); c.fillStyle = b > .8 ? '#ffffff' : b > .55 ? '#ff9ad0' : b > .3 ? '#7ae8ff' : '#5a6a90'; c.fillRect(gx + i * 4 - 1.5, gy + j * 4 - 1.5, 3, 3); }
  luz(gx, gy, 44, '#ffffff55', e); for (let k = 0; k < 22; k++) { const q = (m.t * 1.6 + acaso(k) * 90) % 90; c.globalAlpha = e * (1 - q / 90); c.fillStyle = ['#ff7ac0', '#7ae8ff', '#ffe27a', '#ffffff'][k % 4]; c.fillRect(x + (acaso(k + 5) - .5) * 80 + Math.sin(quadro * .1 + k) * 5 | 0, CHAO - 118 + q * 1.3 | 0, 2, 2); } c.globalAlpha = 1;
}
// super do Tyler: escurece tudo e põe a lua no céu
function fundoNoite(f) { const t = f.st === 'super' ? Math.min(1, f.t / 8) : 1; c.fillStyle = '#0b0620'; c.globalAlpha = .72 * t; c.fillRect(-10, -10, L + 20, A + 20); c.globalAlpha = t; if (luta.palco !== 'bosque') { luz(L / 2, 78, 110, '#b8a4ff66'); pinta(L / 2, 78, 27, '#e8e0ff'); pinta(L / 2 - 8, 72, 5, '#cfc4f0'); pinta(L / 2 + 9, 84, 7, '#cfc4f0'); pinta(L / 2 + 6, 66, 3, '#d8cef6'); } for (let k = 0; k < 6; k++) { const x = L / 2 - 90 + k * 36 + Math.sin(quadro * .03 + k) * 14, y = 60 + Math.sin(quadro * .05 + k * 2) * 12, a = Math.sin(quadro * .4 + k) * 3; c.fillStyle = '#140c26'; c.fillRect(x - 1, y, 3, 2); c.fillRect(x - 5, y - a, 4, 1.5); c.fillRect(x + 2, y - a, 4, 1.5); } c.globalAlpha = 1; }
// super da Isa: selos em volta do rival e a lua cheia
function selos(m, x) {
  const e = Math.min(1, m.t / 8) * Math.min(1, (m.dura - m.t) / 8), n = 5; luz(x, CHAO - 44, 80 * e, '#c07aff55'); c.save(); c.translate(x, CHAO + 3); c.scale(1, .26); c.rotate(m.t * .05); c.strokeStyle = '#e8b8ff'; c.lineWidth = 2; c.globalAlpha = .9 * e; for (const r of [44, 38]) { c.beginPath(); c.arc(0, 0, r * e, 0, 7); c.stroke(); } c.beginPath(); for (let k = 0; k <= 7; k++) { const a = k * 2.6928; c.lineTo(Math.cos(a) * 38 * e, Math.sin(a) * 38 * e); } c.stroke(); c.restore();
  for (let k = 0; k < n; k++) { const a = m.t * .11 + k * 6.283 / n, px = x + Math.cos(a) * 42 * e, py = CHAO - 46 + Math.sin(a) * 26 * e; c.save(); c.globalAlpha = Math.sin(a) > -.3 ? 1 : .55; grande('isa', 1, px, py, .72 * e, 1, m.t * .06); c.restore(); if (m.espera > 5 && k === (m.golpes % n)) { c.strokeStyle = '#ffe8a0'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py); c.lineTo(x, CHAO - 44); c.stroke(); } }
}
function luaCheia(m, x) {
  const cai = m.t < m.atraso ? (m.t / m.atraso) ** 2 : 1, some = Math.min(1, (m.dura - m.t) / 12), y = -60 + (CHAO - 44 + 60) * cai, R = 46; c.save(); c.globalAlpha = some; luz(x, y, 130, '#fff0c077'); pinta(x, y, R + 1.5, '#6a5a3c'); pinta(x, y, R, '#fff4cc'); for (const [a, b, r] of [[-18, -14, 9], [14, -22, 6], [20, 8, 11], [-8, 16, 8], [-28, 10, 5], [4, 30, 6], [0, -4, 4]]) { pinta(x + a, y + b, r, '#e4d29a'); pinta(x + a + 1, y + b + 1, r - 1.5, '#d6c184'); } c.restore();
  if (m.t < m.atraso) { c.fillStyle = '#00000066'; c.beginPath(); c.ellipse(x, CHAO + 3, 46 * cai, 8 * cai, 0, 0, 7); c.fill(); for (let k = 0; k < 7; k++) { c.fillStyle = '#fff4cc88'; c.fillRect(x - 40 + k * 13, y - 60 - acaso(k) * 40, 2, 34); } }
  else if (m.t < m.atraso + 16) { const u = m.t - m.atraso; for (let k = 0; k < 14; k++) pinta(x + (k % 2 ? 1 : -1) * (30 + u * (1.5 + acaso(k) * 3)), CHAO - acaso(k + 9) * u * 1.6, 6 - u * .32, k % 3 ? '#e8dcc0' : '#d0a8ff'); c.strokeStyle = '#ffffff'; c.globalAlpha = 1 - u / 16; c.lineWidth = 3; c.beginPath(); c.ellipse(x, CHAO + 2, 40 + u * 7, 8 + u, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
}
// super da Elenita: arco de pedra com luz dentro. u = de 0 (abre) a 1 (fecha)
function portaMagica(x, u, alto = 0) {
  const e = u < .25 ? u * 4 : u > .7 ? Math.max(0, (1 - u) / .3) : 1; if (e <= 0) return; const y = CHAO + 2 - alto, h = 92, w = 25 * e; luz(x, y - 46, 70 * e, '#4ad8ff66'); c.fillStyle = '#10141f'; c.fillRect(x - w - 5, y - h + 14, w * 2 + 10, h - 14); c.beginPath(); c.ellipse(x, y - h + 15, w + 5, 18, 0, Math.PI, 0); c.fill(); c.fillStyle = '#56607c'; c.fillRect(x - w - 4, y - h + 15, w * 2 + 8, h - 15); c.beginPath(); c.ellipse(x, y - h + 15, w + 4, 16.5, 0, Math.PI, 0); c.fill(); c.fillStyle = '#8a96b4'; for (let k = 0; k < 6; k++) { c.fillRect(x - w - 4, y - h + 18 + k * 13, 4, 1); c.fillRect(x + w, y - h + 18 + k * 13, 4, 1); }
  c.fillStyle = '#0e5a9a'; c.fillRect(x - w, y - h + 17, w * 2, h - 17); c.beginPath(); c.ellipse(x, y - h + 17, w, 13, 0, Math.PI, 0); c.fill(); for (let k = 0; k < 9; k++) { const q = (quadro * 1.6 + k * 11) % 84; c.fillStyle = k % 2 ? '#8af0ff' : '#e0fcff'; c.globalAlpha = .8; c.fillRect(x + (acaso(k) - .5) * w * 1.8, y - q, 2, 7); } c.globalAlpha = 1;
}
// super da Karen: guardiã feita de listras (atrás) e a chuva de socos (na frente)
function guardia(m, frente) {
  const f = m.dono, X = naTela(f.x), e = Math.min(1, m.t / 8) * Math.min(1, (m.dura - m.t) / 10), v = (m.t / 4 | 0);
  if (!frente) {
    const gx = X - m.lado * 4, gy = CHAO - 24 + Math.sin(quadro * .2) * 2, q = v % 2 ? Q.soco : Q.magia, E = 1.62; luz(gx + m.lado * 10, CHAO - 92, 104 * e, '#ff5a7a66'); c.save(); c.globalAlpha = .92 * e; for (const [a, b] of [[-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]]) sprite('karen', f.skin, q, gx + a, gy + b, m.lado, { cor: '#5a0a1c', esc: E }); sprite('karen', f.skin, q, gx, gy, m.lado, { cor: '#ff4a66', esc: E });
    c.beginPath(); for (let k = 0; k < 20; k++) c.rect(-20, CHAO - 176 + k * 10 + (quadro * .5 % 10), L + 40, 4.6); c.clip(); sprite('karen', f.skin, q, gx, gy, m.lado, { cor: '#fff2f4', esc: E }); c.restore();
    c.save(); c.globalAlpha = e; for (const d of [0, 7]) { c.fillStyle = '#fffbd0'; c.beginPath(); c.ellipse(gx + m.lado * ((q === Q.soco ? 20 : 8) + d), gy - 123, 2.6, 1.6, m.lado * .3, 0, 7); c.fill(); } c.restore(); return; }
  c.save(); for (let k = 0; k < 9; k++) { const u = (m.t * .13 + k / 9) % 1, s = v * 9 + k, px = X + m.lado * (36 + u * 72), py = CHAO - 22 - acaso(k * 7 + (m.t * .13 + k / 9 | 0) * 3) * 66; c.globalAlpha = e * Math.min(1, u * 4) * Math.min(1, (1 - u) * 4); grande('karen', 2 + (s % 2), px, py, .8 + u * .35, m.lado); } c.restore();
}
// super do Gui: a moto. giro = rodas, anda = solta fumaça e faísca
const MOTO = [];
function moto(x, y, lado, giro, anda) {
  const t = MOTO[0] ||= camada(210, 130, g => { const r = bloco(g), linha = (pts, cor, larg) => { g.strokeStyle = cor; g.lineWidth = larg; g.lineJoin = g.lineCap = 'round'; g.beginPath(); pts.forEach(([a, b]) => g.lineTo(a, b)); g.stroke(); }, forma = (pts, cor) => { g.fillStyle = cor; g.beginPath(); pts.forEach(([a, b]) => g.lineTo(a, b)); g.fill(); };
    linha([[164, 100], [146, 46]], '#14141c', 11); linha([[164, 100], [146, 46]], '#a8b4c4', 6); linha([[46, 100], [90, 88], [120, 92]], '#14141c', 11); linha([[46, 100], [90, 88], [120, 92]], '#5a6474', 6); forma([[70, 66], [128, 60], [136, 92], [84, 100]], '#14141c'); forma([[76, 70], [124, 65], [130, 88], [88, 95]], '#4a5262'); for (let k = 0; k < 4; k++) r(86 + k * 10, 72, 5, 18, '#8a94a6');
    forma([[24, 62], [60, 46], [118, 50], [150, 38], [160, 56], [128, 74], [70, 74], [34, 74]], '#14141c'); forma([[30, 62], [62, 50], [118, 54], [148, 43], [155, 55], [126, 70], [70, 70], [38, 70]], '#e0342c'); forma([[62, 50], [118, 54], [148, 43], [150, 47], [118, 60], [62, 56]], '#ff7a62'); forma([[34, 52], [88, 48], [90, 56], [38, 60]], '#1c1c26'); linha([[146, 46], [136, 28], [124, 26]], '#14141c', 8); linha([[136, 28], [124, 26]], '#8a94a6', 4); pintaEm(g, 158, 52, 8, '#14141c'); pintaEm(g, 159, 52, 6, '#fff2a8'); linha([[30, 92], [66, 98]], '#14141c', 11); linha([[28, 92], [64, 98]], '#c8d0dc', 6); r(18, 58, 12, 7, '#14141c'); r(19, 59, 9, 5, '#ff4a3a'); });
  c.save(); c.translate(x, y); c.scale(lado * .5, .5); if (anda) c.translate(0, quadro % 4 < 2 ? 1 : -1); c.drawImage(t, -105, -124);
  for (const rx of [-59, 59]) { pinta0(rx, -24, 24, '#14141c'); pinta0(rx, -24, 19, '#3a3a48'); pinta0(rx, -24, 14, '#14141c'); c.strokeStyle = '#a8b4c4'; c.lineWidth = 3; for (let k = 0; k < 3; k++) { const a = giro + k * 1.047; c.beginPath(); c.moveTo(rx - Math.cos(a) * 14, -24 - Math.sin(a) * 14); c.lineTo(rx + Math.cos(a) * 14, -24 + Math.sin(a) * 14); c.stroke(); } pinta0(rx, -24, 5, '#e0342c'); } c.restore();
  if (anda) { luz(x + lado * 74, y - 36, 50, '#fff2a855'); for (let k = 0; k < 6; k++) { const q = (quadro * 1.3 + k * 6) % 34; c.globalAlpha = .7 * (1 - q / 34); pinta(x - lado * (44 + q * 1.6), y - 10 - q * .4 + acaso(k) * 5, 3 + q * .16, k % 2 ? '#c8ccd8' : '#e8ecf4'); } c.globalAlpha = 1; for (let k = 0; k < 5; k++) { c.fillStyle = '#ffffffb0'; c.fillRect(x - lado * (60 + acaso(k + quadro) * 50), y - 12 - k * 15, 22, 1); } }
}
// super do Rainer: e = quanto já cresceu, abre = boca (0 fechada, 1 aberta)
function plantaCarnivora(x, e, abre, lado) {
  if (e <= 0) return; const h = 78 * e, bal = Math.sin(quadro * .16) * 4, tx = x + bal, ty = CHAO - h; for (let k = 0; k < 5; k++) pinta(x + (k - 2) * 8, CHAO + 2, 5 - Math.abs(k - 2), '#5a3a22');
  for (const [cor, larg] of [['#12300f', 9], ['#3f8a2c', 6], ['#7ac84a', 2]]) { c.strokeStyle = cor; c.lineWidth = larg; c.beginPath(); c.moveTo(x, CHAO + 2); c.bezierCurveTo(x - 16, CHAO - h * .35, x + 18, CHAO - h * .6, tx, ty + 8); c.stroke(); }
  for (const [q, s] of [[.25, 1], [.42, -1], [.6, 1]]) { const lx = x + Math.sin(q * 6) * 5, ly = CHAO - h * q; c.fillStyle = '#12300f'; c.beginPath(); c.ellipse(lx + s * 12 * e, ly - 3, 13 * e, 5.5 * e, -s * .4, 0, 7); c.fill(); c.fillStyle = '#5cb03a'; c.beginPath(); c.ellipse(lx + s * 12 * e, ly - 3, 11 * e, 3.8 * e, -s * .4, 0, 7); c.fill(); }
  // duas folhas que se fecham, com cílios na borda e o meio cor-de-rosa
  c.save(); c.translate(tx, ty); c.scale(lado * e, e); for (const s of [-1, 1]) { c.save(); c.rotate(s * (.05 + abre * .6)); const meia = (r0, r1, cor) => { c.fillStyle = cor; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-10, s * r1, 10, s * r1); c.quadraticCurveTo(30, s * r1, 34 + r0, 0); c.fill(); }; c.strokeStyle = '#d8ee8a'; c.lineWidth = 2; for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(-6 + k * 5.2, s * 2); c.quadraticCurveTo(-3 + k * 5.4, -s * 6, 1 + k * 5.6, -s * 10); c.stroke(); } meia(2, 24, '#12300f'); meia(0, 21.5, '#4f9e34'); c.fillStyle = '#8ad05a'; c.beginPath(); c.ellipse(4, s * 14, 13, 3.4, s * .16, 0, 7); c.fill(); if (abre > .15) { c.fillStyle = '#e8648a'; c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(10, s * 11, 32, 0); c.fill(); c.fillStyle = '#ff9ab4'; c.beginPath(); c.moveTo(-4, 0); c.quadraticCurveTo(10, s * 5, 25, 0); c.fill(); } c.fillStyle = '#12300f'; c.fillRect(-12, -1, 45, 2); c.restore(); } c.restore();
}
// super do Fernando. A fonte do jogo não tem símbolo de matemática, então eles são riscados
function simbolo(n, x, y, e, cor = '#ffffff', larg = 2) {
  c.save(); c.translate(x, y); c.scale(e, e); c.strokeStyle = cor; c.lineCap = c.lineJoin = 'round'; c.lineWidth = larg; c.beginPath();
  if (n === 'inf') for (let k = 0; k <= 40; k++) { const a = k / 40 * 6.284, q = 10 / (1 + Math.sin(a) ** 2); c.lineTo(Math.cos(a) * q, Math.sin(a) * Math.cos(a) * q); }
  else if (n === 'int') { c.moveTo(5, -8); c.bezierCurveTo(1, -13, 0, -6, 0, 0); c.bezierCurveTo(0, 6, -1, 13, -5, 8); }
  else if (n === 'raiz') { c.moveTo(-9, 1); c.lineTo(-6, -1); c.lineTo(-3, 8); c.lineTo(1, -8); c.lineTo(11, -8); }
  else if (n === 'pi') { c.moveTo(-8, -5); c.lineTo(8, -5); c.moveTo(-4, -5); c.lineTo(-5, 7); c.moveTo(4, -5); c.lineTo(5, 7); }
  else { c.moveTo(0, -7); c.lineTo(7, 6); c.lineTo(-7, 6); c.closePath(); }
  c.stroke(); c.restore();
}
const CONTAS = [['X=-B+', '#raiz', '#delta'], ['#int', ' 2X=X.X'], ['LIM X=', '#inf'], ['A=', '#pi', 'R.R']];
function formula(k, x, y, e, cor, borda) { let w = 0; const P = CONTAS[k].map(s => { const l = s[0] === '#' ? 17 : s.length * 8; w += l; return [s, l]; }); let q = x - w * e / 2; for (const [s, l] of P) { if (s[0] === '#') { if (borda) simbolo(s.slice(1), q + 8 * e, y, e * .62, borda, 6); simbolo(s.slice(1), q + 8 * e, y, e * .62, cor, 2.6); } else texto(s, q, y - 4 * e, cor, 'left', 8 * e, borda || null); q += l * e; } }
function fundoLousa(f) {
  const e = Math.min(1, f.t / 8) * Math.min(1, (84 - f.t) / 8), w = 250, y = 26 - (1 - e) * 130; c.fillStyle = `rgba(8,14,12,${.45 * e})`; c.fillRect(-10, -10, L + 20, A + 20); c.fillStyle = '#14090c'; c.fillRect(L / 2 - w / 2 - 7, y - 7, w + 14, 128); c.fillStyle = '#9a6434'; c.fillRect(L / 2 - w / 2 - 6, y - 6, w + 12, 126); c.fillStyle = '#d89a58'; c.fillRect(L / 2 - w / 2 - 6, y - 6, w + 12, 2); c.fillStyle = '#1c4a38'; c.fillRect(L / 2 - w / 2, y, w, 114); c.fillStyle = '#ffffff0c'; for (let k = 0; k < 9; k++) c.fillRect(L / 2 - w / 2 + acaso(k) * 170, y + acaso(k + 9) * 100, 70, 7);
  for (let k = 0; k < 4; k++) if (f.t > 6 + k * 11) formula(k, L / 2 - 50 + k % 2 * 100, y + 24 + (k >> 1) * 30, .95, f.t < 14 + k * 11 ? '#ffe27a' : '#e8f4ec'); if (f.t > 52) { texto('=', L / 2 - 34, y + 84, '#ffe27a', 'center', 14, null); simbolo('inf', L / 2 + 8, y + 91, 2, '#ffe27a', 2.4); }
}
function contaVoando(m, x) {
  const u = Math.min(1, m.t / m.atraso), some = Math.min(1, (m.dura - m.t) / 9), q = m.t - m.atraso;
  if (m.conta === 9) { const y = -40 + (CHAO - 46 + 40) * u * u; c.save(); c.globalAlpha = some; luz(x, y, 120, '#ffd87a66'); c.translate(x, y); c.rotate(m.t < m.atraso ? 0 : Math.sin(q * .3) * .06); for (const [cor, l] of [['#3a1a08', 5], ['#ff8a3a', 3.4], ['#fff6d8', 1.7]]) simbolo('inf', 0, 0, 5.2, cor, l); c.restore(); }
  else { const y0 = 50 + (m.conta >> 1) * 30, px = L / 2 + (x - L / 2) * u, py = y0 + (CHAO - 50 - y0) * u; c.save(); c.globalAlpha = q > 0 ? some : 1; c.translate(px, py); const e = 1 + u * .5 + Math.max(0, q) * .03; c.rotate((m.conta % 2 ? .12 : -.12) * u); formula(m.conta, 0, 0, e, '#fff6d8', '#a8501c'); c.restore(); }
  if (q > 0) for (let k = 0; k < 14; k++) { const a = k * .449; c.globalAlpha = Math.max(0, 1 - q / 20) * .9; pinta(x + Math.cos(a) * q * 3, CHAO - 48 + Math.sin(a) * q * 2.2, 5 - q * .2, k % 2 ? '#ffffff' : '#e8e0d0'); } c.globalAlpha = 1;
}
// super do Lucas: tabuleiro no chão, dado e dragão de miniatura (com base e tudo)
function dragao(f) {
  const t = f.t, l = f.lado, X = naTela(f.x), e = Math.min(1, t / 10) * Math.min(1, (88 - t) / 8); c.fillStyle = `rgba(20,8,16,${.5 * e})`; c.fillRect(-10, -10, L + 20, A + 20); c.save(); c.globalAlpha = .6 * e; c.strokeStyle = '#ffd27a'; c.lineWidth = 1; for (const y of [156, 164, 175, 189, 207]) { c.beginPath(); c.moveTo(-10, y); c.lineTo(L + 10, y); c.stroke(); } for (let k = -14; k <= 14; k++) { c.beginPath(); c.moveTo(L / 2 + k * 19 - (luta.cam - FASE / 2) * .55, 156); c.lineTo(L / 2 + k * 42 - (luta.cam - FASE / 2) * 1.2, A); c.stroke(); } c.restore();
  const g = limita((t - 14) / 12, 0, 1) * limita((90 - t) / 8, 0, 1); if (g > 0) {
    const abre = t > 26 && t < 78, bal = Math.sin(t * .2) * 1.5; c.save(); c.translate(X - l * 30, CHAO + 2); c.scale(l * g, g); const P = (pts, cor) => { c.fillStyle = cor; c.beginPath(); pts.forEach(([a, b]) => c.lineTo(a, b)); c.fill(); }, E = '#1c0810', V = '#c8303c', C2 = '#f0645a', B = '#ffd08a', asa = Math.sin(t * .22) * 9;
    c.fillStyle = E; c.beginPath(); c.ellipse(4, 0, 47, 9, 0, 0, 7); c.fill(); c.fillStyle = '#5a5a68'; c.beginPath(); c.ellipse(4, -3, 45, 8, 0, 0, 7); c.fill(); c.fillStyle = '#8a8a9a'; c.beginPath(); c.ellipse(4, -5, 43, 6, 0, 0, 7); c.fill();      // base da miniatura
    P([[-6, -62], [-34, -112 - asa], [-62, -96 - asa], [-54, -78 - asa * .5], [-62, -64 - asa * .4], [-44, -62], [-40, -46], [-18, -44]], E); P([[-9, -62], [-34, -107 - asa], [-57, -94 - asa], [-49, -78 - asa * .5], [-55, -66 - asa * .4], [-41, -64], [-37, -50], [-18, -47]], '#8a2030'); c.strokeStyle = '#5a1020'; c.lineWidth = 2; for (const [a, b] of [[-57, -94 - asa], [-55, -66 - asa * .4], [-37, -50]]) { c.beginPath(); c.moveTo(-12, -60); c.lineTo(a, b); c.stroke(); }
    P([[-20, -6], [-50, -10], [-66, -24], [-58, -26], [-42, -18], [-20, -22]], E); P([[-22, -9], [-48, -13], [-60, -23], [-42, -16], [-20, -19]], V);
    P([[-24, -8], [-26, -40], [-14, -66], [4, -72], [22, -58], [24, -30], [18, -6]], E); P([[-21, -10], [-23, -39], [-12, -63], [4, -69], [19, -56], [21, -30], [15, -8]], V); P([[4, -64], [17, -54], [18, -30], [13, -9], [2, -9], [6, -34]], B); for (let k = 0; k < 6; k++) P([[4, -58 + k * 9], [18, -56 + k * 9], [18, -54 + k * 9], [5, -56 + k * 9]], '#d89a50');
    for (const [a, w] of [[-20, 17], [6, 16]]) { P([[a - 2, -2], [a, -22], [a + w - 2, -22], [a + w + 6, -2]], E); P([[a, -4], [a + 2, -20], [a + w - 4, -20], [a + w + 3, -4]], C2); for (let k = 0; k < 3; k++) P([[a + w - 4 + k * 4, -4], [a + w - 1 + k * 4, -4], [a + w + 1 + k * 4, 0]], '#fff2d8'); }
    P([[-10, -58], [2, -92 + bal], [20, -110 + bal], [34, -104 + bal], [20, -86 + bal], [18, -56]], E); P([[-7, -58], [4, -90 + bal], [21, -106 + bal], [29, -103 + bal], [17, -86 + bal], [15, -56]], V);
    c.save(); c.translate(26, -106 + bal); c.rotate(.18); P([[-12, -12], [8, -15], [34, -6], [36, 1], [10, 6], [-12, 6]], E); P([[-10, -10], [8, -12], [31, -4], [32, 0], [8, 3], [-10, 4]], V); c.rotate(abre ? .34 : .04); P([[-8, 3], [10, 3], [30, 5], [28, 11], [6, 13], [-8, 9]], E); P([[-6, 4], [10, 5], [27, 6], [25, 9], [6, 11], [-6, 8]], C2); for (let k = 0; k < 4; k++) P([[10 + k * 5, 5], [13 + k * 5, 5], [11.5 + k * 5, 0]], '#ffffff'); c.restore();
    for (const s of [0, 8]) P([[14 + s, -116 + bal], [2 + s, -132 + bal], [20 + s, -119 + bal]], s ? '#e8c890' : '#b8945a'); pinta0(34, -112 + bal, 3.4, E); pinta0(34, -112 + bal, 2.4, '#ffe27a'); c.fillStyle = E; c.fillRect(34, -114 + bal, 1.4, 4); c.restore(); if (abre) luz(X - l * 30 + l * 54, CHAO - 98, 60, '#ffb84a88'); }
  if (t < 34) { const u = Math.min(1, t / 20), dx = X + l * (6 + u * 40), dy = CHAO - 100 - Math.abs(Math.cos(u * 7.8)) * 26 * (1 - u); grande('lucas', t < 20 ? (t / 3 | 0) % 3 : 0, dx, dy, 1.1, l, t < 20 ? t * .5 : 0); if (t > 19) { const p = 1 + Math.max(0, 1 - (t - 19) / 6); texto('20', dx, dy - 6 * p, '#ffffff', 'center', 11 * p); luz(dx, dy, 60, '#ffe27a66'); } }
}
function fogoDoDragao(m) {
  const f = m.dono, l = f.lado, x0 = naTela(f.x) + l * 28, y0 = CHAO - 98, e = Math.min(1, m.t / 9) * Math.min(1, (m.dura - m.t) / 8), n = 34; luz(x0 + l * 66, CHAO - 44, 120 * e, '#ff8a2a55');
  for (let k = 0; k < n; k++) { const u = ((m.t * .055 + k / n) % 1) * e, larg = 5 + u * 25, px = x0 + l * u * 130, py = y0 + u * 66 + (acaso(k + (m.t / 5 | 0)) - .5) * larg * 1.1; c.globalAlpha = Math.min(1, (1.05 - u) * 3); pinta(px, py, larg * .62, '#d8341a'); } for (let k = 0; k < n; k++) { const u = ((m.t * .062 + k / n) % 1) * e, larg = 3 + u * 18, px = x0 + l * u * 122, py = y0 + u * 62 + (acaso(k + 40 + (m.t / 4 | 0)) - .5) * larg; c.globalAlpha = Math.min(1, (1.05 - u) * 3); pinta(px, py, larg * .55, k % 3 ? '#ff9a2a' : '#ffe27a'); } c.globalAlpha = 1; for (let k = 0; k < 10; k++) { const u = (m.t * .05 + acaso(k)) % 1; c.fillStyle = '#fff6c8'; c.fillRect(x0 + l * u * 140 | 0, y0 + u * 60 - acaso(k + 9) * 30 | 0, 2, 2); }
}
// super do Pedro
const TEXTAO = [['OI, SUMIDO!'], ['ENTÃO, EU QUERIA', 'PROPOR UMA REFLEXÃO', 'SOBRE ESSA LUTA.'], ['PRIMEIRO: ESTÁ TUDO BEM', 'SENTIR RAIVA. MAS DE ONDE', 'ELA VEM? VAMOS CONVERSAR', 'SOBRE ISSO? EU SEPAREI', 'DOZE PONTOS IMPORTANTES.', 'PONTO UM: O CONTEXTO.', 'PONTO DOIS: O CONTEXTO', 'DO CONTEXTO. PONTO TRÊS:', 'BOLO DE POTE. PONTO', 'QUATRO: VOLTANDO AO UM...', '', 'LER MAIS']];
function balaoDeTexto(m, x) {
  const T2 = TEXTAO[m.texto], w = [64, 100, 122][m.texto], h = T2.length * 9 + 12, u = Math.min(1, m.t / m.atraso), q = m.t - m.atraso, some = Math.min(1, (m.dura - m.t) / 8), am = q > 0 && q < 8 ? 1 - Math.sin(q / 8 * Math.PI) * .14 : 1, X = limita(x, w / 2 + 6, L - w / 2 - 6), y = CHAO + 4 - h * am - (1 - u * u) * 240; c.save(); c.globalAlpha = some; c.translate(X, y); c.scale(1 + (1 - am) * .4, am);
  c.fillStyle = '#14090c'; c.fillRect(-w / 2 - 2, 0, w + 4, h); c.fillRect(-w / 2, -2, w, h + 4); c.fillStyle = m.texto % 2 ? '#fff6dc' : '#dff2d4'; c.fillRect(-w / 2 - 1, 1, w + 2, h - 2); c.fillRect(-w / 2 + 1, -1, w - 2, h + 2); c.fillStyle = '#ffffff'; c.fillRect(-w / 2 + 1, 0, w - 2, 1); T2.forEach((s, k) => texto(s, -w / 2 + 6, 7 + k * 9, s === 'LER MAIS' ? '#2a7ac8' : '#2a2430', 'left', 4.6, null)); texto(['21:02', '21:03', '21:47'][m.texto], w / 2 - 4, h - 6, '#8a8698', 'right', 3.8, null); c.restore();
  if (q > 0 && q < 18) for (let k = 0; k < 12; k++) { c.globalAlpha = 1 - q / 18; pinta(x + (k % 2 ? 1 : -1) * (w * .35 + q * (1 + acaso(k) * 2.4)), CHAO - acaso(k + 7) * q * .9, 5 - q * .2, '#e8dcc8'); } c.globalAlpha = 1;
}
// super do Viturino: trilho, bico quente e camadas em volta do rival
function bicoGigante(m, x) {
  const some = Math.min(1, (m.dura - m.t) / 7), entra = Math.min(1, m.t / 7), bate = m.atraso !== undefined, q = bate ? m.t - m.atraso : 0; let by = 92 + Math.sin(m.t * .5) * 3; if (bate) by = m.t < m.atraso ? 70 + (m.t / m.atraso) ** 2 * 92 : 162 - Math.min(1, q / 14) * 92; by -= (1 - entra) * 130 * (bate ? 0 : 1); const bx = x + (bate ? 0 : Math.sin(m.t * .7) * 19);
  const n = bate ? 13 * (q > 0 ? Math.max(0, 1 - q / 12) : 1) : Math.min(13, m.t / 4); c.save(); c.globalAlpha = some; for (let k = 0; k < n; k++) { const y = CHAO + 3 - k * 5.4, w = 25 + Math.sin(k * .7) * 2.5; c.fillStyle = '#6a2c08'; c.fillRect(x - w - 1, y - 5, w * 2 + 2, 2.6); c.fillStyle = k % 2 ? '#ff9a2a' : '#f07c14'; c.fillRect(x - w, y - 4.6, w * 2, 1.8); c.fillStyle = '#ffd08a'; c.fillRect(x - w + 4, y - 4.6, w * .8, .7); }
  c.fillStyle = '#14141c'; c.fillRect(-10, by - 62, L + 20, 9); c.fillStyle = '#8a94a6'; c.fillRect(-10, by - 61, L + 20, 3); c.fillStyle = '#c8d0dc'; c.fillRect(-10, by - 61, L + 20, 1); c.fillStyle = '#14141c'; c.fillRect(bx - 20, by - 68, 40, 46); c.fillStyle = '#3a4254'; c.fillRect(bx - 18, by - 66, 36, 42); c.fillStyle = '#5a6478'; c.fillRect(bx - 18, by - 66, 36, 3); pinta(bx, by - 46, 13, '#14141c'); for (let k = 0; k < 5; k++) { const a = m.t * .6 + k * 1.257; c.strokeStyle = '#a8b4c8'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by - 46); c.lineTo(bx + Math.cos(a) * 11, by - 46 + Math.sin(a) * 11); c.stroke(); } pinta(bx, by - 46, 3, '#ff9a2a'); c.fillStyle = '#e8731a'; c.fillRect(bx - 2, -10, 4, Math.max(0, by - 58)); c.fillStyle = '#14141c'; c.fillRect(bx - 12, by - 22, 24, 11); c.fillStyle = '#d8a030'; c.fillRect(bx - 11, by - 21, 22, 9); c.fillStyle = '#ffe08a'; c.fillRect(bx - 11, by - 21, 22, 2); c.fillStyle = '#14141c'; c.beginPath(); c.moveTo(bx - 11, by - 11); c.lineTo(bx + 11, by - 11); c.lineTo(bx + 3, by + 2); c.lineTo(bx - 3, by + 2); c.fill(); c.fillStyle = '#e8b440'; c.beginPath(); c.moveTo(bx - 9, by - 11); c.lineTo(bx + 9, by - 11); c.lineTo(bx + 2, by); c.lineTo(bx - 2, by); c.fill(); luz(bx, by + 2, 30, '#ff8a2aaa'); if (!bate) { c.fillStyle = '#ff9a2a'; c.fillRect(bx - 1, by, 2, Math.max(0, CHAO - n * 5.4 - by)); } c.restore();
  if (q > 0 && q < 20) for (let k = 0; k < 14; k++) { const a = -Math.PI * (k + .5) / 14; c.globalAlpha = 1 - q / 20; grande('viturino', 0, x + Math.cos(a) * q * 4.5, CHAO - 30 + Math.sin(a) * q * 3.4 + q * q * .08, .34, 1, q * .3 + k); } c.globalAlpha = 1;
}
// super do Ricky: quadros de mangá desenhados uma vez só
const PAGINAS = [], ONOMATOPEIAS = ['TUM!', 'ZÁS!', 'POW!', 'CRÁS!', 'BAM!', 'FIM!'];
function quadroDeManga(m, x) {
  const k = m.painel, fim = k === 5, w = fim ? 76 : 44, h = fim ? 112 : 96, cai = m.t < m.atraso ? (1 - (m.t / m.atraso) ** 2) * 190 : 0, treme = m.t < m.atraso + 6 ? (m.t % 2 ? 2 : -2) : 0;
  const t = PAGINAS[k] ||= camada(w * 3, h * 3, g => {
    const W = w * 3, H = h * 3, cx = W / 2, cy = H * .46; g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#15151c'; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + acaso(i + k * 9) * .06, r = W * (fim ? .34 : .4) * (.86 + acaso(i + 40 + k) * .3), e = .018 + acaso(i + 80) * .03; g.beginPath(); g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.25); g.lineTo(cx + Math.cos(a - e) * H, cy + Math.sin(a - e) * H); g.lineTo(cx + Math.cos(a + e) * H, cy + Math.sin(a + e) * H); g.fill(); }      // linhas de impacto
    g.fillStyle = '#9a9aa8'; for (let yy = H * .78; yy < H; yy += 7) for (let xx = 4 + (yy / 7 | 0) % 2 * 3.5; xx < W; xx += 7) { g.beginPath(); g.arc(xx, yy, 1 + (yy / H - .78) * 9, 0, 7); g.fill(); }           // retícula
    g.save(); g.translate(cx, cy); g.rotate(k % 2 ? -.13 : .11); const n = fim ? 9 : 8, R = W * .43; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n / 2 * 6.283, r = i % 2 ? R * .72 : R * (1 + acaso(i + k * 5) * .18); g.lineTo(Math.cos(a) * r, Math.sin(a) * r * .8); } g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#15151c'; g.stroke();
    const s = ONOMATOPEIAS[k], tam = fim ? 52 : s.length > 4 ? 23 : 28; g.font = tam + 'px "Resenha Pixel",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#15151c'; for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3], [4, 4]]) g.fillText(s, a, b); g.fillStyle = fim ? '#e8303f' : '#ffffff'; g.fillText(s, 0, 0); g.restore();
    g.strokeStyle = '#15151c'; g.lineWidth = 7; g.strokeRect(3.5, 3.5, W - 7, H - 7);
  });
  c.save(); c.globalAlpha = Math.min(1, (m.dura - m.t) / 9); if (!cai) sombra(x, 0, w * .5); c.translate(x + treme, CHAO + 4 - h / 2 - cai); c.rotate(((k * 37 % 7) - 3) * .02); c.fillStyle = '#00000055'; c.fillRect(-w / 2 + 3, -h / 2 + 3, w, h); c.fillStyle = '#ffffff'; c.fillRect(-w / 2 - 1.5, -h / 2 - 1.5, w + 3, h + 3); c.drawImage(t, -w / 2, -h / 2, w, h); c.restore();
  if (m.t >= m.atraso && m.t < m.atraso + 12) { const u = m.t - m.atraso; for (let i = 0; i < 8; i++) pinta(x + (i % 2 ? 1 : -1) * (w / 2 + u * (.6 + acaso(i))), CHAO - acaso(i + 4) * u * .8, 4 - u * .25, '#e8e4dc'); }
}

// super do Tundis: monstro desenhado a lápis. Três versões do mesmo traço, para o desenho parecer vivo
const RABISCOS = [];
function rabisco(v, passo) {
  return RABISCOS[v * 2 + passo] ||= camada(200, 190, g => {
    let s = v * 71 + 3; const j = q => (acaso(s++) - .5) * q, LAPIS = '#2c2c3a', tr = (pts, fecha) => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x + j(3.4), y + j(3.4))); if (fecha) g.closePath(); };
    const risca = (pts, larg = 3.4, fecha = false, cor = LAPIS) => { g.strokeStyle = cor; g.lineWidth = larg; tr(pts, fecha); g.stroke(); }, enche = (pts, cor) => { g.fillStyle = cor; tr(pts, true); g.fill(); };
    const hachura = (pts, cor, vao = 7) => { g.save(); tr(pts, true); g.clip(); g.strokeStyle = cor; g.lineWidth = 3.2; for (let k = -200; k < 220; k += vao) { g.beginPath(); g.moveTo(k + j(3), 190); g.lineTo(k + 120 + j(3), 0); g.stroke(); } g.restore(); };
    g.lineJoin = g.lineCap = 'round'; const p = passo ? 1 : -1;
    for (const [x, d] of [[64, p], [112, -p]]) { const perna = [[x - 9, 130], [x - 12 + d * 10, 172], [x + 20 + d * 10, 174], [x + 18 + d * 8, 164], [x + 9, 130]]; enche(perna, '#fffdf4'); hachura(perna, '#6fc98a'); risca(perna, 3.4, true); }
    const rabo = [[34, 108], [10, 92], [4, 62], [16, 70], [26, 86], [44, 92]]; enche(rabo, '#fffdf4'); hachura(rabo, '#6fc98a'); risca(rabo, 3.4, true);
    const corpo = []; for (let k = 0; k < 34; k++) { const a = k / 34 * 6.283, tras = Math.cos(a) < .25, r = tras && k % 2 ? 1.13 : 1; corpo.push([88 + Math.cos(a) * 56 * r, 92 + Math.sin(a) * 52 * r]); }
    enche(corpo, '#fffdf4'); hachura(corpo, '#6fc98a', 6); risca(corpo, 4, true);
    for (const chifre of [[[56, 48], [38, 26], [40, 4], [54, 20], [74, 40]], [[100, 40], [106, 18], [122, 4], [122, 26], [116, 46]]]) { enche(chifre, '#fffdf4'); hachura(chifre, '#f0b04a', 6); risca(chifre, 3.4, true); }
    const boca = [[92, 84], [150, 66], [160, 82], [156, 118], [140, 126], [98, 116]]; enche(boca, '#e8505a'); hachura(boca, '#a82434', 6); risca(boca, 3.6, true);
    for (let k = 0; k < 4; k++) { const x = 100 + k * 14, y = 82 - k * 4.4; const d1 = [[x, y], [x + 7, y + 17], [x + 13, y - 3]], d2 = [[x + 2, 116 + k * 2], [x + 8, 100 + k], [x + 14, 118 + k * 2]]; for (const d of [d1, d2]) { enche(d, '#ffffff'); risca(d, 2.4, true); } }
    const olho = []; for (let k = 0; k < 14; k++) olho.push([104 + Math.cos(k / 14 * 6.283) * 16, 56 + Math.sin(k / 14 * 6.283) * 15]); enche(olho, '#ffffff'); risca(olho, 3.2, true); g.fillStyle = LAPIS; g.beginPath(); g.arc(110 + j(1.5), 58 + j(1.5), 6, 0, 7); g.fill(); risca([[86, 36], [124, 46]], 5.5);
    for (const [x, y, d] of [[118, 134, p * 4], [66, 116, -p * 4]]) { risca([[x - 22, y - 10], [x + 8, y - 2 + d], [x + 34, y - 14 + d]], 6); for (const a of [-9, 0, 9]) risca([[x + 34, y - 14 + d], [x + 46, y - 14 + a + d]], 3); }
  });
}
function monstroRabiscado(m, x) {
  const e = Math.min(1, m.t / 9), t = rabisco((quadro / 5 | 0) % 3, (m.t / 6 | 0) % 2), y = CHAO + 2 + (m.espera ? 0 : -Math.abs(Math.sin(m.t * .26)) * 5);
  if (m.t < 22) { const X = x - m.vx * m.t; c.save(); c.globalAlpha = Math.min(1, (22 - m.t) / 8); c.translate(X, CHAO - 34); c.rotate(m.lado * .12); c.fillStyle = '#14090c'; c.fillRect(-19, -25, 38, 50); c.fillStyle = '#fffdf4'; c.fillRect(-18, -24, 36, 48); c.fillStyle = '#a8c4e8'; for (let k = 0; k < 6; k++) c.fillRect(-18, -16 + k * 7, 36, 1); c.restore(); }      // a folha de onde ele saiu
  sombra(x, 0, 40); c.save(); c.translate(x, y); c.scale(m.lado * .56 * e, .56 * e); c.drawImage(t, -100, -178); c.restore();
  for (let k = 0; k < 5; k++) { const q = (m.t * 1.4 + k * 9) % 34; c.strokeStyle = '#2c2c3a'; c.globalAlpha = 1 - q / 34; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - m.lado * (42 + q), CHAO - 12 - k * 15); c.lineTo(x - m.lado * (54 + q * 1.5), CHAO - 13 - k * 15 + acaso(k) * 4); c.stroke(); } c.globalAlpha = 1;
}

// rodízio: espetos girando em volta dele. Primeiro os de trás, depois os da frente
function rodaDeEspetos(m, frente) {
  const X = naTela(m.x), e = Math.min(1, m.t / 8) * Math.min(1, (m.dura - m.t) / 12), n = 10;
  for (let k = 0; k < n; k++) {
    const a = k / n * 6.283 + m.t * .08, s = Math.sin(a); if (s > 0 !== frente) continue;
    const x = X + Math.cos(a) * m.w * .94, y = CHAO - 42 + s * 20; luz(x, y, 28 * e, '#ff7a2a55'); grande(m.id, m.id === 'bumbum' ? 2 + (m.t / 4 + k | 0) % 2 : (m.t / 4 + k | 0) % 4, x, y, (.95 + s * .22) * e, s > 0 ? -1 : 1);
  }
}
// resumo do Bandoleiro: o pano verde toma conta e cada filme ganha o seu cenário
const CENAS = [
  { ceu: ['#6a2a1e', '#d9742e', '#f2b25a'], piso: '#a85a2a', faz: r => { pinta(300, 104, 26, '#ffe6a0'); for (const [x, h] of [[-10, 46], [70, 34], [330, 54]]) r(x, 150 - h, 74, h, '#7a3420'); for (const x of [150, 246, 390]) { r(x, 108, 7, 42, '#2c4a24'); r(x - 9, 118, 5, 14, '#2c4a24'); r(x - 9, 128, 10, 5, '#2c4a24'); r(x + 11, 112, 5, 14, '#2c4a24'); r(x + 6, 122, 10, 5, '#2c4a24'); } } },
  { ceu: ['#1c4a52', '#3f8a5a', '#a8c86a'], piso: '#3a6a34', faz: r => { for (let y = 0; y < 74; y++) r(210 - y * .9 - 12, 76 + y, 24 + y * 1.8, 1, '#4a3a44'); for (let y = 0; y < 40; y++) r(206 + Math.sin(y * .3) * 3, 76 + y, 7, 1, '#ff8a2a'); for (const [x, h] of [[24, 78], [92, 60], [318, 70], [384, 84]]) { r(x, 150 - h, 5, h, '#3a2a1c'); for (let k = -2; k <= 2; k++) for (let u = 0; u < 22; u++) r(x + 2 + k * u * .55, 150 - h - 6 + u * u * .035 * Math.abs(k) + u * .3, 4, 2, '#1c5a34'); } } },
  { ceu: ['#1a2436', '#3a5470', '#6a8a9a'], piso: '#2a4a66', faz: r => { for (let k = 0; k < 7; k++) r(20 + k * 58, 74 + acaso(k) * 30, 34, 90, k % 2 ? '#26364c' : '#1e2c40'); for (let x = 0; x < L; x += 2) { const h = 44 + Math.sin(x * .03 + quadro * .1) * 14 + Math.sin(x * .09) * 6; r(x, 152 - h, 2, h, '#2f6a94'); r(x, 152 - h, 2, 4, '#d8f0ff'); } } },
  { ceu: ['#05060f', '#0e1230', '#2a1f58'], piso: '#1c1840', faz: r => { for (let k = 0; k < 70; k++) r(acaso(k) * L, acaso(k + 80) * 148, k % 9 ? 1 : 2, k % 9 ? 1 : 2, '#dfe6ff'); pinta(290, 88, 30, '#c9773a'); pinta(282, 80, 20, '#e8a05a'); for (let k = -52; k <= 52; k++) if (Math.abs(k) > 27) r(290 + k, 88 + k * .28, 2, 3, '#ffe2b0'); for (let y = 0; y < 4; y++) r(0, 156 + y * y * 5 + y * 4, L, 1, '#6a5ad0'); } },
  { ceu: ['#2a0c10', '#7a1e16', '#e0662a'], piso: '#3a2220', faz: r => { for (let k = 0; k < 14; k++) { const h = 24 + acaso(k + 4) * 48; r(k * 30, 150 - h, 28, h, '#1c0c10'); } for (let k = 0; k < 4; k++) { const x = 60 + k * 96, y = 104 + acaso(k) * 24, R = 14 + acaso(k + 6) * 12 + Math.sin(quadro * .3 + k) * 3; pinta(x, y, R, '#f2562a'); pinta(x, y, R * .68, '#ffb13d'); pinta(x, y, R * .36, '#fff0b0'); } } },
  { ceu: ['#141218', '#221f2a', '#2e2a38'], piso: '#1a1820', faz: () => { textao('FIM', L / 2, 74, 30); } },
];
function fundoFilme(t) {
  const r = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(x | 0, y | 0, Math.ceil(w), Math.ceil(h)); }, k = (t - 4) / 14 | 0;
  if (t < 4 || OPC.calmo) { r(-9, -9, L + 18, A + 18, '#2fb85a'); r(-9, 150, L + 18, A, '#279a4c'); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { r(22 + i * 50, 58 + j * 34, 7, 1, '#d8ffe4'); r(25 + i * 50, 55 + j * 34, 1, 7, '#d8ffe4'); } }
  else {
    const n = Math.min(5, k), C = CENAS[n]; C.ceu.forEach((cor, i) => { r(-9, i ? i * 50 : -9, L + 18, 60, cor); if (i) for (let x = 0; x < L; x += 4) r(x, i * 50 - 2, 2, 2, cor); });
    C.faz(r); r(-9, 150, L + 18, A, C.piso); r(-9, 150, L + 18, 2, '#ffffff30'); r(-9, 176, L + 18, 1, '#00000030');
    if (n < 5) texto(`FILME ${n + 1}: ${FILMES[n][1]}`, L / 2, 50, '#ffffff', 'center', 8);
  }
  const s = Math.min(60, t * 60 / 90 | 0); r(120, 66, 160, 3, '#00000060'); r(120, 66, s * 160 / 60, 3, '#ff3a4a'); r(118 + s * 160 / 60, 64, 5, 7, '#ffffff'); texto(s < 60 ? '0:' + String(s).padStart(2, '0') : '1:00', 114, 64, '#ffffff', 'right', 6); texto('1:00', 286, 64, '#ffffff', 'left', 6);          // barra do vídeo
}
function corda(x0, y0, x1, y1, curva = 6) { c.fillStyle = '#8a5a2c'; for (let k = 0; k <= 34; k++) { const v = k / 34; c.fillRect(x0 + (x1 - x0) * v | 0, y0 + (y1 - y0) * v + Math.sin(v * 3.14) * curva | 0, 3, 2); } }

// ---------------------------------------------------------------- placar
const LARGB = 146;                      // largura da barra de vida
function placar() {
  const J = luta;
  for (const f of J.p) {
    const e = f.k === 0, x = e ? 34 : L - 34 - LARGB, s = f.skin, a = e ? 'left' : 'right', perigo = f.vida < VIDA / 4;
    const w = v => Math.round(v / VIDA * LARGB * 2) / 2, px = v => e ? x + LARGB - w(v) : x;
    // retrato
    const rx = e ? 5 : L - 31; c.fillStyle = '#14090c'; c.fillRect(rx - 1.5, 4.5, 29, 29); c.fillStyle = f.barra >= BARRA && quadro % 16 < 8 ? '#ffffff' : '#ffd24a'; c.fillRect(rx - .5, 5.5, 27, 27); c.fillStyle = perigo && quadro % 20 < 10 ? '#7a1622' : e ? '#5a2a1c' : '#1c3a5a'; c.fillRect(rx + .5, 6.5, 25, 25);
    const tremeR = f.brilho > 0 ? (quadro % 2 ? 1 : -1) : 0; rosto(f.corpo, s, rx + .5 + tremeR, 6.5, 25, e ? 1 : -1);
    // vida
    c.fillStyle = '#14090c'; c.fillRect(x - 2, 8, LARGB + 4, 13); c.fillStyle = '#fff3dc'; c.fillRect(x - 1, 9, LARGB + 2, 11); c.fillStyle = '#3a0d16'; c.fillRect(x, 10, LARGB, 9);
    c.fillStyle = '#ff4a34'; c.fillRect(px(f.rastro), 10, w(f.rastro), 9); if (f.cura) { const r = Math.min(VIDA, f.vida + f.cura); c.fillStyle = '#a8283a'; c.fillRect(px(r), 10, w(r), 9); }      // vermelho escuro: volta descansando no banco
    c.fillStyle = perigo && quadro % 16 < 8 ? '#ff9a4a' : '#ffc83a'; c.fillRect(px(f.vida), 10, w(f.vida), 9); c.fillStyle = '#fff3b0'; c.fillRect(px(f.vida), 11, w(f.vida), 2); c.fillStyle = '#d9861a'; c.fillRect(px(f.vida), 17, w(f.vida), 2);
    texto(f.F.nome, e ? x : x + LARGB, 23.5, '#fff3dc', a, 7);
    // rounds vencidos: uma chama para cada
    if (J.times) placarTime(f, x, e); else for (let k = 0; k < J.vencer; k++) chamaPequena(e ? x + LARGB - 5 - k * 11 : x + 5 + k * 11, 30, k < f.vitorias);
    // barra de super
    const sx = e ? 8 : L - 128, cheia = f.barra >= BARRA, nv = f.barra / BARRA | 0, resto = J.times ? nv >= NIVEIS_BARRA ? 1 : f.barra / BARRA - nv : f.barra / BARRA, wb = resto * 118;
    c.fillStyle = '#14090c'; c.fillRect(sx - 1, 211, 122, 10); c.fillStyle = cheia && quadro % 12 < 6 ? '#ffffff' : '#c9a86a'; c.fillRect(sx, 212, 120, 8); c.fillStyle = J.times && nv ? '#a8481a' : '#1a1430'; c.fillRect(sx + 1, 213, 118, 6);
    const cor = cheia ? ['#ff6a2a', '#ffb13d', '#fff0b0', '#ffb13d'][(quadro / 5 | 0) % 4] : '#3aa0ff'; c.fillStyle = cor; c.fillRect(e ? sx + 1 : sx + 119 - wb, 213, wb, 6); c.fillStyle = '#ffffff60'; c.fillRect(e ? sx + 1 : sx + 119 - wb, 214, wb, 1);
    if (J.times) { const nx = e ? sx + 128 : sx - 8; c.fillStyle = '#14090c'; c.fillRect(nx - 6, 209, 13, 13); c.fillStyle = nv ? '#ff8a2a' : '#4a4460'; c.fillRect(nx - 5, 210, 11, 11); texto(String(nv), nx + 1, 212, '#ffffff', 'center', 8); }
    texto(J.times && nv > 1 && noBanco(f).length ? 'COMBINADO!' : cheia ? 'SUPER!' : 'SUPER', e ? sx + 2 : sx + 118, 204, cheia ? (quadro % 12 < 6 ? '#ffffff' : '#ffd24a') : '#c8bcd8', a, 5);
    // combo
    if (f.mostra && f.verCombo > 1) { const cx = e ? 10 : L - 10, by = J.times ? 63 : 57, pop = Math.max(0, f.mostra - 69) * .8; texto(String(f.verCombo), cx, by - pop, '#ffd24a', a, 16); const o = String(f.verCombo).length * 16 + 4; texto('GOLPES', e ? cx + o : cx - o, by + 6, '#fff3dc', a, 7); texto(f.verDano + ' DE DANO', cx, by + 20, '#ff9a6a', a, 5); }
  }
  for (const v of J.avisos) { const e = v.k === 0, k = Math.min(1, v.t / 6), some = v.t > 58 ? (70 - v.t) / 12 : 1; c.globalAlpha = some; texto(v.texto, e ? -60 + 70 * k : L + 60 - 70 * k, J.times ? 51 : 42, '#8affc8', e ? 'left' : 'right', 6); c.globalAlpha = 1; }
  // relógio
  c.fillStyle = '#14090c'; c.fillRect(L / 2 - 15, 5, 30, 21); c.fillStyle = '#c9a86a'; c.fillRect(L / 2 - 14, 6, 28, 19); c.fillStyle = '#1a1018'; c.fillRect(L / 2 - 13, 7, 26, 17);
  if (J.tempoMax) texto(String(Math.max(0, J.tempo)).padStart(2, '0'), L / 2 + .5, 11, J.tempo <= 10 && quadro % 30 < 15 ? '#ff5a3d' : '#fff3dc', 'center', 10); else { c.fillStyle = '#fff3dc'; for (const s of [-1, 1]) { anel(L / 2 + s * 4, 15.5, 3.5, 1.5, '#fff3dc'); } }
  if (J.rotulo) texto(J.rotulo, L / 2, 37, '#ffd98a', 'center', 5);
}
function chamaPequena(x, y, acesa) {
  if (!acesa) { pinta(x, y, 3, '#14090c'); pinta(x, y, 2, '#4a3a48'); return; }
  pinta(x, y, 4, '#14090c'); pinta(x, y, 3, '#ff6a2a'); pinta(x, y - 2 - (quadro % 12 < 6 ? 1 : 0), 2, '#ffb13d'); pinta(x, y + .5, 1.5, '#fff0b0');
}

// ---------------------------------------------------------------- mensagens grandes
function mensagem() {
  const m = luta.msg; if (!m || luta.gelo) return;
  const t = m.t, entra = Math.max(1, 2.4 - t * .2), tam = m.texto.length > 15 ? 14 : m.texto.length > 11 ? 18 : 24, y = m.tipo === 'final' ? 52 : 82;
  if (m.tipo === 'final') { c.fillStyle = '#0a0610c8'; c.fillRect(0, 44, L, 30); c.fillStyle = '#ff6a2a'; c.fillRect(0, 44, L * Math.min(1, t / 12), 1); c.fillRect(L - L * Math.min(1, t / 12), 73, L, 1); }
  c.save(); c.translate(L / 2, y + tam / 2); c.scale(entra, entra); if (t < 10 && !OPC.calmo) c.translate((Math.random() - .5) * 3, 0); c.globalAlpha = Math.min(1, t / 5);
  textao(m.texto, 0, -tam / 2, tam, m.tipo === 'finaliza' || m.tipo === 'ko' ? ['#ffe0c0', '#ff8a5a', '#e8301a', '#9a1020'] : m.tipo === 'vence' ? ['#ffffff', '#fff3a0', '#ffd24a', '#e8901a'] : undefined); c.restore();
  if (m.tipo === 'finaliza' && t > 30 && quadro % 40 < 28) { const w = luta.ganhador, meu = !w.cpu; if (meu) texto('APERTE ' + nomeBotao(w.k, 'magia'), L / 2, 116, '#fff3dc'); }
}

// ---------------------------------------------------------------- entrada do super: faixa com a figura grande
function faixaSuper() {
  const J = luta, f = J.dono; if (!J.gelo || !f) return; if (f.sup.gente) return faixaJunto(f);
  const t = 56 - J.gelo, e = f.k === 0, u = Math.min(1, t / 8), sai = J.gelo < 8 ? 1 - J.gelo / 8 : 0, d = e ? 1 : -1, y0 = 58, h = 92 * u * (1 - sai);
  c.save(); c.beginPath(); c.moveTo(0, y0 + 46 - h / 2 + 10); c.lineTo(L, y0 + 46 - h / 2 - 10); c.lineTo(L, y0 + 46 + h / 2 - 10); c.lineTo(0, y0 + 46 + h / 2 + 10); c.clip();
  c.fillStyle = '#0a0614'; c.fillRect(0, 0, L, A); const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(e ? 0 : 1, f.F.cor); g.addColorStop(e ? .8 : .2, f.F.cor + '00'); c.globalAlpha = .5; c.fillStyle = g; c.fillRect(0, 0, L, A); c.globalAlpha = 1;
  for (let k = 0; k < 26; k++) { const x = (acaso(k) * 600 + t * (14 + acaso(k + 5) * 22)) % 600 - 100; c.fillStyle = k % 3 ? '#ffffff40' : f.F.cor; c.fillRect(e ? x : L - x, y0 - 20 + acaso(k + 40) * 130, 40 + acaso(k + 8) * 70, k % 4 ? 1 : 2); }
  figura(f.corpo, f.skin, L / 2 - d * (112 - t * .5 + (1 - u) * 160), 66 + GRD[f.corpo][1] * .75, .75, d);      // enquadra o rosto
  c.restore();
  if (t > 6 && !sai) { const s = f.sup.nome, tam = s.length > 16 ? 10 : 12; c.save(); c.translate(L / 2 + d * (44 + Math.max(0, 14 - t) * 12), 96); textao(s.length > 13 && s.includes(' ') ? s.slice(0, s.lastIndexOf(' ')) : s, 0, s.length > 13 && s.includes(' ') ? -10 : -5, tam); if (s.length > 13 && s.includes(' ')) textao(s.slice(s.lastIndexOf(' ') + 1), 0, 7, tam); c.restore(); }
}

// ---------------------------------------------------------------- a luta inteira
function caixa(b, cor) { c.strokeStyle = cor; c.lineWidth = 1; const x = Math.round(naTela(b.x)) + .5, y = Math.round(CHAO - b.y - b.h) + .5; c.strokeRect(x, y, b.w, b.h); c.globalAlpha = .3; c.fillStyle = cor; c.fillRect(x, y, b.w, b.h); c.globalAlpha = 1; }
function desenhaLuta({ semPlacar } = {}) {
  const J = luta, [p1, p2] = J.p;
  c.save();
  if (J.treme && OPC.tremor && !OPC.calmo) c.translate(quadro % 2 ? J.treme * .35 : -J.treme * .3, quadro % 3 ? J.treme * .3 : -J.treme * .2);
  if (J.fase === 'fim' && J.nocaute && J.tf < 60) { const z = 1 + Math.min(.22, J.tf * .012), X = naTela(rivalDe(J.ganhador || p1).x); c.translate(X, 150); c.scale(z, z); c.translate(-X, -150); }      // aproxima no nocaute
  cenario(J.palco, J.cam);
  const lousa = J.p.find(f => f.st === 'super' && f.sup.tipo === 'lousa' && !J.gelo); if (lousa) fundoLousa(lousa);
  const mesa = J.p.find(f => f.st === 'super' && f.sup.tipo === 'dragao' && !J.gelo); if (mesa) dragao(mesa);
  const noite = J.p.find(f => f.st === 'super' && f.sup.tipo === 'manada' && !J.gelo); if (noite) fundoNoite(noite);
  const resumo = J.p.find(f => f.st === 'super' && f.sup.tipo === 'filme' && !J.gelo); if (resumo) fundoFilme(resumo.t);
  if (J.fase === 'final' || J.gelo) { c.fillStyle = J.gelo ? '#06021099' : '#0a0a1ea0'; c.fillRect(-10, -10, L + 20, A + 20); }
  const fin = J.final, ordem = fin ? [fin.o, fin.w] : ['golpe', 'super', 'agarrando'].includes(p1.st) ? [p2, p1] : [p1, p2];
  for (const m of J.magias) if (m.anel) rodaDeEspetos(m, false); else if (m.rugido) leaoDourado(m); else if (m.guardia) guardia(m, false); else if (m.puxa || m.nuvem) desenhaMagia(m);
  if (fin) FINAIS[fin.id].atras?.(fin.t, naTela(fin.o.x), fin.o.x >= fin.w.x ? 1 : -1, naTela(fin.w.x));
  if (J.times) J.ajudas.forEach(desenhaLutador);
  for (const f of J.p) if (f.sup?.tipo === 'estilingue' && !J.gelo) estilingue(f);
  ordem.forEach(desenhaLutador);
  if (J.fase === 'finaliza') estrelas(rivalDe(J.ganhador));
  if (fin) { const l = fin.o.x >= fin.w.x ? 1 : -1; FINAIS[fin.id].efeito(fin.t, naTela(fin.o.x), l, naTela(fin.w.x)); if (FINAIS[fin.id].frente) desenhaLutador(fin.w); }
  for (const f of J.p) if (f.st === 'laçando' && f.sup.tipo === 'laco' && f.t < 66) { const o = rivalDe(f); corda(naTela(f.x) + f.lado * 8, CHAO - 92, naTela(o.x), CHAO - 44 - o.y, 10); }
  for (const m of J.magias) if (m.anel) rodaDeEspetos(m, true); else if (!m.puxa && !m.nuvem) { desenhaMagia(m); if (m.orbita) desenhaOrbita(m); }
  desenhaParticulas();
  if (J.caixas) { for (const f of J.p) { caixa(corpo(f), vulneravel(f) ? '#3dff8a' : '#ffffff'); const a = ataque(f); if (a) caixa(a, '#ff2a4a'); } for (const m of J.magias) caixa(caixaMagia(m), '#ff2a4a'); }
  c.restore();
  if (J.clarao && OPC.clarao && !OPC.calmo) { c.fillStyle = `rgba(255,250,235,${J.clarao * .09})`; c.fillRect(0, 0, L, A); }
  faixaSuper();
  if (!semPlacar) { placar(); mensagem(); }
}
function estrelas(f) { const X = naTela(f.x); for (let k = 0; k < 4; k++) { const a = quadro * .09 + k * 1.57; c.fillStyle = k % 2 ? '#ffffff' : '#ffd24a'; const x = X - f.lado * 8 + Math.cos(a) * 15 | 0, y = CHAO - f.F.alt - 4 + Math.sin(a) * 4 | 0; c.fillRect(x - 2, y, 5, 1); c.fillRect(x, y - 2, 1, 5); } }
