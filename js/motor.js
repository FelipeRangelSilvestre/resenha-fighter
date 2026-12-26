// =====================================================================
//  MOTOR DA LUTA: estados, golpes, colisão e regras do round.
//  Não desenha nada: chama toca() para os sons e efeito() para as partículas.
// =====================================================================

const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const sorteio = lista => lista[Math.random() * lista.length | 0];

// Seno e cosseno só com contas simples: dão o mesmo resultado em qualquer navegador.
// No online os dois aparelhos calculam a luta cada um por si, então precisam concordar até na última casa
const VOLTA_INTEIRA = 6.283185307179586;
function sen(x) { x -= Math.round(x / VOLTA_INTEIRA) * VOLTA_INTEIRA; const q = x * x; return x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110 * (1 - q / 156 * (1 - q / 210))))))); }
const cosseno = x => sen(x + VOLTA_INTEIRA / 4);

let luta = null;      // a luta que está acontecendo agora

// ---------------------------------------------------------------- criação
function novoLutador(n, skin, x, lado) {
  const F = ELENCO[n], corpo = F.id;
  return {
    n, F, corpo, skin, x, y: 0, vx: 0, vy: 0, lado,
    vida: VIDA, rastro: VIDA, barra: 0, vitorias: 0,
    st: 'parado', t: 0, golpe: null, acertou: false, stun: 0, invul: 0, brilho: 0, gelado: 0, malabar: 0,
    combo: 0, danoCombo: 0, mostra: 0,
    hist: [], antes: {}, pedido: null, relogio: 0, toqueF: -99, toqueT: -99, tempoTras: 0,
    ia: {},
  };
}

// cfg: { modo, palco, lados:[{n,skin},{n,skin}], vencer, tempo, finalizar }
function novaLuta(cfg) {
  luta = {
    vencer: 2, tempoMax: 60, finalizar: true, ...cfg,
    round: 1, q: 0, cam: FASE / 2, estat: [0, 1].map(() => ({ acertos: 0, maior: 0, dano: 0, perfeitas: 0, supers: 0, agarroes: 0, perfeitos: 0 })),
    placar: [0, 0], barras: [0, 0],
  };
  comecaRound();
}

function comecaRound() {
  const p = luta.equipes ? montaTimes() : luta.lados.map((s, k) => {
    const f = novoLutador(s.n, s.skin, FASE / 2 + (k ? 62 : -62), k ? -1 : 1);
    f.k = k; f.vitorias = luta.placar[k]; f.barra = luta.barras[k];
    if (s.vida) f.vida = f.rastro = s.vida;        // sobrevivência: a vida continua de onde parou
    return f;
  });
  Object.assign(luta, { p, magias: [], avisos: [], fase: 'intro', tf: 0, tempo: luta.tempoMax, pausa: 0, treme: 0, gelo: 0,
    dono: null, final: null, msg: null, primeiro: false, cam: FASE / 2, clarao: 0 });
}

const rivalDe = f => luta.p[1 - f.k];
const diz = (texto, tipo = 'normal') => luta.msg = { texto, tipo, t: 0 };
function avisa(f, texto) { luta.avisos = luta.avisos.filter(a => a.k !== f.k); luta.avisos.push({ k: f.k, texto, t: 0 }); }
function ganhaBarra(f, v) { const antes = f.barra; f.barra = limita(f.barra + v * (luta.times ? 1.3 : 1), 0, luta.times ? BARRA * NIVEIS_BARRA : BARRA); if ((f.barra / BARRA | 0) > (antes / BARRA | 0)) toca('barra'); }

// ---------------------------------------------------------------- entrada
// guarda o último botão por alguns quadros, reconhece toque duplo e "baixo, frente + soco"
function entrada(f, i) {
  const frente = f.lado > 0 ? i.dir : i.esq, tras = f.lado > 0 ? i.esq : i.dir;
  f.relogio++;
  f.hist.push(i.baixo ? 'b' : frente ? 'f' : tras ? 't' : '-');
  if (f.hist.length > 18) f.hist.shift();
  const novo = b => i[b] && !f.antes[b];
  const pede = (tipo, val = 7) => f.pedido = { tipo, val };

  if (frente && !f.antesF) { if (f.relogio - f.toqueF < 14) pede('corre', 5); f.toqueF = f.relogio; }
  if (tras && !f.antesT) { if (f.relogio - f.toqueT < 14) pede('recua', 5); f.toqueT = f.relogio; }
  f.antesF = frente; f.antesT = tras;

  const pediuSuper = novo('super') || novo('magia') && i.chute || novo('chute') && i.magia;
  if (luta.times && (pediuSuper && (i.baixo || i.ajuda) || novo('ajuda') && i.super)) pede('junto', 9);              // baixo + super: golpe combinado
  else if (luta.times && novo('ajuda')) pede('ajuda');
  else if (luta.times && novo('troca')) pede('troca', 14);
  else if (pediuSuper) pede('super', 9);
  else if (novo('agarra') || novo('soco') && i.chute || novo('chute') && i.soco) pede('agarra');
  else if (novo('soco')) pede(f.hist.at(-1) === 'f' && f.hist.includes('b') ? 'magia' : 'soco');
  else if (novo('chute')) pede('chute');
  else if (novo('magia')) pede('magia');

  if (f.pedido && --f.pedido.val < 0) f.pedido = null;
  f.antes = { ...i };
}

// ---------------------------------------------------------------- máquina de estados
const livre = f => f.st === 'parado' || f.st === 'anda' || f.st === 'agacha';
const muda = (f, st) => { if (f.st !== st) { f.st = st; f.t = 0; } };
const temMagia = f => luta.magias.some(m => m.dono === f && !m.super);
const podeSuper = f => f.barra >= BARRA && f.y <= 0;

function ataca(f, golpe) {
  f.st = 'golpe'; f.t = 0; f.golpe = golpe; f.acertou = false; f.pedido = null; f.nAtaque = (f.nAtaque || 0) + 1;
  if (golpe === 'soco' || golpe === 'chute') f.vx += f.lado * (golpe === 'soco' ? .8 : 1.1);   // passinho à frente
  toca(golpe === 'soco' || golpe === 'agarra' ? 'vento' : 'ventoForte', f);
  if (golpe === 'gancho' || golpe === 'voadora') toca('grito', f);
}

