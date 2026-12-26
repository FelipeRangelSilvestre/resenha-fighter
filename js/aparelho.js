// =====================================================================
//  APARELHO: o que muda quando o jogo roda no aplicativo (objeto App) ou no site próprio.
//  Dentro do claude.ai nada daqui entra em ação.
// =====================================================================
const NO_APP = !!globalThis.App, NO_SITE = !NO_APP && (/\.github\.io$/.test(location.hostname) || LOCAL && new URLSearchParams(location.search).has('site'));       // ?site: para testar no computador

// no site: Android baixa o APK, iPhone põe na tela de início (é o único jeito de ter tela cheia lá), PC joga direto
const APK = 'resenha-fighter.apk', ehAndroid = /Android/i.test(navigator.userAgent), ehIphone = !ehAndroid && (/iPhone|iPad|iPod/.test(navigator.userAgent) || /^Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
const dentroDeApp = /Instagram|FBAN|FBAV|FB_IAB|; wv\)/.test(navigator.userAgent);                                     // navegador de dentro do Instagram e parecidos: não baixa arquivo
const INSTALADO = NO_APP || navigator.standalone === true || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;      // aberto pelo ícone
if (INSTALADO) document.body.classList.add('instalado');

// botão voltar do celular. Devolve false na tela de título: aí o aplicativo fecha
function voltaApp() { if (nomeTela === 'titulo' && !camadas.length) return false; manda('volta'); return true; }

// uma versão nova já foi baixada. Ela entra na tela de título, para nunca cortar uma luta
let temVersaoNova = false, aplicaVersao = () => {};
function novaVersao() { temVersaoNova = true; if (nomeTela === 'titulo') trocaVersao(); else recado('Versão nova baixada. Ela entra quando você voltar para a tela de título.'); }
function trocaVersao() { if (temVersaoNova && !REDE.estado) { temVersaoNova = false; aplicaVersao(); } }

if (NO_APP) { document.body.classList.add('app'); aplicaVersao = () => App.aplica(); }
if (NO_SITE && 'serviceWorker' in navigator) {                    // guarda o jogo no navegador: abre rápido e funciona sem internet
  const tinha = !!navigator.serviceWorker.controller; let recarregou = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha && !recarregou) { recarregou = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js').then(reg => {
    const pronta = sw => { if (tinha && sw) { aplicaVersao = () => sw.postMessage('assume'); novaVersao(); } };
    setTimeout(() => (reg.active || navigator.serviceWorker.controller)?.postMessage('completa'), 25000);
    if (reg.waiting) pronta(reg.waiting); reg.addEventListener('updatefound', () => { const sw = reg.installing; sw?.addEventListener('statechange', () => { if (sw.state === 'installed') pronta(sw); }); });
  }).catch(() => { });
}
