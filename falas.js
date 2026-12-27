/* Tudo que ele reclama, responde e tudo que a voz ensina. Ele tem opinião; a voz é a guia do jogo. */

// Passa por todas as frases antes de repetir alguma.
// O que já saiu fica salvo com o jogo, senão fechar e abrir zerava a conta e ele repetia tudo.
function varia(chave, l) {
  const V = S.disse || (S.disse = {}); let d = (V[chave] || []).filter(i => i < l.length);
  if (d.length >= l.length) d = l.length > 1 ? d.slice(-(l.length >> 1)) : []; // recomeça sem trazer de volta as mais recentes
  const livres = l.map((_, i) => i).filter(i => !d.includes(i)), i = livres[Math.floor(Math.random() * livres.length)];
  V[chave] = [...d, i];
  return l[i];
}
const maiuscula = t => t[0].toUpperCase() + t.slice(1);

// Vontades do corpo, da mais urgente pra menos. Ele reclama; quem decide o que fazer é a voz.
const VONTADES = [
  ['virose', () => S.virose, ['Ai, minha barriga... Tem um trovão morando aqui dentro.', 'Tô suando frio, voz. Isso não é normal.']],
  ['fracoDois', () => S.sede < 15 && S.fome < 15, ['Seco por fora e oco por dentro! Voz, minha vida tá indo pro ralo!', 'Fome e sede ao mesmo tempo é covardia. Eu tô apagando!']],
  ['fracoSede', () => S.sede < 15, ['Tô vendo tudo dobrado. Preciso de água AGORA!', 'Minhas pernas viraram areia. É sede, voz, e tá me derrubando!']],
  ['fracoFome', () => S.fome < 15, ['Minha barriga desistiu de roncar. Isso é pior, né?', 'Tô fraco, voz. Até a tanguinha tá pesando.']],
  ['vida', () => S.vida < 45, ['Ai, tá doendo tudo. Isso aqui não era pra ser um jogo?', 'Tô todo arrebentado. Minha vida tá no vermelho, né?']],
  ['sede', () => S.sede < 35, ['Minha boca tá um deserto.', 'Que sede! Eu daria um dedo por um copo d’água.', 'Tô tão seco que nem cuspir eu consigo.']],
  ['fome', () => S.fome < 30, ['Nossa, que fome!', 'Ouviu esse barulho? Não era bicho, era minha barriga.', 'Tô com tanta fome que aquela pedra tá parecendo um pão.']],
  ['sono', () => S.energia < 16 || horaDeDormir() && S.energia < 40, ['Tô caindo de sono...', 'Meus olhos tão fechando sozinhos.', 'Não aguento mais nada hoje. Acabou a bateria.']],
  ['peso', () => S.tem.bau && carga() > 60, ['Minhas costas! Eu não sou mula de carga, sabia?', 'Tô carregando a floresta inteira nas costas.', 'Se eu pegar mais um graveto, eu afundo.', 'Tá pesado! Cadê aquele baú?', 'Meu joelho estalou. Isso foi um aviso.']],
  ['tedio', () => S.feliz < 22, ['Hoje eu acordei com o pé esquerdo, e os dois estão doendo.', 'Trabalhar, trabalhar, trabalhar. E a diversão, cadê?', 'Tô de saco cheio. Nem uma musiquinha tem aqui.']],
];
// O que ele quer da vida em cada parte do jogo.
const DESEJOS = {
  talha: ['Com dois bebendo, eu moro mais no rio do que em casa.'],
  camaA: ['O Felício acorda todo dia com a cara amassada pela esteira. Isso tem que acabar.'],
  machadoA: ['O Felício só cata o que a árvore deixa cair. Ele merece um machado!'],
  picaretaA: ['O Felício tá catando pedrinha no chão. Assim a gente termina no ano que vem.'],
  lancaA: ['O Felício tenta pegar peixe com a mão. O peixe tá achando graça.'],
  junta: ['Tá, tô pelado, sozinho e de mãos vazias. Por onde começa esse jogo?'],
  agua: ['Isso aqui tudo em volta é água salgada. Eu vou morrer de sede olhando pro mar?'],
  bancada: ['Não dá pra montar nada direito agachado no chão, na areia.'],
  machado: ['Catar galho no chão tá acabando comigo. Eu preciso de um machado!'],
  lanca: ['Só com frutinha eu não me sustento. Eu preciso de comida de verdade!'],
  abrigo: ['Quando escurecer, eu não vou ter nem uma folha em cima da cabeça!'],
  fogueira: ['Peixe cru eu não como, já vou avisando. E de noite aqui é um breu.'],
  refeicao: ['Fogo eu já tenho. Agora só falta o jantar aparecer.'],
  filtro: ['Da água do rio direto eu não bebo nunca mais. E agora, eu fico com sede?'],
  cabana: ['A cabaninha pinga bem no meu olho. Eu quero parede. PAREDE!'],
  roupa: ['Eu tô de TANGUINHA. Isso não te incomoda? Porque me incomoda.'],
  cacada: ['Peixe é bom, mas tem umas capivaras me olhando com cara de churrasco.'],
  bau: ['Onde eu enfio tanta tralha? Eu só tenho dois braços!'],
  limpa: ['Isso aqui tá mais mato que casa. Mal dá pra andar.'],
  cabaca: ['Toda vez que dá sede eu tenho que voltar no rio. Que canseira!'],
  horta: ['Eu vivo correndo atrás de comida. Bem que ela podia vir até mim.'],
  colheita: ['Já tenho a horta. E agora, eu fico olhando pra terra?'],
  picareta: ['Tem umas pedras com um brilho estranho por aí. Bati com o punho e perdi pro mineral.'],
  armadilha: ['Ficar parado esperando peixe me dá um sono... Não tem um jeito mais esperto?'],
  elixir: ['E se aquela onça me pegar? Aqui não tem hospital, não.'],
  explora2: ['Voz, uma coisa não sai da minha cabeça: como foi que eu vim parar aqui?'],
  arco: ['Chegar pertinho de bicho com uma lança? Tem que ter um jeito mais seguro.'],
  exploraTudo: ['Tem gente que passou por aqui antes de mim. Eu quero saber quem!'],
  sonhos: ['Eu ando sonhando umas coisas esquisitas. Parecem lembranças, mas de quem?'],
};
Object.assign(DESEJOS, {
  defumador: ['A carne tá salgada, mas a fumaça foge toda. Ela precisa de casa.'],
  lancaG: ['Vara grossa, ponta grande e tira de couro molhada. Dessa vez ela vai virar a cara.'],
  consertos: ['Tá tudo quebrado lá fora. Se eu chorar, alaga mais.'],
  galpaoChao: ['Eu não vou arrumar tudo pra outra chuva levar. Cadê o meu puxadinho?'],
  galpaoEsteio: ['Tenho um chão lindo e nada em cima. Por enquanto é um palco.'],
  galpao: ['Seis troncos em pé, segurando o céu. Falta a palha.'],
  fornos: ['Telhado eu já tenho. Agora o forno pode voltar a ser forno.'],
  roupaC: ['O couro tá pronto e a agulha de osso também. Falta costurar.'],
  panela: ['Eu fiz um pote de lama. Pus água dentro. Agora eu tenho lama.'],
  machadoP: ['Meu machado lascou de novo. Todo dia ele volta menor pra casa.'],
  tocha: ['O fogo fica em casa, e o escuro fica no resto do mundo. Não é justo!'],
  fornoBarro: ['O vento esfria um lado, o fogo queima o outro. Minhas panelas saem bravas.'],
  picaretaP: ['Essa picareta tá mais mole que eu na segunda-feira.'],
  fole: ['Soprei a brasa até ver estrelinha. De dia.'],
  fornoMetal: ['Meu fogo mais bravo ainda não derrete pedra. Que desaforo.'],
  cobreB: ['O forno tá pronto. Agora eu quero ver uma pedra chorar.'],
  bronze: ['Fiz uma ponta de cobre e bati numa pedra. A pedra continua pontuda. A ponta, não.'],
  machadoB: ['Despejei o bronze no chão pra ver no que dava. Deu um pastel.'],
  picaretaB: ['O machado novo tá se achando. A picareta ficou com ciúme.'],
  canoa: ['Montei num tronco pra atravessar o rio. Ele rodou e me jogou na água.'],
  margem: ['O que será que tem do outro lado desse rio? Daqui só dá pra ver mato muito alto.'],
  enxada: ['Cavei em pé, de lado e de cócoras. Minha coluna abriu um processo.'],
  tear: ['Trançar com a mão leva um ano por manga.'],
  pano: ['A folha da palmeira desfia todinha. É fio de graça, e eu aqui de couro no calor.'],
  panelaB: ['Minha panela de barro ganhou outra rachadura. Já conheço todas pelo nome.'],
  facaB: ['Eu ainda corto carne com caco de pedra. Meu almoço vem com areia.'],
  lancaB: ['Amarrei a ponta nova na vara. Ela foi embora com o peixe.'],
  pilao: ['Mordi uma raiz seca. Quem quebrou fui eu.'],
  pao: ['Ralei mandioca e virou uma papa molhada. Vou provar!'],
  arpao: ['Acertei um peixão, e ele quase levou minha lança pra passear!'],
  espada: ['Uma espada! Mas pra que serve isso, se não tem guerra?'],
  flauta: ['Fiz uns furinhos no bambu. Bateu um vento e ele gemeu!'],
  mochila: ['Eu tenho dois braços e dez coisas. Oito vão cair no meu pé.'],
  serra: ['O machado corta, mas corta torto. Eu queria uma coisa RETA, voz. Uma só.'],
  tabua: ['Serrei o tronco e ganhei um monte de toquinho redondo.'],
  bota: ['Pisei num espinho. Aí pulei e pisei em outro.'],
  rodaE: ['Ir ao rio, voltar do rio. Eu conheço cada pedra pelo nome.'],
  rodaP: ['O eixo tá lá, sozinho, esperando as pás. Dá até pena.'],
  rodaC: ['A roda tá pronta e a água não chega aqui. Falta o caminho!'],
  rodaM: ['Se o rio soubesse cozinhar, eu não saía mais da cama.'],
  farofa: ['Tem farinha, tem peixe e tem fome. Isso aí tem nome, voz.'],
  mariscada: ['Faz dias que eu não como nada do mar. E eu gosto do meu pescoço fininho.'],
  carroca: ['Arrastei um tronco até aqui. Agora eu e o tronco precisamos deitar.'],
});
// O que ele diz na primeira vez que consegue.
const FEITO = {
  talha: 'Um filtro que cabe eu dentro! Não vou entrar. Talvez eu entre.',
  camaA: 'Cama de verdade! Fui só testar e quase não levantei mais!',
  galpaoChao: 'Chão alto e valeta! Se chover, quem se molha é o mato!',
  galpaoEsteio: 'Ficou em pé! Torto, mas é DE PROPÓSITO!',
  galpao: 'Acabou! Olha o TAMANHO disso, voz! Cabe uma festa!',
  defumador: 'Uma casa só pra fumaça! E ela nem paga aluguel!',
  sal: 'Um mar inteiro na panela, e deu um punhadinho. Mas é SAL!',
  mariscada: 'O mar inteiro coube na panela! Menos a água, essa eu dispenso.',
  carneD: 'Olha a cor disso! Dá pra comer amanhã, depois e depois!',
  abrigo: 'Ficou torta. Mas é a MINHA torta! Hoje eu durmo em casa!',
  lancaG: 'Olha o tamanho disso! Eu tenho que segurar com as duas mãos!',
  roupaC: 'Costurei torto, mas costurei duas! Vem cá, Felício!',
  lasca: 'Cortou! Tinha uma faca escondida dentro da pedra!',
  corda: 'Ela se segurou sozinha! Um fio puxa o outro. Que gente boa, esses fios.',
  cavadeira: 'Um pau com a ponta chata. Parece pouco. Espera só eu achar um barranco.',
  panela: 'O primeiro eu não esperei secar. BUM. O segundo... SEGURA ÁGUA!',
  machadoP: 'Lisinho! Dá pra ver minha cara nele. Coitado.',
  tocha: 'Vem, escuridão! Vem que eu tô te vendo!',
  fornoBarro: 'Uma fogueira de casaco! Só falta a pizza.',
  picaretaP: 'Passou pro outro lado! Dei um beijo na pedra. Tem gosto de areia.',
  carvao: 'Ficou preta, leve e queima quase sem fumaça! Eu ASSEI a lenha!',
  fole: 'Fiz um pulmão que não reclama! O meu tá morrendo de inveja.',
  fornoMetal: 'A pedra do lado começou a CHORAR. Eu faço pedra chorar agora!',
  cobreB: 'Escorreu uma gota laranja. Esfriou. Voz... isso é METAL.',
  bronze: 'Bati com força e não entortou! Mole com mole deu duro!',
  machadoB: 'Que nem forma de bolo! Olha esse brilho. Árvore, corre.',
  picaretaB: 'Saiu inteira! Pedra, hoje a conversa é outra.',
  canoa: 'Ela boia! EU boio! Nós boiamos!',
  enxada: 'A terra vem até mim! Por que eu tava indo até ela?',
  tear: 'Passo o fio por cima, por baixo, por cima... Voz, me deu sono.',
  pano: 'É MACIO! Nada aqui é macio! Vou dormir abraçado com isso.',
  panelaB: 'Bati tanto que o mato inteiro já sabe que vai ter sopa.',
  facaB: 'Encostei e cortou. Encostei em MIM e cortou também.',
  lancaB: 'A lança tá de CHAPÉU! E o chapéu não sai nem puxando!',
  pilao: 'Socar até virar pó. Minha avó fazia isso cantando.',
  pao: 'Espremi, sequei, pus na chapa quente... Voz! Isso é BEIJU! Eu conheço esse cheiro!',
  arpao: 'A ponta solta, a corda segura e eu puxo! Ou ele me puxa. Vamos ver.',
  espada: 'Ficou linda! Pra pose, uma vez por dia. Tá, duas.',
  flauta: 'Eu faço música! Ué. Por que a cutia foi embora?',
  mochila: 'Duas mãos livres! Eu nem sei o que fazer com tanta mão!',
  serra: 'Risquei uma fila de dentes no bronze. Tá mordendo! Boa menina!',
  tabua: 'A primeira coisa reta desse lugar! Olha, voz! RETA!',
  bota: 'Sapato do tamanho do meu pé, feito pelo dono do pé. Que luxo!',
  rodaE: 'Um tronco que GIRA! Eu inventei a roda! Quase!',
  rodaP: 'A gente fez uma flor gigante de tábua! GIGANTE!',
  rodaC: 'Um escorregador de água! E eu nem posso descer nele.',
  rodaM: 'A gente botou dentes numa roda. Espero que ela não morda.',
  farofa: 'FAROFA! Agora sim isso aqui é o Brasil!',
  carroca: 'Ela roda! Mas... cadê o cavalo?',
};
const LIVRE = ['E agora, qual é a próxima aventura?', 'Eu já fui o cara da tanguinha. Olha só pra mim agora!', 'Isso aqui já tá ficando com cara de casa.', 'Tá quieto demais. Sempre que fica quieto, aparece uma onça.'];
const corpoPede = () => VONTADES.find(v => v[1]());
function desejo() {
  const v = corpoPede(); let o = objetivoAtual();
  if (v) { S.pediu = v[0]; return varia(v[0], v[2]); }
  const k = S.tem.bancada && emUso().find(k => estadoUso(k) < 20);
  if (k) return estadoUso(k) ? `Esse barulho não é bom. ${maiuscula(RECEITAS[k].n)} tá nas últimas.` : `E eu faço o quê com ${RECEITAS[k].n} em pedaços?`;
  // Antes de adoecer ele não vê problema na água: pensa no próximo sonho da lista.
  if (o && o.id === 'filtro' && !S.viroses) o = OBJETIVOS.find(x => x.id !== 'filtro' && DESEJOS[x.id] && !S.feitas[x.id] && vale(x) && !x.ok());
  return o ? varia('q' + o.id, DESEJOS[o.id]) : varia('livre', LIVRE);
}