function atualiza(f, o, i) {
  f.t++; if (f.invul) f.invul--; if (f.brilho) f.brilho--; if (f.gelado) f.gelado--;
  if (luta.times && f.pedido && ['luta', 'treino'].includes(luta.fase) && pedidosDeEquipe(f, i)) return;
  const frente = f.lado > 0 ? i.dir : i.esq, tras = f.lado > 0 ? i.esq : i.dir, quer = f.pedido?.tipo;
  f.tras = tras; f.baixo = i.baixo; f.tempoTras = tras ? f.tempoTras + 1 : 0;

  if (f.st === 'agarrado' && o.st !== 'agarrando' || f.st === 'preso' && o.st !== 'laçando') { f.st = f.y > 0 ? 'caido' : 'parado'; f.t = f.stun = 0; }   // se soltaram, volta ao normal

  if (livre(f)) {
    f.lado = o.x >= f.x ? 1 : -1; f.malabar = f.socos = 0; f.vx = 0;
    if (o.combo) o.combo = 0;                                     // voltou ao normal: o combo do rival acabou
    if (quer === 'super' && podeSuper(f)) comecaSuper(f);
    else if (quer === 'agarra') ataca(f, 'agarra');
    else if (quer === 'magia' && !temMagia(f)) ataca(f, 'magia');
    else if (quer === 'soco') ataca(f, i.baixo ? 'gancho' : 'soco');
    else if (quer === 'chute') ataca(f, i.baixo ? 'rasteira' : 'chute');
    else if (quer === 'corre') { muda(f, 'corre'); f.pedido = null; toca('corre', f); efeito('poeira', f.x - f.lado * 8, 2, { lado: -f.lado }); }
    else if (quer === 'recua') { muda(f, 'recua'); f.pedido = null; f.invul = 7; toca('corre', f); efeito('poeira', f.x + f.lado * 8, 2, { lado: f.lado }); }
    else if (i.cima) { muda(f, 'pula'); f.vy = 5.8; f.vx = (frente ? 2.1 : tras ? -1.9 : 0) * f.lado * f.F.vel; toca('pulo', f); efeito('poeira', f.x, 1, { lado: 0 }); }
    else if (i.baixo) muda(f, 'agacha');
    else if (frente || tras) { muda(f, 'anda'); f.vx = (frente ? 1.65 : -1.3) * f.lado * f.F.vel; }
    else muda(f, 'parado');
  }
  else if (f.st === 'pula') { if (quer === 'soco' || quer === 'chute') ataca(f, 'voadora'); }
  else if (f.st === 'corre') {
    f.vx = f.lado * 3.5 * f.F.vel * (f.t > 11 ? .6 : 1);
    if (f.t > 3 && quer) {
      if (quer === 'super' && podeSuper(f)) comecaSuper(f);
      else if (quer === 'agarra') ataca(f, 'agarra');
      else if (quer === 'soco') ataca(f, i.baixo ? 'gancho' : 'soco');
      else if (quer === 'chute') ataca(f, i.baixo ? 'rasteira' : 'chute');
      else if (quer === 'magia' && !temMagia(f)) ataca(f, 'magia');
    }
    if (f.st === 'corre' && f.t > 15) muda(f, 'parado');
  }
  else if (f.st === 'recua') { f.vx = -f.lado * 3.6 * f.F.vel * Math.max(0, 1 - f.t / 19); if (f.t > 18) muda(f, 'parado'); }
  else if (f.st === 'golpe') passoGolpe(f, o, i, quer);
  else if (f.st === 'super') { f.vx *= .8; if (SUPER[f.sup.tipo](f, o, f.t)) muda(f, 'parado'); }
  else if (f.st === 'agarrando') passoAgarrao(f, o);
  else if (f.st === 'laçando') passoLaco(f, o);
  else if (f.st === 'apanha' || f.st === 'defende') { f.vx *= .86; if (f.t > f.stun) muda(f, 'parado'); }
  else if (f.st === 'caido') {
    if (f.y <= 0) { f.vx *= .8; if (++f.stun > 36 && f.vida > 0) { muda(f, 'parado'); f.invul = 18; } }
  }
  else f.vx *= .85;

  // física
  if (f.st === 'agarrado' || f.st === 'preso') return;           // quem segura é que manda na posição
  f.x += f.vx;
  if (f.y > 0 || f.vy > 0) {
    f.y += f.vy; f.vy -= GRAV;
    if (f.y <= 0) {
      f.y = 0;
      if (f.st === 'pula' || f.st === 'golpe') { muda(f, 'parado'); toca('pisa', f); efeito('poeira', f.x, 1, { lado: 0 }); }
      if (f.st === 'caido') {
        luta.treme = 5; toca('queda', f); efeito('poeira', f.x, 1, { lado: 0, forte: true });
        if (!f.quicou && f.vy < -3.6) { f.quicou = true; f.vy = 1.8; f.y = .1; return; }        // quica uma vez no chão
        f.quicou = false;
      }
      f.vy = 0;
    }
  }
}

function passoGolpe(f, o, i, quer) {
  const g = GOLPES[f.golpe], G = f.golpe;
  if (f.y <= 0) f.vx *= .8;
  if (g.projetil && f.t === g.ini + 1) soltaMagia(f);
  if (f.t <= 3 && quer === 'agarra' && (G === 'soco' || G === 'chute')) return ataca(f, 'agarra');           // soco + chute juntos
  if (f.t <= 3 && quer === 'super' && podeSuper(f)) return comecaSuper(f);                                     // chute + magia juntos
  if (f.acertou && quer) {                                                                                      // combo: um golpe que encostou vira o próximo
    if (quer === 'super' && podeSuper(f) && G !== 'voadora') return comecaSuper(f);
    if (G === 'soco' && quer === 'chute') return ataca(f, i.baixo ? 'rasteira' : 'chute');
    if (G === 'soco' && quer === 'soco') { if (i.baixo) return ataca(f, 'gancho'); if (!f.socos) { f.socos = 1; return ataca(f, 'soco'); } }     // dois socos seguidos, no máximo
    if ((G === 'soco' || G === 'chute') && quer === 'magia' && !temMagia(f)) return ataca(f, 'magia');
  }
  if (f.acertou && G === 'gancho' && i.cima && o.st === 'caido') { muda(f, 'pula'); f.vy = 6; f.vx = f.lado * 2; toca('pulo', f); return; }              // gancho + cima: pula atrás do rival
  if (G !== 'voadora' && f.t > g.ini + g.ativo + g.rec) muda(f, 'parado');
}

// ---------------------------------------------------------------- agarrão
const podeSerAgarrado = o => o.y <= 0 && !o.invul && (livre(o) || o.st === 'golpe' || o.st === 'corre' || o.st === 'defende' && o.t > 4);
function tentaAgarrar(f, o) {
  if (Math.abs(o.x - f.x) > 27 + (f.F.larg + o.F.larg) / 4 || !podeSerAgarrado(o)) return;
  f.st = 'agarrando'; f.t = 0; f.vx = 0; f.jogaPraTras = f.tras;
  o.st = 'agarrado'; o.t = 0; o.vx = 0; o.pedido = null; o.lado = -f.lado; toca('agarra', f);
}
function passoAgarrao(f, o) {
  if (f.t < 17) {
    o.x = f.x + f.lado * 27; o.y = Math.max(0, f.t - 9) * 1.4;
    if (f.t < 10 && o.pedido?.tipo === 'agarra') {               // apertou agarrão a tempo: escapa
      for (const [q, s] of [[f, -f.lado], [o, f.lado]]) { q.st = 'apanha'; q.t = 0; q.stun = 12; q.vx = s * 3.6; q.y = 0; q.pedido = null; }
      toca('defesa', f); avisa(o, 'ESCAPOU!'); efeito('defesa', (f.x + o.x) / 2, 50); return;
    }
  }
  else if (f.t === 17) {
    const s = f.jogaPraTras ? -f.lado : f.lado;
    if (f.jogaPraTras) { o.x = f.x - f.lado * 20; }
    o.y = 26; luta.estat[f.k].agarroes++;
    causaDano(f, o, { ...GOLPES.agarra, derruba: 3.4, voa: 3.1 }, s, o.x, 40, 1);
    toca('grito', f); toca('forte', f);
  }
  else if (f.t > 34) muda(f, 'parado');
}

