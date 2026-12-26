// =====================================================================
//  ENTRADA: teclado, controle e toque viram as mesmas ações.
//  Cada aparelho tem um nome: t0 e t1 (os dois lados do teclado), p0 a p3 (controles) e tq (toque).
//  Com um jogador só, todos valem para ele. Com dois, DONO diz quem usa cada um.
//  Na luta: botoes(jogador) devolve o que está apertado agora.
//  Nos menus: cada aperto chama telaAtual.tecla(acao, jogador, aparelho).
// =====================================================================
const NOMES = { esq: 'Esquerda', dir: 'Direita', cima: 'Pular', baixo: 'Abaixar', soco: 'Soco', chute: 'Chute', magia: 'Magia', agarra: 'Agarrão', super: 'Super', ajuda: 'Ajuda do parceiro', troca: 'Trocar de lutador' };
const NUMERICO = { soco: 'Numpad1', chute: 'Numpad2', magia: 'Numpad3', agarra: 'Numpad4', super: 'Numpad5', ajuda: 'Numpad6', troca: 'Numpad0' };       // atalho extra do jogador 2
const DIRECOES = ['esq', 'dir', 'cima', 'baixo'];
const apertadas = new Set(), toque = new Set();
let doisJog = false, usaControle = false, teclou = false, captura = null, capturaPad = false;       // captura = função que espera a próxima tecla (tela de controles)

// nome curto de uma tecla para mostrar na tela
function nomeTecla(cod) { return { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'ESPAÇO', ShiftLeft: 'SHIFT', ShiftRight: 'SHIFT D', ControlLeft: 'CTRL', Enter: 'ENTER', Comma: ',', Period: '.', Semicolon: 'Ç', Slash: ';' }[cod] || cod.replace(/^Key|^Digit/, '').replace('Numpad', 'NUM ').toUpperCase(); }
// como o botão se chama no controle de cada marca
const BOTOES_XBOX = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'SELECT', 'START', 'L3', 'R3', '↑', '↓', '←', '→'], BOTOES_PLAY = ['XIS', 'BOLA', 'QUADRADO', 'TRIÂNGULO', 'L1', 'R1', 'L2', 'R2', 'SELECT', 'START', 'L3', 'R3', '↑', '↓', '←', '→'];
function nomeNoPad(p, acao) {
  const k = mapaDe(p, acao)[0], n = parseInt(k.slice(1), 10); if (DIRECOES.includes(acao) && k[0] !== 'b') return 'ALAVANCA'; if (k[0] !== 'b') return 'EIXO ' + (n + 1);
  return p.mapping === 'standard' && (/054c|dualsense|dualshock|playstation|^wireless controller/i.test(p.id) ? BOTOES_PLAY : BOTOES_XBOX)[n] || 'BOTÃO ' + (n + 1);
}
const nomeBotao = (j, acao) => { if (ehToque()) return NOMES[acao].split(' ')[0].toUpperCase(); const p = usaControle && (!doisJog || REDE.on) && controles()[0]; return p ? nomeNoPad(p, acao) : nomeTecla(OPC.teclas[j][acao]); };
const ehToque = () => document.body.classList.contains('toque');

// ---------------------------------------------------------------- controle (gamepad)
const controles = () => { try { return [...navigator.getGamepads()].filter(p => p && p.connected && p.buttons.length > 5); } catch { return []; } };
const nomePad = p => /054c/.test(p.id) && !/dual/i.test(p.id) ? 'PlayStation' : (p.id.replace(/\(.*?\)/g, ' ').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, '').replace(/\s+/g, ' ').trim() || 'Controle').slice(0, 26);
// 'b2' = botão 2; 'e0-' = eixo 0 para o lado negativo; 'h9' = direcional que chega como um eixo só (comum em controle genérico)
const PAD_PADRAO = { soco: ['b2'], chute: ['b0'], magia: ['b1'], agarra: ['b3'], super: ['b5', 'b7'], ajuda: ['b6'], troca: ['b4'], start: ['b9'], esq: ['b14', 'e0-'], dir: ['b15', 'e0+'], cima: ['b12', 'e1-'], baixo: ['b13', 'e1+'] };
const PAD_GENERICO = { soco: ['b3'], chute: ['b2'], magia: ['b1'], agarra: ['b0'], super: ['b7', 'b5'], ajuda: ['b4'], troca: ['b6'], start: ['b9'], esq: ['h9', 'e0-'], dir: ['h9', 'e0+'], cima: ['h9', 'e1-'], baixo: ['h9', 'e1+'] };
const temChapeu = {};                                             // só vale como direcional depois de visto parado no centro (valor acima de 1)
function chapeu(p, n) {
  const v = p.axes[n]; if (v === undefined) return {}; if (v > 1.05) { temChapeu[p.index] = true; return {}; } if (!temChapeu[p.index]) return {};
  const k = Math.round((v + 1) * 3.5) % 8; return { cima: k === 7 || k < 2, dir: k > 0 && k < 4, baixo: k > 2 && k < 6, esq: k > 4 };
}
function crua(p, cod, acao) {
  const n = parseInt(cod.slice(1), 10); if (cod[0] === 'b') { const b = p.buttons[n]; return !!b && (b.pressed || b.value > .5); }
  if (cod[0] === 'h') return !!chapeu(p, n)[acao]; const v = p.axes[n]; return v !== undefined && Math.abs(v) <= 1.02 && (cod.endsWith('-') ? v < -.5 : v > .5);
}
const mapaDe = (p, a) => OPC.pads[p.id]?.[a] ? [OPC.pads[p.id][a]] : (p.mapping === 'standard' ? PAD_PADRAO : PAD_GENERICO)[a];
function apertados(p) { const q = {}; for (const a in PAD_PADRAO) q[a] = mapaDe(p, a).some(k => crua(p, k, a)); return q; }
function leControle(p) {
  const q = apertados(p);
  if (!luta?.times) { q.agarra ||= q.troca; q.troca = q.ajuda = false; }                 // sem equipe, o botão de trocar também agarra
  q.ok = q.chute; q.volta = q.magia; return q;
}

