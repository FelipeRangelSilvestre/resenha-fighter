// =====================================================================
//  REDE: jogo online para duas pessoas, direto de um aparelho para o outro.
//  O servidor do PeerJS só apresenta os dois pelo código da sala. Depois a conversa é entre eles.
//
//  Na luta cada lado calcula tudo sozinho e manda só os botões apertados: com os mesmos botões,
//  o motor dá sempre o mesmo resultado. Enquanto o botão do rival não chega, o jogo supõe que ele
//  continua apertando a mesma coisa. Se errou, volta ao quadro certo e refaz os seguintes na hora.
// =====================================================================
const podeOnline = 'RTCPeerConnection' in globalThis && self === top && !/claude|anthropic/i.test(location.hostname);      // dentro do claude.ai a conexão é bloqueada
const LETRAS = 'BCDFGHJKLMNPRSTVXZ';                              // sem vogais: o código nunca vira palavra
const PREFIXO = 'resenha-fighter-', LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const FALHAS = {
  versao: 'Vocês estão com versões diferentes do jogo. Atualizem os dois e tentem de novo.', cheia: 'Essa sala já está cheia.', sala: 'Não achei essa sala. Confira o código com quem criou.',
  tempo: 'Não deu para conectar. O rival precisa estar com o jogo aberto na tela da sala. Se os dois estão no 4G, tente com um no Wi-Fi.', internet: 'Sem conexão com o servidor das salas. Confira a internet.', caiu: 'A conexão com o rival caiu.', tchau: 'O rival saiu da sala.', navegador: 'Este navegador não tem suporte ao modo online.',
};