// ---------------------------------------------------------------- magias e supers
function soltaMagia(f) {
  const M = f.F.magia;
  luta.magias.push({ dono: f, id: f.corpo, x: f.x + f.lado * 36, y: M.chao ? 20 : Math.min(56, LUT[f.corpo][Q.magia][6] / 2), lado: f.lado, t: 0,
    vx: M.vel * f.lado, vy: 0, w: M.raio, h: M.chao ? 14 : Math.min(M.raio, 10), alvoY: M.chao ? 14 : 42, base: M.base, chao: M.chao,
    golpes: 1, g: { ...GOLPES.magia, dano: M.dano, stun: M.stun ?? GOLPES.magia.stun, empurra: M.empurra ?? GOLPES.magia.empurra, congela: M.congela } });
  toca('magia', f);
}
// cria um pedaço de super. O que não vier em "m" usa estes valores
function criaSuper(f, m) {
  const g = { nome: 'Super', dano: 60, stun: 24, empurra: .6, forca: 2, projetil: true, super: true, ...m.g };
  luta.magias.push({ dono: f, id: f.sup.sprite, lado: f.lado, t: 0, vx: 0, vy: 0, w: 14, h: 14, golpes: 1, cada: 7, espera: 0, super: true, base: 'centro', esc: 1, ...m, g });
}
function comecaSuper(f) {
  const o = rivalDe(f);
  const S = f.F.super;
  f.sup = { tipo: S.tipo, gira: S.gira, nome: S.nome, sprite: f.F.id };
  f.barra -= BARRA; f.st = 'super'; f.t = 0; f.pedido = null; f.vx = 0; f.invul = 14; f.lado = o.x >= f.x ? 1 : -1;
  if (o.st === 'apanha') o.stun = o.t + 26;                                   // emendou de um golpe: o rival não tem tempo de sair
  luta.gelo = 56; luta.dono = f; luta.estat[f.k].supers++;
  toca('super', f);
}
// cada tipo de super recebe o quadro t e devolve true quando termina
const SUPER = {
  chuva(f, o, t) {
    if (t >= 3 && t <= 59 && (t - 3) % 7 === 0) {
      const k = (t - 3) / 7;
      criaSuper(f, { x: limita(o.x + [0, 16, -14, 6, -8, 18, -16, 8, 0][k], 10, FASE - 10), y: 210, vy: -8.6, vx: f.lado * .4, w: 11, h: 11, esc: 1.35, cai: true, gira: f.sup.gira,
        g: { dano: 46, stun: 26, empurra: .4, derruba: k === 8 ? 4.4 : 0 } });
      if (k % 2 === 0) toca('magia', f);
    }
    return t > 78;
  },
  gigante(f, o, t) {
    if (t === 8) { criaSuper(f, { x: f.x + f.lado * 26, y: 44, vx: f.lado * 3, w: 30, h: 42, esc: 2.3, golpes: 6, cada: 7, arrasta: true, ultimo: 5, g: { dano: 63, empurra: 2.4 } }); toca('magia', f); toca('estouro', f); }
    return t > 46;
  },
  trio(f, o, t) {
    if (t === 8 || t === 23 || t === 38) { criaSuper(f, { x: f.x + f.lado * 34, y: 46, vx: f.lado * 5, w: 15, h: 15, esc: 1.55, golpes: 1, ultimo: t === 38 ? 5 : 0, g: { dano: 106, stun: 30, empurra: 2, forca: 3 } }); toca('magia', f); toca('ventoForte', f); f.vx = -f.lado * 1.2; }
    return t > 62;
  },
  nuvem(f, o, t) {
    if (t === 8) { criaSuper(f, { x: f.x + f.lado * 44, y: 36, vx: f.lado * .75, w: 50, h: 46, esc: 1, golpes: 8, cada: 8, dura: 84, nuvem: true, ultimo: 4, g: { dano: 44, empurra: .5 } }); toca('magia', f); }
    return t > 40;
  },
  buraco(f, o, t) {
    if (t === 8) { criaSuper(f, { x: limita(f.x + f.lado * 84, 30, FASE - 30), y: 54, w: 32, h: 54, esc: 2.4, golpes: 8, cada: 8, dura: 88, puxa: true, ultimo: 4.6, g: { dano: 44, empurra: 0 } }); toca('magia', f); }
    return t > 44;
  },
  raios(f, o, t) {
    if (t >= 6 && t <= 54 && (t - 6) % 12 === 0) { const k = (t - 6) / 12; criaSuper(f, { x: limita(o.x + o.vx * 6, 10, FASE - 10), y: 90, w: 15, h: 100, raio: true, atraso: 9, dura: 20, g: { dano: 70, stun: 28, empurra: .3, derruba: k === 4 ? 4.4 : 0 } }); }
    return t > 72;
  },
  colunas(f, o, t) {
    if (t >= 8 && t <= 56 && (t - 8) % 6 === 0) { const k = (t - 8) / 6; criaSuper(f, { x: f.x + f.lado * (36 + k * 25), y: 48, w: 19, h: 56, esc: 1.6, coluna: true, dura: 26, golpes: 2, cada: 9, g: { dano: 38, stun: 24, empurra: 2.6, derruba: k > 6 ? 4.6 : 0 } }); toca(k % 2 ? 'fogo' : 'magia', f); luta.treme = 3; }
    return t > 74;
  },
  laco(f, o, t) {
    if (t === 8) { criaSuper(f, { x: f.x + f.lado * 30, y: 44, vx: f.lado * 6, w: 14, h: 14, esc: 1.5, dura: 44, base: 'frente', laca: true, g: { dano: 70, stun: 20, empurra: 1 } }); toca('magia', f); }
    return t > 50;
  },
  // seis filmes em um minuto: a cada um muda o fundo e voa uma magia emprestada
  filme(f, o, t) {
    if (t >= 6 && t <= 76 && (t - 6) % 14 === 0) {
      const k = (t - 6) / 14, fim = k === 5;
      criaSuper(f, { id: FILMES[k][0], x: limita(o.x - f.lado * 74, 0, FASE), y: 44, vx: f.lado * 7.5, w: 14, h: 16, esc: fim ? 2 : 1.4, g: { dano: fim ? 70 : 52, stun: 26, empurra: fim ? 2 : .4, derruba: fim ? 4.8 : 0 } });
      toca('corte', f);
    }
    return t > 94;
  },
  // nove dindins, um atrás do outro. O último é tamanho família
  rajada(f, o, t) {
    if (t >= 5 && t <= 61 && (t - 5) % 7 === 0) {
      const k = (t - 5) / 7, fim = k === 8;
      criaSuper(f, { x: f.x + f.lado * 32, y: fim ? 42 : 34 + [0, 16, 6, 22, 10, 26, 2, 18][k], vx: f.lado * 6.6, w: fim ? 18 : 11, h: fim ? 15 : 9, esc: fim ? 2.2 : 1.1, g: { dano: fim ? 70 : 36, stun: 28, empurra: fim ? 2 : .5, congela: true, derruba: fim ? 4.8 : 0 } });
      f.vx = -f.lado * .7; if (k % 2 === 0) toca('magia', f);
    }
    return t > 80;
  },
  // roda de espetos que abre em volta dele, para os dois lados
  rodizio(f, o, t) {
    if (t === 8) { criaSuper(f, { x: f.x, y: 42, w: 22, h: 44, golpes: 8, cada: 8, dura: 96, anel: true, ultimo: 4.8, g: { dano: 46, stun: 26, empurra: .35 } }); toca('magia', f); }
    if (t > 8 && t < 84 && t % 16 === 0) toca('fogo', f);
    return t > 66;
  },
  // o Tundis rabisca um monstro e ele sai do papel atropelando tudo
  desenho(f, o, t) {
    if (t === 8) { criaSuper(f, { x: f.x + f.lado * 40, y: 44, vx: f.lado * 3.1, w: 28, h: 42, golpes: 7, cada: 7, arrasta: true, ultimo: 5, rabisco: true, g: { dano: 46, empurra: 2.4 } }); toca('magia', f); }
    if (t > 8 && t < 48 && t % 10 === 0) { toca('queda', f); luta.treme = Math.max(luta.treme, 3); }
    return t > 48;
  },
  // o leão da Nadia aparece atrás dela e ruge: ondas de som em tudo o que está na frente
  rugido(f, o, t) {
    if (t === 10) { criaSuper(f, { x: f.x + f.lado * 84, y: 46, w: 66, h: 46, golpes: 8, cada: 8, dura: 78, rugido: true, largo: true, ultimo: 4.8, g: { dano: 44, stun: 26, empurra: .8 } }); toca('magia', f); }
    if (t > 10 && t < 72 && t % 12 === 0) { luta.treme = Math.max(luta.treme, 4); toca('ventoForte', f); }
    return t > 62;
  },
  // três holofotes perseguem o rival enquanto o Marcos dança
  show(f, o, t) {
    if (t === 8) { criaSuper(f, { x: f.x + f.lado * 30, y: 60, w: 17, h: 62, golpes: 8, cada: 8, dura: 92, persegue: 2.3, holofote: true, largo: true, ultimo: 4.8, g: { dano: 46, stun: 26, empurra: .3 } }); toca('magia', f); }
    if (t > 8 && t < 66 && t % 14 === 0) toca('brilho', f);
    return t > 68;
  },
  // quadros de mangá caem em fila até chegar no rival, e aí caem em cima dele. O último é página dupla
  paineis(f, o, t) {
    if (t >= 6 && t <= 46 && (t - 6) % 8 === 0) {
      const k = (t - 6) / 8, fim = k === 5, falta = (o.x - f.sup.px) * f.lado;
      f.sup.px = !k ? f.x + f.lado * 48 : falta < 36 ? o.x + f.lado * (k % 2 ? 5 : -5) : f.sup.px + f.lado * 36;
      criaSuper(f, { x: limita(f.sup.px, 20, FASE - 20), y: fim ? 52 : 46, w: fim ? 34 : 20, h: fim ? 54 : 46, atraso: 6, vale: 6, dura: 34, painel: k, largo: true, g: { dano: fim ? 80 : 46, stun: 28, empurra: fim ? 2 : .9, derruba: fim ? 4.8 : 0 } });
      toca('vento', f);
    }
    return t > 72;
  },
  // manada de faunos de tinta: sete correm pelo chão e o último é gigante
  manada(f, o, t) {
    if (t >= 6 && t <= 62 && (t - 6) % 8 === 0) {
      const k = (t - 6) / 8, fim = k === 7;
      criaSuper(f, { x: f.x - f.lado * (fim ? 24 : 30 + k % 3 * 9), y: fim ? 40 : 20, vx: f.lado * (fim ? 5.4 : 6.6), w: fim ? 26 : 17, h: fim ? 38 : 16, esc: fim ? 2.3 : 1.2, arrasta: true, g: { dano: fim ? 104 : 47, stun: 28, empurra: fim ? 2 : .5, derruba: fim ? 4.8 : 0 } });
      if (k % 2 === 0) toca('magia', f);
    }
    return t > 82;
  },
  // quatro selos cercam o rival e depois a lua cai em cima dele
  lua(f, o, t) {
    if (t === 8) { criaSuper(f, { x: f.x + f.lado * 40, y: 46, w: 20, h: 50, persegue: 3.2, golpes: 5, cada: 9, dura: 54, selos: true, largo: true, g: { dano: 38, stun: 28, empurra: .2 } }); toca('magia', f); }
    if (t === 56) { criaSuper(f, { x: limita(o.x + o.vx * 5, 40, FASE - 40), y: 60, w: 38, h: 66, atraso: 14, vale: 6, dura: 50, lua: true, som: 'estouro', largo: true, g: { dano: 138, stun: 30, empurra: 1, derruba: 5 } }); toca('ventoForte', f); }
    return t > 84;
  },
  // a Elenita avança por uma porta. Se acertar, vira passoPortas
  portas(f, o, t) {
    if (t === 8) { criaSuper(f, { x: f.x + f.lado * 30, y: 44, vx: f.lado * 6.8, w: 15, h: 24, esc: 1.3, dura: 38, base: 'frente', laca: true, g: { dano: 70, stun: 20, empurra: 1 } }); toca('magia', f); }
    return t > 48;
  },
  // a guardiã listrada aparece na frente da Karen e solta uma rajada de socos
  guardia(f, o, t) {
    if (t === 12) { criaSuper(f, { x: f.x + f.lado * 68, y: 48, w: 44, h: 44, golpes: 12, cada: 5, dura: 72, guardia: true, largo: true, ultimo: 5, g: { dano: 32, stun: 24, empurra: .5 } }); toca('magia', f); }
    return t > 66;
  },
  // a moto chega, o Gui sobe e passa por cima de tudo
  moto(f, o, t) {
    if (t === 2) toca('buzina', f); if (t === 14) toca('motor', f);
    if (t === 16) criaSuper(f, { x: f.x, y: 32, w: 27, h: 30, dura: 40, golpes: 5, cada: 7, segue: true, oculta: true, largo: true, ultimo: 4.8, g: { dano: 58, stun: 26, empurra: 2.2 } });
    if (t >= 16 && t < 54) { const passou = (f.x - o.x) * f.lado > 40; f.x = limita(f.x + f.lado * (passou ? Math.max(0, 5 - (t - 16) * .11) : 5.6), PAREDE, FASE - PAREDE); luta.treme = Math.max(luta.treme, 2); }
    return t > 66;
  },
  // quatro plantas carnívoras brotam debaixo do rival. Depois vem a onda de café
  jardim(f, o, t) {
    if (t >= 8 && t <= 44 && (t - 8) % 12 === 0) criaSuper(f, { x: limita(o.x + o.vx * 6, 14, FASE - 14), y: 44, w: 17, h: 46, atraso: 9, vale: 8, dura: 42, planta: true, som: 'planta', largo: true, g: { dano: 56, stun: 30, empurra: .3 } });
    if (t === 58) { criaSuper(f, { x: f.x + f.lado * 30, y: 40, vx: f.lado * 5.4, w: 26, h: 36, esc: 2, golpes: 3, cada: 7, arrasta: true, ultimo: 5, g: { dano: 58, empurra: 2.2 } }); toca('magia', f); }
    return t > 82;
  },
  // cada linha da conta sai da lousa e acerta. O infinito cai por último
  lousa(f, o, t) {
    if (t >= 12 && t <= 45 && (t - 12) % 11 === 0) { criaSuper(f, { x: limita(o.x + o.vx * 4, 16, FASE - 16), y: 48, w: 22, h: 50, atraso: 7, vale: 5, dura: 26, conta: (t - 12) / 11, som: 'medio', largo: true, g: { dano: 50, stun: 28, empurra: .3 } }); toca('risca', f); }
    if (t === 58) { criaSuper(f, { x: limita(o.x + o.vx * 5, 30, FASE - 30), y: 52, w: 34, h: 60, atraso: 12, vale: 6, dura: 44, conta: 9, som: 'estouro', largo: true, g: { dano: 132, stun: 30, empurra: 1.4, derruba: 5 } }); toca('ventoForte', f); }
    return t > 82;
  },
  // rola o dado, e o dragão da miniatura cresce atrás do Lucas e cospe fogo
  dragao(f, o, t) {
    if (t === 4) toca('dado', f); if (t === 22) toca('rugido', f);
    if (t === 28) { criaSuper(f, { x: f.x + f.lado * 88, y: 44, w: 72, h: 42, golpes: 9, cada: 5, dura: 54, dragao: true, largo: true, ultimo: 5, g: { dano: 42, stun: 24, empurra: .9 } }); luta.treme = 6; }
    if (t > 28 && t < 74 && t % 11 === 0) toca('fogo', f);
    return t > 86;
  },
  // três balões de texto, um maior que o outro
  textao(f, o, t) {
    const k = [8, 28, 50].indexOf(t); if (k >= 0) { criaSuper(f, { x: limita(o.x + o.vx * 6, 24, FASE - 24), y: 50, w: [20, 28, 42][k], h: [44, 56, 72][k], atraso: 12, vale: 6, dura: [30, 34, 52][k], texto: k, som: 'queda', largo: true, g: { dano: [66, 88, 148][k], stun: 34, empurra: k > 1 ? 1.2 : .2, derruba: k > 1 ? 5 : 0 } }); toca('ventoForte', f); }
    if (t < 60 && t % 5 === 0) toca('digita', f);
    return t > 86;
  },
  // o bico gigante persegue o rival, imprime em volta dele e desce de uma vez
  impressora(f, o, t) {
    if (t === 10) criaSuper(f, { x: limita(o.x, 30, FASE - 30), y: 44, w: 24, h: 48, persegue: 2.6, golpes: 8, cada: 6, dura: 58, bico: true, largo: true, g: { dano: 27, stun: 26, empurra: .2 } });
    if (t >= 10 && t < 60 && (t - 10) % 12 === 0) toca('impressora', f);
    if (t === 64) { criaSuper(f, { x: limita(o.x + o.vx * 4, 30, FASE - 30), y: 50, w: 28, h: 60, atraso: 10, vale: 6, dura: 34, bico: true, som: 'estouro', largo: true, g: { dano: 96, stun: 30, empurra: 1.2, derruba: 5 } }); toca('ventoForte', f); }
    return t > 88;
  },
  // o Vitinho puxa o próprio corpo para trás e se solta. Se acertar, vira passoEstilingue
  estilingue(f, o, t) {
    if (t < 14) { f.x = limita(f.x - f.lado * 2.4, PAREDE, FASE - PAREDE); if (t === 2) toca('magia', f); }
    else if (t < 38) {
      if (t === 14) { criaSuper(f, { x: f.x, y: 34, w: 17, h: 30, dura: 23, segue: true, oculta: true, laca: true, g: { dano: 70, stun: 20, empurra: 1, forca: 3 } }); toca('ventoForte', f); toca('grito', f); }
      const u = (t - 14) / 24; f.x = limita(f.x + f.lado * 9.4 * (1 - u * .45), PAREDE, FASE - PAREDE); f.y = sen(u * Math.PI) * 17; f.vy = 0;
    }
    else f.y = f.vy = 0;
    return t > 52;
  },
};
// os "filmes" do resumo do Bandoleiro: cada um vem com a magia de um colega
const FILMES = [['brayar', 'FAROESTE'], ['gregolino', 'AVENTURA'], ['flavin', 'DESASTRE'], ['crimson', 'FICÇÃO'], ['rangel', 'AÇÃO'], ['bandoleiro', 'FIM']];
// Brayar gira o rival no ar e joga no chão
function passoLaco(f, o) {
  if (f.sup?.tipo === 'estilingue') return passoEstilingue(f, o);
  if (f.sup?.tipo === 'portas') return passoPortas(f, o);
  const t = f.t, a = t * .2;
  if (t < 66) {
    o.st = 'preso'; o.x = limita(f.x + cosseno(a) * 46 * f.lado, 10, FASE - 10); o.y = 58 + sen(a) * 20; o.giro = a * f.lado;
    if (t === 16 || t === 34 || t === 52) { causaDano(f, o, { ...GOLPES.chute, dano: 50, super: true, prende: true }, f.lado, o.x, o.y + 30, .85); toca('medio', f); }
    if (t % 16 === 1) toca('ventoForte', f);
  }
  else if (t === 66) { o.x = limita(f.x + f.lado * 52, PAREDE, FASE - PAREDE); o.y = 34; o.giro = 0; causaDano(f, o, { ...GOLPES.gancho, dano: 90, derruba: 3.6, super: true }, f.lado, o.x, 20, .85); toca('forte', f); luta.treme = 9; }
  else if (t > 88) muda(f, 'parado');
}

