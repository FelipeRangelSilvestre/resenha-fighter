// =====================================================================
//  HISTÓRIA: abertura, perfil de cada um, frases de vitória e finais.
// =====================================================================

// cada quadro: palco, figuras [id, pose, x, lado] e o texto (cam = para onde a câmera olha, frio = churrasqueira apagada)
const ABERTURA = [
  { palco: 'laje', fig: [['abneias', 'vence', 70, 1], ['gusta', 'parado', 120, 1], ['kaioba', 'vence', 168, 1], ['victor', 'vence', 226, -1], ['flavin', 'vence', 274, -1], ['bandoleiro', 'vence', 330, -1]], s: 'Toda sexta-feira a mesma turma se junta na laje. E toda sexta a Chama da Resenha acende sozinha.' },
  { palco: 'laje', fig: [['nadia', 'vence', 92, 1], ['marcos', 'vence', 152, 1], ['ricky', 'vence', 212, -1], ['crimson', 'vence', 270, -1], ['bumbum', 'vence', 326, -1]], s: 'Tem gente da faculdade, gente da rua e gente que ninguém lembra quem chamou. Na laje cabe todo mundo.' },
  { palco: 'laje', fig: [['tyler', 'vence', 92, 1], ['isa', 'vence', 148, 1], ['elenita', 'vence', 206, 1], ['karen', 'vence', 262, -1], ['gui', 'vence', 326, -1]], s: 'Tem quem só chegue à meia-noite, quem venha pronto para o espetáculo e quem ia fazer uma entrega rápida e nunca mais foi embora.' },
  { palco: 'laje', fig: [['pedro', 'vence', 106, 1], ['lucas', 'vence', 168, 1], ['fernando', 'vence', 234, -1], ['viturino', 'vence', 304, -1]], s: 'Tem até professor que aparece para corrigir prova e acaba tomando conta do violão.' },
  { palco: 'laje', fig: [['olvie', 'parado', 48, 1], ['tundis', 'vence', 98, 1], ['brayar', 'vence', 150, 1], ['vitinho', 'vence', 198, 1], ['gregolino', 'vence', 246, -1], ['leaninho', 'vence', 298, -1], ['barauna', 'vence', 350, -1]], s: 'Ninguém sabe quem acendeu a Chama na primeira vez. Só se sabe que, enquanto ela queima, a amizade não apaga.' },
  { palco: 'laje', cam: 212, frio: true, escuro: .6, fig: [['bumbum', 'apanha', 152, -1], ['marcelo', 'parado', 236, -1], ['crimson', 'parado', 296, -1]], s: 'Até que, numa sexta qualquer, Bumbum foi assar a carne e a churrasqueira estava fria. Rangel tinha levado a Chama para o templo dele.' },
  { palco: 'chefao', fig: [['rangel', 'vence', 200, 1]], s: `No lugar dela ficaram ${CONVITES.quantos} convites: "Quem me vencer leva a Chama e faz um pedido." ${CONVITES.comNome[0].toUpperCase() + CONVITES.comNome.slice(1)} tinham nome. O último veio em branco.` },
  { palco: 'chefao', fig: [['rangel', 'magia', 200, 1]], s: 'As regras são simples: sem juiz, sem replay e sem choro. Que comece a Resenha!' },
];
// depois de vencer o Rangel
const REVELACAO = [
  { palco: 'chefao', fig: [['rangel', 'apanha', 220, -1]], s: 'Rangel: "Vocês não entendem. Eu nunca roubei a Chama. Eu estava segurando a porta."' },
  { palco: 'jardim', fig: [], s: 'Atrás da porta não tinha monstro. Tinha um jardim, uma lousa e cheiro de café passado na hora.' },
  { palco: 'jardim', fig: [['rainer', 'vence', 200, 1]], s: `O ${CONVITES.ultimo} convite nunca esteve em branco. Era uma folha de prova. "Boa noite, turma. Trouxeram o trabalho final?"` },
];

