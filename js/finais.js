// =====================================================================
//  FINALIZAÇÕES: uma para cada lutador, no fim da última luta.
//  alvo(t, X, l) diz como fica o perdedor no quadro t.
//  efeito(t, X, l, W) desenha por cima. X = perdedor na tela, W = vencedor, l = lado do golpe.
//  bate = quadros com impacto. som(t, w) toca sons extras.
//  Opcionais: atras() desenha por trás dos dois, vencedor() move quem ganhou.
// =====================================================================
const vezes = (t, ...qs) => qs.includes(t);

const FINAIS = {
  victor: { nome: 'DOSE ÚNICA', bate: [46], som: (t, w) => { if (t === 24) toca('ventoForte', w); if (t === 47) toca('magiaAcerta', w); },
    alvo: t => t < 46 ? {} : { sy: .13 + Math.max(0, .12 - (t - 46) * .01) },
    efeito: (t, X) => { const y = t < 46 ? -70 + (t / 46) ** 2 * (CHAO - 22) : CHAO - 92 - Math.max(0, t - 80) ** 2 * .12; if (t < 130) grande('victor', 3, X, y, 2.6, 1, Math.PI / 2); } },

  gusta: { nome: 'BOMBA DE GÁS', bate: [20, 50, 80], pose: Q.gancho, vira: true, som: (t, w) => { if (t < 90 && t % 26 === 1) toca('magia', w); },
    alvo: t => t < 100 ? { dx: t > 25 ? (t % 4 < 2 ? -2 : 2) : 0 } : { q: Q.caido },
    efeito: (t, X, l) => { for (let k = 0; k < 30; k++) { const a = limita((t - k * 3) / 40, 0, 1); if (!a || t > 210 + k * 3) continue; const px = X - l * 70 * (1 - a) + (acaso(k) - .5) * 80 * a + Math.sin(t * .05 + k) * 4, py = CHAO - 34 - (acaso(k + 30) - .4) * 64 * a, r = Math.round((6 + acaso(k + 60) * 10) * a + 2);
      pinta(px, py, r + 1, '#4a7a22'); pinta(px, py, r, '#8cc94a'); pinta(px - r * .3, py - r * .3, r * .5 | 0 || 1, '#c4ec84'); } } },

  kaioba: { nome: 'BOLA MURCHA', bate: [44, 86, 120], som: (t, w) => { if (t === 20) toca('ventoForte', w); if (vezes(t, 45, 87, 121)) toca('magiaAcerta', w); },
    alvo: (t, X, l) => { if (t < 44) return {}; const u = t - 44; return { dx: l * u * 2.4, dy: Math.abs(Math.cos(u * .075 - Math.PI / 2)) * 62, rot: l * u * .16 }; },
    efeito: (t, X) => { const y = t < 44 ? -70 + (t / 44) ** 2 * (CHAO + 20) : CHAO - 50 - (t - 44) * 7; if (t < 90) grande('kaioba', 3, X, y, 2.4, 1, Math.PI / 2 * (t < 44 ? 1 : -1)); } },

  marcelo: { nome: 'APOSENTADORIA', bate: [40, 70, 100], som: (t, w) => { if (t > 14 && t < 124 && t % 9 === 0) toca('magiaAcerta', w); },
    alvo: t => ({ dx: t > 20 && t < 110 ? (t % 4 < 2 ? -1 : 1) : 0, some: t > 125 }),
    efeito: (t, X) => { for (let k = 0; k < 78; k++) { let i = k, lin = 0, cab = 13; while (i >= cab) { i -= cab; lin++; cab--; } const chega = 16 + k * 1.35, q = t - chega; if (q < -18) continue; const fy = CHAO - 4 - lin * 8.5; grande('marcelo', k % 3, X + (i - (cab - 1) / 2) * 9 + (acaso(k) - .5) * 4 - 3, q < 0 ? fy + q * 11 : fy, .62, k % 2 ? 1 : -1); } } },

  flavin: { nome: 'TSUNAMI', frente: true, bate: [52], som: (t, w) => { if (vezes(t, 2, 26, 50)) toca('magiaAcerta', w); },
    alvo: (t, X, l) => { const d = (t - 52) * 4.6; return d > 0 ? { dx: l * d, dy: 22 + Math.sin(t * .2) * 7, rot: l * t * .09 } : {}; },
    efeito: (t, X, l) => { const o = X - l * 36 + l * (t - 52) * 4.6; if (t < 160) for (let k = 5; k >= 0; k--) grande('flavin', 2 + (t / 5 + k | 0) % 2, o - l * (k % 3) * 46, CHAO - 14 - (k / 3 | 0) * 34 - Math.sin(t * .15 + k) * 4, 2.1, l); } },

  leaninho: { nome: 'CTRL + ALT + DEL', bate: [30, 46, 62, 78], som: (t, w) => { if (vezes(t, 8, 22, 36, 64)) toca('magia', w); if (t === 88) toca('erro'); },
    alvo: t => t < 62 ? { branco: t > 28 && t % 8 < 3 } : { fatia: (t - 62) * .5, some: t > 118 },
    efeito: (t, X) => { if (t < 70) for (let k = 0; k < 3; k++) if (t > k * 14) grande('leaninho', 2 + (t / 4 | 0) % 2, X, CHAO - 18 - k * 26, 1.5);
      if (t > 84) janela(X, CHAO - 66, 92, 34, 'ERRO 404', ['LUTADOR NÃO', 'ENCONTRADO']); } },

  brayar: { nome: 'RODEIO', bate: [34, 60], som: (t, w) => { if (vezes(t, 4, 18)) toca('ventoForte', w); if (t === 34) toca('magiaAcerta', w); if (t === 52) toca('ventoForte', w); },
    alvo: (t, X, l) => { if (t < 50) return { dx: t > 34 ? (t % 4 < 2 ? -1 : 1) : 0 }; const u = t - 50; return { dx: -l * (u * u * .09 + u * 1.2), dy: Math.sin(limita(u / 42, 0, 1) * Math.PI) * 92, rot: -l * u * .15 }; },
    efeito: (t, X, l, W) => { const u = Math.max(0, t - 50), a = limita(t / 34, 0, 1), px = t < 50 ? W + l * 20 + (X - W - l * 20) * a : X - l * (u * u * .09 + u * 1.2), py = CHAO - 44 - (t < 50 ? Math.sin(a * 3.1) * 14 : Math.sin(limita(u / 42, 0, 1) * Math.PI) * 92);
      if (t > 110) return; corda(W + l * 20, CHAO - 54, px, py, t < 50 ? 6 : -6); grande('brayar', 1, px, py, 1.35, l, .25); } },

  crimson: { nome: 'BURACO NEGRO', bate: [100], som: (t, w) => { if (vezes(t, 2, 40, 72)) toca('magia', w); },
    alvo: (t, X, l) => { const u = limita((t - 34) / 64, 0, 1), v = u * u; return u >= 1 ? { some: true } : { dx: Math.sin(v * 9) * 16 * (1 - u) + (t > 18 && u === 0 ? (t % 4 < 2 ? -1 : 1) : 0), dy: v * 88, rot: l * v * 9, esc: 1 - v * .92 }; },
    efeito: (t, X) => { const e = t < 34 ? t / 34 : t < 104 ? 1 + Math.sin(t * .3) * .05 : Math.max(0, 1 - (t - 104) / 14); if (e > 0) { luz(X, CHAO - 100, 110 * e, '#5a8cff44'); grande('crimson', (t / 5 | 0) % 4, X, CHAO - 100, 2.5 * e, 1, t * .05); }
      if (t > 30 && t < 100) for (let k = 0; k < 18; k++) { const a = acaso(k) * 6.28 + t * .06, r = (1 - ((t * .02 + acaso(k + 9)) % 1)) * 88; c.fillStyle = k % 2 ? '#ffb45a' : '#7cd8ff'; c.fillRect(X + Math.cos(a) * r | 0, CHAO - 100 + Math.sin(a) * r * .8 | 0, 2, 2); } } },

  olvie: { nome: 'HOME RUN', bate: [30], pose: t => t < 26 ? Q.parado : t < 80 ? Q.soco : Q.vence, som: (t, w) => { if (t === 27) toca('magia', w); if (t === 78) toca('perfeita'); },
    alvo: (t, X, l) => { if (t < 30) return {}; const u = t - 30; return u > 46 ? { some: true } : { dx: l * u * 1.5, dy: u * 3.6, rot: l * u * .35, esc: Math.max(.08, 1 - u * .021) }; },
    efeito: (t, X, l) => { if (t >= 30 && t < 40) grande('olvie', 2 + (t / 2 | 0) % 2, X - l * 6, CHAO - 48, 1.6, l, -l * .8); const u = t - 76; if (u > 0 && u < 26) { const x = X + l * 69, y = CHAO - 168, r = u < 13 ? u : 26 - u; c.fillStyle = '#ffffff'; c.fillRect(x - r | 0, y, r * 2 + 1, 1); c.fillRect(x | 0, y - r, 1, r * 2 + 1); c.fillStyle = '#ffe27a'; c.fillRect(x - 2 | 0, y - 2, 5, 5); } } },

  barauna: { nome: 'PIPOCA', bate: [22, 72], som: (t, w) => { if (t === 4) toca('magia', w); if (t > 72 && t < 130 && t % 8 === 0) toca('magiaAcerta', w); },
    alvo: t => t < 22 ? {} : t < 72 ? { dx: (t % 4 < 2 ? -1 : 1) * (1 + (t - 22) * .05), esc: 1 + (t - 22) * .007 } : { some: true },
    efeito: (t, X, l, W) => { if (t < 22) grande('barauna', 2, W + (X - W) * t / 22, CHAO - 44, 1.5, l);
      if (t >= 72) { const u = t - 72; for (let k = 0; k < 52; k++) { const vx = (acaso(k) - .5) * 6.4, vy = 2 + acaso(k + 50) * 5.5, y = Math.max(3 + acaso(k + 80) * 5, 40 + vy * u - .11 * u * u), q = y < 9 ? Math.min(u, (vy + Math.sqrt(vy * vy + 17)) / .22) : u, x = X + vx * q * .6, py = CHAO - y;
        pinta(x, py, 4, '#a8703a'); pinta(x - 1, py - 1, 3, '#fff6d8'); pinta(x + 2, py, 2, '#ffe9a8'); pinta(x - 1, py - 2, 1, '#ffffff'); } } } },

  bandoleiro: { nome: 'VÍDEO EXCLUÍDO', bate: [28, 134], pose: t => t < 28 ? Q.magia : t < 60 ? Q.parado : Q.vence,
    som: (t, w) => { if (vezes(t, 4, 60)) toca('magia', w); if (t === 27) toca('magiaAcerta', w); if (t === 92) toca('ok'); if (t === 106) toca('ventoForte', w); if (t === 134) toca('erro'); },
    alvo: (t, X, l) => { if (t < 28) return {}; if (t >= 134) return { some: true }; const p = celular(t, X, l); return { dx: p.x - X, dy: CHAO + 1 - p.y - 46 * p.s, esc: p.s * .94, rot: p.rot }; },
    atras: (t, X, l) => { if (t >= 28 && t < 134) noCelular(celular(t, X, l), () => { c.fillStyle = '#1f9a4a'; c.fillRect(-29, -52, 58, 104); c.fillStyle = '#d8ffe4'; for (let k = 0; k < 6; k++) { c.fillRect(-20 + k % 3 * 19, -34 + (k / 3 | 0) * 50, 5, 1); c.fillRect(-18 + k % 3 * 19, -36 + (k / 3 | 0) * 50, 1, 5); } }); },
    efeito: (t, X, l) => {
      if (t < 134) noCelular(celular(Math.max(0, t), X, l), () => { c.fillStyle = '#14121a'; c.fillRect(-33, -59, 66, 7); c.fillRect(-33, 52, 66, 8); c.fillRect(-33, -59, 4, 119); c.fillRect(29, -59, 4, 119); c.fillStyle = '#4a4658'; c.fillRect(-33, -59, 66, 1); c.fillRect(-33, -59, 1, 119); c.fillStyle = '#8a86a0'; c.fillRect(-7, -56, 14, 2);
        if (t < 28) { c.fillStyle = '#ffffff'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.fillRect(a * 24 - (a > 0 ? 8 : 0), b * 46, 8, 1); c.fillRect(a * 24, b * 46 - (b > 0 ? 8 : 0), 1, 8); } if (t % 14 < 9) pinta0(-20, -40, 2.5, '#ff2a3a'); texto('REC', -15, -43, '#ffffff', 'left', 5); }
        pinta0(0, 56, 2.5, t < 28 ? '#ff2a3a' : '#e8e4f0'); });
      if (t > 62 && t < 106) { janela(X, CHAO - 64, 98, 36, 'EXCLUIR VÍDEO?', []); for (const [x, s, on] of [[-24, 'NÃO', false], [24, 'SIM', t > 84]]) { c.fillStyle = '#14090c'; c.fillRect(X + x - 18, CHAO - 49, 36, 14); c.fillStyle = on ? '#d62f3a' : '#a8b4c4'; c.fillRect(X + x - 17, CHAO - 48, 34, 12); texto(s, X + x, CHAO - 45, '#ffffff', 'center', 6); } }
      if (t > 74) { const bx = lixeira(X, l), u = limita((t - 74) / 10, 0, 1), y = CHAO + 2 + (1 - u) * 50, p = t >= 134 && t < 146 ? Math.sin((t - 134) / 12 * Math.PI) * 4 : 0; if (y < CHAO + 40) { c.fillStyle = '#1a1e28'; c.fillRect(bx - 14, y - 32 - p, 28, 32 + p); c.fillStyle = '#5a6a80'; c.fillRect(bx - 12, y - 30 - p, 24, 29 + p); c.fillStyle = '#8a9ab0'; for (let k = 0; k < 3; k++) c.fillRect(bx - 8 + k * 7, y - 26 - p, 2, 22); const abre = t > 98 && t < 134; c.save(); c.translate(bx - 14 * -l, y - 33 - p); c.rotate(abre ? l * 1.2 : 0); c.fillStyle = '#1a1e28'; c.fillRect(l > 0 ? -31 : 0, -5, 31, 6); c.fillStyle = '#a8b8cc'; c.fillRect(l > 0 ? -30 : 1, -4, 29, 4); c.restore(); } }
      if (t > 146) texto('0 VISUALIZAÇÕES', limita(lixeira(X, l), 52, L - 52), CHAO - 58 - Math.min(10, (t - 146) * .5), '#ffffff', 'center', 6); } },

  abneias: { nome: 'SABOR DERROTA', bate: [22, 66], pose: t => t < 26 ? Q.magia : t < 70 ? Q.parado : Q.vence,
    som: (t, w) => { if (vezes(t, 2, 40)) toca('magia', w); if (vezes(t, 23, 50)) toca('magiaAcerta', w); if (t === 90) toca('ok'); },
    alvo: t => t < 22 ? {} : { gelo: true, esc: .92, dx: t < 62 ? (t % 4 < 2 ? -1 : 1) : 0, dy: 5 },
    atras: (t, X) => { if (t > 24) saquinho(t, X, false); },
    efeito: (t, X, l, W) => { if (t < 22) grande('abneias', (t / 4 | 0) % 4, W + l * 24 + (X - W - l * 24) * t / 22, CHAO - 46, 2.6, l); else saquinho(t, X, true); } },

  bumbum: { nome: 'SENTA AÍ', frente: true, bate: [52, 76, 96], som: (t, w) => { if (t === 14) toca('pulo', w); if (t === 36) toca('ventoForte', w); if (vezes(t, 53, 77, 97)) toca('queda', w); if (t === 122) toca('magiaAcerta', w); },
    alvo: t => t < 52 ? { dx: t > 26 ? (t % 4 < 2 ? -1 : 1) : 0 } : { sy: vezes(t, 52, 53, 76, 77, 96, 97) ? .1 : .17 },
    // pula para fora da tela, cai sentado em cima do rival e quica
    vencedor: (t, X, l, W) => {
      const quica = t < 76 ? Math.sin((t - 52) / 24 * Math.PI) * 30 : t < 96 ? Math.sin((t - 76) / 20 * Math.PI) * 17 : 0;
      if (t < 14) return { q: Q.agacha }; if (t < 28) return { q: Q.pula, dy: (t - 13) ** 2 * 1.4 }; if (t < 38) return { some: true };
      if (t < 52) return { q: Q.rasteira, x: X + l * 8, dy: (1 - ((t - 38) / 14) ** 2) * 240 + 9, esc: 1.7 };
      if (t < 116) return { q: Q.rasteira, x: X + l * 8, dy: quica + 9, esc: 1.7 };
      if (t < 154) return { q: Q.vence, x: X, dy: 13 };
      if (t < 178) { const u = (t - 154) / 24; return { q: Q.pula, x: X + (W - X) * u, dy: 13 * (1 - u) + Math.sin(u * Math.PI) * 42 }; }
      return { q: Q.vence }; },
    efeito: (t, X) => { if (t > 26 && t < 52) { const u = (t - 26) / 26; c.fillStyle = '#00000066'; for (let y = -4; y <= 4; y++) { const w = Math.sqrt(1 - (y / 4.5) ** 2) * 40 * u; c.fillRect(X - w | 0, CHAO + y | 0, w * 2, 1); } }
      for (const b of [52, 76, 96]) { const u = t - b; if (u > 0 && u < 22) for (let k = 0; k < 12; k++) { const d = k % 2 ? 1 : -1; c.globalAlpha = 1 - u / 22; pinta(X + d * (18 + u * (1 + acaso(k) * 2.2)), CHAO - 2 - acaso(k + 7) * u * .7, 5 - u * .15, '#e8dcc8'); c.globalAlpha = 1; } } } },

  // o rival vira desenho a lápis e é apagado. No lugar fica um boneco palito
  tundis: { nome: 'BORRACHA', bate: [34, 128], pose: t => t < 34 ? Q.magia : t < 132 ? Q.parado : Q.vence,
    som: (t, w) => { if (vezes(t, 4, 14, 24)) toca('magia', w); if (t === 34) toca('magiaAcerta', w); if (t > 62 && t < 126 && t % 8 === 0) toca('borracha', w); if (t > 138 && t < 166 && t % 6 === 0) toca('digita', w); if (t === 170) toca('ok'); },
    alvo: t => t < 34 ? { dx: t > 8 ? (t % 4 < 2 ? -1 : 1) : 0 } : t < 62 ? { esboco: true, dx: (t / 5 | 0) % 2 ? .5 : -.5 } : t < 128 ? { esboco: true, apaga: (t - 62) / 66 } : { some: true },
    atras: (t, X) => { if (t < 30) return; const e = Math.min(1, (t - 30) / 6), w = 46 * e, h = 122 * e; c.fillStyle = '#14090c'; c.fillRect(X - w - 1, CHAO + 5 - h, w * 2 + 2, h + 1); c.fillStyle = '#fffdf4'; c.fillRect(X - w, CHAO + 6 - h, w * 2, h - 1); c.fillStyle = '#b4cce8'; for (let y = 12; y < h - 4; y += 9) c.fillRect(X - w, CHAO + 6 - h + y, w * 2, 1); c.fillStyle = '#e88a8a'; c.fillRect(X - w + 9, CHAO + 6 - h, 1, h - 1); c.fillStyle = '#c8bca4'; for (let y = 8; y < h - 4; y += 12) pinta(X - w + 4, CHAO + 6 - h + y, 1.5, '#4a4250'); },
    efeito: (t, X, l) => { const A2 = '#2c2c3a';
      if (t > 4 && t < 40) { c.strokeStyle = A2; c.lineWidth = 1.4; for (let k = 0; k < Math.min(26, t * .9); k++) { const x = X - 26 + acaso(k) * 40, y = CHAO - 92 + acaso(k + 40) * 84; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14 + acaso(k + 9) * 12, y - 10 - acaso(k + 5) * 10); c.stroke(); } }
      if (t < 36) lapisao(X - 26 + (t * 3.4 % 52), CHAO - 88 + t * 2.1, .9);
      if (t >= 58 && t < 134) { const u = limita((t - 62) / 66, 0, 1), x = X + Math.sin(t * .5) * 26, y = CHAO - 104 + u * 96 - (t < 62 ? (62 - t) * 16 : 0); c.save(); c.translate(x, y); c.rotate(-.2 + Math.sin(t * .5) * .1); c.fillStyle = '#14090c'; c.fillRect(-25, -13, 50, 25); c.fillStyle = '#ff8fb0'; c.fillRect(-24, -12, 48, 23); c.fillStyle = '#ffc0d0'; c.fillRect(-24, -12, 48, 4); c.fillStyle = '#3a6ac8'; c.fillRect(-8, -12, 32, 23); c.fillStyle = '#6a9af0'; c.fillRect(-8, -12, 32, 4); c.fillStyle = '#ffffff'; c.fillRect(-8, -3, 32, 5); c.fillStyle = '#d86a8c'; c.fillRect(-24, 7, 16, 4); c.restore(); }
      if (t > 62) for (let k = 0; k < 26; k++) { const n = 62 + k * 2.6, q = t - n; if (q < 0) continue; const y = Math.min(CHAO + 1, CHAO - 100 + (n - 62) * 1.45 + q * q * .09); c.fillStyle = k % 3 ? '#e87a9c' : '#8a8a98'; c.fillRect(X - 30 + acaso(k) * 60 + (acaso(k + 7) - .5) * Math.min(q, 30) | 0, y | 0, 3, 2); }      // farelo de borracha
      if (t > 136) { const u = Math.min(1, (t - 136) / 30), y = CHAO - 26, R = (a, b, x0, y0, x1, y1) => { const v = limita((u - a) / (b - a), 0, 1); if (v) { c.beginPath(); c.moveTo(X + x0, y + y0); c.lineTo(X + x0 + (x1 - x0) * v, y + y0 + (y1 - y0) * v); c.stroke(); } }; c.strokeStyle = A2; c.lineWidth = 2; c.beginPath(); c.arc(X, y - 34, 10, 0, 6.29 * Math.min(1, u * 4)); c.stroke();
        R(.25, .45, 0, -24, 0, 2); R(.45, .55, 0, -16, -13, -6); R(.55, .65, 0, -16, 13, -6); R(.65, .8, 0, 2, -9, 22); R(.8, .95, 0, 2, 9, 22); if (u > .95) { for (const q of [-4, 4]) { R(0, .1, q - 2, -38, q + 2, -34); R(0, .1, q + 2, -38, q - 2, -34); } } if (t > 170) texto('FICOU MELHOR', X, CHAO - 88, A2, 'center', 5, '#fffdf4'); } } },

  // os elásticos dão a volta no rival, fecham num laço e ele sai rodando feito pião
  vitinho: { nome: 'LAÇO DE PRESENTE', bate: [58, 104, 156], pose: t => t < 100 ? Q.magia : t < 122 ? Q.apanha : Q.vence,
    som: (t, w) => { if (t === 3) toca('magia', w); if (t > 18 && t < 58 && t % 9 === 0) toca('ventoForte', w); if (t === 58) toca('magiaAcerta', w); if (t === 70) toca('ok'); if (t === 100) toca('magia', w); if (t > 104 && t < 150 && t % 10 === 0) toca('vento', w); if (t === 156) toca('queda', w); },
    alvo: (t, X, l) => t < 18 ? {} : t < 58 ? { dx: t % 4 < 2 ? -1 : 1, sx: 1 - (t - 18) * .005 } : t < 100 ? { sx: .78, dx: t < 66 ? (t % 4 < 2 ? -2 : 2) : 0 } : t < 156 ? { sx: Math.cos((t - 100) * .55 * Math.max(.35, 1 - (t - 100) / 90)), dx: l * (t - 100) * .7, dy: Math.abs(Math.sin((t - 100) * .12)) * 5 } : { q: Q.caido, dx: l * 39 },
    atras: (t, X, l) => { if (t > 18 && t < 116) voltas(t, X, false); },
    efeito: (t, X, l, W) => {
      const mao = W + l * 25, alvo = X - l * 16; if (t > 2 && t < 104) { const u = Math.min(1, t / 18); for (const dy of [-6, 6]) elastico(mao, CHAO - 38 + dy * .3, mao + (alvo - mao) * u, CHAO - 44 + dy, 3.5, 3.5); } else if (t >= 104 && t < 116) { const u = 1 - (t - 104) / 12; for (const dy of [-6, 6]) elastico(mao, CHAO - 38, mao + (alvo - mao) * u, CHAO - 44 + dy, 3.5, 3.5); }
      if (t > 18 && t < 116) voltas(t, X, true);
      if (t > 66) { const cai = t >= 156, x = X + (cai ? l * 39 : t > 100 ? l * (t - 100) * .7 : 0), y = CHAO - (cai ? 24 : luta.final.o.F.alt + 3), e = Math.min(1, (t - 66) / 6) * (t < 78 ? 1 + Math.sin((t - 66) / 12 * Math.PI) * .35 : 1); lacoPresente(x, y, e, t > 100 && !cai ? Math.cos((t - 100) * .5) : 1); }
      if (t > 160) for (let k = 0; k < 4; k++) { const a = t * .12 + k * 1.57; c.fillStyle = k % 2 ? '#ffffff' : '#ffd24a'; const x = X + l * 39 - l * 26 + Math.cos(a) * 13 | 0, y = CHAO - 26 + Math.sin(a) * 4 | 0; c.fillRect(x - 2, y, 5, 1); c.fillRect(x, y - 2, 1, 5); } } },

  // manchete, levantamento e cortada: o rival é a bola
  nadia: { nome: 'MATCH POINT', bate: [16, 50, 88, 96],
    som: (t, w) => { if (vezes(t, 15, 49, 70)) toca('pulo', w); if (t === 86) toca('ventoForte', w); if (t === 88) toca('magiaAcerta', w); if (t === 97) toca('queda', w); if (t === 122) toca('apito'); if (t === 142) toca('ok'); if (t === 146) toca('aplauso'); },
    alvo: (t, X, l) => {
      if (t < 16) return { dx: t > 6 ? (t % 4 < 2 ? -1 : 1) : 0 };
      if (t < 50) { const u = (t - 16) / 34; return { dx: l * u * 6, dy: Math.sin(u * Math.PI) * 54, rot: l * u * 6.28 }; }
      if (t < 88) { const u = (t - 50) / 38; return { dx: l * (6 + u * 12), dy: Math.sin(Math.min(1, u * 1.1) * Math.PI / 2) * 62, rot: -l * u * 9.42 }; }
      if (t < 96) { const u = (t - 88) / 8; return { dx: l * (18 + u * 44), dy: 62 * (1 - u * u), rot: l * (1 + u * 4) }; }
      return { q: Q.caido, dx: l * 62 + (t < 106 ? (t % 4 < 2 ? -2 : 2) : 0) }; },
    vencedor: (t, X, l, W) => { const S = X - l * 14;
      if (t < 10) return { q: Q.agacha }; if (t < 26) return { q: Q.gancho, dy: Math.sin((t - 10) / 16 * Math.PI) * 7 }; if (t < 43) return { q: Q.parado }; if (t < 60) return { q: Q.gancho, dy: Math.sin((t - 43) / 17 * Math.PI) * 7 };
      if (t < 70) return { q: t % 6 < 3 ? Q.andaA : Q.andaB, x: W + (S - l * 16 - W) * (t - 60) / 10 }; if (t < 87) { const u = (t - 70) / 17; return { q: Q.pula, x: S - l * 16 * (1 - u), dy: Math.sin(u * Math.PI / 2) * 42 }; }
      if (t < 98) return { q: Q.soco, x: S, dy: 42 - (t - 87) }; if (t < 110) return { q: Q.pula, x: S, dy: 31 * (1 - ((t - 98) / 12) ** 2) }; if (t < 130) return { q: t % 8 < 4 ? Q.andaA : Q.andaB, x: S + (W - S) * (t - 110) / 20 };
      return { q: Q.vence }; },
    efeito: (t, X, l) => {
      if (t >= 86 && t < 100) { const u = limita((t - 88) / 8, 0, 1), x = X + l * (18 + u * 44), y = CHAO - 78 * (1 - u * u) - 34; c.save(); c.globalAlpha = Math.min(1, (100 - t) / 5); luz(x, y, 90, '#ffb42a88'); grande('nadia', 3, x - l * 10, y, 2.1, l, l * .8); c.restore(); }
      if (t > 95) { const x = X + l * 62, u = Math.min(1, (t - 95) / 5); c.strokeStyle = '#1a0c10'; c.lineWidth = 1.5; for (let k = 0; k < 9; k++) { const a = Math.PI + .1 + k * .37, r = (22 + acaso(k) * 20) * u; c.beginPath(); c.moveTo(x + Math.cos(a) * 9, CHAO + 4 - Math.sin(a) * 2); c.lineTo(x + Math.cos(a) * r * .6, CHAO + 4 - Math.sin(a) * r * .16 + acaso(k + 5) * 3); c.lineTo(x + Math.cos(a) * r, CHAO + 5 - Math.sin(a) * r * .22); c.stroke(); } if (t < 118) for (let k = 0; k < 12; k++) { const q = t - 96; c.globalAlpha = Math.max(0, 1 - q / 22); pinta(x + (k % 2 ? 1 : -1) * (12 + q * (.8 + acaso(k) * 1.8)), CHAO - acaso(k + 7) * q, 5 - q * .16, '#e8dcc8'); } c.globalAlpha = 1; }
      if (t > 106) { const u = limita((t - 106) / 12, 0, 1), y = -46 + 119 * u, C = limita(X + l * 62, 90, L - 90), { w, o } = luta.final, ponto = t >= 142; c.fillStyle = '#14090c'; c.fillRect(C - 86, y, 172, 42); c.fillStyle = '#6a4a2c'; c.fillRect(C - 84, y + 2, 168, 38); c.fillStyle = '#20242e'; c.fillRect(C - 81, y + 5, 162, 32); c.fillStyle = '#6a4a2c'; c.fillRect(C - 1, y + 5, 2, 32); c.fillRect(C - 60, y - 8, 2, 8); c.fillRect(C + 58, y - 8, 2, 8);
        for (const [f, x, n] of [[w, C - 41, ponto ? '25' : '24'], [o, C + 41, '24']]) { const nome = f.F.nome; texto(nome, x, y + 8, '#cfd6e4', 'center', nome.length > 8 ? 5 : 6, null); const vira = f === w && t > 134 && t < 142; if (!vira || t % 4 < 2) texto(n, x, y + 18, f === w && ponto ? '#ffd24a' : '#ff5a3a', 'center', 15, null); } if (ponto && t % 20 < 13) texto('PONTO, SET E JOGO!', C, y + 46, '#ffd24a', 'center', 7); } } },

  // a nota sobe, sobe, e o rival racha como uma taça
  marcos: { nome: 'NOTA AGUDA', bate: [112], pose: t => t < 12 ? Q.magia : t < 112 ? Q.vence : t < 134 ? Q.gancho : Q.vence,
    som: (t, w) => { if (t >= 20 && t < 108 && (t - 20) % 11 === 0) toca('canto', w); if (t === 112) toca('estilhaco'); if (t === 130) toca('aplauso'); },
    alvo: t => t < 28 ? {} : t < 112 ? { dx: tremeNota(t) } : { some: true },
    atras: (t, X, l, W) => { const e = Math.min(1, t / 14); c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, cor] of [[W, '#ff4aa8'], [X, '#4adcff']]) { if (x === X && t > 122) continue; c.globalAlpha = .3 * e; c.fillStyle = cor; c.beginPath(); c.moveTo(x - 5, -5); c.lineTo(x + 5, -5); c.lineTo(x + 34, CHAO + 5); c.lineTo(x - 34, CHAO + 5); c.fill(); c.globalAlpha = .35 * e; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, CHAO + 4, 35, 7, 0, 0, 7); c.fill(); } c.restore(); },
    efeito: (t, X, l, W) => { const { o } = luta.final, s = o.skin, mx = W + l * 24, boca = CHAO - 70;
      c.fillStyle = '#14090c'; c.fillRect(mx - 1, CHAO - 64, 3, 65); c.fillRect(mx - 7, CHAO + 1, 15, 2); c.fillStyle = '#8a94a8'; c.fillRect(mx, CHAO - 64, 1, 65); pinta(mx, CHAO - 68, 4, '#14090c'); pinta(mx, CHAO - 68, 3, '#c8d0e0'); pinta(mx - 1, CHAO - 69, 1, '#ffffff');      // microfone
      if (t > 18 && t < 112) { const forca = (t - 18) / 94; for (let k = 0; k < 8; k++) { const q = ((t - 18) * (2.2 + forca * 2.4) + k * 24) % 190, x = mx + l * (6 + q); if (Math.abs(x - mx) > Math.abs(X - mx) + 26 || q > (t - 18) * 4) continue; c.globalAlpha = .8 * (1 - q / 200); c.strokeStyle = k % 2 ? '#ff9ad0' : '#7ae8ff'; c.lineWidth = 1.5; c.beginPath(); c.arc(mx, boca, 6 + q, l > 0 ? -.4 : Math.PI - .4, l > 0 ? .4 : Math.PI + .4); c.stroke(); } c.globalAlpha = 1; for (let k = 0; k < 5; k++) { const q = ((t - 18) * 1.5 + k * 24) % 120, y = boca - 14 - Math.sin(q * .09 + k) * 13 - q * .15; if (q < (t - 18) * 1.5) notaMusical(mx + l * q * .9, y, ['#ffe27a', '#ff7ac0', '#7ae8ff'][k % 3], k % 2); } }
      if (t >= 40 && t < 112) { const u = (t - 40) / 72; c.save(); c.globalAlpha = u * .6; sprite(o.corpo, s, Q.apanha, X + tremeNota(t), CHAO + 1, o.lado, { cor: '#c8f4ff' }); c.restore(); racha(X + tremeNota(t), o.F.alt, limita((t - 62) / 48, 0, 1)); }
      if (t >= 112) cacos(t - 112, X, l, o, s);
      if (t > 122) for (let k = 0; k < 34; k++) { const y = ((acaso(k) * 220 + (t - 122) * (1.2 + acaso(k + 7))) % 236) - 14; c.fillStyle = ['#ffd24a', '#ff7ac0', '#7ae8ff', '#ffffff'][k % 4]; c.fillRect(acaso(k + 30) * L + Math.sin(t * .08 + k) * 6 | 0, y | 0, 2 + k % 2, 2); }
      if (t > 140 && t % 24 < 16) texto('BIS! BIS! BIS!', W, CHAO - 116, '#ff9ad0', 'center', 7); } },

  // o rival é sugado pelo mangá e vira uma página em preto e branco
  ricky: { nome: 'VIROU MANGÁ', bate: [24, 94, 166], pose: t => t < 28 ? Q.magia : t < 150 ? Q.parado : Q.vence,
    som: (t, w) => { if (t === 3) toca('magia', w); if (t === 25) toca('magiaAcerta', w); if (t === 40) toca('ventoForte', w); if (vezes(t, 66, 120)) toca('corte'); if (t === 94) toca('forte'); if (t === 150) toca('vento'); if (t === 166) toca('queda', w); if (t === 176) toca('ok'); },
    alvo: (t, X, l) => t < 24 ? {} : t < 46 ? { esboco: true, dx: t < 32 ? (t % 4 < 2 ? -1 : 1) : 0, esc: t < 32 ? 1 : 1 - (t - 32) / 14 * .92, rot: t < 32 ? 0 : l * (t - 32) * .3, dy: t < 32 ? 0 : 6 } : { some: true },
    efeito: (t, X, l, W) => { const { o, w } = luta.final, s = o.skin, sw = w.skin;
      if (t < 24) grande('ricky', (t / 4 | 0) % 4, W + l * 24 + (X - W - l * 24) * t / 24, CHAO - 46, 1.8, l); else if (t < 58) grande('ricky', 0, X, CHAO - 10, 1.5 * Math.min(1, (58 - t) / 6), l);
      if (t >= 44 && t < 166) { const e = t < 58 ? (t - 44) / 14 : t > 150 ? Math.max(.24, 1 - (t - 150) / 16 * .76) : 1, u = t < 58 ? e : t > 150 ? 1 - (t - 150) / 16 : 1, u2 = u * u * (3 - 2 * u); paginaManga(X + (L / 2 - X) * u2, CHAO - 26 + (142 - CHAO + 26) * u2, e, t, o, s, w, sw); }
      if (t >= 166) { const q = t - 166, y = CHAO + 1 - Math.abs(Math.sin(Math.min(1, q / 14) * Math.PI)) * 7 * (1 - Math.min(1, q / 14)); c.save(); c.translate(X, y); c.rotate(l * .06); c.fillStyle = '#14090c'; c.fillRect(-18, -50, 37, 50); c.fillStyle = '#f4f0e4'; c.fillRect(-14, -48, 32, 47); c.fillStyle = '#d8303f'; c.fillRect(-17, -49, 32, 48); c.fillStyle = '#ffffff'; c.fillRect(-14, -38, 26, 24); c.save(); c.beginPath(); c.rect(-14, -38, 26, 24); c.clip(); faceEsboco(o.corpo, s, -14, -38, 26, 1); c.restore(); texto('VOL. 1', -1, -47, '#ffe27a', 'center', 5, null); const nome = o.F.nome; texto(nome, -1, -11, '#ffffff', 'center', Math.min(5, 26 / nome.length * 1.12), null); c.restore(); if (t > 176) texto('JÁ NAS BANCAS', X, CHAO - 64, '#ffe27a', 'center', 6); } } },

  rangel: { nome: 'CHURRASCO', bate: [24, 48, 72], som: (t, w) => { if (vezes(t, 2, 20, 44, 68)) toca('magia', w); if (t < 100 && t % 14 === 0) toca('fogo', w); },
    alvo: t => t < 24 ? {} : t < 96 ? { dx: t % 4 < 2 ? -1 : 1, preto: t > 60 } : t < 150 ? { q: Q.parado, preto: true } : { some: true },
    efeito: (t, X, l) => { if (t < 100) for (let k = 0; k < 3; k++) { const e = limita((t - k * 8) / 24, 0, 1) * limita((100 - t) / 14, 0, 1); if (e) { luz(X, CHAO - 40, 90 * e, '#ff7a2a44'); grande('rangel', 2 + ((t / 6 | 0) + k) % 2, X - l * [0, 16, -14][k], CHAO - 34 * e * [1.5, 1.1, 1.1][k] + 4, e * [1.5, 1.1, 1.1][k], k === 2 ? -l : l); } }
      const o = luta.final.o; if (t > 104 && t < 150 && !(t > 124 && t < 130)) { const y = CHAO - o.F.alt * .86 | 0; c.fillStyle = '#ffffff'; c.fillRect(X + o.lado * 6 - 3 | 0, y, 4, 4); c.fillRect(X + o.lado * 6 + 4 | 0, y, 4, 4); c.fillStyle = '#000'; c.fillRect(X + o.lado * 6 - 1 | 0, y + 1, 2, 2); c.fillRect(X + o.lado * 6 + 6 | 0, y + 1, 2, 2); }
      if (t >= 150) { const u = Math.min(1, (t - 150) / 10); for (let k = 0; k < 16; k++) { const a = (k / 15 - .5) * 2; pinta(X + a * 24, CHAO - 2 - (1 - a * a) * 11 * acaso(k + 3), 4 * u + .5, k % 3 ? '#2a2422' : '#4a4038'); } }
      if (t > 96) for (let k = 0; k < 5; k++) { const q = (t * .7 + k * 17) % 60; pinta(X + Math.sin(q * .15 + k) * 6, CHAO - (t < 150 ? o.F.alt : 10) - q, limita(5 - q * .07, 1, 5), '#6a6460'); } } },

  gregolino: { nome: 'EXTINÇÃO', frente: true, bate: [58], som: (t, w) => { if (vezes(t, 2, 36, 59, 88)) toca('magia', w); if (t < 58 && t % 14 === 0) toca('queda', w); },
    alvo: t => ({ dx: t > 20 ? (t % 4 < 2 ? -1 : 1) : 0, some: t >= 58 }),
    efeito: (t, X, l) => { const x = t < 58 ? X - l * (330 - t * 330 / 58) - l * 18 : t < 84 ? X - l * 18 + (t % 4 < 2 ? 2 : -2) : X - l * 18 + l * (t - 84) ** 1.7; if (t < 180) grande('gregolino', t < 58 ? 1 + (t / 9 | 0) % 2 : 3, x, CHAO - 58 + (t < 58 ? 0 : 4), 2.9, l); } },

  // tinta cobre o rival, que vira um quadro com chifre e bigodinho pintados na hora
  tyler: { nome: 'RETRATO GÓTICO', bate: [30, 62], pose: t => t < 34 ? Q.magia : t < 72 ? Q.parado : t < 138 ? Q.magia : Q.vence,
    som: (t, w) => { if (vezes(t, 2, 14)) toca('magia', w); if (t === 30) toca('magiaAcerta', w); if (t === 48) toca('ventoForte', w); if (t === 62) toca('queda', w); if (t > 78 && t < 132 && t % 8 === 0) toca('risca', w); if (vezes(t, 140, 146)) toca('fogo', w); if (t === 164) toca('carimbo', w); },
    alvo: t => t < 30 ? { dx: t > 8 ? (t % 4 < 2 ? -1 : 1) : 0 } : t < 62 ? { preto: true, sy: 1 - (t - 30) * .008, dx: t < 40 ? (t % 4 < 2 ? -1 : 1) : 0 } : { some: true },
    atras: (t, X) => { if (t > 12 && t < 62) { const u = Math.min(1, (t - 12) / 30); c.fillStyle = '#0a0612'; c.beginPath(); c.ellipse(X, CHAO + 3, 40 * u, 7 * u, 0, 0, 7); c.fill(); c.fillStyle = '#8a6aff66'; c.beginPath(); c.ellipse(X - 10 * u, CHAO + 1, 14 * u, 1.6 * u, 0, 0, 7); c.fill(); } },
    efeito: (t, X) => { if (t > 2 && t < 46) for (let k = 0; k < 30; k++) { const q = t - 2 - acaso(k) * 26, y = 72 + q * q * .32; if (q < 0 || y > CHAO + 2) continue; const x = X + (acaso(k + 40) - .5) * 34, r = 2 + acaso(k + 9) * 3.5; pinta(x, y, r + 1, '#0a0612'); pinta(x, y - r, r * .6, '#0a0612'); pinta(x - 1, y - 1, r * .4, '#7a5ae0'); }
      if (t >= 48) quadroGotico(limita(X, 62, L - 62), t < 62 ? CHAO - 2 - (1 - ((t - 48) / 14) ** 2) * 230 : CHAO - 2 - Math.abs(Math.sin(Math.min(1, (t - 62) / 12) * Math.PI)) * 5, t); } },

  // o frasco quebra, a fumaça sobe e o rival vira um sapo com coroa
  isa: { nome: 'VIROU SAPO', bate: [24, 72], pose: t => t < 27 ? Q.magia : Q.vence,
    som: (t, w) => { if (t === 2) toca('magia', w); if (t === 24) toca('estilhaco'); if (t > 28 && t < 68 && t % 13 === 0) toca('brilho', w); if (t === 72) toca('estouro', w); if (vezes(t, 98, 128, 158)) toca('sapo', w); if (t === 116) toca('ok'); },
    alvo: t => { if (t < 24) return {}; const u = (t - 24) / 48; return t < 72 ? { dx: t % 4 < 2 ? -1 : 1, sx: 1 + Math.sin(t * .5) * .16 * u, sy: 1 - Math.sin(t * .5) * .16 * u, esc: 1 - u * u * .5 } : { some: true }; },
    efeito: (t, X, l, W) => { const cor = luta.final.o.F.cor;
      if (t < 24) { const u = t / 24, x0 = W + l * 26; frasco(x0 + (X - x0) * u, CHAO - 50 - Math.sin(u * Math.PI) * 44, t * .4 * l); }
      if (t >= 24 && t < 34) for (let k = 0; k < 12; k++) { const a = k * .52, q = t - 24; c.fillStyle = k % 2 ? '#e8d0ff' : '#b46aff'; c.fillRect(X + Math.cos(a) * q * 4 | 0, CHAO - 50 + Math.sin(a) * q * 3.4 | 0, 3, 3); }
      if (t > 26 && t < 84) { const e = limita((t - 26) / 14, 0, 1) * limita((84 - t) / 12, 0, 1); luz(X, CHAO - 40, 90 * e, '#b46aff55'); for (let k = 0; k < 22; k++) { const q = (t * .9 + k * 5) % 70, a = t * .13 + k * 1.3, r = 26 - q * .2; c.globalAlpha = .75 * e * (1 - q / 74); pinta(X + Math.cos(a) * r, CHAO - q * 1.35 + Math.sin(a) * 4, 7 - q * .05, ['#8a4ad8', '#c88aff', '#6ad87a'][k % 3]); } c.globalAlpha = 1; }
      if (t >= 72 && t < 96) { const q = t - 72; for (let k = 0; k < 16; k++) { const a = k * .393; c.globalAlpha = 1 - q / 24; pinta(X + Math.cos(a) * q * 2.4, CHAO - 26 + Math.sin(a) * q * 1.5, 11 - q * .36, k % 2 ? '#f0e4ff' : '#c8a0ff'); } c.globalAlpha = 1; }
      if (t >= 74) { let x = X, y = 0, voz = 0; for (const [n, i] of [[98, 0], [128, 1], [158, 2]]) { const u = limita((t - n) / 16, 0, 1); x += [l, -l, l][i] * 15 * u; if (u > 0 && u < 1) y = Math.sin(u * Math.PI) * 17; if (t >= n && t < n + 20) voz = n; }
        x = limita(x, 26, L - 26); sapo(x, CHAO + 2 - y, cor, voz ? 1 : 0, y > 0); if (t > 104) { const cai = limita((t - 104) / 12, 0, 1); coroa(x, CHAO - 23 - y - (1 - cai * cai) * 70); }
        if (voz) { const e = Math.min(1, (t - voz) / 4); c.save(); c.translate(limita(x, 40, L - 40), CHAO - 50 - y * .4); c.scale(e, e); c.fillStyle = '#14090c'; c.fillRect(-24, -11, 48, 17); c.fillStyle = '#ffffff'; c.fillRect(-23, -10, 46, 15); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-4, 4); c.lineTo(0, 11); c.lineTo(5, 4); c.fill(); texto('CROAC!', 0, -6, '#2a6a2a', 'center', 6, null); c.restore(); }
        if (t > 140) texto(luta.final.o.F.nome + ', O SAPO', limita(x, 60, L - 60), CHAO - 82, '#e8c8ff', 'center', 7); } } },

  // três cortes, o rival vira pixel, depois moeda, e o relógio de continuar chega a zero
  elenita: { nome: 'FIM DE JOGO', bate: [14, 30, 46, 94], pose: t => t < 14 ? Q.magia : t < 27 ? Q.soco : t < 44 ? Q.chute : t < 56 ? Q.magia : t < 112 ? Q.parado : Q.vence,
    som: (t, w) => { if (vezes(t, 12, 28, 44)) toca('magia', w); if (vezes(t, 15, 31, 47)) toca('corte'); if (t > 54 && t < 92 && t % 9 === 0) toca('digita', w); if (t === 94) toca('estouro', w); if (t > 96 && t < 146 && t % 6 === 0) toca('moeda', w); if (vezes(t, 150, 164, 178)) toca('mexe'); if (t === 192) toca('erro'); },
    alvo: t => t < 14 ? {} : t < 54 ? { dx: t % 4 < 2 ? -1 : 1, branco: [14, 30, 46].some(b => t >= b && t < b + 3) } : { some: true },
    efeito: (t, X, l, W) => { const { o } = luta.final;
      [[14, -.5], [30, .9], [46, 0]].forEach(([b, a]) => { const q = t - b; if (q >= -3 && q < 9) { c.save(); c.globalAlpha = limita((9 - q) / 6, 0, 1); grande('elenita', 3, X + l * q * 3, CHAO - 46, 1.7, l, a * l); c.fillStyle = '#ffffff'; c.translate(X, CHAO - 46); c.rotate(a * l + (b === 46 ? 0 : .8)); c.fillRect(-60, -1, 120, 2); c.restore(); } });
      if (t >= 54 && t < 94) pixelado(o, X + (t % 6 < 3 ? -1 : 1) * (t - 54) * .03, 2 + ((t - 54) / 8 | 0) * 2.5);
      if (t >= 94) for (let k = 0; k < 26; k++) { const q = Math.min(t - 94, 24 + k), vx = (acaso(k) - .5) * 5, vy = 3 + acaso(k + 30) * 3.4, y0 = 14 + acaso(k + 60) * 70; let x = X + vx * q, y = Math.max(4, y0 + vy * q - .16 * q * q); const puxa = limita((t - 118 - k * .9) / 9, 0, 1); if (puxa >= 1) continue; x += (W - x) * puxa * puxa; y += (46 - y) * puxa * puxa; moedaFicha(x, CHAO - y, t * .3 + k); }
      if (t > 140) { const u = limita((t - 140) / 10, 0, 1); c.fillStyle = `rgba(4,6,18,${.66 * u})`; c.fillRect(-10, 77, L + 20, 74); c.save(); c.globalAlpha = u; textao('GAME OVER', L / 2, 85, 24, ['#ffffff', '#c8f4ff', '#4ad8ff', '#1a5ac8']); texto('CONTINUAR?', L / 2 - 14, 121, '#ffffff', 'center', 8); texto(String(Math.max(0, 3 - ((t - 150) / 14 | 0))), L / 2 + 44, 117, t % 14 < 9 ? '#ffd24a' : '#ff6a3a', 'center', 14); if (t > 176) texto('FICHAS: 0', L / 2, 137, '#ff8a7a', 'center', 6); c.restore(); } } },

  // rajada de socos, o rival voa, a imagem congela e sobem os créditos
  karen: { nome: 'FIM DO EPISÓDIO', bate: [8, 16, 24, 32, 54], pose: t => t < 48 ? ((t / 5 | 0) % 2 ? Q.magia : Q.soco) : t < 60 ? Q.gancho : Q.vence,
    som: (t, w) => { if (vezes(t, 2, 44)) toca('magia', w); if (vezes(t, 8, 16, 24, 32)) toca('medio', w); if (t === 54) toca('magiaAcerta', w); if (t === 72) toca('corte'); if (t > 84 && t < 186 && t % 24 === 0) toca('mexe'); },
    alvo: (t, X, l) => { if (t < 54) return { dx: t > 6 ? (t % 4 < 2 ? -2 : 2) : 0 }; const u = Math.min(1, (t - 54) / 18), livre = limita((l > 0 ? L - X : X) - 34, 0, 62); return { dx: l * u * livre, dy: Math.sin(u * 1.9) * 40, rot: l * u * 2.2 }; },
    efeito: (t, X, l, W) => {
      if (t < 48) for (let k = 0; k < 6; k++) { const u = (t * .11 + k / 6) % 1; c.save(); c.globalAlpha = Math.min(1, u * 5) * Math.min(1, (1 - u) * 5) * Math.min(1, t / 6); grande('karen', 2 + k % 2, W + l * 24 + (X - W - l * 20) * u, CHAO - 28 - acaso(k + (t * .11 + k / 6 | 0) * 5) * 52, .9, l); c.restore(); }
      if (t >= 42 && t < 64) { const u = limita((t - 42) / 12, 0, 1); c.save(); c.globalAlpha = limita((64 - t) / 8, 0, 1); luz(X, CHAO - 46, 110 * u, '#ff4a6a55'); grande('karen', 3, W + l * 24 + (X - W - l * 14) * u, CHAO - 48, 1.2 + u * 1.5, l); c.restore(); }
      if (t >= 72) { const u = limita((t - 72) / 14, 0, 1), F = 1 - limita((t - 72) / 6, 0, 1); c.save(); c.globalCompositeOperation = 'color'; c.globalAlpha = .85 * u; c.fillStyle = '#b07a3c'; c.fillRect(-10, -10, L + 20, A + 20); c.restore(); c.fillStyle = '#000000'; c.fillRect(-10, -10, L + 20, 10 + 26 * u); c.fillRect(-10, A - 22 * u, L + 20, 40); if (F && OPC.clarao) { c.fillStyle = `rgba(255,255,255,${F * .7})`; c.fillRect(-10, -10, L + 20, A + 20); }
        const cx = l > 0 ? 96 : L - 96, { w, o } = luta.final, linhas = [['ELENCO', 1], [w.F.nome + ' . . . . VENCEU', 0], [o.F.nome + ' . . . . APANHOU', 0], ['CHÃO . . . . ELE MESMO', 0], ['', 0], ['DUBLÊS', 1], ['NENHUM. DOEU MESMO.', 0], ['', 0], ['NO PRÓXIMO EPISÓDIO', 1], [o.F.nome + ' TENTA', 0], ['SE LEVANTAR', 0]];
        if (t > 82) { c.save(); c.beginPath(); c.rect(-10, 70, L + 20, A - 94); c.clip(); c.fillStyle = `rgba(0,0,0,${.5 * u})`; c.fillRect(cx - 92, 70, 184, 140); linhas.forEach(([s, tit], k) => texto(s, cx, 206 + k * 13 - Math.min(166, (t - 82) * 1.62), tit ? '#ffd24a' : '#ffffff', 'center', tit ? 7 : 6)); c.restore(); } } } },

  // o rival é embalado, assinado e entregue de moto
  gui: { nome: 'ASSINE AQUI', bate: [22, 60, 134],
    som: (t, w) => { if (t === 8) toca('ventoForte', w); if (t === 22) toca('queda', w); if (vezes(t, 40, 60)) toca('medio', w); if (t === 68) toca('fita', w); if (t > 100 && t < 126 && t % 6 === 0) toca('risca', w); if (t === 134) toca('carimbo', w); if (t === 138) toca('buzina', w); if (t === 146) toca('motor', w); if (vezes(t, 172, 176, 180, 184, 188)) toca('mexe'); },
    alvo: (t) => t < 22 ? {} : t < 60 ? { sy: 1 - limita((t - 32) / 26, 0, 1) * .58, dx: t < 32 || t > 36 ? (t % 4 < 2 ? -1 : 1) : 0 } : { some: true },
    vencedor: (t, X, l, W) => t < 26 ? { q: Q.magia } : t < 62 ? { q: Q.parado } : t < 96 ? { q: Q.vence } : t < 140 ? { q: Q.magia } : { q: Q.agacha, x: naMoto(t, l, W) - l * 3, dy: 13 },
    atras: (t, X, l, W) => { if (t >= 8 && t < 60) caixaPapelao(X, caiCaixa(t), t, false); if (t > 128) { const x = t < 140 ? W - l * (140 - t) * 14 : naMoto(t, l, W); moto(x, CHAO + 2, l, t * .6, t > 138); } },
    efeito: (t, X, l, W) => { const m = naMoto(t, l, W), pegou = t > 140 && (m - X) * l > -16; if (t >= 8) caixaPapelao(pegou ? m - l * 26 : X, pegou ? CHAO - 24 : caiCaixa(t), t, true, pegou ? .62 : 1);
      if (t > 92 && t < 146) { const u = limita((t - 92) / 8, 0, 1) * limita((146 - t) / 6, 0, 1), x = limita(X - l * 4, 60, L - 60), y = 81 + (1 - u) * 160; c.fillStyle = '#14090c'; c.fillRect(x - 41, y, 82, 62); c.fillStyle = '#8a5a30'; c.fillRect(x - 40, y + 1, 80, 60); c.fillStyle = '#f8f6ee'; c.fillRect(x - 36, y + 7, 72, 51); c.fillStyle = '#a8b0bc'; c.fillRect(x - 11, y - 3, 22, 9); texto('ASSINE AQUI', x, y + 11, '#14090c', 'center', 6, null); texto('X', x - 30, y + 28, '#d8303f', 'center', 8, null); c.fillStyle = '#5a6070'; c.fillRect(x - 24, y + 36, 54, 1);
        const n = limita((t - 100) / 26, 0, 1); c.strokeStyle = '#1a3ab0'; c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k <= 44 * n; k++) c.lineTo(x - 22 + k * 1.1, y + 30 + Math.sin(k * .95) * (7 - k * .1) + Math.sin(k * .3) * 2); c.stroke(); if (t >= 134) { c.save(); c.translate(x + 4, y + 47); c.rotate(-.12); c.strokeStyle = '#2a9a4a'; c.lineWidth = 1.5; c.strokeRect(-27, -6, 54, 12); texto('ENTREGUE', 0, -3, '#2a9a4a', 'center', 6, null); c.restore(); } }
      if (t > 166) { texto('ENTREGA CONCLUÍDA', L / 2, 96, '#ffffff', 'center', 9); for (let k = 0; k < 5; k++) if (t > 171 + k * 4) { const e = 1 + Math.max(0, 1 - (t - 171 - k * 4) / 6); estrela(L / 2 - 40 + k * 20, 122, 8 * e, '#ffd24a'); } } } },

  // a nota sobe até 5,0 e o carimbo de APROVADO cai em cima do rival
  fernando: { nome: 'ARREDONDEI PRA CIMA', bate: [18, 128], pose: t => t < 24 ? Q.magia : t < 60 ? Q.parado : t < 118 ? Q.magia : Q.vence,
    som: (t, w) => { if (t === 2) toca('magia', w); if (t === 18) toca('magiaAcerta', w); if (t === 34) toca('vento', w); if (vezes(t, 64, 82, 100)) { toca('risca', w); toca('ok'); } if (t === 112) toca('ventoForte', w); if (t === 128) toca('carimbo', w); if (t === 130) toca('estouro', w); if (t === 150) toca('aplauso'); },
    alvo: t => t < 18 ? {} : t < 128 ? { dx: t < 30 || t > 112 ? (t % 4 < 2 ? -1 : 1) : 0 } : { sy: t < 131 ? .08 : .15 },
    atras: (t, X) => { if (t < 32) return; const x = limita(X, 62, L - 62), u = Math.min(1, (t - 32) / 14), y = 80 - (1 - u * (2 - u)) * 200, tr = Math.sin(t * .06) * .03; c.save(); c.translate(x, y); c.rotate(tr); c.fillStyle = '#14090c'; c.fillRect(-47, -1, 94, 122); c.fillStyle = '#fdfaf0'; c.fillRect(-46, 0, 92, 120); c.fillStyle = '#b8cfe8'; for (let k = 0; k < 11; k++) c.fillRect(-40, 34 + k * 8, 80, 1); texto('CÁLCULO 1', -40, 6, '#3a3a4c', 'left', 5, null); texto(luta.final.o.F.nome, -40, 15, '#3a3a4c', 'left', 5, null); c.strokeStyle = '#5a6a9a'; c.lineWidth = 1; for (let k = 0; k < 8; k++) { c.beginPath(); for (let q = 0; q < 9; q++) c.lineTo(-38 + q * (4 + acaso(k) * 4), 40 + k * 8 - acaso(k * 9 + q) * 5); c.stroke(); } c.restore(); },
    efeito: (t, X, l, W) => { const x = limita(X, 62, L - 62);
      if (t < 18) grande('fernando', 2 + (t / 4 | 0) % 2, W + l * 24 + (X - W - l * 24) * t / 18, CHAO - 48, 1.6, l);
      if (t > 50) { const n = t < 64 ? '4,7' : t < 82 ? '4,8' : t < 100 ? '4,9' : '5,0', b = [64, 82, 100].find(q => t >= q && t < q + 8), e = b ? 1 + (1 - (t - b) / 8) * .5 : 1, cor = n === '5,0' ? '#2a9a4a' : '#d8303f'; c.save(); c.translate(x + 25, 95); c.scale(e, e); texto(n, 0, -7, cor, 'center', 13, '#fdfaf0'); c.strokeStyle = cor; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, 21, 12, -.12, 0, 6.6); c.stroke(); c.restore(); if (t < 112) { const d = (t % 18) / 18; c.save(); c.translate(x + 20 + d * 16, 99 + Math.sin(t * .8) * 3); c.rotate(.5); c.fillStyle = '#14090c'; c.fillRect(-3, -25, 6, 26); c.fillStyle = '#d8303f'; c.fillRect(-2, -24, 4, 20); c.fillStyle = '#ffffff'; c.fillRect(-2, -4, 4, 4); c.restore(); } }
      if (t > 106) { const y = t < 128 ? -60 + ((t - 106) / 22) ** 2 * (CHAO - 14 + 60) : CHAO - 14 - Math.max(0, t - 138) ** 1.7 * .8; if (y > -70) { c.fillStyle = '#14090c'; c.fillRect(X - 40, y - 3, 80, 17); c.fillStyle = '#2a7a3c'; c.fillRect(X - 38, y + 9, 76, 4); c.fillStyle = '#8a4a24'; c.fillRect(X - 39, y - 2, 78, 11); c.fillStyle = '#c87a40'; c.fillRect(X - 39, y - 2, 78, 2); c.fillStyle = '#14090c'; c.fillRect(X - 9, y - 40, 18, 38); pinta0(X, y - 46, 15, '#14090c'); c.fillStyle = '#a85c2e'; c.fillRect(X - 7, y - 40, 14, 38); pinta0(X, y - 46, 13, '#b8683a'); pinta0(X - 4, y - 50, 4, '#eca468'); } }
      if (t > 128 && t < 148) for (let k = 0; k < 14; k++) { const q = t - 128; c.globalAlpha = 1 - q / 20; pinta(X + (k % 2 ? 1 : -1) * (26 + q * (1 + acaso(k) * 2.4)), CHAO - acaso(k + 7) * q, 5 - q * .2, '#e8dcc8'); } c.globalAlpha = 1;
      if (t > 144) { const e = 1 + Math.max(0, 1 - (t - 144) / 7) * .8; c.save(); c.translate(X, CHAO - 30); c.rotate(-.1); c.scale(e, e); c.fillStyle = '#fdfaf0e8'; c.fillRect(-42, -11, 84, 22); c.strokeStyle = '#2a9a4a'; c.lineWidth = 2.4; c.strokeRect(-40, -9, 80, 18); texto('APROVADO', 0, -4.5, '#2a9a4a', 'center', 9, null); c.restore(); } } },

  // o dado para no 1 e um baú com dentes resolve o resto
  lucas: { nome: 'FALHA CRÍTICA', bate: [58, 116], pose: t => t < 20 ? Q.magia : t < 62 ? Q.vence : t < 118 ? Q.parado : Q.vence,
    som: (t, w) => { if (t === 4) toca('dado', w); if (t === 34) toca('dado', w); if (t === 60) toca('erro'); if (t === 82) toca('porta', w); if (t === 116) toca('planta', w); if (t > 122 && t < 166 && t % 14 === 0) toca('planta', w); if (t === 176) toca('sapo', w); if (vezes(t, 180, 185, 190)) toca('moeda', w); },
    alvo: (t, X, l) => t < 60 ? {} : t < 78 ? { dx: t % 4 < 2 ? -1 : 1 } : t < 108 ? { dy: Math.sin(Math.min(1, (t - 78) / 10) * Math.PI / 2) * 23 } : t < 116 ? { dy: 23 - (t - 108) * 1.4, sy: 1 - (t - 108) * .06, dx: t % 4 < 2 ? -2 : 2 } : { some: true },
    atras: (t, X) => { if (t > 76) bauMimico(X, t, false); },
    efeito: (t, X, l, W) => { if (t > 76) bauMimico(X, t, true);
      const px = limita(X - l * 58, 40, L - 40); if (t < 112) { const u = Math.min(1, t / 56), pula = Math.abs(Math.cos(u * 11)) * 66 * (1 - u) ** 1.3, x = W + l * 26 + (px - W - l * 26) * (u * (2 - u)), y = CHAO - 27 - pula, some = limita((112 - t) / 10, 0, 1); c.save(); c.globalAlpha = some; if (t > 56) luz(x, y, 70, '#ff3a4a66'); grande('lucas', t < 56 ? (t / 4 | 0) % 3 : 0, x, y, 1.7, l, t < 56 ? t * .34 * (1 - u * .6) : 0); const n = t < 56 ? [20, 14, 7, 18, 3, 11, 2][(t / 5 | 0) % 7] : 1, e = t > 56 && t < 66 ? 1 + (1 - (t - 56) / 10) * .7 : 1; if (t > 30) texto(String(n), x + l * 12, y - 7 * e, '#ffffff', 'center', 13 * e); c.restore(); }
      if (t > 62 && t < 112 && t % 16 < 12) texto('TIROU 1!', limita(X - l * 52, 50, L - 50), 82, '#ff7a5a', 'center', 11);
      if (t > 176) { const u = Math.min(1, (t - 176) / 6); c.save(); c.translate(X + l * 4, CHAO - 62); c.scale(u, u); texto('BURP', 0, -6, '#ffffff', 'center', 8); c.restore(); for (let k = 0; k < 7; k++) { const q = t - 178; if (q > 0) moedaFicha(X + (k - 3) * q * .9, CHAO - 40 - (3 + acaso(k) * 2) * q + q * q * .16, t * .4 + k); } } } },

  // ele puxa assunto. Três horas depois, só ele está acordado
  pedro: { nome: 'RODA DE CONVERSA', bate: [142], pose: t => t < 72 ? ((t / 12 | 0) % 2 ? Q.magia : Q.parado) : t < 150 ? ((t / 10 | 0) % 2 ? Q.magia : Q.parado) : Q.vence,
    som: (t, w) => { if (t < 66 && t % 6 === 0) toca('digita', w); if (t === 70) toca('corte'); if (t === 80) toca('mexe'); if (t === 108) toca('corte'); if (t > 110 && t < 140 && t % 6 === 0) toca('digita', w); if (t === 142) toca('queda', w); if (vezes(t, 156, 176)) toca('vento', w); if (t === 168) toca('ok'); },
    alvo: (t) => t < 108 ? { q: t < 40 ? Q.parado : Q.apanha } : t < 142 ? { q: Q.apanha, rot: Math.sin(t * .13) * .12 + (t > 130 ? (t - 130) * .02 : 0), sy: .98 } : { q: Q.caido },
    atras: (t, X, l, W) => { for (const x of [W - l * 34, (X + W) / 2 - l * 22, (X + W) / 2 + l * 22, X + l * 34]) { const u = Math.min(1, t / 12), y = CHAO - 3 - (1 - u) * 160; if (x < -20 || x > L + 20) continue; c.fillStyle = '#14090c'; c.fillRect(x - 11, y - 34, 22, 20); c.fillRect(x - 12, y - 16, 24, 6); for (const q of [-10, 7]) c.fillRect(x + q, y - 11, 4, 12); c.fillStyle = '#e8b84a'; c.fillRect(x - 10, y - 33, 20, 18); c.fillRect(x - 11, y - 15, 22, 4); c.fillStyle = '#c8922c'; for (let k = 0; k < 3; k++) c.fillRect(x - 8 + k * 6, y - 31, 3, 14); for (const q of [-9, 8]) c.fillRect(x + q, y - 11, 2, 11); } },
    efeito: (t, X, l, W) => { const F = t < 68 ? ['ENTÃO...', 'O CONTEXTO', 'COMO EU DIZIA'] : ['PONTO SETENTA', 'VOLTANDO AO UM', 'RESUMINDO...'];
      if (t > 6 && t < 68 || t > 110 && t < 188) { const k = (t / 22 | 0) % 3, q = t % 22, e = Math.min(1, q / 4), s = t > 146 ? 'E ISSO É SÓ O COMEÇO' : F[k], w = s.length * 5.2 + 12, bx = limita(W + l * 12, w / 2 + 6, L - w / 2 - 6); c.save(); c.translate(bx, 84); c.scale(t > 146 ? 1 : e, t > 146 ? 1 : e); c.fillStyle = '#14090c'; c.fillRect(-w / 2 - 1, -9, w + 2, 19); c.fillStyle = '#ffffff'; c.fillRect(-w / 2, -8, w, 17); c.beginPath(); c.moveTo(-6, 8); c.lineTo(0, 16); c.lineTo(5, 8); c.fill(); texto(s, 0, -2.5, '#2a2430', 'center', 5.2, null); c.restore(); }
      if (t > 108) { for (const [x, q] of [[X, 1], [X + l * 34, -1]]) { const y = t < 142 ? CHAO - 84 : CHAO - 34; c.strokeStyle = '#ffffffb0'; c.lineWidth = 1; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x - 12, y - 6); c.lineTo(x - 12 + 22 * Math.cos(k * .5), y - 6 + 22 * Math.sin(k * .5)); c.stroke(); } for (let k = 1; k < 4; k++) { c.beginPath(); c.arc(x - 12, y - 6, k * 6, 0, 1.6); c.stroke(); } } }
      if (t > 146) for (let k = 0; k < 3; k++) { const o = ((t - 146) * .7 + k * 16) % 48; c.globalAlpha = Math.min(1, (48 - o) / 14) * Math.min(1, (t - 146) / 6); texto('Z', X - l * 24 + Math.sin(o * .14 + k) * 7, CHAO - 26 - o, '#c8dcff', 'center', 6 + o * .14); } c.globalAlpha = 1;
      if (t >= 70 && t < 108) { const a = Math.min(1, (t - 70) / 3) * Math.min(1, (108 - t) / 3); c.fillStyle = `rgba(10,8,18,${a})`; c.fillRect(-10, -10, L + 20, A + 20); if (a > .9) { texto('TRÊS HORAS DEPOIS', L / 2, 96, '#ffe6a0', 'center', 12); const r = 13; c.strokeStyle = '#ffe6a0'; c.lineWidth = 1.5; c.beginPath(); c.arc(L / 2, 134, r, 0, 7); c.stroke(); for (const [g, d] of [[(t - 70) * .5, 11], [(t - 70) * .042, 7]]) { c.beginPath(); c.moveTo(L / 2, 134); c.lineTo(L / 2 + Math.sin(g) * d, 134 - Math.cos(g) * d); c.stroke(); } } } } },

  // escaneado, fatiado e impresso em escala reduzida, com base e plaquinha
  viturino: { nome: 'MINIATURA', bate: [50, 158], pose: t => t < 50 ? Q.magia : t < 156 ? Q.parado : Q.vence,
    som: (t, w) => { if (t > 6 && t < 46 && t % 8 === 0) toca('mexe'); if (t === 50) toca('estouro', w); if (t > 66 && t < 148 && t % 12 === 0) toca('impressora', w); if (t === 158) toca('ok'); if (t === 170) toca('aplauso'); },
    alvo: t => t < 50 ? { dx: t > 8 ? (t % 4 < 2 ? -.5 : .5) : 0 } : { some: true },
    atras: (t, X) => { if (t > 52) impressora3d(limita(X, 56, L - 56), t); },
    efeito: (t, X, l) => { const { o } = luta.final;
      if (t < 50) { const h = o.F.alt + 8, u = (t % 25) / 25, y = CHAO + 2 - h * (t < 25 ? u : 1 - u), feito = Math.min(1, t / 40); c.save(); c.beginPath(); c.rect(X - 60, CHAO + 4 - h * feito, 120, h * feito); c.clip(); c.globalAlpha = .75; sprite(o.corpo, o.skin, Q.apanha, X, CHAO + 1, o.lado, { cor: '#0c3a2c' }); c.globalAlpha = 1; c.strokeStyle = '#5affa0'; c.lineWidth = .6; c.beginPath(); for (let q = 0; q < h; q += 6) { c.moveTo(X - 40, CHAO + 2 - q); c.lineTo(X + 40, CHAO + 2 - q - 3); } for (let q = -36; q <= 36; q += 8) { c.moveTo(X + q, CHAO + 2); c.lineTo(X + q * .8, CHAO + 2 - h); } c.globalAlpha = .35; c.stroke(); c.restore(); luz(X, y, 60, '#ff3a4a77'); c.fillStyle = '#ff5a5a'; c.fillRect(X - 38, y - 1, 76, 2); c.fillStyle = '#ffffff'; c.fillRect(X - 30, y - .5, 60, 1); texto('ESCANEANDO ' + Math.min(100, t * 2) + '%', limita(X, 60, L - 60), 82, '#8affb4', 'center', 6); }
      if (t >= 50 && t < 62) { const q = t - 50; for (let k = 0; k < 26; k++) { const a = k * .2417, r = q * (3 + acaso(k) * 4); c.fillStyle = k % 3 ? '#5affa0' : '#ff9a2a'; c.fillRect(X + Math.cos(a) * r | 0, CHAO - 46 + Math.sin(a) * r | 0, 3, 3); } }
      if (t > 164) { const x = limita(X, 56, L - 56), e = Math.min(1, (t - 164) / 6); texto('IMPRESSO SEM SUPORTE', limita(x, 72, L - 72), 81, '#ffd08a', 'center', 6); for (let k = 0; k < 6; k++) { const a = t * .05 + k * 1.047; c.fillStyle = k % 2 ? '#ffffff' : '#ffd24a'; const px = x + Math.cos(a) * 34 * e | 0, py = CHAO - 40 + Math.sin(a) * 26 * e | 0; c.fillRect(px - 2, py, 5, 1); c.fillRect(px, py - 2, 1, 5); } } } },

  // plantado num vaso e regado com café, o rival floresce
  rainer: { nome: 'VIROU MUDA', bate: [20, 52], pose: t => t < 24 ? Q.magia : t < 56 ? Q.parado : Q.vence,
    som: (t, w) => { if (t === 2) toca('magia', w); if (t === 20) toca('magiaAcerta', w); if (t === 40) toca('ventoForte', w); if (t === 52) toca('queda', w); if (t > 74 && t < 108 && t % 11 === 0) toca('magiaAcerta', w); if (vezes(t, 100, 112, 124)) toca('brilho', w); if (t === 132) toca('planta', w); if (t === 152) toca('ok'); },
    alvo: t => t < 20 ? {} : t < 52 ? { dx: t < 34 ? (t % 4 < 2 ? -1 : 1) : 0 } : t < 72 ? { sy: Math.max(.16, 1 - (t - 52) * .045), sx: .8, dy: 10 } : { some: true },
    atras: (t, X) => { if (t >= 40 && t < 72) vaso(X, t, false); },
    efeito: (t, X, l, W) => { if (t < 20) grande('rainer', 2 + (t / 5 | 0) % 2, W + l * 24 + (X - W - l * 24) * t / 20, CHAO - 46, 1.5, l); else if (t < 40) for (let k = 0; k < 14; k++) { const q = t - 20, a = k * .45; c.globalAlpha = 1 - q / 20; pinta(X + Math.cos(a) * (8 + q * 1.7), CHAO - 46 + Math.sin(a) * (8 + q) + q * q * .09, 4 - q * .12, k % 3 ? '#6a3a18' : '#c07a3a'); } c.globalAlpha = 1;
      if (t >= 40) { vaso(X, t, true); const u = limita((t - 96) / 34, 0, 1), v = u * u * (3 - 2 * u); if (u > 0) florRival(X, CHAO - 28, v, t); }
      if (t > 66 && t < 118) bule(X - l * 30, 84 - Math.max(0, 74 - t) * 9 - Math.max(0, t - 110) * 14, l, t > 76 && t < 108, t, X);
      if (t > 144) { const e = Math.min(1, (t - 144) / 8), x = limita(X + l * 46, 44, L - 44), y = CHAO + 3 - 34 * e; c.fillStyle = '#4a2c14'; c.fillRect(x - 2, y + 20, 4, 14 * e); c.fillStyle = '#14090c'; c.fillRect(x - 36, y - 6, 72, 28); c.fillStyle = '#fff8e4'; c.fillRect(x - 35, y - 5, 70, 26); texto(latim(luta.final.o.F.nome), x, y - 2, '#2a5a1c', 'center', 6, null); texto('RESENHENSIS', x, y + 6, '#2a5a1c', 'center', 5, null); texto('REGAR COM CAFÉ', x, y + 14, '#8a4a1c', 'center', 4.5, null); } } },
};