// Vitinho vai e volta esticado de um lado para o outro, acerta o rival toda vez que passa e termina caindo de cima
function passoEstilingue(f, o) {
  const t = f.t, V = 13, F1 = V * 4;                               // V = quadros de cada passada
  if (t < F1) {
    if (t === 1) f.vai = f.lado;
    o.st = 'preso'; o.y = 8 + t * .3; o.giro = -.12 * f.lado; f.x = limita(o.x + f.vai * 146 * sen(t * Math.PI / V), 6, FASE - 6); f.y = 26 + Math.abs(sen(t * Math.PI / V)) * 20; f.vy = 0;
    if (t % V === 0) { f.lado = -f.lado; causaDano(f, o, { ...GOLPES.chute, dano: 52, super: true, prende: true }, f.lado, o.x, o.y + 34, .85); toca('medio', f); toca('ventoForte', f); luta.treme = 4; }
  }
  else if (t < F1 + 14) { o.st = 'preso'; const u = (t - F1) / 14; f.x += (o.x - f.x) * .3; f.y = 26 + u * 150; f.vy = 0; }
  else if (t < F1 + 22) { o.st = 'preso'; f.y = Math.max(20, 176 - (t - F1 - 14) * 20); f.vy = 0; f.x = o.x - f.lado * 6; }
  else if (t === F1 + 22) { o.giro = 0; causaDano(f, o, { ...GOLPES.gancho, dano: 100, derruba: 3.8, super: true }, f.lado, o.x, 24, .85); toca('forte', f); luta.treme = 9; f.x = limita(f.x - f.lado * 26, PAREDE, FASE - PAREDE); f.y = .1; f.vy = 0; }
  else if (t > F1 + 34) { f.y = 0; muda(f, 'parado'); }
}