// o que a pessoa acabou de apertar, comparando com o controle solto. Serve para ela escolher os botões
const comoEsta = p => ({ b: p.buttons.map(b => b.pressed || b.value > .5), e: [...p.axes] });
function apertoNovo(p, solto) {
  for (let n = 0; n < p.buttons.length; n++) if ((p.buttons[n].pressed || p.buttons[n].value > .5) && !solto.b[n]) return 'b' + n;
  for (let n = 0; n < p.axes.length; n++) { const v = p.axes[n], r = solto.e[n]; if (r > 1.05 ? v <= 1.02 : Math.abs(v - r) > .6 && Math.abs(v) > .5) { if (r > 1.05) temChapeu[p.index] = true; return r > 1.05 ? 'h' + n : 'e' + n + (v < 0 ? '-' : '+'); } }
  return null;
}

// ---------------------------------------------------------------- quem usa cada aparelho
const DONO = {};                                                  // aparelho -> 0, 1 ou -1 (fora). Só vale com dois jogadores
function donoPadrao(d) {
  if (d === 't1') return 1; if (d[0] !== 'p') return 0; const ps = controles().map(p => p.index), k = ps.indexOf(+d[1]), ja = [0, 1].filter(j => ps.some(n => DONO['p' + n] === j));
  if (ja.length === 1) return 1 - ja[0];                          // controle religado no meio do jogo volta para quem ficou sem
  return ps.length > 1 ? (k < 2 ? k : -1) : 1;                    // um controle só fica com o jogador 2
}
const donoDe = d => REDE.on ? REDE.eu : !doisJog ? 0 : DONO[d] ?? donoPadrao(d);        // online, tudo que está ligado aqui é da mesma pessoa

// aperto tão rápido que começou e acabou entre dois quadros (celular lento) também vale: fica lembrado até a luta ler uma vez
const rapidos = new Map(), lembra = k => { if (!camadas.length) rapidos.set(k, performance.now()); };
const foiRapido = k => { const t = rapidos.get(k); rapidos.delete(k); return t !== undefined && performance.now() - t < 150; };
const tem = (onde, k, nome = k) => { const r = foiRapido(nome); return onde.has(k) || r; };

function botoes(j) {
  const i = {}; for (const a in TECLAS_PADRAO[0]) i[a] = false;
  OPC.teclas.forEach((T, k) => { if (donoDe('t' + k) === j) for (const a in i) if (tem(apertadas, T[a])) i[a] = true; });
  if (donoDe('t1') === j) for (const a in NUMERICO) if (tem(apertadas, NUMERICO[a])) i[a] = true;
  if (donoDe('tq') === j) for (const a in i) if (tem(toque, a, 'tq' + a)) i[a] = true;
  if (!capturaPad) for (const p of controles()) if (donoDe('p' + p.index) === j) { const q = leControle(p); for (const a in i) i[a] ||= q[a]; }
  if (i.esq && i.dir) i.esq = i.dir = false;
  return i;
}

