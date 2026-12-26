// =====================================================================
//  EQUIPES: luta em dupla ou trio. O time divide uma barra de super só,
//  chama parceiro para ajudar, troca de lutador e ataca junto.
//  regra 'troca': entra e sai quando quiser (estilo versus)
//  regra 'fila':  o próximo só entra quando o anterior cai (estilo clássico)
// =====================================================================
const NIVEIS_BARRA = 3;                                  // a barra do time guarda até três supers
const CURA = .45;                                        // parte do dano que volta descansando no banco
const ESPERA_AJUDA = 330, ESPERA_TROCA = 150;            // quadros até poder chamar ou trocar de novo

// Turmas e amizades de verdade. Se todo mundo do time for da mesma turma, o time ganha o nome e o golpe dela
// e a ajuda volta mais rápido. Quem ainda não está no jogo passa a valer sozinho quando for criado.
// com = a pessoa que liga os outros: sem ela, não é time.  jeito do golpe: 'fusao' (tiros e uma magia gigante), 'chuva' (cai do céu), 'cerco' (um de cada lado)
const TURMAS = [
  { nome: 'CORPO DOCENTE',       golpe: 'PROVA SURPRESA',      jeito: 'chuva', ids: ['victor', 'flavin', 'crimson', 'fernando', 'rainer'] },
  { nome: 'TURMA DO FUNDÃO',     golpe: 'TRABALHO EM GRUPO',   jeito: 'fusao', ids: ['kaioba', 'gusta', 'marcelo', 'rangel', 'barauna', 'ricky', 'nadia', 'marcos'] },
  { nome: 'SEGUNDA CHAMADA',     golpe: 'ENTREGA ÀS 23:59',    jeito: 'cerco', ids: ['brayar', 'gregolino', 'leaninho'] },
  { nome: 'BONDE DO BRAYAR',     golpe: 'ESTOURO DA BOIADA',   jeito: 'fusao', ids: ['brayar', 'gregolino', 'leaninho', 'gusta'], com: 'brayar' },
  { nome: 'TURMA DA CANTINA',    golpe: 'HORA DO INTERVALO',   jeito: 'chuva', ids: ['bumbum', 'olvie', 'tundis', 'vitinho'] },
  { nome: 'OS AGREGADOS',        golpe: 'PULANDO O MURO',      jeito: 'cerco', ids: ['abneias', 'bandoleiro'] },
  { nome: 'FARMÁCIA DE PLANTÃO', golpe: 'RECEITA EM DOBRO',    jeito: 'chuva', ids: ['gui', 'flavin', 'victor'], com: 'gui' },
  { nome: 'GRUPO DE ESTUDO',     golpe: 'VÉSPERA DE PROVA',    jeito: 'cerco', ids: ['fernando', 'lucas', 'pedro'] },
  { nome: 'HORA DO CAFÉ',        golpe: 'REUNIÃO SEM PAUTA',   jeito: 'fusao', ids: ['viturino', 'victor', 'flavin', 'crimson'], com: 'viturino' },
  { nome: 'CLUBE DA MEIA-NOITE', golpe: 'RITUAL DE FARMÁCIA',  jeito: 'cerco', ids: ['tyler', 'isa', 'elenita'] },
  { nome: 'SESSÃO DE ANIME',     golpe: 'EPISÓDIO FINAL',      jeito: 'fusao', ids: ['karen', 'leaninho', 'rangel'], com: 'karen' },
];
// golpe combinado com nome próprio. Quem não está aqui usa o golpe da turma ou junta o nome das magias
const COMBINADOS = {
  // turma do fundão
  'gusta+kaioba': ['ENTERRADA TÓXICA', 'fusao'],      'gusta+rangel': ['VAZAMENTO DE GÁS', 'fusao'],      'kaioba+rangel': ['QUADRA EM CHAMAS', 'fusao'],
  'kaioba+marcelo': ['APOSTA CERTA', 'chuva'],        'gusta+marcelo': ['FILA DA LOTÉRICA', 'cerco'],     'marcelo+rangel': ['LUCRO QUEIMADO', 'chuva'],
  'barauna+gusta': ['PIPOCA VENCIDA', 'cerco'],       'barauna+kaioba': ['CESTA DE MILHO', 'chuva'],      'barauna+marcelo': ['COLHEITA PREMIADA', 'chuva'],
  'barauna+rangel': ['PIPOCA NA BRASA', 'fusao'],
  'marcos+nadia': ['JOGO DE DIVAS', 'fusao'],         'barauna+ricky': ['SESSÃO DUPLA', 'chuva'],         'kaioba+nadia': ['QUADRA DIVIDIDA', 'fusao'],
  'gusta+nadia': ['SAQUE TÓXICO', 'fusao'],           'marcelo+nadia': ['SAQUE PREMIADO', 'chuva'],       'nadia+rangel': ['LEÃO EM CHAMAS', 'fusao'],
  'barauna+nadia': ['SAQUE PIPOCA', 'cerco'],         'nadia+ricky': ['MANGÁ DE ESPORTE', 'cerco'],       'gusta+marcos': ['VENTO CONTRA', 'cerco'],
  'marcelo+marcos': ['CHUVA DE CACHÊ', 'chuva'],      'marcos+rangel': ['INCÊNDIO NA PISTA', 'fusao'],    'barauna+marcos': ['FURACÃO DE PIPOCA', 'chuva'],
  'kaioba+marcos': ['SHOW DO INTERVALO', 'cerco'],    'marcos+ricky': ['TEMA DE ABERTURA', 'fusao'],      'gusta+ricky': ['SEGUNDA TEMPORADA', 'cerco'],
  'kaioba+ricky': ['ARCO DA FINAL', 'fusao'],         'marcelo+ricky': ['EDIÇÃO DE LUXO', 'chuva'],       'rangel+ricky': ['VILÃO DA TEMPORADA', 'fusao'],
  // professores
  'flavin+victor': ['EFEITO COLATERAL', 'chuva'],     'crimson+victor': ['TESE DE DOUTORADO', 'fusao'],   'crimson+flavin': ['EXPERIÊNCIA 404', 'fusao'],
  // turma do Brayar
  'brayar+gregolino': ['RODEIO JURÁSSICO', 'cerco'],  'brayar+leaninho': ['BOI NO PIX', 'cerco'],         'gregolino+leaninho': ['DINO DIGITAL', 'fusao'],
  'brayar+gusta': ['FUMAÇA NO PASTO', 'fusao'],
  // cantina e agregados
  'bumbum+olvie': ['ESPETO NA TACADA', 'fusao'],      'abneias+bandoleiro': ['DINDIN VIRAL', 'cerco'],
  'tundis+vitinho': ['ESTICA E PINTA', 'fusao'],      'bumbum+tundis': ['PAÇOCA NA BRASA', 'chuva'],      'bumbum+vitinho': ['ESPETO ELÁSTICO', 'cerco'],
  'olvie+tundis': ['TACADA DE MESTRE', 'cerco'],      'olvie+vitinho': ['TUNG BOING', 'fusao'],
  // farmácia: alunos e professores
  'isa+tyler': ['BAILE DOS FAUNOS', 'cerco'],         'elenita+tyler': ['MAPA DE NANQUIM', 'fusao'],      'elenita+isa': ['LÂMINA ENCANTADA', 'fusao'],
  'flavin+gui': ['FARMÁCIA EM CASA', 'chuva'],        'gui+victor': ['RECEITA EXPRESSA', 'chuva'],        'gui+isa': ['POÇÃO A DOMICÍLIO', 'chuva'],
  'gui+tyler': ['ENTREGA À MEIA-NOITE', 'cerco'],     'elenita+gui': ['MISSÃO SECUNDÁRIA', 'cerco'],      'isa+victor': ['POÇÃO COM RECEITA', 'chuva'],
  'flavin+isa': ['CALDEIRÃO DO MESTRE', 'cerco'],     'tyler+victor': ['TARJA PRETA', 'chuva'],           'flavin+tyler': ['PROVA ILUSTRADA', 'cerco'],
  'elenita+victor': ['POÇÃO DE VIDA', 'chuva'],       'elenita+flavin': ['ITEM LENDÁRIO', 'fusao'],
  // Karen e a turma do anime
  'karen+leaninho': ['MARATONA DE ANIME', 'cerco'],   'karen+rangel': ['CIRCO DE FOGO', 'fusao'],         'karen+ricky': ['EPISÓDIO CRUZADO', 'fusao'],
  'karen+marcos': ['GRANDE ESPETÁCULO', 'cerco'],     'bumbum+karen': ['PÃO E CIRCO', 'chuva'],
  // Professor Rainer
  'rainer+victor': ['CAFEÍNA PURA', 'chuva'],         'flavin+rainer': ['CHÁ OU CAFÉ?', 'cerco'],         'crimson+rainer': ['HORTA ESPACIAL', 'cerco'],
  'leaninho+rainer': ['CÓDIGO-FONTE', 'fusao'],       'isa+rainer': ['CHÁ DE CAFÉ', 'cerco'],             'gui+rainer': ['CAFÉ PRA VIAGEM', 'cerco'],
  'gregolino+rainer': ['PARQUE BOTÂNICO', 'fusao'],   'rainer+rangel': ['CAFÉ NO FOGO', 'fusao'],
  // Fernando, Lucas, Pedro e Viturino
  'fernando+lucas': ['PONTO EXTRA', 'chuva'],         'fernando+pedro': ['CONTA CONJUNTA', 'cerco'],      'lucas+pedro': ['TRÉGUA COM O GOBLIN', 'fusao'],
  'victor+viturino': ['ESTÁTUA DO GALÃ', 'fusao'],    'flavin+viturino': ['TAMPA E GARRAFA', 'chuva'],    'crimson+viturino': ['BURACO IMPRESSO', 'fusao'],
  'lucas+viturino': ['MINIATURA ÉPICA', 'fusao'],     'crimson+fernando': ['FÍSICA TEÓRICA', 'fusao'],    'fernando+victor': ['DOSE EXATA', 'chuva'],
  'fernando+flavin': ['REGRA DE TRÊS', 'cerco'],      'fernando+rainer': ['CÁLCULO COM CAFÉ', 'cerco'],   'fernando+marcos': ['DESFILE DE MODA', 'cerco'],
  'abneias+pedro': ['COOPERATIVA DOCE', 'chuva'],     'bumbum+pedro': ['DOCE E SALGADO', 'chuva'],        'barauna+pedro': ['RODA DE DESABAFO', 'cerco'],
  'elenita+lucas': ['MASMORRA SECRETA', 'fusao'],     'lucas+ricky': ['SAGA COMPLETA', 'cerco'],          'karen+viturino': ['CARNAVAL FORA DE HORA', 'cerco'],
  'gui+viturino': ['FRETE GRÁTIS', 'cerco'],          'tundis+viturino': ['DESENHO EM 3D', 'fusao'],
  // de turmas diferentes, mas que combinam
  'tundis+tyler': ['DUELO DE TRAÇOS', 'fusao'],       'barauna+tyler': ['FOSSA GÓTICA', 'cerco'],         'elenita+leaninho': ['FASE BÔNUS', 'fusao'],
  'abneias+gui': ['ENTREGA GELADA', 'chuva'],         'bumbum+gui': ['ESPETINHO EM CASA', 'chuva'],
  'ricky+tundis': ['CAPÍTULO ESPECIAL', 'fusao'],     'leaninho+ricky': ['DOWNLOAD COMPLETO', 'cerco'],   'bandoleiro+ricky': ['ADAPTAÇÃO EM VÍDEO', 'cerco'],
  'crimson+marcos': ['FURACÃO ESPACIAL', 'fusao'],    'gregolino+nadia': ['REINO ANIMAL', 'fusao'],       'nadia+vitinho': ['MANCHETE ELÁSTICA', 'cerco'],
  'marcos+victor': ['SHOW DE SEXTA', 'chuva'],        'bandoleiro+marcos': ['CLIPE OFICIAL', 'cerco'],
  'abneias+tundis': ['PAÇOCA GELADA', 'chuva'],       'kaioba+vitinho': ['PONTE AÉREA', 'fusao'],         'leaninho+vitinho': ['BANDA LARGA', 'cerco'],
  'barauna+tundis': ['FESTA JUNINA', 'chuva'],        'bandoleiro+tundis': ['CAPA DE VÍDEO', 'fusao'],
  'abneias+bumbum': ['COMBO DA RUA', 'cerco'],        'barauna+bumbum': ['MILHO NA BRASA', 'fusao'],      'abneias+barauna': ['CURAU GELADO', 'chuva'],
  'abneias+rangel': ['CHOQUE TÉRMICO', 'cerco'],      'bumbum+rangel': ['BRASA SUPREMA', 'fusao'],        'abneias+barauna+bumbum': ['FEIRA LIVRE', 'chuva'],
  'crimson+gregolino': ['EXTINÇÃO EM MASSA', 'fusao'], 'crimson+leaninho': ['TEMPESTADE CÓSMICA', 'chuva'], 'bandoleiro+leaninho': ['LIVE SEM INTERNET', 'cerco'],
  'leaninho+marcelo': ['PIX PREMIADO', 'chuva'],      'marcelo+victor': ['PLANO DE SAÚDE', 'chuva'],      'brayar+marcelo': ['LAÇO DA FORTUNA', 'cerco'],
  'kaioba+olvie': ['TACADA DE TRÊS', 'fusao'],        'bandoleiro+olvie': ['VÍDEO VIRAL', 'cerco'],       'bandoleiro+rangel': ['CENA QUENTE', 'fusao'],
  'flavin+gusta': ['BANHEIRO INTERDITADO', 'cerco'],  'barauna+gregolino': ['RAÇÃO DE DINO', 'chuva'],    'abneias+flavin': ['DINDIN RADIOATIVO', 'fusao'],
  'barauna+olvie': ['PIPOCA NO TACO', 'cerco'],       'bumbum+gusta': ['CHURRASCO COM FUMAÇA', 'fusao'],
};
const chave = ids => [...ids].sort().join('+');
const embaralha = lista => [...lista].sort(() => Math.random() - .5);
const turmaDe = ids => TURMAS.filter(T => ids.every(id => T.ids.includes(id)) && (!T.com || ids.includes(T.com))).sort((a, b) => a.ids.length - b.ids.length)[0];          // a menor turma em que todos estão
const idsDoTime = lista => lista.map(s => ELENCO[s.n].id);
const nomeDoTime = lista => turmaDe(idsDoTime(lista))?.nome || 'TIME ' + (ELENCO[lista[0].n].ela ? 'DA ' : 'DO ') + ELENCO[lista[0].n].nome;
// sorteia gente da mesma turma, sem usar ninguém de "fora"
function timeDeTurma(tam, fora = []) {
  for (const T of embaralha(TURMAS)) {
    const l = embaralha(T.ids.filter(id => id in QUEM && !fora.includes(id))); if (T.com) l.sort((a, b) => (b === T.com) - (a === T.com));                // quem liga a turma vai na frente
    if (l.length >= tam && (!T.com || l[0] === T.com)) return l.slice(0, tam);
  }
}
function golpeDoTime(gente) {
  const ids = gente.map(f => f.F.id), C = COMBINADOS[chave(ids)], T = turmaDe(ids);
  if (C) return { linhas: [C[0]], jeito: C[1] };
  if (T) return { linhas: [T.golpe], jeito: T.jeito };
  const soma = chave(ids).split('').reduce((a, l) => a + l.charCodeAt(0), 0);          // sempre o mesmo jeito para o mesmo time
  const m = gente.map(f => f.F.magia.nome.toUpperCase());                               // sem nome próprio: soma as magias
  return { linhas: m.length > 2 ? [m[0] + ' + ' + m[1], '+ ' + m[2]] : [m[0], '+ ' + m[1]], jeito: ['fusao', 'chuva', 'cerco'][soma % 3] };
}

