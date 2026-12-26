// =====================================================================
//  ESCOLHA: montar a equipe e escolher os lutadores.
//  A grade de retratos se arruma sozinha quando entra gente nova.
// =====================================================================
const TOTAL = NORMAIS.length, DADO = -2;                                          // DADO: quadro que sorteia um lutador

// Testa várias quantidades de colunas e linhas e fica com a que deixa os retratos maiores.
// O secreto fica sempre no meio da última linha, com um dado em cada ponta. Ela não pode encostar nos quadrinhos de poderes
const GRADE = (() => {
  const VAO = 3, topo = 20, larg = 206, alt = 143, PROP = 78 / 64; let melhor;                       // PROP: os retratos têm 64x78, então nada é cortado
  for (let col = 4; col < 10; col++) for (let lin = 2; lin < 5; lin++) for (const vaga of [0, 1]) {
    const ultima = TOTAL + vaga - (lin - 1) * col + 3; if (ultima < 3 || ultima > col || ultima % 2 === 0) continue;
    const w = Math.floor(2 * Math.min((larg + VAO) / col - VAO, ((alt + VAO) / lin - VAO) / PROP)) / 2; if (ultima * (w + VAO) > 152) continue;
    if (!melhor || w - vaga * .5 > melhor.nota) melhor = { nota: w - vaga * .5, col, lin, ultima, w, h: Math.round(w * PROP), VAO, topo };
  }
  return melhor;
})();
const CELULAS = [];                                                               // { n, x, y (canto), lin }. n = -1: vaga para quem ainda vai chegar. n = DADO: sorteio
for (let lin = 0, k = 0; lin < GRADE.lin; lin++) {
  const { w, h, VAO, topo } = GRADE, fim = lin === GRADE.lin - 1, q = fim ? GRADE.ultima : GRADE.col;
  for (let i = 0; i < q; i++) CELULAS.push({ n: fim && i === q >> 1 ? SECRETO : fim && (i === 0 || i === q - 1) ? DADO : k < TOTAL ? NORMAIS[k++] : -1, lin, x: L / 2 - (q * (w + VAO) - VAO) / 2 + i * (w + VAO), y: topo + lin * (h + VAO) });
}
const celulaDe = n => CELULAS.findIndex(C => C.n === n);
const CURINGA = { id: '', nome: 'SORTEIO', apelido: 'QUEM SERÁ?', cor: '#ffc84a' };                       // no lugar dos dados do lutador quando o cursor está no dado
// o dado de sprites/botoes.png, com k = quadro (0 parado, os outros rolando) e t = tamanho na tela
function desenhaDado(x, y, t, k = 0) { const F = IMG.botoes; if (!F) return texto('?', x + .5, y - t * .3, '#ffffff', 'center', t * .6); const p = F.width / 432; c.drawImage(F, (168 + (k & 3) * 40) * p, 48 * p, 40 * p, 40 * p, x - t / 2, y - t / 2, t, t); }
// retrato inteiro da seleção, com o fundo na cor do lutador
function retrato(n, x, y, w, h) {
  c.fillStyle = '#2b3440'; c.fillRect(x, y, w, h); c.fillStyle = '#1a2028'; c.fillRect(x, y + h / 2, w, h / 2); c.save(); c.globalAlpha *= .26; c.fillStyle = ELENCO[n].cor; c.fillRect(x, y, w, h); c.restore();
  if (IMG.mini) c.drawImage(IMG.mini, n * 64, 0, 64, 78, x, y, w, h);
}
function moldura(x, y, w, h, cor, e = 1) { c.fillStyle = '#08060c'; c.fillRect(x - e - .5, y - e - .5, w + e * 2 + 1, h + e * 2 + 1); c.fillStyle = cor; c.fillRect(x - e, y - e, w + e * 2, h + e * 2); }

// poderes que aparecem embaixo do lutador, com foto tirada do próprio jogo (sprites/golpes.png)
const PODERES = [['MAGIA', 'MAGIA', '#7fd4ff'], ['GANCHO', 'GANCHO', '#8af0a0'], ['SUPER', 'SUPER', '#c9a4ff'], ['FINAL', 'FINALIZAÇÃO', '#ff9090']];
const nomeDoPoder = (F, k) => [F.magia.nome, F.sobe, F.super.nome, FINAIS[F.id].nome][k].toUpperCase();
const QP = { w: 26, h: 19, y: 136, passo: 29, x: q => q ? L - 121 : 8 };
function quadrinhos(n, q, aceso) {
  PODERES.forEach(([rotulo, , cor], k) => {
    const x = QP.x(q) + k * QP.passo, on = k === aceso; c.fillStyle = '#08060c'; c.fillRect(x - 2, QP.y - 2, QP.w + 4, QP.h + 4); c.fillStyle = on ? cor : '#8a6a2a'; c.fillRect(x - 1, QP.y - 1, QP.w + 2, QP.h + 2); c.fillStyle = '#15161c'; c.fillRect(x, QP.y, QP.w, QP.h);
    if (IMG.golpes) { c.imageSmoothingEnabled = true; c.drawImage(IMG.golpes, k * 104, n * 76, 104, 76, x, QP.y, QP.w, QP.h); c.imageSmoothingEnabled = false; }
    if (!on) { c.fillStyle = '#0a061030'; c.fillRect(x, QP.y, QP.w, QP.h); }
    texto(rotulo, x + QP.w / 2 + .5, QP.y + QP.h + 3, on ? cor : '#a89878', 'center', 4);
  });
}
// notas de 0 a 1 para as barrinhas, tiradas dos números de verdade
const ATRIBUTOS = (() => { const v = NORMAIS.map(n => { const F = ELENCO[n]; return [F.forca * (GOLPES.chute.dano + F.magia.dano), F.vel, F.defesa, LUT[F.id][Q.chute][5]]; }), r = [0, 1, 2, 3].map(k => [Math.min(...v.map(q => q[k])), Math.max(...v.map(q => q[k]))]); return v.map(q => q.map((x, k) => .3 + .7 * (x - r[k][0]) / Math.max(.001, r[k][1] - r[k][0]))); })();
function cadeado(x, y) { c.fillStyle = '#ffd24a'; c.fillRect(x - 5 | 0, y - 1, 10, 8); c.fillStyle = '#a8741a'; c.fillRect(x - 5 | 0, y + 5, 10, 2); c.strokeStyle = '#d8d0e0'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y - 1, 3.2, Math.PI, 0); c.stroke(); c.fillStyle = '#14090c'; c.fillRect(x - .5, y + 1, 1.5, 3); }

