// =====================================================================
//  TELAS: título, menu, palco, torre e versus. A seleção fica em selecao.js
// =====================================================================

// fundo dos menus: listras em movimento e brasas subindo
function fundoMenu(cor = '#ff6a2a', escuro = '#12091a') {
  c.fillStyle = escuro; c.fillRect(0, 0, L, A);
  c.save(); c.globalAlpha = .1; c.fillStyle = cor; for (let k = -2; k < 14; k++) { const x = k * 40 + (quadro * .25) % 40; c.beginPath(); c.moveTo(x, A); c.lineTo(x + 90, 0); c.lineTo(x + 108, 0); c.lineTo(x + 18, A); c.fill(); } c.restore();
  luz(L * .5, A + 10, 210, '#ff6a2a55', .8 + Math.sin(quadro * .04) * .15); brasas(26);
}
function brasas(n, cor = '#ffb13d') { for (let k = 0; k < n; k++) { const v = .25 + acaso(k) * .7, y = A - (quadro * v + acaso(k + 30) * A) % (A + 10), x = acaso(k + 60) * L + Math.sin(quadro * .03 + k) * 9; c.fillStyle = k % 3 ? '#ff7a2a' : cor; c.globalAlpha = Math.min(1, y / 70); c.fillRect(x | 0, y | 0, k % 4 ? 1 : 2, k % 4 ? 1 : 2); } c.globalAlpha = 1; }
function logo(x, y, esc) { const i = IMG.logo; if (!i) return; c.save(); c.translate(x, y); c.scale(esc, esc); c.drawImage(i, -i.width / 2, -i.height / 2); c.restore(); }
const seda = t => 1 - (1 - limita(t, 0, 1)) ** 3;                               // movimento que freia no fim
const corpoDe = n => ELENCO[n].id;
function carregaPalco(p) { PRONTOS[p] ||= FABRICA[p](); }

// ---------------------------------------------------------------- título
TELAS.titulo = {
  musica: 'titulo', codigo: [],
  entra() { trocaVersao(); this.t = 0; this.fogo ||= criaFogo(200, 62); poe(el('p.aperte', SALA_DO_LINK && !this.leuLink ? (ehToque() ? 'TOQUE' : 'APERTE ENTER') + ' PARA ENTRAR NA SALA ' + SALA_DO_LINK : ehToque() ? 'TOQUE PARA COMEÇAR' : 'CLIQUE OU APERTE ENTER'), el('p.rodape', ehToque() || NO_APP ? 'Uma produção da galera da resenha' : 'Tela cheia: Alt + Enter'),
    NO_SITE && !INSTALADO && (ehAndroid || ehIphone) && el('button.baixar', ehAndroid ? 'BAIXAR O APP' : 'TELA CHEIA NO IPHONE', { type: 'button', tabIndex: -1, onclick: () => { usaSom(); toca('escolhe'); abreApp(); } })); },
  passo() { if (quadro % 2) this.fogo.passo(Math.min(1, this.t / 40)); if (++this.t === 26) toca('estouro'); if (this.t > 60 * 16 && !(SALA_DO_LINK && !this.leuLink)) TELAS.luta.demonstra(); },
  desenha() {
    cenario('laje', FASE / 2 + Math.sin(quadro * .004) * 110); c.fillStyle = '#0a0416a0'; c.fillRect(0, 0, L, A);
    const u = seda(this.t / 26), bate = this.t > 26 ? Math.max(0, 1 - (this.t - 26) / 10) : 0;
    luz(L / 2, 104, 170, '#ff6a2a66', u * (.85 + Math.sin(quadro * .09) * .12));
    c.globalAlpha = .9; c.drawImage(this.fogo, 0, A - 122, L, 124); c.globalAlpha = 1; const g = c.createLinearGradient(0, 176, 0, A); g.addColorStop(0, '#0a041600'); g.addColorStop(1, '#0a0416a8'); c.fillStyle = g; c.fillRect(0, 176, L, A); brasas(40); logo(L / 2 + (OPC.calmo ? 0 : (Math.random() - .5) * bate * 6), 92, (3 - 2.25 * u) * (1 + Math.sin(quadro * .05) * .008));
    if (bate && OPC.clarao) { c.fillStyle = `rgba(255,250,235,${bate * .5})`; c.fillRect(0, 0, L, A); }
  },
  tecla(a) {
    this.t = Math.min(this.t, 400);
    if (['cima', 'baixo', 'esq', 'dir'].includes(a)) {                          // código secreto: ↑ ↑ ↓ ↓ ← → ← → libera o Professor Rainer
      this.codigo = [...this.codigo, a].slice(-8);
      if (this.codigo.join() === 'cima,cima,baixo,baixo,esq,dir,esq,dir' && !PROG.secreto) { PROG.secreto = true; salva(); toca('libera'); recado('Código aceito: o personagem secreto foi liberado.'); }
      return;
    }
    toca('escolhe'); if (SALA_DO_LINK && !this.leuLink) { this.leuLink = true; try { const q = new URLSearchParams(location.search); q.delete('sala'); history.replaceState(null, '', location.pathname + (String(q) && '?' + q)); } catch { } return vai('codigo', { codigo: SALA_DO_LINK }); }           // veio por um convite
    if (PROG.viuHistoria) vai('menu'); else { PROG.viuHistoria = true; salva(); vai('cenas', { lista: ABERTURA, musica: 'dialogo', depois: () => vai('menu') }); }
  },
  ponteiro(x, y, tipo) { if (tipo === 'clica') this.tecla('ok'); },
};

