// =====================================================================
//  TELAS DA LUTA: conversa, luta, pausa, treino, resultado, finais.
// =====================================================================

TELAS.luta = {
  musica() { return this.demo ? 'titulo' : this.falas.length ? 'dialogo' : this.cfg.palco; },
  botoesDeLuta() { return !this.falas.length && !this.demo; },

  // luta sozinha na tela de título
  demonstra() { if (chance(.5) && this.demonstraTime()) return; const a = sorteio(NORMAIS); let b; do b = sorteio(NORMAIS); while (b === a); const palcos = Object.keys(PALCOS).filter(p => p !== 'treino' && p !== 'vazio');
    Promise.all([carregaLutador(a, 0), carregaLutador(b, 0), carrega('magias')]).then(() => { if (nomeTela === 'titulo') vai('luta', { modo: 'demo', palco: sorteio(palcos), lados: [{ n: a, skin: 0 }, { n: b, skin: 0 }], vencer: 1, finalizar: false, nivel: 2 }); }).catch(() => {}); TELAS.titulo.t = 0; },

  // às vezes a demonstração é entre duas turmas, sem gente repetida
  demonstraTime() {
    const tam = sorteio([2, 3]), a = timeDeTurma(tam), b = a && timeDeTurma(tam, TURMAS.filter(T => a.every(id => T.ids.includes(id))).flatMap(T => T.ids)); if (!b) return false;
    const equipes = [a, b].map(ids => ids.map(id => ({ n: QUEM[id], skin: 0 }))), palcos = Object.keys(PALCOS).filter(p => p !== 'treino' && p !== 'vazio'); TELAS.titulo.t = 0;
    Promise.all([...equipes.flat().map(s => carregaLutador(s.n, 0)), carrega('magias')]).then(() => { if (nomeTela === 'titulo') vai('luta', { modo: 'demo', palco: sorteio(palcos), lados: equipes.map(E => E[0]), equipes, regra: 'troca', vencer: 1, finalizar: false, nivel: 2 }); }).catch(() => {}); return true;
  },

  entra(cfg) {
    this.cfg = cfg; this.demo = cfg.modo === 'demo'; this.treino = cfg.modo === 'treino'; doisJog = cfg.modo === 'dois'; limpaTintas(); PART = [];
    novaLuta({ vencer: OPC.rounds, tempoMax: this.treino ? 0 : OPC.tempo, rotulo: cfg.rotulo, ...cfg }); if (cfg.online) SINC.entra(cfg.n); else SINC.sai();
    $('quadro').dataset.equipe = cfg.equipes ? cfg.regra : ''; if (cfg.equipes && !this.demo) PROG.equipes++;                                                          // mostra os botões de ajuda e troca no toque
    for (const f of luta.times ? luta.times.flatMap(T => T.lut) : luta.p) { const nome = arquivo(f.corpo, f.skin); tinta(nome, '#ffffff'); tinta(nome, f.F.cor); }          // silhuetas prontas antes do primeiro golpe
    SEM_SOM.clear(); if (this.demo) for (const s in SONS) SEM_SOM.add(s);
    if (this.treino) { luta.fase = 'treino'; luta.p.forEach(f => f.barra = BARRA); luta.ajudas?.forEach(vaiEmbora); }
    this.falas = OPC.dialogos && !cfg.curto && !this.demo && !this.treino && !cfg.revanche && !cfg.online ? conversa(cfg.lados[0].n, cfg.lados[1].n) : [];
    this.i = 0; this.tf = 0; this.fim = false; this.guia = null; this.antes = [];
    if (this.demo) poe(el('p.aperte.alto', 'DEMONSTRAÇÃO'));
    if (this.falas.length) this.montaFala(); else this.comeca();
  },
  sai() { SINC.sai(); $('quadro').dataset.equipe = ''; SEM_SOM.clear(); calaNarrador(); },
  comeca() { this.falas = []; ui.replaceChildren(); if (this.demo) poe(el('p.aperte.alto', 'DEMONSTRAÇÃO')); if (this.treino) this.montaTreino(); if (PROG.lutas < 3 && !this.demo && !this.treino && !ehToque()) poe(this.guia = el('div.pe.solto.centro.guia', ajuda(...['soco', 'chute', 'magia', 'agarra', 'super'].map(a => [nomeBotao(0, a), NOMES[a].toLowerCase()]))));     // lembrete nas primeiras lutas
    if (luta.times && PROG.equipes < 5 && !ehToque()) { this.guia?.remove(); poe(this.guia = el('div.pe.solto.centro.guia', ajuda(...(luta.regra === 'troca' ? [[nomeBotao(0, 'ajuda'), 'chamar parceiro'], [nomeBotao(0, 'troca'), 'trocar']] : []), ['↓ + ' + nomeBotao(0, 'super'), 'golpe combinado']))); }
    trocaMusica(this.musica()); $('quadro').dataset.tela = this.demo ? 'demo' : 'combate'; document.body.classList.toggle('nomes', this.treino); if (ehToque() && !this.demo) { ajustaTela(); botoesVivos(); } },

  // ---------------- conversa antes da luta
  montaFala() { $('quadro').dataset.tela = 'conversa'; ui.replaceChildren(this.caixa = el('div.fala', [this.nome = el('b.quem'), this.texto = el('p')]), el('div.pe.solto.canto', ajuda([tOk(), 'avançar'], [tVolta(), 'pular']))); this.mostraFala(); },
  mostraFala() {
    const f = this.falas[this.i], F = ELENCO[this.cfg.lados[f.k].n]; this.tf = 0; this.caixa.classList.toggle('direita', f.k === 1); this.caixa.style.setProperty('--cor', F.cor); this.nome.textContent = F.nome;
    this.texto.replaceChildren(el('span', ''), el('span.falta', f.s)); toca('ventoForte'); if (/[A-ZÁÉÍÓÚ]{4}|!$/.test(f.s) && au) fala(au.currentTime + .05, F, 'a', 'o', .22, 1.6, 1.1, .4);
  },
  passoFala() {
    const s = this.falas[this.i].s, n = ++this.tf * .62 | 0, ja = this.letras = Math.min(n, s.length);
    if (this.texto.firstChild.textContent.length !== ja) { this.texto.firstChild.textContent = s.slice(0, ja); this.texto.lastChild.textContent = s.slice(ja); if (ja % 2 && s[ja - 1] !== ' ') toca('digita', ELENCO[this.cfg.lados[this.falas[this.i].k].n]); }
    if (this.tf > s.length / .62 + 70 + s.length * .6) this.proxima();
  },
  proxima() { const n = this.falas[this.i].s.length; if (this.letras < n) { this.tf = Math.ceil(n / .62); return; }                // primeiro aperto completa o texto, o segundo avança
    if (++this.i < this.falas.length) this.mostraFala(); else this.acabaFala(); },
  acabaFala() { luta.clarao = 7; toca('estouro'); this.comeca(); },
  desenhaFala() {
    const f = this.falas[this.i], s = this.cfg.lados[f.k], o = this.cfg.lados[1 - f.k], F = ELENCO[s.n], d = f.k ? -1 : 1, u = seda(this.tf / 14), ultima = this.i === this.falas.length - 1, grita = /[A-ZÁÉÍÓÚ]{4}/.test(f.s) && this.letras < f.s.length;
    c.save(); const z = 1.5; c.translate(L / 2, 130); c.scale(z, z); c.translate(-L / 2 - d * (24 - this.tf * .03), -132); cenario(this.cfg.palco, FASE / 2 + d * 70); c.restore();
    c.fillStyle = '#08041299'; c.fillRect(0, 0, L, A); luz(L / 2 - d * 62, 108, 190, F.cor + '66', .8 + Math.sin(quadro * .08) * .1);
    if (ultima) for (let k = 0; k < 30; k++) { const a = acaso(k + (quadro / 4 | 0) * 31) * 6.28, r = 120 + acaso(k + 5) * 60; c.save(); c.translate(L / 2 - d * 62, 104); c.rotate(a); c.fillStyle = k % 3 ? '#ffffff30' : F.cor + '80'; c.fillRect(r, -.5, 200, 1 + k % 3); c.restore(); }
    // quem escuta fica no fundo, na sombra. Quem fala vem para a frente
    figura(corpoDe(o.n), o.skin, L / 2 + d * 118, 252, .56, -d); c.save(); c.globalAlpha = .62; figura(corpoDe(o.n), o.skin, L / 2 + d * 118, 252, .56, -d, { cor: '#0c0618' }); c.restore();
    const tr = grita && !OPC.calmo ? (Math.random() - .5) * 2.4 : 0; figura(corpoDe(s.n), s.skin, L / 2 - d * (66 + (1 - u) * 130) + tr, 21 + GRD[corpoDe(s.n)][1] + Math.sin(quadro * .05) * 1.4 + tr, 1, d);
    for (let k = 0; k < 12; k++) { const v = .4 + acaso(k) * .8, y = A - (quadro * v + acaso(k + 3) * A) % A; c.fillStyle = F.cor; c.globalAlpha = .7; c.fillRect(acaso(k + 11) * L | 0, y | 0, 2, 2); } c.globalAlpha = 1;
    c.fillStyle = '#000'; c.fillRect(0, 0, L, 16 * u); c.fillRect(0, A - 14, L, 14);
  },

  // ---------------- a luta
  entradas() {
    const [p1, p2] = luta.p, nv = this.cfg.nivel ?? OPC.dificuldade, nada = {};
    if (this.demo) return [cpu(p1, p2, nv), cpu(p2, p1, nv)];
    if (this.treino) return [botoes(0), boneco(p2, p1)];
    if (luta.fase === 'finaliza') { const w = luta.ganhador, cpuVence = w === p2 && this.cfg.modo !== 'dois'; return [w === p1 ? botoes(0) : nada, w === p2 ? (cpuVence ? { magia: luta.tf === 64 } : botoes(1)) : nada]; }
    if (luta.fase !== 'luta') return [nada, nada];
    return [botoes(0), this.cfg.modo === 'dois' ? botoes(1) : cpu(p2, p1, nv)];
  },
  passo() {
    if (this.falas.length) return this.passoFala();
    const r = this.cfg.online ? SINC.passo() : passoLuta(this.entradas()); passoParticulas(); if (!this.demo) this.treme();
    if (this.demo && (luta.q > 60 * 26 || r === 'acabou')) return vai('titulo');
    if (this.treino) this.passoTreino(); if (quadro % 5 === 0 && ehToque() && !this.demo) botoesVivos();
    if (this.guia && (luta.fase === 'luta' && luta.tf > 200 || luta.round > 1)) { this.guia.remove(); this.guia = null; }
    if (luta.fase === 'finaliza' || luta.fase === 'final') trocaMusica('perigo'); else if (luta.fase === 'fim' && luta.placar.some(v => v >= luta.vencer)) trocaMusica(null); else if (!this.demo) trocaMusica(this.cfg.palco);
    if (r === 'acabou' && !this.fim) { this.fim = true; fimDaLuta(this.cfg); }
  },
  // celular ou controle vibra na mão de quem apanhou
  treme() { for (const k of this.cfg.online ? [REDE.eu] : this.cfg.modo === 'dois' ? [0, 1] : [0]) { const f = luta.p[k], [a, v] = this.antes[k] || [], d = a === f ? v - f.vida : 0; if (d > 0) vibra(k, d > 110 ? 3 : d > 45 ? 2 : 1); this.antes[k] = [f, f.vida]; } },
  desenha() { if (this.falas.length) this.desenhaFala(); else desenhaLuta({ semPlacar: false }); if (this.treino) this.desenhaTreino(); if (this.cfg.online) this.desenhaRede(); },
  desenhaRede() {
    if (REDE.ping) texto(Math.round(REDE.ping) + ' MS', L / 2, 205, REDE.ping < 90 ? '#8affa8' : REDE.ping < 170 ? '#ffe27a' : '#ff8a7a', 'center', 4.5);
    if (SINC.espera > 24 && !this.fim) { c.fillStyle = '#0a0612b0'; c.fillRect(0, 92, L, 32); texto(REDE.sumiu ? 'O RIVAL SAIU DA TELA. JÁ VOLTA?' : 'ESPERANDO O RIVAL' + '.'.repeat(quadro / 20 % 4 | 0), L / 2, 104, '#ffffff', 'center', 8); if (SINC.espera > 60 * 25) REDE.falha('caiu'); }
  },
  tecla(a) {
    if (this.demo) { if (!['esq', 'dir', 'cima', 'baixo'].includes(a)) vai('titulo'); return; }
    if (this.falas.length) { if (a === 'ok' || a === 'soco') this.proxima(); else if (a === 'volta' || a === 'pausa') this.acabaFala(); return; }
    if ((a === 'pausa' || a === 'volta') && !this.fim) this.pausa();
  },
  ponteiro(x, y, t) { if (t !== 'clica') return; if (this.demo) vai('titulo'); else if (this.falas.length) this.proxima(); },
  saiuDoFoco() { if (!this.cfg.online && !this.demo && !this.falas.length && !camadas.length && !this.fim && !this.treino && luta?.fase === 'luta') this.pausa(); },

  // ---------------- pausa
  pausa() {
    if (this.cfg.online) { toca('volta'); const m = criaMenu([{ nome: 'CONTINUAR', faz: fecha }, { nome: 'GOLPES', faz: abreGolpes }, { nome: 'CONTROLES', faz: () => abreControles() }, { nome: 'SAIR DA SALA', faz: saiDaSala }], { volta: fecha }); return void abre(painel('A LUTA NÃO PAROU', m.raiz), m.tecla); }
    toca('volta'); if (canal) canal.gain.setTargetAtTime(.22, au.currentTime, .05); calaNarrador();
    const volta = () => { fecha(); if (canal) canal.gain.setTargetAtTime(.75, au.currentTime, .05); }, treino = this.treino, op = OPT;
    const m = criaMenu([{ nome: 'CONTINUAR', faz: volta },
      ...(treino ? [{ nome: 'BONECO', valor: () => op.boneco, muda: d => op.boneco = BONECOS[gira(BONECOS.indexOf(op.boneco), d, BONECOS.length)] }, { nome: 'CAIXAS DE COLISÃO', valor: () => sim(op.caixas), muda: () => op.caixas = !op.caixas }, { nome: 'SUPER INFINITO', valor: () => sim(op.barra), muda: () => op.barra = !op.barra }] : []),
      { nome: 'GOLPES', faz: abreGolpes }, { nome: 'CONTROLES', faz: () => abreControles() }, { nome: 'OPÇÕES', faz: () => abreOpcoes() },
      { nome: 'RECOMEÇAR A LUTA', faz: () => { volta(); vai('luta', { ...this.cfg, revanche: true }); } },
      ...(T ? [] : [{ nome: this.cfg.equipes ? 'TROCAR OS TIMES' : 'TROCAR LUTADORES', faz: () => { volta(); volta2Selecao(this.cfg); } }]),
      { nome: 'SAIR PARA O MENU', faz: () => { if (T) confirma2(T.sobrevive ? 'Sair agora? Esta sequência de vitórias acaba aqui.' : 'Sair agora? Você continua deste rival quando quiser, pelo menu.', () => { volta(); vai('menu'); }); else { volta(); vai('menu'); } } },
    ], { volta });
    abre(painel('PAUSA', m.raiz), m.tecla);
  },

  // ---------------- treino
  montaTreino() { poe(el('p.treino', `${ehToque() ? 'Pausa' : 'Esc'}: mudar o boneco`)); },
  passoTreino() {
    luta.caixas = OPT.caixas; for (const f of luta.p) { const o = rivalDe(f); if (!o.mostra && f.st !== 'caido' && f.vida < VIDA) f.vida = Math.min(VIDA, f.vida + 25); if (f.vida < 200) f.vida = 200; if (OPT.barra && f.st !== 'super') f.barra = luta.times ? BARRA * NIVEIS_BARRA : BARRA; }
    if (luta.times) for (const T of luta.times) for (const f of T.lut) if (f.fora || f !== luta.p[T.k]) f.vida = VIDA;
    const f = luta.p[0]; if (f.mostra && f.verDano) this.ultimo = [f.verCombo, f.verDano]; if (this.ultimo && this.ultimo[1] > (this.melhor?.[1] || 0)) this.melhor = this.ultimo;
  },
  desenhaTreino() { const l = (s, y, k) => texto(s, L / 2, y, k, 'center', 5); const y = luta.times ? 68 : 36; if (this.ultimo) l(`ÚLTIMO COMBO: ${this.ultimo[0]} ${this.ultimo[0] > 1 ? 'GOLPES' : 'GOLPE'}, ${this.ultimo[1]} DE DANO`, y, '#fff3dc'); if (this.melhor) l(`MELHOR: ${this.melhor[1]} DE DANO`, y + 8, '#8affa8'); },
};
const BONECOS = ['Parado', 'Agachado', 'Pulando', 'Defende tudo', 'Luta de verdade'], OPT = { boneco: 'Parado', caixas: false, barra: true };
function boneco(f, o) {
  const tras = f.lado > 0 ? 'esq' : 'dir';
  if (OPT.boneco === 'Agachado') return { baixo: true }; if (OPT.boneco === 'Pulando') return { cima: luta.q % 90 < 3 };
  if (OPT.boneco === 'Defende tudo') return { [tras]: Math.abs(o.x - f.x) < 110 && o.st === 'golpe' || luta.magias.some(m => m.dono.k === o.k), baixo: o.golpe !== 'voadora' };
  return OPT.boneco === 'Luta de verdade' ? cpu(f, o, OPC.dificuldade) : {};
}