// Primeira vez: a voz ensina como se faz.
const AULAS = {
  talha: 'Empilha dois potes. Pedra, areia e carvão tiram a sujeira. Embaixo, a água fica fresca.',
  camaA: 'Estica corda num quadro de madeira e forra com capim seco. Longe do chão, o corpo não perde calor.',
  machadoA: 'Você já sabe o caminho: pedra, cabo e corda. Esse machado é pro seu amigo.',
  picaretaA: 'Outra picareta, igual à sua. Dois quebrando, a pedra cede logo.',
  lancaA: 'Outra lança, igual à sua. Dois pescando, o jantar chega antes.',
  junta: 'Primeira missão: junte fruta, madeira e pedra. Galho caído e pedra solta dá pra pegar com a mão.',
  beber: 'Água do mar dá mais sede ainda. Mas tem um riozinho de água doce descendo da neblina. Vai lá!',
  comer: 'Comida enche a barra verde. Fruta engana a fome; peixe e carne assados sustentam de verdade.',
  dormir: 'Dormir recupera energia e vida. E presta atenção no que você sonhar.',
  pescar: 'Pescar é paciência. Fica parado na beira do rio, espera a sombra chegar perto e espeta.',
  cacar: 'Cutia e capivara são sua caça: chega devagar e mira bem. Da onça, não corre: anda pra trás, de frente pra ela.',
  explorar: 'Tem pistas escondidas nesse lugar. Olha bem o chão, que alguém deixou coisa pra trás.',
  limpar: 'Escolhe um quadrado e corta tudo que tem dentro. Junta material e abre espaço pra construir.',
  guardar: 'O que está no baú não pesa nas costas, e continua valendo pras construções.',
  preparar: 'Regra de aventureiro: ninguém sai sem arma, comida, água e remédio.',
  horta: 'Enterra uma fruta, joga água e espera. Regada, cresce no dobro da velocidade.',
  dancar: 'Quem está triste trabalha devagar. Então dança! Ninguém está olhando. Só eu.',
  covo: 'A armadilha pesca por você. É só passar lá e recolher os peixes.',
  reparar: 'Tudo que se usa, gasta. Leva pra estação com um pouco de material que fica novo.',
  curar: 'Isso é um elixir de cura. O gosto é horrível, mas funciona.',
  banho: 'Um banho de mar devolve o ânimo. E você está precisando...',
  passear: 'Dá uma volta. Quem anda sempre acha material pelo caminho.',
  aprender: 'Você ganha pontos quando sobe de nível. Com eles eu libero receitas na sua cabeça.',
  bancada: 'Vou te ensinar a montar uma estação de trabalho. É nela que nascem as ferramentas.',
  machado: 'Vou te ensinar a fazer um machado: pedra lascada, cabo de madeira e força no braço.',
  lanca: 'Vou te ensinar a fazer uma lança: vara comprida, pedra afiada na ponta e fibra amarrando. Com ela você pesca e caça.',
  fogueira: 'Vou te ensinar a fazer uma fogueira. Ela assa o que você pescar e espanta a onça de noite.',
  peixeA: 'Espeta o peixe num galho e deixa perto da brasa. Na brasa, não dentro do fogo!',
  mariscada: 'Cozinha o peixe com a alga. Depois entra o marisco: quando abrir, deixa ferver mais um pouco.',
  sal: 'Ferve a água do mar até quase secar. O sal desce, e o caldinho que sobra amarga: joga fora.',
  galpaoChao: 'Sobe a terra, soca com pedra e abre a valeta do lado. Chão alto seca rápido, e a água vai embora.',
  galpaoEsteio: 'Quanto mais alto o tronco, mais fundo o buraco. E amarra bem a travessa: corda frouxa dança no vento.',
  galpao: 'Amarra feixes grossos, de baixo pra cima, um cobrindo o outro. A água escorre e não entra.',
  defumador: 'Levanta uma casinha alta, tapa os lados com barro e deixa uma fresta em cima. Fogo baixo no chão, carne lá no alto.',
  carneD: 'Corta a carne bem fina, passa sal e pendura dentro da casinha. O fogo é só fumaça: se tiver chama, a carne cozinha em vez de secar.',
  carneA: 'Carne vai na brasa até dourar. Nada de comer crua, que faz mal.',
  assado: 'Fruta no espeto também assa. Fica docinha e enche mais.',
  abrigo: 'Encosta uns galhos numa vara deitada e tapa com folha, de baixo pra cima. Assim a chuva escorre.',
  cabana: 'Vou te ensinar a levantar uma cabana. Dentro dela você descansa na metade do tempo.',
  roupa: 'Vou resolver sua tanguinha: trança a fibra bem apertada que vira roupa.',
  soro: 'Pega fruta bem doce, água fervida e uma pitada de sal do mar. Isso é soro, e devolve o que seu corpo perdeu.',
  filtro: 'Num cone de fibra, põe pedrinha, areia e carvão. A água sai clarinha. Depois ela ainda precisa ferver.',
  bau: 'Vou te ensinar a fazer um baú. Você guarda o que não usa e anda leve.',
  cabaca: 'Ela já veio seca, escuta as sementes. Abre o topo, limpa e lava bem. Se amargar, não bebe.',
  horta_f: 'Vou te ensinar a fazer uma horta. Comida que nasce do lado de casa!',
  armadilha: 'Vou te ensinar a trançar uma armadilha. O peixe entra e não acha a saída.',
  elixir: 'Vou te ensinar a fazer um elixir: fruta e fibra fervidas na fogueira. Leva sempre com você.',
  picareta: 'Vou te ensinar a fazer uma picareta. Com ela você tira o dobro de pedra.',
  lasca: 'Bate uma pedra redonda bem na beirada de outra, meio de lado. Solta um caquinho que corta.',
  corda: 'Um fio sozinho arrebenta. Torce dois e enrola um no outro, pro lado contrário.',
  cavadeira: 'Raspa a ponta de um galho com a lasca, até ficar chata. Com ela você tira barro do chão.',
  panela: 'Mistura areia no barro, modela e deixa secar uns dias. Sem areia ele racha. Molhado, ele explode no fogo.',
  caldo: 'Panela de barro vai direto no fogo. Põe água, põe o peixe e deixa cozinhar sem pressa.',
  machadoP: 'Esfrega a pedra numa outra bem chata, com areia molhada, até ficar lisa. Lisa, ela não lasca à toa.',
  tocha: 'Enrola fibra num galho e passa a gosma que a árvore solta. Ela gruda e demora a queimar.',
  fornoBarro: 'Levanta uma cúpula de barro por cima do fogo. Ela segura o calor e assa por igual.',
  picaretaP: 'Põe areia molhada embaixo da vareta e gira. Quem fura a pedra é a areia.',
  carvao: 'Abafa a lenha e deixa só um furinho de ar. Sem ar, ela não vira cinza: vira carvão.',
  fole: 'Pulmão cansa. Costura um saco de couro com um bico de barro. Abre, aperta, e ele sopra.',
  fornoMetal: 'Faz um buraco forrado de barro, enche de carvão e sopra o fole por baixo, sem parar.',
  cobreB: 'Mói a pedra verde primeiro. E deixa o carvão encostado nela: é ele que solta o metal da pedra.',
  bronze: 'Cobre sozinho é mole. Derrete ele junto com a pedra escura: uma parte dela pra nove de cobre.',
  machadoB: 'Cava a forma do machado numa pedra e despeja o bronze dentro. O metal copia o buraco.',
  picaretaB: 'Faz o molde em duas metades, bem amarradas. E mão nenhuma por perto.',
  canoa: 'Põe brasa em cima do tronco e raspa o que queimar. O fogo cava por você.',
  enxada: 'Vira a lâmina pro seu lado e puxa, em vez de empurrar. Assim seu peso ajuda a cavar.',
  tear: 'Como a aranha: estica os fios na moldura e trança por dentro, senão não vira tecido firme.',
  pano: 'Desfia a folha da palmeira e torce pra fazer o fio. Sem torcer, ele arrebenta na hora de tecer.',
  panelaB: 'Bate, esquenta de novo pra amolecer e bate outra vez, até afinar sem rachar.',
  facaB: 'Afia um lado só, que fica mais firme, e prende bem o cabo. E anda com a ponta pra baixo.',
  lancaB: 'Faz a ponta oca atrás, como um dedal, e enfia a vara dentro dela.',
  pilao: 'Soca a raiz no fundo de um tronco cavado. Esmagada, ela vira a massa do beiju.',
  pao: 'Mandioca-brava crua é veneno. Soca, espreme, joga o caldo fora e assa a massa.',
  arpao: 'Deixa ele ir. Mas com uma corda amarrada.',
  espada: 'Tomara que pra nada. Mas a onça respeita.',
  flauta: 'Tampa os furos com o dedo e sopra você.',
  mochila: 'Prende o pano nos ombros com alças. Peso não é trabalho de braço; suas costas aguentam mais.',
  serra: 'Morde a madeira de pouquinho em pouquinho. Com muitos dentes.',
  tabua: 'A madeira tem um risco por dentro. Vai com ele, não contra ele.',
  bota: 'Faz um sapato. Com o couro bom, aquele do chá de casca.',
  rodaE: 'Tronco reto, senão trava. Com anel de bronze no apoio, ele gira liso e dura mais.',
  rodaP: 'Tábua larga, pra correnteza empurrar. E em cada pá, um gomo de bambu aberto, pra água subir.',
  rodaC: 'Abre o bambu no meio e tira os nós. A calha vai sempre descendo: água não sobe ladeira.',
  rodaM: 'Cada dente do eixo levanta o pilão e solta. Quem soca é o peso dele.',
  farofa: 'Farinha queima num piscar de olhos. Fogo baixo, e não para de mexer.',
  carroca: 'Rolar briga bem menos com o chão. Prende duas rodas de tábua num eixo e passa gordura.',
  arco: 'Vou te ensinar a fazer um arco e flecha. Dá pra caçar de longe e errar bem menos.',
};
// Toda fala da voz do céu é fixa porque existe gravada em voz/. Mudou alguma, rode voz/gera.py.
const VOZ = {
  busca: ['Então vai buscar o que falta.', 'Traga tudo que falta. Eu espero.', 'O mundo é seu mercado. Pega o que falta!', 'Falta pouco. Junta o resto e volta.', 'Ainda não dá. Primeiro, os materiais.', 'Olha em volta. O que falta está por aí.'],
  comer: ['Então vai comer, meu amigo!', 'Para tudo e vai comer.', 'Hora do rango!'],
  beber: ['Então bebe água!', 'Vai beber água, antes que você seque.', 'Hidratação, meu herói!'],
  dormir: ['Vai dormir. Eu fico de olho.', 'Descansa um pouco, que o jogo não foge.'],
  fogo: ['Fica um pouco perto do fogo. Nem toda hora precisa virar serviço.', 'O pesado já passou. Esquenta as mãos e deixa o corpo desacelerar.', 'Descansa aqui no quente. Quem para um pouco dorme melhor.'],
  madeira: ['A gente precisa de madeira. As árvores estão te esperando.', 'Traga madeira. Sem ela, nada fica de pé.', 'Mais madeira! E escolhe uma árvore grande.', 'A madeira está acabando. Vai atrás de mais.', 'Corta mais um pouco. Vai fazer falta.', 'Hoje o serviço é com as árvores.'],
  pedra: ['Agora, pedra. É ela que dá firmeza a tudo.', 'Traga pedra. Dobra o joelho, não a coluna!', 'Preciso que você junte pedra.', 'Falta pedra. Procure as que estão soltas no chão.', 'O trabalho vai exigir firmeza. Busque pedras lisas e pesadas.', 'Mais pedra. O que é firme dura mais.'],
  fibra: ['Está vendo aquele capim alto? Colhe umas fibras pra mim.', 'Fibra vira corda, e corda segura o mundo. Vai buscar!', 'Colha umas fibras pra mim.', 'Precisamos de fibra. O capim mais alto é o melhor.', 'Traga fibra. Quase tudo aqui se amarra com ela.', 'Corte o capim rente à base. Assim você aproveita a fibra toda.'],
  fruta: ['Os arbustos estão carregados. Vai colher.', 'Junte umas frutinhas. Vão ser úteis.', 'Colha frutas, e tente chegar com alguma na mão.', 'Busque frutas maduras, de cor forte e ainda firmes.', 'Um punhado de frutas dá energia. Colha com calma.', 'Colha umas frutas e deixe algumas pros bichos.'],
  expedicao: ['Prepara as pernas. É hora de viajar.', 'Vai cedo e volta antes do escuro.'],
  pescar: ['O rio está cheio. Vai pescar.', 'Tenha calma e mire bem. Hoje eu quero ver peixe.', 'Hoje o jantar está nadando.'],
  cacar: ['Vai caçar. Silêncio nos pés e firmeza na mão.', 'Tem caça por perto. Olhos abertos!'],
  limpar: ['Limpe uma área. Onde tem mato, vai ter casa.', 'Abra espaço nesse mato.', 'Um terreno limpo é o começo de tudo.'],
  guardar: ['Então guarda isso no baú, criatura.', 'Vai até o baú e alivia esse peso.', 'O baú existe pra isso. Pode usar!'],
  preparar: ['Prepare a mochila antes de sair.', 'Arma, comida, água e remédio. Confere tudo.'],
  explorar: ['Chegou a hora de explorar. Vai com cuidado.', 'Este lugar ainda esconde segredos. Procure.', 'Siga as pistas. Eu vejo você daqui de cima.'],
  horta: ['Vai cuidar da horta.', 'A terra devolve o que você dá. Cuida dela.', 'Sua horta está chamando.'],
  tocar: ['Pega a flauta e toca. Música também cuida da gente.', 'Toca alguma coisa. Este lugar anda quieto demais.', 'Descansa a ferramenta e toca um pouco.', 'Sopra devagar. O som sai melhor sem pressa.', 'O dia foi pesado. Uma música deixa ele mais leve.', 'Toca a flauta pra descansar. Uma música calma renova o fôlego.'],
  dancar: ['Então dança!', 'Larga tudo e dança um pouco.', 'Mostra esse gingado pra mim.'],
  covo: ['A armadilha está cheia. Vai recolher.', 'Tem peixe esperando na armadilha.'],
  reparar: ['Leva isso pra estação e conserta.', 'Quem cuida da ferramenta usa por mais tempo. Vai consertar.', 'Se quebrou, a gente conserta.'],
  curar: ['Toma o elixir. De uma vez só!', 'Bebe o elixir e respira.'],
  soro: ['Toma o soro. Devagar, um gole de cada vez.', 'Bebe esse soro e sossega essa barriga.'],
  banho: ['Vai pro mar. Um banho resolve muita coisa.'], passear: ['Vai dar uma volta. Areja essa cabeça.', 'Anda um pouco. O mundo tem surpresas.'],
  aprender: ['Presta atenção. Eu vou te ensinar uma coisa nova.', 'Abre a mente. Lá vem conhecimento!', 'Isso você ainda não sabe. Mas vai saber agora.'],
  fazer: ['Você já tem todos os itens necessários. Mãos à obra!', 'Agora faz. Do jeito que eu te ensinei.', 'Os materiais estão todos aí. Pode começar!', 'Faz com calma e faz bem feito.', 'Está tudo pronto. Só falta você.', 'Não perca tempo. Vai lá e termina.', 'Confia nas suas mãos. Elas já sabem o caminho.', 'Dá o seu melhor. Eu estou olhando.', 'Capricha nos detalhes. É neles que mora a diferença.', 'Chegou a hora. Mostra do que você é capaz.', 'Não falta mais nada. Pode fazer.', 'Um passo de cada vez, e vai ficar bom.'],
  estado: ['Como você está?'], inventario: ['O que você tem aí?'], tempo: ['Há quanto tempo você está aqui?'], lembra: ['Do que você se lembra?'], lugar: ['O que você acha deste lugar?'], missao: ['Qual é o plano?'],
  batizar: ['A partir de hoje, você vai ter um nome novo.'], ir: ['Vai até lá. Quero te mostrar uma coisa.', 'Caminha. Eu te guio.'], mover: ['Arruma essa mochila.'],
};
const VOZ_FOGUEIRA = { peixe: 'Vou te ensinar a fazer uma fogueira, pra cozinhar o peixe que você pescou. E ela ainda espanta a onça de noite.', carne: 'Vou te ensinar a fazer uma fogueira, pra cozinhar a carne que você caçou. E ela ainda espanta a onça de noite.' };
const CENAS = {
  barranco_vai: [['heroi', 'Esse barro daqui racha só de eu olhar pra ele.', 'pensar'], ['voce', 'Rio acima tem um barranco de barro liso. Dá pra ir e voltar no mesmo dia.'], ['heroi', 'Uma VIAGEM? Eu? Tá. Levo a vara, água e coragem. Já esqueci uma.', 'susto']],
  barranco_la: [['heroi', 'Parece que alguém cortou o morro com uma faca. Tem listra de toda cor!', 'olhar'], ['voce', 'Pega da listra cinza. Aperta na mão.'], ['heroi', 'Ela guardou a marca dos meus dedos! Esse barro presta atenção!', 'feliz']],
  barranco_volta: [['voce', 'Sua primeira expedição. Como foi?'], ['heroi', 'Foi longe, deu medo e eu me sujei inteiro. Quando é a próxima?', 'feliz']],
  gruta_vai: [['heroi', 'Forno eu tenho. Mas cadê a pedra que derrete?', 'pensar'], ['voce', 'Atrás do morro tem uma gruta com pedra verde. Lá dentro é escuro: leva a tocha.'], ['heroi', 'Escuro. Claro que é escuro. Nunca é um lugar com vista.', 'vergonha']],
  gruta_la: [['heroi', 'A parede inteira é VERDE! Voz, é tudo cobre!', 'feliz'], ['voce', 'Olha a tocha.'], ['heroi', 'Só mais uma pedra. ... Ih. Cadê a luz?', 'susto'], ['voce', 'Uma mão na parede. Agora sopra a brasa da tocha, devagar.'], ['heroi', 'Acendeu! Eu não tive medo. Eu tava... treinando o ouvido.', 'vergonha']],
  gruta_volta: [['voce', 'Na próxima, volta na metade da tocha.'], ['heroi', 'Na metade. Escrevi na mão. Com carvão. Já apagou.', 'pensar']],
  rioAcima_vai: [['heroi', 'Esse cobre amassa só de eu olhar feio pra ele.', 'falar'], ['voce', 'Falta a pedra escura e pesada. Ela dorme no fundo do rio, lá em cima, onde a água corre rasa.'], ['heroi', 'Uma pedra que dorme. Vou lá acordar ela.', 'feliz']],
  rioAcima_la: [['heroi', 'Achei uma pretinha! Do tamanho do meu dedão, e pesa mais que o pé.', 'susto'], ['voce', 'É essa. Escolhe pelo peso, não pela beleza.'], ['heroi', 'Que nem melancia. Deixa comigo!', 'feliz']],
  rioAcima_volta: [['heroi', 'Voltei com os bolsos cheios. Eu nem tenho bolso! Vim segurando.', 'feliz'], ['voce', 'Agora junta os dois metais no fogo. Sozinhos, eles cedem. Juntos, travam.']],
  virose: [
    ['heroi', 'Voz... minha barriga tá fazendo um barulho muito esquisito.', 'pensar'], ['heroi', 'Ai, ai, AI! Cadê o banheiro desse mundo?!', 'susto'],
    ['voce', 'Isso é virose. Faz dias que você bebe água direto do rio, sem limpar.'], ['heroi', 'Mas ela era tão transparente!', 'vergonha'],
    ['voce', 'O perigo é pequeno demais pra você enxergar. Calma, que isso tem remédio.'], ['heroi', 'E você só me avisa AGORA?!', 'susto'],
  ],
  recaida: [['heroi', 'Ah, não. De novo não... Minha barriga!', 'susto'], ['voce', 'Água do rio outra vez, não é? Toma o soro, e desta vez monta o filtro.']],
  curou: [
    ['voce', 'Que isso te sirva de lição: água de rio, só filtrada e fervida.'], ['heroi', 'Eu tinha a panela o tempo todo e tava bebendo água crua feito bicho!', 'vergonha'],
    ['voce', 'Primeiro um filtro pra sujeira. Depois, ferve na panela de barro.'], ['heroi', 'Filtra, ferve, espera. Beber água virou receita!', 'feliz'],
  ],
  // Doente ou zangado demais, ele cobra a voz. Ela não discute: acolhe e aponta o próximo passo.
  doente1: [['heroi', 'Voz, dá um jeito nisso! Eu não pedi pra estar aqui!', 'susto'], ['voce', 'Eu sei que não pediu. Mas eu não vou te deixar assim. Vamos fazer o soro.']],
  doente2: [['heroi', 'Você mora no céu e não consegue curar uma barriga?!', 'vergonha'], ['voce', 'Curar daqui, eu não consigo. Te ensinar a curar, sim. Um passo de cada vez.']],
  doente3: [['heroi', 'Eu quero a minha cama, um banheiro e um pedido de desculpas!', 'susto'], ['voce', 'Você tem razão. Eu devia ter avisado antes. Agora me deixa te ajudar.']],
  doente4: [['heroi', 'Quem me botou neste mundo vai ouvir poucas e boas!', 'susto'], ['voce', 'Pode reclamar à vontade. Só não desiste do remédio.']],
  zangado1: [['heroi', 'Chega! Eu não pedi pra cair neste mundo. Resolve isso, voz!', 'susto'], ['voce', 'Então para um pouco e respira. O trabalho pode esperar.']],
  zangado2: [['heroi', 'Todo dia é pega isso, faz aquilo. E de mim, quem cuida?', 'vergonha'], ['voce', 'Quem cuida sou eu. Larga a ferramenta e faz alguma coisa só por gosto.']],
  zangado3: [['heroi', 'Eu quero ir pra casa, e nem lembro onde ela fica!', 'vergonha'], ['voce', 'Eu ainda não sei te levar de volta. Mas eu estou aqui com você.']],
  ferveu: [['voce', 'Deixa borbulhar um pouco. O calor mata o que o filtro não segura.'], ['heroi', 'Voz, retiro metade do que eu falei de você na moita.', 'feliz']],
};
const VOZ_CENAS = Object.values(CENAS).flat().filter(c => c[0] === 'voce').map(c => c[1]);
const VOZ_NIVEL = 'Tem. E a cada nível você ganha três pontos pra aprender receitas novas.';
const VOZ_NOME = ['Antes de tudo: como você se chama?', 'Calma, uma hora volta. Por enquanto, vou te chamar de Tanguinha.', 'Então escolhe você. Como você quer ser chamado?', 'Então é assim que eu vou te chamar.', 'Tanguinha fica de reserva.', 'Muito prazer. Agora, mãos à obra.'];
const VOZ_INTRO = ['Não se preocupe! Você foi transportado para um jogo de sobrevivência.', 'Quem guia você neste jogo sou eu. Eu ensino, você faz, e a gente te mantém vivo.', 'Primeiro você vai precisar de ferramentas e comida.'];
// Devolve [frase, é aula].
function vozDiz(o) {
  const l = o.ordens || [o.ordem], d = l[l.length - 1], primeira = objetivoAtual() && objetivoAtual().id === 'junta' && l.length > 1;
  const k = primeira ? 'junta' : d.t === 'pegar' ? null : d.t === 'fazer' || d.t === 'aprender' && S.aulas.aprender ? (d.k === 'horta' ? 'horta_f' : d.k) : d.t;
  if (k && AULAS[k] && !S.aulas[k]) { S.aulas[k] = true; return [k === 'fogueira' && S.inv.peixe + S.inv.carne ? VOZ_FOGUEIRA[S.inv.peixe ? 'peixe' : 'carne'] : AULAS[k], true]; }
  if (d.t === 'fazer' && tardeAgora() && S.leveDia !== dia()) { S.leveDia = dia(); return [varia('vleve', VOZ_RITMO.leve), false]; }
  const q = /^Buscar tudo/.test(o.txt) || l.length > 1 && d.t === 'pegar' ? 'busca' : d.t === 'pegar' ? d.r : d.t;
  if (naUnha(q)) return [varia('vsolto' + q, VOZ_SOLTO[q]), false];
  return [varia('v' + q, VOZ[q] || VOZ.fazer), false];
}

