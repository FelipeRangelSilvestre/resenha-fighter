// =====================================================================
//  DADOS DO JOGO: tamanhos, golpes, lutadores e palcos.
//  Para ajustar o balanceamento, mexa só neste arquivo.
// =====================================================================

const L = 400, A = 225;      // tela em "pixels do mundo" (16:9)
const FASE = 640;            // largura do palco
const CHAO = 202;            // linha do chão
const GRAV = .27;            // gravidade
const VIDA = 1000;           // vida cheia
const BARRA = 100;           // barra de super cheia
const PAREDE = 26;           // distância mínima até a borda do palco
const LONGE = 296;           // distância máxima entre os dois lutadores

// número de cada pose dentro da folha de sprites
const Q = { base:16, parado:0, andaA:1, andaB:2, agacha:3, pula:4, defende:5, defendeB:6, apanha:7, soco:8, chute:9,
            gancho:10, rasteira:11, voadora:12, magia:13, caido:14, vence:15 };

// ini = quadros até bater, ativo = quadros batendo, rec = quadros até poder agir de novo (60 quadros = 1 segundo)
// stun = tempo que o rival fica travado, empurra = força do empurrão, derruba = joga para o alto
const GOLPES = {
  soco:     { nome:'Soco',     ini:4,  ativo:3,  rec:8,  dano:50,  stun:15, empurra:2.1, forca:1 },
  chute:    { nome:'Chute',    ini:7,  ativo:4,  rec:13, dano:85,  stun:19, empurra:3,   forca:2 },
  gancho:   { nome:'Gancho',   ini:5,  ativo:5,  rec:23, dano:120, stun:20, empurra:1.5, forca:3, derruba:5.4 },
  rasteira: { nome:'Rasteira', ini:8,  ativo:4,  rec:17, dano:70,  stun:20, empurra:1.2, forca:2, derruba:2.4, baixo:true },
  voadora:  { nome:'Voadora',  ini:4,  ativo:18, rec:6,  dano:85,  stun:20, empurra:2.2, forca:2, alto:true },
  magia:    { nome:'Magia',    ini:13, ativo:2,  rec:22, dano:100, stun:21, empurra:3,   forca:2, projetil:true },
  agarra:   { nome:'Agarrão',  ini:5,  ativo:2,  rec:22, dano:130, stun:0,  empurra:0,   forca:3 },
};
// cada golpe seguido no mesmo combo tira um pouco menos
const ESCALA = [1, 1, .85, .7, .58, .48, .4];