// ---------------------------------------------------------------- dois jogadores: cada aparelho escolhe o seu lado
TELAS.lados = {
  musica: 'selecao', todos: true,                                                 // todos: recebe também o aparelho que está de fora
  entra(d) {
    this.d = d; doisJog = true; luta = null; T = null; this.t = 0; this.erro = 0; this.x = {};
    poe(el('button.item.sel.pequeno.seguir', [el('span.nome', 'SEGUIR')], { type: 'button', onclick: () => this.segue() }), el('div.pe.solto.centro', ajuda(['← →', 'cada um muda o seu'], [tOk(), 'seguir'], [tVolta(), 'voltar'])));
  },
  // [nome do aparelho, título, detalhe]
  aparelhos() {
    const t = k => { const T = OPC.teclas[k], n = (...a) => a.map(x => nomeTecla(T[x])).join(' '); return n('cima', 'esq', 'baixo', 'dir') + ' + ' + n('soco', 'chute', 'magia'); };
    return [...(ehToque() ? [['tq', 'BOTÕES NA TELA', 'NESTE APARELHO']] : []), ...(ehToque() && !teclou ? [] : [['t0', 'TECLADO, ESQUERDA', t(0)], ['t1', 'TECLADO, DIREITA', t(1)]]), ...controles().slice(0, 4).map((p, k) => ['p' + p.index, 'CONTROLE ' + (k + 1), nomePad(p).toUpperCase().replace(/ (WIRELESS )?(CONTROLLER|GAMEPAD)$/, '').slice(0, 24)])];
  },
  falta() { const D = this.aparelhos(); return [0, 1].find(j => !D.some(([d]) => donoDe(d) === j)); },
  segue() { if (this.falta() !== undefined) { this.erro = 24; return toca('erro'); } for (const [d] of this.aparelhos()) DONO[d] = donoDe(d); toca('escolhe'); vai('selecao', this.d); },         // a escolha fica guardada
  muda(d, j) { if (donoDe(d) !== j) { DONO[d] = j; toca('mexe'); } },
  tecla(a, j, d) {
    if (a === 'ok' || a === 'soco') return this.segue(); if (a === 'volta' || a === 'pausa') { toca('volta'); return vai(this.d.time ? 'equipes' : 'menu'); }
    if ((a === 'esq' || a === 'dir') && d) { const ordem = [0, -1, 1]; this.muda(d, ordem[limita(ordem.indexOf(donoDe(d)) + (a === 'dir' ? 1 : -1), 0, 2)]); }
  },
  linha(n) { const alt = Math.min(30, 128 / n); return { alt, y: k => 44 + k * alt }; },
  ponteiro(x, y, tipo) { if (tipo !== 'clica') return; const D = this.aparelhos(), { alt } = this.linha(D.length), k = Math.floor((y - 44) / alt); if (D[k]) this.muda(D[k][0], x < 136 ? 0 : x > 264 ? 1 : -1); },
  passo() { this.t++; if (this.erro) this.erro--; },
  icone(d, x, y, cor) {
    c.fillStyle = cor;
    if (d[0] === 't' && d !== 'tq') { c.fillRect(x, y, 17, 10); c.fillStyle = '#14090c'; for (let k = 0; k < 10; k++) c.fillRect(x + 2 + k % 5 * 3, y + 2 + (k / 5 | 0) * 3, 1, 1); c.fillRect(x + 4, y + 7, 9, 1); }
    else if (d === 'tq') { c.fillRect(x + 1, y, 15, 10); c.fillStyle = '#14090c'; c.fillRect(x + 3, y + 1, 11, 8); c.fillStyle = cor; c.fillRect(x + 5, y + 4, 3, 1); c.fillRect(x + 6, y + 3, 1, 3); c.fillRect(x + 11, y + 4, 2, 2); }
    else { c.fillRect(x + 2, y + 1, 13, 6); c.fillRect(x, y + 3, 4, 7); c.fillRect(x + 13, y + 3, 4, 7); c.fillStyle = '#14090c'; c.fillRect(x + 4, y + 3, 1, 3); c.fillRect(x + 3, y + 4, 3, 1); c.fillRect(x + 11, y + 3, 1, 1); c.fillRect(x + 12, y + 4, 1, 1); c.fillRect(x + 10, y + 4, 1, 1); c.fillRect(x + 11, y + 5, 1, 1); }
  },
  desenha() {
    fundoMenu('#b8923e', '#0e0b12'); texto('QUEM JOGA COM O QUÊ?', L / 2, 9, '#ffffff', 'center', 10); const COL = [72, 328], CORES = ['#ff9a4a', '#6fd0ff'], D = this.aparelhos(), { alt, y } = this.linha(D.length), falta = this.falta();
    for (const [X, nome, cor] of [[COL[0], 'JOGADOR 1', CORES[0]], [200, 'FICA DE FORA', '#8a7a98'], [COL[1], 'JOGADOR 2', CORES[1]]]) { c.fillStyle = cor + '1c'; c.fillRect(X - 62, 26, 124, 148); c.fillStyle = cor; c.fillRect(X - 62, 26, 124, 1); texto(nome, X, 31, cor, 'center', 6); }
    D.forEach(([d, nome, detalhe], k) => {
      const j = donoDe(d), alvo = j < 0 ? 200 : COL[j], x = this.x[d] = Math.abs(alvo - (this.x[d] ?? alvo)) < .6 ? alvo : (this.x[d] ?? alvo) + (alvo - this.x[d]) * .28, Y = y(k) + 1, h = Math.min(24, alt - 3), cor = j < 0 ? '#6a5a78' : CORES[j];
      const p = d[0] === 'p' && controles().find(p => p.index === +d[1]), viva = p ? Object.values(apertados(p)).some(Boolean) : d[0] === 't' && d !== 'tq' && Object.values(OPC.teclas[d[1]]).some(t => apertadas.has(t));
      c.fillStyle = '#ffffff18'; c.fillRect(COL[0], Y + h / 2, COL[1] - COL[0], 1);
      c.fillStyle = '#08060c'; c.fillRect(x - 60, Y - 1, 120, h + 2); c.fillStyle = viva ? '#ffffff' : cor; c.fillRect(x - 59, Y, 118, h); c.fillStyle = '#171022'; c.fillRect(x - 58, Y + 1, 116, h - 2);
      this.icone(d, x - 54 | 0, Y + h / 2 - 5 | 0, j < 0 ? '#8a7a98' : cor); texto(nome, x - 32, Y + h / 2 - 7, j < 0 ? '#a898b8' : '#ffffff', 'left', 5); texto(detalhe, x - 32, Y + h / 2 + 1, '#c8b898', 'left', Math.min(4.5, 87 / Math.max(1, detalhe.length)));
      const o = quadro % 40 < 20 ? 0 : 1; if (j !== 0) texto('<', x - 65 - o, Y + h / 2 - 4, '#ffd24a', 'center', 7); if (j !== 1) texto('>', x + 65 + o, Y + h / 2 - 4, '#ffd24a', 'center', 7);
    });
    const s = falta === undefined ? (controles().length ? 'TUDO CERTO' : 'TEM UM CONTROLE? LIGUE E APERTE UM BOTÃO NELE') : ehToque() && falta === 1 && !controles().length ? 'LIGUE UM CONTROLE NO CELULAR PARA O JOGADOR 2' : `FALTA ALGUÉM COM O JOGADOR ${falta + 1}`;
    texto(s, L / 2 + (this.erro ? (this.erro % 4 < 2 ? 1.5 : -1.5) : 0), 179, falta === undefined ? '#c8b898' : this.erro ? '#ff7a6a' : '#ffd24a', 'center', 5);
  },
};