// ---------------------------------------------------------------- fim da luta: para onde ir
function fimDaLuta(cfg) {
  const k = luta.placar[0] > luta.placar[1] ? 0 : 1, w = luta.p[k], E = luta.estat[k], venci = k === 0; PROG.lutas++;
  const vida = luta.times ? luta.times[k].lut.reduce((a, f) => a + f.vida, 0) / luta.times[k].lut.length : w.vida;               // no time vale a média
  const nota = venci ? Math.round(vida * 8 + Math.max(0, luta.tempo) * 40 + E.maior * 400 + E.perfeitas * 300 + E.perfeitos * 3000) : 0, letra = nota >= 11500 ? 'S' : nota >= 8800 ? 'A' : nota >= 6000 ? 'B' : 'C';
  if (cfg.online) { REDE.placar[k]++; if (k === REDE.eu) PROG.vitorias++; }
  const d = { cfg, k, venci, nota, letra, estat: luta.estat, vida, lado: { n: w.n, skin: w.skin }, corpo: w.corpo, time: cfg.equipes?.[k], frase: sorteio(VITORIA[w.F.id]) };
  if (venci && cfg.modo !== 'dois') PROG.vitorias++;
  if (cfg.modo === 'sobrevivencia' && venci) { T.i++; T.vida = Math.min(VIDA, w.vida + 220); PROG.ondas = Math.max(PROG.ondas, T.i); salva(); return proximoSobrevivente(); }
  if (cfg.modo === 'torneio' && venci) T.pontos += nota;
  salva(); vai('resultado', d);
}

