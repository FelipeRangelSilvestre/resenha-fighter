// =====================================================================
//  INTERFACE: tamanho da tela, troca de telas e peças de menu.
// =====================================================================
const $ = id => document.getElementById(id), ui = $('ui');
const TELAS = {};                      // cada tela: { musica, entra(dados), sai(), passo(), desenha(), tecla(acao, jogador), ponteiro(x, y, tipo) }
let telaAtual = null, nomeTela = '', trocando = false, naFila = null, indo = [];

// cria um elemento: el('button.item', 'texto', { onclick })
function el(tag, conteudo = '', props = {}) {
  const [nome, ...classes] = tag.split('.'), e = document.createElement(nome || 'div'); e.className = classes.join(' ');
  if (Array.isArray(conteudo)) e.append(...conteudo.filter(Boolean)); else if (conteudo instanceof Node) e.append(conteudo); else e.textContent = conteudo;
  for (const k in props) if (k in e || k.startsWith('on')) e[k] = props[k]; else e.setAttribute(k, props[k]);
  return e;
}

const poe = (...nos) => ui.append(...nos.filter(Boolean));          // põe elementos na tela atual

// ---------------------------------------------------------------- tamanho: 16:9 ocupando a janela toda
function ajustaTela() {
  const W = innerWidth, H = innerHeight, retrato = ehToque() && H > W * 1.05;
  document.body.classList.toggle('retrato', retrato);
  const h = retrato ? Math.min(H * .5, W * 9 / 16) : H, w = Math.min(W, h * 16 / 9), alt = w * 9 / 16, q = $('quadro');
  q.style.width = w + 'px'; q.style.height = alt + 'px'; document.documentElement.style.setProperty('--u', w / L + 'px'); document.documentElement.style.setProperty('--H', H + 'px');
  const quer = OPC.qualidade ? [0, 2, 4, 6][OPC.qualidade] : w * (devicePixelRatio || 1) > 900 && !lento ? 4 : 2;
  if (quer !== ESC || tela.width !== L * quer) { ESC = quer; tela.width = L * ESC; tela.height = A * ESC; }
}
let lento = false;                     // vira true se o aparelho não der conta da resolução alta
async function telaCheia() {
  if (ehIphone && !document.documentElement.requestFullscreen) return NO_SITE ? abreApp() : recado('No iPhone, a tela cheia só funciona no site do jogo, pelo ícone na tela de início.');
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); try { await screen.orientation.lock('landscape'); } catch { } }
  } catch { recado('Seu navegador não liberou a tela cheia aqui. Tente abrir o jogo em uma aba só dele.'); }
}
addEventListener('resize', ajustaTela);
document.addEventListener('fullscreenchange', () => { ajustaTela(); marcaFerramentas(); telaAtual?.aoMudarTela?.(); });
let tempoRecado; function recado(s) { const r = $('recado'); r.textContent = s; r.classList.add('ver'); clearTimeout(tempoRecado); tempoRecado = setTimeout(() => r.classList.remove('ver'), 4200); }

// ---------------------------------------------------------------- troca de tela com cortina
function vai(nome, dados = {}, corte = true) {
  if (trocando) { if (nome !== indo[0] || dados !== indo[1] && Object.keys(dados).length) naFila = [nome, dados, corte]; return; } trocando = true; indo = [nome, dados];          // pediu outra tela no meio da troca: espera a vez
  const cortina = $('cortina'), troca = () => {
    telaAtual?.sai?.(); ui.replaceChildren(); ui.className = ''; toque.clear(); nomeTela = nome; telaAtual = TELAS[nome]; $('quadro').dataset.tela = nome;
    telaAtual.entra?.(dados); if (telaAtual.musica !== undefined) trocaMusica(typeof telaAtual.musica === 'function' ? telaAtual.musica() : telaAtual.musica);
  };
  const livreDeNovo = () => { trocando = false; if (naFila) { const f = naFila; naFila = null; vai(...f); } };
  if (!corte) { troca(); return livreDeNovo(); }
  cortina.className = 'fecha'; toca('corte');
  setTimeout(() => { try { troca(); } finally { cortina.className = 'abre'; livreDeNovo(); setTimeout(() => { if (!trocando) cortina.className = ''; }, 320); } }, OPC.calmo ? 60 : 250);
}