// ---------------------------------------------------------------- montagem
function montaTimes() {
  luta.ajudas = [];                                       // quem está em campo além dos dois que lutam
  luta.times = luta.equipes.map((lista, k) => {
    const T = { k, barra: 0, troca: 0, nome: nomeDoTime(lista), unido: !!turmaDe(idsDoTime(lista)) };
    T.lut = lista.map((s, ordem) => {
      const f = Object.assign(novoLutador(s.n, s.skin, FASE / 2 + (k ? 62 : -62), k ? -1 : 1), { k, ordem, cura: 0, recarga: 0, fora: false });
      Object.defineProperty(f, 'barra', { get: () => T.barra, set: v => T.barra = v });              // a barra é do time: quem mexe na de um mexe na de todos
      return f;
    });
    // na apresentação o time inteiro aparece atrás do primeiro
    T.lut.slice(1).forEach((f, i) => { f.x += (k ? 1 : -1) * (40 + i * 38); poeEmCampo(f, 'espera'); });
    return T;
  });
  return luta.times.map(T => T.lut[0]);
}
function poeEmCampo(p, st) { p.fora = true; p.st = st; p.t = 0; if (!luta.ajudas.includes(p)) luta.ajudas.push(p); }
// parceiros vivos, começando pelo próximo da ordem
function parceiros(f) { const { lut } = luta.times[f.k], eu = luta.p[f.k], i = lut.indexOf(eu); return lut.map((_, q) => lut[(i + q) % lut.length]).filter(p => p !== eu && p.vida > 0); }
const noBanco = f => parceiros(f).filter(p => !p.fora);