// ---------- peças das finalizações novas
// onde fica o bigode e o topo da cabeça no retrato de cada um (de 0 a 1)
const CARA = { victor: [.67, .53], gusta: [.69, .59], kaioba: [.68, .59], marcelo: [.69, .63], flavin: [.63, .61], leaninho: [.61, .54], brayar: [.62, .57], gregolino: [.6, .62], crimson: [.74, .6], olvie: [.61, .49], barauna: [.6, .59], bandoleiro: [.65, .46], abneias: [.61, .45], bumbum: [.6, .39], tundis: [.61, .43], vitinho: [.62, .55], nadia: [.68, .49], marcos: [.61, .46], ricky: [.58, .45], tyler: [.59, .52], isa: [.6, .55], elenita: [.62, .52], karen: [.57, .5], gui: [.62, .47], rangel: [.61, .45], rainer: [.6, .39], fernando: [.62, .44], lucas: [.62, .48], pedro: [.62, .47], viturino: [.62, .5] };
// moldura dourada com o rosto do rival. y = base. O pincel passa duas vezes: chifre e bigode
function quadroGotico(x, y, t) {
  const { o } = luta.final, W2 = 46, H2 = 114, T = 66, px = x - T / 2, py = y - H2 + 15, [bx, by] = CARA[o.corpo] || [.6, .5], F = (a, b, w, h, cor) => { c.fillStyle = cor; c.fillRect(a, b, w, h); };
  F(x - W2 - 1, y - H2 - 1, W2 * 2 + 2, H2 + 2, '#14090c'); F(x - W2, y - H2, W2 * 2, H2, '#6a4418'); F(x - W2 + 2, y - H2 + 2, W2 * 2 - 4, H2 - 4, '#c8922c'); F(x - W2 + 2, y - H2 + 2, W2 * 2 - 4, 1, '#ffe8a0'); F(x - W2 + 2, y - H2 + 2, 1, H2 - 4, '#ffe8a0'); F(x - W2 + 6, y - H2 + 6, W2 * 2 - 12, H2 - 12, '#8a5c1c'); F(x - W2 + 8, y - H2 + 8, W2 * 2 - 16, H2 - 16, '#e8b84a');
  for (let k = 0; k < 9; k++) { pinta(x - W2 + 6 + k * 10, y - H2 + 5, 1.6, '#fff0b8'); pinta(x - W2 + 6 + k * 10, y - 5, 1.6, '#fff0b8'); } for (const a of [-1, 1]) for (const b of [0, 1]) { pinta(x + a * (W2 - 3), y - b * (H2 - 6) - 3, 6, '#14090c'); pinta(x + a * (W2 - 3), y - b * (H2 - 6) - 3, 5, '#c8922c'); pinta(x + a * (W2 - 3) - 1, y - b * (H2 - 6) - 4, 2, '#fff0b8'); }
  c.save(); c.beginPath(); c.rect(px, py, T, H2 - 30); c.clip(); const g = c.createLinearGradient(0, py, 0, py + 84); g.addColorStop(0, '#1c1040'); g.addColorStop(1, '#5a2a6a'); c.fillStyle = g; c.fillRect(px, py, T, H2 - 30); pinta(px + 13, py + 13, 9, '#f0e8c8'); pinta(px + 16, py + 11, 8, '#241446'); for (let k = 0; k < 9; k++) F(px + acaso(k) * T | 0, py + acaso(k + 20) * 36 | 0, 1, 1, '#e8e0ff'); F(px, py + 18 + T - 2, T, 20, '#1a0e2a'); rosto(o.corpo, o.skin, px, py + 18, T);
  c.globalCompositeOperation = 'multiply'; F(px, py, T, H2 - 30, '#d8c0ee'); c.globalCompositeOperation = 'source-over';
  const chifre = limita((t - 78) / 22, 0, 1), big = limita((t - 108) / 22, 0, 1), mx = px + bx * T, my = py + 18 + by * T, cx = px + (bx - .12) * T, cy = py + 19;
  for (const d of [-1, 1]) { const u = limita(chifre * 2 - (d > 0 ? 1 : 0), 0, 1); for (let k = 0; k <= 18 * u; k++) { const v = k / 18, a = v * 2.1; pinta(cx + d * (9 + Math.sin(a) * 13), cy + 3 - v * 17 + v * v * 6, 5 - v * 3.2, '#0e0818'); } for (let k = 0; k <= 18 * u; k++) { const v = k / 18, a = v * 2.1; pinta(cx + d * (9 + Math.sin(a) * 13), cy + 3 - v * 17 + v * v * 6, Math.max(.5, 3.8 - v * 3.2), k % 4 ? '#e0d4b4' : '#a8987a'); } }
  for (const d of [-1, 1]) for (let k = 0; k <= 12 * limita(big * 2 - (d > 0 ? 1 : 0), 0, 1); k++) { const v = k / 12; pinta(mx + d * v * 10, my + Math.sin(v * 3.4) * 2.4 - (v > .75 ? (v - .75) * 14 : 0), 1.7 - v * .9, '#0e0818'); } c.restore();
  if (t > 74 && t < 134) { const h = t < 104, u = h ? chifre : big, d = u < .5 ? -1 : 1, v = (u * 2) % 1, ax = h ? cx + d * (9 + Math.sin(v * 2.1) * 13) : mx + d * v * 10, ay = h ? cy + 3 - v * 13 : my; pincel(ax, ay); }
  if (t > 136) { for (const d of [-1, 1]) { const vx = x + d * (W2 + 11); F(vx - 4, y - 23, 8, 25, '#14090c'); F(vx - 3, y - 22, 6, 24, '#efe6d0'); F(vx - 3, y - 22, 2, 24, '#ffffff'); F(vx + 1, y - 20, 2, 9, '#d0c4a8'); luz(vx, y - 29, 26, '#ffb84a66'); chamaPequena(vx, y - 24, true); } F(x - 40, y - 15, 80, 20, '#14090c'); F(x - 39, y - 14, 78, 18, '#d8a83a'); F(x - 39, y - 14, 78, 1, '#fff0b8'); texto(o.F.nome, x, y - 11, '#2a1408', 'center', 6, null); texto('ÓLEO SOBRE TELA', x, y - 3, '#5a3410', 'center', 4.5, null); }
  if (t > 164) { c.save(); c.translate(x + 30, y - H2 + 22); c.rotate(.3); F(-22, -7, 44, 14, '#14090c'); F(-21, -6, 42, 12, '#d8303f'); texto('VENDIDO', 0, -3, '#ffffff', 'center', 6, null); c.restore(); }
}
function pincel(x, y) { c.save(); c.translate(x, y); c.rotate(.6); c.fillStyle = '#14090c'; c.fillRect(-3, -52, 6, 50); c.fillStyle = '#a8602c'; c.fillRect(-2, -51, 4, 34); c.fillStyle = '#e09a5a'; c.fillRect(-2, -51, 1, 34); c.fillStyle = '#c8d0dc'; c.fillRect(-2, -18, 4, 7); c.fillStyle = '#1a1028'; c.beginPath(); c.moveTo(-3, -11); c.lineTo(3, -11); c.lineTo(0, 1); c.fill(); c.restore(); }
// ---- Isa: frasco, sapo e coroa
function frasco(x, y, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = '#14090c'; c.fillRect(-4, -17, 8, 12); pinta0(0, 0, 9.5, '#14090c'); c.fillStyle = '#d8f0ff'; c.fillRect(-3, -12, 6, 8); pinta0(0, 0, 8.5, '#d8f0ff'); c.fillStyle = '#9a4ae8'; c.beginPath(); c.arc(0, 0, 7.5, -.2, Math.PI + .2); c.fill(); pinta0(-2, 3, 1.6, '#e8b8ff'); pinta0(3, 1, 1.2, '#e8b8ff'); c.fillStyle = '#a8703a'; c.fillRect(-3, -17, 6, 5); c.restore(); }
function sapo(x, y, cor, boca, pulo) {
  const E = (a, b, w, h, k) => { c.fillStyle = k; c.beginPath(); c.ellipse(x + a, y + b, w, h, 0, 0, 7); c.fill(); }, B = '#14240e'; for (const d of [-1, 1]) { E(d * 13, pulo ? -1 : -5, pulo ? 5 : 8, pulo ? 8 : 6, B); E(d * 13, pulo ? -1 : -5, pulo ? 4 : 7, pulo ? 7 : 5, '#4aa83a'); if (!pulo) { E(d * 14, -1, 8, 2.4, B); E(d * 14, -1.4, 7, 1.6, '#6ac84a'); } }
  E(0, -10, 16, 11, B); E(0, -10, 15, 10, '#5cb83f'); E(0, -6, 11, 6.5, '#d8f0a8'); E(-5, -15, 5, 2.4, '#8ade64'); for (const [a, b] of [[-9, -12], [9, -9], [4, -17]]) E(a, b, 2, 1.5, '#3a8a2c');
  for (const d of [-1, 1]) { E(d * 8, -20, 5.6, 5.4, B); E(d * 8, -20, 4.6, 4.4, '#5cb83f'); E(d * 8, -20.4, 3.4, 3.4, '#ffffff'); E(d * 8 + 1, -20, 1.6, 2.2, '#14090c'); } if (boca) { E(0, -7.5, 8, 4, B); E(0, -7, 6.6, 2.8, '#e0506a'); } else { c.fillStyle = B; c.fillRect(x - 8, y - 9, 16, 1); c.fillRect(x - 9, y - 10, 1, 1); c.fillRect(x + 8, y - 10, 1, 1); }
  c.fillStyle = '#14090c'; c.fillRect(x - 9, y - 4, 18, 4); c.fillStyle = cor; c.fillRect(x - 8, y - 3, 16, 2); c.beginPath(); c.moveTo(x - 3, y - 2); c.lineTo(x + 3, y - 2); c.lineTo(x, y + 3); c.fill();      // lenço na cor do rival
}
function coroa(x, y) { c.fillStyle = '#14090c'; c.beginPath(); c.moveTo(x - 9, y + 2); c.lineTo(x - 10, y - 9); c.lineTo(x - 4.5, y - 5); c.lineTo(x, y - 11); c.lineTo(x + 4.5, y - 5); c.lineTo(x + 10, y - 9); c.lineTo(x + 9, y + 2); c.fill(); c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(x - 7.5, y + 1); c.lineTo(x - 8.5, y - 6.5); c.lineTo(x - 4, y - 3); c.lineTo(x, y - 8.5); c.lineTo(x + 4, y - 3); c.lineTo(x + 8.5, y - 6.5); c.lineTo(x + 7.5, y + 1); c.fill(); c.fillStyle = '#d8303f'; c.fillRect(x - 1, y - 3, 2, 2); }
// ---- Elenita: o sprite em blocos cada vez maiores e as moedas
let TELINHA = null;
function pixelado(o, x, b) {
  let nome = arquivo(o.corpo, o.skin); if (!IMG[nome]) nome = arquivo(o.corpo, 0); if (!IMG[nome]) return; const [sx, sy, w, h, ax] = LUT[o.corpo][Q.apanha], W = Math.max(2, Math.round(w / 2 / b)), H = Math.max(2, Math.round(h / 2 / b)); TELINHA ||= document.createElement('canvas'); TELINHA.width = W; TELINHA.height = H; const g = TELINHA.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(IMG[nome], sx, sy, w, h, 0, 0, W, H);
  c.save(); c.translate(x, CHAO + 1); c.scale(o.lado, 1); c.imageSmoothingEnabled = false; c.drawImage(TELINHA, -ax / 2, -h / 2, w / 2, h / 2); c.restore();
}
function moedaFicha(x, y, a) { const w = Math.abs(Math.cos(a)) * 4.4 + .8; for (const [r, k] of [[1, '#14090c'], [0, '#f0a81e']]) { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, w + r, 5 + r, 0, 0, 7); c.fill(); } c.fillStyle = '#fff2a8'; c.fillRect(x - w * .4, y - 3, Math.max(.8, w * .4), 6); }
// ---- Gui: caixa de papelão, moto e estrela
const caiCaixa = t => t < 22 ? CHAO + 3 - (1 - ((t - 8) / 14) ** 2) * 220 : CHAO + 3, naMoto = (t, l, W) => W + l * Math.max(0, t - 144) ** 1.72;
function caixaPapelao(x, y, t, frente, e = 1) {
  const fecha = limita((t - 50) / 10, 0, 1), F = (a, b, w, h, cor) => { c.fillStyle = cor; c.fillRect(a, b, w, h); }, aba = (d, fundo) => { const a = (1 - fecha) * 2.2, ax = d * 33, bx = ax - d * Math.cos(a) * 33, by = -54 - Math.sin(a) * 26; c.fillStyle = '#3a2410'; c.beginPath(); c.moveTo(ax - d * -1, -53); c.lineTo(bx, by - 1); c.lineTo(bx + d * 2, by + 3); c.lineTo(ax, -49); c.fill(); c.fillStyle = fundo ? '#a87440' : '#d8a468'; c.beginPath(); c.moveTo(ax, -52); c.lineTo(bx, by); c.lineTo(bx + d, by + 2); c.lineTo(ax - d, -50); c.fill(); };
  c.save(); c.translate(x, y); c.scale(e, e); const treme = t > 62 && t < 140 && t % 26 < 8 ? (t % 4 < 2 ? -1.2 : 1.2) : 0; c.translate(treme, 0);
  if (!frente) { F(-34, -57, 68, 57, '#3a2410'); F(-33, -56, 66, 55, '#8a5c30'); c.restore(); return; }
  F(-35, -52, 70, 52, '#3a2410'); F(-34, -51, 68, 50, '#c89058'); F(-34, -51, 68, 2, '#e8bc84'); F(-34, -8, 68, 7, '#b07a44'); F(20, -51, 14, 50, '#b8824c'); for (let k = 0; k < 7; k++) F(-34, -46 + k * 6, 68, .5, '#b88048'); aba(-1); aba(1);
  if (t > 66) { const u = limita((t - 66) / 18, 0, 1); F(-34, -55, 68 * u, 5, '#e8d8a0'); F(-34, -55, 68 * u, 1, '#fffbe0'); if (u >= 1) { F(-36, -55, 4, 20, '#e8d8a0'); F(32, -55, 4, 20, '#e8d8a0'); } }
  if (t > 84) { F(-27, -42, 40, 30, '#14090c'); F(-26, -41, 38, 28, '#ffffff'); F(-26, -41, 38, 9, '#d8303f'); texto('FRÁGIL', -7, -39, '#ffffff', 'center', 5.5, null); const n = luta.final.o.F.nome; texto(n, -7, -28, '#14090c', 'center', n.length > 8 ? 3.8 : 4.8, null); for (let k = 0; k < 14; k++) F(-22 + k * 2.2, -21, k % 3 ? .9 : 1.5, 6, '#14090c'); for (const q of [19, 26]) { F(q, -36, 2, 11, '#5a3414'); c.fillStyle = '#5a3414'; c.beginPath(); c.moveTo(q - 2.5, -34); c.lineTo(q + 1, -39); c.lineTo(q + 4.5, -34); c.fill(); } } c.restore();
  if (treme) texto(['EI!', 'ME SOLTA!', 'OI?'][(t / 26 | 0) % 3], x + 34, y - 74, '#ffffff', 'center', 6);
}
function estrela(x, y, r, cor) { for (const [m, k] of [[1.5, '#14090c'], [0, cor]]) { c.fillStyle = k; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * .6283, q = (i % 2 ? r * .45 : r) + m; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); } }
// ---- Lucas: baú mímico, a metade de trás e a da frente
function bauMimico(x, t, frente) {
  const sobe = limita((t - 76) / 10, 0, 1), masca = t > 116 && t < 170 ? Math.abs(Math.sin((t - 116) * .22)) : 0, abre = t < 88 ? sobe : t < 108 ? 1 : t < 116 ? 1 - ((t - 108) / 8) ** 2 : t > 174 && t < 190 ? .45 : masca * .22, y = CHAO + 4 + (1 - sobe) * 46 - masca * 3, F = (a, b, w, h, k) => { c.fillStyle = k; c.fillRect(x + a, y + b, w, h); };
  c.save(); c.beginPath(); c.rect(-10, 0, L + 20, CHAO + 8); c.clip();
  if (!frente) { c.translate(x, y - 26); c.scale(1, .25 + abre * .85); c.translate(-x, -(y - 26)); F(-35, -58, 70, 34, '#1c0c08'); F(-33, -56, 66, 30, '#6a3418'); F(-33, -56, 66, 3, '#c87a40'); for (const q of [-24, 0, 20]) F(q, -58, 6, 34, '#d8a030'); if (abre > .3) { F(-31, -48, 62, 24, '#4a0c18'); c.fillStyle = '#fff6e0'; for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(x - 30 + k * 9, y - 49); c.lineTo(x - 25.5 + k * 9, y - 36); c.lineTo(x - 21 + k * 9, y - 49); c.fill(); } } c.restore(); return; }
  if (abre > .3 && t < 116) { c.fillStyle = '#e0506a'; c.beginPath(); c.moveTo(x - 9, y - 26); c.quadraticCurveTo(x + 30, y - 32 - Math.sin(t * .3) * 5, x + 42, y - 13 + Math.sin(t * .3) * 4); c.quadraticCurveTo(x + 26, y - 18, x + 9, y - 19); c.fill(); }
  F(-36, -28, 72, 29, '#1c0c08'); F(-34, -26, 68, 25, '#8a4a24'); F(-34, -26, 68, 3, '#c87a40'); F(-34, -13, 68, 1, '#5a2c14'); for (const q of [-25, 19]) { F(q, -28, 7, 29, '#1c0c08'); F(q + 1, -27, 5, 27, '#d8a030'); F(q + 1, -27, 2, 27, '#ffe08a'); } F(-8, -20, 16, 14, '#1c0c08'); F(-7, -19, 14, 12, '#e8b83a'); F(-1, -15, 3, 6, '#1c0c08');
  c.fillStyle = '#fff6e0'; for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(x - 30 + k * 9, y - 26); c.lineTo(x - 25.5 + k * 9, y - 36 + (abre < .3 ? 5 : 0)); c.lineTo(x - 21 + k * 9, y - 26); c.fill(); } if (sobe >= 1) for (const s of [-1, 1]) { const ey = y - 27 - abre * 34; pinta0(x + s * 15, ey, 6, '#1c0c08'); pinta0(x + s * 15, ey, 5, '#ffe27a'); c.fillStyle = '#1c0c08'; c.fillRect(x + s * 15 - 1, ey - 4, 2, 8); }
  c.restore();
}
// ---- Viturino: impressora com a miniatura subindo camada por camada
function impressora3d(x, t) {
  const { o } = luta.final, sobe = 1 - (1 - limita((t - 52) / 10, 0, 1)) ** 2, u = limita((t - 66) / 86, 0, 1), y = CHAO + 3 + (1 - sobe) * 130, F = (a, b, w, h, k) => { c.fillStyle = k; c.fillRect(x + a, y + b, w, h); }, h = 62, topo = y - 18 - h * u;
  F(-49, -112, 98, 112, '#14141c'); F(-47, -110, 94, 108, '#2c3242'); F(-41, -102, 82, 90, '#10141e'); F(-47, -110, 94, 3, '#5a6684'); F(-47, -9, 94, 7, '#3e465c'); F(28, -7, 12, 3, u < 1 ? '#ff9a2a' : '#5aff8a'); texto(u < 1 ? (u * 100 | 0) + '%' : 'PRONTO', x - 41, y - 7.5, u < 1 ? '#ffd08a' : '#8affb4', 'left', 4.5, null); F(-34, -17, 68, 4, '#8a94a6'); F(-34, -17, 68, 1, '#d8e0ec'); for (const q of [-37, 34]) F(q, -100, 3, 84, '#6a7690');
  if (u > 0) { c.save(); c.beginPath(); c.rect(x - 40, topo, 80, y - topo); c.clip(); const e = 50 / Math.max(80, o.F.alt); F(-22, -25, 44, 8, '#5a240a'); F(-21, -24, 42, 7, '#f0841c'); F(-21, -24, 42, 1, '#ffd08a'); sprite(o.corpo, o.skin, Q.apanha, x, y - 24, o.lado, { esc: e, cor: '#f08a24' }); c.save(); c.globalCompositeOperation = 'source-atop'; c.restore(); c.globalAlpha = .55; sprite(o.corpo, o.skin, Q.apanha, x, y - 24, o.lado, { esc: e }); c.globalAlpha = 1; for (let q = 0; q < h; q += 2) { c.fillStyle = '#5a240a30'; c.fillRect(x - 38, y - 26 - q, 76, .7); } c.restore(); const n = o.F.nome; texto(n, x, y - 22.6, '#3a1404', 'center', Math.min(5, 38 / n.length * 1.1), null); }
  if (u < 1) { const bx = x + Math.sin(t * .75) * 18, by = topo - 3; F(-38, by - y - 13, 76, 4, '#8a94a6'); F(-38, by - y - 13, 76, 1, '#e0e8f4'); c.fillStyle = '#14141c'; c.fillRect(bx - 7, by - 18, 14, 13); c.fillStyle = '#e8b440'; c.beginPath(); c.moveTo(bx - 5, by - 5); c.lineTo(bx + 5, by - 5); c.lineTo(bx + 1, by + 2); c.lineTo(bx - 1, by + 2); c.fill(); luz(bx, by + 2, 22, '#ff8a2aaa'); c.strokeStyle = '#ff9a2a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(bx, by - 18); c.quadraticCurveTo(bx + 14, by - 34, x + 30, y - 110); c.stroke(); }
  c.fillStyle = '#ffffff14'; c.beginPath(); c.moveTo(x - 41, y - 102); c.lineTo(x - 16, y - 102); c.lineTo(x - 41, y - 58); c.fill();
}
// ---- Rainer: vaso, bule, flor com o rosto do rival e nome em latim de brincadeira
const latim = n => n.replace(/[AEIO]$/, '') + 'US';
function vaso(x, t, frente) {
  const y = CHAO + 3 - (t < 52 ? (1 - ((t - 40) / 12) ** 2) * 200 : 0), T = (a, b, h0, h1, cor) => { c.fillStyle = cor; c.beginPath(); c.moveTo(x - a, y - h1); c.lineTo(x + a, y - h1); c.lineTo(x + b, y - h0); c.lineTo(x - b, y - h0); c.fill(); };
  if (!frente) { c.fillStyle = '#3a1a0c'; c.beginPath(); c.ellipse(x, y - 30, 25, 5, 0, 0, 7); c.fill(); return; }
  if (t > 62) { const u = limita((t - 62) / 10, 0, 1); for (let k = 0; k < 9; k++) pinta(x + (k - 4) * 5, y - 30 - (1 - ((k - 4) / 5) ** 2) * 6 * u, 4, k % 2 ? '#4a2c16' : '#5c381c'); }
  T(25, 17, 0, 24, '#14090c'); T(24, 16, 1, 24, '#c05a2c'); c.fillStyle = '#e8834a'; c.beginPath(); c.moveTo(x - 21, y - 23); c.lineTo(x - 14, y - 23); c.lineTo(x - 9, y - 2); c.lineTo(x - 14, y - 2); c.fill(); c.fillStyle = '#14090c'; c.fillRect(x - 29, y - 31, 58, 9); c.fillStyle = '#d06a34'; c.fillRect(x - 28, y - 30, 56, 7); c.fillStyle = '#f09a5c'; c.fillRect(x - 28, y - 30, 56, 2); c.fillStyle = '#8a3a18'; c.fillRect(x - 24, y - 22, 48, 2);
}
function bule(x, y, l, cai, t, X) {
  if (cai) { for (let k = 0; k < 26; k++) { const v = k / 26, q = (t * 3 + k * 7) % 5; c.fillStyle = k % 3 ? '#6a3a18' : '#a8642c'; c.fillRect(X - l * 8 + l * v * 6 - 1.5, y + 6 + v * (CHAO - 40 - y), 3 + (q > 3), (CHAO - 40 - y) / 24); } for (let k = 0; k < 5; k++) { const q = (t + k * 7) % 14; pinta(X + (k - 2) * 5, CHAO - 34 - q * .8, 2 - q * .1, '#8a5024'); } }
  c.save(); c.translate(x, y); c.scale(l, 1); c.rotate(cai ? .5 : .1); c.fillStyle = '#14090c'; c.beginPath(); c.moveTo(-13, -15); c.lineTo(11, -15); c.lineTo(16, 14); c.lineTo(-17, 14); c.fill(); c.fillStyle = '#c8d0dc'; c.beginPath(); c.moveTo(-12, -14); c.lineTo(10, -14); c.lineTo(15, 13); c.lineTo(-16, 13); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(-9, -11, 3, 22); c.fillStyle = '#8a94a6'; c.fillRect(8, -8, 4, 20); c.fillStyle = '#14090c'; c.beginPath(); c.moveTo(11, -2); c.lineTo(27, -13); c.lineTo(29, -8); c.lineTo(14, 9); c.fill(); c.fillStyle = '#a8b2c2'; c.beginPath(); c.moveTo(12, 0); c.lineTo(26, -11); c.lineTo(27, -9); c.lineTo(14, 6); c.fill(); c.strokeStyle = '#14090c'; c.lineWidth = 4; c.beginPath(); c.arc(-16, 0, 9, 1.6, 4.8); c.stroke(); c.fillStyle = '#14090c'; c.fillRect(-12, -19, 22, 5); pinta0(-1, -21, 3, '#c05a2c'); c.restore();
  for (let k = 0; k < 4; k++) { const q = (t * .7 + k * 9) % 34; c.globalAlpha = .5 * (1 - q / 34); pinta(x + Math.sin(q * .2 + k) * 5, y - 20 - q * .7, 4 + q * .08, '#ffffff'); } c.globalAlpha = 1;
}
function florRival(x, y, v, t) {
  const { o } = luta.final, h = 56 * v, bal = Math.sin(t * .09) * 4 * v, tx = x + bal, ty = y - h; for (const [cor, larg] of [['#12300f', 6], ['#4a9a34', 4], ['#8ad85a', 1.4]]) { c.strokeStyle = cor; c.lineWidth = larg; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 6 * v, y - h * .5, tx, ty); c.stroke(); }
  for (const [q, s] of [[.3, 1], [.5, -1]]) if (v > q) { const e = Math.min(1, (v - q) * 4); for (const [m, k] of [[1.4, '#12300f'], [0, '#5cb03a']]) { c.fillStyle = k; c.beginPath(); c.ellipse(x + s * 12 * e, y - h * q - 3, 12 * e + m, 5 * e + m, -s * .5, 0, 7); c.fill(); } }
  const e = limita((v - .55) / .45, 0, 1); if (!e) return pinta(tx, ty, 5 * v, '#4a9a34'); c.save(); c.translate(tx, ty - 6 * e); c.rotate(Math.sin(t * .09) * .1); c.scale(e, e); for (const [m, k] of [[1.2, '#14090c'], [0, o.F.cor]]) for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * .5236); c.fillStyle = k; c.beginPath(); c.ellipse(0, -23, 6 + m, 11 + m, 0, 0, 7); c.fill(); if (!m) { c.fillStyle = '#ffffff55'; c.beginPath(); c.ellipse(-1.5, -25, 2, 6, 0, 0, 7); c.fill(); } c.restore(); }
  pinta0(0, 0, 19.5, '#14090c'); pinta0(0, 0, 18, '#f0c890'); const [bx, by] = CARA[o.corpo] || [.6, .5], T = 56; c.beginPath(); c.arc(0, 0, 18, 0, 7); c.clip(); rosto(o.corpo, o.skin, -(bx - .08) * T, -(by - .13) * T, T); c.restore();
}
// onde está o celular do Bandoleiro no quadro t
const lixeira = (X, l) => limita(X + l * 64, 26, L - 26);
function celular(t, X, l) {
  const s = v => v * v * (3 - 2 * v), y0 = CHAO - 52, y1 = CHAO - 100;
  if (t < 28) return { x: X, y: y0 - Math.max(0, 10 - t) * 14, s: 1, rot: 0 };
  if (t < 60) { const u = s((t - 28) / 32); return { x: X, y: y0 + (y1 - y0) * u, s: 1 - .56 * u, rot: 0 }; }
  if (t < 106) return { x: X, y: y1 + Math.sin(t * .1) * 2, s: .44, rot: 0 };
  const u = Math.min(1, (t - 106) / 28); return { x: X + (lixeira(X, l) - X) * u, y: y1 + (CHAO - 30 - y1) * u * u - Math.sin(u * Math.PI) * 30, s: .44 - .24 * u, rot: l * u * 7 };
}
function noCelular(p, fn) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(p.s, p.s); fn(); c.restore(); }
const pinta0 = (x, y, r, cor) => { c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
// saquinho de dindin tamanho família, com o rival dentro
function saquinho(t, X, frente) {
  const H = limita((t - 26) / 34, 0, 1) * 108 | 0, cor = luta.final.o.F.cor; if (!H) return;
  const meia = y => { const q = y / 108; return q < .05 ? 28 + q * 100 : q > .88 ? 33 - ((q - .88) / .12) ** 2 * 26 : 33; };
  if (!frente) { c.fillStyle = cor + '88'; for (let y = 0; y < H; y++) c.fillRect(X - meia(y), CHAO + 2 - y, meia(y) * 2, 1); return; }
  c.fillStyle = cor + '4a'; for (let y = 0; y < H; y++) c.fillRect(X - meia(y), CHAO + 2 - y, meia(y) * 2, 1);
  for (let y = 0; y < H; y++) { const w = meia(y); c.fillStyle = '#f2fbff'; c.fillRect(X - w - 1, CHAO + 2 - y, 2, 1); c.fillRect(X + w - 1, CHAO + 2 - y, 2, 1); if (y > 14 && y < 90) { c.fillStyle = '#ffffff70'; c.fillRect(X - w + 5, CHAO + 2 - y, 4, 1); c.fillStyle = '#ffffff30'; c.fillRect(X + w - 9, CHAO + 2 - y, 3, 1); } }
  c.fillStyle = '#f2fbff'; c.fillRect(X - 28, CHAO + 2, 56, 1);
  if (t > 62) { const y = CHAO - 106; for (let k = 0; k < 14; k++) { const w = k < 4 ? 7 - k : 3 + (k - 4) * .9; c.fillStyle = k === 4 || k === 5 ? '#c8dce8' : '#eefaff'; c.fillRect(X - w, y - k, w * 2, 1); } }                       // nó
  if (t > 88) { const n = luta.final.o.F.nome; c.fillStyle = '#14090c'; c.fillRect(X - 29, CHAO - 66, 58, 32); c.fillStyle = '#ffffff'; c.fillRect(X - 28, CHAO - 65, 56, 30); c.fillStyle = '#d62f3a'; c.fillRect(X - 28, CHAO - 65, 56, 9); texto('SABOR', X, CHAO - 63, '#ffffff', 'center', 5, null); texto(n, X, CHAO - 53, '#14090c', 'center', n.length > 8 ? 5 : 6, null); texto('R$ 2,00', X, CHAO - 43, '#2f7a3a', 'center', 5, null); }
  for (let k = 0; k < 8; k++) { const o = (t * .5 + k * 11) % 60; c.globalAlpha = .35 * (1 - o / 60); pinta(X + (acaso(k) - .5) * 74 + Math.sin(o * .1 + k) * 5, CHAO - o * .35, 6 + o * .1, '#dff6ff'); } c.globalAlpha = 1;
}
// ---- Marcos: tremor que cresce com a nota, rachaduras, cacos e notas musicais
const tremeNota = t => (t % 4 < 2 ? -1 : 1) * (.6 + Math.max(0, t - 28) * .028);
function notaMusical(x, y, cor, dupla) { c.fillStyle = '#14090c'; c.fillRect(x + 1, y - 10, 3, 11); pinta(x, y, 3.5, '#14090c'); if (dupla) { c.fillRect(x + 1, y - 11, 11, 4); c.fillRect(x + 9, y - 10, 3, 10); pinta(x + 8, y - 1, 3.5, '#14090c'); } c.fillStyle = cor; c.fillRect(x + 2, y - 9, 1, 9); pinta(x, y, 2.5, cor); if (dupla) { c.fillRect(x + 2, y - 10, 9, 2); c.fillRect(x + 10, y - 9, 1, 8); pinta(x + 8, y - 1, 2.5, cor); } else c.fillRect(x + 3, y - 9, 3, 2); }
function racha(X, alt, u) { if (!u) return; c.lineWidth = 1; for (let k = 0; k < 9 * u; k++) { let x = X + (acaso(k) - .5) * 12, y = CHAO - alt * (.35 + acaso(k + 9) * .4), a = acaso(k + 20) * 6.283; for (const cor of ['#2a5a78', '#ffffff']) { c.strokeStyle = cor; c.beginPath(); let px = x + (cor === '#ffffff' ? .8 : 0), py = y, b = a; c.moveTo(px, py); for (let q = 0; q < 4; q++) { b += (acaso(k * 5 + q) - .5) * 1.4; const d = 7 * u; px += Math.cos(b) * d; py += Math.sin(b) * d; px = limita(px, X - 17, X + 17); py = limita(py, CHAO - alt, CHAO - 2); c.lineTo(px, py); } c.stroke(); } } }
function cacos(t, X, l, o, s) {
  let nome = arquivo(o.corpo, s); if (!IMG[nome]) nome = arquivo(o.corpo, 0); if (!IMG[nome]) return; const [sx, sy, w, h, ax] = LUT[o.corpo][Q.apanha], nx = 5, ny = 8, pw = w / nx, ph = h / ny, vidro = tinta(nome, '#c8f4ff');
  if (t < 8) luz(X, CHAO - 50, 130 * (1 - t / 8), '#e0faffcc');
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, vx = l * (.7 + acaso(k) * 2.6) + (acaso(k + 60) - .5) * 2.4, vy = 1.6 + acaso(k + 30) * 3.6, y0 = (h - (j + .5) * ph) / 2, chega = (vy + Math.sqrt(vy * vy + .3 * y0)) / .15, q = Math.min(t, chega), x = X + ((i + .5) * pw - ax) / 2 * o.lado + vx * q, y = CHAO - Math.max(1, y0 + vy * q - .075 * q * q);
    c.save(); c.globalAlpha = limita((92 - t) / 20 + (k % 3 ? 0 : 1), 0, 1); c.translate(x, y); c.rotate((acaso(k + 90) - .5) * q * .3); c.scale(o.lado * .5, .5); c.drawImage(IMG[nome], sx + i * pw, sy + j * ph, pw, ph, -pw / 2, -ph / 2, pw, ph); c.globalAlpha *= .5; c.drawImage(vidro, sx + i * pw, sy + j * ph, pw, ph, -pw / 2, -ph / 2, pw, ph); c.restore();
    if (acaso(k + (t / 3 | 0)) > .93) { c.fillStyle = '#ffffff'; c.fillRect(x - 2 | 0, y | 0, 5, 1); c.fillRect(x | 0, y - 2 | 0, 1, 5); } }
}
// ---- Ricky: rosto em preto e branco e a página com três quadrinhos
function faceEsboco(id, skin, x, y, t, lado) { let nome = 'g_' + arquivo(id, skin); if (!IMG[nome]) nome = 'g_' + arquivo(id, 0); if (!IMG[nome]) return; const [, , cx, cy, cs] = GRD[id]; c.save(); c.translate(lado > 0 ? x : x + t, y); c.scale(lado, 1); c.drawImage(esbocoDe(nome), cx, Math.max(0, cy), cs, cs, 0, 0, t, t); c.restore(); }
function paginaManga(x, y, e, t, o, s, w, sw) {
  const P = '#15151c', quadroP = (a, b, lw, lh, quando, fn) => { if (t < quando) return; const k = Math.min(1, (t - quando) / 5); c.save(); c.translate(a + lw / 2, b + lh / 2); c.scale(1.35 - .35 * k, 1.35 - .35 * k); c.globalAlpha *= k; c.fillStyle = P; c.fillRect(-lw / 2 - 1.5, -lh / 2 - 1.5, lw + 3, lh + 3); c.beginPath(); c.rect(-lw / 2, -lh / 2, lw, lh); c.clip(); c.fillStyle = '#ffffff'; c.fillRect(-lw / 2, -lh / 2, lw, lh); fn(lw, lh); c.restore(); };
  const raios = (cx, cy, r, n) => { c.fillStyle = P; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (quadro / 4 | 0) * .37, q = r * (.85 + acaso(i) * .3); c.beginPath(); c.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); c.lineTo(cx + Math.cos(a - .025) * 160, cy + Math.sin(a - .025) * 160); c.lineTo(cx + Math.cos(a + .025) * 160, cy + Math.sin(a + .025) * 160); c.fill(); } };
  c.save(); c.translate(x, y); c.scale(e, e); c.fillStyle = '#00000066'; c.fillRect(-51, -69, 108, 144); c.fillStyle = '#14090c'; c.fillRect(-55, -73, 110, 146); c.fillStyle = '#f8f6f0'; c.fillRect(-54, -72, 108, 144);
  quadroP(-49, -67, 98, 40, 66, (a, b) => { raios(-16, 2, 24, 40); faceEsboco(o.corpo, s, -42, -22, 50, 1); texto('?!', 29, -13, P, 'center', 20, '#ffffff'); });
  quadroP(-49, -22, 98, 52, 94, (a, b) => { raios(22, 2, 20, 46); sprite(w.corpo, sw, Q.chute, -24, 30, 1, { esboco: true, esc: .62 }); sprite(o.corpo, s, Q.apanha, 24, 27, -1, { esboco: true, esc: .62 }); c.save(); c.translate(8, -15); c.rotate(-.14); texto('POW!', 0, -6, '#ffffff', 'center', 13, P); c.restore(); });
  quadroP(-49, 35, 62, 32, 120, () => { c.fillStyle = '#b8b8c4'; for (let i = 0; i < 90; i++) c.fillRect(-31 + i % 15 * 4.4, -15 + (i / 15 | 0) * 4 + i % 2 * 2, 1.4, 1.4); sprite(o.corpo, s, Q.caido, 0, 15, 1, { esboco: true, esc: .74 }); });
  quadroP(18, 35, 31, 32, 128, (a, b) => { c.fillStyle = P; c.fillRect(-a, -b, a * 2, b * 2); texto('FIM', 0, -5, '#ffffff', 'center', 9, null); }); c.restore();
}
// lápis gigante com a ponta em (x, y)
function lapisao(x, y, e = 1) { c.save(); c.translate(x, y); c.rotate(.7); c.scale(e, e); c.fillStyle = '#14090c'; c.beginPath(); c.moveTo(0, 3); c.lineTo(-8, -16); c.lineTo(-8, -84); c.lineTo(8, -84); c.lineTo(8, -16); c.fill(); c.fillStyle = '#ffe0b0'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-6.5, -16); c.lineTo(6.5, -16); c.fill(); c.fillStyle = '#2c2c3a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-2.4, -6); c.lineTo(2.4, -6); c.fill(); for (const [a, b, k] of [[-6.5, 4.5, '#c8861a'], [-2, 5, '#f2b63a'], [3, 3.5, '#ffd97a']]) { c.fillStyle = k; c.fillRect(a, -72, b, 56); } c.fillStyle = '#b8c0cc'; c.fillRect(-6.5, -77, 13, 5); c.fillStyle = '#ff8fb0'; c.fillRect(-6.5, -83, 13, 6); c.restore(); }
// voltas de elástico em torno do rival: metade passa por trás, metade pela frente
function voltas(t, X, frente) {
  const n = Math.min(6, (t - 18) / 6.6) * (t > 100 ? 1 - (t - 100) / 16 : 1), alt = luta.final.o.F.alt, r = t < 58 ? 20 : 16;
  for (let i = 0; i < n; i++) { const y0 = CHAO - alt * .2 - i * alt * .115, fim = i + 1 > n ? n - i : 1; for (let x = -r; x < -r + r * 2 * fim; x++) { const y = y0 + Math.sqrt(1 - (x / r) ** 2) * (frente ? 4 : -4) - x * .08; c.fillStyle = '#4a300a'; c.fillRect(X + x | 0, y - 3, 1, 6.5); c.fillStyle = frente ? '#dca52e' : '#8a5e16'; c.fillRect(X + x | 0, y - 2.4, 1, 5); if (frente) { c.fillStyle = '#f6d060'; c.fillRect(X + x | 0, y - 2.4, 1, 1.6); } } }
}
// laço de presente com etiqueta
function lacoPresente(x, y, e, vira = 1) {
  c.save(); c.translate(x, y); c.scale(e * vira, e); for (const d of [-1, 1]) for (const [cor, m] of [['#4a300a', 1.4], ['#dca52e', 0]]) { c.fillStyle = cor; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(d * (12 + m), -19 - m, d * (23 + m), -8); c.quadraticCurveTo(d * (22 + m), 4 + m, 0, 1 + m); c.fill(); c.beginPath(); c.moveTo(0, 0); c.lineTo(d * (10 + m), 13 + m); c.lineTo(d * (4 - m * .4), 15 + m); c.fill(); }
  c.fillStyle = '#f6d060'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 14, -9, 5, 2, d * -.4, 0, 7); c.fill(); } pinta0(0, -1, 5.4, '#4a300a'); pinta0(0, -1, 4.2, '#f0bc40'); c.restore();
}
// vencedor que sai do lugar durante a finalização
function vencedorSolto(f, s, F, X) {
  const { o, t } = luta.final, l = o.x >= f.x ? 1 : -1, v = F.vencedor(Math.min(t, 196), naTela(o.x), l, X); if (v.some) return;
  if (!v.esc) sombra(v.x ?? X, v.dy || 0); sprite(f.corpo, s, v.q, v.x ?? X, CHAO + 1 - (v.dy || 0), f.lado, { rot: v.rot || 0, esc: v.esc || 1 });
}