// ---------------------------------------------------------------- lista de menu, igual para teclado, controle, mouse e toque
// itens: { nome, desc, faz(), valor(), muda(direção), travado }
function criaMenu(itens, { volta, foco, inicial = 0, classe = '' } = {}) {
  let n = -1; const raiz = el('div.menu' + (classe ? '.' + classe : '')); raiz.setAttribute('role', 'menu');
  const linhas = itens.map((it, k) => {
    const b = el('button.item' + (it.travado ? '.travado' : ''), [el('span.nome', it.nome), it.valor && el('span.valor')], { type: 'button', role: 'menuitem' });
    if (it.valor) { const v = b.querySelector('.valor'); if (it.muda) { v.append(el('i.seta', '', { 'data-d': -1 }), el('b'), el('i.seta.d', '', { 'data-d': 1 })); } else v.append(el('b')); }
    b.onpointerenter = e => { if (e.pointerType === 'mouse') vaiPara(k); };
    b.onfocus = () => vaiPara(k, false);
    b.onclick = e => { usaSom(); vaiPara(k); const d = e.target.closest?.('.seta')?.dataset.d; d ? muda(+d) : usa(); };
    raiz.append(b); return b;
  });
  const atualiza = () => itens.forEach((it, k) => { if (it.valor) { const v = it.valor(), b = linhas[k].querySelector('.valor b'); if (Array.isArray(v)) { b.className = 'barra'; b.style.setProperty('--v', v[0] / v[1]); b.textContent = v[0]; } else b.textContent = v; } });
  function vaiPara(k, som = true) { if (k === n) return; linhas[n]?.classList.remove('sel'); n = k; const b = linhas[n]; b.classList.add('sel'); b.scrollIntoView?.({ block: 'nearest' }); if (som && raiz.isConnected) toca('mexe'); foco?.(itens[n], n); }
  function muda(d) { const it = itens[n]; if (!it?.muda) return; it.muda(d); atualiza(); toca('mexe'); }
  function usa() { const it = itens[n]; if (!it) return; if (it.travado) return toca('erro'); if (it.faz) { toca('ok'); it.faz(); atualiza(); } else if (it.muda) muda(1); }
  function tecla(a) {
    if (a === 'cima' || a === 'baixo') { let k = n; do k = (k + (a === 'baixo' ? 1 : itens.length - 1)) % itens.length; while (itens[k].pula && k !== n); vaiPara(k); }
    else if (a === 'esq' || a === 'dir') muda(a === 'dir' ? 1 : -1);
    else if (a === 'ok' || a === 'soco') usa();
    else if ((a === 'volta' || a === 'pausa') && volta) { toca('volta'); volta(); }
  }
  atualiza(); vaiPara(inicial, false); raiz.classList.add('entra');
  return { raiz, tecla, atualiza, vaiPara, get n() { return n; } };
}
const gira = (v, d, n) => (v + d + n) % n;

// barra de ajuda embaixo: [['Enter', 'escolher'], ...]
function ajuda(...pares) { return el('div.ajuda', pares.map(([t, s]) => el('span', [el('kbd', t), document.createTextNode(' ' + s)]))); }
const tOk = () => usaControle ? 'A' : 'Enter', tVolta = () => usaControle ? 'B' : 'Esc';

// ---------------------------------------------------------------- botões fixos: pausa, som e tela cheia
function marcaFerramentas() { $('bSom').setAttribute('aria-pressed', OPC.volGeral > 0); $('bCheia').setAttribute('aria-pressed', !!document.fullscreenElement); }
let volAntes = 8;
$('bSom').onclick = () => { usaSom(); if (OPC.volGeral) { volAntes = OPC.volGeral; OPC.volGeral = 0; calaNarrador(); } else OPC.volGeral = volAntes; ajustaVolumes(); salva(); marcaFerramentas(); $('bSom').blur(); };
$('bCheia').onclick = () => { usaSom(); telaCheia(); $('bCheia').blur(); };
$('bPausa').onclick = () => { manda('pausa'); $('bPausa').blur(); };
$('bVolta').onclick = () => { manda('volta'); $('bVolta').blur(); };                    // só aparece no toque