TELAS.resultado = {
  musica() { return this.d.cfg.modo === 'dois' || this.d.venci ? 'vitoria' : 'dialogo'; },
  entra(d) {
    this.d = d; this.t = 0; const F = ELENCO[d.lado.n], E = d.estat[d.k], cfg = d.cfg, seg = () => this.segue();
    const linha = (a, b) => el('p', [el('span', a), el('b', b)]);
    const quadroN = el('div.numeros', [linha('Maior combo', E.maior + (E.maior === 1 ? ' golpe' : ' golpes')), linha('Dano causado', E.dano.toLocaleString('pt-BR')), d.time ? linha('Golpes combinados', E.juntos || 0) : linha('Defesas perfeitas', E.perfeitas), linha('Supers', E.supers - (E.juntos || 0)), d.venci && cfg.modo !== 'dois' && linha('Pontos', d.nota.toLocaleString('pt-BR'))]);
    poe(el('div.vitoria' + (d.k ? '.direita' : ''), [el('p.sobe', cfg.online ? `${d.k === REDE.eu ? 'VOCÊ VENCEU' : 'O RIVAL VENCEU'}   ${REDE.placar.join(' X ')}` : cfg.modo === 'sobrevivencia' ? (T.i ? `${T.i} ${T.i === 1 ? 'RIVAL VENCIDO' : 'RIVAIS VENCIDOS'}` : 'NENHUM RIVAL VENCIDO') : d.time ? 'TIME VENCEDOR' : 'VENCEDOR'), el('h2' + (d.time ? '.time' : ''), d.time ? nomeDoTime(d.time) : F.nome), el('blockquote', '“' + d.frase + '”'), quadroN]), d.venci && cfg.modo !== 'dois' && el('div.nota.n' + d.letra, d.letra));
    const de = cfg.modo;
    const pede = op => () => { REDE.quer[REDE.eu] = op; REDE.diz({ t: 'quer', op }); this.combinam(); };
    this.m = cfg.online ? criaMenu([{ nome: 'REVANCHE', faz: pede('revanche') }, { nome: d.time ? 'TROCAR OS TIMES' : 'TROCAR LUTADORES', faz: pede('troca') }, { nome: 'SAIR DA SALA', faz: saiDaSala }], { classe: 'final' })
      : de === 'torneio' ? criaMenu([{ nome: d.venci ? 'SEGUIR' : 'CONTINUAR', faz: seg }], { classe: 'final' })
      : de === 'sobrevivencia' ? criaMenu([{ nome: 'TENTAR DE NOVO', faz: () => comecaSobrevivencia(T.eu) }, { nome: 'TROCAR LUTADOR', faz: () => vai('selecao', { modo: de }) }, { nome: 'MENU', faz: () => vai('menu') }], { classe: 'final' })
      : criaMenu([{ nome: 'REVANCHE', faz: () => vai('versus', { ...cfg, revanche: true, curto: false }) }, { nome: d.time ? 'TROCAR OS TIMES' : 'TROCAR LUTADORES', faz: () => volta2Selecao(cfg) }, { nome: 'TROCAR PALCO', faz: () => vai('palco', { ...cfg, palco: undefined, revanche: false, curto: false }) }, { nome: 'MENU', faz: () => vai('menu') }], { classe: 'final' });
    poe(this.m.raiz); this.combinam(); setTimeout(() => toca('vence', { F, corpo: d.corpo }), 300);
  },
  segue() { if (!this.d.venci) return vai('continua', this.d.cfg); T.i++; if (T.i < T.fila.length) { guardaSubida(); return vai('torre'); } zerou(); },
  // online: os dois precisam querer a revanche. Se um quiser trocar de lutador, os dois voltam para a seleção
  combinam() {
    if (nomeTela !== 'resultado' || !this.d.cfg.online) return; const [a, b] = REDE.quer, eu = REDE.quer[REDE.eu], ele = REDE.quer[1 - REDE.eu]; this.espera ||= this.m.raiz.appendChild(el('p.combina'));
    this.espera.textContent = eu && !ele ? 'Esperando o rival responder...' : ele && !eu ? (ele === 'troca' ? 'O rival quer trocar de lutador.' : 'O rival quer revanche!') : '';
    if (a && b && REDE.eu === 0) { REDE.quer = [null, null]; if (a === 'revanche' && b === 'revanche') REDE.leva({ tela: 'versus', d: { ...this.d.cfg, revanche: true, n: ++REDE.n } }); else REDE.leva({ tela: 'selecao', d: REDE.cfgSelecao() }); }
  },
  sai() { this.espera = null; },
  passo() { this.t++; }, tecla(a) { if (this.t > 20) this.m.tecla(a); },
  desenha() {
    const d = this.d, F = ELENCO[d.lado.n], u = seda(this.t / 20), s = d.k ? -1 : 1; c.save(); c.translate(L / 2, 120); c.scale(1.3, 1.3); c.translate(-L / 2, -120); cenario(d.cfg.palco, FASE / 2 + Math.sin(quadro * .006) * 40); c.restore();
    c.fillStyle = '#0a0612b8'; c.fillRect(0, 0, L, A); c.save(); c.globalAlpha = .4; c.fillStyle = F.cor; c.beginPath(); const x = d.k ? L : 0; c.moveTo(x, 0); c.lineTo(x + s * 190 * u, 0); c.lineTo(x + s * 120 * u, A); c.lineTo(x, A); c.fill(); c.restore();
    if (d.time) d.time.filter(m => m.n !== d.lado.n).forEach((m, i) => { const X = x + s * (i ? 142 : 44) - s * (1 - seda((this.t - 8 - i * 6) / 20)) * 160; figura(corpoDe(m.n), m.skin, X, 250, .56, s); c.save(); c.globalAlpha = .4; figura(corpoDe(m.n), m.skin, X, 250, .56, s, { cor: '#0a0612' }); c.restore(); });      // o time comemora atrás
    luz(x + s * 96, 110, 130, F.cor + '66'); figura(d.corpo, d.lado.skin, x + s * (100 - (1 - u) * 140), 268, .75, s); brasas(18, F.cor);
  },
};