// Elenita entra e sai de portas secretas, cada vez de um lado, e termina com um gancho de asas
function passoPortas(f, o) {
  const t = f.t, V = 15, n = 5;
  if (t < V * n) {
    const k = t / V | 0, q = t % V, l = k % 2 ? -1 : 1; o.st = 'preso'; o.y = 10 + sen(t * .2) * 4; f.vy = 0;
    if (q === 1) { f.portaDe = f.x; f.x = limita(o.x + l * (k === 2 ? 30 : 46), 12, FASE - 12); f.y = k === 2 ? 34 : 0; f.lado = o.x >= f.x ? 1 : -1; toca('porta', f); }
    if (q === 8) { causaDano(f, o, { ...GOLPES.chute, dano: 44, super: true, prende: true }, f.lado, o.x, o.y + 34, .85); toca('medio', f); luta.treme = 4; }
    if (q > 8 && k === 2) f.y = 34 * (1 - (q - 8) / 7);
  }
  else if (t === V * n) { f.y = 0; f.x = limita(o.x - f.lado * 26, PAREDE, FASE - PAREDE); toca('pulo', f); }
  else if (t === V * n + 8) { o.giro = 0; causaDano(f, o, { ...GOLPES.gancho, dano: 104, derruba: 5, super: true }, f.lado, o.x, 60, .85); toca('forte', f); luta.treme = 9; }
  else if (t > V * n + 8 && t < V * n + 34) { f.y = sen((t - V * n - 8) / 26 * Math.PI) * 46; f.vy = 0; }
  else if (t > V * n + 34) { f.y = 0; muda(f, 'parado'); }
  else o.st = 'preso';
}