// ---------------------------------------------------------------- opções
const sim = v => v ? 'Sim' : 'Não';
function itensOpcoes() {
  const vol = (nome, k, desc) => ({ nome, desc, valor: () => [OPC[k], 10], muda: d => { OPC[k] = limita(OPC[k] + d, 0, 10); ajustaVolumes(); salva(); marcaFerramentas(); if (k === 'volEfeitos') toca('medio'); if (k === 'volVozes' && au) fala(au.currentTime + .02, ELENCO[0], 'a', 'e', .16, 1.7, 1.3, .5); } });
  const liga = (nome, k, desc) => ({ nome, desc, valor: () => sim(OPC[k]), muda: () => { OPC[k] = !OPC[k]; salva(); aplicaOpcoes(); } });
  return [
    { nome: 'Dificuldade', desc: 'Reflexo e esperteza da CPU. No torneio ela ainda melhora a cada luta.', valor: () => DIFICULDADES[OPC.dificuldade], muda: d => { OPC.dificuldade = gira(OPC.dificuldade, d, 4); salva(); } },
    { nome: 'Rounds para vencer', desc: 'Quantos rounds alguém precisa ganhar para levar a luta.', valor: () => OPC.rounds, muda: d => { OPC.rounds = gira(OPC.rounds - 1, d, 3) + 1; salva(); } },
    { nome: 'Tempo do round', desc: 'Em segundos. Quem tiver mais vida no fim leva o round.', valor: () => OPC.tempo || 'Sem limite', muda: d => { const v = [30, 60, 99, 0]; OPC.tempo = v[gira(v.indexOf(OPC.tempo), d, 4)]; salva(); } },
    { nome: 'Conversa antes da luta', desc: 'As provocações entre os lutadores antes do round 1.', valor: () => sim(OPC.dialogos), muda: () => { OPC.dialogos = !OPC.dialogos; salva(); } },
    vol('Volume geral', 'volGeral', 'Vale para tudo.'), vol('Música', 'volMusica', 'Cada palco tem a sua.'), vol('Efeitos', 'volEfeitos', 'Golpes, magias e menus.'), vol('Vozes', 'volVozes', 'Gritos dos lutadores e narrador.'),
    { nome: 'Narrador', desc: temNarrador() ? 'Usa a voz em português do seu aparelho.' : 'Este aparelho não tem uma voz em português instalada.', valor: () => sim(OPC.narrador), muda: () => { OPC.narrador = !OPC.narrador; salva(); if (OPC.narrador) narra('Resenha Fighter!'); } },
    liga('Tela treme nos golpes', 'tremor', 'Desligue se o tremor incomodar.'), liga('Clarões', 'clarao', 'Desligue se você tem sensibilidade à luz.'), liga('Filtro de TV antiga', 'crt', 'Linhas de tela como nas TVs de tubo.'),
    { nome: 'Qualidade da imagem', desc: 'Automática escolhe o melhor para o seu aparelho.', valor: () => ['Automática', 'Leve', 'Alta', 'Máxima'][OPC.qualidade], muda: d => { OPC.qualidade = gira(OPC.qualidade, d, 4); lento = false; salva(); ajustaTela(); } },
    NO_SITE && !INSTALADO && { nome: ehIphone ? 'Tela cheia no iPhone' : 'App para Android', desc: ehIphone ? 'Como deixar o jogo na tela de início.' : 'Baixe o jogo e jogue sem internet.', faz: () => abreApp() },
    !NO_APP && !INSTALADO && !(ehIphone && !document.documentElement.requestFullscreen) && { nome: 'Tela cheia', desc: 'Atalho: Alt + Enter.', valor: () => sim(!!document.fullscreenElement), muda: () => telaCheia() },
    { nome: 'Controles', desc: ehToque() ? 'Botões na tela, controle e golpes.' : 'Teclado, controle e golpes.', faz: () => abreControles() },
    { nome: 'Progresso salvo', desc: 'O jogo salva sozinho. Aqui você leva o progresso para outro aparelho.', faz: () => abreSave() },
  ].filter(Boolean);
}
function aplicaOpcoes() { document.body.classList.toggle('crt', OPC.crt); ajustaToque(); ajustaVolumes(); marcaFerramentas(); }