// ---------------------------------------------------------------- continuar?
TELAS.continua = {
  musica: 'dialogo',
  entra(cfg) { this.cfg = cfg; this.t = 0; this.n = 9; T.continues++; T.pontos = 0; guardaSubida(); poe(el('p.aperte', ehToque() ? 'TOQUE PARA CONTINUAR' : 'APERTE ENTER PARA CONTINUAR'), el('p.rodape', 'Continuar zera os pontos desta subida.')); },
  passo() { if (++this.t % 66 === 0) { if (--this.n < 0) { toca('gongo'); return vai('menu'); } toca('conta'); } },
  tecla(a) { if (this.t < 20) return; if (a === 'ok' || a === 'soco') { toca('escolhe'); vai('versus', { ...lutaDaTorre(), revanche: true }); } else if (a === 'volta' || a === 'pausa') { this.t = 65 + (this.t / 66 | 0) * 66; } },
  ponteiro(x, y, t) { if (t === 'clica') this.tecla('ok'); },
  desenha() {
    fundoMenu('#4a6ad0', '#080a16'); const eu = T.eu, id = corpoDe(eu.n), v = this.t % 66; sprite(id, eu.skin, Q.caido, 128, 178, 1, { esc: 1.6 });
    for (let k = 0; k < 4; k++) { const a = quadro * .07 + k * 1.57; c.fillStyle = k % 2 ? '#ffffff' : '#ffd24a'; const x = 78 + Math.cos(a) * 20 | 0, y = 134 + Math.sin(a) * 6 | 0; c.fillRect(x - 2, y, 5, 1); c.fillRect(x, y - 2, 1, 5); }
    textao('CONTINUAR?', L / 2, 34, 22); const e = 1 + Math.max(0, 1 - v / 10) * .5; c.save(); c.translate(286, 128); c.scale(e, e); textao(String(Math.max(0, this.n)), 0, -36, 72, this.n < 4 ? ['#ffe0c0', '#ff8a5a', '#e8301a', '#9a1020'] : undefined); c.restore();
  },
};