// ---------------------------------------------------------------- menus
const usaSom = () => ligaSom();                                  // o navegador só libera som depois de uma tecla ou clique
function manda(acao, j = 0, disp = '') {
  usaSom(); if (trocando) return;
  const painelAberto = camadas.at(-1); if (painelAberto) return painelAberto.tecla(acao, Math.max(0, j), disp);     // opções, pausa etc. ficam por cima
  if (j < 0 && !telaAtual?.todos) return;                                                                      // aparelho que ficou de fora
  telaAtual?.tecla?.(acao, j, disp);
}

addEventListener('keydown', e => {
  if (e.altKey && e.code === 'Enter') { e.preventDefault(); return telaCheia(); }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  usaSom(); usaControle = false; teclou = true;
  if (e.target.matches?.('input')) { if (e.code === 'Escape') { e.preventDefault(); e.target.blur(); manda('volta'); } return; }        // digitando o código
  if (captura) { e.preventDefault(); const f = captura; captura = null; return f(e.code); }
  const T = OPC.teclas, conhecida = T.some(t => Object.values(t).includes(e.code)) || Object.values(NUMERICO).includes(e.code);
  if (conhecida || ['Enter', 'NumpadEnter', 'Space', 'Escape', 'Backspace', 'KeyP', 'Tab'].includes(e.code)) { if (e.code !== 'Tab') e.preventDefault(); } else return;
  if (conhecida) { apertadas.add(e.code); if (!e.repeat) lembra(e.code); }
  if (e.code === 'Escape' || e.code === 'Backspace') return e.repeat || manda('volta', donoDe('t0'), 't0');
  if (e.code === 'KeyP' && !conhecida) return e.repeat || manda('pausa', donoDe('t0'), 't0');
  if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') return e.repeat || manda('ok', donoDe('t0'), 't0');
  T.forEach((t, k) => { for (const a in t) if (t[a] === e.code && !(e.repeat && !DIRECOES.includes(a))) manda(a, donoDe('t' + k), 't' + k); });
  if (doisJog && !REDE.on && !e.repeat) for (const a in NUMERICO) if (NUMERICO[a] === e.code) manda(a, donoDe('t1'), 't1');
});
addEventListener('keyup', e => apertadas.delete(e.code));
addEventListener('blur', () => { apertadas.clear(); toque.clear(); rapidos.clear(); telaAtual?.saiuDoFoco?.(); });

// o controle não avisa quando um botão muda: aqui a gente compara com o quadro anterior
const antesP = {}, seguraP = {};
function passoControles() {
  for (const p of controles()) {
    const q = leControle(p), n = p.index, a = antesP[n] || q, s = seguraP[n] ||= {}; antesP[n] = q; if (capturaPad) continue;
    for (const k in q) {
      if (q[k] && !a[k]) { usaControle = true; s[k] = 0; menuDoControle(k, 'p' + n); }
      else if (q[k] && DIRECOES.includes(k) && ++s[k] > 22 && s[k] % 6 === 0) menuDoControle(k, 'p' + n);
    }
  }
}
function menuDoControle(k, disp) {
  const j = donoDe(disp); if (k === 'start') return manda('pausa', j, disp);
  if (telaAtual?.botoesDeLuta?.() && !camadas.length) { if (k !== 'ok' && k !== 'volta') manda(k, j, disp); return; }
  if (['chute', 'magia', 'super', 'ajuda', 'troca'].includes(k)) return;                    // nos menus: A confirma e B volta
  manda(k, j, disp);
}
// o navegador só mostra o controle depois que a pessoa aperta um botão nele
addEventListener('gamepadconnected', e => { usaControle = true; recado('Controle conectado: ' + nomePad(e.gamepad) + '.'); telaAtual?.mudouControle?.(); });
addEventListener('gamepaddisconnected', e => { delete antesP[e.gamepad.index]; delete temChapeu[e.gamepad.index]; if (e.gamepad.index !== undefined) delete DONO['p' + e.gamepad.index]; recado('O controle ' + nomePad(e.gamepad) + ' foi desconectado.'); telaAtual?.mudouControle?.(); telaAtual?.saiuDoFoco?.(); });

// tremida do celular ou do controle de quem é o jogador j. forca de 1 a 3
function vibra(j, forca) {
  if (!OPC.vibra) return; const ms = [0, 14, 34, 90][forca];
  if (ehToque() && donoDe('tq') === j) try { navigator.vibrate?.(ms); } catch { }
  for (const p of controles()) if (donoDe('p' + p.index) === j) try { p.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms * 2, strongMagnitude: forca / 3, weakMagnitude: .35 })?.catch?.(() => {}); } catch { }
}

