// =====================================================================
//  PRINCIPAL: carrega as imagens e roda o jogo a 60 quadros por segundo.
// =====================================================================
const QUADRO_MS = 1000 / 60;
let ultimo = 0, sobra = 0, lentos = 0, falhou = false;

function laco(agora) {
  const dt = agora - ultimo; ultimo = agora; sobra += Math.min(100, dt);
  if (document.hidden) { requestAnimationFrame(laco); return; }
  passoControles(); camadas.at(-1)?.passo?.();
  while (sobra >= QUADRO_MS) { sobra -= QUADRO_MS; quadro++; if (!camadas.length || REDE.on) telaAtual?.passo?.(); }           // online não existe pausa
  c.setTransform(ESC, 0, 0, ESC, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false;
  telaAtual?.desenha?.();
  // aparelho lento: baixa a resolução sozinho (só na qualidade automática)
  if (dt > (ehIphone ? 40 : 30) && dt < 200) lentos++;                                    // iPhone economizando bateria roda a 30 quadros, e não é lentidão
  else if (lentos > 0) lentos -= .25;
  if (lentos > 50 && ESC > 2 && !OPC.qualidade) { lento = true; lentos = 0; ajustaTela(); }
  requestAnimationFrame(laco);
}
setInterval(cuidaMusica, 50);
document.addEventListener('visibilitychange', () => { if (document.hidden) { telaAtual?.saiuDoFoco?.(); au?.suspend(); } else au?.resume().catch(() => { }); });

// mouse e toque direto na imagem do jogo
const noMundo = e => { const b = tela.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * L, (e.clientY - b.top) / b.height * A]; };
tela.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !camadas.length && !trocando) telaAtual?.ponteiro?.(...noMundo(e), 'move'); });
tela.addEventListener('click', e => { usaSom(); if (!camadas.length && !trocando) telaAtual?.ponteiro?.(...noMundo(e), 'clica'); });

TELAS.carregando = {
  t: 0, feitos: 0, total: 1, musica: null,
  desenha() {
    c.fillStyle = '#0c0612'; c.fillRect(0, 0, L, A); logo(L / 2, 88, .6); const p = this.feitos / this.total;
    c.fillStyle = '#c9a86a'; c.fillRect(118, 160, 164, 10); c.fillStyle = '#14090c'; c.fillRect(119, 161, 162, 8); c.fillStyle = quadro % 20 < 10 ? '#ff8a2a' : '#ffb13d'; c.fillRect(120, 162, 160 * p, 6);
    texto(falhou ? 'NÃO DEU PARA CARREGAR. ATUALIZE A PÁGINA.' : 'ACENDENDO A CHAMA... ' + Math.round(p * 100) + '%', L / 2, 178, falhou ? '#ff8a7a' : '#fff3dc', 'center', 6);
  },
};
async function comeca() {
  montaToque(); aplicaOpcoes(); ajustaTela(); telaAtual = TELAS.carregando; $('quadro').dataset.tela = 'carregando';
  requestAnimationFrame(t => { ultimo = t; laco(t); });
  const nomes = ['logo', 'mini', 'magias', ...NORMAIS.flatMap(n => ['g_' + ELENCO[n].id + '_0', ELENCO[n].id + '_0'])]; TELAS.carregando.total = nomes.length + 1;
  try {
    await Promise.all([...nomes.map(n => carrega(n).then(() => TELAS.carregando.feitos++)), Promise.all(['8px "Resenha Pixel"', '400 12px "Jersey 15"'].map(f => document.fonts.load(f))).then(() => TELAS.carregando.feitos++)]);
    carregaPalco('laje'); for (const t of ['golpe', 'defesa', 'perfeita']) impacto(t); vai('titulo');                 // deixa pronto para não engasgar no primeiro golpe
  } catch { falhou = true; }
}
comeca();