// ---------------------------------------------------------------- menu principal
TELAS.menu = {
  musica: 'selecao', n: 0,
  entra() {
    doisJog = false; luta = null; T = null; this.t = 0; this.f = sorteio(NORMAIS); carrega('g_' + arquivo(ELENCO[this.f].id, 0)).catch(() => {});
    const desc = el('p.desc'), sel = (modo, extra) => () => vai('selecao', { modo, ...extra });
    const S = leSubida(), novo = sel('torneio'), qual = S && `${ELENCO[S.eu.n].nome}, na luta ${S.i + 1} de ${S.fila.length}`;
    this.m = criaMenu([
      ...(S ? [{ nome: 'CONTINUAR TORNEIO', desc: `Volte para a torre com ${qual}.`, faz: continuaTorneio }] : []),
      { nome: S ? 'TORNEIO NOVO' : 'TORNEIO', desc: 'Suba a torre, vença seis rivais e desafie o Rangel pela Chama.', faz: S ? () => confirma2(`Começar outro torneio? O de ${qual}, será apagado.`, () => { PROG.subida = null; salva(); novo(); }) : novo },
      { nome: 'EQUIPES', desc: 'Dupla ou trio, com ajuda, troca e golpe combinado.', faz: () => vai('equipes') },
      { nome: 'DOIS JOGADORES', desc: 'No mesmo teclado ou cada um no seu controle.', faz: () => vai('lados', { modo: 'dois' }) },
      podeOnline && { nome: 'ONLINE', desc: 'Contra um amigo pela internet, com código de sala.', faz: () => vai('online') },
      { nome: 'CONTRA A CPU', desc: 'Escolha os dois lutadores e o palco.', faz: sel('cpu') },
      { nome: 'SOBREVIVÊNCIA', desc: PROG.ondas ? 'Uma vida só. Seu recorde: ' + PROG.ondas + (PROG.ondas === 1 ? ' vitória.' : ' vitórias.') : 'Uma vida só. Quantos rivais você derruba?', faz: sel('sobrevivencia') },
      { nome: 'TREINO', desc: 'Um rival que obedece. Bom para aprender os combos.', faz: sel('treino') },
      { nome: 'ARQUIVO', desc: 'Quem é quem, a história, os finais que você já viu e os créditos.', faz: () => vai('arquivo') },
      { nome: 'OPÇÕES', desc: 'Dificuldade, volume, tela e controles.', faz: () => abreOpcoes() },
    ].filter(Boolean), { inicial: this.n, classe: 'principal', volta: () => vai('titulo'), foco: (it, k) => { desc.textContent = it.desc; if (this.n !== k) { this.n = k; this.troca(); } } });
    poe(this.m.raiz, el('div.pe.solto', [desc, ajuda(['Setas', 'escolher'], [tOk(), 'entrar'])]));
  },
  troca() { let f; do f = sorteio(NORMAIS); while (f === this.f); this.f = f; this.t = 0; },
  passo() { this.t++; },
  desenha() {
    const F = ELENCO[this.f], u = seda(this.t / 18); fundoMenu(F.cor);
    c.save(); c.globalAlpha = .85; c.fillStyle = F.cor; c.beginPath(); c.moveTo(214, A); c.lineTo(290, 0); c.lineTo(330 + 70 * u, 0); c.lineTo(254 + 146 * u, A); c.fill(); c.globalAlpha = .55; c.fillStyle = '#12091a'; c.beginPath(); c.moveTo(214, A); c.lineTo(290, 0); c.lineTo(400, 0); c.lineTo(400, A); c.fill(); c.restore();
    luz(310, 110, 130, F.cor + '55'); figura(F.id, 0, 312 + (1 - u) * 90, 262 + Math.sin(quadro * .04) * 1.5, .75, -1, { alfa: u });
    const g = c.createLinearGradient(0, 0, 230, 0); g.addColorStop(0, '#0c0612e8'); g.addColorStop(.75, '#0c0612b0'); g.addColorStop(1, '#0c061200'); c.fillStyle = g; c.fillRect(0, 0, 230, A);
    logo(74, 26, .29); texto(F.apelido, 392, 178, '#ffe6a0', 'right', 6); texto(F.nome, 392, 187, '#ffffff', 'right', 12);
  },
  tecla(a) { this.m.tecla(a); },
};