const PERFIS = {
  victor: { sobre: 'Farmacêutico de dia, baterista de noite e protagonista em tempo integral. Recebeu o convite do Rangel e respondeu com uma foto autografada.', quer: 'Acender o maior show que a cidade já viu.', gosta: 'Óculos escuros à noite', odeia: 'Receita com letra bonita' },
  gusta: { sobre: 'Dormiu no sofá de um amigo numa sexta e nunca mais foi embora. Do convite, leu só a parte da comida. Luta com o que tem: fumaça por cima e gás por baixo.', quer: 'Um sofá eterno e a geladeira cheia.', gosta: 'Segundo prato', odeia: 'Escada' },
  kaioba: { sobre: 'Rei do basquete de rua. Nunca perdeu em casa, e a casa dele é a quadra. O templo do Rangel quer fazer dela um estacionamento.', quer: 'Que a quadra nunca feche.', gosta: 'Cesta no último segundo', odeia: 'Aro torto' },
  marcelo: { sobre: 'Trinta e cinco anos atrás do vidro da lotérica. Já pagou prêmio para o bairro inteiro e nunca ganhou nem rifa.', quer: 'Um carimbo de APROVADO na aposentadoria.', gosta: 'Silêncio', odeia: '"Só uma perguntinha"' },
  flavin: { sobre: 'O mestre de todos os farmacêuticos. Estava lá na noite em que a Chama acendeu pela primeira vez, e não conta tudo o que viu.', quer: 'Achar a fórmula que perdeu há quarenta anos.', gosta: 'Sandália o ano inteiro', odeia: 'Ser chamado de vovô' },
  leaninho: { sobre: 'Programador veloz, movido a energético. Fez o sistema do torneio numa noite só. Funcionou de primeira, o que já era suspeito.', quer: `Consertar o convite número ${CONVITES.quantos}.`, gosta: 'Anéis dourados', odeia: 'Reunião que podia ser mensagem' },
  brayar: { sobre: 'Vive como se a cidade fosse o velho oeste. Amarra a bicicleta no poste como se fosse cavalo. Viu um cartaz de PROCURA-SE com a cara do Rangel.', quer: 'Receber a recompensa.', gosta: 'Pôr do sol', odeia: 'Ponto de ônibus' },
  gregolino: { sobre: 'Sabe o nome de todos os dinossauros e corrige quem erra. Guarda um ovo em casa e tem certeza de que falta só um pouco de calor.', quer: 'Chocar o ovo no calor da Chama.', gosta: 'Rugir no elevador', odeia: 'Meteoro' },
  crimson: { sobre: 'Físico com máscara de médico da peste e coque de samurai. Detectou uma energia impossível saindo da churrasqueira da laje.', quer: 'Medir a Chama. Bater em alguém é parte do método.', gosta: 'Experimento que explode', odeia: 'Arredondamento' },
  olvie: { sobre: 'Ninguém sabe de onde veio nem quem o chamou para a primeira resenha. Carrega um taco e quase sempre diz uma palavra só.', quer: 'Tung.', gosta: 'Tung', odeia: '...' },
  barauna: { sobre: 'Emo, estiloso e dono da melhor barraca de milho da região. Descobriu que o templo do Rangel tem um rio de lava e pensou o mesmo que você.', quer: 'Fazer a maior pipoca do mundo.', gosta: 'Letra triste com batida feliz', odeia: 'Quem mexe na franja' },
  bandoleiro: { sobre: 'Dono do canal Jotaefilmes, onde resume qualquer filme em um minuto. Gravou a laje na noite em que a Chama sumiu. No fundo do vídeo tem alguém que ninguém convidou.', quer: 'Filmar a Chama de perto.', gosta: 'Pano verde bem esticado', odeia: 'Filme de três horas' },
  abneias: { sobre: 'Dono do Dindin dos Brutos. Vende dindin no sol e rabanada na chuva. Roda a cidade inteira com o isopor nas costas e sabe da vida de todo mundo.', quer: 'Um freezer do tamanho da fome da turma.', gosta: 'Sol de meio-dia', odeia: '"Faz fiado?"' },
  bumbum: { sobre: 'Dono do Churrasco dos Garotos e palmeirense de carteirinha. Era ele quem cuidava da churrasqueira da laje. A Chama sumiu no turno dele, e isso não se faz.', quer: 'O fogo de volta e a carne no ponto.', gosta: 'Domingo com jogo na TV', odeia: 'Carne bem passada' },
  tundis: { sobre: 'Vascaíno e vendedor oficial de paçoca da faculdade. Desenha em qualquer papel que fique parado. Numa sexta ele desenhou a Chama. Na manhã seguinte, o papel ainda estava quente.', quer: 'Terminar o desenho da Chama.', gosta: 'Lápis bem apontado', odeia: '"Faz um desenho rapidinho?"' },
  vitinho: { sobre: 'Estica, puxa, volta e ainda sobra fôlego. Na turma da cantina, quando alguma coisa está longe, chamam o Vitinho. Na noite em que a Chama sumiu, ele foi o primeiro a tentar puxá-la de volta. Chegou a encostar.', quer: 'Terminar de puxar.', gosta: 'Abraço em grupo', odeia: '"Deixa que eu pego pra você"' },
  nadia: { sobre: 'Capitã do time de vôlei e dona do sobrenome Leão. O saque dela ruge, e isso não é modo de dizer. Na noite em que a Chama sumiu, ela mandou uma bola por cima do muro do templo. A bola voltou com marca de dente.', quer: 'Fechar o jogo no quinto set.', gosta: 'Joelheira nova', odeia: '"É só um joguinho"' },
  marcos: { sobre: 'Sabe de cor a coreografia de toda diva pop e abre um leque como quem abre um show. Estava cantando na laje quando a Chama sumiu. Jura que a última coisa que ela fez foi dançar.', quer: 'Fazer a Chama dançar de novo.', gosta: 'Refrão que sobe de tom', odeia: 'Quem desliga o som' },
  ricky: { sobre: 'Veio do interior com uma mala de roupa e três de mangá. Fala pouco e lê muito. Reconheceu o convite do Rangel na hora: é igualzinho ao primeiro capítulo de todo arco de torneio.', quer: 'Chegar ao capítulo final.', gosta: 'Edição com capa brilhante', odeia: 'Spoiler' },
  tyler: { sobre: 'Estuda farmácia de dia e desenha faunos à noite. Jura que são eles que pedem. Na sexta em que a Chama sumiu, um dos desenhos apontou o caminho do templo. A tinta ainda estava fresca.', quer: 'Retratar a Chama antes que ela apague.', gosta: 'Nanquim novo e lua cheia', odeia: 'Folha pautada' },
  isa: { sobre: 'Farmacêutica em formação e bruxa por vocação. Para ela é a mesma matéria com outro chapéu. A lua avisou que a Chama ia sumir. Ela até anotou, mas perdeu o papel.', quer: 'Saber o que ferve atrás da porta do templo.', gosta: 'Cristal, glitter e bolo de chocolate', odeia: 'Vassoura de plástico' },
  elenita: { sobre: 'Nunca deixou um mapa pela metade. Estuda farmácia, explora castelos e sabe que toda parede suspeita merece um soco. Achou a entrada do templo três dias antes de receber o convite.', quer: 'Completar cem por cento do templo.', gosta: 'Sala de salvar', odeia: 'Dano de queda' },
  karen: { sobre: 'É de outra turma e ficou na laje por causa do Leaninho e do Rangel. Entra em qualquer lugar como se tivesse cortina. A guardiã listrada só aparece quando ela acerta a pose. São catorze poses.', quer: 'Um último episódio à altura.', gosta: 'Abertura de anime no volume máximo', odeia: 'Quem pula a abertura' },
  gui: { sobre: 'Estuda farmácia de manhã, entrega remédio à tarde e dorme quando dá. Foi ele que levou os convites do Rangel, um por um. Todos tinham endereço, menos o último.', quer: 'Descobrir para quem era aquele convite.', gosta: 'Cliente que espera no portão', odeia: '"Me liga quando chegar"' },
  fernando: { sobre: 'Professor de Cálculo 1, dono da loja Urb Nova e inventor do "moleza suprema". Para ele nenhuma conta é difícil: ela só foi mal apresentada. Nunca foi visto com a camisa de um conjunto e a bermuda de outro.', quer: 'Provar que a resenha tende ao infinito.', gosta: 'Conjunto combinando e giz novo', odeia: '"Professor, isso cai na prova?"' },
  lucas: { sobre: 'Lucas Calvo, com muito mais cabelo do que o nome promete. Aluno do Fernando, mestre de RPG e dono da maior coleção de dados da faculdade. Quando o convite chegou, ele rolou para decidir se vinha. Deu vinte.', quer: 'Terminar uma campanha pela primeira vez.', gosta: 'Miçanga de Parintins e dado vermelho', odeia: 'Quem mexe no dado dos outros' },
  pedro: { sobre: 'Pedro Brasil vende bolo de pote, anda de ecobag e acredita no diálogo. Amigo do Lucas e do Fernando. Quando a Chama sumiu, ele puxou uma roda de conversa. Ela ainda não terminou.', quer: 'Um acordo que seja bom para todo mundo.', gosta: 'Camisa de brechó e violão na praça', odeia: '"Resumindo..."' },
  viturino: { sobre: 'Pernambucano e dono de quatro impressoras que nunca dormem. É amigo dos professores e já imprimiu chaveiro para a laje inteira. Tentou fazer uma cópia da Chama. Derreteu a mesa.', quer: 'Medir a Chama com o paquímetro.', gosta: 'Primeira camada perfeita e frevo no talo', odeia: '"É só apertar um botão, né?"' },
  rangel: { sobre: 'O dono da Chama, do templo e da última palavra. Todo mundo acha que ele a roubou por ambição. Ele nunca corrigiu ninguém.', quer: 'Que a porta dos fundos continue trancada.', gosta: 'Smoking sob medida', odeia: 'Barulho atrás da porta' },
  rainer: { sobre: `Professor de programação, jardineiro e grande apreciador de café. O ${CONVITES.ultimo} convite parecia em branco porque era uma folha de prova. A Chama nasceu no fogareiro do café dele, na noite da primeira resenha.`, quer: 'Recolher o trabalho final.', gosta: 'Café sem açúcar e código com comentário', odeia: 'Planta de plástico' },
};

