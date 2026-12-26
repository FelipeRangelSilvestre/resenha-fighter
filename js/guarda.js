// =====================================================================
//  OPÇÕES E PROGRESSO: ficam salvos no navegador de quem joga.
// =====================================================================
const TECLAS_PADRAO = [
  { esq: 'KeyA', dir: 'KeyD', cima: 'KeyW', baixo: 'KeyS', soco: 'KeyF', chute: 'KeyG', magia: 'KeyH', agarra: 'KeyR', super: 'KeyT', ajuda: 'KeyY', troca: 'KeyE' },
  { esq: 'ArrowLeft', dir: 'ArrowRight', cima: 'ArrowUp', baixo: 'ArrowDown', soco: 'KeyJ', chute: 'KeyK', magia: 'KeyL', agarra: 'KeyU', super: 'KeyI', ajuda: 'KeyO', troca: 'KeyM' },
];
const OPC_PADRAO = {
  dificuldade: 1, rounds: 2, tempo: 60,
  volGeral: 8, volMusica: 5, volEfeitos: 8, volVozes: 6, narrador: true,
  dialogos: true, tremor: true, clarao: true, crt: false, qualidade: 0,       // qualidade 0 = automática
  equipe: { tam: 2, regra: 'troca', rival: 'sorteio' },                       // última equipe montada
  vibra: true,                                                                // celular e controle tremem nos golpes
  toque: { tam: 1, alfa: 2, troca: false },                                   // botões na tela: tamanho, transparência e lado invertido
  pads: {},                                                                   // controles configurados à mão: { nome: { soco: 'b2', ... } }
  teclas: TECLAS_PADRAO,
};
const PROG_PADRAO = {
  zerou: {},                  // lutadores que já terminaram o torneio: { victor: true }
  secreto: false,             // Professor Rainer liberado?
  viuNovo: false,             // já mostrou o aviso de "novo desafiante"?
  recorde: 0, ondas: 0, lutas: 0, vitorias: 0, viuHistoria: false,
  equipes: 0,                 // lutas em dupla ou trio (as primeiras mostram um lembrete dos botões)
  subida: null,               // torneio parado no meio: { eu, skin, fila, skins, i, pontos, continues }
};
const CHAVE = 'resenha-fighter';
let OPC = structuredClone(OPC_PADRAO), PROG = structuredClone(PROG_PADRAO);
try {
  const g = JSON.parse(localStorage.getItem(CHAVE) || '{}');
  Object.assign(OPC, g.opc); Object.assign(PROG, g.prog); OPC.toque = { ...OPC_PADRAO.toque, ...OPC.toque };
  if (!Array.isArray(OPC.teclas) || OPC.teclas.length < 2) OPC.teclas = structuredClone(TECLAS_PADRAO);
  // quem já tinha teclas salvas ganha as ações novas, sem repetir uma tecla que já usa
  TECLAS_PADRAO.forEach((P, j) => { for (const a in P) if (!OPC.teclas[j][a]) { const usa = OPC.teclas.flatMap(t => Object.values(t)); OPC.teclas[j][a] = [P[a], 'KeyQ', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyX', 'KeyZ'].find(t => !usa.includes(t)); } });
} catch { /* navegador sem armazenamento: vale só para esta partida */ }
function salva() { try { localStorage.setItem(CHAVE, JSON.stringify({ opc: OPC, prog: PROG })); } catch { } }

// ---------------------------------------------------------------- torneio parado no meio
// guarda pelo nome do lutador, e não pela posição, para o save valer mesmo se o elenco mudar
const existe = id => typeof id === 'string' && Object.hasOwn(QUEM, id);
function guardaSubida() { PROG.subida = !T || T.sobrevive ? null : { eu: ELENCO[T.eu.n].id, skin: T.eu.skin, fila: T.fila.map(n => ELENCO[n].id), skins: T.skins, i: T.i, pontos: T.pontos, continues: T.continues }; salva(); }
function leSubida() {
  const S = PROG.subida; if (!S || !Array.isArray(S.fila) || !existe(S.eu) || !S.fila.every(existe) || !(S.i >= 0 && S.i < S.fila.length)) return null;
  return { eu: { n: QUEM[S.eu], skin: S.skin | 0 }, fila: S.fila.map(id => QUEM[id]), skins: S.fila.map((_, k) => S.skins?.[k] | 0), i: S.i, pontos: S.pontos || 0, continues: S.continues || 0 };
}

// ---------------------------------------------------------------- código de save: um texto curto que leva o progresso para outro aparelho
const soma = s => { let h = 7; for (const l of s) h = (h * 31 + l.charCodeAt(0)) >>> 0; return h.toString(36).slice(-4).padStart(4, '0'); };
function codigoDoSave() {
  const P = PROG, d = { z: Object.keys(P.zerou).filter(id => P.zerou[id]), s: +P.secreto, n: +P.viuNovo, r: P.recorde, o: P.ondas, l: P.lutas, v: P.vitorias, h: +P.viuHistoria, e: P.equipes, t: P.subida };
  const t = btoa(JSON.stringify(d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return 'RF1.' + t + '.' + soma(t);
}
// junta o que veio no código com o que já existe aqui: nada se perde. Devolve false se o código estiver incompleto
function usaCodigo(texto) {
  const [v, t, s] = String(texto).replace(/\s+/g, '').split('.'); if (v !== 'RF1' || !t || soma(t) !== s) return false;
  try {
    const d = JSON.parse(atob(t.replace(/-/g, '+').replace(/_/g, '/'))), n = (a, b) => Math.max(a, Number.isFinite(b) ? b : 0), P = PROG;
    for (const id of Array.isArray(d.z) ? d.z : []) if (existe(id)) P.zerou[id] = true;
    P.secreto ||= !!d.s; P.viuNovo ||= !!d.n; P.viuHistoria ||= !!d.h; P.recorde = n(P.recorde, d.r); P.ondas = n(P.ondas, d.o); P.lutas = n(P.lutas, d.l); P.vitorias = n(P.vitorias, d.v); P.equipes = n(P.equipes, d.e);
    if (!leSubida()) { P.subida = d.t || null; if (!leSubida()) P.subida = null; } salva(); return true;
  } catch { return false; }
}
OPC.calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;             // quem pediu menos movimento no sistema

const liberado = n => !ELENCO[n].secreto || PROG.secreto;
// 0 a 2 sempre abertas; a dourada (3) só depois de zerar com o lutador
const skinLiberada = (n, s) => s < 3 || !!PROG.zerou[ELENCO[n].id];