// ---------------------------------------------------------------- toque
function montaToque() {
  const dir = document.getElementById('direcional'), base = document.getElementById('bolinha');
  const solta = () => { for (const a of DIRECOES) toque.delete(a); base.style.transform = ''; };
  const move = e => {
    const r = dir.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, d = Math.hypot(x, y);
    solta(); base.style.transform = `translate(${limita(x, -.6, .6) * 60}%,${limita(y, -.6, .6) * 60}%)`;
    if (d < .24) return; const a = Math.atan2(y, x), k = Math.round(a / (Math.PI / 4));                    // 8 direções
    if (k === 0 || Math.abs(k) === 1) toque.add('dir'); if (Math.abs(k) === 4 || Math.abs(k) === 3) toque.add('esq');
    if (k < 0 && k > -4) toque.add('cima'); if (k > 0 && k < 4) toque.add('baixo');
  };
  dir.onpointerdown = e => { e.preventDefault(); dir.setPointerCapture(e.pointerId); move(e); for (const a of toque) if (DIRECOES.includes(a)) lembra('tq' + a); };
  dir.onpointermove = e => { if (dir.hasPointerCapture(e.pointerId)) move(e); };
  dir.onpointerup = dir.onpointercancel = solta;
  for (const e of [dir, ...document.querySelectorAll('[data-acao]')]) e.addEventListener('touchstart', ev => ev.preventDefault(), { passive: false });       // iPhone: sem zoom nem voltar página no meio da luta
  for (const b of document.querySelectorAll('[data-acao]')) {
    b.onpointerdown = e => { e.preventDefault(); b.classList.add('fundo'); toque.add(b.dataset.acao); lembra('tq' + b.dataset.acao); usaSom(); };
    b.onpointerup = b.onpointercancel = b.onpointerleave = () => { b.classList.remove('fundo'); toque.delete(b.dataset.acao); };
  }
  for (const el of document.querySelectorAll('#toque *')) el.oncontextmenu = e => e.preventDefault();
  addEventListener('pointerdown', e => { usaSom(); if (e.pointerType === 'touch') ligaToque(); }, true);
  if (matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches) ligaToque();
}
function ligaToque() {
  if (ehToque()) return; document.body.classList.add('toque'); ajustaTela();
  carrega('botoes').then(i => document.documentElement.style.setProperty('--botoes', `url("${i.src}")`)).catch(() => document.body.classList.add('semarte'));       // sem a imagem, voltam os nomes
}

// Os botões mostram como está a luta: o super acende quando a barra enche, e o de ajuda tem o rosto de quem vem
const CARAS = {};
function caraNoBotao(p) {
  const k = p.corpo; if (CARAS[k]) return CARAS[k]; const folha = IMG.botoes; if (!folha || !IMG.mini) return '';
  const t = document.createElement('canvas'), d = t.getContext('2d'), N = t.width = t.height = folha.width / 9; d.imageSmoothingEnabled = false;
  d.beginPath(); d.arc(N / 2, N / 2, N * .41, 0, 7); d.save(); d.clip(); d.fillStyle = '#17724a'; d.fillRect(0, 0, N, N); d.drawImage(IMG.mini, QUEM[k] * 64 + 2, 6, 60, 60, N * .07, N * .09, N * .86, N * .86); d.restore();
  for (const q of [7, 8]) d.drawImage(folha, q * N, 0, N, N, 0, 0, N, N); try { return CARAS[k] = `url("${t.toDataURL()}")`; } catch { return ''; }
}
function botoesVivos() {
  const B = botoesVivos.b ||= Object.fromEntries([...document.querySelectorAll('.botoes [data-acao]')].map(b => [b.dataset.acao, b])), f = luta?.p[REDE.on ? REDE.eu : Math.max(0, donoDe('tq'))]; if (!f) return;
  const marca = (a, c, sim) => { if (B[a].classList.contains(c) !== sim) B[a].classList.toggle(c, sim); }, cheia = f.barra >= BARRA; marca('super', 'quente', cheia); marca('super', 'frio', !cheia);
  if (!luta.times || luta.regra !== 'troca') return;
  const banco = noBanco(f), vem = banco.find(p => !p.recarga), quem = vem || parceiros(f)[0]; marca('ajuda', 'frio', !vem); marca('troca', 'frio', !banco.length || luta.times[f.k].troca > 0);
  const cara = quem ? caraNoBotao(quem) : ''; if (B.ajuda.cara !== cara) { B.ajuda.cara = cara; B.ajuda.style.background = cara && cara + ' 0 0/100%'; }
}
// tamanho, transparência e lado dos botões, do jeito que a pessoa escolheu
function ajustaToque() {
  const t = OPC.toque, s = document.getElementById('toque'); s.style.setProperty('--tq', [.8, 1, 1.2, 1.4][t.tam] ?? 1); s.style.opacity = [.35, .6, 1][t.alfa] ?? 1; s.classList.toggle('trocado', !!t.troca);
}