// ---------------------------------------------------------------- o que o jogador pediu
function pedidosDeEquipe(f, i) {
  const quer = f.pedido?.tipo, solto = f.y <= 0 && (livre(f) || f.st === 'corre' || f.st === 'golpe' && f.acertou), comTroca = luta.regra !== 'fila';
  if (quer === 'ajuda') { if (!comTroca || !['apanha', 'caido', 'defende', 'agarrado', 'preso', 'agarrando', 'laçando', 'super'].includes(f.st) && chamaAjuda(f, i.baixo)) f.pedido = null; }
  else if (quer === 'troca') { if (!comTroca) f.pedido = null; else if (solto && trocaLutador(f, i.baixo)) return true; }
  else if (quer === 'junto') { if (!podeJunto(f)) f.pedido.tipo = 'super'; else if (solto) { comecaJunto(f); return true; } }       // sem barra para dois, sai o super normal
}

// ---------------------------------------------------------------- ajuda: o parceiro entra, bate e vai embora
function chamaAjuda(f, baixo) {
  const p = noBanco(f).find(q => !q.recarga); if (!p) return false;
  Object.assign(p, { x: limita(f.x - f.lado * 70, PAREDE, FASE - PAREDE), y: 40, vy: -2, vx: f.lado * (baixo ? 9 : 5), lado: f.lado, plano: baixo ? 'gancho' : 'magia', acertou: false, invul: 0, brilho: 0, gelado: 0 });
  poeEmCampo(p, 'chega'); toca('corre', p); return true;
}
function vaiEmbora(p) { poeEmCampo(p, 'vai'); p.vx = -p.lado * 5.2; p.vy = 5.2; p.y = Math.max(p.y, .1); p.invul = p.gelado = p.brilho = 0; p.pedido = null; toca('pulo', p); }
function passoAjuda(p) {
  const o = rivalDe(p); p.t++;
  if (p.st === 'chega') {
    p.x += p.vx; p.y += p.vy; p.vy -= GRAV;
    if (p.y <= 0) { p.y = p.vy = p.vx = 0; p.lado = o.x >= p.x ? 1 : -1; efeito('poeira', p.x, 1, { lado: 0 }); ataca(p, p.plano); }
  }
  else if (p.st === 'golpe') { passoGolpe(p, o, {}, null); p.x += p.vx; if (p.st !== 'golpe') { p.recarga = ESPERA_AJUDA; vaiEmbora(p); } }
  else if (p.st === 'vai') { p.x += p.vx; p.y += p.vy; p.vy -= GRAV * .6; if (p.t > 40 || Math.abs(p.x - luta.cam) > L / 2 + 40) p.fora = false; }
  else if (p.st === 'comemora' && p.y > 0) { p.y += p.vy; p.vy -= GRAV; if (p.y <= 0) { p.y = p.vy = 0; efeito('poeira', p.x, 1, { lado: 0 }); toca('forte', p); } }
  else if (p.st === 'morto' && p.t > 80) p.fora = false;
}
const saiDeCampo = () => luta.ajudas.forEach(p => { if (p.st !== 'vai' && p.st !== 'morto') vaiEmbora(p); });
function limpaCampo() { luta.ajudas.forEach(p => p.fora = false); luta.ajudas = []; }
// o time inteiro desce para comemorar com quem venceu
function comemoraJunto(w) {
  limpaCampo(); const vagas = [-48, 48, -96, 96].filter(d => w.x + d > PAREDE && w.x + d < FASE - PAREDE);
  parceiros(w).forEach((p, k) => { Object.assign(p, { x: w.x + vagas[k], y: 150 + k * 50, vx: 0, vy: -1, lado: w.lado, invul: 0, brilho: 0, gelado: 0 }); poeEmCampo(p, 'comemora'); });
}
function passoEquipe() {
  const J = luta;
  for (const T of J.times) {
    if (T.troca) T.troca--;
    for (const f of T.lut) {
      if (f.recarga && !f.fora) f.recarga = Math.max(0, f.recarga - (T.unido ? 1.35 : 1));                        // da mesma turma: volta antes
      if (f !== J.p[T.k] && !f.fora && f.vida > 0 && f.cura > 0) { const v = Math.min(f.cura, .35); f.vida += v; f.cura -= v; }      // descansa no banco
    }
  }
  if (J.fase === 'intro' && J.tf === 20) J.times.forEach(T => T.unido && avisa(J.p[T.k], 'TIME UNIDO!'));
  if (J.fase === 'intro' && J.tf === 62) J.ajudas.forEach(vaiEmbora);
  J.ajudas.forEach(p => { if (p.st === 'junto' && J.p[p.k].st !== 'super') { p.recarga = ESPERA_AJUDA / 2; vaiEmbora(p); } passoAjuda(p); });       // o golpe acabou ou foi cortado: o parceiro sai
  J.ajudas = J.ajudas.filter(p => p.fora);
}