// ---------------------------------------------------------------- montar a equipe: tamanho, rival e regra
const RIVAIS = [['sorteio', 'CPU, sorteado'], ['escolhe', 'CPU, eu escolho'], ['dois', 'Jogador 2'], ['treino', 'Boneco de treino']], REGRAS = [['troca', 'Troca livre'], ['fila', 'Um por vez']];
const volta2Selecao = cfg => vai('selecao', { modo: cfg.modo, time: cfg.time });          // volta a escolher sem perder o jeito da luta
TELAS.equipes = {
  musica: 'selecao',
  entra() {
    doisJog = false; luta = null; T = null; this.t = 0; const o = OPC.equipe; this.chama(); const desc = el('p.desc'), roda = (lista, k, d) => { o[k] = lista[gira(lista.findIndex(x => x[0] === o[k]), d, lista.length)][0]; salva(); mostra(); }, nome = (lista, v) => lista.find(x => x[0] === v)[1];
    const itens = [
      { nome: 'TAMANHO', desc: () => o.tam === 2 ? 'Dois lutadores de cada lado.' : 'Três lutadores de cada lado.', valor: () => o.tam === 2 ? 'Dupla' : 'Trio', muda: () => { o.tam = 5 - o.tam; this.t = 0; this.chama(); salva(); mostra(); } },
      { nome: 'RIVAL', desc: () => ({ sorteio: 'A CPU monta um time na hora.', escolhe: 'Você escolhe os dois times.', dois: 'Cada um monta o seu time.', treino: 'Para aprender ajuda, troca e golpe combinado.' })[o.rival], valor: () => nome(RIVAIS, o.rival), muda: d => roda(RIVAIS, 'rival', d) },
      { nome: 'REGRA', desc: () => o.regra === 'troca' ? 'Chame o parceiro para bater ou troque no meio da luta.' : 'O próximo só entra quando o anterior cai.', valor: () => nome(REGRAS, o.regra), muda: d => roda(REGRAS, 'regra', d) },
      { nome: 'ESCOLHER O TIME', desc: () => 'Baixo + super com duas barras: golpe combinado.', faz: () => vai(o.rival === 'dois' ? 'lados' : 'selecao', { modo: { dois: 'dois', treino: 'treino' }[o.rival] || 'cpu', time: { ...o } }) },
    ];
    const mostra = () => { desc.textContent = itens[this.m?.n ?? 3].desc(); this.teclas.replaceChildren(...[o.regra === 'troca' && ['ajuda', 'chamar parceiro'], o.regra === 'troca' && ['troca', 'trocar de lutador'], ['super', 'golpe combinado']].filter(Boolean).map(([a, s]) => el('p', [el('kbd', (a === 'super' ? '↓ + ' : '') + nomeBotao(0, a)), document.createTextNode(' ' + s)]))); };
    this.teclas = el('div.manual'); this.m = criaMenu(itens, { classe: 'principal.equipe', inicial: 3, volta: () => vai('menu'), foco: it => desc.textContent = it.desc() }); mostra();
    poe(el('p.sobe.equipe', 'DUPLA OU TRIO'), el('h2.equipe', 'EQUIPES'), this.m.raiz, this.teclas, el('div.pe.solto', [desc, ajuda(['Setas', 'mudar'], [tOk(), 'seguir'], [tVolta(), 'voltar'])]));
  },
  chama() { const ids = timeDeTurma(OPC.equipe.tam, this.exemplo?.ids) || timeDeTurma(OPC.equipe.tam), G = golpeDoTime(ids.map(id => ({ F: ELENCO[QUEM[id]] }))); this.exemplo = { ids, nome: turmaDe(ids).nome, golpe: G.linhas[0] };                // time que aparece do lado
    for (const id of ids) carrega('g_' + arquivo(id, 0)).catch(() => {}); },
  passo() { if (++this.t > 260) { this.t = 0; this.chama(); } }, tecla(a) { this.m.tecla(a); },
  desenha() {
    const X = this.exemplo, F = X.ids.map(id => ELENCO[QUEM[id]]), n = F.length; fundoMenu(F[0].cor);
    F.forEach((f, k) => { const w = 210 / n, a = 190 + k * w, u = seda((this.t - k * 5) / 18); c.save(); c.beginPath(); c.moveTo(a + 34, 0); c.lineTo(a + w + 34, 0); c.lineTo(a + w - 34, A); c.lineTo(a - 34, A); c.clip(); c.globalAlpha = .62 * u; c.fillStyle = f.cor; c.fillRect(100, 0, L, A); c.globalAlpha = 1; luz(a + w / 2, 90, 90, f.cor + '55'); figura(f.id, 0, a + w / 2 + (1 - u) * 50, 20 + GRD[f.id][1] * .62, .62, -1, { alfa: u }); c.restore(); });
    c.fillStyle = '#0c0612'; for (let k = 0; k <= n; k++) { const a = 190 + k * 210 / n; c.beginPath(); c.moveTo(a + 33, 0); c.lineTo(a + 36, 0); c.lineTo(a - 32, A); c.lineTo(a - 35, A); c.fill(); }
    let g = c.createLinearGradient(0, 130, 0, 200); g.addColorStop(0, '#0c061200'); g.addColorStop(1, '#0c0612f0'); c.fillStyle = g; c.fillRect(0, 130, L, A); g = c.createLinearGradient(120, 0, 236, 0); g.addColorStop(0, '#0c0612f4'); g.addColorStop(1, '#0c061200'); c.fillStyle = g; c.fillRect(0, 0, 240, A);
    texto(X.nome, 392, 174, '#ffffff', 'right', 10); texto('GOLPE: ' + X.golpe, 392, 188, '#ffe6a0', 'right', 5.5);
  },
};

