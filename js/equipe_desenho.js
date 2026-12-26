// =====================================================================
//  EQUIPES NA TELA: parceiros no placar, faixa do golpe combinado
//  e as magias que giram em volta da magia gigante.
// =====================================================================

// retrato, vida e "pronto para ajudar" de quem está no banco
function placarTime(f, x, e) {
  const { lut } = luta.times[f.k], i = lut.indexOf(f), fila = [...lut.slice(i + 1), ...lut.slice(0, i)], W = 66;
  fila.forEach((p, k) => {
    const X = e ? x + k * (W + 5) : x + LARGB - W - k * (W + 5), y = 33, morto = p.vida <= 0, rx = e ? X : X + W - 14, bx = e ? X + 17 : X, bw = W - 17, v = p.vida / VIDA * bw, cura = p.cura / VIDA * bw;
    c.fillStyle = '#14090c'; c.fillRect(rx - 1.5, y - 1.5, 17, 17); c.fillStyle = p.fora && !morto ? '#8affc8' : '#c9a86a'; c.fillRect(rx - 1, y - 1, 16, 16); c.fillStyle = e ? '#5a2a1c' : '#1c3a5a'; c.fillRect(rx, y, 14, 14); rosto(p.corpo, p.skin, rx, y, 14, e ? 1 : -1);
    if (morto) { c.fillStyle = '#0a0610c0'; c.fillRect(rx, y, 14, 14); texto('X', rx + 7.5, y + 2.5, '#ff5a3d', 'center', 9); }
    c.fillStyle = '#14090c'; c.fillRect(bx - 1.5, y - .5, bw + 3, 7); c.fillStyle = '#3a0d16'; c.fillRect(bx, y + 1, bw, 4);
    c.fillStyle = '#b8323e'; c.fillRect(e ? bx + bw - v - cura : bx, y + 1, v + cura, 4); c.fillStyle = '#ffc83a'; c.fillRect(e ? bx + bw - v : bx, y + 1, v, 4); c.fillStyle = '#fff3b0'; c.fillRect(e ? bx + bw - v : bx, y + 1, v, 1);
    if (!morto && luta.regra !== 'fila') { const r = p.fora ? 0 : 1 - p.recarga / ESPERA_AJUDA; c.fillStyle = '#14090c'; c.fillRect(bx - 1.5, y + 8, bw + 3, 4); c.fillStyle = r >= 1 ? '#5affb0' : '#4a5a78'; c.fillRect(e ? bx + bw - bw * r : bx, y + 9, bw * r, 2); }
  });
}

// golpe combinado: a tela se divide entre quem vai atacar
function faixaJunto(f) {
  const J = luta, S = f.sup, G = f.k ? [...S.gente].reverse() : S.gente, n = G.length, t = 78 - J.gelo, sai = J.gelo < 8 ? 1 - J.gelo / 8 : 0, w = L / n, inc = 26, y0 = 34, y1 = 172;
  c.fillStyle = `rgba(6,2,14,${Math.min(.75, t * .08) * (1 - sai)})`; c.fillRect(0, 0, L, A);
  G.forEach((p, k) => {
    const u = seda((t - k * 5) / 10) * (1 - sai), dy = (1 - u) * (k % 2 ? 190 : -190), a = k * w, b = a + w, d = p === f || f.sup.jeito !== 'cerco' ? (f.k ? -1 : 1) : (f.k ? 1 : -1);
    c.save(); c.translate(0, dy); c.beginPath(); c.moveTo(k ? a + inc / 2 : -9, y0); c.lineTo(k < n - 1 ? b + inc / 2 : L + 9, y0); c.lineTo(k < n - 1 ? b - inc / 2 : L + 9, y1); c.lineTo(k ? a - inc / 2 : -9, y1); c.closePath(); c.clip();
    c.fillStyle = '#0a0614'; c.fillRect(a - 40, y0, w + 80, y1 - y0); c.globalAlpha = .62; c.fillStyle = p.F.cor; c.fillRect(a - 40, y0, w + 80, y1 - y0); c.globalAlpha = 1;
    for (let q = 0; q < 16; q++) { const x = (acaso(q + k * 30) * 500 + t * (12 + acaso(q + 5) * 20)) % 500 - 80; c.fillStyle = q % 3 ? '#ffffff40' : '#0a061450'; c.fillRect(d > 0 ? x : L - x, y0 + acaso(q + 40 + k * 9) * (y1 - y0), 50 + acaso(q + 8) * 70, q % 4 ? 1 : 2); }
    const g = c.createLinearGradient(0, y0 + 60, 0, y1); g.addColorStop(0, '#0a061400'); g.addColorStop(1, '#0a0614e0');
    figura(p.corpo, p.skin, a + w / 2 - d * (10 - t * .22), y0 - 4 + GRD[p.corpo][1] * .74, .74, d); c.fillStyle = g; c.fillRect(a - 40, y0, w + 80, y1 - y0); c.restore();
  });
  if (!sai && t > 14) { c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-9, y0); c.lineTo(L + 9, y0); c.moveTo(-9, y1); c.lineTo(L + 9, y1); for (let k = 1; k < n; k++) { c.moveTo(k * w + inc / 2, y0); c.lineTo(k * w - inc / 2, y1); } c.stroke(); }
  if (t > 18 && !sai) {
    const e = Math.max(1, 2.6 - (t - 18) * .2), l = S.linhas, maior = Math.max(...l.map(s => s.length)), tam = Math.min(20, 372 / maior); c.save(); c.translate(L / 2, 150); c.scale(e, e); c.globalAlpha = Math.min(1, (t - 18) / 5);
    l.forEach((s, k) => textao(s, 0, (k - l.length + .5) * (tam + 3), tam)); c.restore(); if (t > 24) texto(n > 2 ? 'GOLPE TRIPLO' : 'GOLPE COMBINADO', L / 2, 150 - (l.length - .5) * (tam + 3) - 10, '#ffe6a0', 'center', 6);
  }
}

// as magias dos parceiros giram em volta da principal
function desenhaOrbita(m) {
  const x = naTela(m.x), y = CHAO - m.y, n = m.orbita.length;
  m.orbita.forEach((id, k) => { for (let v = 0; v < 2; v++) { const a = m.t * .17 + (k / n + v) * Math.PI; grande(id, quadroMagia(id, m.t), x + Math.cos(a) * (m.w + 16), y + Math.sin(a) * (m.h * .5 + 16), 1.05, m.lado, m.cai ? a : 0); } });
}