// ---------------------------------------------------------------- troca: o parceiro entra dando voadora
const herda = (p, f) => Object.assign(p, { combo: f.combo, danoCombo: f.danoCombo, mostra: f.mostra, verCombo: f.verCombo, verDano: f.verDano, antes: f.antes, antesF: f.antesF, antesT: f.antesT, cpu: f.cpu });
function trocaLutador(f, segundo) {
  const T = luta.times[f.k], fila = noBanco(f), p = fila[segundo ? 1 : 0] || fila[0]; if (!p || T.troca) return false;
  const o = rivalDe(f); herda(p, f);
  Object.assign(p, { x: limita(limita(f.x - f.lado * 60, o.x - LONGE, o.x + LONGE), PAREDE, FASE - PAREDE), y: 70, vx: f.lado * 5.6, vy: -.6, lado: f.lado, st: 'golpe', golpe: 'voadora', t: 2, acertou: false, invul: 10, stun: 0, malabar: 0, gelado: 0, brilho: 0, pedido: null, hist: [], tras: false, baixo: false, rastro: p.vida });
  luta.p[f.k] = p; T.troca = ESPERA_TROCA; vaiEmbora(f); toca('ventoForte', p); toca('grito', p); avisa(p, p.F.nome + ' ENTROU!'); return true;
}
// alguém caiu e ainda tem parceiro: o próximo desce de cima
function entraProximo(f) {
  const p = noBanco(f)[0] || parceiros(f)[0], o = rivalDe(f), s = f.x >= o.x ? 1 : -1, x = o.x + s * 120, cabe = x > PAREDE && x < FASE - PAREDE;
  luta.ajudas = luta.ajudas.filter(q => q !== p); Object.assign(p, { fora: false, x: cabe ? x : o.x - s * 120, y: 130, vx: 0, vy: 0, st: 'pula', t: 0, lado: (cabe ? s : -s) > 0 ? -1 : 1, invul: 0, stun: 0, malabar: 0, gelado: 0, brilho: 0, combo: 0, mostra: 0, pedido: null, hist: [], rastro: p.vida, cpu: f.cpu });
  luta.p[f.k] = p; poeEmCampo(f, 'morto'); toca('grito', p); avisa(p, p.F.nome + ' ENTROU!');
  if (luta.regra === 'fila' && o.vida > 0) { o.vida = Math.min(VIDA, o.vida + 120); avisa(o, 'FÔLEGO!'); }            // quem ficou descansa um pouco
}