// vel = velocidade, forca = dano que causa, defesa = quanto aguenta
// estica = quanto o soco e o chute crescem na hora do golpe
// magia.base: 'frente' alinha a ponta do desenho, 'centro' alinha o meio. alcance = até onde ela vai (sem isso, cruza a tela)
const ELENCO = [
  { id:'victor', nome:'VICTOR', apelido:'O PEÇA', alt:87, larg:24, vel:1.05, forca:.98, defesa:.98, cor:'#ff5a5a', casa:'farmacia', voz:128,
    magia:{ nome:'Cápsula', vel:3.2, dano:100, raio:9, base:'frente' }, sobe:'Baquetas',
    super:{ nome:'SOLO DE CÁPSULAS', tipo:'chuva', gira:true } },
  { id:'gusta', nome:'GUSTA', apelido:'BOLEIXON', alt:83, larg:30, vel:.84, forca:1, defesa:1, cor:'#c9c9d0', casa:'laje', voz:104,
    magia:{ nome:'Punho de fumaça', vel:2, dano:112, raio:14, base:'frente' }, sobe:'Decolagem a gás',
    super:{ nome:'NUVEM PROIBIDA', tipo:'nuvem' } },
  { id:'kaioba', nome:'KAIOBA', apelido:'DONO DA QUADRA', alt:95, larg:30, vel:.87, forca:.94, defesa:.94, cor:'#ff8a3d', casa:'quadra', voz:88,
    magia:{ nome:'Bola de fogo', vel:3, dano:110, raio:10, base:'frente' }, sobe:'Enterrada',
    super:{ nome:'CESTA DE TRÊS', tipo:'trio' } },
  { id:'marcelo', nome:'MARCELO', apelido:'INSS', alt:85, larg:24, vel:1.18, forca:1.04, defesa:1.04, cor:'#ffd24a', casa:'loterica', voz:118,
    magia:{ nome:'Moedada', vel:4.3, dano:85, raio:8, base:'frente' }, sobe:'Leque de notas',
    super:{ nome:'DÉCIMO TERCEIRO', tipo:'chuva', gira:true } },
  { id:'flavin', nome:'FLAVIN', apelido:'CABEÇA DE COTONETE', alt:81, larg:24, vel:.96, forca:.98, defesa:.98, cor:'#46b8ff', casa:'farmacia', voz:110,
    magia:{ nome:'Jato de frasco', vel:3.6, dano:104, raio:9, base:'frente' }, sobe:'Gêiser',
    super:{ nome:'MARÉ ALTA', tipo:'gigante' } },
  { id:'leaninho', nome:'LEANINHO', apelido:'PIX', alt:80, larg:28, vel:.96, forca:1.05, defesa:1.05, cor:'#ffe14a', casa:'loterica', voz:142,
    magia:{ nome:'Anel elétrico', vel:2.8, dano:86, raio:12, base:'centro', stun:32, empurra:.8 }, sobe:'Soco trovão',
    super:{ nome:'PIX INSTANTÂNEO', tipo:'raios' } },
  { id:'brayar', nome:'BRAYAR', apelido:'FORA DA LEI', alt:77, larg:24, vel:1.16, forca:1.08, defesa:1.08, cor:'#e0a45c', casa:'templo', voz:124,
    magia:{ nome:'Laço', vel:3.8, dano:70, raio:11, base:'frente', stun:28, empurra:-6 }, sobe:'Coice',
    super:{ nome:'LAÇADA FINAL', tipo:'laco' } },
  { id:'gregolino', nome:'GREGOLINO', apelido:'JURÁSSICO', alt:73, larg:26, vel:.98, forca:.98, defesa:.98, cor:'#7dff5a', casa:'templo', voz:152,
    magia:{ nome:'T-Rex', vel:2.9, dano:110, raio:13, base:'frente' }, sobe:'Mordida',
    super:{ nome:'REI JURÁSSICO', tipo:'gigante' } },
  { id:'crimson', nome:'CRIMSON', apelido:'ASH, O FÍSICO', alt:85, larg:30, vel:.88, forca:1, defesa:1, cor:'#7cb8ff', casa:'farmacia', voz:96,
    magia:{ nome:'Mini buraco negro', vel:1.8, dano:94, raio:13, base:'centro', stun:26, empurra:-4.5 }, sobe:'Antigravidade',
    super:{ nome:'HORIZONTE DE EVENTOS', tipo:'buraco' } },
  { id:'olvie', nome:'OLVIE', apelido:'TUNG TUNG', alt:95, larg:24, vel:1.02, forca:.92, defesa:.92, cor:'#ffffff', casa:'laje', voz:114,
    magia:{ nome:'Rebatida', vel:4.2, dano:92, raio:10, base:'frente' }, sobe:'Tacada para o alto',
    super:{ nome:'TUNG TUNG TUNG', tipo:'trio' } },
  { id:'barauna', nome:'BARAUNA', apelido:'TACA MILHO', alt:84, larg:24, vel:1.14, forca:1.04, defesa:1.04, cor:'#ffe27a', casa:'laje', voz:178,
    magia:{ nome:'Milho míssil', vel:3.7, dano:94, raio:10, base:'frente' }, sobe:'Explosão de pipoca',
    super:{ nome:'ESTOURO DA PIPOCA', tipo:'chuva' } },
  { id:'bandoleiro', nome:'BANDOLEIRO', apelido:'JOTAEFILMES', alt:94, larg:24, vel:1.02, forca:.94, defesa:.94, cor:'#5affb0', casa:'estudio', voz:134,
    magia:{ nome:'Ring light', vel:3.1, dano:98, raio:13, base:'centro', stun:24 }, sobe:'Pau de selfie',
    super:{ nome:'RESUMO EM 1 MINUTO', tipo:'filme' } },
  { id:'abneias', nome:'ABNEIAS', apelido:'DINDIN DOS BRUTOS', alt:76, larg:24, vel:1.17, forca:1.04, defesa:1.04, cor:'#8fe6ff', casa:'dindin', voz:146,
    magia:{ nome:'Dindin', vel:3.9, dano:78, raio:11, base:'centro', stun:32, empurra:1, congela:true }, sobe:'Rabanada voadora',
    super:{ nome:'RAJADA DOS BRUTOS', tipo:'rajada' } },
  { id:'bumbum', nome:'BUMBUM', apelido:'GULOSO', alt:77, larg:30, vel:.9, forca:1.04, defesa:1.04, cor:'#ff9a4a', casa:'churrasco', voz:100,
    magia:{ nome:'Espetinho', vel:3.4, dano:106, raio:10, base:'frente' }, sobe:'Espeto em brasa',
    super:{ nome:'RODÍZIO COMPLETO', tipo:'rodizio' } },
  { id:'tundis', nome:'TUNDIS', apelido:'O DESENHISTA', alt:93, larg:24, vel:1.03, forca:.94, defesa:.94, cor:'#e8b878', casa:'caderno', voz:126,
    magia:{ nome:'Paçoca', vel:3.3, dano:98, raio:10, base:'frente' }, sobe:'Lápis gigante',
    super:{ nome:'DESENHO VIVO', tipo:'desenho' } },
  { id:'vitinho', nome:'VITINHO', apelido:'O ELÁSTICO', alt:66, larg:22, vel:1.15, forca:1.01, defesa:1.01, cor:'#b8e83a', casa:'cantina', voz:160, estica:{ soco:16, chute:9 },
    magia:{ nome:'Soco elástico', vel:5, dano:92, raio:10, base:'frente', alcance:190 }, sobe:'Mola',
    super:{ nome:'ESTILINGUE', tipo:'estilingue' } },
  { id:'nadia', nome:'NADIA', apelido:'A LEOA', alt:86, larg:23, vel:1.1, forca:.96, defesa:.96, cor:'#ffc23a', casa:'ginasio', voz:214, ela:true,
    magia:{ nome:'Saque do leão', vel:3.7, dano:100, raio:12, base:'frente' }, sobe:'Bloqueio',
    super:{ nome:'RUGIDO DOURADO', tipo:'rugido' } },
  { id:'marcos', nome:'MARCOS', apelido:'REI DO LEQUE', alt:88, larg:24, vel:1.1, forca:.94, defesa:.94, cor:'#3fe0d0', casa:'arena', voz:148,
    magia:{ nome:'Ventania', vel:2.9, dano:94, raio:15, base:'frente' }, sobe:'Abre o leque',
    super:{ nome:'SHOW DA DIVA', tipo:'show' } },
  { id:'ricky', nome:'RICKY', apelido:'O OTAKU', alt:85, larg:24, vel:1.06, forca:1.02, defesa:1.02, cor:'#b0a4ff', casa:'manga', voz:136,
    magia:{ nome:'Mangá voador', vel:4, dano:92, raio:11, base:'frente' }, sobe:'Página dupla',
    super:{ nome:'ARCO DO TORNEIO', tipo:'paineis' } },
  { id:'tyler', nome:'TYLER', apelido:'MÃO DE NANQUIM', alt:78, larg:22, vel:1.12, forca:1.03, defesa:1.03, cor:'#9a7aff', casa:'bosque', voz:170,
    magia:{ nome:'Fauno de tinta', vel:3.7, dano:94, raio:13, base:'frente', chao:true }, sobe:'Chifres',
    super:{ nome:'NOITE DOS FAUNOS', tipo:'manada' } },
  { id:'isa', nome:'ISA', apelido:'A BRUXA', alt:77, larg:24, vel:1.03, forca:1.05, defesa:1.05, cor:'#e08aff', casa:'bosque', voz:206, ela:true,
    magia:{ nome:'Selo mágico', vel:3.4, dano:106, raio:13, base:'frente' }, sobe:'Poção',
    super:{ nome:'LUA CHEIA', tipo:'lua' } },
  { id:'elenita', nome:'ELENITA', apelido:'A EXPLORADORA', alt:86, larg:27, vel:.98, forca:.96, defesa:.96, cor:'#4ad8ff', casa:'castelo', voz:188, ela:true,
    magia:{ nome:'Lâmina de energia', vel:4.4, dano:96, raio:11, base:'frente' }, sobe:'Pulo duplo',
    super:{ nome:'SALA DO CHEFE', tipo:'portas' } },
  { id:'karen', nome:'KAREN', apelido:'DONA DO PICADEIRO', alt:84, larg:25, vel:1.07, forca:.95, defesa:.95, cor:'#ff4a6a', casa:'circo', voz:200, ela:true,
    magia:{ nome:'Punho espiritual', vel:3.6, dano:102, raio:13, base:'frente' }, sobe:'Fita de circo',
    super:{ nome:'ESPÍRITO LISTRADO', tipo:'guardia' } },
  { id:'gui', nome:'GUI', apelido:'O ENTREGADOR', alt:88, larg:26, vel:1.04, forca:.98, defesa:.98, cor:'#7ae86a', casa:'avenida', voz:114,
    magia:{ nome:'Entrega expressa', vel:3.4, dano:104, raio:12, base:'frente' }, sobe:'Capacetada',
    super:{ nome:'DELIVERY 24 HORAS', tipo:'moto' } },
  { id:'fernando', nome:'FERNANDO', apelido:'MOLEZA SUPREMA', alt:90, larg:29, vel:.96, forca:.96, defesa:.96, cor:'#ff8a5a', casa:'calculo', voz:98,
    magia:{ nome:'Bhaskara', vel:3.4, dano:104, raio:13, base:'frente' }, sobe:'Integral',
    super:{ nome:'LIMITE INFINITO', tipo:'lousa' } },
  { id:'lucas', nome:'LUCAS', apelido:'O MESTRE DA MESA', alt:88, larg:25, vel:1.04, forca:.98, defesa:.98, cor:'#e84a5a', casa:'taverna', voz:124,
    magia:{ nome:'D20', vel:3.6, dano:102, raio:14, base:'frente' }, sobe:'Acerto crítico',
    super:{ nome:'MESTRE DA MESA', tipo:'dragao' } },
  { id:'pedro', nome:'PEDRO', apelido:'O DESCONSTRUÍDO', alt:89, larg:24, vel:1, forca:.97, defesa:.97, cor:'#f0c85a', casa:'praca', voz:128,
    magia:{ nome:'Bolo de pote', vel:3.7, dano:98, raio:12, base:'frente' }, sobe:'Ecobagada',
    super:{ nome:'TEXTÃO', tipo:'textao' } },
  { id:'viturino', nome:'VITURINO', apelido:'MÃO DE FILAMENTO', alt:95, larg:27, vel:.98, forca:.93, defesa:.93, cor:'#ff9a2a', casa:'oficina', voz:106,
    magia:{ nome:'Peça impressa', vel:3.8, dano:100, raio:13, base:'frente' }, sobe:'Sombrinha de frevo',
    super:{ nome:'IMPRESSÃO EM MASSA', tipo:'impressora' } },
  { id:'rangel', nome:'RANGEL', apelido:'O CHEFÃO', alt:93, larg:26, vel:1, forca:.98, defesa:.98, cor:'#ff6a2a', casa:'chefao', voz:92,
    magia:{ nome:'Onda de fogo', vel:3, dano:108, raio:14, base:'frente', chao:true }, sobe:'Coluna de fogo',
    super:{ nome:'ERUPÇÃO', tipo:'colunas' } },

  // ----- PERSONAGEM SECRETO -----
  // O secreto: só abre depois de zerar o torneio (secreto:true). Tem que ser o último da lista.
  { id:'rainer', nome:'RAINER', apelido:'O PROFESSOR', secreto:true, alt:92, larg:25, vel:1.02, forca:.94, defesa:.94, cor:'#d8a060', casa:'jardim', voz:104,
    magia:{ nome:'Café passado na hora', vel:3.5, dano:102, raio:13, base:'frente' }, sobe:'Cipó',
    super:{ nome:'JARDIM SECRETO', tipo:'jardim' } },
];
const QUEM = Object.fromEntries(ELENCO.map((F, n) => [F.id, n]));   // QUEM.victor === 0
const NORMAIS = ELENCO.map((_, n) => n).filter(n => !ELENCO[n].secreto);
const SECRETO = ELENCO.findIndex(F => F.secreto);
const CHEFE = QUEM.rangel;
// quantos convites o Rangel mandou: um para cada lutador menos ele, e um em branco.
// Entrou gente nova? Mude só aqui que a história inteira acompanha.
const extenso = n => n < 20 ? ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'][n] : ['', '', 'vinte', 'trinta', 'quarenta'][n / 10 | 0] + (n % 10 ? ' e ' + extenso(n % 10) : '');
const ordinal = n => [['', 'décimo', 'vigésimo', 'trigésimo', 'quadragésimo'][n / 10 | 0], ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono'][n % 10]].filter(Boolean).join(' ');
// o Rangel mandou um convite para cada lutador e mais um em branco: a conta se acerta sozinha quando entra gente nova
const CONVITES = (n => ({ quantos: extenso(n), comNome: extenso(n - 1), ultimo: ordinal(n), numero: n }))(ELENCO.filter(F => !F.secreto).length);

// palcos: a música de cada um tem o mesmo nome em som.js
const PALCOS = {
  laje:     'Laje da Resenha',
  quadra:   'Quadra do Kaioba',
  farmacia: 'Farmácia do Peça',
  loterica: 'Lotérica da Sorte',
  templo:   'Templo do Pôr do Sol',
  estudio:  'Estúdio Jotaefilmes',
  dindin:   'Dindin dos Brutos',
  churrasco: 'Churrasco dos Garotos',
  cantina:  'Cantina da Facul',
  caderno:  'Caderno do Tundis',
  ginasio:  'Ginásio da Leoa',
  arena:    'Arena do Show',
  manga:    'Clube do Mangá',
  bosque:   'Bosque da Meia-Noite',
  castelo:  'Castelo Perdido',
  circo:    'Circo Listrado',
  avenida:  'Avenida das Entregas',
  calculo:  'Sala de Cálculo 1',
  taverna:  'Taverna do Mestre',
  praca:    'Praça da Roda',
  oficina:  'Oficina 3D',
  jardim:   'Jardim Secreto',
  chefao:   'Templo do Rangel',
  vazio:    'O Vazio',
  treino:   'Sala de Treino',
};
const DIFICULDADES = ['Fácil', 'Normal', 'Difícil', 'Insano'];
