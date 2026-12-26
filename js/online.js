// =====================================================================
//  TELAS DO MODO ONLINE: criar sala, esperar o rival e digitar o código.
//  A conexão fica em rede.js
// =====================================================================
const SALA_DO_LINK = podeOnline ? (new URLSearchParams(location.search).get('sala') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) : '';
const FORMATOS = ['Um contra um', 'Dupla', 'Trio'];

// fundo das telas online: dois lutadores se encaram, com o sinal indo de um para o outro
const duelo = {
  t: 0, a: 0, b: 1, troca() { this.a = sorteio(NORMAIS); do this.b = sorteio(NORMAIS); while (this.b === this.a); this.t = 0; for (const n of [this.a, this.b]) carrega('g_' + arquivo(ELENCO[n].id, 0)).catch(() => {}); },
  passo() { if (++this.t > 420) this.troca(); },
  desenha(alfa = 1) {
    const A1 = ELENCO[this.a], B1 = ELENCO[this.b], u = seda(this.t / 20); fundoMenu('#3f8fd8', '#0a0e1c');
    c.save(); c.globalAlpha = alfa; luz(250, 116, 90, A1.cor + '55'); luz(352, 116, 90, B1.cor + '55'); figura(A1.id, 0, 250 - (1 - u) * 40, 206, .5, 1, { alfa: u * alfa }); figura(B1.id, 0, 352 + (1 - u) * 40, 206, .5, -1, { alfa: u * alfa }); c.restore();
    for (let k = 0; k < 7; k++) { const p = (quadro * .012 + k / 7) % 1, x = 270 + p * 62; c.globalAlpha = alfa * Math.sin(p * Math.PI); c.fillStyle = k % 2 ? '#ffd24a' : '#8fd8ff'; c.fillRect(k % 2 ? 602 - x | 0 : x | 0, 96 + Math.sin(p * 9 + k) * 6 | 0, 3, 3); } c.globalAlpha = 1;
    const g = c.createLinearGradient(150, 0, 236, 0); g.addColorStop(0, '#0a0e1cf4'); g.addColorStop(1, '#0a0e1c00'); c.fillStyle = g; c.fillRect(0, 0, 240, A); const p = c.createLinearGradient(0, 176, 0, 206); p.addColorStop(0, '#0a0e1c00'); p.addColorStop(1, '#0a0e1c'); c.fillStyle = p; c.fillRect(0, 176, L, A);
  },
};
// letras do código em quadros grandes
function placaDoCodigo(cod, x, y, cursor = -1) {
  for (let k = 0; k < 4; k++) { const X = x + k * 34, on = k === cursor; moldura(X, y, 29, 34, on ? (quadro % 30 < 18 ? '#ffffff' : '#ffd24a') : cod[k] ? '#ffd24a' : '#5a6a88'); c.fillStyle = '#10162a'; c.fillRect(X, y, 29, 34); if (cod[k]) textao(cod[k], X + 15.5, y + 6, 22); else if (on && quadro % 30 < 18) { c.fillStyle = '#ffd24a'; c.fillRect(X + 7, y + 26, 15, 2); } }
}

TELAS.online = {
  musica: 'selecao',
  entra({ aviso } = {}) {
    if (REDE.estado) REDE.limpa(); doisJog = false; luta = null; T = null; duelo.troca(); const desc = el('p.desc');
    this.m = criaMenu([
      { nome: 'CRIAR SALA', desc: 'Você recebe um código e manda para o seu rival.', faz: () => vai('sala') },
      { nome: 'ENTRAR EM UMA SALA', desc: 'Digite o código que o seu rival mandou.', faz: () => vai('codigo') },
      { nome: 'LUTA', desc: 'Vale para a sala que você criar.', valor: () => FORMATOS[REDE.formato - 1], muda: d => REDE.formato = gira(REDE.formato - 1, d, 3) + 1 },
    ], { classe: 'principal.equipe', volta: () => vai('menu'), foco: it => desc.textContent = it.desc });
    poe(el('p.sobe.equipe', 'CADA UM NA SUA CASA'), el('h2.equipe', 'ONLINE'), this.m.raiz, aviso && el('p.manual.aviso', aviso), el('div.pe.solto', [desc, ajuda(['Setas', 'mudar'], [tOk(), 'seguir'], [tVolta(), 'voltar'])]));
  },
  passo() { duelo.passo(); }, desenha() { duelo.desenha(); }, tecla(a) { this.m.tecla(a); },
};