// ---------------------------------------------------------------- golpe combinado: dois ou três atacam juntos
const podeJunto = f => f.barra >= BARRA * 2 && noBanco(f).length > 0;
function comecaJunto(f) {
  const o = rivalDe(f), livres = noBanco(f), tres = f.barra >= BARRA * 3 && livres.length > 1, usa = livres.slice(0, tres ? 2 : 1), gente = [f, ...usa], G = golpeDoTime(gente);
  f.lado = o.x >= f.x ? 1 : -1; const atras = o.x + f.lado * 84, cabe = atras > PAREDE && atras < FASE - PAREDE, jeito = G.jeito === 'cerco' && !cabe ? 'fusao' : G.jeito;
  f.barra -= BARRA * gente.length; f.sup = { tipo: 'junto', nome: G.linhas.join(' '), linhas: G.linhas, jeito, gente, sprite: f.corpo };
  f.st = 'super'; f.t = 0; f.pedido = null; f.vx = 0; f.invul = 24;
  usa.forEach((p, k) => { const c = jeito === 'cerco' && k === 0; Object.assign(p, { x: c ? atras : limita(f.x - f.lado * (36 + k * 34), 12, FASE - 12), y: 0, vx: 0, vy: 0, lado: c ? -f.lado : f.lado, invul: 0, gelado: 0, brilho: 0 }); poeEmCampo(p, 'junto'); });
  if (o.st === 'apanha') o.stun = o.t + 30;
  luta.gelo = 78; luta.dono = f; luta.estat[f.k].supers++; luta.estat[f.k].juntos = (luta.estat[f.k].juntos || 0) + 1; toca('super', f); usa.forEach(p => toca('grito', p));
}
// cada um atira a própria magia. "q" é quem atira
function tiro(f, q, m) { criaSuper(f, { id: q.corpo, lado: q.lado, x: q.x + q.lado * 30, y: 44, vx: q.lado * 6.6, w: 14, h: 14, esc: 1.25, ...m, g: { dano: 50, stun: 28, empurra: .4, congela: q.F.magia.congela, ...m.g } }); toca('magia', q); }
const JEITOS = {
  // tiros alternados e, no fim, as magias viram uma só, gigante
  fusao(f, o, t, G) {
    const n = G.length * 3, fim = 6 + n * 6 + 8;
    if (t >= 6 && t < 6 + n * 6 && (t - 6) % 6 === 0) { const k = (t - 6) / 6; tiro(f, G[k % G.length], { y: 38 + k % 3 * 7 }); }
    if (t === fim) { criaSuper(f, { id: f.corpo, x: f.x + f.lado * 30, y: 48, vx: f.lado * 3, w: 34, h: 46, esc: 2.3, golpes: 5 + G.length, cada: 7, arrasta: true, ultimo: 5.4, orbita: G.slice(1).map(q => q.corpo), g: { dano: 66, empurra: 2.4 } }); toca('estouro', f); luta.treme = 8; }
    return t > fim + 50;
  },
  // cai de tudo do céu e termina com uma peça enorme
  chuva(f, o, t, G) {
    const n = G.length * 5, fim = 4 + n * 5 + 6;
    if (t >= 4 && t < 4 + n * 5 && (t - 4) % 5 === 0) { const k = (t - 4) / 5, q = G[k % G.length]; tiro(f, q, { x: limita(o.x + [0, 18, -16, 8, -10, 20, -20, 12, -6][k % 9], 10, FASE - 10), y: 210, vx: f.lado * .4, vy: -8.8, w: 12, h: 12, cai: true, gira: true, g: { dano: 48 } }); }
    if (t === fim) { criaSuper(f, { id: G.at(-1).corpo, x: o.x, y: 250, vy: -9.5, w: 40, h: 40, esc: 2.6, cai: true, gira: true, orbita: G.slice(0, -1).map(q => q.corpo), g: { dano: 250, stun: 30, empurra: 1, forca: 3, derruba: 5.4 } }); toca('magia', f); }
    return t > fim + 44;
  },
  // um de cada lado: o rival fica no meio do fogo cruzado
  cerco(f, o, t, G) {
    const n = 5, fim = 6 + n * 9 + 6;
    if (t >= 6 && t < 6 + n * 9 && (t - 6) % 9 === 0) G.slice(0, 2).forEach((q, k) => tiro(f, q, { y: 40 + k * 8, vx: q.lado * 5.6, g: { dano: 48, empurra: 0 } }));
    if (G[2] && t >= 10 && t < 6 + n * 9 && (t - 10) % 9 === 0) tiro(f, G[2], { x: o.x, y: 200, vx: 0, vy: -9, cai: true, gira: true, g: { dano: 42, empurra: 0 } });
    if (t === fim) G.slice(0, 2).forEach((q, k) => tiro(f, q, { vx: q.lado * 5, w: 26, h: 34, esc: 2, y: 46, g: { dano: 125, stun: 30, empurra: 0, forca: 3, derruba: k ? 5.4 : 0 } }));
    return t > fim + 40;
  },
};
SUPER.junto = (f, o, t) => JEITOS[f.sup.jeito](f, o, t, f.sup.gente);