// Como ele reage quando recebe a tarefa.
const REACAO = {
  algodao: ['Vou pentear palmeira. Olha onde a vida me trouxe.', 'Fio de palmeira! Vou lá desfiar com jeitinho.'],
  madeira: ['Lá vou eu brigar com árvore.', 'Madeira. Claro. Sempre madeira.', 'Desculpa aí, árvore. Nada pessoal.', 'Árvore, a gente precisa conversar.', 'Se eu ganhasse um biscoito por tora...', 'Hoje eu durmo com cheiro de serragem.', 'Vou lá. Mas a bolha da minha mão vai junto.', 'Meu ombro ainda lembra da última árvore.', 'Madeira! Hoje eu escolho uma mais fininha.', 'Se a árvore cair pro meu lado, foi um prazer te conhecer.'],
  pedra: ['Pedra de novo? Minhas costas mandam lembranças.', 'Já sei: a mais pesada é a que presta, né?', 'Vou procurar uma com cara de poucos amigos.', 'Pedra. A única coisa aqui mais teimosa que eu.', 'Lá vou eu fazer carinho em pedra.', 'Se cair no meu pé, você vai ouvir daí de cima.', 'Meus joelhos já estão pedindo férias.', 'Vou buscar. Alguém aí tem um carrinho de mão?', 'Quem diria que eu ia ficar exigente com pedra?'],
  fibra: ['Vou arrancar mato. Que carreira gloriosa.', 'Capim eu pego. Só não me pede pra comer.', 'Esse capim corta o dedo da gente. Vou com jeitinho.', 'Mais capim? Vou acabar virando vaca.', 'Eu já tô ficando verde de tanto mato.', 'Lá vou eu pentear o matagal.', 'Agachar, puxar, levantar. Quem precisa de academia?', 'Se sair um sapo daí, eu volto correndo.', 'Vou lá. Já ouço o mato rindo de mim.'],
  fruta: ['Frutinha outra vez... tá, eu vou.', 'Vou colher. Mas uma eu como no caminho.', 'Fruta! Essa missão eu gosto.', 'Vou lá ver se os passarinhos deixaram alguma.', 'Colher fruta é o meu tipo de serviço pesado.', 'Uma pra você, duas pra mim.', 'Fruta de sobremesa. E de entrada. E de almoço.'],
  expedicao: ['Uma VIAGEM? Tchau, casa! Não chora.', 'Lá vou eu. Se eu demorar, guarda meu jantar.'],
  pescar: ['Deixa comigo e com meu olhar de águia.', 'Peixinho, peixinho... vem com o papai.', 'Se eu cair na água, a culpa é sua.'],
  cacar: ['Vou no modo silencioso. Shhh!', 'Desculpa, bichinho. É você ou minha barriga.', 'Hoje o jantar corre. Vamos ver quem corre mais.'],
  beber: ['Finalmente uma ordem que presta!', 'Já tô correndo!', 'Água! Sai da frente!'],
  comer: ['Não precisa falar duas vezes!', 'Opa, essa missão é a minha cara.', 'Enfim, o melhor momento do dia.'],
  dormir: ['Não fica me olhando dormir, hein?', 'Cinco minutinhos só...', 'Aleluia!'],
  fogo: ['Ficar parado olhando o fogo? Nasci pra isso!', 'Opa! Serviço de esquentar a mão eu aceito.', 'Até que enfim uma ordem quentinha.'],
  fazer: ['Hora de mostrar meu talento.', 'Peraí que o artista vai trabalhar.', 'Se ficar torto, é estilo.', 'Segura essa!', 'Deixa comigo. Eu acho.', 'Dessa vez vai sair bonito.', 'Licença, que agora é trabalho sério.', 'Se der certo, fui eu. Se der errado, foi o vento.', 'Mãos, não me decepcionem.', 'Vamos lá, antes que eu esqueça como faz.'],
  reparar: ['Vamos dar um jeito nessa velharia.', 'Mais fácil consertar do que fazer outra, né?'],
  limpar: ['Vou passar o rodo nesse mato!', 'Faxina no meio da selva. Era só o que faltava.', 'Sai da frente que eu tô com vontade.'],
  explorar: ['Tá, mas se eu sumir, você avisa alguém?', 'Mistério! Agora você falou a minha língua.', 'Vou. Mas com um pé atrás.'],
  preparar: ['Arma, lanche e coragem. A coragem eu finjo.', 'Vou me arrumar que nem herói de verdade.'],
  guardar: ['Ufa! Já não era sem tempo.', 'Minhas costas agradecem.', 'Bora esvaziar essa bagunça.', 'Tudo no baú. Sou um homem organizado agora.', 'Já vou andar mais leve!'],
  horta: ['Quem diria, virei agricultor.', 'Vou conversar com as plantinhas. Dizem que ajuda.'],
  dancar: ['Não ri, hein!', 'Abre espaço que eu vou me soltar!'],
  covo: ['Vamos ver quem caiu na minha armadilha.', 'Pesca pra preguiçoso. Adorei!'],
  soro: ['Eu tomo qualquer coisa, só faz isso parar!', 'Se piorar, eu volto pra te assombrar.'],
  curar: ['Tem que ser tudo de uma vez?', 'Lá vem aquele gosto horrível...'],
  passear: ['Vou esticar as pernas.', 'Passeio! Sem pressa nenhuma.'], banho: ['Tá dizendo que eu tô fedendo?', 'Banho? Se a água estiver gelada, eu volto correndo.'],
  ir: ['Tá, vou lá ver.', 'Andar de novo? Tá bom, vai.'], mover: ['Peraí que eu arrumo isso.'],
};
// Sem alegria ele vira um resmungão: reclama da ordem, do lugar e até da voz.
const RABUGICE = {
  pegar: ['Pega isso, pega aquilo... Pega você!', 'De novo?! Essas coisas brotam na sua cabeça?', 'Vou. Mas vou de cara feia.', 'E o meu salário, sai quando?'],
  fazer: ['Faço. Mas não me peça pra sorrir.', 'Se ficar torto, ficou. Hoje é isso.', 'Claro, eu faço tudo nesta espelunca.'],
  comer: ['Comer eu como. Mas reclamando.', 'Aposto que tá sem sal.'], beber: ['Água. Sempre água. Nem um suquinho?'], dormir: ['Finalmente uma ordem que preste.', 'Vou dormir pra não ter que te ouvir.'],
  dancar: ['Dançar? Com essa cara? ... Tá, só um pouquinho.', 'Eu danço, mas ninguém pode ver.'],
  outro: ['Ah, tá. Mais uma ideia brilhante.', 'Fácil mandar aí de cima, né?', 'Tá, tá, tá. Já ouvi.', 'Eu devia ter ficado deitado naquela areia.'],
};
const RESMUNGO = ['Esse sol. Essa areia. Essa areia ENTRA em tudo.', 'Até o passarinho tá rindo de mim.', 'Quem inventou mosquito não tinha o que fazer.', 'Eu tinha uma vida, sabia? Não lembro qual, mas aposto que tinha sofá.', 'Que árvore feia. Pronto, falei.', 'Tudo pesa. O machado pesa, a pedra pesa, você pesa.', 'Nesse lugar não tem nem um banquinho decente.', 'Se alguém me mandar pegar mais uma pedra, eu grito.'];
let resmungo = 0;
function reage(ordens, jaTinha) {
  const d = ordens[ordens.length - 1];
  if (rabugento() && !jaTinha && !['soro', 'curar', 'moita', 'fugir'].includes(d.t)) return varia('rab' + d.t, RABUGICE[d.t] || RABUGICE.outro);
  if (jaTinha) return varia('fila', ['Calma, eu só tenho dois braços! Termino isto e já vou.', 'Tá, tá, entra na fila.', 'Uma coisa de cada vez, voz!']);
  if (!['comer', 'beber', 'dormir', 'curar', 'guardar'].includes(d.t)) {
    if (S.fome < 30) return varia('comfome', ['Com essa fome? Tá bom, mas eu vou reclamando.', 'Eu vou. Mas se eu desmaiar de fome, a culpa é sua.']);
    if (S.sede < 30) return varia('comsede', ['Trabalhar com a boca seca desse jeito? Tá, eu vou.']);
    if (S.energia < 25) return varia('comsono', ['Eu tô um caco, mas tá bom...', 'Só mais essa, hein? Depois eu quero cama.']);
    if (horaDeDormir() && PESADO.has(d.t)) return varia('teimoso', RITMO.teimoso);
  }
  const itens = ordens.filter(o => o.t === 'pegar');
  if (itens.length > 1 && ordens.length === itens.length) return varia('compras', ['Isso é uma missão ou uma lista de compras?', 'Tudo isso? Tá bom, chefe da lista.', 'Já entendi: sou o entregador oficial.']);
  if (d.t === 'pegar' && naUnha(d.r)) return varia('rsolto' + d.r, REACAO_SOLTO[d.r]);
  return varia('r' + (d.t === 'pegar' ? d.r : d.t), REACAO[d.t === 'pegar' ? d.r : d.t] || ['Tá bom, vamos ver no que dá.']);
}
const NIVEIS = ['Senti um arrepio bom. Tô mais forte!', 'Olha o braço, voz. Olha o braço!', 'Isso! Tô ficando perigoso.', 'Subi de novo! Quem é a tanguinha agora?'];
// Enquanto espera ordem, ele cutuca a voz.
const CUTUCA = ['Voz? Você ainda tá aí?', 'Alô? O céu caiu no sono?', 'Eu fico aqui parado, bonito, esperando. Sem problema.', 'Se demorar muito eu começo a conversar com a palmeira.', 'Você foi buscar um café e me largou aqui, foi?'];
let paradoHa = 0, proximoCutuco = 40, olhaVontade = 0;
function vontadePropria(dt) {
  if (conversando || quemFala || pendente || fechaCartao || heroi.pose === 'dormir' || relogio - acordouEm < 5) return; // o bom dia vem antes de qualquer reclamação
  paradoHa = fila.length ? 0 : paradoHa + dt; if (fila.length) proximoCutuco = 40;
  if ((olhaVontade += dt) < 1) return;
  olhaVontade = 0;
  if (rabugento() && (resmungo += 1) > 38) { resmungo = 0; fala('heroi', varia('resmungo', RESMUNGO)); poseConversa = null; return; }
  const v = corpoPede();
  if (!v) S.pediu = '';
  else if (S.pediu !== v[0]) {
    S.pediu = v[0];
    // Se já está indo resolver, não precisa reclamar.
    const f = fila[0]; if (f && ['comer', 'beber', 'dormir', 'guardar', 'dancar', 'curar', 'soro', 'moita', 'fugir'].includes(f.t)) return;
    if (/^fraco/.test(v[0]) && !longe()) {
      // No automático ele larga o serviço e se cuida: ninguém trabalha com a vida escorrendo.
      if (auto && !(f && f.t === 'encena')) { if (S.fome < 15 && comida()) fila.unshift({ t: 'comer', auto: true }); if (S.sede < 15) fila.unshift({ t: 'beber', auto: true }); }
      if (!S.aulas.fraco) { S.aulas.fraco = true; return void conversa(async () => { await fala('heroi', varia(v[0], v[2]), 'susto'); await fala('voce', VOZ_FRACO); }); }
    }
    fala('heroi', varia(v[0], v[2])); poseConversa = null;
    return;
  }
  if (!auto && paradoHa > proximoCutuco) { paradoHa = 0; proximoCutuco = 90; conversa(() => fala('heroi', varia('cutuca', CUTUCA))); }
}
// O filtro grande e a mesa do Felício.
const POUCA_AGUA = ['O filtro está quase vazio. Busquem água antes da sede chegar.', 'Olha o risco do filtro. Está secando.', 'Encham o filtro enquanto ainda tem água nele.'];
const ENCHEU = ['Filtro cheio! Hoje ninguém passa sede.', 'Cheinho até a boca! O filtro, não eu.', 'Pronto, água pra nós dois!'];
const SATISFEITO = { agua: ['Água boa. Nem parece que fui eu que busquei.', 'Matou a sede. Uma preocupação a menos.'], comida: ['Tá quente. Tô esperando a parte ruim.', 'Comi tudo. Não sobrou nem pro azar.'] };
// Antes do machado e da picareta: só vale o que já está no chão.
const VOZ_SOLTO = {
  madeira: ['Procura galho caído embaixo das árvores. O que já secou queima melhor.', 'Junta os galhos do chão. Sem machado, árvore em pé não dá nada.'],
  pedra: ['Tem pedra solta perto das grandes. Pega as que cabem na mão.', 'Junta as pedras soltas. As grandes são duras demais pra mão.'],
};
const REACAO_SOLTO = {
  madeira: ['Galho no chão é brinde da floresta. Aceito!', 'Esse aqui a árvore já largou. Nem vai sentir falta.', 'Abaixa, pega, levanta. Isso é academia, né?'],
  pedra: ['Pedrinha solta, vem comigo!', 'Essa cabe na mão. Aquela grandona ali me dá medo.', 'Pedra pequena também é pedra. Eu acho.'],
};
const COMENTA_SOLTO = { madeira: ['Um bom feixe de galho!', 'Tudo sequinho. Vai pegar fogo fácil!', 'Tem farpa no meu dedo. Deixa, já somos amigos.'], pedra: ['Essa aqui tem cara de sapo.', 'Escolhi as mais simpáticas.', 'Eu guardava no bolso. Se eu tivesse bolso.'] };
const SEM_SOLTO = { madeira: 'Já catei todo galho do chão. Pra cortar árvore, só com um machado!', pedra: 'Acabou a pedra solta! Na grandona eu não vou na unha nem morto.' };
// O amanhecer de quem estava acordado: no primeiro dia ele acabou de chegar.
const PRIMEIRO_SOL = ['Olha, o sol nascendo! Pelo menos isso aqui funciona igual.'];
const VIROU_A_NOITE = ['Clareou, e eu ainda tô em pé! Bom dia, voz. Eu acho.', 'O sol chegou antes do meu sono. Bom dia, voz!', 'Virei a noite! Até a minha sombra tá com olheira.'];
// O dia tem ritmo: a voz abre a manhã, chama de volta quando o sol baixa e encerra a noite.
const VOZ_FRACO = 'Com fome ou com sede, sua vida vai caindo. A sede derruba mais rápido. Então bebe primeiro, e come depois.';
const VOZ_RITMO = {
  manha: ['Bom dia, herói. Tem bastante luz pela frente. Vamos usar bem.', 'O dia está inteiro na sua mão. Vou dizer o que eu faria com ele.', 'Estica as costas primeiro. Corpo frio se machuca à toa. Pronto? Então escuta.', 'De cabeça descansada a gente erra menos. Por isso o plano vem agora.', 'Levanta, que a manhã passa depressa. Já sei por onde a gente começa.', 'O ar ainda está fresco. É a melhor hora pra trabalhar.', 'Bom te ver de pé. Esfrega os olhos, que hoje tem o que fazer.', 'Já acordou? Já reclamou? Ótimo. Vamos ao que interessa.'],
  retoma: ['Ficou coisa de ontem pra trás. Começa por ela, enquanto o braço está descansado.', 'O serviço de ontem não fugiu. Eu conferi.', 'Lembra do que a gente deixou pra hoje? Então. Hoje chegou.', 'Eu disse que dava pra esperar clarear. Clareou.', 'A noite não fez o trabalho por você. Vamos retomar.', 'Tarefa adiada pesa na cabeça o dia todo. Tira essa da frente logo cedo.'],
  tarde: ['O sol está baixando. Larga o pesado e volta, que no escuro buraco não avisa.', 'Chega de ir longe por hoje. Vem enquanto ainda dá pra enxergar o chão.', 'Vem pra perto da fogueira. A onça sai pra caçar quando a luz vai embora.', 'Para com o que pesa. Braço cansado erra o golpe, e quem sofre é o pé.', 'Volta agora. Corpo suado, no vento da noite, esfria depressa.', 'As sombras já estão compridas. Com pouca luz, todo caminho parece o mesmo. Volta.', 'Recolhe suas coisas e vem. O que fica largado no chão, de noite, vira tropeço.', 'Hora de voltar pro fogo. Ele espanta bicho, mas só protege quem está do lado.'],
  leve: ['Agora é serviço de mão. As pernas já trabalharam bastante.', 'Faz com calma. O dia está acabando, mas o capricho não.', 'Este cabe no restinho de luz, e dá pra fazer perto do fogo.', 'Tenho uma coisa mansa pra você. Não precisa correr atrás de nada.', 'Adianta isto hoje, e amanhã você já começa na frente.', 'Nada de carregar peso. Este se resolve com paciência.', 'Um trabalho tranquilo ajuda o corpo a entender que a noite vem.', 'Fica por aqui mesmo. Ainda dá tempo de deixar uma coisa pronta.'],
  amanha: ['Isso fica pra amanhã. No escuro, você só acerta o próprio dedo.', 'Agora não. Quem trabalha com sono acaba fazendo tudo de novo.', 'Deixa pra quando clarear. Os bichos enxergam bem de noite. Você, não.', 'Sem ver onde pisa, você torce o tornozelo e perde a semana. Vai de manhã.', 'Longe da fogueira, a esta hora, o jantar é você. Espera o sol.', 'Amanhã. O corpo se conserta dormindo, e esse serviço pede ele inteiro.', 'De noite você gasta o dobro da força e faz metade. Com luz, rende.'],
  noite: ['Deita. O que falta espera, e espera calado.', 'Boa noite, herói. Você rendeu mais do que reclamou. E olha que reclamou.', 'Por hoje chega. Dorme, antes que você invente mais serviço.', 'Vai descansar. Dormir também é trabalho, e esse ninguém faz no seu lugar.', 'O dia acabou e você continua aqui. Pra mim, foi um dia bom. Boa noite.', 'Chega de conversa. Quanto mais cedo você apaga, melhor você acorda.', 'Larga tudo aí e descansa. Amanhã a gente resolve. Boa noite.', 'Solta os ombros e respira devagar. O resto, o cansaço faz.', 'Dorme bem, herói. Quando clarear, eu te chamo.'],
};
const RITMO = {
  noite: ['Boa noite, voz. Se a onça perguntar, eu me mudei.', 'Medo do escuro, eu? Eu só fecho o olho pra não ter que olhar. Boa noite!', 'Eu nem tô com sono. Só vou descansar a... a...', 'Fala alguma coisa de vez em quando, tá? É pra VOCÊ não se sentir só.', 'Boa noite. Só me acorda se aparecer um café.', 'Até amanhã, voz. Se eu roncar, finge que é o mar.', 'Tomara que eu sonhe com lasanha. Se acabar antes da sobremesa, eu vou reclamar.', 'Que estalo foi esse?! ... Ah. Foi meu joelho. Boa noite.', 'Hoje eu venci! Não sei bem o quê, mas venci. Boa noite, voz.', 'Dorme bem você também. Céu dorme? Amanhã você me conta.'],
  amigo: ['Boa noite. Se chover em cima da gente, a culpa é minha.', 'Hoje acabou melhor do que eu tinha calculado. Vou refazer a conta deitado.', 'Dorme tranquilo. Eu já me preocupei pela gente.', 'Na moto, eu cochilava no sinal fechado. Aqui ninguém buzina. Estranho.', 'Pode fechar o olho. Se vier bicho, eu tô mais perto. Ele começa por mim.', 'Você fez muita coisa hoje. Eu reparei. Agora dorme.', 'Amanhã a gente continua. Se der. Acho que dá.'],
  teimoso: ['Agora?! Até o sol já bateu o ponto, voz!', 'Tá bom, eu vou. Mas se eu abraçar uma árvore, foi por engano.', 'Nesse breu? Vou de mão esticada, que nem quem procura o banheiro.', 'Eu não tô com medo. Essa tremedeira é entusiasmo.', 'Você que manda. Mas quem vai acordar todo torto sou eu.', 'Vou, vou! Mas vou cantando bem alto, pra bicho nenhum chegar perto. Nenhum!'],
  fogo: ['O fogo estala, e eu nem me assusto mais. Quase nem me assusto.', 'Se eu olhar bem, aquela labareda parece uma galinha.', 'Minha frente tá assando e minhas costas tão congelando. Equilíbrio!', 'Dava pra ficar aqui até... Uaaah... até sempre.', 'Ninguém me pediu nada por um minuto inteiro. Que chique.', 'Esse foguinho é a minha televisão. Só tem um canal, mas é bom.', 'Olha as faíscas subindo. Será que alguma chega aí em cima?'],
};