function saiDaSala() { confirma2('Sair da sala? A partida online acaba para os dois.', () => { while (camadas.length) fecha(); REDE.sai(); }); }
async function convida() {
  const naPagina = location.origin + location.pathname, link = globalThis.App && !App.temSite() ? '' : naPagina + '?sala=' + REDE.codigo;
  const texto = link ? `Bora de Resenha Fighter? Entra na minha sala: ${link} (código ${REDE.codigo})` : `Bora de Resenha Fighter? Abre o jogo, vai em ONLINE e entra na sala ${REDE.codigo}`;
  if (globalThis.App?.compartilhar) return App.compartilhar(texto);
  if (navigator.share && ehToque()) try { return await navigator.share({ title: 'Resenha Fighter', text: texto }); } catch (e) { if (e.name === 'AbortError') return; }
  recado(await copiaTexto(texto) ? 'Convite copiado. É só colar na conversa.' : 'Passe o código para o seu rival: ' + REDE.codigo);
}
TELAS.sala = {
  musica: 'selecao',
  entra() {
    duelo.troca(); this.menu = null; REDE.cria(); poe(el('p.sobe.equipe', FORMATOS[REDE.formato - 1].toUpperCase()), el('h2.equipe', 'SUA SALA'), el('div.pe.solto', [this.txt = el('p.desc', 'Criando a sala...'), ajuda([tVolta(), 'cancelar'])]));
  },
  passo() {
    duelo.passo(); if (REDE.estado === 'esperando' && !this.menu) { toca('escolhe'); this.menu = criaMenu([{ nome: 'MANDAR CONVITE', faz: convida }, { nome: 'COPIAR O CÓDIGO', faz: async () => recado(await copiaTexto(REDE.codigo) ? 'Código copiado.' : 'O código é ' + REDE.codigo) }, { nome: 'CANCELAR', faz: () => this.tecla('volta') }], { classe: 'principal.equipe.sala' }); poe(this.menu.raiz); }
    if (this.menu && quadro % 30 === 0) this.txt.textContent = REDE.peer?.disconnected ? 'Reconectando...' : 'Mandou o convite? Volte para cá e espere' + '.'.repeat(1 + (quadro / 30 | 0) % 3);
  },
  tecla(a) { if (a === 'volta' || a === 'pausa') { toca('volta'); REDE.limpa(); return vai('online'); } this.menu?.tecla(a); },
  desenha() { duelo.desenha(); placaDoCodigo(REDE.codigo, 19, 58, REDE.codigo ? -1 : quadro / 12 % 4 | 0); },
};

// código digitado no teclado, no controle, no mouse ou no toque: uma grade de letras serve para todos
TELAS.codigo = {
  musica: 'selecao', col: 6,
  entra({ codigo } = {}) {
    duelo.troca(); this.cod = ''; this.k = 0; this.procurando = false; this.ouveTeclas();
    poe(el('p.sobe.equipe', 'DIGITE AS QUATRO LETRAS'), el('h2.equipe', 'ENTRAR'), el('div.pe.solto', [this.txt = el('p.desc', 'O código aparece na tela de quem criou a sala.'), ajuda(['Letras', 'digitar'], [tVolta(), 'apagar ou voltar'])]));
    if (codigo?.length === 4) for (const l of codigo) this.poeLetra(l);
  },
  sai() { captura = null; },
  // as letras do teclado aqui são letras, e não golpes
  ouveTeclas() {
    captura = cod => { if (nomeTela !== 'codigo') return; this.ouveTeclas(); const l = cod.startsWith('Key') ? cod[3] : ''; if (l) return LETRAS.includes(l) ? this.poeLetra(l) : toca('erro'); const a = { Backspace: 'volta', Escape: 'sair', Enter: 'ok', NumpadEnter: 'ok', Space: 'ok', ArrowLeft: 'esq', ArrowRight: 'dir', ArrowUp: 'cima', ArrowDown: 'baixo' }[cod]; if (a) this.tecla(a); };
  },
  poeLetra(l) { if (this.procurando || !LETRAS.includes(l)) return; this.cod += l; toca('digita'); if (this.cod.length === 4) { this.procurando = true; this.txt.textContent = 'Procurando a sala ' + this.cod + '...'; toca('escolhe'); REDE.entra(this.cod); } },
  tecla(a) {
    if (a === 'sair' || a === 'pausa' || a === 'volta' && (this.procurando || !this.cod)) { toca('volta'); REDE.limpa(); return vai('online'); }
    if (this.procurando) return; if (a === 'volta') { this.cod = this.cod.slice(0, -1); return toca('volta'); }
    const n = LETRAS.length, C = this.col; if (a === 'esq' || a === 'dir') this.k = gira(this.k, a === 'dir' ? 1 : -1, n); else if (a === 'cima' || a === 'baixo') this.k = gira(this.k, a === 'baixo' ? C : -C, n); else if (a === 'ok' || a === 'soco') return this.poeLetra(LETRAS[this.k]); else return; toca('mexe');
  },
  naGrade(k) { return { x: 19 + k % this.col * 22.4, y: 104 + (k / this.col | 0) * 25, w: 20, h: 22 }; },
  ponteiro(x, y, tipo) { const k = [...LETRAS].findIndex((_, k) => { const q = this.naGrade(k); return x >= q.x && x < q.x + 22.4 && y >= q.y && y < q.y + 25; }); if (k < 0) return; this.k = k; if (tipo === 'clica') this.poeLetra(LETRAS[k]); },
  passo() { duelo.passo(); },
  desenha() {
    duelo.desenha(); placaDoCodigo(this.cod, 19, 58, this.procurando ? -1 : this.cod.length);
    [...LETRAS].forEach((l, k) => { const { x, y, w, h } = this.naGrade(k), on = k === this.k && !this.procurando; moldura(x, y, w, h, on ? '#ffffff' : '#3a4a68'); c.fillStyle = on ? '#c8401c' : '#141c34'; c.fillRect(x, y, w, h); texto(l, x + w / 2 + 1, y + 6, this.procurando ? '#5a6a88' : '#ffffff', 'center', 10); });
  },
};