// painéis que abrem por cima da tela atual (opções, controles, confirmação). O de cima recebe as teclas
const camadas = [];                                               // passo: chamado a cada quadro enquanto o painel está na frente
function abre(no, tecla, aoFechar, passo) { const p = el('div.sobre', [no]); $('sobre').append(p); camadas.push({ p, tecla, aoFechar, passo }); return p; }
function fecha() { const q = camadas.pop(); if (!q) return; q.p.remove(); q.aoFechar?.(); }
function painel(titulo, corpo, rodape) { return el('section.painel', [el('h2', titulo), corpo, rodape, el('button.fechar', 'x', { type: 'button', 'aria-label': 'Fechar', onclick: () => manda('volta') })]); }

function abreOpcoes(aoFechar) {
  const desc = el('p.desc'), m = criaMenu(itensOpcoes(), { classe: 'lista', volta: fecha, foco: it => desc.textContent = it.desc });
  abre(painel('OPÇÕES', m.raiz, el('div.pe', [desc, ajuda(['Setas', 'mudar'], [tVolta(), 'voltar'])])), m.tecla, aoFechar); abre.menuOpcoes = m;
}
function confirma2(pergunta, faz) {
  const m = criaMenu([{ nome: 'Não', faz: fecha }, { nome: 'Sim', faz: () => { fecha(); faz(); } }], { volta: fecha, classe: 'lado' });
  const bt = m.tecla; abre(painel('TEM CERTEZA?', el('div', [el('p.pergunta', pergunta), m.raiz])), a => bt(a === 'esq' ? 'cima' : a === 'dir' ? 'baixo' : a));
}

// ---------------------------------------------------------------- controles: tudo que muda o jeito de jogar
function abreControles(aoFechar) {
  const desc = el('p.desc'), ligados = () => { const n = controles().length; return n ? n + (n === 1 ? ' ligado' : ' ligados') : 'nenhum ligado'; }; let antes = ligados();
  const m = criaMenu([
    (ehToque() || navigator.maxTouchPoints > 0) && { nome: 'Botões na tela', desc: 'Tamanho, transparência e lado dos botões do celular.', faz: abreToque },
    { nome: 'Controle', desc: 'Teste e escolha os botões. Vale para USB e Bluetooth.', valor: ligados, faz: abrePads },
    { nome: 'Teclado', desc: 'Ver e trocar as teclas dos dois jogadores.', faz: abreTeclas },
    { nome: 'Vibrar nos golpes', desc: 'Treme o celular ou o controle quando você apanha.', valor: () => sim(OPC.vibra), muda: () => { OPC.vibra = !OPC.vibra; salva(); vibra(0, 2); } },
    { nome: 'Golpes', desc: 'O que cada comando faz na luta.', faz: abreGolpes },
  ].filter(Boolean), { volta: fecha, classe: 'lista.curta', foco: it => desc.textContent = it.desc });
  abre(painel('CONTROLES', m.raiz, el('div.pe', [desc, ajuda([tOk(), 'abrir'], [tVolta(), 'voltar'])])), m.tecla, aoFechar, () => { if (antes !== (antes = ligados())) m.atualiza(); });
}

// golpes e truques, com o nome do botão que a pessoa está usando
function abreGolpes() {
  // [golpe] vira o botão que a pessoa usa
  const linhas = [['Correr', 'dois toques para a frente. Para trás, dois toques recuam'], ['Defender', 'segure para trás. Abaixe contra rasteira, fique em pé contra voadora'], ['Defesa perfeita', 'aperte para trás na hora exata do golpe'], ['Combo', '[soco] [chute] [magia] em sequência'], ['Gancho', 'baixo + [soco]'], ['Rasteira', 'baixo + [chute]'], ['Magia', '[magia] ou baixo, frente, [soco]'], ['Agarrão', '[agarra] ou [soco] + [chute]. O mesmo comando escapa'], ['Super', '[super] ou [chute] + [magia], com a barra cheia'], ['Em equipe', '[ajuda] chama o parceiro, [troca] põe ele na luta e baixo + [super] ataca junto']];
  const monta = s => s.split(/\[(\w+)\]/).map((p, k) => !(k % 2) ? document.createTextNode(p) : ehToque() ? el('i.desenho', '', { 'data-bt': p, title: NOMES[p], 'aria-label': NOMES[p] }) : el('kbd', nomeBotao(0, p)));
  abre(painel('GOLPES', el('div.dicas.largas', linhas.map(([a, s]) => el('p', [el('b', a + ' '), ...monta(s)]))), el('div.pe', [el('p.desc', ''), ajuda([tVolta(), 'voltar'])])), a => { if (['volta', 'pausa', 'ok', 'soco'].includes(a)) { toca('volta'); fecha(); } });
}