const REDE = {
  estado: '',                      // '' fora, 'criando', 'esperando', 'entrando', 'dentro'
  eu: 0,                           // 0 = quem criou a sala (jogador 1), 1 = quem entrou (jogador 2)
  codigo: '', formato: 1, regra: 'troca', ping: 0, placar: [0, 0], n: 0, carregou: -1, quer: [null, null], sumiu: false,
  peer: null, conn: null, rapido: null, ouvi: 0, relogio: 0,
  get on() { return this.estado === 'dentro'; },

  // ---------------- entrar e sair
  async prepara(estado) {
    this.limpa(); this.estado = estado; const vez = this.vez = {};                       // vez: se a pessoa desistir no meio, o que chegar depois é ignorado
    if (!('RTCPeerConnection' in globalThis)) throw this.falha('navegador');
    if (!globalThis.Peer) await new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'js/peerjs.min.js'; s.onload = ok; s.onerror = erro; document.head.append(s); }).catch(() => { throw this.falha('internet'); });
    if (vez !== this.vez) throw 0;
  },
  novoPeer(id) { const s = LOCAL && new URLSearchParams(location.search).get('servidor'), op = s ? { host: s.split(':')[0], port: +s.split(':')[1], path: '/', secure: false } : {}; return id ? new Peer(id, op) : new Peer(op); },
  async cria(tentativa = 0) {
    try { await this.prepara('criando'); } catch { return; }
    const vez = this.vez, cod = [0, 1, 2, 3].map(() => sorteio([...LETRAS])).join(''), P = this.peer = this.novoPeer(PREFIXO + cod); this.eu = 0;
    P.on('open', () => { if (vez !== this.vez || this.on) return; this.codigo = cod; this.estado = 'esperando'; });
    P.on('connection', C => { if (vez !== this.vez || this.conn) { C.on('open', () => { C.send({ t: 'cheia' }); setTimeout(() => C.close(), 600); }); return; } this.liga(C); });
    // caiu do servidor antes de alguém entrar (foi mandar o convite, por exemplo): volta com o mesmo código
    P.on('disconnected', () => { if (vez === this.vez && !this.conn) setTimeout(() => this.religa(), 1500); });
    P.on('error', e => { if (vez !== this.vez || this.on || this.estado === 'esperando') return; if (e.type === 'unavailable-id' && tentativa < 5) this.cria(tentativa + 1); else this.falha('internet'); });
  },
  religa() { const P = this.peer; if (this.estado === 'esperando' && P?.disconnected && !P.destroyed) P.reconnect(); },
  async entra(cod) {
    try { await this.prepara('entrando'); } catch { return; }
    const vez = this.vez, P = this.peer = this.novoPeer(); this.eu = 1; this.codigo = cod; this.relogio = setTimeout(() => { if (vez === this.vez && !this.on) this.falha('tempo'); }, 30000);
    P.on('open', () => { if (vez === this.vez && !this.conn) this.liga(P.connect(PREFIXO + cod, { reliable: true, serialization: 'json' })); });
    P.on('error', e => { if (vez === this.vez && !this.on) this.falha(e.type === 'peer-unavailable' ? 'sala' : 'internet'); });
  },
  liga(C) {
    const vez = this.vez; this.conn = C;
    C.on('open', () => {
      if (vez !== this.vez) return; this.ouvi = performance.now();
      // segundo canal, só para os botões: não espera nem repete pacote perdido (os botões vão repetidos no próximo)
      try { const R = this.rapido = C.peerConnection.createDataChannel('botoes', { negotiated: true, id: 90, ordered: false, maxRetransmits: 0 }); R.onmessage = e => { this.ouvi = performance.now(); SINC.recebe(e.data); }; } catch { this.rapido = null; }
      this.diz({ t: 'oi', v: MOTOR });
    });
    C.on('data', m => { if (vez === this.vez && m && typeof m === 'object') { this.ouvi = performance.now(); this.ouve(m); } });
    C.on('close', () => { if (vez === this.vez) this.falha(this.on ? 'caiu' : 'tempo'); }); C.on('error', () => { if (vez === this.vez) this.falha(this.on ? 'caiu' : 'tempo'); });
  },
  limpa() {
    clearTimeout(this.relogio); clearInterval(this.pulso); const P = this.peer, C = this.conn; this.vez = null; this.peer = this.conn = this.rapido = null; this.estado = ''; this.codigo = ''; this.placar = [0, 0]; this.quer = [null, null]; this.sumiu = false; this.ping = 0;
    if (C) setTimeout(() => { try { C.close(); } catch { } }, 300); if (P) setTimeout(() => { try { P.destroy(); } catch { } }, 400);              // dá tempo de o "tchau" chegar
  },
  sai() { if (this.conn) this.diz({ t: 'tchau' }); this.limpa(); vai('online'); },
  falha(tipo) { const estava = this.on; this.limpa(); if (estava || ['online', 'sala', 'codigo'].includes(nomeTela)) { while (camadas.length) fecha(); vai('online', { aviso: FALHAS[tipo] }); toca('erro'); } return 0; },

  // ---------------- recados entre os dois (menus, escolhas, ping)
  diz(m) { try { if (this.conn?.open) this.conn.send(m); } catch { } },
  ouve(m) {
    if (m.t === 'oi') {
      if (this.on) return; if (m.v !== MOTOR) { this.diz({ t: 'oi', v: MOTOR }); return void setTimeout(() => this.falha('versao'), 200); }
      if (this.eu === 0) { this.comeca(); this.diz({ t: 'entra', formato: this.formato, regra: this.regra }); }
    }
    else if (m.t === 'entra' && this.eu === 1 && !this.on) { this.formato = limita(m.formato | 0, 1, 3); this.regra = m.regra === 'fila' ? 'fila' : 'troca'; this.comeca(); }
    else if (m.t === 'cheia' || m.t === 'tchau') this.falha(m.t);
    else if (m.t === 'p') this.diz({ t: 'q', a: m.a });
    else if (m.t === 'q') { const v = performance.now() - m.a; this.ping = this.ping ? this.ping * .7 + v * .3 : v; }
    else if (m.t === 'sumiu') this.sumiu = !!m.s;
    else if (!this.on) return;
    else if (m.t === 'vai' && this.eu === 1) this.leva(m);
    else if (m.t === 'carregou') { this.carregou = m.n; TELAS.versus.rivalPronto?.(); }
    else if (m.t === 'quer') { this.quer[1 - this.eu] = m.op; TELAS.resultado.combinam?.(); }
    else if (m.t === 'botoes') SINC.recebe(m.b); else if (m.t === 'fim') SINC.fechou(m); else if (m.t === 'soma') SINC.confere(m.n, m.g, m.s);
    else if (m.t === 'sel' && nomeTela === 'selecao') telaAtual.recebe(m);
    else if (m.t === 'palco' && nomeTela === 'palco') telaAtual.recebe(m);
    else if (m.t === 'sel') this.guardado = m;                                          // chegou no meio da troca de tela: a seleção lê quando abrir
  },
  comeca() {
    clearTimeout(this.relogio); this.estado = 'dentro'; this.placar = [0, 0]; this.guardado = null; toca('forte'); recado('Conectado! Escolham seus lutadores.');
    this.pulso = setInterval(() => { this.diz({ t: 'p', a: performance.now() }); if (performance.now() - this.ouvi > 15000) this.falha('caiu'); }, 1000);
    vai('selecao', this.cfgSelecao());
  },
  cfgSelecao() { return { modo: 'dois', online: true, time: this.formato > 1 ? { tam: this.formato, regra: this.regra, rival: 'dois' } : undefined }; },
  // quem criou a sala manda os dois para a próxima tela
  leva(m) { if (this.eu === 0) this.diz({ t: 'vai', tela: m.tela, d: m.d }); while (camadas.length) fecha(); vai(m.tela, m.d); },
};
document.addEventListener('visibilitychange', () => { if (!document.hidden) REDE.religa(); if (REDE.on) REDE.diz({ t: 'sumiu', s: document.hidden }); });
addEventListener('pagehide', () => { if (REDE.conn) REDE.diz({ t: 'tchau' }); });