// ---------------------------------------------------------------- caixas de colisão (x e y no canto de baixo à esquerda)
function corpo(f) {
  const F = f.F, baixo = f.st === 'agacha' || f.st === 'defende' && f.agach || f.st === 'golpe' && f.golpe === 'rasteira';
  return { x: f.x - F.larg / 2, y: f.y + (f.y > 0 ? 8 : 0), w: F.larg, h: baixo ? LUT[f.corpo][Q.agacha][3] / 2 - 3 : f.y > 0 ? F.alt * .68 : F.alt * .94 };
}
const caixaMagia = m => ({ x: m.x - m.w, y: m.y - m.h, w: m.w * 2, h: m.h * 2 });
function ataque(f) {
  if (f.st !== 'golpe') return null;
  const G = f.golpe, g = GOLPES[G];
  if (g.projetil || G === 'agarra' || f.t <= g.ini || f.t > g.ini + g.ativo) return null;
  const S = LUT[f.corpo][Q[G]], alc = S[5] / 2 + (f.F.estica?.[G] || 0), alto = S[6] / 2;          // ponta do punho ou do pé no sprite
  const [x, y, w, h] = G === 'soco' ? [8, alto - 8, alc - 6, 14] : G === 'chute' ? [8, alto - 27, alc - 7, 33] : G === 'rasteira' ? [10, 0, alc - 9, 14]
    : G === 'voadora' ? [2, alto - 12, alc - 2, 22] : [0, f.F.alt * .35, 29, f.F.alt * .9];
  return { x: f.lado > 0 ? f.x + x : f.x - x - w, y: f.y + y, w, h };
}
const bate = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function vulneravel(o, sup) {
  if (o.invul || o.vida <= 0 || ['vence', 'agarrado', 'preso', 'agarrando', 'laçando'].includes(o.st)) return false;
  return o.st !== 'caido' || o.y > 4 && o.malabar < (sup ? 14 : 2);       // no ar dá para emendar até 2 golpes
}

// ---------------------------------------------------------------- acertou!
function acerta(f, o, g, lado, x, y) {
  const defende = (livre(o) || o.st === 'defende') && o.tras && o.y <= 0 && !(g.baixo && !o.baixo) && !(g.alto && o.baixo);
  if (!defende) return causaDano(f, o, g, lado, x, y);

  const perfeita = o.st !== 'defende' && o.tempoTras <= 6 && !g.super && (!o.cpu || Math.random() < o.ia.perfeita);
  o.st = 'defende'; o.t = 0; o.agach = o.baixo; o.stun = perfeita ? 4 : g.stun - 6; o.vx = lado * g.empurra * (perfeita ? .3 : 1);
  luta.pausa = perfeita ? 9 : g.super ? 2 : 5;
  if (naParede(o, lado) && f.y <= 0 && !g.projetil) f.vx = -lado * g.empurra * 1.1;
  if (perfeita) { ganhaBarra(o, 12); luta.estat[o.k].perfeitas++; avisa(o, 'DEFESA PERFEITA!'); toca('perfeita', o); efeito('perfeita', x, y); return; }
  if (g.projetil) o.vida = Math.max(1, o.vida - Math.round(g.dano * (g.super ? .22 : .12)));                     // magia arranha mesmo defendida
  ganhaBarra(f, 3); ganhaBarra(o, 2); toca('defesa', o); efeito('defesa', x, y);
}
const naParede = (o, lado) => lado > 0 ? o.x > FASE - PAREDE - 3 : o.x < PAREDE + 3;