// botões na tela: o painel fica no meio e os botões aparecem dos lados, do jeito que vão ficar
function abreToque() {
  const t = OPC.toque, muda = () => { salva(); ajustaToque(); };
  const m = criaMenu([
    { nome: 'Tamanho', valor: () => ['Pequeno', 'Normal', 'Grande', 'Enorme'][t.tam], muda: d => { t.tam = limita(t.tam + d, 0, 3); muda(); } },
    { nome: 'Aparência', valor: () => ['Fraca', 'Média', 'Forte'][t.alfa], muda: d => { t.alfa = limita(t.alfa + d, 0, 2); muda(); } },
    { nome: 'Direcional', valor: () => t.troca ? 'Direita' : 'Esquerda', muda: () => { t.troca = !t.troca; muda(); } },
    { nome: 'Voltar ao padrão', faz: () => { Object.assign(t, OPC_PADRAO.toque); muda(); } },
  ], { volta: fecha, classe: 'estreita' });
  document.body.classList.add('previa'); ajustaToque(); abre(painel('BOTÕES NA TELA', m.raiz), m.tecla, () => document.body.classList.remove('previa'));
}

// controles ligados: os botões acendem quando são apertados
function abrePads() {
  const lista = el('div.pads'), desc = el('p.desc'), acoes = ['soco', 'chute', 'magia', 'agarra', 'super', 'ajuda', 'troca', ...DIRECOES]; let quais, luzes = [];
  const monta = () => {
    const ps = controles(); quais = ps.map(p => p.index + p.id).join(); luzes = [];
    lista.replaceChildren(...ps.map(p => { const L = {}; luzes.push([p.index, L]); return el('div.pad', [el('b', nomePad(p)), el('div', acoes.map(a => L[a] = el('span', [el('i', NOMES[a].split(' ')[0]), el('kbd', DIRECOES.includes(a) ? { esq: '←', dir: '→', cima: '↑', baixo: '↓' }[a] : nomeNoPad(p, a))])))]); }));
    if (!ps.length) lista.append(el('p.vazio', 'Nenhum controle encontrado. Ligue pelo USB ou pelo Bluetooth e aperte qualquer botão nele.'));
  };
  const m = criaMenu([
    { nome: 'Testar', desc: 'Aperte os botões do controle: eles acendem em cima.' },
    { nome: 'Escolher os botões', desc: 'O jogo pede um golpe de cada vez e você aperta o botão que quer.', faz: () => { if (controles().length) escolheBotoes(monta); else { toca('erro'); recado('Ligue o controle e aperte um botão nele primeiro.'); } } },
    { nome: 'Voltar ao padrão', desc: 'Desfaz a sua escolha de botões.', faz: () => { for (const p of controles()) delete OPC.pads[p.id]; salva(); monta(); } },
  ], { volta: fecha, foco: it => desc.textContent = it.desc });
  monta();                                                        // em "Testar", os botões do próprio controle só acendem: não confirmam nem voltam
  abre(painel('CONTROLE', el('div.testa', [lista, m.raiz]), el('div.pe', [desc, ajuda(['Setas', 'mudar'], ['Esc', 'voltar'])])), (a, j, disp = '') => { if (disp[0] === 'p' && m.n === 0 && a !== 'cima' && a !== 'baixo') return; m.tecla(a); }, null,
    () => { const ps = controles(); if (ps.map(p => p.index + p.id).join() !== quais) monta(); for (const [n, L] of luzes) { const p = ps.find(p => p.index === n), q = p && apertados(p); if (q) for (const a in L) L[a].classList.toggle('on', q[a]); } });
}
// pede um botão para cada golpe. Controle sem padrão conhecido também ensina as direções e a pausa
function escolheBotoes(aoAcabar) {
  const solto = new Map(controles().map(p => [p.index, comoEsta(p)])), novo = {}, titulo = el('p.pergunta'), aviso = el('p.desc.meio'), nomeDe = a => a === 'start' ? 'Pausa' : NOMES[a]; let dono = null, fila = null, k = 0, espera = true;
  const pede = () => { titulo.textContent = 'Aperte o botão de ' + nomeDe(fila[k]).toUpperCase(); };
  const acaba = ok => { if (ok && dono !== null) { const p = controles().find(p => p.index === dono); if (p) { OPC.pads[p.id] = { ...OPC.pads[p.id], ...novo }; salva(); toca('escolhe'); recado('Botões salvos para este controle.'); } } fecha(); aoAcabar(); };
  fila = ['soco', 'chute', 'magia', 'agarra', 'super', 'ajuda', 'troca']; if (controles().every(p => p.mapping !== 'standard')) fila = [...DIRECOES, ...fila, 'start']; pede(); capturaPad = true;
  abre(painel('SEUS BOTÕES', el('div', [titulo, aviso]), el('div.pe', [el('p.desc', 'Um de cada vez.'), ajuda(['Enter', 'pular este'], ['Esc', 'desistir'])])), (a, j, disp = '') => {
    if (disp[0] === 'p') return; if (a === 'volta' || a === 'pausa') { toca('volta'); acaba(false); } else if (a === 'ok') { if (++k === fila.length) acaba(true); else { toca('mexe'); pede(); } }
  }, () => capturaPad = false, () => {
    const ps = controles().filter(p => dono === null || p.index === dono); if (!ps.length) return; let algum = false;
    for (const p of ps) {
      if (!solto.has(p.index)) solto.set(p.index, comoEsta(p)); const cod = apertoNovo(p, solto.get(p.index)); if (!cod) continue; algum = true; if (espera) continue;
      const a = fila[k], usado = Object.keys(novo).find(x => novo[x] === cod && cod[0] !== 'h'); espera = true;
      if (cod[0] === 'h' && !DIRECOES.includes(a)) { aviso.textContent = 'O direcional já serve para andar. Escolha outro botão.'; toca('erro'); return; }
      if (usado) { aviso.textContent = `Esse botão já é o de ${nomeDe(usado).toLowerCase()}.`; toca('erro'); return; }
      dono = p.index; novo[a] = cod; aviso.textContent = ''; toca('ok'); if (++k === fila.length) return acaba(true); pede(); return;
    }
    if (!algum) espera = false;                                    // só vale o próximo aperto depois de soltar tudo
  });
}