// ---------------------------------------------------------------- terminou o torneio
function zerou() {
  const eu = T.eu, id = ELENCO[eu.n].id, nova = !PROG.zerou[id], final = FINAL_DE[id], semFicha = T.continues === 0 && eu.n !== SECRETO && !T.fila.includes(SECRETO);
  const cenasFinais = () => { PROG.zerou[id] = true; PROG.subida = null; const libera = !PROG.secreto; PROG.secreto = true; PROG.recorde = Math.max(PROG.recorde, T.pontos); salva();
    vai('cenas', { lista: final[1], titulo: final[0], skin: eu.n === SECRETO ? 0 : eu.skin, heroi: id, musica: 'final', depois: () => libera || !PROG.viuNovo ? vai('libera', { nova: nova ? eu.n : -1 }) : vai('creditos', { nova: nova ? eu.n : -1 }) }); };
  if (!semFicha) return cenasFinais();
  T.fila.push(SECRETO); T.skins.push(0); guardaSubida();                              // sem continuar nenhuma vez: a porta dos fundos se abre
  vai('cenas', { lista: eu.n === CHEFE ? REVELACAO.slice(1) : REVELACAO, musica: 'dialogo', depois: () => { PROG.secreto = true; PROG.viuNovo = false; salva(); vai('torre'); } });
}