// ---------------------------------------------------------------- escolha do palco
TELAS.palco = {
  musica: 'selecao', k: 0,
  entra(d) { this.d = d; this.vendo = d.online && REDE.eu === 1; this.lista = Object.keys(PALCOS).filter(p => p !== 'treino' && (p !== 'vazio' || PROG.secreto && !d.online)); this.k = Math.min(this.k, this.lista.length); this.t = 0; if (d.online) { if (this.vendo) return void poe(el('p.rodape.claro.baixo', 'O rival está escolhendo o palco.')); this.mostraAoRival(); } poe(el('div.pe.solto.centro', ajuda(['Setas', d.modo === 'cpu' ? 'palco e dificuldade' : 'palco'], [tOk(), 'lutar'], [tVolta(), 'voltar']))); },
  // online: quem criou a sala escolhe e o outro acompanha
  mostraAoRival() { REDE.diz({ t: 'palco', k: this.k }); }, recebe(m) { if (this.vendo && m.k !== this.k) { this.k = limita(m.k | 0, 0, this.lista.length); toca('mexe'); } },
  get nome() { return this.lista[this.k] ?? this.lista[(quadro / 14 | 0) % this.lista.length]; },                // última opção: sorteio
  tecla(a) {
    if (this.vendo) { if (a === 'volta' || a === 'pausa') saiDaSala(); return; }
    if (a === 'dir' || a === 'esq') { this.k = gira(this.k, a === 'dir' ? 1 : -1, this.lista.length + 1); toca('mexe'); if (this.d.online) this.mostraAoRival(); }
    else if ((a === 'cima' || a === 'baixo') && this.d.modo === 'cpu') { OPC.dificuldade = gira(OPC.dificuldade, a === 'cima' ? 1 : -1, 4); salva(); toca('mexe'); }
    else if (a === 'ok' || a === 'soco') { toca('escolhe'); const d = { ...this.d, palco: this.lista[this.k] ?? sorteio(this.lista) }; if (d.online) REDE.leva({ tela: 'versus', d: { ...d, vencer: d.vencer ?? OPC.rounds, tempoMax: OPC.tempo, n: ++REDE.n } }); else vai('versus', d); }
    else if (a === 'volta' || a === 'pausa') { toca('volta'); if (this.d.online) REDE.leva({ tela: 'selecao', d: REDE.cfgSelecao() }); else volta2Selecao(this.d); }
  },
  ponteiro(x, y, tipo) { if (tipo !== 'clica' || this.vendo) return; const n = this.lista.length + 1, w = this.passoMini(n), x0 = L / 2 - n * w / 2, k = Math.floor((x - x0) / w); if (y > 176 && y < 206 && k >= 0 && k < n) { if (k === this.k) this.tecla('ok'); else { this.k = k; toca('mexe'); if (this.d.online) this.mostraAoRival(); } } else if (y < 170) this.tecla('ok'); },
  passoMini: n => Math.min(40, 392 / n | 0),                                          // miniaturas encolhem para caber todos os palcos
  passo() { this.t++; },
  desenha() {
    cenario(this.nome, FASE / 2 + Math.sin(quadro * .008) * 118);
    const g = c.createLinearGradient(0, 0, 0, A); g.addColorStop(0, '#0a0610d0'); g.addColorStop(.2, '#0a061020'); g.addColorStop(.62, '#0a061030'); g.addColorStop(.8, '#0a0610e8'); c.fillStyle = g; c.fillRect(0, 0, L, A);
    texto(this.vendo ? 'O RIVAL ESCOLHE O PALCO' : 'ESCOLHA O PALCO', L / 2, 8, '#ffe6a0', 'center', 7); textao(this.lista[this.k] ? PALCOS[this.nome].toUpperCase() : 'SORTEIO', L / 2, 150, 12);
    const n = this.lista.length + 1, w = this.passoMini(n), W = w - 4, H = Math.round(W * 23 / 36), y = 190 - (H >> 1), x0 = L / 2 - n * w / 2;
    for (let k = 0; k < n; k++) { const x = x0 + k * w + 2, s = k === this.k; c.fillStyle = s ? (quadro % 20 < 13 ? '#ffffff' : '#ffd24a') : '#5a4a68'; c.fillRect(x - 1, y - 1, W + 2, H + 2); const p = this.lista[k]; if (p) c.drawImage(miniPalco(p), x, y, W, H); else { c.fillStyle = '#1a1024'; c.fillRect(x, y, W, H); texto('?', x + W / 2 + .5, y + (H >> 1) - 4, '#ffd24a', 'center', 10); } if (!s) { c.fillStyle = '#0a061070'; c.fillRect(x, y, W, H); } }
    if (this.d.modo === 'cpu') { texto('DIFICULDADE', 392, 8, '#c8b8d8', 'right', 5); texto(DIFICULDADES[OPC.dificuldade].toUpperCase(), 392, 16, ['#8affa8', '#ffe27a', '#ff9a4a', '#ff5a5a'][OPC.dificuldade], 'right', 8); }
  },
};
const MINIS = {};
function miniPalco(p) { if (MINIS[p]) return MINIS[p]; const t = camada(144, 92, () => {}), g = t.getContext('2d'); c.save(); cenario(p, FASE / 2); g.imageSmoothingEnabled = true; g.drawImage(tela, 0, 0, tela.width, tela.height, 0, 0, 144, 92); c.restore(); MINIS[p] = t; cenario(TELAS.palco.nome, cam); return t; }