function janela(x, y, w, h, titulo, linhas) { c.fillStyle = '#14090c'; c.fillRect(x - w / 2, y, w, h); c.fillStyle = '#dfe6ee'; c.fillRect(x - w / 2 + 1, y + 1, w - 2, h - 2); c.fillStyle = '#2467c0'; c.fillRect(x - w / 2 + 1, y + 1, w - 2, 9); texto(titulo, x - w / 2 + 4, y + 3, '#ffffff', 'left', 5, null); linhas.forEach((s, k) => texto(s, x, y + 14 + k * 9, '#14090c', 'center', 6, null)); }

function desenhaAlvo() {
  const { o, w, t, id } = luta.final, l = o.x >= w.x ? 1 : -1, X = naTela(o.x), s = o.skin;
  if (luta.fase !== 'final' && FINAIS[id].alvo(196, X, l).some) return;
  const e = FINAIS[id].alvo(Math.min(t, 196), X, l); if (e.some) return;
  const x = X + (e.dx || 0), y = CHAO + 1 - (e.dy || 0); if (x < -90 || x > L + 90) return;
  sombra(x, e.dy || 0);
  if (e.apaga !== undefined) { const topo = y - (LUT[o.corpo][e.q ?? Q.apanha][3] / 2 + 4) * (1 - e.apaga); c.save(); c.beginPath(); c.rect(x - 90, topo, 180, y - topo + 4); c.clip(); sprite(o.corpo, s, e.q ?? Q.apanha, x, y, o.lado, { esboco: true }); return c.restore(); }      // apagado de cima para baixo
  if (!e.fatia) return sprite(o.corpo, s, e.q ?? Q.apanha, x, y, o.lado, { rot: e.rot || 0, sy: e.sy || 1, branco: e.branco, carvao: e.preto, esboco: e.esboco, sx: e.sx ?? 1, esc: e.esc || 1 }) || e.gelo && gelo(o.corpo, s, e.q ?? Q.apanha, x, y, o.lado, 0, 1, e.esc || 1);
  const [sx, sY, W, h, ax] = LUT[o.corpo][Q.apanha], img = IMG[arquivo(o.corpo, s)]; if (!img) return;                     // sprite se desfazendo em tiras
  for (let k = 0; k < h; k += 6) { if (acaso(k) * 28 < e.fatia - 6) continue; c.save(); c.translate(meio(x + (acaso(k + quadro % 5) - .5) * e.fatia * 3), y); c.scale(o.lado * .5, .5); c.drawImage(img, sx, sY + k, W, Math.min(6, h - k), -Math.round(ax), k - h, W, Math.min(6, h - k)); c.restore(); }
}