// história em quadros: abertura, revelação e finais
TELAS.cenas = {
  musica() { return this.d.musica; },
  entra(d) { this.d = d; this.i = -1; const ids = new Set(d.lista.flatMap(s => s.fig.map(f => f[0]))); for (const id of ids) carregaLutador(QUEM[id], id === d.heroi ? d.skin : 0).catch(() => {}); poe(d.titulo && (this.tit = el('p.titulo', d.titulo)), this.caixa = el('p.narra'), el('div.pe.solto.canto', ajuda([tOk(), 'avançar'], [tVolta(), 'pular']))); this.proxima(); },
  proxima() { if (++this.i >= this.d.lista.length) { this.i--; return this.d.depois(); } this.t = 0; this.letras = 0; const s = this.d.lista[this.i]; carregaPalco(s.palco); this.caixa.replaceChildren(el('span', ''), el('span.falta', s.s)); if (s.palco === 'vazio') toca('falha'); },
  passo() { const s = this.d.lista[this.i].s, n = Math.min(s.length, ++this.t * .7 | 0); if (n !== this.letras) { this.letras = n; this.caixa.firstChild.textContent = s.slice(0, n); this.caixa.lastChild.textContent = s.slice(n); if (n % 3 === 0) toca('digita'); } if (this.t > s.length / .7 + 150 + s.length) this.tecla('ok'); },
  tecla(a) { if (trocando) return; if (a === 'ok' || a === 'soco') { const n = this.d.lista[this.i].s.length; if (this.letras < n) this.t = Math.ceil(n / .7); else { toca('mexe'); this.proxima(); } } else if (a === 'volta' || a === 'pausa') this.d.depois(); },
  ponteiro(x, y, t) { if (t === 'clica') this.tecla('ok'); },
  desenha() {
    const s = this.d.lista[this.i], u = seda(this.t / 24); c.save(); c.beginPath(); c.rect(0, 14, L, 150); c.clip(); const z = 1.12 + this.t * .00012; c.translate(L / 2, 156); c.scale(z, z); c.translate(-L / 2, -CHAO); churrasqueiraFria = !!s.frio; cenario(s.palco, (s.cam ?? FASE / 2) - 20 + this.t * .06); churrasqueiraFria = false;
    if (s.escuro) { c.fillStyle = `rgba(8,4,20,${s.escuro})`; c.fillRect(-20, -20, L + 40, A + 40); }
    s.fig.forEach(([id, p, x, lado], k) => { const n = QUEM[id], X = 200 + (x - 200) + lado * (1 - seda((this.t - k * 5) / 22)) * -40; c.globalAlpha = seda((this.t - k * 5) / 16); sombra(X, 0); const passo = p === 'andaA' ? (quadro / 9 | 0) % 2 ? Q.andaB : Q.andaA : Q[p]; if (p === 'parado') desenhaBase(corpoDe(n), id === this.d.heroi ? this.d.skin : 0, X, CHAO + 1, lado, 0, k); else sprite(corpoDe(n), (id === this.d.heroi ? this.d.skin : 0), passo, X, CHAO + 1, lado, { sy: p === 'parado' || p === 'vence' ? 1 + Math.sin(quadro * .08 + k) * .012 : 1 }); c.globalAlpha = 1; });
    c.restore(); c.fillStyle = `rgba(6,3,12,${1 - u})`; c.fillRect(0, 0, L, A); c.fillStyle = '#07040c'; c.fillRect(0, 0, L, 14); c.fillRect(0, 164, L, A - 164); c.fillStyle = '#b8923e'; c.fillRect(0, 163, L, 1); c.fillRect(0, 14, L, 1);
  },
};