// ---------------------------------------------------------------- TORNEIO: a torre
let T = null;                                    // torneio ou sobrevivência em andamento
function comecaTorneio(eu) {
  const resto = NORMAIS.filter(n => n !== eu.n && n !== CHEFE).sort(() => Math.random() - .5), chefe = eu.n === CHEFE ? [] : [CHEFE];
  T = { eu, fila: [...resto.slice(0, 7 - chefe.length), ...chefe], i: 0, pontos: 0, continues: 0, skins: [] };
  T.skins = T.fila.map(() => Math.random() * 3 | 0); guardaSubida(); vai('torre');
}
// volta para o mesmo rival em que parou
function continuaTorneio() { T = leSubida(); if (!T) return vai('selecao', { modo: 'torneio' }); carregaLutador(T.eu.n, T.eu.skin).catch(() => {}); vai('torre'); }
const chefao = () => T.fila[T.i] === CHEFE || T.i === T.fila.length - 1;
function lutaDaTorre() {
  const n = T.fila[T.i], F = ELENCO[n], nivel = limita(OPC.dificuldade + (T.i === 0 ? -1 : chefao() ? 1 : 0), 0, 3);
  return { modo: 'torneio', palco: F.casa, lados: [T.eu, { n, skin: n === CHEFE || F.secreto ? 0 : T.skins[T.i] }], nivel, rotulo: F.secreto ? 'CONVITE ' + CONVITES.numero : n === CHEFE ? 'CHEFÃO' : `LUTA ${T.i + 1} DE ${T.fila.length}` };
}
TELAS.torre = {
  musica: 'selecao',
  entra() { this.t = 0; const F = ELENCO[T.fila[T.i]]; carregaLutador(T.fila[T.i], T.skins[T.i]).catch(() => {}); poe(el('div.ficha', [el('p.sobe', T.i === 0 ? 'PRIMEIRO RIVAL' : chefao() ? 'ÚLTIMO ANDAR' : 'PRÓXIMO RIVAL'), el('h2', F.nome), el('p.sub', F.apelido), el('p', PERFIS[F.id].sobre)]), el('div.pe.solto', ajuda([tOk(), 'lutar'], [tVolta(), 'sair']))); },
  passo() { if (++this.t === 30) toca('forte'); },
  tecla(a) { if (a === 'ok' || a === 'soco') { toca('escolhe'); vai('versus', lutaDaTorre()); } else if (a === 'volta' || a === 'pausa') confirma2('Sair do torneio? Você continua deste rival quando quiser, pelo menu.', () => vai('menu')); },
  ponteiro(x, y, tipo) { if (tipo === 'clica') this.tecla('ok'); },
  desenha() {
    const alvo = 176 - T.i * 27, d = seda(this.t / 30) * T.i * 14, N = T.fila.length; c.save();
    cenario('chefao', FASE / 2 - 60 + Math.sin(quadro * .005) * 30); c.fillStyle = '#0a0410b0'; c.fillRect(0, 0, L, A); brasas(30);
    const n = T.fila[T.i], F = ELENCO[n]; luz(196, 120, 110, F.cor + '55'); figura(corpoDe(n), (T.skins[T.i] === undefined || n === CHEFE ? 0 : T.skins[T.i]), 206 + (1 - seda(this.t / 22)) * 80, 236, .62, -1, { alfa: seda(this.t / 22) });
    c.translate(0, d - 8);                                                            // a torre desce conforme você sobe
    const x = 286; for (let k = 0; k < N; k++) {
      const y = 192 - k * 27, larg = 96 - k * 3, X = x + (96 - larg) / 2, passou = k < T.i, agora = k === T.i;
      c.fillStyle = '#0a0610'; c.fillRect(X - 2, y - 1, larg + 4, 28); c.fillStyle = agora ? '#7a2a16' : passou ? '#2a2430' : '#43303c'; c.fillRect(X, y, larg, 26); for (let q = 0; q < 3; q++) { c.fillStyle = '#00000030'; c.fillRect(X, y + 8 + q * 9, larg, 1); c.fillRect(X + 12 + (q % 2) * 16 + 20, y + q * 9, 1, 9); } c.fillStyle = agora ? '#ffd24a' : '#7a6248'; c.fillRect(X - 2, y - 1, larg + 4, 2);
      const m = T.fila[k]; c.fillStyle = '#1a1420'; c.fillRect(X + 4, y + 3, 20, 21); if (IMG.mini) c.drawImage(IMG.mini, m * 64, 4, 64, 67, X + 4, y + 3, 20, 21); if (passou) { c.fillStyle = '#0a0610a0'; c.fillRect(X + 4, y + 3, 20, 21); texto('X', X + 14.5, y + 8, '#ff5a3d', 'center', 11); }
      texto(k > T.i + 1 && k < N - 1 ? '???' : ELENCO[m].nome, X + 28, y + 10, passou ? '#7a7088' : agora ? '#ffffff' : '#c8b8a8', 'left', larg > 84 ? 6 : 5);
      if (agora) { const o = quadro % 30 < 15 ? 2 : 0; c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(X - 14 + o, y + 8); c.lineTo(X - 5 + o, y + 13); c.lineTo(X - 14 + o, y + 18); c.fill(); }
    }
    const topo = 192 - N * 27 + 24; luz(x + 48, topo, 40, '#ff9a3a88'); chama(x + 48, topo, 1.6, 9); c.restore();
    texto('TORNEIO DA RESENHA', 10, 9, '#ffe6a0', 'left', 7); texto(`LUTA ${T.i + 1} DE ${N}`, 10, 20, '#ff9a4a', 'left', 6); if (T.pontos) texto('PONTOS ' + T.pontos.toLocaleString('pt-BR'), 390, 9, '#fff3dc', 'right', 6);
  },
};