// ---------------------------------------------------------------- os botões de um quadro cabem em um número
const BOTOES = ['esq', 'dir', 'cima', 'baixo', 'soco', 'chute', 'magia', 'agarra', 'super', 'ajuda', 'troca'], DE_BITS = new Map(), NADA = Object.freeze({});
const paraBits = i => BOTOES.reduce((n, b, k) => i[b] ? n | 1 << k : n, 0);
function deBits(n) { let i = DE_BITS.get(n); if (!i) { i = {}; BOTOES.forEach((b, k) => i[b] = !!(n >> k & 1)); DE_BITS.set(n, Object.freeze(i)); } return i; }

// ---------------------------------------------------------------- foto da luta: cópia rasa de cada objeto que faz parte do estado
const FIXOS = new Set(ELENCO);                                    // fichas dos lutadores não mudam: ficam de fora
function tiraFoto() {
  const fila = [luta], vistos = new Set(fila), foto = [];
  for (let k = 0; k < fila.length; k++) {
    const o = fila[k], copia = Array.isArray(o) ? o.slice() : { ...o }; foto.push(o, copia);
    for (const v of Array.isArray(copia) ? copia : Object.values(copia)) if (v !== null && typeof v === 'object' && !vistos.has(v) && !FIXOS.has(v)) { vistos.add(v); fila.push(v); }
  }
  return foto;
}
function poeFoto(foto) {
  for (let k = 0; k < foto.length; k += 2) {
    const o = foto[k], v = foto[k + 1]; if (Array.isArray(o)) { o.length = v.length; for (let i = 0; i < v.length; i++) o[i] = v[i]; continue; }
    for (const p in o) if (!Object.hasOwn(v, p)) delete o[p]; for (const p in v) o[p] = v[p];
  }
}
// número que resume a luta em uma foto, para os dois lados conferirem se estão vendo a mesma coisa
function somaDaFoto(foto) {
  const de = new Map(); for (let k = 0; k < foto.length; k += 2) de.set(foto[k], foto[k + 1]); const J = foto[1], n = v => typeof v === 'number' ? Math.round(v * 1e4) : v;
  return soma([J.fase, J.tf, J.tempo, J.placar && de.get(J.placar), ...de.get(J.p).flatMap(f => { const v = de.get(f); return [v.corpo, v.st, v.t, v.x, v.y, v.vx, v.vy, v.vida, v.barra, v.golpe, v.stun].map(n); }), ...de.get(J.magias).flatMap(m => { const v = de.get(m); return [v.x, v.y, v.t, v.golpes].map(n); })].join());
}