// ---------------------------------------------------------------- teclado: ver e trocar as teclas
function abreTeclas() {
  let j = 0, linha = 0; const tabela = el('div.teclas');
  const acoes = Object.keys(TECLAS_PADRAO[0]);
  function desenhaTabela() {
    tabela.replaceChildren(el('span'), el('b', 'Jogador 1'), el('b', 'Jogador 2'),
      ...acoes.flatMap((a, k) => [el('span.acao', NOMES[a]), ...[0, 1].map(q => el('button.tecla' + (k === linha && q === j ? '.sel' : ''), nomeTecla(OPC.teclas[q][a]), { type: 'button', onclick: () => { linha = k; j = q; troca(); }, onpointerenter: () => { if (!captura) { linha = k; j = q; marca(); } } }))]));
  }
  const marca = () => [...tabela.querySelectorAll('.tecla')].forEach((b, i) => b.classList.toggle('sel', i === linha * 2 + j));
  function troca() {
    desenhaTabela(); const b = tabela.querySelectorAll('.tecla')[linha * 2 + j]; b.textContent = 'aperte...'; b.classList.add('espera'); toca('ok');
    captura = cod => { if (!['Escape', 'Enter', 'Space', 'Backspace', 'Tab'].includes(cod)) { const a = acoes[linha], velha = OPC.teclas[j][a]; for (const T of OPC.teclas) for (const x in T) if (T[x] === cod) T[x] = velha; OPC.teclas[j][a] = cod; salva(); toca('escolhe'); } else toca('volta'); desenhaTabela(); };
  }
  desenhaTabela();
  abre(painel('TECLADO', el('div.meio', [tabela, el('p.desc', 'Jogando sozinho, valem as teclas dos dois lados.')]), el('div.pe', [el('button.item.sel.pequeno', [el('span.nome', 'Restaurar o padrão')], { type: 'button', onclick: () => { OPC.teclas = structuredClone(TECLAS_PADRAO); salva(); desenhaTabela(); toca('ok'); } }), ajuda([tOk(), 'trocar a tecla'], [tVolta(), 'voltar'])])),
    a => { if (a === 'cima' || a === 'baixo') { linha = gira(linha, a === 'baixo' ? 1 : -1, acoes.length); marca(); toca('mexe'); } else if (a === 'esq' || a === 'dir') { j = 1 - j; marca(); toca('mexe'); } else if (a === 'ok') troca(); else if (a === 'volta' || a === 'pausa') { toca('volta'); fecha(); } }, () => captura = null);
}