// ---------------------------------------------------------------- fases da luta em equipe
// devolve true enquanto a luta segue. Quando um time fica sem ninguém, o motor termina do jeito normal
function lutaEquipe() {
  const J = luta;
  if (J.tempoMax && J.tempo <= 0) { const [a, b] = J.p, q = a.vida <= b.vida ? a : b; q.vida = 0; muda(q, 'caido'); q.stun = 0; J.porTempo = true; }     // acabou o tempo: cai quem tem menos vida
  const caidos = J.p.filter(f => f.vida <= 0); if (!caidos.length) return true;
  if (!caidos.some(f => parceiros(f).length)) { saiDeCampo(); return false; }
  J.fase = 'proximo'; J.tf = 0; J.magias = []; J.clarao = 5; diz(J.porTempo ? 'TEMPO!' : 'NOCAUTE!', 'ko'); toca(J.porTempo ? 'gongo' : 'nocaute'); J.porTempo = false; return true;
}
FASES.proximo = () => {
  const J = luta;
  if (J.tf === 64) for (const f of [...J.p]) if (f.vida <= 0 && parceiros(f).length) entraProximo(f);
  if (J.tf === 92) { diz('LUTEM!', 'lutem'); toca('lutem'); }
  if (J.tf > 108) { J.fase = 'luta'; J.tf = 0; J.tempo = J.tempoMax; }
};