// ---------------------------------------------------------------- novo desafiante
TELAS.libera = {
  musica: 'jardim',
  entra(d) { this.d = d; this.t = 0; PROG.viuNovo = true; carregaPalco('jardim'); salva(); carregaLutador(SECRETO, 0).catch(() => {}); poe(el('p.rodape.claro', ELENCO[SECRETO].nome + ' entrou na tela de seleção.')); setTimeout(() => toca('libera'), 500); },
  passo() { this.t++; }, tecla(a) { if (this.t > 60 && ['ok', 'soco', 'volta', 'pausa'].includes(a)) vai('creditos', this.d); }, ponteiro(x, y, t) { if (t === 'clica') this.tecla('ok'); },
  desenha() { cenario('jardim', FASE / 2 + Math.sin(quadro * .01) * 80); c.fillStyle = '#06100870'; c.fillRect(0, 0, L, A); luz(L / 2, 130, 150, '#c8ff8a66'); const e = seda(this.t / 40); figura(corpoDe(SECRETO), 0, L / 2, 214, .5, 1, { alfa: e }); if (quadro % 44 < 32) textao('NOVO DESAFIANTE!', L / 2, 18, 18, ['#ffffff', '#e4ffb8', '#8ad84a', '#3a7a2a']); },
};

// ---------------------------------------------------------------- créditos
TELAS.creditos = {
  musica: 'final',
  entra(d) { this.y = 0; this.d = d || {}; const r = el('div.rolo', CREDITOS.map(([s, tipo]) => el('p' + (tipo === 'título' ? '.t' : tipo === 'parte' ? '.s' : ''), s || '\u00a0'))); this.rolo = r; poe(el('div.creditos', r), el('div.pe.solto.canto', ajuda([tVolta(), 'voltar']))); if (this.d.nova >= 0) recado(`Skin dourada de ${ELENCO[this.d.nova].nome} liberada!`); },
  passo() { this.y += apertadas.size || toque.size ? 1.6 : .42; this.rolo.style.transform = `translateY(calc(var(--u) * ${(132 - this.y).toFixed(2)}))`; if (this.y > this.rolo.offsetHeight / (tela.clientWidth / L) + 134) vai('titulo'); },
  tecla(a) { if (['volta', 'pausa', 'ok'].includes(a)) { toca('volta'); vai(T ? 'titulo' : 'menu'); } }, ponteiro(x, y, t) { if (t === 'clica') this.tecla('ok'); },
  desenha() { cenario('laje', FASE / 2 + Math.sin(quadro * .003) * 110); c.fillStyle = '#0a0416a8'; c.fillRect(0, 0, L, A); NORMAIS.forEach((n, k) => { const x = ((k * 58 - quadro * .5) % (NORMAIS.length * 58) + NORMAIS.length * 58) % (NORMAIS.length * 58) - 60; if (x < L + 50) sprite(ELENCO[n].id, 0, (quadro / 9 | 0) % 2 ? Q.andaB : Q.andaA, x, A - 2, -1); }); },
};