function causaDano(f, o, g, lado, x, y, fixa) {
  const emCombo = o.st === 'apanha' || o.st === 'preso' || o.st === 'caido' && o.y > 0;
  const contra = !emCombo && !g.super && o.st === 'golpe' && o.t <= GOLPES[o.golpe].ini + GOLPES[o.golpe].ativo;
  const eu = luta.p[f.k];                                         // o combo é de quem está lutando, mesmo quando é o parceiro que bate
  if (!emCombo) { eu.combo = 0; eu.danoCombo = 0; }
  eu.combo++;
  let esc = fixa ?? ESCALA[Math.min(eu.combo, ESCALA.length) - 1];
  if (g.super) esc = Math.max(esc, .6);
  const dano = Math.max(1, Math.round(g.dano * f.F.forca / o.F.defesa * esc * (contra ? 1.2 : 1) * (o.vida < VIDA * .25 ? .92 : 1)));   // quem está por um fio aguenta um pouco mais
  o.vida = Math.max(0, o.vida - dano); eu.danoCombo += dano; eu.mostra = 75; eu.verCombo = eu.combo; eu.verDano = eu.danoCombo;
  if (luta.times) o.cura = Math.min((o.cura || 0) + dano * CURA, VIDA - o.vida);                                 // dá para recuperar um pouco no banco
  const E = luta.estat[f.k]; E.acertos++; E.dano += dano; E.maior = Math.max(E.maior, eu.combo);
  if (!g.super) ganhaBarra(f, 3 + dano * .055);
  ganhaBarra(o, 1 + dano * .05);
  if (!luta.primeiro) { luta.primeiro = true; avisa(f, 'PRIMEIRO GOLPE!'); ganhaBarra(f, 6); }
  else if (contra) avisa(f, 'CONTRA!');

  const forca = g.forca || 1, morreu = o.vida <= 0;
  o.brilho = g.super ? 3 : 5; luta.pausa = g.super ? 4 : [0, 6, 9, 12][forca] + (contra ? 3 : 0); luta.treme = Math.max(luta.treme, [0, 2, 4, 7][forca]);
  toca(['', 'fraco', 'medio', 'forte'][forca], f); if (g.projetil) toca('magiaAcerta', f);
  if (forca > 1 || morreu) toca(morreu ? 'morre' : 'dor', o);
  efeito('golpe', x, y, { forca: contra ? 3 : forca, cor: f.F.cor, lado });
  if (g.congela) o.gelado = Math.max(24, g.stun);
  if (g.prende && !morreu) return;

  if (morreu || g.derruba || o.y > 0) {
    if (o.y > 0 && o.st === 'caido') o.malabar++;
    o.st = 'caido'; o.t = 0; o.stun = 0; o.quicou = false; o.y = Math.max(o.y, .1);
    o.vy = Math.max(g.derruba || 0, morreu ? 4.2 : 2.7); o.vx = lado * (g.voa || (morreu ? 2.7 : 1.6));
  } else {
    o.st = 'apanha'; o.t = 0; o.stun = Math.max(9, g.stun - Math.max(0, eu.combo - 3) * 2 + (contra ? 4 : 0)); o.vx = lado * g.empurra;
    if (naParede(o, lado) && f.y <= 0 && !g.projetil) f.vx = -lado * (g.empurra + eu.combo * .35);                 // no canto, quem bate é que recua
  }
}

function colisoes() {
  const [p1, p2] = luta.p;
  const ajudantes = (luta.ajudas || []).filter(a => a.st === 'golpe').map(a => [a, rivalDe(a)]);
  for (const [f, o] of [[p1, p2], [p2, p1], ...ajudantes]) {
    if (f.st === 'golpe' && f.golpe === 'agarra' && f.t > GOLPES.agarra.ini && f.t <= GOLPES.agarra.ini + GOLPES.agarra.ativo) tentaAgarrar(f, o);
    const a = ataque(f), b = corpo(o);
    if (a && !f.acertou && vulneravel(o) && bate(a, b)) {
      f.acertou = true;
      acerta(f, o, GOLPES[f.golpe], f.lado, (Math.max(a.x, b.x) + Math.min(a.x + a.w, b.x + b.w)) / 2, (Math.max(a.y, b.y) + Math.min(a.y + a.h, b.y + b.h)) / 2);
    }
  }
  for (const m of luta.magias) passoMagia(m);
  for (const a of luta.magias) for (const b of luta.magias) if (!a.super && !b.super && !a.fim && !b.fim && a.dono.k === 0 && b.dono.k === 1 && Math.abs(a.x - b.x) < 16) {        // duas magias se anulam
    efeito('golpe', a.x, 44, { forca: 3, cor: '#ffffff', lado: 1 }); toca('estouro', p1); a.fim = b.fim = true;
  }
  luta.magias = luta.magias.filter(m => !m.fim);

  // um lutador não atravessa o outro
  const d = p2.x - p1.x, falta = 30 - Math.abs(d), solido = f => !['caido', 'agarrado', 'preso', 'recua'].includes(f.st);
  if (falta > 0 && Math.abs(p1.y - p2.y) < 52 && solido(p1) && solido(p2)) { const s = (d >= 0 ? 1 : -1) * falta / 2; p1.x -= s; p2.x += s; }
  // nenhum sai da tela
  const m = (p1.x + p2.x) / 2;
  for (const f of luta.p) f.x = limita(limita(f.x, m - LONGE / 2, m + LONGE / 2), PAREDE, FASE - PAREDE);
}

function passoMagia(m) {
  const f = m.dono, o = rivalDe(f);
  m.t++;
  if (m.atraso && m.t <= m.atraso) { if (m.t === m.atraso) { toca(m.som || (m.painel === undefined ? 'raio' : 'queda'), f); luta.treme = m.som === 'estouro' ? 11 : 5; if (m.painel === undefined && m.som !== 'planta') luta.clarao = 3; } return; }
  const devagar = m.arrasta && m.espera > 0 ? .35 : 1;
  m.x += m.vx * devagar; m.y += m.vy;
  if (m.alvoY) m.y += (m.alvoY - m.y) * .12;
  if (m.persegue) m.x += limita(o.x - m.x, -m.persegue, m.persegue);
  if (m.segue) { m.x = f.x + m.lado * 12; m.y = f.y + 32; if (f.st !== 'super') m.fim = true; }                    // a magia é o próprio corpo de quem atacou
  if (m.anel) { m.x = f.x; m.w = 22 + 112 * Math.min(1, m.t / 38); if (f.st === 'apanha' || f.st === 'caido') m.fim = true; }
  if (m.espera > 0) m.espera--;
  if (m.puxa && vulneravel(o, true) && Math.abs(o.x - m.x) < 170 && o.y <= 0) o.x += limita(m.x - o.x, -1, 1) * (o.st === 'defende' || o.tras ? .9 : 1.7);
  if (!m.espera && m.golpes > 0 && !(m.vale && m.t > m.atraso + m.vale) && vulneravel(o, m.super) && bate(caixaMagia(m), corpo(o))) {
    m.golpes--; m.espera = m.cada || 0;
    const g = m.golpes === 0 && m.ultimo ? { ...m.g, derruba: m.ultimo, dano: m.g.dano * 1.35, forca: 3 } : m.g;
    const lado = m.puxa || m.nuvem ? f.lado : m.anel ? (o.x >= f.x ? 1 : -1) : m.lado;
    acerta(f, o, g, lado, m.nuvem || m.puxa || m.raio || m.coluna || m.anel || m.largo ? o.x : m.x, m.raio || m.coluna ? 40 : limita(m.y, 24, 60));
    if (m.laca && o.st !== 'defende' && o.vida > 0) { f.st = 'laçando'; f.t = 0; o.st = 'preso'; o.t = 0; m.fim = true; }
    if (m.golpes === 0 && !m.dura) m.fim = true;
  }
  if (m.cai && m.y < 6) { m.fim = true; efeito('respingo', m.x, 4, { cor: f.F.cor }); toca('pinga', f); }
  const vai = !m.super && f.F.magia.alcance; if (vai && Math.abs(m.x - f.x) > vai) { m.fim = true; toca('boing', f); }                        // o elástico chega ao limite e volta
  if (m.dura && m.t > m.dura || Math.abs(m.x - luta.cam) > L / 2 + 60) m.fim = true;
}