// ---------------------------------------------------------------- SOBREVIVÊNCIA
function comecaSobrevivencia(eu) { T = { sobrevive: true, eu, i: 0, vida: VIDA, ultimo: -1 }; proximoSobrevivente(); }
function proximoSobrevivente() {
  let n; do n = sorteio(NORMAIS); while (n === T.ultimo || n === T.eu.n); T.ultimo = n; const palcos = Object.keys(PALCOS).filter(p => p !== 'treino' && p !== 'vazio');
  vai('versus', { modo: 'sobrevivencia', palco: sorteio(palcos), lados: [{ ...T.eu, vida: T.vida }, { n, skin: Math.random() * 3 | 0 }], vencer: 1, finalizar: false, nivel: limita(OPC.dificuldade - 1 + (T.i / 4 | 0), 0, 3), rotulo: 'RIVAL ' + (T.i + 1), curto: true });
}

// ---------------------------------------------------------------- VERSUS
TELAS.versus = {
  musica: null,
  entra(d) {
    this.d = d; this.t = 0; this.pronto = this.eu = false; if (d.online) REDE.quer = [null, null]; const espera = Promise.all([...(d.equipes ? d.equipes.flat() : d.lados).map(s => carregaLutador(s.n, s.skin)), carrega('magias')]);
    espera.then(() => { carregaPalco(d.palco); this.pronto = true; }).catch(() => { recado('Uma imagem não carregou. Confira a conexão e tente de novo.'); this.pronto = true; });
  },
  passo() { this.t++; if (this.t === 22) toca('versus'); if (this.t === 70 && !this.d.curto) narra((this.d.equipes ? this.d.equipes.map(E => nomeDoTime(E).toLowerCase()) : this.d.lados.map(s => ELENCO[s.n].nome.toLowerCase())).join(' contra ')); if (this.pronto && this.t > (this.d.curto ? 74 : 150)) this.segue(); },
  segue() { if (!this.pronto) return; if (!this.d.online) return vai('luta', this.d); if (!this.eu) { this.eu = true; REDE.diz({ t: 'carregou', n: this.d.n }); } this.rivalPronto(); },
  rivalPronto() { if (nomeTela === 'versus' && this.eu && REDE.carregou === this.d.n && !trocando) vai('luta', this.d); },             // online: só começa com os dois prontos
  tecla(a) { if ((a === 'ok' || a === 'soco' || a === 'pausa') && this.t > 30) this.segue(); }, ponteiro(x, y, t) { if (t === 'clica') this.tecla('ok'); },
  // o time junto: o primeiro na frente e os outros atrás, um pouco na sombra
  time(E, k, u) { const d = k ? -1 : 1, X = k ? 304 : 96; for (let i = E.length - 1; i >= 0; i--) { const m = E[i], v = seda((this.t - i * 6) / 20), x = X + d * (i ? (i === 1 ? -50 : 54) : 4) - d * (1 - v) * 200, y = i ? 256 - i * 10 : 270, e = i ? .56 : .68; figura(corpoDe(m.n), m.skin, x, y, e, d); if (i) { c.save(); c.globalAlpha = .34; figura(corpoDe(m.n), m.skin, x, y, e, d, { cor: '#0c0714' }); c.restore(); } } },
  desenha() {
    const [a, b] = this.d.lados, FA = ELENCO[a.n], FB = ELENCO[b.n], u = seda(this.t / 20), bate = this.t > 21 ? Math.max(0, 1 - (this.t - 21) / 12) : 0, tr = OPC.calmo ? 0 : (Math.random() - .5) * bate * 8;
    c.save(); c.translate(tr, tr * .6);
    for (const [F, s, k] of [[FA, a, 0], [FB, b, 1]]) {
      c.save(); c.beginPath(); if (k) { c.moveTo(232, -9); c.lineTo(L + 9, -9); c.lineTo(L + 9, A + 9); c.lineTo(168, A + 9); } else { c.moveTo(-9, -9); c.lineTo(226, -9); c.lineTo(162, A + 9); c.lineTo(-9, A + 9); } c.clip();
      c.fillStyle = '#0c0714'; c.fillRect(-9, -9, L + 18, A + 18); c.globalAlpha = .5; c.fillStyle = F.cor; c.fillRect(-9, -9, L + 18, A + 18); c.globalAlpha = 1; const g = c.createLinearGradient(0, 0, 0, A); g.addColorStop(0, '#0c071410'); g.addColorStop(1, '#0c0714e0'); c.fillStyle = g; c.fillRect(-9, -9, L + 18, A + 18);
      for (let q = 0; q < 20; q++) { const y = acaso(q + k * 40) * A, v = 5 + acaso(q + 7) * 9, x = (acaso(q + 3) * 500 + this.t * v) % 500 - 60; c.fillStyle = '#ffffff22'; c.fillRect(k ? L - x : x, y, 50, q % 3 ? 1 : 2); }
      const E = this.d.equipes?.[k]; if (E) this.time(E, k, u); else figura(corpoDe(s.n), s.skin, k ? 304 + (1 - u) * 190 : 96 - (1 - u) * 190, 272, .75, k ? -1 : 1); c.restore();
      if (E) { const nome = nomeDoTime(E), x = k ? L - 10 + (1 - u) * 120 : 10 - (1 - u) * 120, al = k ? 'right' : 'left'; E.forEach((m, i) => texto(`${i + 1} ${ELENCO[m.n].nome}`, x, 190 + i * 9 - (E.length - 2) * 4, i ? '#e8dcc8' : '#ffe6a0', al, 6)); texto(nome, x, 172 - (E.length - 2) * 4, '#ffffff', al, Math.min(12, 172 / nome.length)); continue; }
      const x = k ? L - 12 + (1 - u) * 120 : 12 - (1 - u) * 120, al = k ? 'right' : 'left'; texto(F.apelido, x, 176, '#ffe6a0', al, 6); texto(F.nome, x, 186, '#ffffff', al, F.nome.length > 8 ? 13 : 16);
    }
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(225, -9); c.lineTo(233, -9); c.lineTo(169, A + 9); c.lineTo(161, A + 9); c.fill();
    if (this.t > 20) { const e = Math.max(1, 3 - (this.t - 20) * .3); c.save(); c.translate(197, 104); c.scale(e, e); textao('VS', 0, -16, 32); c.restore(); }
    c.restore(); if (bate && OPC.clarao) { c.fillStyle = `rgba(255,250,235,${bate * .6})`; c.fillRect(0, 0, L, A); }
    if (this.eu && this.t > 170) texto('ESPERANDO O RIVAL CARREGAR...', L / 2, 212, '#fff3dc', 'center', 5); else if (!this.pronto && this.t > 60) texto('CARREGANDO...', L / 2, 212, '#fff3dc', 'center', 5); else if (this.d.rotulo) texto(this.d.rotulo, L / 2, 212, '#fff3dc', 'center', 6);
  },
};