const VITORIA = {
  victor: ['Tome duas cápsulas e me ligue amanhã.', 'Autógrafo só depois da alta.', 'Foi tudo no ritmo. Quatro por quatro.'],
  gusta: ['Acabou? Então cadê a comida?', 'Nem precisei apagar o cigarro.', 'Foi mal pelo cheiro. Foi mal mesmo.'],
  kaioba: ['Três pontos, falta e fim de jogo.', 'Na minha quadra quem apita sou eu.', 'Bom treino. Amanhã tem mais.'],
  marcelo: ['Próximo da fila!', 'Pode ficar com o troco.', 'Seu pedido foi indeferido.'],
  flavin: ['No meu tempo isso se chamava aquecimento.', 'Beba água, meu filho. Faz bem.', 'Experiência não vem em frasco.'],
  leaninho: ['Na minha máquina funcionou.', 'Transferência concluída: uma derrota.', 'Reinicia e tenta de novo.'],
  brayar: ['Essa cidade acaba de ficar maior.', 'Nem precisei do cavalo.', 'Quem perde paga a rodada no saloon.'],
  gregolino: ['ROOOAR! Quer dizer: bom jogo!', 'Extinto!', 'Nunca subestime quem tem braço curto.'],
  crimson: ['Resultado reproduzível. Quer repetir?', 'A gravidade sempre vence.', 'A sua chance era de 0,3%. Arredondaram para cima.'],
  olvie: ['Tung.', 'Tung, tung.', '...Boa noite.'],
  barauna: ['Estourou!', 'Não chora, vai borrar o delineador.', 'Milho é vida. Soco é resposta.'],
  bandoleiro: ['Resumi a luta em um minuto. Sobrou tempo.', 'Deixa o like antes de levantar.', 'Corta! Valeu a primeira tomada.'],
  abneias: ['Olha o dindin! Bom pra testa inchada!', 'São dois reais. A surra foi de brinde.', 'Esfria a cabeça, primo.'],
  bumbum: ['No ponto!', 'Perdeu, mas ainda tem espetinho pra você.', 'Lutei, assei e já deu fome de novo.'],
  tundis: ['Ficou bom. Só faltou você em pé.', 'Paçoca é um real. A surra é cortesia.', 'Passei a limpo: ganhei.'],
  vitinho: ['Fui, voltei e você nem viu.', 'Alongamento é tudo.', 'Quem disse que eu não alcançava?'],
  nadia: ['Ponto, set e jogo!', 'Da próxima vez, grita "minha".', 'Ouviram um rugido? Fui eu.'],
  marcos: ['Obrigado, obrigado. Sem bis.', 'Leque fechado, assunto encerrado.', 'Caiu no ritmo. Nota dez!'],
  ricky: ['...Fim do capítulo.', 'Eu já tinha lido essa luta.', 'Continua no próximo volume.'],
  tyler: ['A meia-noite chegou mais cedo pra você.', 'A moldura já tava pronta. Só faltava a cara.', 'Meus faunos mandam lembranças.'],
  isa: ['A lua avisou. Você é que não quis ouvir.', 'Relaxa, o efeito passa em sete dias.', 'Feitiço feito. Próximo ingrediente!'],
  elenita: ['Chefe derrotado. Cadê o item?', 'Decorei seus golpes na primeira tentativa.', 'Sala limpa. Falta o resto do castelo.'],
  karen: ['E o público vai à loucura!', 'Obrigada! Tem sessão às oito e às dez!', 'Essa luta merecia uma abertura nova!'],
  gui: ['Entregue. Assina aqui embaixo.', 'Cheguei em cinco minutos e já acabou?', 'Avalia com cinco estrelas, por favor.'],
  fernando: ['Moleza suprema!', 'A conta fechou. E foi você quem pagou.', 'A sua guarda tendia a zero.'],
  lucas: ['Vinte natural. Quer que eu narre?', 'Você acorda na taverna, sem nada no bolso.', 'Teste de resistência: falhou.'],
  pedro: ['Agora que você se acalmou, vamos conversar?', 'Sou contra a violência. O chute foi um argumento.', 'Toma um bolo. Sem ressentimento.'],
  viturino: ['Saiu perfeito, visse? Nem precisou lixar.', 'Oxe, descolou da mesa antes da hora.', 'Mais uma peça pronta. Próxima!'],
  rangel: ['Levante-se. Não guardo rancor. Guardo a Chama.', 'Volte quando souber o que está pedindo.', 'Elegância é vencer sem amassar o paletó.'],
  rainer: ['Nota dez pelo esforço. Quatro pela guarda.', 'Compila, mas não passa nos testes.', 'Excelente. Alguém aceita um cafezinho?'],
};