// ---------------------------------------------------------------- arquivo: perfis, história e finais
TELAS.arquivo = {
  musica: 'treino', n: 0,
  entra() {
    this.t = 0; for (const n of NORMAIS) carrega('g_' + arquivo(ELENCO[n].id, 0)).catch(() => {}); if (PROG.secreto) carregaLutador(SECRETO, 0).catch(() => {});
    const ficha = this.ficha = el('div.perfil'), abreFinal = n => { const id = ELENCO[n].id; if (!PROG.zerou[id]) return toca('erro'); vai('cenas', { lista: FINAL_DE[id][1], titulo: FINAL_DE[id][0], heroi: id, skin: 0, musica: 'final', depois: () => vai('arquivo') }); };
    this.m = criaMenu([...ELENCO.map((F, n) => ({ n, nome: liberado(n) ? F.nome : '???', faz: () => abreFinal(n) })), { n: -1, nome: 'A CHAMA', faz: () => vai('cenas', { lista: ABERTURA, musica: 'dialogo', depois: () => vai('arquivo') }) }, { n: -2, nome: 'CRÉDITOS', faz: () => vai('creditos') }], { classe: 'nomes', inicial: this.n, volta: () => vai('menu'), foco: (it, k) => { this.n = k; this.quem = it.n; this.t = 0; this.mostra(it.n); } });
    poe(el('p.titulo', 'ARQUIVO DA RESENHA'), this.m.raiz, ficha, el('div.pe.solto.canto', ajuda([tVolta(), 'voltar'])));
  },
  mostra(n) {
    if (n === -2) return this.ficha.replaceChildren(el('h2', 'CRÉDITOS'), el('p.sub', 'QUEM FEZ ESSA BAGUNÇA'), el('p', 'A turma toda, o som, os palcos e os agradecimentos de sempre.'), el('p.sub.acao', `${tOk()}: ver os créditos`));
    if (n < 0) return this.ficha.replaceChildren(el('h2', 'A CHAMA'), el('p.sub', 'COMO TUDO COMEÇOU'), el('p', 'Toda sexta a turma se junta na laje, e toda sexta a Chama da Resenha acende sozinha. Até que alguém a levou embora.'), el('p.dado', [el('b', 'Lutas'), ` ${PROG.lutas} disputadas, ${PROG.vitorias} vencidas`]), el('p.dado', [el('b', 'Torneio'), ` recorde de ${PROG.recorde.toLocaleString('pt-BR')} pontos`]), el('p.dado', [el('b', 'Sobrevivência'), ` ${PROG.ondas} seguidas`]), el('p.sub.acao', `${tOk()}: ver a abertura`));
    const F = ELENCO[n], P = PERFIS[F.id]; if (!liberado(n)) return this.ficha.replaceChildren(el('h2', '???'), el('p.sub', 'O CONVITE EM BRANCO'), el('p', `${CONVITES.quantos[0].toUpperCase() + CONVITES.quantos.slice(1)} convites foram enviados. Um deles não tinha nome. Zere o torneio para descobrir de quem ele é.`));
    this.ficha.replaceChildren(el('h2', F.nome), el('p.sub', F.apelido), el('p', P.sobre), el('p.dado', [el('b', 'Quer'), ' ' + P.quer]), el('p.dado', [el('b', 'Gosta'), ' ' + P.gosta]), el('p.dado', [el('b', 'Odeia'), ' ' + P.odeia]), el('p.dado', [el('b', 'Magia'), ' ' + F.magia.nome]), el('p.dado', [el('b', 'Super'), ' ' + F.super.nome]), el('p.dado', [el('b', 'Finalização'), ' ' + FINAIS[F.id].nome]), el('p.sub.acao', PROG.zerou[F.id] ? `${tOk()}: ver o final` : 'Final bloqueado: zere o torneio com ' + F.nome));
  },
  passo() { this.t++; }, tecla(a) { this.m.tecla(a); },
  desenha() { const n = this.quem, F = ELENCO[n] || { cor: '#ff6a2a' }, u = seda(this.t / 14); fundoMenu(F.cor); luz(330, 120, 120, F.cor + '55'); if (n < 0) { this.fogo ||= criaFogo(64, 92, true); if (quadro % 2) this.fogo.passo(1.15); luz(336, 140, 120, '#ff9a3a88'); c.drawImage(this.fogo, 272, 24, 128, 184); } else if (!liberado(n)) figura(ELENCO[NORMAIS[(quadro / 20 | 0) % NORMAIS.length]].id, 0, 336, 214, .56, -1, { cor: '#160b26' }); else figura(corpoDe(n), 0, 336 + (1 - u) * 40, 216, .56, -1, { alfa: u }); },
};