// ---------------------------------------------------------------- a CPU jogando em equipe
// às vezes ela segura a barra para o golpe combinado em vez de gastar no super normal
function guardaBarra(f, a) { if (f.barra < BARRA) a.guarda2 = undefined; else a.guarda2 ??= chance(.8); return a.guarda2 && f.barra < BARRA * 2 && noBanco(f).length > 0; }
function cpuEquipe(f, o, V) {
  const a = f.ia, T = luta.times[f.k], d = Math.abs(o.x - f.x), comTroca = luta.regra !== 'fila', prontos = comTroca ? noBanco(f).filter(p => !p.recarga) : [];
  if (f.st !== 'golpe' || !f.acertou) a.pensouTime = false;
  else if (!a.pensouTime) {
    a.pensouTime = true;
    if (o.st === 'apanha' && f.golpe !== 'voadora' && podeJunto(f) && chance(V.super * .55)) return { super: true, baixo: true };
    if (o.st === 'apanha' && prontos.length && chance(V.combo * .4)) return { ajuda: true };
  }
  if (!livre(f)) return;
  if (podeJunto(f) && d < 170 && o.st !== 'caido' && chance(V.super * .004)) return { super: true, baixo: true };
  if (!comTroca) return;
  if (prontos.length && d > 50 && o.st !== 'caido' && chance(V.combo * .012)) return { ajuda: true, baixo: o.y > 20 };
  const p = noBanco(f)[0]; if (p && !T.troca && d > 80 && f.vida < VIDA * .45 && p.vida > f.vida + 180 && chance(.03)) return { troca: true };
}