// ---------------------------------------------------------------- sincronia da luta
const ATRASO = 2;                                                 // os meus botões valem 2 quadros depois: dá tempo de chegarem do outro lado
const VOLTA_MAX = 9;                                              // no máximo quantos quadros o jogo adivinha antes de esperar
const FOTOS = 32;
const SINC = {
  ativo: false, n: -1, f: 0, g: -1, conf: -1, meus: [], deles: [], usados: [], fotos: [], feitos: [], velhos: null, somas: {},
  entra(n) {
    Object.assign(this, { ativo: true, n, f: 0, g: -1, conf: ATRASO - 1, sujo: Infinity, meus: Array(ATRASO).fill(0), deles: Array(ATRASO).fill(0), usados: [], fotos: [], feitos: [], velhos: null, somas: {}, fimEm: -1, disseFim: false, temDele: ATRASO - 1, somado: 60, fDele: 0, avancoDele: 0, avanco: 0, folga: 0, espera: 0, voltas: 0 });
    if (this.cedo?.n === n) { for (const t of this.cedo.lista) this.recebe(t); } this.cedo = null;
  },
  sai() { this.ativo = false; this.g = -1; this.velhos = null; },

  // pacote: luta | quadro de quem manda | avanço que ele mede | último botão meu que ele já tem | quadro do primeiro botão da lista | botões
  manda() {
    const ini = this.temDele + 1, l = this.meus.slice(ini, this.f + ATRASO), t = [this.n, this.f, this.avanco.toFixed(1), this.conf, ini, l.map(b => b.toString(36)).join()].join('|'), R = REDE.rapido;
    if (R?.readyState === 'open') { try { if (R.bufferedAmount < 4000) R.send(t); } catch { } } else REDE.diz({ t: 'botoes', b: t });
  },
  recebe(t) {
    const [n, f, av, tem, ini, l] = String(t).split('|'); if (!this.ativo || +n !== this.n) { if (+n > this.n) { if (this.cedo?.n !== +n) this.cedo = { n: +n, lista: [] }; if (this.cedo.lista.push(t) > 40) this.cedo.lista.shift(); } return; }
    this.temDele = Math.max(this.temDele, Math.min(+tem, this.f + ATRASO - 1)); if (+f > this.fDele) { this.fDele = +f; this.avancoDele = +av; }
    if (l) this.guarda(+ini, l.split(',').map(b => parseInt(b, 36)));
  },
  guarda(ini, lista) {
    lista.forEach((b, k) => { const g = ini + k; if (g > this.conf && g < this.conf + 600 && Number.isInteger(b)) this.deles[g] = b; });
    while (this.deles[this.conf + 1] !== undefined) { const g = ++this.conf; if (g < this.f && this.usados[g] !== this.deles[g]) this.sujo = Math.min(this.sujo, g); }
  },

  // um quadro da luta, vindo do relógio do jogo. Devolve 'acabou' só quando os dois lados já concordam com o fim
  passo() {
    if (this.sujo < this.f) this.refaz(this.sujo);
    this.avanco = this.avanco * .9 + (this.f - this.fDele) * .1; this.somas && this.mandaSoma();
    if (this.fimEm >= 0 && this.conf >= this.fimEm) { if (!this.disseFim) { this.disseFim = true; const ini = Math.max(0, this.temDele - 4); REDE.diz({ t: 'fim', n: this.n, ini, b: this.meus.slice(ini, this.fimEm + 1) }); } this.manda(); return 'acabou'; }
    if (this.f - this.conf > VOLTA_MAX) { this.espera++; this.manda(); return; }                                    // o rival ficou para trás ou a rede engasgou
    this.espera = 0; if ((this.avanco - this.avancoDele) / 2 > .8 && ++this.folga > 9) { this.folga = 0; this.manda(); return; }         // estou adiantado: perco um quadro para igualar
    this.meus[this.f + ATRASO] = camadas.length || document.hidden ? 0 : paraBits(botoes(REDE.eu));
    this.simula(this.f); this.f++; this.manda();
  },
  simula(g) {
    const meu = this.meus[g] ?? 0, dele = this.deles[Math.min(g, this.conf)] ?? 0; this.usados[g] = dele; this.fotos[g % FOTOS] = tiraFoto(); this.feitos[g] = []; this.g = g;
    const e = REDE.eu ? [deBits(dele), deBits(meu)] : [deBits(meu), deBits(dele)], J = luta; if (J.fase === 'finaliza') { if (J.ganhador !== J.p[0]) e[0] = NADA; if (J.ganhador !== J.p[1]) e[1] = NADA; } else if (J.fase !== 'luta') e[0] = e[1] = NADA;
    if (passoLuta(e) === 'acabou' && this.fimEm < 0) this.fimEm = g; this.g = -1;
  },
  refaz(de) {
    this.voltas++; this.sujo = Infinity; poeFoto(this.fotos[de % FOTOS]); if (this.fimEm >= de) this.fimEm = -1;
    this.velhos = []; for (let g = de; g < this.f; g++) for (const k of this.feitos[g]) this.velhos.push({ g, k });
    for (let g = de; g < this.f; g++) this.simula(g); this.velhos = null;
  },
  // o quadro está sendo refeito: som e faísca que já saíram não saem de novo
  deixa(k, f) {
    if (this.g < 0) return true; if (f) k += f.k + (f.ordem ?? ''); this.feitos[this.g].push(k); if (!this.velhos) return true;
    const i = this.velhos.findIndex(v => v.k === k && Math.abs(v.g - this.g) < 6); if (i < 0) return true; this.velhos.splice(i, 1); return false;
  },
  // os últimos botões do rival, mandados com garantia quando a luta acaba
  fechou(m) { if (this.ativo && m.n === this.n && Array.isArray(m.b)) this.guarda(m.ini | 0, m.b); },

  // de segundo em segundo os dois comparam a luta. Se um dia derem resultados diferentes, a luta recomeça
  mandaSoma() {
    const g = this.somado; if (g > this.conf || g >= this.f || this.sujo < Infinity) return; if (g > this.f - FOTOS) { const s = somaDaFoto(this.fotos[g % FOTOS]); REDE.diz({ t: 'soma', n: this.n, g, s }); this.confere(this.n, g, s, true); } this.somado = g + 60;
  },
  confere(n, g, s, meu) {
    if (n !== this.n || !this.somas) return; const k = (meu ? 'm' : 'd') + g, outro = (meu ? 'd' : 'm') + g; this.somas[k] = s; if (this.somas[outro] === undefined || this.somas[outro] === s) return;
    console.warn('luta fora de sincronia no quadro', g); this.somas = null; if (REDE.eu === 0 && nomeTela === 'luta') { recado('A luta perdeu a sincronia e vai recomeçar.'); REDE.leva({ tela: 'versus', d: { ...TELAS.luta.cfg, n: ++REDE.n } }); }
  },
};
// sons e faíscas passam pela sincronia. Fora da luta online ela sempre deixa
const tocaDeVerdade = toca, efeitoDeVerdade = efeito;
toca = (nome, f, extra) => { if (SINC.deixa('s' + nome, f)) tocaDeVerdade(nome, f, extra); };
efeito = (tipo, x, y, op) => { if (SINC.deixa('e' + tipo)) efeitoDeVerdade(tipo, x, y, op); };