const FINAL_DE = {
  victor: ['TURNÊ DE SEXTA', [
    { palco: 'chefao', fig: [['victor', 'vence', 200, 1]], s: 'Victor pediu à Chama uma plateia que nunca fosse embora.' },
    { palco: 'farmacia', fig: [['victor', 'gancho', 150, 1], ['marcelo', 'andaA', 236, -1], ['gusta', 'parado', 280, -1], ['olvie', 'parado', 324, -1]], s: 'No dia seguinte a farmácia tinha palco, luz e fila na porta. Era a fila do antigripal, mas ele fez o show assim mesmo.' },
    { palco: 'farmacia', fig: [['victor', 'vence', 176, 1], ['flavin', 'vence', 240, -1]], s: 'Hoje toda receita sai com autógrafo. O nome do remédio ninguém consegue ler. O autógrafo, sim.' }]],
  gusta: ['O SOFÁ ETERNO', [
    { palco: 'chefao', fig: [['gusta', 'vence', 200, 1]], s: 'Gusta pediu um sofá que nunca afundasse e uma geladeira que nunca esvaziasse.' },
    { palco: 'laje', fig: [['gusta', 'caido', 200, 1]], s: 'A Chama atendeu. Ele passou três dias sem levantar. No quarto dia, a turma foi ver se estava tudo bem.' },
    { palco: 'laje', fig: [['gusta', 'caido', 200, 1], ['kaioba', 'vence', 110, 1], ['victor', 'vence', 290, -1], ['leaninho', 'vence', 334, -1]], s: 'Ninguém mais saiu de lá. A resenha mudou de endereço: agora é no sofá do Gusta. Com a janela aberta, por favor.' }]],
  kaioba: ['ABERTA DIA E NOITE', [
    { palco: 'chefao', fig: [['kaioba', 'vence', 200, 1]], s: 'Kaioba não pediu nada para ele. Pediu que a quadra nunca mais fechasse.' },
    { palco: 'quadra', fig: [['kaioba', 'gancho', 190, 1]], s: 'O projeto do estacionamento sumiu. No lugar apareceu uma placa: "Aberta dia e noite".' },
    { palco: 'quadra', fig: [['kaioba', 'vence', 160, 1], ['rangel', 'apanha', 250, -1]], s: 'O Rangel aparece lá de vez em quando. Joga de smoking. E perde de smoking.' }]],
  marcelo: ['BENEFÍCIO APROVADO', [
    { palco: 'chefao', fig: [['marcelo', 'gancho', 200, 1]], s: 'Marcelo entregou o pedido em três vias. A Chama carimbou: APROVADO.' },
    { palco: 'loterica', fig: [['marcelo', 'parado', 200, 1]], s: 'No primeiro dia de aposentado ele acordou às cinco da manhã, pegou uma senha e sentou. Por saudade.' },
    { palco: 'loterica', fig: [['marcelo', 'vence', 150, 1], ['brayar', 'andaA', 232, -1], ['barauna', 'parado', 276, -1], ['gregolino', 'parado', 318, -1]], s: 'Hoje ele tira dúvidas de graça, toda terça, na praça. A fila continua enorme.' }]],
  flavin: ['A FÓRMULA', [
    { palco: 'chefao', fig: [['flavin', 'vence', 200, 1]], s: 'Flavin pediu de volta a fórmula que tinha perdido quarenta anos antes.' },
    { palco: 'laje', fig: [['flavin', 'vence', 170, 1], ['gusta', 'vence', 246, -1]], s: 'Era uma receita de limonada. A melhor que a laje já provou.' },
    { palco: 'farmacia', fig: [['flavin', 'parado', 170, 1], ['victor', 'parado', 240, -1]], s: 'Ele ensinou a receita para o Victor. Dessa vez o aluno anotou.' }]],
  leaninho: ['VERSÃO FINAL', [
    { palco: 'chefao', fig: [['leaninho', 'vence', 200, 1]], s: 'Leaninho pediu um código sem nenhum erro.' },
    { palco: 'vazio', fig: [['leaninho', 'apanha', 200, 1]], s: 'A Chama respondeu com uma tela em branco. Zero linhas, zero erros. Tecnicamente, cumpriu.' },
    { palco: 'laje', fig: [['leaninho', 'vence', 180, 1], ['crimson', 'vence', 250, -1], ['marcelo', 'vence', 300, -1]], s: 'Ele riu por uma semana. Depois voltou a programar com os erros e com os amigos, que é do jeito que funciona.' }]],
  brayar: ['RECOMPENSA', [
    { palco: 'chefao', fig: [['brayar', 'vence', 160, 1], ['rangel', 'apanha', 244, -1]], s: 'Brayar trouxe o Rangel no laço e cobrou a recompensa do cartaz.' },
    { palco: 'templo', fig: [['brayar', 'vence', 200, 1]], s: 'O prêmio era um pônei. Pequeno, teimoso e com medo de galinha.' },
    { palco: 'templo', fig: [['brayar', 'andaA', 280, 1]], s: 'Os dois foram vistos indo em direção ao pôr do sol. Voltaram às oito, porque era sexta.' }]],
  gregolino: ['O OVO', [
    { palco: 'chefao', fig: [['gregolino', 'agacha', 200, 1]], s: 'Gregolino pôs o ovo no calor da Chama e esperou. Três dias. Sem piscar.' },
    { palco: 'chefao', fig: [['gregolino', 'apanha', 180, 1], ['rangel', 'vence', 250, -1]], s: 'O Rangel tinha razão: era de chocolate. Só que dentro dele havia outro ovo, menor. E esse se mexeu.' },
    { palco: 'laje', fig: [['gregolino', 'vence', 200, 1]], s: 'Nasceu uma galinha. "É parente!", gritou Gregolino, chorando de alegria. Ela se chama Rex e manda na laje.' }]],
  crimson: ['ARTIGO RECUSADO', [
    { palco: 'chefao', fig: [['crimson', 'vence', 200, 1]], s: 'Crimson mediu a Chama inteira: calor, luz, massa e tempo.' },
    { palco: 'farmacia', fig: [['crimson', 'magia', 200, 1]], s: 'Conclusão: ela só acende com pelo menos dois amigos por perto. A revista recusou o artigo por ser "pouco científico".' },
    { palco: 'laje', fig: [['crimson', 'vence', 130, 1], ['flavin', 'vence', 200, -1], ['olvie', 'vence', 262, -1]], s: 'Ele pendurou a carta de recusa na churrasqueira. É com ela que acende o fogo toda sexta.' }]],
  olvie: ['TUNG', [
    { palco: 'chefao', fig: [['olvie', 'parado', 200, 1]], s: 'Olvie chegou perto da Chama e disse uma palavra.' },
    { palco: 'chefao', escuro: .5, fig: [['olvie', 'vence', 200, 1]], s: 'Ninguém sabe o que ele pediu. Ninguém sabe se ele pediu.' },
    { palco: 'laje', escuro: .4, fig: [['olvie', 'vence', 300, -1]], s: 'Mas toda sexta, às três da manhã, alguém bate na porta três vezes. E sempre tem pão quente na mesa.' }]],
  barauna: ['A MAIOR PIPOCA DO MUNDO', [
    { palco: 'chefao', fig: [['barauna', 'magia', 200, 1]], s: 'Barauna jogou uma tonelada de milho na lava do templo. Só para ver.' },
    { palco: 'laje', fig: [['barauna', 'gancho', 200, 1]], s: 'A pipoca cobriu três bairros. Faltou aula. Faltou trabalho. Só não faltou manteiga.' },
    { palco: 'chefao', fig: [['barauna', 'vence', 150, 1], ['rangel', 'parado', 220, 1], ['gusta', 'vence', 276, 1]], s: 'O templo virou cinema. Barauna escolhe os filmes, todos tristes. Ninguém reclama, porque a pipoca é de graça.' }]],
  bandoleiro: ['UM MINUTO', [
    { palco: 'chefao', fig: [['bandoleiro', 'vence', 200, 1]], s: 'Bandoleiro pediu à Chama um vídeo que todo mundo assistisse até o fim.' },
    { palco: 'estudio', fig: [['bandoleiro', 'parado', 168, 1], ['leaninho', 'parado', 246, -1]], s: `Ele resumiu a resenha inteira em um minuto: ${CONVITES.quantos} lutadores, um templo de lava e nenhuma propaganda.` },
    { palco: 'laje', fig: [['bandoleiro', 'vence', 200, 1], ['gusta', 'vence', 130, 1], ['kaioba', 'vence', 270, -1], ['olvie', 'vence', 326, -1]], s: 'Bateu um bilhão de visualizações. Mas o que ele guarda é a turma na laje, espremida em volta de um celular só.' }]],
  abneias: ['FREEZER INFINITO', [
    { palco: 'chefao', fig: [['abneias', 'vence', 200, 1]], s: 'Abneias pediu um freezer que nunca esvaziasse. A Chama, que é fogo, achou graça e atendeu.' },
    { palco: 'dindin', fig: [['abneias', 'vence', 150, 1], ['barauna', 'parado', 240, -1], ['gregolino', 'vence', 290, -1], ['marcelo', 'parado', 340, -1]], s: 'A fila do Dindin dos Brutos deu a volta no quarteirão, depois na cidade, depois atravessou o rio de barco.' },
    { palco: 'laje', fig: [['abneias', 'parado', 160, 1], ['gusta', 'vence', 240, -1]], s: 'Toda sexta ele ainda sobe na laje com o isopor nas costas. Para a turma é de graça. Para o Gusta, vai para o caderno.' }]],
  bumbum: ['AO PONTO', [
    { palco: 'chefao', fig: [['bumbum', 'gancho', 200, 1]], s: 'Bumbum não pediu nada. Pegou a Chama com o pegador de carne e levou de volta para a churrasqueira.' },
    { palco: 'laje', cam: 212, fig: [['bumbum', 'vence', 146, -1], ['victor', 'parado', 240, -1], ['flavin', 'vence', 296, -1]], s: 'A picanha que esperava desde aquela sexta ficou pronta em sete minutos. Ninguém perguntou a data de validade.' },
    { palco: 'churrasco', fig: [['bumbum', 'vence', 170, 1], ['rangel', 'vence', 246, -1], ['abneias', 'vence', 110, 1]], s: 'Hoje o Churrasco dos Garotos tem o melhor fogo da cidade e um garçom de smoking. Ele ainda derruba a bandeja.' }]],
  tundis: ['A ÚLTIMA PÁGINA', [
    { palco: 'chefao', fig: [['tundis', 'magia', 200, 1]], s: 'Tundis não pediu nada. Sentou na frente da Chama e terminou o desenho.' },
    { palco: 'caderno', fig: [['tundis', 'vence', 200, 1], ['vitinho', 'vence', 136, 1], ['olvie', 'vence', 270, -1]], s: 'O desenho acendeu. Desde então a turma da cantina tem uma resenha de papel para os dias de chuva.' },
    { palco: 'laje', fig: [['tundis', 'parado', 160, 1], ['bumbum', 'vence', 236, -1], ['rangel', 'parado', 290, -1]], s: 'O original está na parede da laje. Embaixo, com letra pequena: "Aceito encomendas. Rapidinho, não."' }]],
  vitinho: ['ABRAÇO COLETIVO', [
    { palco: 'chefao', fig: [['vitinho', 'gancho', 200, 1]], s: 'Vitinho nem subiu no trono. Esticou, pegou a Chama lá de cima e agradeceu.' },
    { palco: 'cantina', fig: [['vitinho', 'vence', 200, 1], ['tundis', 'vence', 130, 1], ['bumbum', 'vence', 266, -1]], s: 'Pediu um abraço em que coubesse a turma inteira. A Chama mediu os braços e disse que ele já tinha.' },
    { palco: 'laje', fig: [['vitinho', 'vence', 200, 1], ['kaioba', 'vence', 100, 1], ['gusta', 'apanha', 150, 1], ['olvie', 'parado', 252, -1], ['gregolino', 'vence', 304, -1]], s: `Agora toda sexta termina igual: ${CONVITES.quantos} pessoas, um abraço só e alguém reclamando que falta ar.` }]],
  nadia: ['QUINTO SET', [
    { palco: 'chefao', fig: [['nadia', 'vence', 200, 1]], s: 'Nadia pediu à Chama um jogo que valesse a pena perder a voz.' },
    { palco: 'ginasio', fig: [['nadia', 'gancho', 150, 1], ['kaioba', 'defende', 92, 1], ['rangel', 'apanha', 256, -1], ['gusta', 'apanha', 316, -1]], s: 'No sábado seguinte o ginásio lotou. De um lado, o time dela. Do outro, o Rangel de smoking e joelheira.' },
    { palco: 'laje', fig: [['nadia', 'vence', 200, 1], ['marcos', 'vence', 130, 1], ['vitinho', 'gancho', 264, 1]], s: 'Foram cinco sets e ninguém anotou o placar. A bola ainda está em cima do telhado. O Vitinho disse que já pega.' }]],
  marcos: ['O SHOW CONTINUA', [
    { palco: 'chefao', fig: [['marcos', 'gancho', 200, 1]], s: 'Marcos abriu o leque e a Chama dançou. Ele jura que ela acertou a coreografia inteira.' },
    { palco: 'arena', fig: [['marcos', 'vence', 200, 1], ['nadia', 'gancho', 132, 1], ['barauna', 'gancho', 268, -1]], s: 'Naquela noite teve vento, brilho e três trocas de leque. A plateia pediu bis. Ele já estava no segundo.' },
    { palco: 'laje', fig: [['marcos', 'magia', 176, 1], ['victor', 'gancho', 110, 1], ['gusta', 'apanha', 270, -1]], s: 'Agora toda sexta tem show na laje. O Victor faz a bateria, e o Gusta fica longe da máquina de fumaça.' }]],
  ricky: ['CAPÍTULO FINAL', [
    { palco: 'chefao', fig: [['ricky', 'parado', 200, 1]], s: 'Ricky ficou um tempão olhando para a Chama. Depois tirou da bolsa um volume em branco e começou a escrever.' },
    { palco: 'manga', fig: [['ricky', 'vence', 176, 1], ['tundis', 'vence', 238, -1], ['barauna', 'apanha', 300, -1]], s: 'Virou mangá: uma turma, uma laje e uma churrasqueira que não apaga. O Tundis desenhou. O Barauna chorou no capítulo um.' },
    { palco: 'laje', fig: [['ricky', 'vence', 200, 1], ['kaioba', 'vence', 126, 1], ['nadia', 'vence', 268, -1], ['marcelo', 'vence', 324, -1]], s: 'Ele ainda fala pouco. Mas toda sexta tem uma cadeira guardada para ele, e ela nunca fica vazia.' }]],
  tyler: ['GALERIA DA MEIA-NOITE', [
    { palco: 'chefao', fig: [['tyler', 'vence', 200, 1]], s: 'Tyler não fez pedido nenhum. Tirou a pena do casaco e retratou a Chama com uma linha só.' },
    { palco: 'bosque', fig: [['tyler', 'vence', 150, 1], ['isa', 'vence', 236, -1], ['elenita', 'vence', 300, -1]], s: 'Quando a tinta secou, os faunos saíram do papel para olhar. Acabaram ficando para o bolo da Isa.' },
    { palco: 'laje', fig: [['tyler', 'parado', 150, 1], ['tundis', 'vence', 216, -1], ['gusta', 'apanha', 290, -1]], s: 'O quadro está na laje, ao lado do desenho do Tundis. De madrugada os dois conversam. O Gusta jura que ouviu.' }]],
  isa: ['A POÇÃO CERTA', [
    { palco: 'chefao', fig: [['isa', 'magia', 200, 1]], s: 'Isa encheu um frasco com a luz da Chama e misturou com o que tinha no bolso.' },
    { palco: 'farmacia', fig: [['isa', 'vence', 150, 1], ['flavin', 'vence', 236, -1], ['victor', 'parado', 296, -1]], s: 'Deu um remédio para saudade. O Flavin pediu a fórmula. O Victor pediu o frasco.' },
    { palco: 'laje', fig: [['isa', 'vence', 200, 1], ['barauna', 'vence', 130, 1], ['olvie', 'vence', 272, -1]], s: 'Toda sexta ela pinga uma gota na limonada. É por isso que ninguém consegue ir embora cedo.' }]],
  elenita: ['CEM POR CENTO', [
    { palco: 'chefao', fig: [['elenita', 'vence', 160, 1], ['rangel', 'apanha', 250, -1]], s: 'Elenita venceu o Rangel e, em vez de ir embora, voltou em todas as salas para bater nas paredes.' },
    { palco: 'castelo', fig: [['elenita', 'gancho', 200, 1]], s: 'Achou onze passagens, quatro baús e a gravata que o Rangel procurava desde março.' },
    { palco: 'laje', fig: [['elenita', 'vence', 200, 1], ['tyler', 'vence', 136, 1], ['isa', 'vence', 268, -1]], s: 'A última sala do mapa era a laje. Ela puxou uma cadeira e salvou o jogo ali mesmo.' }]],
  karen: ['ÚLTIMO EPISÓDIO', [
    { palco: 'chefao', fig: [['karen', 'gancho', 200, 1]], s: 'Karen pediu à Chama um final que ninguém quisesse pular.' },
    { palco: 'circo', fig: [['karen', 'vence', 200, 1], ['leaninho', 'magia', 110, 1], ['rangel', 'parado', 290, -1]], s: 'O circo estreou com lotação esgotada. O Leaninho fez as luzes. O Rangel apresentou de smoking e quase sorriu.' },
    { palco: 'laje', fig: [['karen', 'vence', 200, 1], ['leaninho', 'vence', 130, 1], ['rangel', 'vence', 268, -1], ['gusta', 'parado', 326, -1]], s: 'Depois dos créditos tinha uma cena extra: a turma toda na laje. Desde então, sai um episódio novo toda sexta.' }]],
  gui: ['ÚLTIMA ENTREGA', [
    { palco: 'chefao', fig: [['gui', 'vence', 200, 1]], s: 'Gui não pediu nada. Perguntou o endereço, pôs a Chama na mochila e subiu na moto.' },
    { palco: 'avenida', fig: [['gui', 'andaA', 200, 1]], s: 'Foram sete sinais fechados, duas ladeiras e um cachorro. Ela chegou quente.' },
    { palco: 'laje', cam: 212, fig: [['gui', 'vence', 200, 1], ['bumbum', 'vence', 132, 1], ['victor', 'vence', 264, -1], ['flavin', 'vence', 318, -1]], s: 'Todo mundo assinou no mesmo papel. E, pela primeira vez, ele não saiu correndo para a próxima. Ficou para a festa.' }]],
  fernando: ['LIMITE DA RESENHA', [
    { palco: 'chefao', fig: [['fernando', 'magia', 200, 1]], s: 'Fernando pediu à Chama uma prova em que todo mundo passasse. Ela pediu um giz emprestado.' },
    { palco: 'calculo', fig: [['fernando', 'magia', 130, 1], ['gusta', 'gancho', 250, -1], ['lucas', 'parado', 316, -1]], s: 'Era uma questão só: "Quantas sextas cabem numa amizade?" O Gusta respondeu primeiro. E acertou.' },
    { palco: 'laje', fig: [['fernando', 'vence', 200, 1], ['pedro', 'vence', 128, 1], ['lucas', 'vence', 276, -1]], s: 'A turma inteira tirou dez e ganhou roupa nova. Desde então a laje combina da cabeça aos pés.' }]],
  lucas: ['FIM DE CAMPANHA', [
    { palco: 'chefao', fig: [['lucas', 'vence', 200, 1]], s: 'Lucas não fez pedido. Abriu o caderno e perguntou à Chama: "E você, o que faz agora?"' },
    { palco: 'taverna', fig: [['lucas', 'magia', 130, 1], ['fernando', 'parado', 226, -1], ['pedro', 'vence', 284, -1], ['rangel', 'parado', 340, -1]], s: 'Ela rolou um dado. Foi a primeira campanha da história em que todo mundo apareceu no dia marcado.' },
    { palco: 'laje', fig: [['lucas', 'vence', 200, 1], ['gregolino', 'vence', 124, 1], ['isa', 'vence', 270, -1], ['elenita', 'vence', 330, -1]], s: 'No fim da história, os heróis voltaram para a laje. A conta da pizza ficou com o mestre.' }]],
  pedro: ['PAUTA ABERTA', [
    { palco: 'chefao', fig: [['pedro', 'parado', 160, 1], ['rangel', 'parado', 240, -1]], s: 'Pedro venceu e, em vez de pedir, perguntou: "E você, Rangel? Como é que você está?"' },
    { palco: 'praca', fig: [['pedro', 'vence', 130, 1], ['rangel', 'vence', 206, -1], ['barauna', 'apanha', 268, -1], ['viturino', 'vence', 330, -1]], s: 'Foram seis horas, onze cadeiras e vinte e três bolos de pote. O Rangel falou durante quatro.' },
    { palco: 'laje', fig: [['pedro', 'vence', 200, 1], ['lucas', 'vence', 134, 1], ['fernando', 'vence', 274, -1]], s: 'A Chama voltou por consenso. A ata tem quarenta páginas e uma regra só: trazer alguma coisa para dividir.' }]],
  viturino: ['PRIMEIRA CAMADA', [
    { palco: 'chefao', fig: [['viturino', 'gancho', 200, 1]], s: 'Viturino pediu à Chama uma impressão sem nenhuma falha. Ela pediu três dias e um rolo laranja.' },
    { palco: 'oficina', fig: [['viturino', 'vence', 130, 1], ['victor', 'vence', 232, -1], ['flavin', 'vence', 296, -1]], s: 'Saiu a laje inteira em miniatura, com churrasqueira, cadeira de plástico e trinta bonequinhos. O Victor só reclamou do queixo.' },
    { palco: 'laje', fig: [['viturino', 'parado', 160, 1], ['olvie', 'vence', 250, -1]], s: 'Toda sexta os bonequinhos amanhecem em lugares diferentes. Ninguém assume. O Olvie sorri.' }]],
  rangel: ['O GUARDIÃO', [
    { palco: 'chefao', fig: [['rangel', 'parado', 200, 1]], s: 'Rangel venceu todos e voltou para o trono. Em silêncio.' },
    { palco: 'chefao', fig: [['rangel', 'parado', 110, 1], ['kaioba', 'vence', 200, -1], ['victor', 'vence', 244, -1], ['gusta', 'vence', 288, -1], ['flavin', 'vence', 332, -1]], s: `Naquela noite ${CONVITES.comNome} pessoas bateram na porta do templo. Traziam carne, gelo e uma cadeira de plástico.` },
    { palco: 'laje', fig: [['rangel', 'vence', 200, 1], ['brayar', 'vence', 120, 1], ['gregolino', 'vence', 280, -1]], s: 'Ele devolveu a Chama para a churrasqueira e sentou na cadeira. Era mais confortável que o trono.' }]],
  rainer: ['TRABALHO FINAL', [
    { palco: 'jardim', fig: [['rainer', 'vence', 200, 1]], s: 'Rainer venceu a turma inteira. Depois puxou uma cadeira, serviu o café e corrigiu as provas em silêncio.' },
    { palco: 'laje', escuro: .3, fig: [['rainer', 'parado', 164, 1], ['rangel', 'parado', 244, -1]], s: 'A Chama sempre foi o fogareiro dele, aceso na primeira sexta por um aluno com fome. Ninguém nunca teve coragem de apagar.' },
    { palco: 'laje', fig: [['rainer', 'vence', 200, 1], ['gusta', 'vence', 116, 1], ['leaninho', 'vence', 262, -1], ['rangel', 'vence', 318, -1]], s: 'Na folha em branco ele escreveu uma nota só, para todo mundo: "Dez. Voltem na sexta."' }]],
};

const CREDITOS = [
  ['RESENHA FIGHTER', 'título'], ['Uma produção da galera da resenha'], [''],
  ['ELENCO', 'parte'], ...NORMAIS.map(n => [ELENCO[n].nome + ', ' + ELENCO[n].apelido]), [`e o convidado número ${CONVITES.quantos}`], [''],
  ['LUTADORES, IDEIAS E ZOEIRA', 'parte'], ['A galera da resenha'], [''],
  ['CÓDIGO, PALCOS, MÚSICA E SONS', 'parte'], ['A galera da resenha, com a ajuda do Claude'], [''],
  ['FONTES', 'parte'], ['Press Start 2P, de CodeMan38, com acentos refeitos'], ['Jersey 15, de Sarah Cadigan-Fried'], ['Bangers, de Vernon Adams'], [''],
  ['AGRADECIMENTOS', 'parte'], ['A quem trouxe a carne'], ['A quem trouxe o gelo'], ['A quem disse que ia trazer e não trouxe'], [''],
  ['Qualquer semelhança com amigos reais'], ['é totalmente proposital.'], [''], ['Nenhum dinossauro foi extinto'], ['durante a produção deste jogo.'], [''], ['OBRIGADO POR JOGAR!', 'título'],
];