// ---------------------------------------------------------------- progresso salvo: levar para outro aparelho com um código
async function copiaTexto(s) {
  if (globalThis.App?.copiar) { App.copiar(s); return true; }                                   // dentro do aplicativo
  try { await navigator.clipboard.writeText(s); return true; } catch { }
  const a = el('textarea', '', { value: s }); a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } a.remove(); return ok;
}
async function colaTexto() { if (globalThis.App?.colar) return App.colar(); try { return await navigator.clipboard.readText(); } catch { return ''; } }
const campoDeTexto = (valor, rotulo, props) => el('input.codigo', '', { type: 'text', value: valor, 'aria-label': rotulo, spellcheck: false, autocomplete: 'off', autocapitalize: 'off', ...props });
function resumoDoSave() {
  const n = Object.values(PROG.zerou).filter(Boolean).length, S = leSubida();
  return [[n, n === 1 ? 'final visto' : 'finais vistos'], [PROG.vitorias, PROG.vitorias === 1 ? 'vitória' : 'vitórias'], [PROG.recorde.toLocaleString('pt-BR'), 'recorde do torneio'], [PROG.ondas, 'na sobrevivência'], S && [`${S.i + 1} de ${S.fila.length}`, `torneio com ${ELENCO[S.eu.n].nome}`]].filter(Boolean).map(([a, b]) => el('p', [el('b', String(a)), el('span', b)]));
}
function abreSave() {
  const desc = el('p.desc'), numeros = el('div.save'), campo = campoDeTexto('', 'Código do seu progresso', { readOnly: true, onfocus: () => campo.select() }), mostra = () => { numeros.replaceChildren(...resumoDoSave()); campo.value = codigoDoSave(); };
  const m = criaMenu([
    { nome: 'Copiar o código', desc: 'Cole no outro celular ou no PC, em "Usar um código".', faz: async () => { if (await copiaTexto(campo.value)) recado('Código copiado. Mande para você mesmo e cole no outro aparelho.'); else { campo.focus(); recado('Não deu para copiar sozinho. Selecione o código na tela e copie.'); } } },
    { nome: 'Usar um código', desc: 'Junta o progresso do código com o que já está aqui. Nada se perde.', faz: () => usaSave(mostra) },
    { nome: 'Apagar tudo', desc: 'Zera finais, skins douradas, recordes e o personagem secreto.', faz: () => confirma2('Apagar todo o progresso deste aparelho?', () => { PROG = structuredClone(PROG_PADRAO); salva(); mostra(); recado('Progresso apagado.'); mudouSave(); }) },
  ], { volta: fecha, foco: it => desc.textContent = it.desc });
  mostra(); abre(painel('PROGRESSO SALVO', el('div.guarda', [numeros, campo, m.raiz]), el('div.pe', [desc, ajuda([tVolta(), 'voltar'])])), m.tecla);
}
// celular, só no site: baixar o APK no Android, ou deixar na tela de início do iPhone
function baixaApp() { const a = el('a', '', { href: APK, download: APK }); document.body.append(a); a.click(); a.remove(); recado('Baixando. Quando terminar, abra o arquivo para instalar.'); }
function abreApp() {
  const desc = el('p.desc'), aqui = location.origin + location.pathname.replace(/index\.html$/, ''), passos = (...l) => el('ol.passos', l.map(s => el('li', s)));
  const leva = onde => ({ nome: 'Levar meu progresso', desc: `O progresso daqui não vai sozinho. Copie o código e use ${onde}.`, faz: abreSave });
  let titulo = 'APP PARA ANDROID', corpo, itens;
  if (ehIphone) {
    titulo = 'TELA CHEIA NO IPHONE'; itens = [leva('no jogo aberto pelo ícone')];
    corpo = [el('p', 'No iPhone, a tela cheia só funciona pelo ícone:'), passos(dentroDeApp ? 'Abra esta página no Safari.' : 'No Safari, toque em Compartilhar. Se não achar, toque antes nos três pontinhos.', 'Escolha "Adicionar à Tela de Início".', 'Abra o jogo pelo ícone novo.')];
  } else if (ehAndroid && dentroDeApp) {
    corpo = [el('p', 'Você abriu por dentro de outro aplicativo, e aqui não dá para baixar.'), passos('Toque em "Abrir no navegador".', 'Se nada acontecer, toque nos três pontinhos, no alto da tela, e escolha abrir no navegador.', 'Lá, toque em BAIXAR O APP.')];
    itens = [{ nome: 'Abrir no navegador', desc: 'Sai deste aplicativo e abre no navegador do celular.', faz: () => { location.href = `intent://${location.host}${location.pathname}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`; } }];
  } else if (ehAndroid) {
    corpo = [el('p', 'O mesmo jogo, em tela cheia e sem precisar de internet.'), passos('Toque em Baixar (15 MB). Se o navegador perguntar, escolha baixar mesmo assim.', 'Abra o arquivo e permita instalar desta fonte.', 'Toque em Instalar. O Play Protect pode avisar que o app não veio da loja.')];
    itens = [{ nome: 'Baixar', desc: 'Baixa o arquivo ' + APK + '.', faz: baixaApp }, leva('no app')];
  } else {
    const campo = campoDeTexto(aqui, 'Endereço do jogo', { readOnly: true, onfocus: () => campo.select() }); corpo = [el('p', 'Quem tem Android pode instalar o jogo. Abra este endereço no celular e toque em BAIXAR O APP:'), campo];
    itens = [{ nome: 'Copiar o endereço', desc: 'Para mandar para o celular.', faz: async () => recado(await copiaTexto(campo.value) ? 'Endereço copiado.' : 'Não deu para copiar sozinho. Selecione o endereço e copie.') }, { nome: 'Baixar o arquivo aqui', desc: 'Para passar para o celular depois.', faz: baixaApp }];
  }
  const m = criaMenu(itens, { volta: fecha, foco: it => desc.textContent = it.desc }); abre(painel(titulo, el('div.guarda', [...corpo, m.raiz]), el('div.pe', [desc, ajuda([tVolta(), 'voltar'])])), m.tecla);
}
const mudouSave = () => { if (nomeTela === 'menu') vai('menu', {}, false); };             // o menu ganha ou perde o "Continuar torneio"
function usaSave(aoAcabar) {
  const desc = el('p.desc'), campo = campoDeTexto('', 'Cole aqui o código', { placeholder: 'RF1...', onkeydown: e => { if (e.code === 'Enter') { e.preventDefault(); campo.blur(); usa(); } } });
  const usa = () => { if (!campo.value.trim()) { campo.focus(); return toca('erro'); } if (!usaCodigo(campo.value)) { toca('erro'); return recado('Código incompleto. Copie de novo, do começo ao fim.'); } toca('escolhe'); fecha(); aoAcabar(); mudouSave(); recado('Pronto: o progresso do código foi juntado ao daqui.'); };
  const m = criaMenu([
    { nome: 'Colar', desc: 'Pega o código que você copiou.', faz: async () => { const s = (await colaTexto() || '').trim(); if (s) campo.value = s; else { campo.focus(); recado('Segure o dedo no campo e escolha Colar. No PC, use Ctrl + V.'); } } },
    { nome: 'Usar este código', desc: 'Junta com o progresso daqui.', faz: usa },
  ], { volta: fecha, foco: it => desc.textContent = it.desc });
  abre(painel('USAR UM CÓDIGO', el('div.guarda', [campo, m.raiz]), el('div.pe', [desc, ajuda([tVolta(), 'voltar'])])), m.tecla); if (!ehToque()) campo.focus();
}