// ---------------------------------------------------------------- um quadro da luta (60 por segundo)
// entradas = [botões do 1, botões do 2]. Devolve 'acabou' quando a luta inteira termina
function passoLuta(entradas) {
  const J = luta, [p1, p2] = J.p;
  J.q++; J.tf++;
  if (J.msg) J.msg.t++;
  J.avisos = J.avisos.filter(a => ++a.t < 70);
  if (J.treme > 0) J.treme--; if (J.clarao > 0) J.clarao--;

  if (J.fase === 'final') return passoFinal();
  entrada(p1, entradas[0]); entrada(p2, entradas[1]);
  if (J.gelo > 0) { J.gelo--; J.tf--; return; }                             // tela congelada enquanto o super aparece
  if (J.pausa > 0) { J.pausa--; J.tf--; return; }                           // "hitstop": congela no impacto
  if (J.fase === 'fim' && J.nocaute && J.tf < 60 && J.q % 3) { J.tf -= .5; return; }   // câmera lenta no nocaute
  const nada = {}, vale = J.fase === 'luta' || J.fase === 'finaliza' || J.fase === 'treino';
  atualiza(p1, p2, vale ? entradas[0] : nada); atualiza(p2, p1, vale ? entradas[1] : nada);
  colisoes(); if (J.times) passoEquipe();
  for (const f of J.p) {
    if (f.rastro > f.vida && f.st !== 'apanha' && f.st !== 'preso') f.rastro = Math.max(f.vida, f.rastro - 9);
    if (f.rastro < f.vida) f.rastro = f.vida;
    if (f.mostra) f.mostra--;
  }
  const alvo = limita((J.p[0].x + J.p[1].x) / 2, L / 2, FASE - L / 2); J.cam += (alvo - J.cam) * .15;
  return FASES[J.fase]?.();
}

const FASES = {
  intro() {
    if (luta.tf === 1 && luta.times) { const trio = luta.equipes[0].length > 2; diz(trio ? 'DUELO DE TRIOS' : 'DUELO DE DUPLAS', 'round'); toca('round', luta.p[0], trio ? 'trios' : 'duplas'); }
    else if (luta.tf === 1) { const ult = luta.vencer > 1 && luta.placar[0] === luta.vencer - 1 && luta.placar[1] === luta.vencer - 1; diz(ult ? 'ROUND FINAL' : 'ROUND ' + luta.round, 'round'); toca('round', luta.p[0], ult ? 'final' : luta.round); }
    if (luta.tf === 74) { diz('LUTEM!', 'lutem'); toca('lutem'); }
    if (luta.tf > 98) { luta.fase = 'luta'; luta.tf = 0; }
  },
  treino() {},
  luta() {
    const [p1, p2] = luta.p, J = luta;
    if (J.msg?.tipo === 'lutem' && J.msg.t > 40) J.msg = null;
    if (J.tempoMax && J.tf % 60 === 0) { J.tempo--; if (J.tempo <= 10 && J.tempo > 0) toca('relogio'); }
    if (J.times && lutaEquipe()) return;
    const nocaute = p1.vida <= 0 || p2.vida <= 0;
    if (!nocaute && !(J.tempoMax && J.tempo <= 0)) return;
    J.nocaute = nocaute; J.tf = 0; J.magias = J.magias.filter(m => !m.super);
    const venceu = f => f.vida >= rivalDe(f).vida;
    J.p.forEach((f, k) => { if (venceu(f)) J.placar[k]++; f.vitorias = J.placar[k]; J.barras[k] = f.barra; });
    const w = p1.vida > p2.vida ? p1 : p2, o = rivalDe(w);
    J.ganhador = p1.vida === p2.vida ? null : w;
    if (J.placar[0] >= J.vencer && J.placar[1] >= J.vencer) { J.placar = J.placar.map(v => v - 1); J.p.forEach((f, k) => f.vitorias = J.placar[k]); }   // empate no fim: mais um round
    if (nocaute && w.vida > 0 && J.finalizar && J.placar[w.k] >= J.vencer) {
      J.fase = 'finaliza'; diz('FINALIZE!', 'finaliza'); J.magias = []; o.st = 'tonto'; o.t = 0; o.y = o.vy = 0; w.pedido = null; if (w.y <= 0) { w.st = 'parado'; w.t = 0; } toca('finaliza');
    } else { J.fase = 'fim'; diz(nocaute ? 'NOCAUTE!' : 'FIM DO TEMPO', 'ko'); toca(nocaute ? 'nocaute' : 'gongo'); J.clarao = nocaute ? 6 : 0; }
  },
  finaliza() {
    const w = luta.ganhador, o = rivalDe(w), J = luta;
    if (w.st === 'golpe' && w.golpe === 'magia' && w.y <= 0 || w.st === 'super') {
      if (J.times) limpaCampo();
      w.lado = o.x >= w.x ? 1 : -1; J.fase = 'final'; J.tf = 0; J.magias = []; J.gelo = 0;
      J.final = { w, o, t: 0, id: w.F.id }; diz(FINAIS[w.F.id].nome, 'final'); toca('finalizacao', w);
    }
    else if (J.tf > 300) { muda(o, 'caido'); o.stun = 0; J.fase = 'fim'; J.nocaute = false; J.tf = 0; diz('NOCAUTE!', 'ko'); toca('nocaute'); }
  },
  fim() {
    const J = luta, w = J.ganhador;
    if (J.tf >= 84 && !J.disse) {
      J.disse = true; const perfeito = w && (J.times ? J.times[w.k].lut : [w]).every(f => f.vida === VIDA);
      if (perfeito) J.estat[w.k].perfeitos++;
      diz(!w ? 'EMPATE' : perfeito ? 'PERFEITO!' : J.times ? 'VITÓRIA!' : w.F.nome + ' VENCE', 'vence'); if (w) toca('vence', w); if (w && J.times) comemoraJunto(w);
    }
    if (J.disse && w && (livre(w) || w.st === 'vence')) { w.lado = rivalDe(w).x >= w.x ? 1 : -1; muda(w, 'vence'); }
    if (J.tf < 190) return;
    J.disse = false;
    if (J.placar.some(v => v >= J.vencer)) { J.fase = 'acabou'; return 'acabou'; }
    J.round++; comecaRound();
  },
  acabou: () => 'acabou',
};
function passoFinal() {
  const J = luta, fin = J.final, F = FINAIS[fin.id];
  fin.t++;
  if (fin.o.rastro > 0) fin.o.rastro = Math.max(0, fin.o.rastro - 14);
  if (F.bate.includes(fin.t)) { J.treme = 12; J.clarao = 2; toca('forte', fin.w); toca('estouro', fin.w); efeito('golpe', fin.o.x, 40, { forca: 3, cor: fin.w.F.cor, lado: 1 }); }
  F.som?.(fin.t, fin.w);
  if (fin.t > 196) { J.fase = 'fim'; J.nocaute = false; J.tf = 83; muda(fin.w, 'parado'); }
}