// ---------------------------------------------------------------- escolha dos lutadores
// Sem equipe é a mesma tela com time de um. eq[lado] = quem já foi confirmado
TELAS.selecao = {
  musica: 'selecao', c: [celulaDe(NORMAIS[0]), celulaDe(NORMAIS[1])], s: [0, 0], tp: [0, 0], cp: [-1, -1], gira: [null, null], doDado: [-1, -1],          // gira = sorteio acontecendo, doDado = de qual dado veio o escolhido
  entra({ modo, time, online }) {
    this.modo = modo; this.time = time; this.online = online; this.tam = time ? time.tam : 1; this.eq = [[], []]; this.sorteia = ['sorteio', 'treino'].includes(time?.rival); this.ts = 0;
    doisJog = modo === 'dois'; this.dois = modo !== 'torneio' && modo !== 'sobrevivencia'; this.etapa = [0, 0]; this.t = 0; this.erro = 0; this.s = [0, 0]; this.gira = [null, null]; this.doDado = [-1, -1];
    carrega('golpes').catch(() => {}); carrega('botoes').catch(() => {}); for (const n of NORMAIS) carrega('g_' + arquivo(ELENCO[n].id, 0)).catch(() => {}); if (PROG.secreto) carregaLutador(SECRETO, 0).catch(() => {});
    poe(this.dica = el('div.pe.solto.centro')); this.explica(); if (online) { if (REDE.guardado) this.recebe(REDE.guardado); REDE.guardado = null; this.mostraAoRival(); }
  },
  // online: cada lado mexe só no seu lutador e conta para o outro como ficou
  mostraAoRival() { const q = REDE.eu; REDE.diz({ t: 'sel', c: this.c[q], s: this.s[q], e: this.etapa[q], eq: this.eq[q] }); },
  recebe(m) {
    const q = 1 - REDE.eu, n = CELULAS[m.c]?.n, dado = n === DADO; if (!(n >= 0 || dado) || !Array.isArray(m.eq) || m.eq.length > this.tam) return; const som = m.e !== this.etapa[q] || m.eq.length !== this.eq[q].length ? 'escolhe' : m.c !== this.c[q] || m.s !== this.s[q] ? 'mexe' : '';
    this.c[q] = m.c; this.s[q] = dado ? 0 : limita(m.s | 0, 0, SKINS[ELENCO[n].id].length - 1); this.etapa[q] = limita(m.e | 0, 0, dado && m.eq.length < this.tam ? 0 : 2); this.eq[q] = m.eq.filter(x => ELENCO[x?.n]).map(x => ({ n: x.n, skin: limita(x.skin | 0, 0, SKINS[ELENCO[x.n].id].length - 1) })); if (som) toca(som); if (!dado && (this.s[q] || ELENCO[n].secreto)) carregaLutador(n, this.s[q]).catch(() => {});
    if (this.etapa[0] === 2 && this.etapa[1] === 2) setTimeout(() => this.pronto(), 420);
  },
  mostra2() { return this.dois && (this.modo === 'dois' || this.etapa[0] === 2); },                          // o segundo só aparece na vez dele
  // quem está escolhendo com este controle? sozinho, a mesma pessoa escolhe os dois
  quem(j) { return this.modo === 'dois' ? j : this.etapa[0] < 2 ? 0 : 1; },
  explica() { if (this.sorteia && this.etapa[0] === 2) return this.dica.replaceChildren(); const j = this.online ? REDE.eu : this.modo === 'dois' ? 0 : this.quem(0), e = this.etapa[j]; this.dica.replaceChildren(e === 1 ? ajuda(['Setas', 'trocar a roupa'], [tOk(), 'confirmar'], [tVolta(), this.doDado[j] < 0 ? 'voltar' : 'sortear outro']) : ajuda(['Setas', 'escolher'], [tOk(), this.noDado(j) ? 'sortear' : 'confirmar'], [tVolta(), 'voltar'])); },
  noDado(q) { return CELULAS[this.c[q]].n === DADO; },
  // vizinho na grade. xAntes lembra a coluna, para descer e subir voltar ao mesmo lugar
  vizinho(k, a) {
    const C = CELULAS[k], R = GRADE.lin, linha = l => CELULAS.map((D, i) => ({ ...D, i })).filter(D => D.lin === l && D.n !== -1);
    if (a === 'esq' || a === 'dir') { const l = linha(C.lin), i = l.findIndex(D => D.i === k); this.xAntes = undefined; return l[gira(i, a === 'dir' ? 1 : -1, l.length)].i; }
    const x = this.xAntes ??= C.x + .1; return linha(gira(C.lin, a === 'baixo' ? 1 : -1, R)).reduce((m, D) => Math.abs(D.x - x) < Math.abs(m.x - x) ? D : m).i;
  },
  tecla(a, j = 0) { this.mexe(a, j); if (this.online && REDE.on) this.mostraAoRival(); },
  mexe(a, j) {
    if (a === 'volta' || a === 'pausa') return this.volta(j);
    const q = this.quem(j); if (this.etapa[q] === 2 || this.gira[q] || this.sorteia && q === 1) return;
    if (this.etapa[q] === 0) {
      if (['esq', 'dir', 'cima', 'baixo'].includes(a)) { const n = this.vizinho(this.c[q], a); if (n !== this.c[q]) { const era = this.noDado(q); this.c[q] = n; this.s[q] = 0; toca('mexe'); if (era !== this.noDado(q)) this.explica(); } }
      if (a === 'ok' || a === 'soco') this.confirma(q);
    } else {
      const n = CELULAS[this.c[q]].n, qt = SKINS[ELENCO[n].id].length;
      if (a === 'dir' || a === 'esq') { if (qt > 1) { this.s[q] = gira(this.s[q], a === 'dir' ? 1 : -1, qt); toca('mexe'); carregaLutador(n, this.s[q]).catch(() => {}); } else toca('erro'); }
      if (a === 'ok' || a === 'soco') this.confirma(q);
    }
  },
  noTime(q, n) { return this.eq[q].some(m => m.n === n); },
  // sorteio: o cursor pula de retrato em retrato, cada vez mais devagar, até parar em quem saiu
  rola(q) {
    const livres = CELULAS.map((C, k) => k).filter(k => CELULAS[k].n >= 0 && liberado(CELULAS[k].n) && !this.noTime(q, CELULAS[k].n)), k = sorteio(livres), s = Math.random() * 3 | 0;
    this.doDado[q] = this.c[q]; this.xAntes = undefined; this.gira[q] = { livres, k, s, t: 0, espera: 0, n: 0, pulos: OPC.calmo ? 0 : 10 }; toca('escolhe'); carregaLutador(CELULAS[k].n, s).catch(() => {});
  },
  passoDado(q) {
    const G = this.gira[q]; if (G.t++ < G.espera) return; G.t = 0;
    if (G.n++ < G.pulos) { let k; do k = sorteio(G.livres); while (k === this.c[q] && G.livres.length > 1); this.c[q] = k; G.espera = 2 + (G.n * G.n * .1 | 0); toca('mexe'); }
    else { this.gira[q] = null; this.c[q] = G.k; this.s[q] = G.s; this.escolhido(q); }
    if (this.online && REDE.on) this.mostraAoRival();
  },
  // saiu do retrato para a roupa
  escolhido(q) { const { nome, id } = ELENCO[CELULAS[this.c[q]].n]; this.etapa[q] = 1; toca('escolhe'); narra(nome.toLowerCase()); for (const k of [1, 2]) carrega('g_' + arquivo(id, k)).catch(() => {}); this.explica(); },
  confirma(q) {
    const n = CELULAS[this.c[q]].n; if (this.gira[q]) return; if (n === DADO && this.etapa[q] === 0) return this.rola(q);
    if (this.etapa[q] === 0) { if (n < 0 || !liberado(n) || this.noTime(q, n)) { this.erro = 24; return toca('erro'); } this.doDado[q] = -1; return this.escolhido(q); }
    if (!skinLiberada(n, this.s[q])) { this.erro = 24; return toca('erro'); }
    this.eq[q].push({ n, skin: this.s[q] }); const cheio = this.eq[q].length === this.tam; this.etapa[q] = cheio ? 2 : 0; if (!cheio && this.doDado[q] >= 0) { this.c[q] = this.doDado[q]; this.s[q] = 0; } toca('ok'); this.explica();       // no time, o cursor volta para o dado
    if (cheio && this.time) toca('forte');
    if (this.etapa[0] === 2 && (!this.dois || this.etapa[1] === 2)) setTimeout(() => this.pronto(), 420);
  },
  // desfaz um passo: roupa, lutador anterior do time, ou volta de tela
  volta(j) {
    if (this.sorteia && this.etapa[0] === 2) return; const q = this.modo === 'dois' ? j : this.etapa[0] === 2 && (this.etapa[1] || this.gira[1] || this.eq[1].length) ? 1 : 0; toca('volta');
    if (this.gira[q] || this.etapa[q] === 1) { this.gira[q] = null; this.etapa[q] = 0; if (this.doDado[q] >= 0) { this.c[q] = this.doDado[q]; this.s[q] = 0; } } else if (this.eq[q].length) { const m = this.eq[q].pop(); this.doDado[q] = -1; this.c[q] = celulaDe(m.n); this.s[q] = m.skin; this.etapa[q] = 1; } else if (this.online) return saiDaSala(); else return vai(this.time ? 'equipes' : 'menu');
    this.explica();
  },
  pronto() {
    if (this.online && REDE.eu) return;                                              // online, quem criou a sala é que leva os dois adiante
    if (nomeTela !== 'selecao' || trocando || this.etapa[0] !== 2 || this.dois && this.etapa[1] !== 2) return;             // voltou atrás no último instante
    const [E0, E1] = this.eq, a = E0[0], b = E1[0];
    if (this.modo === 'torneio') return comecaTorneio(a);
    if (this.modo === 'sobrevivencia') return comecaSobrevivencia(a);
    for (const m of E1) if (E0.some(x => x.n === m.n && x.skin === m.skin) ) m.skin = m.skin === 1 ? 2 : 1;                      // dois iguais: um troca de roupa
    const d = { modo: this.modo, lados: [a, b], ...(this.online && { online: true }), ...(this.time && { time: this.time, equipes: this.eq, regra: this.time.regra, vencer: 1 }) };
    if (this.modo === 'treino') vai('versus', { ...d, palco: 'treino' }); else if (this.online) REDE.leva({ tela: 'palco', d }); else vai('palco', d);
  },
  // time da CPU: metade das vezes é gente da mesma turma
  passoSorteio() {
    const eu = this.eq[0].map(m => m.n), t = ++this.ts; if (t === 1) { const s = ((chance(.5) && timeDeTurma(this.tam, eu.map(n => ELENCO[n].id))) || []).map(id => QUEM[id]); while (s.length < this.tam) { const n = sorteio(NORMAIS); if (!s.includes(n) && !eu.includes(n)) s.push(n); } this.sorte = s; s.forEach(n => carregaLutador(n, 0).catch(() => {})); }
    const k = this.eq[1].length, fim = 26 + k * 22; if (k === this.tam) { if (t > fim + 6) { this.etapa[1] = 2; this.pronto(); } return; }
    if (t < fim) { if (t % 3 === 0) { this.c[1] = celulaDe(sorteio(NORMAIS)); toca('mexe'); } } else { this.c[1] = celulaDe(this.sorte[k]); this.eq[1].push({ n: this.sorte[k], skin: Math.random() * 3 | 0 }); toca('escolhe'); }
  },
  passo() {
    this.t++; if (this.erro) this.erro--; if (this.sorteia && this.etapa[0] === 2 && this.etapa[1] < 2) this.passoSorteio();
    for (const q of [0, 1]) { if (this.gira[q]) this.passoDado(q); if (this.cp[q] !== this.c[q]) { this.cp[q] = this.c[q]; this.tp[q] = 0; } else if (this.tp[q] >= 0) this.tp[q]++; }       // cada poder fica aceso um tempinho
  },
  poder(q) { const t = this.tp[q]; return t < 0 ? -t - 1 : (t / 100 | 0) % 4; },
  vaga(q, k) { return { x: q ? L - 27 : 7, y: 34 + k * 28, w: 20, h: 24 }; },                                  // quadro do lutador k do time q, na borda da tela
  ponteiro(x, y, tipo) {
    for (const q of [0, 1]) { const k = Math.floor((x - QP.x(q)) / QP.passo); if (y >= QP.y - 2 && y < QP.y + QP.h + 8 && k >= 0 && k < 4 && (!q || this.mostra2())) { if (this.tp[q] !== -k - 1) { this.tp[q] = -k - 1; if (tipo === 'clica') toca('mexe'); } return; } if (this.tp[q] < 0 && tipo === 'move') this.tp[q] = (-this.tp[q] - 1) * 100; }          // mouse ou dedo em cima de um poder mostra o nome dele
    if (this.online) { const antes = JSON.stringify([this.c, this.s, this.etapa, this.eq]); this.clica(x, y, tipo); if (antes !== JSON.stringify([this.c, this.s, this.etapa, this.eq])) this.mostraAoRival(); } else this.clica(x, y, tipo);
  },
  clica(x, y, tipo) {
    const q = this.online ? REDE.eu : this.modo === 'dois' ? (this.etapa[0] < 2 ? 0 : 1) : this.quem(0), k = CELULAS.findIndex(C => C.n !== -1 && x >= C.x - 1.5 && x < C.x + GRADE.w + 1.5 && y >= C.y - 1.5 && y < C.y + GRADE.h + 1.5); if (this.sorteia && q === 1 || this.gira[q]) return;
    if (this.etapa[q] === 0 && k >= 0) { this.xAntes = undefined; if (this.c[q] !== k) { const era = this.noDado(q); this.c[q] = k; this.s[q] = 0; toca('mexe'); if (era !== this.noDado(q)) this.explica(); if (tipo === 'clica' && ehToque() && !this.noDado(q)) return; } if (tipo === 'clica') this.confirma(q); }
    else if (this.etapa[q] === 1 && tipo === 'clica') { const bx = q ? 334 : 66; if (y > 176 && y < 206 && Math.abs(x - bx) < 66) { if (x < bx - 30) this.tecla('esq', q); else if (x > bx + 30) this.tecla('dir', q); else this.confirma(q); } else if (k >= 0) { this.etapa[q] = 0; if (CELULAS[k].n === DADO) { this.c[q] = k; this.explica(); return this.rola(q); } this.ponteiro(x, y, 'move'); this.explica(); } else if (Math.abs(x - bx) < 66) this.confirma(q); }
  },

  // ---------------- desenho
  celula(C, k, esc = 1, q) {
    const trava = C.n >= 0 && !liberado(C.n), dado = C.n === DADO, secreto = C.n === SECRETO, w = GRADE.w * esc, h = GRADE.h * esc, treme = this.erro && (trava || q !== undefined) ? (this.erro % 4 < 2 ? 1.5 : -1.5) : 0, x = C.x + (GRADE.w - w) / 2 + treme, y = C.y + (GRADE.h - h) / 2;
    const d = [0, 1].find(p => (this.modo === 'dois' || p === this.quem(0)) && this.etapa[p] === 0 && this.noTime(p, C.n)), verde = C.n >= 0 && this.ligados !== undefined && this.turma(this.ligados, C.n);
    moldura(x, y, w, h, dado ? (quadro % 60 < 30 ? '#ffd86a' : '#e0a83a') : C.n < 0 ? '#3a3140' : verde ? (quadro % 40 < 24 ? '#5affa8' : '#c8ffe4') : secreto ? '#8a3cf0' : '#b8923e', verde ? 1.5 : 1);
    if (dado) {
      const rola = [0, 1].some(p => this.gira[p] && this.doDado[p] === k), on = q !== undefined, pula = rola ? Math.abs(Math.sin(quadro * .5)) * 3 : on ? Math.abs(Math.sin(quadro * .12)) * 1.4 : 0;
      c.fillStyle = '#5a1420'; c.fillRect(x, y, w, h); c.fillStyle = '#3a0c18'; c.fillRect(x, y + h * .5, w, h * .5); c.fillStyle = '#00000055'; c.fillRect(x + w * .2, y + h * .87, w * .6, h * .05); desenhaDado(x + w / 2, y + h * .5 - pula, Math.min(w, h) * .98, rola ? quadro / 3 | 0 : 0);
    }
    else if (C.n < 0) { c.fillStyle = '#120e18'; c.fillRect(x, y, w, h); texto('?', x + w / 2 + .5, y + h / 2 - 5, '#4a4056', 'center', 10); }
    else if (trava) { c.fillStyle = '#120a20'; c.fillRect(x, y, w, h); cadeado(x + w / 2, y + h * .42); texto('?', x + w / 2 + .5, y + h * .74, quadro % 80 < 40 ? '#b45cff' : '#6a3aa8', 'center', 7); }
    else retrato(C.n, x, y, w, h);
    if (d !== undefined) { c.fillStyle = '#0a0610b8'; c.fillRect(x, y, w, h); texto(String(this.eq[d].findIndex(m => m.n === C.n) + 1), x + w / 2 + 1, y + h / 2 - 7, d ? '#6fd0ff' : '#ff9a4a', 'center', 14); }
  },
  // da mesma turma de quem já está no time?
  turma(q, n) { return this.eq[q].length > 0 && liberado(n) && !this.noTime(q, n) && turmaDe([...idsDoTime(this.eq[q]), ELENCO[n].id]); },
  laco(q, n) {                                                                      // ligação para escrever embaixo da grade
    const T = this.turma(q, n); if (T) return `${T.nome}: AJUDA MAIS RÁPIDA`;
    for (const m of this.eq[q]) { const C = COMBINADOS[chave([ELENCO[m.n].id, ELENCO[n].id])]; if (C) return `COM ${ELENCO[m.n].nome}: ${C[0]}`; }
  },
  desenhaTimes() {
    for (const q of [0, 1]) {
      const cor = q ? '#6fd0ff' : '#ff9a4a', vez = (this.modo === 'dois' || this.quem(0) === q) && this.etapa[q] < 2, E = this.eq[q];
      for (let k = 0; k < this.tam; k++) {
        const { x, y, w, h } = this.vaga(q, k), m = E[k], agora = vez && k === E.length; moldura(x, y, w, h, m ? cor : agora ? (quadro % 24 < 14 ? '#ffffff' : cor) : '#6a5228');
        c.fillStyle = m ? (q ? '#1c3a5a' : '#5a2a1c') : '#120e18'; c.fillRect(x, y, w, h);
        if (m) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); rosto(corpoDe(m.n), m.skin, x - 2, y, h, q ? -1 : 1); c.restore(); texto(String(k + 1), q ? x + w - 4 : x + 4.5, y + h - 7, cor, 'center', 6); }
        else texto(String(k + 1), x + w / 2 + .8, y + h / 2 - 5, agora ? '#ffffff' : '#8a6a2a', 'center', 10);
      }
      const falta = this.tam - E.length, nome = falta ? (q && !this.mostra2() ? '' : `FALTA${falta > 1 ? 'M' : ''} ${falta}`) : nomeDoTime(E); if (nome) texto(nome, q ? L - 7 : 7, 37 + this.tam * 28, falta ? '#c8b898' : '#ffffff', q ? 'right' : 'left', Math.min(5.5, 92 / nome.length));
    }
    // dica embaixo da grade: quem combina com quem já foi escolhido
    const q = this.modo === 'dois' ? [0, 1].find(p => this.eq[p].length && this.etapa[p] === 0) : this.quem(0); if (q === undefined || !this.eq[q].length || this.etapa[q] === 2 || this.sorteia && q) return;
    const n = CELULAS[this.c[q]].n, l = n >= 0 && liberado(n) && !this.noTime(q, n) && this.laco(q, n), T = n >= 0 && this.turma(q, n); if (l || CELULAS.some(C => C.n >= 0 && this.turma(q, C.n))) { const s = l || 'VERDE: MESMA TURMA DO SEU TIME'; texto(s, L / 2, 165, T ? '#7dffb8' : l ? '#ffe27a' : '#a89878', 'center', Math.min(l ? 5 : 4.5, 180 / s.length)); }
  },
  desenha() {
    const F = q => ELENCO[CELULAS[this.c[q]].n] || CURINGA, livre = n => n >= 0 && liberado(n), lado = this.time ? 8 : 0; fundoMenu('#b8923e', '#0e0b12');
    c.save(); c.strokeStyle = '#8a6a2a55'; c.lineWidth = 1; for (const r of [96, 101]) { c.beginPath(); c.arc(L / 2, 92, r, 0, 7); c.stroke(); } for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12 + quadro * .0012; c.beginPath(); c.moveTo(L / 2 + Math.cos(a) * 101, 92 + Math.sin(a) * 101); c.lineTo(L / 2 + Math.cos(a) * (k % 2 ? 106 : 113), 92 + Math.sin(a) * (k % 2 ? 106 : 113)); c.stroke(); } c.restore();
    for (const q of [1, 0]) {                                                      // figuras grandes dos lados
      const n = CELULAS[this.c[q]].n, x = q ? 348 - lado : 52 + lado, d = q ? -1 : 1, some = q && !this.mostra2(), chega = seda((this.tp[q] < 0 ? 99 : this.tp[q]) / 10);
      luz(x, 120, 90, some ? '#b8923e33' : F(q).cor + '44');
      if (some) { const s = NORMAIS[(quadro / 45 | 0) % TOTAL]; figura(ELENCO[s].id, 0, x, 212, .5, d, { cor: '#1d1922' }); texto('?', x, 86, '#b8923e', 'center', 32); }
      else if (n === DADO) { figura(ELENCO[NORMAIS[(quadro / 8 | 0) * 7 % TOTAL]].id, 0, x, 212, .5, d, { cor: '#241a10' }); desenhaDado(x, 92 - Math.abs(Math.sin(quadro * .07)) * 6, 40, quadro / 26 | 0); }
      else if (!liberado(n)) { figura(ELENCO[NORMAIS[(quadro / 20 | 0) % TOTAL]].id, 0, x, 212, .5, d, { cor: '#160b26' }); texto('?', x, 86, '#8a3cf0', 'center', 32); }
      else figura(corpoDe(n), this.s[q], x - d * (1 - chega) * 16, 212 + (this.etapa[q] === 2 ? 0 : Math.sin(quadro * .05 + q) * 1), .5, d, { alfa: .35 + .65 * chega });
    }
    const g = c.createLinearGradient(0, 146, 0, 184); g.addColorStop(0, '#0a070e00'); g.addColorStop(1, '#0a070ef0'); c.fillStyle = g; c.fillRect(0, 146, L, A);
    const vez = this.quem(0), falta = this.eq[vez].length + 1, rival = this.dois && this.etapa[0] === 2 && this.modo !== 'dois';
    texto(this.time ? (this.modo === 'dois' ? 'MONTEM SEUS TIMES' : this.sorteia && rival ? 'SORTEANDO O RIVAL' : `${rival ? 'RIVAL' : 'LUTADOR'} ${Math.min(falta, this.tam)} DE ${this.tam}`) : this.online ? `ONLINE ${REDE.placar.join(' X ')}` : this.modo === 'dois' ? 'ESCOLHAM SEUS LUTADORES' : rival ? 'ESCOLHA O ADVERSÁRIO' : 'ESCOLHA SEU LUTADOR', L / 2, 8, '#ffe6a0', 'center', 7);
    const mira = []; for (const q of this.dois ? [1, 0] : [0]) if (this.modo === 'dois' || q === 0 || this.etapa[0] === 2) mira.push(q);          // quem tem cursor na grade agora
    this.ligados = mira.find(q => this.time && this.etapa[q] === 0 && this.eq[q].length && !(this.sorteia && q));                                 // de quem é a vez de ver a turma em verde
    CELULAS.forEach((C, k) => { if (!mira.some(q => this.c[q] === k)) this.celula(C, k); });
    if (!PROG.secreto && !this.time) { const C = CELULAS[celulaDe(SECRETO)]; texto('ZERE O TORNEIO', L / 2, C.y + GRADE.h + 3, this.erro ? '#ff7a6a' : '#8a7aa8', 'center', 4.5); }
    for (const q of mira) {                                                          // o escolhido cresce e ganha contorno do jogador
      const k = this.c[q], C = CELULAS[k], junto = mira.length > 1 && this.c[0] === this.c[1], cor = q ? '#6fd0ff' : '#ff9a4a', esc = 1 + .14 * seda((this.tp[q] < 0 ? 99 : this.tp[q]) / 8), w = GRADE.w * esc, h = GRADE.h * esc, x = C.x + (GRADE.w - w) / 2, y = C.y + (GRADE.h - h) / 2, m = junto && !q ? 2 : 0;
      if (!junto || q) { luz(C.x + GRADE.w / 2, C.y + GRADE.h / 2, h * 1.1, cor + '66', .7 + Math.sin(quadro * .15) * .2); this.celula(C, k, esc, q); }
      c.lineWidth = 2; c.strokeStyle = this.etapa[q] ? '#ffffff' : quadro % 20 < 13 ? cor : '#ffe6a0'; c.strokeRect(x - 1 + m, y - 1 + m, w + 2 - m * 2, h + 2 - m * 2);
      const px = C.x + GRADE.w / 2 + (junto ? (q ? 9 : -9) : 0), py = this.time && C.lin === GRADE.lin - 1 ? y : y + h, eh = this.modo === 'dois' || q === 0; c.fillStyle = '#08060c'; c.beginPath(); c.moveTo(px, py - 8); c.lineTo(px + 9, py); c.lineTo(px, py + 8); c.lineTo(px - 9, py); c.fill(); c.fillStyle = q ? '#2f7fd0' : '#d9641e'; c.beginPath(); c.moveTo(px, py - 6.5); c.lineTo(px + 7.5, py); c.lineTo(px, py + 6.5); c.lineTo(px - 7.5, py); c.fill(); texto(this.online && q === REDE.eu ? 'EU' : eh ? 'P' + (q + 1) : 'CPU', px + .5, py - 2.5, '#ffffff', 'center', eh ? 5 : 3.5);
    }
    if (this.time) this.desenhaTimes();
    ['FORÇA', 'VELOC.', 'DEFESA', 'ALCANCE'].forEach((s, k) => { const y = 171 + k * 8; texto(s, L / 2, y, '#d8c8a0', 'center', 5); for (const q of this.mostra2() ? [0, 1] : [0]) { const n = CELULAS[this.c[q]].n, v = n === DADO ? 22 + Math.sin(quadro * .13 + k * 2.1 + q) * 14 : !liberado(n) ? 0 : ATRIBUTOS[n] ? ATRIBUTOS[n][k] * 40 : 26 + Math.sin(quadro * .1 + k) * 12, x = q ? L / 2 + 23 : L / 2 - 23; c.fillStyle = '#08060c'; c.fillRect(q ? x - .5 : x - 40.5, y - .5, 41, 6); c.fillStyle = q ? '#2f7fd0' : '#d9641e'; c.fillRect(q ? x : x - v, y, v, 5); c.fillStyle = '#ffffff40'; c.fillRect(q ? x : x - v, y, v, 1); } });
    for (const q of [0, 1]) {                                                        // nome, golpes e roupa
      const n = CELULAS[this.c[q]].n, f = F(q), x = q ? L - 8 : 8, al = q ? 'right' : 'left', bx = q ? 334 : 66; if (q && !this.mostra2()) { texto(this.time ? 'TIME RIVAL' : 'ADVERSÁRIO', x, 170, '#b8923e', al, 7); continue; }
      const ok = livre(n), dado = n === DADO, p = this.poder(q); if (ok) quadrinhos(n, q, p); texto(ok || dado ? f.apelido : '???', x, 165, '#ffcf7a', al, 5); texto(ok || dado ? f.nome : '???', x, 172, '#ffffff', al, f.nome.length > 8 ? 9 : 11);
      if (this.etapa[q] >= 1 && !(this.sorteia && q)) { const nome = SKINS[f.id][this.s[q]], lib = skinLiberada(n, this.s[q]) || this.online && q !== REDE.eu; c.fillStyle = '#08060c'; c.fillRect(bx - 60, 184, 120, 15); c.fillStyle = this.etapa[q] === 2 ? '#3a7a3a' : lib ? '#6a4a16' : '#5a1a22'; c.fillRect(bx - 59, 185, 118, 13); texto(lib ? nome.toUpperCase() : 'ZERE COM ELE', bx, 189, lib ? '#ffffff' : '#ff9a8a', 'center', nome.length > 15 ? 4.5 : 5); if (this.etapa[q] === 1) { const o = quadro % 30 < 15 ? 1 : 0; texto('<', bx - 53 - o, 188, '#ffd24a', 'center', 7); texto('>', bx + 53 + o, 188, '#ffd24a', 'center', 7); } if (!lib && this.s[q] === 3) cadeado(bx - 44, 191); }
      else if (dado) { texto('O DADO ESCOLHE', x, 185.5, '#ffd24a', al, 4.5); texto('LUTADOR E ROUPA', x, 192, '#ffffff', al, 6); }
      else if (ok) { const s = nomeDoPoder(f, p); texto(PODERES[p][1], x, 185.5, PODERES[p][2], al, 4.5); texto(s, x, 192, '#ffffff', al, Math.min(6, 113 / s.length)); }
    }
  },
};
