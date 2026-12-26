// =====================================================================
//  FALAS antes de cada luta. Cada linha é "quem: o que diz".
//  Pode editar à vontade: o jogo lê este texto do jeito que está.
//  A ordem dos nomes no título não importa ('victor gusta' vale para os dois lados).
//  Quando o lutador enfrenta ele mesmo, 1 é o da esquerda e 2 é o da direita.
// =====================================================================
const FALAS = {
// ---------- VICTOR
'victor gusta': `
victor: Gusta, faz três meses que você me deve uma visita na farmácia.
gusta: Se for por causa do pulmão, eu tô ótimo. Cof, cof.
victor: É por causa do remédio de gases. O bairro inteiro assinou o pedido.`,
'victor kaioba': `
kaioba: Peça, tira esses óculos. Tá de noite.
victor: O brilho não é do sol, Kaioba. É meu.
kaioba: Então eu apago com uma enterrada.`,
'victor marcelo': `
marcelo: Senha 47. Próximo!
victor: Marcelo, isso aqui é uma luta, não é a lotérica.
marcelo: Melhor ainda. Hoje o atendimento é no soco.`,
'victor flavin': `
flavin: Fui eu que te ensinei a ler bula, rapaz.
victor: E eu que te ensinei a mandar áudio, mestre. Estamos quites.
flavin: Quites, nada. Você ainda esconde a minha fórmula.`,
'victor leaninho': `
leaninho: Victor, o site da farmácia caiu de novo.
victor: Caiu porque foi VOCÊ que fez o site.
leaninho: Detalhe técnico. Bora resolver no soco, que é mais rápido.`,
'victor brayar': `
brayar: Essa cidade é pequena demais pra dois galãs, forasteiro.
victor: Concordo. Quer ajuda com a mala?
brayar: Quero ver se você saca tão rápido quanto fala.`,
'victor gregolino': `
gregolino: Sabia que o T-Rex tinha a mordida mais forte de todas?
victor: E sabia que eu vendo pomada pra mordida? Leve três, pague duas.
gregolino: Você vai precisar das três!`,
'victor crimson': `
crimson: Curioso. Um farmacêutico que pensa que é um astro.
victor: E um físico fantasiado de urubu. Tá tudo certo entre a gente.
crimson: Esta máscara filtra tolices. Com você, ela já está no limite.`,
'victor olvie': `
olvie: Tung. Tung. Tung.
victor: Opa, você também é da percussão? Então segura esse solo!
olvie: ...Tung.`,
'victor barauna': `
barauna: Amei as baquetas. Dá pra assar milho nelas?
victor: Nem pense. Elas já tocaram em três casamentos e um batizado.
barauna: Hoje tocam na sua derrota. Entrada franca.`,
'victor rangel': `
rangel: O astro chegou. Espero que saiba perder com elegância.
victor: Perder eu não sei. Elegância eu empresto.
rangel: A Chama não aceita plateia, Victor. Só pagamento.
victor: Então põe na conta do chefe.`,

// ---------- GUSTA
'gusta kaioba': `
kaioba: Gusta, lembra que você prometeu correr comigo?
gusta: Eu corri. Pro sofá.
kaioba: Então hoje o treino é você voando até a cesta.`,
'gusta marcelo': `
gusta: Marcelo, me empresta vinte conto?
marcelo: Preencha o formulário azul e volte em noventa dias.
gusta: Noventa dias? Eu não consigo segurar nem noventa segundos.`,
'gusta flavin': `
flavin: Meu filho, apague esse cigarro. Faz mal.
gusta: Relaxa, coroa. Eu equilibro: se não sai fumaça por cima, sai por baixo.
flavin: Vou ligar o hidrante.`,
'gusta leaninho': `
leaninho: Gusta, meu notebook tá com cheiro de cinzeiro desde sexta!
gusta: Mas agora ele tem ventilação.
leaninho: Você vai pagar cada tecla. No PIX!`,
'gusta brayar': `
brayar: Segui o teu rastro por três quarteirões, parceiro.
gusta: Pelas bitucas?
brayar: Pelo cheiro.`,
'gusta gregolino': `
gregolino: Foi um gás assim que acabou com os dinossauros!
gusta: Não foi um meteoro?
gregolino: Isso é o que eles QUEREM que você pense.`,
'gusta crimson': `
gusta: Doutor, tira uma dúvida: gás é matéria ou energia?
crimson: No seu caso, é arma de guerra.
crimson: Agora entendo por que esta máscara foi inventada.`,
'gusta olvie': `
olvie: Tung.
gusta: Foi você ou fui eu?
olvie: ...
gusta: Tá bom. Fui eu.`,
'gusta barauna': `
barauna: Some com esse cigarro, vai defumar o meu milho!
gusta: Milho defumado... Espera, isso é bom.
barauna: É bom mesmo. Droga. Luta logo antes que eu te contrate.`,
'gusta rangel': `
rangel: Você atravessou o meu templo só pela comida?
gusta: No convite dizia "comes e bebes".
rangel: Não dizia.
gusta: Então eu quero falar com o gerente.`,

// ---------- KAIOBA
'kaioba marcelo': `
kaioba: Marcelo, quanto tu quer pra sair da minha quadra?
marcelo: Depende. É pessoa física ou jurídica?
kaioba: É enterrada mesmo.`,
'kaioba flavin': `
flavin: No meu tempo se jogava basquete de calça comprida.
kaioba: No teu tempo a cesta era de vime, coroa.
flavin: E mesmo assim eu acertava mais do que você.`,
'kaioba leaninho': `
leaninho: Kaioba, calculei a tua mira: oitenta e sete por cento!
kaioba: E os outros treze?
leaninho: Acertam a minha cabeça. Toda vez.`,
'kaioba brayar': `
brayar: Isto é um duelo. Escolhe a arma, grandão.
kaioba: Bola de basquete.
brayar: ...Nessa eu não tinha pensado.`,
'kaioba gregolino': `
gregolino: Você é do tamanho de um Triceratops!
kaioba: Isso foi um elogio?
gregolino: O maior que eu tenho!`,
'kaioba crimson': `
crimson: Sua bola descreve uma parábola perfeita. Eu medi.
kaioba: E onde é que ela cai, doutor?
crimson: Pelos meus cálculos... aqui. Em mim. Que inconveniente.`,
'kaioba olvie': `
olvie: Rebato.
kaioba: Esporte errado, irmão. Aqui é na mão.
olvie: Tung. Rebato a mão.`,
'kaioba barauna': `
barauna: Se você encher a bola de milho, ela estoura sozinha no fim.
kaioba: E como é que eu jogo o segundo tempo?
barauna: Com manteiga.`,
'kaioba rangel': `
rangel: A sua quadra daria um belo estacionamento.
kaioba: Repete isso.
rangel: Com manobrista.
kaioba: Agora virou pessoal.`,

// ---------- MARCELO
'marcelo flavin': `
marcelo: Flavin, o senhor conseguiu se aposentar. Qual é o segredo?
flavin: Paciência, meu filho. E muito papel.
marcelo: Eu só tenho moeda. Vai na moeda mesmo.`,
'marcelo leaninho': `
leaninho: Marcelo, ninguém mais usa moeda. É tudo no PIX!
marcelo: PIX não dói quando acerta a testa.
leaninho: Espera só eu te mandar um.`,
'marcelo brayar': `
brayar: Ouvi dizer que tem ouro nessa bolsa.
marcelo: É troco. Cinco centavos. Duzentos quilos.
brayar: Já cruzei o deserto por menos.`,
'marcelo gregolino': `
gregolino: Quanto custa um ovo de dinossauro?
marcelo: No crédito ou no débito?
gregolino: Fiado!
marcelo: Fiado só amanhã. Hoje é moedada.`,
'marcelo crimson': `
crimson: O tempo é relativo, Marcelo.
marcelo: Fala isso pra quem tá na fila há trinta e cinco anos.
crimson: ...Bom argumento.`,
'marcelo olvie': `
marcelo: Nome completo, documento e comprovante de residência.
olvie: Tung.
marcelo: Com um "n" ou com dois?`,
'marcelo barauna': `
barauna: Troco três espigas por uma aposentadoria.
marcelo: Quatro. E sem palha.
barauna: Fechado. Mas só se você ganhar de mim.`,
'marcelo rangel': `
rangel: O seu pedido de aposentadoria está na minha mesa.
marcelo: Aprovado?
rangel: Indeferido.
marcelo: Então toma o meu recurso. São cinco dedos fechados.`,

// ---------- FLAVIN
'flavin leaninho': `
flavin: Menino, esse computador não pode molhar, não é?
leaninho: Por que o senhor pergunta isso com um frasco na mão?
flavin: Curiosidade de velho.`,
'flavin brayar': `
brayar: Senhor, esse ringue não é lugar pra descansar.
flavin: Quando você nasceu, garoto, eu já era lenda.
brayar: Tem o meu respeito. Só não tem desconto.`,
'flavin gregolino': `
gregolino: Flavin! Como era conviver com os dinossauros?
flavin: Muito engraçado.
gregolino: Eles eram ENGRAÇADOS?!`,
'flavin crimson': `
crimson: Alquimia. A avó da ciência.
flavin: Avó, não. Mais respeito: tia.
crimson: Vejamos se a família ainda tem força.`,
'flavin olvie': `
flavin: Rapaz, você está pálido. Quer um soro?
olvie: Tung, tung, tung.
flavin: Três doses, então. Todas de uma vez.`,
'flavin barauna': `
flavin: Milho demais prende o intestino, sabia?
barauna: E conselho demais prende a minha paciência.
flavin: Vou receitar umas boas maneiras.`,
'flavin rangel': `
flavin: Eu vi essa Chama acender pela primeira vez, Rangel.
rangel: Então o senhor sabe o que ela guarda.
flavin: Sei. E por isso não vou deixar você carregar isso sozinho.`,

// ---------- LEANINHO
'leaninho brayar': `
brayar: No meu mundo, duelo é ao pôr do sol.
leaninho: No meu é às três da manhã, com a internet caindo.
brayar: Que vida dura, parceiro.`,
'leaninho gregolino': `
gregolino: Leaninho, programa um dinossauro pra mim!
leaninho: Programei. Ele fugiu do servidor.
gregolino: ELE TÁ LIVRE?!`,
'leaninho crimson': `
crimson: O seu código viola três leis da física.
leaninho: Só três? Eu tô melhorando!
crimson: Vou testar a quarta com o punho.`,
'leaninho olvie': `
leaninho: Tá, que linguagem é essa que você fala?
olvie: Tung.
leaninho: Compilou. Não sei como, mas compilou.`,
'leaninho barauna': `
barauna: Seu notebook esquenta o bastante pra estourar pipoca?
leaninho: Com três abas abertas, sim.
barauna: Genial. Agora sai da frente que eu quero testar.`,
'leaninho rangel': `
leaninho: Rangel, tem um erro no sistema do torneio. O convite número ${CONVITES.numero}...
rangel: Você não devia ter aberto aquele arquivo.
leaninho: Eu não abri. Ele abriu sozinho.`,

// ---------- BRAYAR
'brayar gregolino': `
brayar: Já domei cavalo, touro e ônibus lotado.
gregolino: E dinossauro?
brayar: Hoje é a primeira vez.`,
'brayar crimson': `
crimson: Um laço é só uma corda que sonha em ser órbita.
brayar: Fala simples, doutor, que o cavalo não entendeu.
crimson: Simples: você vai cair.`,
'brayar olvie': `
brayar: Esse taco é madeira de lei, parceiro?
olvie: Tung.
brayar: Pena. Eu sou fora da lei.`,
'brayar barauna': `
barauna: Cowboy, cadê o cavalo?
brayar: Comeu o teu milho e não quer mais levantar.
barauna: O MEU MILHO? Agora é guerra.`,
'brayar rangel': `
brayar: Tem um cartaz com a tua cara, Rangel. A recompensa é boa.
rangel: Fui eu que mandei imprimir. Queria ver quem teria coragem.
brayar: Então paga à vista.`,

// ---------- GREGOLINO
'gregolino crimson': `
gregolino: Doutor, dá pra voltar no tempo com esse buraco negro?
crimson: Em teoria, sim. Por quê?
gregolino: VOU BUSCAR O MEU T-REX!`,
'gregolino olvie': `
gregolino: Bípede, alto e com uma clava. É uma espécie nova!
olvie: Tung.
gregolino: Olviessauro! Fui eu que descobri!`,
'gregolino barauna': `
barauna: Dinossauro comia milho?
gregolino: Não tinha milho naquela época.
barauna: Então tá explicado por que acabaram.`,
'gregolino rangel': `
gregolino: O calor da Chama é perfeito pra chocar o meu ovo!
rangel: Gregolino, esse ovo é de chocolate.
gregolino: RETIRA O QUE DISSE!`,

// ---------- CRIMSON
'crimson olvie': `
crimson: Existem coisas que a física não explica.
olvie: Tung, tung.
crimson: Duas. Acabei de anotar.`,
'crimson barauna': `
barauna: Tira a máscara, deixa eu ver o teu rosto.
crimson: Impossível. É ela que segura a pressão.
barauna: Igual à minha franja. Respeito.`,
'crimson rangel': `
crimson: A sua chama não consome oxigênio. Ela é outra coisa.
rangel: Cuidado com o que mede, doutor.
crimson: Tarde demais. O ponteiro já se mexeu.`,

// ---------- OLVIE E BARAUNA
'olvie barauna': `
barauna: Eu jogo o milho, você rebate. Pipoca a distância!
olvie: ...Tung?
barauna: Mas primeiro eu ganho de você.`,
'olvie rangel': `
rangel: Eu não me lembro de ter convidado você.
olvie: Ninguém lembra.
rangel: Espera. Você fala?
olvie: Tung.`,
'barauna rangel': `
barauna: Lava, trono, estandarte... você é mais dramático que eu.
rangel: É um templo. Tem que ser dramático.
barauna: E isto é uma espiga. Prepara a testa.`,

// ---------- BANDOLEIRO
'victor bandoleiro': `
bandoleiro: Fala, galera! Hoje eu resumo a luta do Peça em um minuto!
victor: Um minuto é pouco pra tanto talento.
bandoleiro: Relaxa. A sua derrota cabe em dez segundos.`,
'gusta bandoleiro': `
bandoleiro: Gusta, faz uma ponta no meu vídeo? Você cuida da névoa.
gusta: Tem cena de sofá?
bandoleiro: Tem cena de queda. Sem dublê.`,
'kaioba bandoleiro': `
kaioba: Tu resume filme de basquete também?
bandoleiro: Resumo: a bola entra, todo mundo grita, fim.
kaioba: Então resume essa enterrada aqui.`,
'marcelo bandoleiro': `
marcelo: Profissão?
bandoleiro: Resumo filmes na internet.
marcelo: Não tem esse código no formulário. Vou marcar "outros".`,
'flavin bandoleiro': `
flavin: No meu tempo, filme durava três horas e tinha intervalo.
bandoleiro: Hoje ninguém passa dos três segundos, mestre.
flavin: Então preste atenção. Vai ser rápido.`,
'leaninho bandoleiro': `
leaninho: Teu vídeo tá parado em noventa e nove por cento desde ontem.
bandoleiro: Foi você que arrumou a minha internet!
leaninho: Arrumei mesmo. Antes não chegava nem nos noventa.`,
'brayar bandoleiro': `
brayar: Com esse nome, você também é fora da lei?
bandoleiro: Eu só uso trecho curto. Tá tudo dentro da regra!
brayar: Foge, parceiro. Eu te dou dez segundos de vantagem.`,
'gregolino bandoleiro': `
gregolino: Grava um documentário sobre mim! "O Último Dinossauro"!
bandoleiro: Já tem final?
gregolino: TEM! EU GANHO!`,
'crimson bandoleiro': `
crimson: Um minuto de vídeo, três horas de edição. O tempo é relativo.
bandoleiro: Doutor, essa frase dá um ótimo corte.
crimson: O próximo corte vai ser no seu queixo.`,
'olvie bandoleiro': `
bandoleiro: Olvie, manda um recado pros inscritos!
olvie: Tung.
bandoleiro: Um milhão de visualizações. Eu não entendo mais nada.`,
'barauna bandoleiro': `
barauna: Esse ring light deixa a minha franja divina.
bandoleiro: Fica aí que eu vou gravar o antes e o depois.
barauna: Depois de quê?`,
'bandoleiro abneias': `
bandoleiro: Eu te faço um comercial em troca de dez dindins.
abneias: Da última vez tu filmou só a tua cara!
bandoleiro: E vendeu ou não vendeu?`,
'bandoleiro bumbum': `
bandoleiro: Hoje, no canal: trinta espetinhos em um minuto!
bumbum: Trinta é a entrada. Cadê o resto?
bandoleiro: O resto é o prêmio. Se você ganhar de mim.`,
'bandoleiro rangel': `
rangel: Desligue essa câmera. A Chama não é conteúdo.
bandoleiro: Com esse trono no fundo? É a minha melhor capa!
rangel: Então grave o próprio fim.
bandoleiro: Em um minuto?`,

// ---------- ABNEIAS
'victor abneias': `
abneias: Olha o dindin! Tem de cupuaçu, de graviola e de xarope.
victor: De xarope?
abneias: Especial pra farmacêutico. Toma na testa.`,
'gusta abneias': `
gusta: Abneias, põe mais um na conta.
abneias: Tua conta já deu a volta no caderno, Gusta!
gusta: Então abre um caderno novo.`,
'kaioba abneias': `
kaioba: Baixinho, tu alcança o fundo desse isopor?
abneias: Alcanço. E daqui a tua canela é um alvo enorme.
kaioba: Gostei da coragem. Vem.`,
'marcelo abneias': `
marcelo: Dois reais o dindin? Só tenho moeda de cinco centavos.
abneias: Quarenta moedas? Vai derreter antes de tu contar!
marcelo: Eu trabalho com fila. Tenho a tarde toda.`,
'flavin abneias': `
flavin: Gelo e açúcar. Os meus dentes já doem só de olhar.
abneias: Faço um sem açúcar pro senhor, vovô.
flavin: Vovô? Agora eu quero o com açúcar e uma revanche.`,
'leaninho abneias': `
leaninho: Aceita PIX no dindin?
abneias: Aceito, mas só entrego depois que cair.
leaninho: Caiu!
abneias: Ainda não. Mas já, já tu cai.`,
'brayar abneias': `
brayar: Tem ouro nesse isopor, garoto?
abneias: Melhor: rabanada quentinha de um lado, dindin do outro.
brayar: No deserto isso vale mais que ouro. Passa a caixa.`,
'gregolino abneias': `
gregolino: Tem dindin de dinossauro?
abneias: Tem. É o de limão, só que eu entrego gritando.
gregolino: ME DÁ DOIS!`,
'crimson abneias': `
crimson: A sua caixa desafia a termodinâmica. Nada derrete aí dentro.
abneias: É que eu não deixo ninguém ficar abrindo, doutor.
crimson: Preciso abrir. Pela ciência.`,
'olvie abneias': `
olvie: Tung.
abneias: De coco ou de maracujá?
olvie: Tung, tung.
abneias: Um de cada, então. São quatro reais.`,
'barauna abneias': `
barauna: Dindin de milho verde. Pensa nisso.
abneias: Já vendo. Acaba antes do meio-dia.
barauna: Então a gente é sócio ou inimigo?
abneias: Primeiro a luta. Depois o contrato.`,
'abneias bumbum': `
abneias: Três espetinhos e um dindin: combo dos brutos! A gente fica rico!
bumbum: Boa! E quem toma conta do estoque?
abneias: Eu. Porque tu COME o estoque.`,
'abneias rangel': `
abneias: Que forno é esse, Rangel? Olha o dindin geladinho!
rangel: Quem deixou um vendedor entrar no meu templo?
abneias: O porteiro. Paguei com duas rabanadas.
rangel: Duas? Ele me disse que foi uma.`,

// ---------- BUMBUM GULOSO
'victor bumbum': `
victor: Bumbum, a sua pressão subiu de novo.
bumbum: É que a carne ficou no ponto, doutor. Eu me emociono.
victor: Então respira fundo, que o remédio vai entrar rápido.`,
'gusta bumbum': `
gusta: Bumbum, tu é o meu herói. Tem com farofa?
bumbum: Tem. Mas quem pegar o último espetinho apanha.
gusta: Justo. E o penúltimo?`,
'kaioba bumbum': `
kaioba: Tu joga em que posição?
bumbum: Pivô. Ninguém me tira do garrafão.
kaioba: Baixinho no garrafão eu chamo de bola.`,
'marcelo bumbum': `
bumbum: Marcelo, aqui eu aceito até vale-refeição.
marcelo: Só com carimbo.
bumbum: O carimbo é a marca da grelha. Chega mais perto.`,
'flavin bumbum': `
flavin: Meu filho, carne três vezes ao dia?
bumbum: Que é isso, mestre! Às vezes são quatro.
flavin: Vou receitar uma alface.
bumbum: Aí já é covardia.`,
'leaninho bumbum': `
leaninho: Fiz um aplicativo pro teu churrasco! Só tem um defeito.
bumbum: Qual?
leaninho: Ele marca tudo como "bem passado".
bumbum: Agora tu mexeu com a minha honra.`,
'brayar bumbum': `
brayar: Esse boi aí tinha nome, parceiro?
bumbum: Tinha. Chamava Promoção de Sexta.
brayar: Descanse em paz, Promoção.`,
'gregolino bumbum': `
gregolino: Eu como carne CRUA, igual ao T-Rex!
bumbum: Não fala isso perto da minha grelha.
gregolino: CRUA!
bumbum: Chega! Hoje tu vai aprender o que é ao ponto!`,
'crimson bumbum': `
crimson: A sua brasa está a exatos trezentos e doze graus.
bumbum: Eu ponho a mão e grito. Dá o mesmo resultado.
crimson: Método rudimentar. E curiosamente preciso.`,
'olvie bumbum': `
bumbum: Esse taco dá uma lenha boa, hein?
olvie: ...
bumbum: Calma! Foi um elogio!
olvie: Tung.`,
'barauna bumbum': `
barauna: Milho na brasa com manteiga. Juntos a gente domina a rua.
bumbum: Fechou! E quem fica com a esquina?
barauna: Eu.
bumbum: Então não fechou.`,
'bumbum rangel': `
bumbum: Devolve a Chama, Rangel! A carne tá crua desde sexta!
rangel: Você veio lutar comigo por causa de um churrasco?
bumbum: Tem motivo mais bonito?
rangel: ...Não. Não tem.`,

// ---------- CONTRA SI MESMO
'victor victor': `
1: Finalmente um rival bonito.
2: Pena que só um pode ser o original.`,
'gusta gusta': `
1: Ei, esse sofá é meu.
2: O sofá é nosso. Literalmente.`,
'kaioba kaioba': `
1: Um contra um, meia quadra?
2: Só se a bola for minha.
1: Ela é. E é minha também.`,
'marcelo marcelo': `
1: O senhor já foi atendido.
2: Eu ERA o atendente!`,
'flavin flavin': `
1: Estou ficando velho. Já vejo dois de mim.
2: E nenhum dos dois achou os óculos.`,
'leaninho leaninho': `
1: Quem deu Ctrl C em mim?
2: Quem deu Ctrl V em MIM?`,
'brayar brayar': `
1: Essa cidade é pequena demais pra nós dois.
2: Era eu que ia falar isso.`,
'gregolino gregolino': `
1: ROOOAR!
2: ROOOOOAR!
1: Nossa. A gente é bom nisso.`,
'crimson crimson': `
1: Fascinante. O mesmo corpo em dois lugares.
2: Vamos eliminar um deles. Pela ciência.`,
'olvie olvie': `
1: Tung.
2: Tung, tung.
1: TUNG.`,
'barauna barauna': `
1: Amei o look.
2: Eu sei. Fui eu que montei.`,
'rangel rangel': `
1: Só existe um trono.
2: Então alguém vai ficar de pé. E não serei eu.`,
'bandoleiro bandoleiro': `
1: Fala, galera! Aqui é o...
2: Fala, galera! Aqui é o... Ei!
1: Quem deixou esse corte no meu vídeo?`,
'abneias abneias': `
1: Dindin dos Brutos, o original!
2: O original sou eu! Olha o isopor!
1: Esse isopor é MEU!`,
'bumbum bumbum': `
1: Quem comeu o último espetinho?
2: Fui eu.
1: Engraçado. Eu lembro de ter sido eu.`,
// ---------- TUNDIS
'victor tundis': `
tundis: Posso te desenhar? Fica parado um segundo.
victor: Só se for de perfil. É o meu lado bom.
tundis: O outro lado eu desenho depois da luta.`,
'gusta tundis': `
gusta: Tundis, quanto tá a paçoca?
tundis: Um real. Mas a tua conta já tá em trinta.
gusta: Então faz um desenho de mim pagando.`,
'kaioba tundis': `
kaioba: Altura tu tem. Quer entrar no meu time?
tundis: Valeu, mas a minha bola é no pé. E no papel.
kaioba: Então desenha aí como tu vai sair da quadra.`,
'marcelo tundis': `
marcelo: Vender paçoca exige alvará. Duas vias.
tundis: Tá aqui. Eu que desenhei o carimbo.
marcelo: ...Ficou melhor que o meu. Vai apanhar por isso.`,
'flavin tundis': `
flavin: Você desenhou na minha prova inteira.
tundis: Mas acertei o desenho da molécula, professor!
flavin: Acertou. E tirou seis. Vamos discutir a nota.`,
'leaninho tundis': `
leaninho: Faz a arte do meu jogo? Pago em experiência.
tundis: Aceito PIX, dinheiro e até fiado. Experiência, não.
leaninho: Então vale a skin do perdedor.`,
'brayar tundis': `
brayar: Foi você que desenhou o meu cartaz de PROCURA-SE?
tundis: Fui eu. Caprichei no bigode.
brayar: Eu não tenho bigode, forasteiro.`,
'gregolino tundis': `
gregolino: Desenha um tiranossauro pra mim? Com oito dentes a mais!
tundis: Desenho. Só que ele sai do papel e vai atrás de você.
gregolino: MELHOR DIA DA MINHA VIDA!`,
'crimson tundis': `
crimson: Um desenho em duas dimensões não pode ferir ninguém.
tundis: Fala isso pro monstro que eu rabisquei na página nove.
crimson: Interessante. Abra na página nove.`,
'olvie tundis': `
tundis: Olvie, segura essa paçoca pra mim?
olvie: Tung.
tundis: Era pra segurar, não pra rebater!`,
'barauna tundis': `
barauna: Me desenha chorando na chuva? É pra capa do meu disco.
tundis: Desenho. Só preciso te ver chorando primeiro.
barauna: Vem tentar.`,
'bandoleiro tundis': `
bandoleiro: Faz a capa do meu vídeo? Bem chamativa!
tundis: Faço. Tu de boca aberta e uma seta vermelha.
bandoleiro: Perfeito! E você no chão, no fundo.`,
'abneias tundis': `
abneias: Paçoca com dindin. Já pensou? A gente fica rico!
tundis: E quem ia vender onde?
abneias: Quem ganhar escolhe a calçada.`,
'bumbum tundis': `
bumbum: Vascaíno no meu churrasco paga dobrado.
tundis: E palmeirense na minha banca leva paçoca esfarelada.
bumbum: Quem perder lava a grelha!`,
'tundis vitinho': `
vitinho: Tundis, me desenhou na aula de novo?
tundis: Desenhei. Mas o teu golpe não coube na folha.
vitinho: Nem vai caber na arena.`,
'tundis rangel': `
rangel: Dizem que você me retratou com chifres.
tundis: Eram as chamas do trono. O ângulo não ajudou.
rangel: Então eu corrijo a sua perspectiva.`,
'tundis tundis': `
1: Esse traço é meu.
2: Não. O teu é o rascunho.
1: Então passa a borracha pra cá.`,

// ---------- VITINHO
'victor vitinho': `
victor: Alongou antes? Vai precisar.
vitinho: Professor, eu sou o alongamento.
victor: Boa. Vou anotar essa na receita.`,
'gusta vitinho': `
gusta: Vitinho, alcança o controle ali? Tô deitado.
vitinho: Alcanço daqui. Quer que eu troque de canal também?
gusta: Tu é o melhor amigo que um sofá já teve.`,
'kaioba vitinho': `
kaioba: Elástico desse jeito, tu enterra da linha de três!
vitinho: Enterro do estacionamento, se tu deixar.
kaioba: Nem brinca com essa palavra. Bora!`,
'marcelo vitinho': `
marcelo: Volte para a fila, por favor.
vitinho: Eu tô na fila. Só a mão que já chegou no guichê.
marcelo: Trinta e cinco anos e nunca vi esse golpe.`,
'flavin vitinho': `
flavin: Elástico que estica demais perde a força, meu filho.
vitinho: Isso é de uma aula sua, professor?
flavin: É de uma calça minha. Vamos começar.`,
'leaninho vitinho': `
leaninho: Teu golpe atravessa a tela inteira. Isso é bug!
vitinho: É recurso, Leaninho. Lê o manual.
leaninho: Vou abrir um chamado. Na sua cara.`,
'brayar vitinho': `
brayar: Eu laço qualquer coisa que corre, parceiro.
vitinho: E coisa que estica?
brayar: ...Nunca pensei nisso. Vamos descobrir.`,
'gregolino vitinho': `
gregolino: Você estica igual pescoço de braquiossauro!
vitinho: Isso é elogio?
gregolino: É O MAIOR ELOGIO QUE EXISTE!`,
'crimson vitinho': `
crimson: Toda mola volta ao ponto de repouso. É a lei.
vitinho: O senhor já viu uma mola com raiva, professor?
crimson: Ainda não. Vou precisar de uma amostra.`,
'olvie vitinho': `
vitinho: Olvie, hoje eu rebato antes de você!
olvie: Tung?
vitinho: Boing.`,
'barauna vitinho': `
barauna: Meu milho estoura. E você?
vitinho: Eu vou, volto e ainda levo a pipoca.
barauna: Tira a mão daí!`,
'bandoleiro vitinho': `
bandoleiro: Faz aquele golpe de novo? Não coube no vídeo.
vitinho: Afasta a câmera. Mais. Mais um pouco.
bandoleiro: Já tô na outra rua, Vitinho!`,
'abneias vitinho': `
abneias: Olha o dindin! Estica, puxa e não arrebenta!
vitinho: Tu tá vendendo dindin ou tá falando de mim?
abneias: Os dois aguentam calor. Vamos ver a pancada.`,
'bumbum vitinho': `
bumbum: Vitinho, vira a carne pra mim?
vitinho: Já virei. E já provei. Tá faltando sal.
bumbum: Tu tava na sala de aula!`,
'vitinho rangel': `
rangel: Muitos tentaram alcançar a Chama. Todos caíram na lava.
vitinho: É que eles tinham que pular.
rangel: ...Guardas, afastem o trono da parede.`,
'vitinho vitinho': `
1: Se eu te puxar, quem volta primeiro?
2: Testa.
1: Três, dois, um...`,

// ---------- NADIA
'victor nadia': `
victor: Óculos bonitos. Quase tanto quanto os meus.
nadia: Os meus são de grau. Eu enxergo o golpe chegando.
victor: Enxergar é fácil. Quero ver devolver.`,
'gusta nadia': `
gusta: Nadia, me empresta o colchonete do treino?
nadia: É pra cair em cima dele, não pra morar.
gusta: Cair eu já sei. Falta só o colchonete.`,
'kaioba nadia': `
kaioba: Quadra é de basquete. Pode enrolar essa rede.
nadia: Meia quadra pra cada um. Quem ganhar fica com o sábado.
kaioba: Apostado. E eu não perco sábado.`,
'marcelo nadia': `
marcelo: Pisar na linha dá multa.
nadia: Que linha? Isso aqui é a calçada!
marcelo: A que eu acabei de riscar. Em duas vias.`,
'flavin nadia': `
flavin: No meu tempo a gente jogava vôlei de sapato social.
nadia: E ganhava, professor?
flavin: Ganhava uma dor nas costas. Saque logo, minha filha.`,
'leaninho nadia': `
leaninho: Fiz um aplicativo que calcula o teu saque.
nadia: E o que ele diz?
leaninho: "Erro: saia da frente."`,
'brayar nadia': `
brayar: Já domei touro, cavalo e bicicleta sem freio.
nadia: E leoa?
brayar: ...Moça, eu vou devagarinho.`,
'gregolino nadia': `
gregolino: Leão é legal, mas perde feio pra um alossauro!
nadia: Alossauro tá extinto. Eu tenho treino amanhã às seis.
gregolino: Retira o que disse do alossauro!`,
'crimson nadia': `
crimson: O seu saque ignora a resistência do ar. Quero entender.
nadia: É raiva, professor. Raiva e ombro.
crimson: Raiva não tem unidade de medida. Ainda.`,
'olvie nadia': `
nadia: Olvie, taco não vale no vôlei!
olvie: Tung.
nadia: Tá, um ponto. Mas só um!`,
'barauna nadia': `
barauna: Tu grita a cada ponto. Eu choro a cada refrão.
nadia: A gente devia formar uma banda.
barauna: Primeiro a surra. Depois o ensaio.`,
'bandoleiro nadia': `
bandoleiro: Vou gravar o teu saque em câmera lenta!
nadia: Pode gravar. Só não fica na frente da bola.
bandoleiro: E eu tô na frente ou atrás?`,
'abneias nadia': `
abneias: Dindin pra atleta! Esse aqui é de isotônico!
nadia: Isso existe, Abneias?
abneias: Passou a existir agora. Dois reais.`,
'bumbum nadia': `
bumbum: Atleta tem que comer carne! Senta aí!
nadia: Depois do jogo, Bumbum. Barriga cheia não salta.
bumbum: Eu salto! ...Uma vez por dia.`,
'nadia tundis': `
nadia: Tundis, desenhou a minha jogada?
tundis: Desenhei. Em todos os quadrinhos alguém apanha.
nadia: Perfeito. Fica na pose do último.`,
'nadia vitinho': `
vitinho: Se eu jogar no teu time, ninguém passa do bloqueio.
nadia: Contigo no bloqueio, nem avião passa!
vitinho: Então vamos testar. Saca aí.`,
'nadia rangel': `
rangel: No meu templo quem ruge sou eu.
nadia: Engraçado. O sobrenome Leão é meu.
rangel: ...Bom ponto. Saque.`,
'nadia nadia': `
1: Minha!
2: Minha!
1: Decide logo, que a bola tá caindo!`,

// ---------- MARCOS
'victor marcos': `
victor: Brilho na camisa? Gostei. Quase chega no meu.
marcos: Querido, o meu brilho tem coreografia.
victor: Então dança. Eu faço a bateria.`,
'gusta marcos': `
gusta: Aponta esse leque pra cá, que tá um calor.
marcos: O leque é pro calor. Pro cheiro eu preciso de um ventilador.
gusta: Já que tocou no assunto... prende a respiração.`,
'kaioba marcos': `
kaioba: O show do intervalo é contigo?
marcos: O show é meu. O intervalo é o teu jogo.
kaioba: Essa eu vou deixar passar. Só essa.`,
'marcelo marcos': `
marcelo: Show em área pública exige autorização.
marcos: Tá aqui, com a minha assinatura: um autógrafo.
marcelo: ...Vale. Próximo da fila: o soco.`,
'flavin marcos': `
flavin: No meu tempo, leque era coisa de ópera.
marcos: Então o senhor entende de espetáculo, professor!
flavin: Entendo de final trágico. Vamos ao último ato.`,
'leaninho marcos': `
leaninho: O ingresso do show esgotou em dois segundos. Foi bug?
marcos: Foi talento. O teu site é que caiu no terceiro.
leaninho: Caiu de emoção. Bora!`,
'brayar marcos': `
brayar: Esse abanador aí é arma, parceiro?
marcos: É leque. Fechado dói, aberto humilha.
brayar: Prefiro o touro.`,
'gregolino marcos': `
gregolino: Abre o leque de novo! Parece placa de estegossauro!
marcos: E estegossauro tinha presença de palco?
gregolino: TINHA CINCO TONELADAS DE PRESENÇA!`,
'crimson marcos': `
crimson: Uma nota aguda pode quebrar uma taça. É física.
marcos: E pode quebrar um físico? Pergunta de fã.
crimson: Hipótese interessante. Cante.`,
'olvie marcos': `
marcos: Olvie, faz a batida que eu faço o refrão!
olvie: Tung, tung, tung.
marcos: Gente, ele tem ritmo!`,
'barauna marcos': `
barauna: Música boa é música triste.
marcos: Dá pra chorar dançando. É o melhor dos dois mundos.
barauna: ...Me passa essa playlist.`,
'bandoleiro marcos': `
bandoleiro: Faz a entrada de novo? A câmera não pegou.
marcos: A primeira foi de graça. A segunda tem cachê.
bandoleiro: Pago em curtidas!`,
'abneias marcos': `
abneias: Com esse calor, leque e dindin. A dupla perfeita!
marcos: Eu abano, você vende. Meio a meio?
abneias: Meio a meio? Vamos resolver isso no braço.`,
'bumbum marcos': `
bumbum: Abana a churrasqueira aqui, rapidinho!
marcos: Este leque já abanou camarim, Bumbum. Carvão, não.
bumbum: Perdeu a picanha!`,
'marcos tundis': `
tundis: Desenhei você no palco. O que achou?
marcos: Lindo! Faltou gelo-seco, vento e uns cem bailarinos.
tundis: A folha é A4, Marcos.`,
'marcos vitinho': `
vitinho: Faz vento pra esse lado, que eu ganho distância.
marcos: Vira meu bailarino! Nesse abraço cabe a plateia.
vitinho: Primeiro eu te derrubo. Depois a gente ensaia.`,
'nadia marcos': `
marcos: Amiga, hoje eu não torço por você. Luto.
nadia: Trouxe o leque? Então vai ventar contra.
marcos: Vento contra é o meu figurino.`,
'marcos rangel': `
rangel: Smoking. Elegância. Silêncio. Aprenda.
marcos: Smoking eu respeito. Silêncio, jamais.
rangel: Então cante enquanto pode.`,
'marcos marcos': `
1: Só cabe uma estrela neste palco.
2: Concordo. Obrigado por vir me assistir.
1: Trá!`,

// ---------- RICKY
'victor ricky': `
victor: Fala alguma coisa, rapaz. A plateia tá esperando.
ricky: ...
victor: Que presença! Quase perdi a fala.`,
'gusta ricky': `
gusta: Ricky, me resume esse mangá aí?
ricky: São cento e doze volumes.
gusta: Então bora lutar, que cansa menos.`,
'kaioba ricky': `
kaioba: Tu lê tanto mangá de esporte. Cadê o arremesso?
ricky: Tô no arco do treino. São quarenta capítulos.
kaioba: Eu te pulo direto pra final.`,
'marcelo ricky': `
marcelo: Livro emprestado tem prazo de devolução.
ricky: Esse aqui é meu. Tá até plastificado.
marcelo: Plastificado... Enfim, alguém de respeito.`,
'flavin ricky': `
flavin: Esse livro está de trás para a frente, meu filho.
ricky: É assim que se lê, professor.
flavin: Igual à minha letra, então. Vamos lá.`,
'leaninho ricky': `
leaninho: Baixei a coleção inteira. Três terabytes.
ricky: O meu é de papel. Não trava.
leaninho: Isso foi pessoal.`,
'brayar ricky': `
brayar: Você também veio do interior, parceiro?
ricky: Vim. Lá o ônibus passava às terças.
brayar: Luxo! O meu era um jumento.`,
'gregolino ricky': `
gregolino: Tem mangá de dinossauro?
ricky: Tem. Vinte e seis volumes.
gregolino: SE EU GANHAR, VOCÊ ME EMPRESTA!`,
'crimson ricky': `
crimson: Nesse livro, um soco destrói uma montanha. Absurdo.
ricky: O senhor abre buraco negro com a mão, professor.
crimson: Com a mão e com cálculo.`,
'olvie ricky': `
ricky: ...
olvie: ...
ricky: Melhor conversa do dia.`,
'barauna ricky': `
barauna: Trouxe pipoca pra maratona de hoje.
ricky: Quem ganhar escolhe o anime.
barauna: Então prepara o lencinho. Vai ser o triste.`,
'bandoleiro ricky': `
bandoleiro: Resumo doze temporadas em um minuto. Quer ver?
ricky: Você pulou o desenvolvimento do personagem.
bandoleiro: Que personagem?`,
'abneias ricky': `
abneias: Dindin com capa de mangá! Edição de colecionador!
ricky: ...Tem de todos os personagens?
abneias: Tem! Se tu ganhar, leva o brilhante.`,
'bumbum ricky': `
bumbum: Come um espetinho, menino! Tá magrinho!
ricky: Só não pinga molho no volume um.
bumbum: ...Pingou.`,
'ricky tundis': `
ricky: Eu escrevo, você desenha. Já pensei em tudo.
tundis: Quantas páginas?
ricky: Nove mil. Mas o primeiro capítulo é essa luta.`,
'ricky vitinho': `
ricky: Já li uns dez personagens que esticam.
vitinho: E algum deles fazia isso na fila da cantina?
ricky: ...Não. Você é melhor.`,
'nadia ricky': `
nadia: Ricky, tu nunca grita "minha" no jogo. Por isso a bola cai!
ricky: Eu pensei "minha". Bem alto.
nadia: Então pensa em desviar. Bem rápido.`,
'marcos ricky': `
marcos: Ricky, sobe no palco! Só uma música!
ricky: Fico melhor na plateia. Na última fileira. Do lado de fora.
marcos: Então eu levo o show até você.`,
'ricky rangel': `
rangel: Você fala pouco. Aprecio isso.
ricky: Todo vilão elogia antes do golpe. Capítulo doze.
rangel: E o que acontece no treze?`,
'ricky ricky': `
1: Arco do clone. Eu sabia.
2: Clássico. O original sempre ganha.
1: E quem disse que o original é você?`,

// ---------- TYLER
'tyler victor': `
victor: Tyler, o relatório da aula prática é pra sexta.
tyler: Entreguei em verso, professor. Com borda preta e tudo.
victor: Eu li. Chorei na parte da dipirona.`,
'tyler gusta': `
gusta: Você tá de preto nesse calor de quarenta graus?
tyler: O calor é passageiro. O estilo é eterno.
gusta: Eu suei só de ouvir.`,
'tyler kaioba': `
kaioba: Quer entrar pro time? Falta gente no rebote.
tyler: Só jogo depois do pôr do sol.
kaioba: Fechado. A quadra tem refletor.`,
'tyler marcelo': `
marcelo: Profissão?
tyler: Retratista de fauno.
marcelo: ...Vou marcar "outros".`,
'tyler flavin': `
flavin: Você desenhou um bode na minha prova de novo?
tyler: É um fauno, professor. Ele é a resposta da cinco.
flavin: E tava certa. Isso é que me assusta.`,
'tyler leaninho': `
leaninho: Posso usar o teu fauno de mascote no meu jogo?
tyler: Ele não aceita ordens. Nem de controle.
leaninho: Perfeito. O meu jogo também não obedece.`,
'tyler brayar': `
brayar: Esse bicho chifrudo anda contigo?
tyler: A gente anda junto. Ele não tem dono.
brayar: Respeito. Meu cavalo diz a mesma coisa.`,
'tyler gregolino': `
gregolino: Seu bicho tem chifre! O meu tem dentão!
tyler: O meu toca flauta em noite de lua.
gregolino: ...Tá, o seu ganhou.`,
'tyler crimson': `
crimson: Bela coleção de sombras. Qual é a fonte de luz?
tyler: Nenhuma.
crimson: Isso viola três leis da física. Gostei.`,
'tyler olvie': `
olvie: Tung.
tyler: Três da manhã. A melhor hora pra desenhar.
olvie: ...Tung, tung.
tyler: Isso. Não se mexe.`,
'tyler barauna': `
barauna: Meu delineador é mais preto que o teu.
tyler: O meu é nanquim. Não sai nem com choro.
barauna: ...Onde vende?`,
'tyler bandoleiro': `
bandoleiro: Me dá um minuto de terror pro canal?
tyler: Terror não se resume. Terror se espera.
bandoleiro: Vou cortar essa pausa na edição.`,
'tyler abneias': `
abneias: Tem dindin de amora! Deixa a língua roxa!
tyler: Roxa quanto?
abneias: Roxa meia-noite.
tyler: Me vê dois.`,
'tyler bumbum': `
bumbum: Espetinho de queijo, de frango ou de carne?
tyler: O mais tostado que tiver. Quase carvão.
bumbum: Até que enfim alguém que leva o que queimou!`,
'tyler tundis': `
tundis: Nanquim? Que coragem. Não tem como apagar.
tyler: Erro também é traço.
tundis: Vou escrever essa na parede da cantina.`,
'tyler vitinho': `
vitinho: Me desenha? Prometo ficar parado.
tyler: Você já saiu da folha duas vezes.
vitinho: Foi alongamento. Vai, agora tá valendo.`,
'tyler nadia': `
nadia: Seu olho tá fechado ou é maquiagem?
tyler: É maquiagem. Eu tô vendo a bola.
nadia: Então defende essa.`,
'tyler marcos': `
marcos: Preto com preto? Ousado. Falta um brilho.
tyler: O brilho fica por dentro.
marcos: Ai, que frase. Posso usar no show?`,
'tyler ricky': `
ricky: Seu traço parece mangá de terror.
tyler: Valeu. O seu silêncio também.
ricky: ...Valeu.`,
'tyler isa': `
isa: Trouxe vela, trouxe giz e trouxe bolo.
tyler: E eu trouxe os faunos. Eles querem o bolo.
isa: Quem ganhar corta a primeira fatia.`,
'tyler elenita': `
elenita: Achei uma sala secreta atrás da biblioteca!
tyler: Eu sei. Fui eu que desenhei a porta.
elenita: Então me devolve o mapa.`,
'tyler karen': `
karen: Com essa pose você já entra na abertura do anime!
tyler: Fazendo qual papel?
karen: O mistério no telhado, claro!
tyler: Aceito.`,
'tyler gui': `
gui: Entrega pra Tyler: três potes de tinta preta.
tyler: Eram quatro.
gui: Um vazou. Agora a moto tem chifre.`,
'tyler rangel': `
rangel: Quem autorizou esse quadro meu no salão?
tyler: Ninguém. Mas ficou bom.
rangel: ...Ficou. Só não entendi os chifres.`,
'tyler rainer': `
rainer: Tyler, programar também é desenhar. Só muda a tinta.
tyler: E tem algum fauno no seu código, professor?
rainer: Tem um bode amarrado na linha quarenta. Ninguém mexe nele.`,
'tyler tyler': `
1: Meu reflexo saiu do espelho antes da hora.
2: O reflexo é você. Eu tenho sombra.
1: Perfeito. Fica aí que eu te desenho.`,

// ---------- ISA
'isa victor': `
victor: Isa, poção não conta como aula de manipulação.
isa: Conta se curar, professor.
victor: ...Traz duas. Uma é pras minhas costas.`,
'isa gusta': `
gusta: Esse caldeirão aí é sopa?
isa: Encosta a colher e vira sapo.
gusta: Tá, mas tem batata?`,
'isa kaioba': `
isa: As cartas disseram que você perde no último segundo.
kaioba: As cartas nunca me viram arremessar.
isa: Viram, sim. Bateu no aro.`,
'isa marcelo': `
marcelo: Bruxa não aparece na lista de profissões.
isa: Eu tenho oitocentos anos de contribuição.
marcelo: ...Senta. Vamos ver isso com calma.`,
'isa flavin': `
flavin: Essa erva aí eu já usava antes de você nascer.
isa: Então o senhor também é bruxo, professor?
flavin: Sou farmacêutico. Dá no mesmo, com mais papelada.`,
'isa leaninho': `
leaninho: Tem feitiço pra computador lento?
isa: Tem. Chama "fechar as abas".
leaninho: Magia proibida. Prefiro lutar.`,
'isa brayar': `
brayar: Moça, sabe se hoje tem lua cheia?
isa: Tem a hora que eu mandar.
brayar: Então avisa antes. O cavalo se assusta.`,
'isa gregolino': `
gregolino: Você consegue trazer os dinossauros de volta?
isa: Consigo um lagarto grande e muito mal-humorado.
gregolino: ACEITO!`,
'isa crimson': `
crimson: Magia é só ciência que ninguém revisou.
isa: E ciência é magia sem chapéu.
crimson: ...O chapéu ajuda?
isa: Muito.`,
'isa olvie': `
olvie: Tung.
isa: Perguntei de você pros espíritos. Eles saíram correndo.
olvie: ...Boa noite.`,
'isa barauna': `
barauna: Tem poção pra coração partido?
isa: Tem. É chocolate quente com pipoca.
barauna: Nossa. Você é muito boa nisso.`,
'isa bandoleiro': `
bandoleiro: Faz o truque de novo? A câmera não pegou.
isa: Não é truque. E ela não pegou porque não quis.
bandoleiro: Ela quem?!`,
'isa abneias': `
abneias: Dindin de maracujá, moça! Acalma até alma penada!
isa: Separa seis. Tem umas lá em casa precisando.
abneias: Seis dindins ou seis almas?`,
'isa bumbum': `
bumbum: Que cheiro bom! O que tem nesse caldeirão?
isa: Alho, louro, sal grosso...
bumbum: Isso é tempero de costela!
isa: Até bruxa tem domingo.`,
'isa tundis': `
tundis: Esse círculo você faz à mão livre?
isa: Faço. Se sair torto, vem o espírito errado.
tundis: E eu reclamando da minha borracha.`,
'isa vitinho': `
isa: Falta um ingrediente, lá no alto da estante...
vitinho: Já peguei. E peguei o glitter também.
isa: Eu não tinha pedido o glitter. Mas agora quero.`,
'isa nadia': `
isa: Seus olhos mudam de cor com a lua, sabia?
nadia: Só mudam quando a bola vai pra fora.
isa: Então hoje vão mudar bastante.`,
'isa marcos': `
marcos: Adorei a capa. Ela gira?
isa: Gira. E solta faísca.
marcos: Eu PRECISO dessa capa.`,
'isa ricky': `
ricky: Você é a personagem que sabe o final desde o começo?
isa: Sou. E o seu é bom.
ricky: ...Isso foi spoiler.`,
'isa elenita': `
elenita: Isa, tô com pouca vida. Tem poção?
isa: Vermelha, azul ou de banana?
elenita: A de banana cura quanto?
isa: Cura tudo, menos orgulho.`,
'isa karen': `
karen: Chapéu de bruxa muda qualquer cena!
isa: E calça listrada hipnotiza metade da plateia.
karen: A gente dava um musical!`,
'isa gui': `
gui: Entrega pra Isa. Aqui diz "asa de morcego".
isa: É chá. Os nomes é que são dramáticos.
gui: Ufa. A caixa tava se mexendo.`,
'isa rangel': `
isa: A sua porta dos fundos tem um cheiro diferente, Rangel.
rangel: Não fale dessa porta.
isa: É café. Monstro não passa café.`,
'isa rainer': `
rainer: As suas poções seguem um passo a passo. Isso é um algoritmo.
isa: E o seu café, professor? É o quê?
rainer: Sagrado.`,
'isa isa': `
1: Eu sabia que a lua ia me responder.
2: Eu só vim buscar o chapéu que você me deve.
1: Então vem buscar.`,

// ---------- ELENITA
'elenita victor': `
victor: Elenita, você faltou na aula de segunda.
elenita: Eu tava presa num chefe opcional, professor.
victor: Opcional era o chefe. A aula, não.`,
'elenita gusta': `
elenita: Você bloqueou o corredor. É algum tipo de guardião?
gusta: Eu só sentei.
elenita: Todo guardião diz isso.`,
'elenita kaioba': `
kaioba: Bom pulo. De onde veio esse segundo?
elenita: Achei num baú atrás da cachoeira.
kaioba: Amanhã eu olho atrás da quadra.`,
'elenita marcelo': `
marcelo: Faltou um documento.
elenita: Qual? Eu já limpei o mapa inteiro!
marcelo: Ficou na primeira sala. Volta lá.`,
'elenita flavin': `
flavin: No meu tempo, videogame vinha com manual.
elenita: E tinha dica boa?
flavin: Tinha. "Não desista." Vale até hoje.`,
'elenita leaninho': `
leaninho: Achou algum bug no meu jogo?
elenita: Atravessei a parede e cheguei no final.
leaninho: Isso não é bug. É atalho.`,
'elenita brayar': `
brayar: Tá perdida, moça? Esse deserto engana.
elenita: Perdida, não. Tô completando o mapa.
brayar: Então marca aí: aqui tem encrenca.`,
'elenita gregolino': `
elenita: Um chefe com cauda! Qual é o ponto fraco?
gregolino: Cócega na barriga! ...Ops.
elenita: Obrigada pela dica.`,
'elenita crimson': `
crimson: Pulo duplo é impossível. Não há onde apoiar o pé.
elenita: Eu apoio na teimosia.
crimson: Força não catalogada. Repita, por favor.`,
'elenita olvie': `
elenita: Toda fase tem um que aparece do nada no escuro.
olvie: Tung.
elenita: E é sempre o mais difícil.`,
'elenita barauna': `
barauna: A sua jornada é solitária, né?
elenita: Mas tem trilha sonora boa. Compensa.
barauna: Nossa. Isso foi muito profundo.`,
'elenita bandoleiro': `
bandoleiro: Cem por cento do mapa em quantas horas?
elenita: Quarenta e duas.
bandoleiro: Vou resumir em um minuto. Desculpa.`,
'elenita abneias': `
elenita: Seu dindin recupera vida ou energia?
abneias: Recupera a vontade de viver, prima.
elenita: Então eu guardo pra luta do chefe.`,
'elenita bumbum': `
bumbum: Você achou carne DENTRO DA PAREDE?
elenita: Todo castelo tem. Enche a vida toda.
bumbum: Moça, larga isso e vem comer um espetinho.`,
'elenita tundis': `
tundis: Te desenhei um mapa. Com atalho e tudo.
elenita: Esse xis vermelho é o tesouro?
tundis: É a barraca da paçoca.`,
'elenita vitinho': `
elenita: Você alcança a plataforma sem pular?
vitinho: Alcanço. E ainda volto com lanche.
elenita: Habilidade lendária. Onde é que desbloqueia?`,
'elenita nadia': `
nadia: Você só joga sozinha? Vôlei são seis!
elenita: No meu jogo também. Cinco são chefes.
nadia: Gostei. Saca aí.`,
'elenita marcos': `
marcos: Essas asas são figurino ou são suas?
elenita: Ganhei depois do terceiro chefe.
marcos: E eu aqui pagando costureira.`,
'elenita ricky': `
ricky: Você salvou antes de entrar aqui?
elenita: Sempre.
ricky: ...Eu também.`,
'elenita karen': `
karen: Luta contra chefe pede música de abertura!
elenita: Pede silêncio. Depois, coral.
karen: Coral! Como é que eu não pensei no coral?`,
'elenita gui': `
gui: Elenita? O endereço diz "sala depois do abismo".
elenita: E você conseguiu chegar até aqui?!
gui: Peguei o elevador.`,
'elenita rangel': `
elenita: Templo, lava, trono... só falta a segunda forma.
rangel: Quem lhe contou da segunda forma?
elenita: Sempre tem.`,
'elenita rainer': `
rainer: Você explorou todas as salas. Menos uma: a de aula.
elenita: Tinha item lá, professor?
rainer: Dois pontos na média.`,
'elenita elenita': `
1: Chefe espelho. Eu sabia que ia ter um.
2: O truque é esperar o outro pular primeiro.
1: ...Você também tá esperando, né?`,

// ---------- KAREN
'karen victor': `
karen: Respeitável público! Com vocês, o dono da farmácia!
victor: Sem as luzes eu não entro, Karen.
karen: Acende tudo aí! O homem é exigente!`,
'karen gusta': `
gusta: No circo tem pipoca de graça?
karen: Só pra quem é atração.
gusta: Então eu sou o homem que nunca levanta.`,
'karen kaioba': `
kaioba: Essa calça dá pra ver do outro lado da quadra.
karen: É a intenção! Ninguém nunca me perdeu de vista.
kaioba: No passe longo isso ajuda.`,
'karen marcelo': `
marcelo: Alvará de circo, de espetáculo ou de trapézio?
karen: Dos três! E um pro leão de pelúcia.
marcelo: O leão precisa vir pessoalmente.`,
'karen flavin': `
flavin: Essa sua guardiã toma algum remédio?
karen: Só aplauso, professor. Três vezes ao dia.
flavin: Boa posologia.`,
'karen leaninho': `
leaninho: Maratona de anime lá em casa. Quem leva o lanche?
karen: Quem perder essa luta!
leaninho: Então já vai fazendo a lista.`,
'karen brayar': `
brayar: Já montei em tudo, moça. Menos em monociclo.
karen: No meu picadeiro tem dois. Um é do seu cavalo.
brayar: ...Ele aceitou?`,
'karen gregolino': `
karen: Falta um número novo: o dinossauro equilibrista!
gregolino: Em cima da bola ou embaixo?
karen: EM CIMA! Quem falou em embaixo?!`,
'karen crimson': `
crimson: A sua guardiã não aparece nos meus instrumentos.
karen: Ela só aparece pra quem tem presença.
crimson: Anotado: "comprar presença".`,
'karen olvie': `
karen: E agora, no escuro, o momento mais tenso do show!
olvie: Tung.
karen: ...Eu não ensaiei isso.`,
'karen barauna': `
barauna: O palhaço triste do circo... sou eu por dentro.
karen: Faltava um no elenco! Você começa sábado!
barauna: Tem que sorrir?
karen: De jeito nenhum.`,
'karen bandoleiro': `
bandoleiro: Posso gravar o espetáculo?
karen: Pode! Mas são oito temporadas.
bandoleiro: Um minuto pra cada. Vou precisar de café.`,
'karen abneias': `
abneias: Dindin listrado! Vermelho e branco, igual à calça!
karen: Você fez um dindin EM MINHA HOMENAGEM?
abneias: Morango com coco, prima. Dois reais.`,
'karen bumbum': `
bumbum: Posso montar a barraca na porta do circo?
karen: Só se o espetinho tiver nome de golpe!
bumbum: "Fúria do Contrafilé". Já tá no cardápio.`,
'karen tundis': `
tundis: Fiz o cartaz do circo. Só falta uma pose sua.
karen: Qual? Essa? Ou essa? Ou ESSA?
tundis: Não se mexe! ...Tarde demais.`,
'karen vitinho': `
karen: Vitinho, topa ser a atração principal?
vitinho: Topo. Com cachê, camarim e suco de caju.
karen: Fechado! Ensaio agora mesmo!`,
'karen nadia': `
nadia: No vôlei tem bola. No circo também. Qual a diferença?
karen: No circo eu fico em pé em cima dela!
nadia: ...Tá, isso eu quero ver.`,
'karen marcos': `
marcos: Luz vermelha ou luz rosa na entrada?
karen: As duas! Com fumaça e rufar de tambor!
marcos: Finalmente alguém que me entende.`,
'karen ricky': `
karen: Ricky! Qual é o nome do seu golpe especial?
ricky: ...Precisa gritar o nome?
karen: PRECISA! É A MELHOR PARTE!`,
'karen gui': `
gui: Entrega: oito caixas de fita colorida.
karen: Essas são as do ensaio. Cadê as do show?
gui: Eu preciso de uma moto maior.`,
'karen rangel': `
karen: Rangel, esse paletó é de dono de circo. Admite.
rangel: É de dono de templo.
karen: Mesmo corte, chefe! Só falta a cartola!`,
'karen rainer': `
rainer: Karen, gritar o nome da função não faz ela rodar.
karen: Mas ela roda com mais emoção, professor!
rainer: ...Testei ontem. Infelizmente, é verdade.`,
'karen karen': `
1: Um número em dobro! O público vai delirar!
2: Só cabe um nome no cartaz, querida.
1: Então que comece o espetáculo!`,

// ---------- GUI
'gui victor': `
victor: Gui, estudou a tabela de interações?
gui: Estudei na fila, professor. Decorei em doze entregas.
victor: Então me entrega a prova. Sem taxa.`,
'gui gusta': `
gui: Gusta, são doze pedidos no mesmo endereço.
gusta: É que eu fiquei com fome em etapas.
gui: Então toma o décimo terceiro. Esse é por conta da casa.`,
'gui kaioba': `
kaioba: Passa a caixa! Tô livre!
gui: Remédio não se arremessa, Kaioba.
kaioba: Com essa mira? Três pontos e já faz efeito.`,
'gui marcelo': `
gui: Assina aqui, por favor.
marcelo: Em três vias, com firma reconhecida.
gui: É só um xarope, Marcelo.`,
'gui flavin': `
flavin: Quantas entregas hoje, meu filho?
gui: Vinte e três, professor. E tem prova amanhã.
flavin: Então senta. Primeiro um chá, depois a luta.`,
'gui leaninho': `
leaninho: O aplicativo diz que você chega em dois minutos.
gui: Eu cheguei faz uma hora.
leaninho: Ah. Fui eu que fiz o aplicativo.`,
'gui brayar': `
brayar: Cavalo ou moto: quem chega primeiro?
gui: Moto não para no caminho pra comer flor.
brayar: Ele fez isso uma vez só.`,
'gui gregolino': `
gregolino: Você entrega ovo de dinossauro?
gui: Entrego. Frágil, esse lado pra cima.
gregolino: VOCÊ É O MEU HERÓI!`,
'gui crimson': `
crimson: Cinco quilômetros em dois minutos. Como?
gui: Conheço um beco.
crimson: Um beco que dobra o espaço. Me leva lá.`,
'gui olvie': `
gui: Tem alguém aí? Entrega das três da manhã.
olvie: Tung.
gui: Vou deixar na porta. Boa noite. Tchau.`,
'gui barauna': `
gui: Pedido pra "Coração Vazio, apartamento treze".
barauna: Sou eu.
gui: Mandaram um bombom junto. Fica bem, cara.`,
'gui bandoleiro': `
bandoleiro: Bota uma câmera no capacete! Vai viralizar!
gui: Já botei. Só aparece portão e cachorro.
bandoleiro: Cachorro dá audiência. Manda tudo!`,
'gui abneias': `
abneias: Primo, você entrega dindin também?
gui: No sol do meio-dia? Chega suco.
abneias: Então corre!`,
'gui bumbum': `
gui: Eram dez espetinhos. Aqui tem doze.
bumbum: Dois são teus. Ninguém trabalha de barriga vazia.
gui: ...Agora ficou difícil te bater.`,
'gui tundis': `
tundis: Desenhei uma chama na tua moto. Ficou mais rápida?
gui: Ficou. E agora todo mundo quer uma igual.
tundis: Paçoca de brinde nas dez primeiras.`,
'gui vitinho': `
gui: Terceiro andar, sem elevador e sem interfone.
vitinho: Prende a sacola aí que eu puxo daqui.
gui: Melhor cliente do mundo.`,
'gui nadia': `
nadia: Cinco sets e você ainda tem fôlego?
gui: Hoje eu subi ladeira com galão de água.
nadia: Contratado. Você é o nosso líbero.`,
'gui marcos': `
marcos: Chegou o meu leque novo?
gui: Chegou. Mas a caixa veio cantando.
marcos: É edição de luxo, meu bem.`,
'gui ricky': `
ricky: ...É o volume doze?
gui: E o treze. Vieram juntos.
ricky: Hoje é o melhor dia do ano.`,
'gui rangel': `
rangel: Eu não pedi nada.
gui: Já tá pago. No remetente só diz "a porta dos fundos".
rangel: ...Abra isso longe de mim.`,
'gui rainer': `
gui: Entrega, professor: cinco quilos de café.
rainer: Eu pedi cinco quilos de adubo.
gui: ...E agora?
rainer: Agora as plantas vão ter um dia interessante.`,
'gui gui': `
1: Mesma rota, mesmo horário, mesma moto?
2: Eu faço a esquerda e você faz a direita.
1: Fechado. Depois da luta.`,

// ---------- PROFESSOR RAINER, O SECRETO
'rainer victor': `
rainer: Victor, a reunião dos professores era às oito.
victor: Eu cheguei às nove. De óculos novos.
rainer: E trouxe o pão? Então está perdoado.`,
'rainer gusta': `
rainer: Gusta, o seu trabalho final tinha uma linha só.
gusta: E funcionava, professor?
rainer: Funcionava. É isso que me tira o sono.`,
'rainer kaioba': `
rainer: Faltam oito segundos, Kaioba. E dois pontos na média.
kaioba: Dá tempo de um arremesso, professor.
rainer: Então arremessa.`,
'rainer marcelo': `
marcelo: Professor, a sua senha é a número um.
rainer: Eu cheguei antes de existir a fila, Marcelo.
marcelo: ...Isso explica muita coisa.`,
'rainer flavin': `
flavin: Rainer! Doze anos, e o cafezinho continua o mesmo.
rainer: E a sua fórmula, Flavin? Já achou?
flavin: Golpe baixo. Vem cá.`,
'rainer leaninho': `
rainer: Leaninho, esse código só tem um comentário.
leaninho: Qual, professor?
rainer: "Socorro." Foi a parte mais bem escrita.`,
'rainer brayar': `
rainer: Cavalo na vaga dos professores, Brayar?
brayar: Ele estaciona melhor que muita gente, doutor.
rainer: Isso eu não discuto.`,
'rainer gregolino': `
gregolino: Professor! O que as plantas comiam no Jurássico?
rainer: Sol, água e alunos atrasados.
gregolino: ...Que horas são?!`,
'rainer crimson': `
crimson: Seu café desafia a termodinâmica. Ele nunca esfria.
rainer: Café frio é uma escolha, colega.
crimson: Vou precisar de uma amostra. E de um pãozinho.`,
'rainer olvie': `
rainer: Chamada. Olvie?
olvie: Tung.
rainer: Presente. Como sempre.`,
'rainer barauna': `
barauna: Professor, minha planta secou. Igual a mim por dentro.
rainer: Você regava com o quê?
barauna: Lágrimas.
rainer: Muito sal. Da próxima vez, café.`,
'rainer bandoleiro': `
bandoleiro: Professor, resume programação em um minuto?
rainer: Errar, ler o erro, tomar café. Repetir.
bandoleiro: Cinco segundos! O senhor nasceu pra isso!`,
'rainer abneias': `
abneias: Dindin de café com leite, doutor! Novidade!
rainer: Café. Gelado. No saquinho.
abneias: Deu ruim?
rainer: Deu vontade. Quero dois.`,
'rainer bumbum': `
bumbum: Professor, nessa horta tem cheiro-verde?
rainer: Tem. E ele morde.
bumbum: Eu tempero mesmo assim.`,
'rainer tundis': `
tundis: Entreguei o fluxograma em quadrinhos. Pode?
rainer: Pode. O vilão era o laço infinito?
tundis: Era. E ele volta no volume dois.`,
'rainer vitinho': `
rainer: Nove e meio, Vitinho. A maior nota da turma.
vitinho: E o meio ponto que faltou, professor?
rainer: Vem buscar.
vitinho: Já tô chegando nele.`,
'rainer nadia': `
nadia: Professor, a prova é em dupla?
rainer: É individual, Nadia.
nadia: Então eu levo o time pra torcida.`,
'rainer marcos': `
marcos: O senhor combina a camisa com a caneca. Eu reparei.
rainer: Elegância também compila, Marcos.
marcos: Vou bordar isso num leque.`,
'rainer ricky': `
rainer: Ricky, na minha aula você só falou uma vez.
ricky: ...Foi "presente".
rainer: E foi uma ótima participação.`,
'rainer rangel': `
rangel: Professor. Eu segurei essa porta por doze anos.
rainer: Eu sei, Rangel. Era só ter me chamado pra resenha.
rangel: ...O senhor viria?
rainer: Eu levo o café.`,
'rainer rainer': `
1: Duas turmas no mesmo horário. De novo.
2: Eu fico com a sala. Você, com a máquina de café.
1: Nunca. Vamos resolver isso no quadro.`,

// ---------- FERNANDO
'fernando victor': `
fernando: Victor, você arredonda a dose ou aplica a fórmula?
victor: Eu arredondo o charme, Fernando. A dose é exata.
fernando: Moleza. Então vamos resolver essa conta no soco.`,
'fernando gusta': `
gusta: Professor, me dá meio ponto?
fernando: Meio ponto por meia flexão. Moleza!
gusta: ...Fico com o zero mesmo.`,
'fernando kaioba': `
kaioba: Arremesso de três é parábola, né, professor?
fernando: Perfeita! Vértice lá em cima, raiz no aro.
kaioba: Eu sempre soube. Só não sabia o nome.`,
'fernando marcelo': `
marcelo: A chance na loteria é de uma em cinquenta milhões.
fernando: E você fala isso pra quem vai jogar?
marcelo: Falo. Ninguém escuta.`,
'fernando flavin': `
flavin: No meu tempo se fazia conta na mão.
fernando: No meu também. Olha o tamanho da mão.
flavin: ...Respeito.`,
'fernando leaninho': `
leaninho: Professor, fiz um programa que resolve a prova inteira.
fernando: E quanto ele tirou?
leaninho: ...Três e meio.`,
'fernando brayar': `
brayar: Qual é a distância daqui até o pôr do sol, doutor?
fernando: Tende ao infinito. Mas o seu cavalo chega perto.
brayar: Vou contar pra ele.`,
'fernando gregolino': `
gregolino: Quantos dinossauros cabem nessa sala?
fernando: Depende. Eles fizeram a matrícula?
gregolino: Só eu. Os outros trancaram.`,
'fernando crimson': `
crimson: A matemática é só uma ferramenta da Física.
fernando: E a Física é a questão dois da minha lista.
crimson: Retire o que disse.`,
'fernando olvie': `
fernando: Um tung, dois tungs, três tungs... é uma progressão!
olvie: Tung.
fernando: Quatro. Eu avisei. Moleza!`,
'fernando barauna': `
barauna: Professor, existe limite pra tristeza?
fernando: Existe. Pela direita, ele tende a sexta-feira.
barauna: ...Isso me ajudou muito.`,
'fernando bandoleiro': `
bandoleiro: Cálculo 1 em um minuto. Topa?
fernando: Deriva, iguala a zero e confia.
bandoleiro: Genial. Vou botar legenda.`,
'fernando abneias': `
abneias: Dois reais cada, três por cinco. Compensa, doutor?
fernando: Compensa um real. Me vê três.
abneias: Esse sabe fazer conta!`,
'fernando bumbum': `
bumbum: Quantos espetinhos pra uma turma de quarenta?
fernando: Três pra cada um, mais a minha parte.
bumbum: E quanto é a sua parte?
fernando: Quarenta.`,
'fernando tundis': `
tundis: Desenhei o senhor de herói grego. Cobro pelo braço.
fernando: Por área ou por volume?
tundis: Por lápis gasto. Foram três.`,
'fernando vitinho': `
vitinho: Professor, uma reta tem fim?
fernando: Não, Vitinho. Ela só continua.
vitinho: Igual ao meu soco. Segura essa!`,
'fernando nadia': `
nadia: Saque com curva: como é que se calcula?
fernando: Com o ombro, Nadia. O resto é teoria.
nadia: Melhor aula da minha vida.`,
'fernando marcos': `
marcos: Conjunto combinando? Professor, eu tô emocionado.
fernando: É da minha loja. Tem no seu tamanho.
marcos: Primeiro a luta. Depois o provador.`,
'fernando ricky': `
ricky: ...Professor, isso cai na prova?
fernando: Cai. Volume dois, capítulo três.
ricky: Agora eu entendi.`,
'fernando tyler': `
fernando: Preto no preto! Tenho um conjunto assim na loja.
tyler: Tem com capuz?
fernando: Com capuz, com bolso e com desconto.`,
'fernando isa': `
isa: Resolvi a integral com uma vela acesa, professor.
fernando: E deu certo?
isa: Deu. Mais C.
fernando: Esse "mais C" me arrepia.`,
'fernando elenita': `
elenita: Achei um caminho mais curto pra resposta.
fernando: Qual?
elenita: A última página do livro.
fernando: ...Fui eu que deixei esse atalho lá.`,
'fernando karen': `
karen: O homem mais forte do mundo! Só falta o bigodão!
fernando: E eu levanto o quê? Uma equação?
karen: DUAS! UMA EM CADA BRAÇO!`,
'fernando gui': `
gui: Entrega pro professor: quarenta camisas iguais.
fernando: E quarenta bermudas. Tudo combinando.
gui: Combinou até com a moto.`,
'fernando lucas': `
lucas: Professor, posso rolar um dado pela nota?
fernando: Pode. Mas aqui o mestre sou eu.
lucas: ...Dezenove. Quase.`,
'fernando pedro': `
pedro: Nota é uma construção social, Fernando.
fernando: Concordo. E a sua tá em obras.
pedro: Essa doeu. Toma um bolo.`,
'fernando viturino': `
viturino: Oxe, esse braço foi impresso com quanto de recheio?
fernando: Cem por cento, Viturino. E sem suporte!
viturino: Arretado!`,
'fernando rangel': `
rangel: Eu fui seu aluno. Passei com sete.
fernando: Foi seis e meio, Rangel. Eu arredondei.
rangel: ...Doze anos e ninguém me contou.`,
'fernando rainer': `
rainer: Fernando, essa sala era minha às dez.
fernando: Dez mais um delta, Rainer. Moleza.
rainer: Esse delta já dura quarenta minutos.`,
'fernando fernando': `
1: Dois corpos não ocupam a mesma camisa.
2: Por isso eu trouxe outra. Igual.
1: Moleza suprema!`,

// ---------- LUCAS
'lucas victor': `
lucas: Você entra numa farmácia sombria. O que você faz?
victor: Acendo a luz e ajeito os óculos.
lucas: Teste de carisma. Nem precisa rolar.`,
'lucas gusta': `
lucas: E o seu personagem faz o quê, Gusta?
gusta: Senta.
lucas: Pela quinta vez hoje. Subiu de nível.`,
'lucas kaioba': `
lucas: Do meio da quadra? Dificuldade vinte.
kaioba: Eu não preciso de dado.
lucas: É o que todo bárbaro diz.`,
'lucas marcelo': `
marcelo: Ficha de personagem em três vias, por favor.
lucas: Você joga de quê, Marcelo?
marcelo: De escrivão. É a classe mais forte.`,
'lucas flavin': `
flavin: Esse jogo tem poção?
lucas: Tem. Cura dois dados de oito.
flavin: A minha cura tudo. E tem gosto de uva.`,
'lucas leaninho': `
leaninho: Fiz um aplicativo que rola os dados pra você.
lucas: E o barulhinho do dado na mesa?
leaninho: ...Vou refazer do zero.`,
'lucas brayar': `
brayar: Se eu montar no dragão, conta como cavalo?
lucas: Conta. Teste de adestrar animais.
brayar: Ele já gostou de mim. Olha a carinha.`,
'lucas gregolino': `
lucas: Do fundo da caverna, sai um dinossauro...
gregolino: SOU EU!
lucas: Era surpresa, Gregolino. ...Rola a iniciativa.`,
'lucas crimson': `
crimson: Um dado justo dá vinte em cinco por cento das vezes.
lucas: E os seus dão quanto?
crimson: Um. Sempre um. Estou investigando.`,
'lucas olvie': `
lucas: Vocês ouvem três batidas na porta da taverna.
olvie: Tung. Tung. Tung.
lucas: ...Eu não combinei isso com ninguém.`,
'lucas barauna': `
barauna: Meu personagem é órfão, sombrio e solitário.
lucas: Igual aos outros quatro da mesa.
barauna: ...Então o meu tem um milho.`,
'lucas bandoleiro': `
bandoleiro: Campanha de dois anos em um minuto. Vai!
lucas: Eles se conheceram na taverna. Ainda tão lá.
bandoleiro: Melhor final que eu já ouvi.`,
'lucas abneias': `
lucas: O mercador oferece um item mágico e gelado.
abneias: Dois reais, chefe. É de cupuaçu.
lucas: A mesa inteira quer. Pausa na sessão!`,
'lucas bumbum': `
bumbum: Sessão longa pede comida. São quantos?
lucas: Cinco jogadores e eu.
bumbum: Trinta espetinhos. Acerto crítico no alho!`,
'lucas tundis': `
tundis: Desenhei o grupo todo. O seu vilão ficou bonito.
lucas: Bonito? Era pra dar medo!
tundis: Bonito dá medo. Confia.`,
'lucas vitinho': `
lucas: O seu personagem tem alcance de quantos metros?
vitinho: Quantos tem essa mesa?
lucas: ...Devolve o meu dado, Vitinho.`,
'lucas nadia': `
nadia: Se eu gritar, o dragão se assusta?
lucas: Teste de intimidação.
nadia: RAAAAH!
lucas: ...O dragão saiu da campanha.`,
'lucas marcos': `
marcos: Eu jogo de bardo. Óbvio.
lucas: E o que o bardo faz agora?
marcos: Troca de roupa. Vento, por favor.`,
'lucas ricky': `
ricky: Eu posso só escutar a história?
lucas: Pode. Mas o destino tá olhando pra você.
ricky: ...Então eu rolo.`,
'lucas tyler': `
tyler: Desenhei um fauno pra sua próxima campanha.
lucas: Ele é aliado ou inimigo?
tyler: Ele ainda não decidiu.`,
'lucas isa': `
isa: Tirei vinte antes de você pedir o teste.
lucas: Isa, isso é trapaça.
isa: Isso é premonição.`,
'lucas elenita': `
elenita: Eu quero vasculhar a parede.
lucas: De novo? É só uma parede.
elenita: Toda vez que você diz isso tem um baú.`,
'lucas karen': `
karen: Meu ataque tem nome, pose e trilha sonora!
lucas: E quanto de dano?
karen: TODO!
lucas: ...Eu permito.`,
'lucas gui': `
gui: Entrega na taverna. Quem pediu três pizzas?
lucas: O necromante. Ele paga na próxima sessão.
gui: Ele disse isso na sessão passada.`,
'lucas pedro': `
pedro: O goblin também tem o lado dele, Lucas.
lucas: É a quarta batalha que você resolve conversando.
pedro: E já são quatro amigos goblins.`,
'lucas viturino': `
viturino: Imprimi as miniaturas da campanha, visse?
lucas: Tem até a verruga do ogro!
viturino: Camada fina, meu rei. Camada fina.`,
'lucas rangel': `
lucas: Templo de lava, trono e smoking. Quem narrou isso?
rangel: Eu mesmo.
lucas: Vinte natural. Vou usar na minha mesa.`,
'lucas rainer': `
rainer: Lucas, o seu programa só funciona com sorte.
lucas: É um dado de vinte lados, professor.
rainer: Eu rolei. Deu um. Queimou o projetor.`,
'lucas lucas': `
1: Dois mestres na mesma mesa. Isso nunca acaba bem.
2: Um narra e o outro apanha.
1: Rola a iniciativa.`,

// ---------- PEDRO
'pedro victor': `
pedro: Victor, já pensou que o charme também é uma cobrança?
victor: Já. E eu tô com o nome limpo.
pedro: ...Boa. Toma um bolo.`,
'pedro gusta': `
gusta: Esse bolo é de graça?
pedro: A primeira colher é uma partilha.
gusta: E a segunda?
pedro: Dez reais.`,
'pedro kaioba': `
pedro: A quadra é um espaço de todos, né?
kaioba: É. Por isso você fica na defesa.
pedro: Eu defendo tudo! Menos enterrada.`,
'pedro marcelo': `
marcelo: Bolo de pote precisa de nota fiscal.
pedro: Eu tenho firma aberta e tudo em dia, Marcelo.
marcelo: ...Que emoção. Posso ver o carimbo?`,
'pedro flavin': `
pedro: O senhor já tirou um tempo pra se escutar?
flavin: Já. Eu tava roncando.
pedro: Isso também é autocuidado.`,
'pedro leaninho': `
leaninho: Faço um site pro teu bolo, com carrinho e tudo.
pedro: E quem tá do outro lado do carrinho, Leaninho?
leaninho: ...O cliente?
pedro: Exato. Profundo, né?`,
'pedro brayar': `
pedro: O cavalo foi ouvido nessa decisão?
brayar: Ele votou. Perdi de dois a um.
pedro: E de quem foi o outro voto?
brayar: Da égua do vizinho.`,
'pedro gregolino': `
gregolino: E se eu comer o bolo com pote e tudo?
pedro: Não! O pote a gente reaproveita!
gregolino: ...Ops.`,
'pedro crimson': `
crimson: Sete camadas em um pote. Estatisticamente exagerado.
pedro: O afeto não cabe em cinco, professor.
crimson: Hipótese aceita. Passe a colher.`,
'pedro olvie': `
pedro: Eu sinto que você tem muita coisa guardada aí.
olvie: Tung.
pedro: Nossa. Obrigado por compartilhar.`,
'pedro barauna': `
barauna: Ninguém entende a minha dor.
pedro: Eu entendo. Quer falar sobre isso?
barauna: ...Eu não tava preparado pra essa resposta.`,
'pedro bandoleiro': `
bandoleiro: Resume o textão em um minuto?
pedro: Um minuto é só o parágrafo de abertura.
bandoleiro: Vai ser em doze partes, então.`,
'pedro abneias': `
abneias: Dindin e bolo de pote: a gente divide a calçada?
pedro: Uma cooperativa! Eu trouxe até a ata!
abneias: Calma, primo. Era só pela sombra.`,
'pedro bumbum': `
pedro: Tem opção de legumes no espetinho?
bumbum: Tem. Cebola, pimentão e respeito.
pedro: Era tudo que eu queria ouvir.`,
'pedro tundis': `
tundis: Fiz a arte da ecobag nova.
pedro: É um punho segurando um bolo de pote?
tundis: Achei a sua cara.
pedro: É A MINHA CARA!`,
'pedro vitinho': `
pedro: Eu falo e você escuta. Depois a gente troca.
vitinho: Posso escutar lá da cantina?
pedro: Dá pra me ouvir de lá?
vitinho: Dá pra ouvir de qualquer lugar.`,
'pedro nadia': `
nadia: Menos papo e mais saque!
pedro: E se a rede for uma metáfora?
nadia: Então ela tá baixa. PEGA!`,
'pedro marcos': `
marcos: Essa camisa florida é tudo! É de onde?
pedro: De brechó. Cada flor tem uma história.
marcos: E eu quero ouvir todas. Cantadas.`,
'pedro ricky': `
pedro: Você é mais quieto. Eu respeito muito o silêncio.
ricky: ...Obrigado.
pedro: Imagina. Aliás, sobre o silêncio, eu queria dizer...`,
'pedro tyler': `
pedro: Esse preto todo é luto ou é manifesto?
tyler: É terça-feira.
pedro: ...Isso é muito potente.`,
'pedro isa': `
isa: Esse bolo tem canela, carinho e... saudade?
pedro: E cacau orgânico. Como você sabe?
isa: A colher me contou.`,
'pedro elenita': `
elenita: Você é personagem de apoio?
pedro: Eu apoio todo mundo!
elenita: Perfeito. Então cura o grupo aí.`,
'pedro karen': `
karen: E no circo, você faz o quê?
pedro: Eu pergunto pro leão como foi o dia dele.
karen: CONTRATADO! O leão já tá chorando!`,
'pedro gui': `
pedro: Entregador também merece pausa. Senta, come um bolo.
gui: Eu só tenho sete minutos.
pedro: Dá tempo da introdução.
gui: ...Da conversa ou do bolo?`,
'pedro viturino': `
viturino: Imprimi teus potes. Plástico de milho, visse?
pedro: Biodegradável? Viturino, eu vou chorar.
viturino: Chora não, que empena a peça.`,
'pedro rangel': `
pedro: Já pensou em dividir a Chama, Rangel?
rangel: Dividir como?
pedro: Em roda. Cadeiras iguais e pauta aberta.
rangel: ...Vai ter bolo?`,
'pedro rainer': `
rainer: Pedro, o comentário do seu código tem três páginas.
pedro: E o código, professor?
rainer: Duas linhas. Mas o comentário me emocionou.`,
'pedro pedro': `
1: Eu queria começar te escutando.
2: Não, por favor. Você primeiro.
1: Imagina. O espaço é seu.`,

// ---------- VITURINO
'viturino victor': `
victor: Viturino, cadê a minha estátua em tamanho real?
viturino: Oxe, tá imprimindo! Só faltam quarenta dias.
victor: Capricha no queixo.`,
'viturino gusta': `
gusta: Imprime um sofá pra mim?
viturino: Em quantas partes?
gusta: Uma só. Levantar pra montar dá trabalho.`,
'viturino kaioba': `
viturino: Te fiz um aro novo, reforçado. Aguenta enterrada.
kaioba: Aguenta a minha?
viturino: Vixe. Vou botar mais parede.`,
'viturino marcelo': `
marcelo: Isso que você imprimiu é um carimbo?
viturino: É. "Volte amanhã", com letra bonita.
marcelo: ...O melhor presente que eu já ganhei.`,
'viturino flavin': `
flavin: Meu filho, imprime uma tampa pra minha garrafa?
viturino: Já medi com paquímetro. Rosca perfeita, visse?
flavin: Menino bom. Pena que hoje a gente luta.`,
'viturino crimson': `
crimson: Preciso de um buraco negro impresso. Em escala.
viturino: Oxe, e como é que se imprime um buraco?
crimson: Com muito suporte.`,
'viturino leaninho': `
leaninho: Baixei o modelo pronto. Agora é só imprimir, né?
viturino: "É só imprimir". Vixe. Senta aqui, menino.
leaninho: Falei alguma coisa errada?`,
'viturino brayar': `
viturino: Ferradura sob medida, leve e com amortecedor.
brayar: O cavalo quer azul.
viturino: E com o nome dele. Já tá na mesa, visse?`,
'viturino gregolino': `
gregolino: Imprime um dinossauro do meu tamanho?
viturino: Articulado?
gregolino: ARTI... CULADO?! EU VOU DESMAIAR!`,
'viturino olvie': `
olvie: Tung.
viturino: Oxe! Achei que era a impressora batendo.
olvie: ...Tung.
viturino: ...A impressora tá desligada.`,
'viturino barauna': `
barauna: Dá pra consertar um coração quebrado?
viturino: Cola instantânea e lixa fina.
barauna: E se quebrar de novo?
viturino: O arquivo tá salvo, meu rei.`,
'viturino bandoleiro': `
bandoleiro: Dez horas de impressão em um minuto de vídeo!
viturino: Grava só a primeira camada. O resto é fé.
bandoleiro: Fé dá audiência.`,
'viturino abneias': `
abneias: Faz uma forma de dindin no formato de peixe?
viturino: Tambaqui ou pirarucu?
abneias: Esse aí entende do negócio!`,
'viturino bumbum': `
bumbum: Espeto de plástico derrete, não derrete?
viturino: Derrete. Por isso eu fiz foi o suporte, que gira.
bumbum: Gira sozinho?! Tu é um gênio!`,
'viturino tundis': `
tundis: Tu imprime o meu desenho em 3D?
viturino: Se tiver frente, lado e costas, eu imprimo.
tundis: ...As costas eu deixo pra tua imaginação.`,
'viturino vitinho': `
viturino: Vitinho, pega aquele rolo lá em cima, faz favor?
vitinho: O laranja ou o azul?
viturino: Os dois. Arretado! Aposentei a escada.`,
'viturino nadia': `
viturino: O troféu do campeonato ficou pronto. É um leão!
nadia: Tem juba?
viturino: Tem juba, tem dente e catorze horas de impressão.
nadia: Já ganhei.`,
'viturino marcos': `
marcos: Quero um leque que abra, brilhe e solte vento.
viturino: Em qual cor?
marcos: Em todas, meu bem.
viturino: Vixe. Hoje eu viro a noite.`,
'viturino ricky': `
ricky: Você faz... a espada do volume nove?
viturino: Em oito partes, com encaixe e bainha.
ricky: ...Eu tenho dinheiro guardado pra isso.`,
'viturino tyler': `
tyler: Um fauno. Preto fosco. Com sombra própria.
viturino: Oxe, e a sombra é peça separada?
tyler: Sempre foi.`,
'viturino isa': `
isa: As suas máquinas trabalham sozinhas à noite?
viturino: Trabalham. Por quê?
isa: Nada. Só mandei um beijo pra quem ajuda.`,
'viturino elenita': `
elenita: Preciso de uma chave pra porta do chefe.
viturino: Qual é a medida?
elenita: Formato de caveira, brilhando.
viturino: Essa eu tenho em estoque, visse?`,
'viturino karen': `
karen: Quero uma máscara de leão, uma cartola e um trono!
viturino: Pra quando, moça?
karen: PRA ONTEM!
viturino: Igualzinha aos meus clientes.`,
'viturino gui': `
gui: Entrega: doze rolos de filamento. Assina aqui.
viturino: Arretado! Toma um chaveiro de brinde.
gui: É a minha moto! ...Tem até o arranhão!`,
'viturino rangel': `
rangel: O braço do meu trono quebrou.
viturino: Eu conserto. Quer com chama ou sem chama?
rangel: Com chama. Mas discreta.`,
'viturino rainer': `
rainer: Empenou, Viturino?
viturino: Empenou, professor. A mesa tava fria.
rainer: Em programação é igual. Só que a mesa sou eu.`,
'viturino viturino': `
1: Cópia fiel. Até o topete saiu certo.
2: Cópia é tu, visse? Olha a linha de camada.
1: Oxe! Onde?`,
};

// devolve a conversa da luta: [{ k: lado que fala (0 ou 1), s: 'texto' }]
function conversa(a, b) {
  const A1 = ELENCO[a].id, B1 = ELENCO[b].id, bruto = FALAS[A1 + ' ' + B1] || FALAS[B1 + ' ' + A1] || '';
  return bruto.trim().split('\n').filter(Boolean).map(l => {
    const p = l.indexOf(':'), quem = l.slice(0, p).trim();
    return { k: quem === '1' ? 0 : quem === '2' ? 1 : quem === A1 ? 0 : 1, s: l.slice(p + 1).trim() };
  });
}
