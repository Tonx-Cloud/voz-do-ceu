// Árvore de tecnologia, do nível 1 ao 100. Só dados: nada aqui está ligado ao jogo ainda.
// Mesmo formato de RECEITAS (n, art, nv, c, onde, vem, repete, dica), mais:
// era e cat = onde aparece na árvore, pre = o que precisa ter antes, p = pontos pra aprender,
// dura = golpes até quebrar, rende = quanto tira por golpe (só ferramenta de coleta),
// como = como se faz de verdade, calor = graus que a receita pede, alcanca = graus que a estação atinge,
// licenca = onde o jogo foge da vida real, e por quê. Fontes em fontes.md.
// Quem tem "vem" é aprendido de graça junto com o outro item.

const ERAS_ARVORE = [
  { k: 'primitiva', n: 'Idade da pedra', sub: 'Do seixo lascado ao bronze', de: 1, ate: 15, cor: '#d2b377' },
  { k: 'madeira', n: 'Era da madeira', sub: 'Bronze, e do 29 em diante ferro', de: 16, ate: 50, cor: '#c08c58' },
  { k: 'pedra', n: 'Era da pedra e do ferro', sub: 'Aço, lentes e laboratório', de: 51, ate: 65, cor: '#aebabc' },
  { k: 'industria', n: 'Era das máquinas', sub: 'Vapor, eletricidade e petróleo', de: 66, ate: 80, cor: '#e08a68' },
  { k: 'futuro', n: 'Hoje: alta tecnologia', sub: 'Do forno elétrico ao robô', de: 81, ate: 100, cor: '#58e0e8' },
];
const eraDoNivel = nv => ERAS_ARVORE.find(e => nv <= e.ate);

// Material que se pega na natureza. com = qualquer uma destas serve; com vazio = na mão.
const PICARETAS = ['picareta', 'picaretaP', 'picaretaB', 'picaretaF', 'picaretaA', 'britadeira', 'laser'], MACHADOS = ['machado', 'machadoP', 'machadoB', 'machadoF', 'machadoA', 'motosserra', 'laser'];
const MATERIAIS_ARVORE = {
  fruta: { n: ['frutinha', 'frutinhas'], nv: 1, com: [], de: 'arbustos' },
  madeira: { n: ['madeira', 'madeiras'], nv: 1, com: [], de: 'galhos e árvores' },
  pedra: { n: ['pedra', 'pedras'], nv: 1, com: [], de: 'seixos do rio e pedras do chão' },
  fibra: { n: ['fibra', 'fibras'], nv: 1, com: [], de: 'capim e casca de árvore' },
  agua: { n: ['gole de água', 'goles de água'], nv: 1, com: [], de: 'rio; crua, deixa ele enjoado' },
  bambu: { n: ['bambu', 'bambus'], nv: 1, com: ['lasca'], de: 'touceira de taquara, planta nativa do Brasil', novo: 1 },
  cara: { n: ['cará', 'carás'], nv: 1, com: ['cavadeira'], de: 'raiz debaixo da terra; tem que cozinhar', novo: 1 },
  peixe: { n: ['peixe cru', 'peixes crus'], nv: 2, com: ['lanca', 'armadilha', 'arpao'], de: 'rio' },
  carne: { n: ['carne crua', 'carnes cruas'], nv: 2, com: ['lanca', 'arco', 'lancaB', 'besta', 'mosquete', 'dardo'], de: 'caça' },
  couro: { n: ['couro', 'couros'], nv: 2, com: ['faca', 'facaB'], de: 'caça', novo: 1 },
  argila: { n: ['barro', 'barros'], nv: 3, com: ['cavadeira', 'pa'], de: 'beira do rio', novo: 1 },
  milho: { n: ['espiga de milho', 'espigas de milho'], nv: 5, com: ['horta'], de: 'horta', novo: 1 },
  areia: { n: ['areia', 'areias'], nv: 5, com: ['pa'], de: 'praia', novo: 1 },
  algodao: { n: ['algodão', 'algodões'], nv: 9, com: ['enxada'], de: 'horta; é planta nativa do Nordeste', novo: 1 },
  cobre: { n: ['pedra de cobre', 'pedras de cobre'], nv: 9, com: PICARETAS, de: 'pedras com manchas verdes', novo: 1 },
  estanho: { n: ['pedra de estanho', 'pedras de estanho'], nv: 10, com: PICARETAS, de: 'pedras escuras e pesadas no fundo do rio', novo: 1 },
  sal: { n: ['sal', 'sais'], nv: 20, com: ['salina'], de: 'salina', novo: 1 },
  calcario: { n: ['calcário', 'calcários'], nv: 21, com: PICARETAS, de: 'paredão branco', novo: 1 },
  mel: { n: ['favo de mel', 'favos de mel'], nv: 27, com: ['colmeia'], de: 'colmeia', novo: 1 },
  minerio: { n: ['minério de ferro', 'minérios de ferro'], nv: 29, com: PICARETAS.slice(2), de: 'pedras vermelhas; ele vê desde o começo, mas não consegue derreter' },
  enxofre: { n: ['enxofre', 'enxofres'], nv: 41, com: PICARETAS.slice(1), de: 'fontes quentes', novo: 1 },
  latex: { n: ['látex', 'látex'], nv: 74, com: ['facaB'], de: 'corte na seringueira, árvore da Amazônia', novo: 1 },
  petroleo: { n: ['barril de petróleo', 'barris de petróleo'], nv: 75, com: ['pocoPetroleo'], de: 'torre de petróleo', novo: 1 },
  bauxita: { n: ['bauxita', 'bauxitas'], nv: 81, com: PICARETAS.slice(4), de: 'terra vermelha', novo: 1 },
  litio: { n: ['lítio', 'lítios'], nv: 85, com: PICARETAS.slice(4), de: 'pedras lilases', novo: 1 },
};

const ARVORE = {
  /* ---- Idade da pedra (1 a 15): do seixo ao bronze ---- */
  bancada: { n: 'pedra de trabalho', art: 'a', nv: 1, cat: 'estação', c: { pedra: 3 }, dica: 'onde ele lasca, amarra e conserta as coisas', como: 'Uma pedra chata no chão serve de apoio pra bater, raspar e amarrar.' },
  lasca: { n: 'lasca de pedra', art: 'uma', nv: 1, cat: 'material', c: { pedra: 1 }, onde: 'bancada', repete: 1, dica: 'a primeira coisa que corta', como: 'Bate um seixo redondo e duro na borda de um quartzo ou sílex: solta uma lasca fina que corta.' },
  faca: { n: 'faca de bambu', art: 'uma', nv: 1, cat: 'ferramenta', pre: ['lasca'], c: { bambu: 1, lasca: 1 }, onde: 'bancada', dura: 40, dica: 'limpa peixe e tira o couro da caça', como: 'Serra o bambu com a lasca, racha ao comprido e raspa a beirada, que fica afiada.' },
  corda: { n: 'corda de fibra', art: 'uma', nv: 1, cat: 'material', c: { fibra: 3 }, onde: 'bancada', repete: 1, dica: 'amarra quase tudo', como: 'Torce dois feixes de fibra pra um lado e enrola um no outro pro lado contrário.' },
  cavadeira: { n: 'vara de cavar', art: 'uma', nv: 1, cat: 'ferramenta', pre: ['lasca'], c: { madeira: 1, lasca: 1 }, onde: 'bancada', dura: 40, rende: 1, dica: 'tira cará e barro do chão', como: 'Raspa a ponta de um galho grosso com a lasca até ficar chata.' },

  acendedor: { n: 'varinha de fogo', art: 'uma', nv: 2, p: 1, cat: 'ferramenta', pre: ['lasca'], c: { madeira: 2, corda: 1 }, onde: 'bancada', dura: 40, dica: 'faz brasa do nada', como: 'Gira uma vareta seca numa tábua com um furinho até o pó virar brasa.' },
  fogueira: { n: 'fogueira', art: 'a', nv: 2, p: 1, cat: 'estação', alcanca: 900, pre: ['acendedor'], c: { madeira: 4, pedra: 3 }, dica: 'assa comida, ferve água e espanta onça', como: 'Assopra a brasa num ninho de fibra seca e põe galho fino, depois grosso, com pedras em volta.' },
  peixeA: { n: 'peixe assado', art: 'um', nv: 2, vem: 'fogueira', cat: 'comida', c: { peixe: 1 }, onde: 'fogueira', calor: 200, repete: 1, dica: 'enche bem a barriga', como: 'Espeta num galho verde e deixa do lado da brasa, não em cima da chama.' },
  carneA: { n: 'carne assada', art: 'uma', nv: 2, vem: 'fogueira', cat: 'comida', c: { carne: 1 }, onde: 'fogueira', calor: 200, repete: 1, dica: 'a comida que mais sustenta', como: 'Assa devagar na brasa até não ter mais parte crua.' },
  assado: { n: 'espetinho de fruta', art: 'um', nv: 2, vem: 'fogueira', cat: 'comida', c: { fruta: 2 }, onde: 'fogueira', calor: 150, repete: 1, dica: 'lanche rápido', como: 'Fruta no espeto, um minuto perto da brasa.' },
  soro: { n: 'soro', art: 'um', nv: 2, vem: 'fogueira', cat: 'saúde', c: { fruta: 3 }, onde: 'fogueira', calor: 100, repete: 1, dica: 'cura a virose', como: 'Água fervida com fruta doce e uma pitada de cinza salgada, bebida aos golinhos.', licenca: 'soro caseiro de verdade leva sal e açúcar medidos; aqui é simplificado' },
  lanca: { n: 'lança', art: 'uma', nv: 2, p: 1, cat: 'arma', pre: ['lasca'], c: { madeira: 2, lasca: 1 }, onde: 'fogueira', calor: 200, dura: 22, dica: 'pesca e caça', como: 'Aponta uma vara com a lasca e gira a ponta na brasa: a parte tostada raspa fácil e fica fina e seca.' },
  machado: { n: 'machado', art: 'um', nv: 2, p: 1, cat: 'ferramenta', pre: ['corda'], c: { madeira: 2, pedra: 2, corda: 1 }, onde: 'bancada', dura: 45, rende: 2, dica: 'dobra a madeira', como: 'Lasca uma pedra dos dois lados, encaixa num cabo rachado e amarra com corda.' },
  roupa: { n: 'roupa de fibra', art: 'uma', nv: 2, p: 1, cat: 'roupa', c: { fibra: 6 }, onde: 'bancada', dica: 'chega de tanguinha', como: 'Trança a fibra com a mão, igual esteira.' },
  cabaca: { n: 'cabaça', art: 'uma', nv: 2, p: 1, cat: 'água', pre: ['lasca'], c: { madeira: 2, fibra: 3 }, onde: 'bancada', dica: 'leva água junto', como: 'Seca o fruto da cabaceira, corta a boca com a lasca e tira o miolo.' },
  filtro: { n: 'filtro de água', art: 'um', nv: 2, p: 1, cat: 'água', pre: ['fogueira'], c: { fibra: 4, madeira: 3, pedra: 4 }, onde: 'fogueira', dica: 'tira a sujeira da água antes de ferver', como: 'Um cone de fibra com capim, areia e carvão da fogueira, pendurado num tripé. Depois ainda tem que ferver.' },
  aguaF: { n: 'água fervida', art: 'uma', nv: 2, vem: 'filtro', cat: 'água', pre: ['cabaca'], c: { agua: 1, pedra: 1 }, onde: 'fogueira', calor: 100, repete: 1, dica: 'água que não dá enjoo nem virose', como: 'Esquenta pedras na brasa e joga dentro da cuia com água até borbulhar. Não precisa de panela.' },

  panela: { n: 'panela de barro', art: 'uma', nv: 3, p: 1, cat: 'água', pre: ['cavadeira', 'fogueira'], c: { argila: 4 }, onde: 'fogueira', calor: 700, dica: 'ferve água direto no fogo e cozinha', como: 'Enrola cobrinhas de barro, alisa, deixa secar uns dias e queima coberta de lenha.' },
  ensopado: { n: 'ensopado de carne', art: 'um', nv: 3, vem: 'panela', cat: 'comida', pre: ['panela'], c: { carne: 1, cara: 2, agua: 1 }, onde: 'fogueira', calor: 100, repete: 1, dica: 'enche a barriga e esquenta por dentro', como: 'Carne e cará picados cozinhando na panela até o caldo engrossar.' },
  caldo: { n: 'caldo de peixe', art: 'um', nv: 3, vem: 'panela', cat: 'comida', pre: ['panela'], c: { peixe: 1, cara: 1, agua: 1 }, onde: 'fogueira', calor: 100, repete: 1, dica: 'mata a fome e a sede juntas', como: 'Peixe limpo e cará fervendo juntos na panela.' },
  cabana: { n: 'cabana', art: 'a', nv: 3, p: 1, cat: 'casa', pre: ['machado', 'corda'], c: { madeira: 12, pedra: 6, fibra: 8 }, dica: 'dorme na metade do tempo', como: 'Forquilhas fincadas no chão, varas amarradas e palha de baixo pra cima, pra água escorrer.' },
  armadilha: { n: 'armadilha de peixe', art: 'a', nv: 3, p: 1, cat: 'comida', pre: ['faca'], c: { madeira: 5, fibra: 6 }, dica: 'pesca sozinha', como: 'Um cesto com a boca em funil: o peixe entra fácil e não acha a saída.' },
  picareta: { n: 'picareta', art: 'uma', nv: 4, p: 1, cat: 'ferramenta', pre: ['corda'], c: { madeira: 4, pedra: 3 }, onde: 'bancada', dura: 45, rende: 2, dica: 'dobra a pedra', como: 'Uma pedra comprida e pontuda amarrada de lado num cabo.' },
  arco: { n: 'arco e flecha', art: 'um', nv: 4, p: 1, cat: 'arma', pre: ['corda', 'lasca'], c: { madeira: 5, fibra: 6, pedra: 2 }, onde: 'bancada', dura: 40, dica: 'caça de longe', como: 'Madeira que enverga, corda bem torcida e flecha de taquara com ponta de lasca.' },
  bau: { n: 'baú', art: 'um', nv: 4, p: 1, cat: 'casa', pre: ['machado'], c: { madeira: 8, pedra: 2 }, dica: 'guarda o peso', como: 'Racha um tronco, cava o meio com brasa e raspa com pedra. A outra metade vira tampa.' },
  pa: { n: 'pá', art: 'uma', nv: 5, p: 1, cat: 'ferramenta', pre: ['machado'], c: { madeira: 4, lasca: 1 }, onde: 'bancada', dura: 60, rende: 2, dica: 'dobra o barro e pega areia', como: 'Talha uma lâmina larga num pedaço só de madeira dura.' },
  horta: { n: 'horta', art: 'a', nv: 5, p: 1, cat: 'comida', pre: ['cavadeira'], c: { madeira: 4, pedra: 2, fibra: 3 }, dica: 'comida que cresce sozinha', como: 'Guarda a melhor semente, afofa a terra com a vara e rega.' },
  elixir: { n: 'elixir', art: 'um', nv: 5, p: 1, cat: 'saúde', pre: ['panela'], c: { fruta: 2, fibra: 3 }, onde: 'fogueira', calor: 100, repete: 1, dica: 'recupera a vida', como: 'Ervas e fruta fervidas na panela até virar um chá grosso.', licenca: 'chá de erva não cura machucado na hora' },
  machadoP: { n: 'machado de pedra polida', art: 'um', nv: 6, p: 1, cat: 'ferramenta', pre: ['machado'], c: { pedra: 4, madeira: 2, corda: 1 }, onde: 'bancada', dura: 70, rende: 3, dica: 'triplica a madeira', como: 'Esfrega uma pedra dura com areia e água numa laje até a borda ficar lisa. Leva dias, mas não lasca.' },
  tocha: { n: 'tocha', art: 'uma', nv: 6, p: 1, cat: 'energia', pre: ['fogueira'], c: { madeira: 2, fibra: 4, corda: 1 }, onde: 'fogueira', calor: 200, dica: 'trabalha de noite sem medo', como: 'Fibra com resina de árvore enrolada na ponta de um galho verde.' },
  cama: { n: 'cama de palha', art: 'uma', nv: 6, p: 1, cat: 'casa', pre: ['cabana'], c: { madeira: 4, fibra: 10, corda: 2 }, onde: 'bancada', dica: 'dormir rende mais', como: 'Um estrado de varas amarradas, longe do chão úmido, com palha seca por cima.' },
  fornoBarro: { n: 'forno de barro', art: 'o', nv: 7, p: 2, cat: 'estação', alcanca: 1000, pre: ['panela'], c: { argila: 10, pedra: 6 }, dica: 'guarda o calor: assa pão e queima barro direito', como: 'Fogo embaixo, peças em cima e uma cúpula de barro com palha segurando o calor.' },
  picaretaP: { n: 'picareta de pedra polida', art: 'uma', nv: 7, p: 1, cat: 'ferramenta', pre: ['picareta', 'machadoP'], c: { pedra: 5, madeira: 3, corda: 1 }, onde: 'bancada', dura: 70, rende: 3, dica: 'triplica a pedra', como: 'O mesmo polimento do machado, com um furo feito girando vareta e areia.' },
  carvao: { n: 'carvão', art: 'um', nv: 8, p: 1, cat: 'material', pre: ['fornoBarro'], c: { madeira: 2 }, onde: 'fornoBarro', calor: 450, repete: 1, dica: 'queima bem mais quente que lenha', como: 'Queima a lenha abafada, quase sem ar: sai a fumaça e fica só o carvão.' },
  fole: { n: 'fole', art: 'um', nv: 8, p: 1, cat: 'energia', pre: ['faca'], c: { couro: 2, madeira: 2, argila: 1 }, onde: 'bancada', dica: 'sopra ar no fogo e aumenta o calor', como: 'Um saco de couro que abre e aperta, com um bico de barro que aguenta o fogo.' },
  canoa: { n: 'canoa', art: 'uma', nv: 8, p: 1, cat: 'transporte', pre: ['machadoP'], c: { madeira: 16, corda: 1 }, dica: 'atravessa o rio e pesca no fundo', como: 'Cava um tronco inteiro com brasa e machado polido, e raspa o que queimou.' },
  fornoMetal: { n: 'forno de fundição', art: 'o', nv: 9, p: 2, cat: 'estação', alcanca: 1200, pre: ['fornoBarro', 'fole', 'carvao'], c: { argila: 8, pedra: 6, carvao: 2 }, dica: 'o primeiro forno que derrete metal', como: 'Um buraco forrado de barro, cheio de carvão, com o fole soprando sem parar.' },
  cobreB: { n: 'cobre', art: 'um', nv: 9, vem: 'fornoMetal', cat: 'material', c: { cobre: 2, carvao: 1 }, onde: 'fornoMetal', calor: 1100, repete: 1, dica: 'o primeiro metal, bonito mas mole', como: 'Pedra verde moída com carvão em brasa. A 1.085 graus o cobre derrete e escorre.' },
  enxada: { n: 'enxada', art: 'uma', nv: 9, p: 1, cat: 'ferramenta', pre: ['horta', 'picaretaP'], c: { pedra: 2, madeira: 3, corda: 1 }, onde: 'bancada', dura: 70, dica: 'dobra a horta e planta algodão', como: 'Uma lâmina de pedra polida amarrada atravessada no cabo.' },
  bronze: { n: 'bronze', art: 'um', nv: 10, p: 2, cat: 'material', pre: ['fornoMetal'], c: { cobreB: 2, estanho: 1, carvao: 1 }, onde: 'fornoMetal', calor: 1000, repete: 1, dica: 'mais duro que o cobre e mais fácil de derreter', como: 'Uma parte de estanho pra nove de cobre no mesmo pote de barro. Despeja num molde de pedra.', licenca: 'a mistura de verdade tem uns 10% de estanho; aqui é 1 pra 2 pra não virar repetição' },
  tear: { n: 'tear', art: 'o', nv: 10, p: 1, cat: 'estação', pre: ['enxada', 'corda'], c: { madeira: 6, corda: 4 }, dica: 'tece o algodão', como: 'Fios esticados numa armação de varas, e outro fio passando por cima e por baixo.' },
  pano: { n: 'pano', art: 'um', nv: 10, vem: 'tear', cat: 'material', c: { algodao: 2 }, onde: 'tear', repete: 1, dica: 'vira mochila, vela e balão', como: 'Torce o algodão em fio com um fuso e tece.' },
  machadoB: { n: 'machado de bronze', art: 'um', nv: 11, p: 1, cat: 'ferramenta', pre: ['machadoP'], c: { bronze: 3, madeira: 2 }, onde: 'fornoMetal', calor: 1000, dura: 110, rende: 4, dica: '4 madeiras por golpe', como: 'Bronze derretido num molde de pedra. Depois bate a beirada fria pra endurecer o fio.' },
  panelaB: { n: 'caldeirão de bronze', art: 'um', nv: 11, p: 1, cat: 'comida', pre: ['panela'], c: { bronze: 4 }, onde: 'fornoMetal', calor: 1000, dica: 'cozinha 3 ensopados de uma vez e não quebra', como: 'Chapas de bronze batidas bem finas e presas uma na outra com rebites.' },
  facaB: { n: 'faca de bronze', art: 'uma', nv: 11, p: 1, cat: 'ferramenta', pre: ['faca'], c: { bronze: 1, madeira: 1 }, onde: 'fornoMetal', calor: 1000, dura: 110, dica: 'dobra o couro e corta a carne pra cozinhar', como: 'Lâmina de molde, afiada numa pedra molhada, com cabo de madeira.' },
  picaretaB: { n: 'picareta de bronze', art: 'uma', nv: 12, p: 1, cat: 'ferramenta', pre: ['picaretaP'], c: { bronze: 3, madeira: 3 }, onde: 'fornoMetal', calor: 1000, dura: 110, rende: 4, dica: '4 pedras ou minérios por golpe', como: 'Molde comprido de duas partes, com buraco pro cabo.' },
  lancaB: { n: 'lança de bronze', art: 'uma', nv: 12, p: 1, cat: 'arma', pre: ['lanca'], c: { bronze: 1, madeira: 2 }, onde: 'fornoMetal', calor: 1000, dura: 80, dica: 'caça bicho grande', como: 'Ponta oca de bronze encaixada na vara, em vez de amarrada.' },
  pilao: { n: 'pilão', art: 'um', nv: 12, p: 1, cat: 'comida', pre: ['horta', 'machadoP'], c: { madeira: 8, pedra: 2 }, onde: 'bancada', dica: 'transforma milho em farinha', como: 'Um toco cavado com brasa e um pau pesado pra socar.' },
  pao: { n: 'pão de milho', art: 'um', nv: 12, vem: 'pilao', cat: 'comida', pre: ['pilao'], c: { milho: 2, agua: 1 }, onde: 'fornoBarro', calor: 250, repete: 1, dica: 'comida leve pra viagem', como: 'Farinha e água amassadas, assadas na parede quente do forno.' },
  arpao: { n: 'arpão', art: 'um', nv: 13, p: 1, cat: 'arma', pre: ['lanca', 'corda'], c: { madeira: 3, bronze: 1, corda: 3 }, onde: 'bancada', dura: 60, dica: 'fisga peixe grande e puxa de volta', como: 'Ponta com farpas que solta da vara e fica presa numa corda.' },
  espada: { n: 'espada de bronze', art: 'uma', nv: 13, p: 2, cat: 'arma', c: { bronze: 5, couro: 1 }, onde: 'fornoMetal', calor: 1000, dura: 90, dica: 'enfrenta onça de perto', como: 'Lâmina e cabo fundidos juntos num molde comprido, e o fio batido a frio.' },
  flauta: { n: 'flauta', art: 'uma', nv: 14, p: 1, cat: 'comunicação', pre: ['faca'], c: { bambu: 2, fibra: 1 }, onde: 'bancada', dica: 'anima mais que dançar', como: 'Um gomo de taquara com furos feitos com ponta em brasa.' },
  mochila: { n: 'mochila', art: 'uma', nv: 14, p: 2, cat: 'roupa', pre: ['tear', 'faca'], c: { pano: 3, couro: 2, corda: 2 }, onde: 'bancada', dica: 'leva mais comida e elixir na expedição', como: 'Pano costurado com agulha de osso e alças de couro.' },
  serra: { n: 'serra de bronze', art: 'uma', nv: 15, p: 2, cat: 'ferramenta', c: { bronze: 2, madeira: 2 }, onde: 'fornoMetal', calor: 1000, dura: 90, dica: 'corta tora em tábua', como: 'Chapa fina de bronze com dentes riscados na beirada. Corta puxando.' },
  tabua: { n: 'tábua', art: 'uma', nv: 15, vem: 'serra', cat: 'material', pre: ['serra'], c: { madeira: 2 }, onde: 'bancada', repete: 1, dica: 'base de toda construção de madeira', como: 'Prende o tronco e serra ao comprido, reto e sem pressa.' },
  bota: { n: 'bota de couro', art: 'uma', nv: 15, p: 1, cat: 'roupa', pre: ['faca'], c: { couro: 3, corda: 1 }, onde: 'bancada', dica: 'anda mais rápido', como: 'Couro curtido com casca de árvore, furado e amarrado com tira.' },

  /* ---- Era da madeira (16 a 50): bronze, e do 29 em diante ferro ---- */
  carroca: { n: 'carroça', art: 'uma', nv: 16, p: 2, cat: 'transporte', pre: ['serra'], c: { tabua: 8, corda: 2, bronze: 1 }, onde: 'bancada', dica: 'traz o dobro de material por viagem', como: 'Rodas de tábuas juntas girando num eixo engraxado com gordura.' },
  poco: { n: 'poço', art: 'o', nv: 18, p: 3, cat: 'água', pre: ['pa'], c: { pedra: 14, tabua: 4, corda: 4 }, dica: 'água mais limpa na porta de casa', como: 'Cava até a terra ficar molhada e reveste de pedra pra não desabar.' },
  salina: { n: 'salina', art: 'a', nv: 20, p: 3, cat: 'comida', pre: ['pa'], c: { argila: 8, tabua: 4 }, dica: 'o sol seca o mar e sobra sal', como: 'Tanques rasos de barro: entra água do mar, o sol seca e o sal fica.' },
  carneSeca: { n: 'carne seca', art: 'uma', nv: 20, vem: 'salina', cat: 'comida', c: { carne: 2, sal: 1 }, onde: 'fogueira', calor: 60, repete: 1, dica: 'não estraga na expedição', como: 'Fatia fina, esfrega sal e pendura no sol e na fumaça.' },
  cal: { n: 'cal', art: 'uma', nv: 21, p: 2, cat: 'material', pre: ['fornoBarro'], c: { calcario: 2, carvao: 1 }, onde: 'fornoBarro', calor: 850, repete: 1, dica: 'reboca e pinta as paredes de branco', como: 'Queima a pedra branca um dia inteiro e joga água: ela se desmancha em pó.' },
  arado: { n: 'arado', art: 'um', nv: 22, p: 3, cat: 'comida', pre: ['enxada'], c: { bronze: 3, tabua: 4, corda: 2 }, onde: 'bancada', dica: 'abre uma plantação grande', como: 'Uma ponta de metal numa trave de madeira, puxada em linha reta.', licenca: 'na vida real quem puxa é boi, que não existia no Brasil antigo' },
  veleiro: { n: 'barco a vela', art: 'um', nv: 23, p: 3, cat: 'transporte', pre: ['canoa', 'tear'], c: { tabua: 12, pano: 6, corda: 4 }, dica: 'chega nas ilhas em volta', como: 'Tábuas costuradas com corda, frestas tapadas com resina e um pano pra pegar vento.' },
  telha: { n: 'telha', art: 'uma', nv: 24, p: 2, cat: 'material', pre: ['fornoBarro'], c: { argila: 2 }, onde: 'fornoBarro', calor: 900, repete: 1, dica: 'telhado que não pega fogo', como: 'Barro moldado numa forma curva, seco na sombra e queimado no forno.' },
  sabao: { n: 'sabão', art: 'um', nv: 25, p: 2, cat: 'saúde', pre: ['panela'], c: { carne: 1, carvao: 1, agua: 1 }, onde: 'fogueira', calor: 100, repete: 1, dica: 'banho que evita doença', como: 'Gordura fervida com água de cinza até engrossar.' },
  sino: { n: 'sino', art: 'o', nv: 26, p: 3, cat: 'comunicação', c: { bronze: 5, corda: 1, tabua: 2 }, onde: 'fornoMetal', calor: 1000, dica: 'chama todos os moradores de uma vez', como: 'Bronze despejado entre dois moldes de barro, um dentro do outro.' },
  colmeia: { n: 'colmeia', art: 'a', nv: 27, p: 2, cat: 'comida', pre: ['serra'], c: { tabua: 6, corda: 2 }, dica: 'dá mel todo dia', como: 'Uma caixa com um enxame de jataí, abelha brasileira sem ferrão.' },
  vidro: { n: 'vidro', art: 'um', nv: 28, p: 3, cat: 'material', pre: ['fornoMetal', 'cal'], c: { areia: 3, cal: 1, carvao: 1 }, onde: 'fornoMetal', calor: 1100, repete: 1, dica: 'janela, lente e garrafa', como: 'Areia limpa com cinza e cal: a cinza faz a areia derreter com menos calor.' },
  elixirF: { n: 'elixir forte', art: 'um', nv: 28, p: 2, cat: 'saúde', pre: ['elixir', 'panelaB'], c: { mel: 2, fruta: 3, agua: 1 }, onde: 'fogueira', calor: 100, repete: 1, dica: 'recupera a vida inteira', como: 'Fruta e ervas apuradas no caldeirão, com mel no final.', licenca: 'remédio de jogo' },
  fornalha: { n: 'fornalha de ferro', art: 'a', nv: 29, p: 3, cat: 'estação', alcanca: 1350, pre: ['fornoMetal', 'bronze'], c: { pedra: 12, argila: 10, carvao: 6 }, dica: 'esquenta mais que o forno do bronze', como: 'Uma chaminé alta de barro e pedra, com dois foles e camadas de carvão e minério.' },
  barra: { n: 'barra de ferro', art: 'uma', nv: 29, vem: 'fornalha', cat: 'material', c: { minerio: 2, carvao: 1 }, onde: 'fornalha', calor: 1275, repete: 1, dica: 'mais duro que o bronze e tem em todo canto', como: 'O ferro não derrete: vira uma esponja em brasa, que tem que bater pra tirar a sujeira.' },
  forja: { n: 'forja', art: 'a', nv: 30, p: 3, cat: 'estação', alcanca: 1250, pre: ['fornalha', 'fole'], c: { pedra: 14, bronze: 2, barra: 4, carvao: 4 }, dica: 'dá forma ao ferro na martelada', como: 'Brasa com fole do lado de uma bigorna: esquenta até ficar laranja e bate.' },
  machadoF: { n: 'machado de ferro', art: 'um', nv: 30, p: 3, cat: 'ferramenta', pre: ['machadoB'], c: { barra: 3, madeira: 3 }, onde: 'forja', calor: 1100, dura: 160, rende: 5, dica: '5 madeiras por golpe', como: 'Dobra a barra em brasa em volta de um pino, que deixa o buraco do cabo, e afina o fio.' },
  picaretaF: { n: 'picareta de ferro', art: 'uma', nv: 31, p: 3, cat: 'ferramenta', pre: ['picaretaB'], c: { barra: 3, madeira: 3 }, onde: 'forja', calor: 1100, dura: 160, rende: 5, dica: '5 pedras ou minérios por golpe', como: 'Estica as duas pontas em brasa e esfria na água pra endurecer.' },
  prego: { n: 'prego', art: 'um', nv: 31, p: 2, cat: 'material', pre: ['forja'], c: { barra: 1 }, onde: 'forja', calor: 1100, repete: 1, dica: 'segura casa de dois andares', como: 'Vareta de ferro em brasa, uma ponta fina e a outra achatada na martelada.' },
  besta: { n: 'besta', art: 'uma', nv: 32, p: 3, cat: 'arma', pre: ['arco'], c: { tabua: 4, corda: 3, barra: 3 }, onde: 'forja', calor: 1100, dura: 90, dica: 'flecha forte que quase não erra', como: 'Um arco preso numa coronha, com gatilho de metal que segura a corda armada.' },
  engrenagem: { n: 'engrenagem', art: 'uma', nv: 33, p: 3, cat: 'material', pre: ['forja'], c: { barra: 1, madeira: 1 }, onde: 'forja', calor: 1100, repete: 1, dica: 'faz uma força virar outra', como: 'Uma roda com dentes iguais, que encaixa nos dentes de outra.' },
  armadura: { n: 'armadura', art: 'uma', nv: 34, p: 3, cat: 'roupa', pre: ['forja'], c: { barra: 8, couro: 3 }, onde: 'forja', calor: 1100, dica: 'aguenta o dobro de pancada', como: 'Chapas de ferro curvadas em brasa e presas em tiras de couro.' },
  papel: { n: 'papel', art: 'um', nv: 35, p: 2, cat: 'material', pre: ['tear', 'panela'], c: { fibra: 4, agua: 1 }, onde: 'bancada', repete: 1, dica: 'pra anotar e desenhar', como: 'Fibra cozida e batida até virar papa, pescada com uma peneira e seca.' },
  moinho: { n: 'moinho de vento', art: 'o', nv: 36, p: 3, cat: 'energia', pre: ['pilao', 'tear'], c: { tabua: 12, pedra: 10, telha: 6, engrenagem: 4, pano: 4 }, dica: 'faz farinha sozinho', como: 'O vento gira as pás de pano, e as engrenagens passam o giro pra pedra que mói.' },
  mapa: { n: 'mapa', art: 'um', nv: 38, p: 3, cat: 'comunicação', c: { papel: 3, carvao: 1 }, onde: 'bancada', dica: 'marca os lugares já visitados', como: 'Conta os passos entre um lugar e outro e desenha em escala.' },
  ponte: { n: 'ponte', art: 'a', nv: 39, p: 3, cat: 'transporte', c: { tabua: 14, pedra: 10, prego: 8 }, dica: 'liga os dois lados do rio', como: 'Estacas batidas no fundo do rio, vigas por cima e tábuas pregadas.' },
  bussola: { n: 'bússola', art: 'uma', nv: 40, p: 3, cat: 'comunicação', pre: ['mapa'], c: { barra: 1, bronze: 2, vidro: 1 }, onde: 'bancada', dica: 'aponta pra próxima pista', como: 'Uma agulha de ferro esfregada numa pedra ímã sempre aponta pro norte.' },
  polvora: { n: 'pólvora', art: 'uma', nv: 41, p: 3, cat: 'material', c: { carvao: 1, enxofre: 2 }, onde: 'bancada', repete: 1, dica: 'abre caminho na pedra', como: 'Carvão, enxofre e salitre moídos separados e misturados úmidos.', licenca: 'o salitre ficou de fora da receita pra simplificar' },
  canhao: { n: 'canhão', art: 'o', nv: 42, p: 3, cat: 'arma', pre: ['sino'], c: { bronze: 10, tabua: 6, polvora: 4 }, onde: 'fornoMetal', calor: 1000, dica: 'guarda o muro e espanta bicho grande', como: 'A mesma técnica do sino: bronze fundido num molde comprido.' },
  tijolo: { n: 'tijolo', art: 'um', nv: 43, p: 2, cat: 'material', pre: ['fornoBarro'], c: { argila: 3 }, onde: 'fornoBarro', calor: 950, repete: 1, dica: 'parede reta e forno que aguenta mais', como: 'Barro prensado numa forma de madeira, seco e queimado por dias.', licenca: 'na vida real vem bem antes; aqui espera a casa de tijolo' },
  oculos: { n: 'óculos', art: 'os', nv: 45, p: 3, cat: 'saúde', c: { vidro: 2, bronze: 1 }, onde: 'bancada', dica: 'mira melhor e acha coisa pequena', como: 'Dois vidros gastos com areia fina até ficarem curvos, num arame.' },
  lampiao: { n: 'lampião', art: 'um', nv: 46, p: 3, cat: 'energia', pre: ['tocha'], c: { vidro: 2, barra: 1, mel: 1 }, onde: 'bancada', dica: 'luz que não apaga na chuva', como: 'Um pavio na cera de abelha, com vidro em volta protegendo do vento.' },
  prensa: { n: 'prensa de livros', art: 'a', nv: 48, p: 3, cat: 'comunicação', pre: ['papel'], c: { tabua: 10, engrenagem: 3, barra: 4 }, dica: 'ensina os moradores mais rápido', como: 'Letrinhas de metal soltas, tinta e um parafuso grande que aperta o papel.' },
  guindaste: { n: 'guindaste', art: 'o', nv: 50, p: 3, cat: 'construção', c: { tabua: 14, corda: 8, engrenagem: 4 }, dica: 'levanta pedra e corta o tempo das obras', como: 'Corda passando por roldanas: cada roldana divide o peso.', licenca: 'existia bem antes; aqui chega junto da casa de pedra' },

  /* ---- Era da pedra e do ferro (51 a 65): aço ---- */
  altoForno: { n: 'alto-forno', art: 'o', nv: 51, p: 3, cat: 'estação', alcanca: 1600, pre: ['fornalha'], c: { tijolo: 16, pedra: 10, barra: 4 }, dica: 'derrete o ferro de verdade e faz aço', como: 'Uma torre de tijolo que nunca apaga, com vento forte soprado por baixo.' },
  aco: { n: 'aço', art: 'um', nv: 51, vem: 'altoForno', cat: 'material', c: { barra: 2, carvao: 2 }, onde: 'altoForno', calor: 1500, repete: 1, dica: 'mais duro e mais leve que o ferro', como: 'Ferro com um tiquinho de carvão dentro. A mais quebra, a menos entorta.' },
  machadoA: { n: 'machado de aço', art: 'um', nv: 52, p: 3, cat: 'ferramenta', pre: ['machadoF'], c: { aco: 3, tabua: 2 }, onde: 'forja', calor: 1100, dura: 220, rende: 6, dica: 'dois fios: 6 madeiras por golpe', como: 'Aço em brasa, mergulhado na água e reaquecido de leve pra não trincar.' },
  picaretaA: { n: 'picareta de aço', art: 'uma', nv: 53, p: 3, cat: 'ferramenta', pre: ['picaretaF'], c: { aco: 3, tabua: 2 }, onde: 'forja', calor: 1100, dura: 220, rende: 6, dica: '6 pedras ou minérios por golpe', como: 'Uma ponta fina pra furar e outra larga pra arrancar.' },
  mosquete: { n: 'mosquete', art: 'um', nv: 55, p: 3, cat: 'arma', pre: ['besta', 'canhao'], c: { aco: 4, tabua: 3, polvora: 3 }, onde: 'forja', calor: 1100, dura: 120, dica: 'caça de muito longe', como: 'Uma chapa de aço enrolada em volta de uma vareta e soldada na martelada vira o cano.' },
  mina: { n: 'mina', art: 'a', nv: 56, p: 3, cat: 'construção', pre: ['picaretaA'], c: { tabua: 14, prego: 10, polvora: 6 }, dica: 'traz minério e carvão sozinha', como: 'Um túnel escorado com madeira, seguindo a veia do minério.' },
  luneta: { n: 'luneta', art: 'uma', nv: 57, p: 3, cat: 'comunicação', pre: ['oculos'], c: { vidro: 2, bronze: 2 }, onde: 'bancada', dica: 'enxerga pista de longe', como: 'Duas lentes de óculos num tubo: uma junta a luz, a outra aumenta.' },
  microscopio: { n: 'microscópio', art: 'um', nv: 58, p: 3, cat: 'saúde', pre: ['luneta'], c: { vidro: 3, bronze: 3 }, onde: 'bancada', dica: 'mostra o que deixa a água suja', como: 'As lentes da luneta ao contrário, bem pertinho da coisa.' },
  relogio: { n: 'relógio', art: 'um', nv: 59, p: 3, cat: 'comunicação', c: { engrenagem: 5, bronze: 3, vidro: 1 }, onde: 'bancada', dica: 'organiza os turnos dos moradores', como: 'Um pêndulo balança sempre no mesmo tempo e solta um dente da engrenagem por vez.' },
  laboratorio: { n: 'laboratório', art: 'o', nv: 61, p: 3, cat: 'estação', alcanca: 1000, pre: ['microscopio'], c: { tijolo: 12, telha: 8, vidro: 8, bronze: 3 }, dica: 'mistura remédio e material novo', como: 'Vidros, balança e fogo pequeno, com tudo medido e anotado.' },
  pomada: { n: 'pomada', art: 'uma', nv: 62, p: 2, cat: 'saúde', c: { mel: 1, enxofre: 1, fibra: 2 }, onde: 'laboratorio', calor: 60, repete: 1, dica: 'fecha machucado durante a luta', como: 'Mel, enxofre em pó e erva misturados morninhos.' },
  semeadeira: { n: 'semeadeira', art: 'uma', nv: 64, p: 3, cat: 'comida', pre: ['arado'], c: { aco: 3, tabua: 6, engrenagem: 3 }, onde: 'forja', calor: 1100, dica: 'planta a horta inteira sozinha', como: 'A roda gira um copinho que solta uma semente por vez no sulco.' },

  /* ---- Era das máquinas (66 a 80) ---- */
  vapor: { n: 'máquina a vapor', art: 'a', nv: 66, p: 3, cat: 'energia', pre: ['altoForno'], c: { aco: 8, engrenagem: 6, cobreB: 4 }, onde: 'forja', calor: 1100, dica: 'move as máquinas com água fervendo', como: 'A água ferve, o vapor empurra um pistão e o pistão gira uma roda.' },
  paraRaio: { n: 'para-raios', art: 'o', nv: 67, p: 2, cat: 'energia', c: { cobreB: 4, barra: 3 }, onde: 'forja', calor: 1100, dica: 'protege a base nas tempestades', como: 'Uma ponta de metal no alto e um cabo de cobre levando o raio pro chão.' },
  balao: { n: 'balão', art: 'o', nv: 68, p: 3, cat: 'transporte', pre: ['tear'], c: { pano: 16, corda: 6, carvao: 6 }, dica: 'mostra o mapa visto do alto', como: 'Ar quente é mais leve: enche o pano por baixo e ele sobe.' },
  vacina: { n: 'vacina', art: 'uma', nv: 69, p: 3, cat: 'saúde', pre: ['microscopio'], c: { vidro: 1, mel: 1, agua: 1 }, onde: 'laboratorio', repete: 1, dica: 'protege os moradores o ano todo', como: 'Uma amostra bem fraquinha da doença ensina o corpo a se defender.', licenca: 'a receita é simbólica' },
  torno: { n: 'torno mecânico', art: 'o', nv: 69, p: 3, cat: 'estação', pre: ['vapor'], c: { aco: 8, engrenagem: 4, tabua: 4 }, dica: 'faz peça de metal com medida certa', como: 'A peça gira e uma lâmina de aço parada vai tirando fatias.' },
  fio: { n: 'fio de cobre', art: 'um', nv: 69, vem: 'torno', cat: 'material', c: { cobreB: 1 }, onde: 'torno', repete: 1, dica: 'leva a eletricidade', como: 'Puxa o cobre por furos cada vez menores.' },
  pilha: { n: 'pilha', art: 'uma', nv: 70, p: 2, cat: 'energia', c: { cobreB: 2, estanho: 1, sal: 1 }, onde: 'laboratorio', repete: 1, dica: 'eletricidade de bolso', como: 'Discos de dois metais empilhados, com pano molhado em água salgada no meio.' },
  trem: { n: 'trem', art: 'o', nv: 71, p: 3, cat: 'transporte', pre: ['vapor', 'carroca'], c: { aco: 16, engrenagem: 6, carvao: 10 }, onde: 'torno', dica: 'liga a base às minas distantes', como: 'Máquina a vapor em cima de rodas de aço, num trilho liso.' },
  fabrica: { n: 'fábrica', art: 'a', nv: 71, p: 3, cat: 'construção', pre: ['vapor'], c: { tijolo: 24, aco: 8, engrenagem: 6 }, dica: 'faz barra, tábua e prego sozinha', como: 'Uma máquina a vapor gira um eixo no teto, e correias tocam todas as outras.' },
  gerador: { n: 'gerador', art: 'o', nv: 72, p: 3, cat: 'energia', pre: ['vapor'], c: { fio: 10, aco: 6, engrenagem: 4 }, onde: 'torno', dica: 'dá eletricidade pra base inteira', como: 'Um ímã girando perto de um rolo de fio empurra eletricidade nele.' },
  concreto: { n: 'concreto', art: 'um', nv: 73, p: 2, cat: 'material', pre: ['cal'], c: { calcario: 1, argila: 1, areia: 1, pedra: 1 }, onde: 'altoForno', calor: 1450, repete: 1, dica: 'aguenta prédio alto', como: 'Calcário e barro torrados viram cimento. Com areia, brita e água, vira pedra de novo.' },
  telegrafo: { n: 'telégrafo', art: 'o', nv: 74, p: 2, cat: 'comunicação', pre: ['sino'], c: { fio: 10, pilha: 2, bronze: 2 }, onde: 'bancada', dica: 'dá ordem pro ajudante de longe', como: 'Aperta a chave e um ímã bate do outro lado do fio: curto e longo viram letra.' },
  borracha: { n: 'borracha', art: 'uma', nv: 74, p: 2, cat: 'material', c: { latex: 2, enxofre: 1 }, onde: 'laboratorio', calor: 140, repete: 1, dica: 'pneu, bota e capa de fio', como: 'Látex cozido com enxofre para de grudar e fica elástico.' },
  pocoPetroleo: { n: 'torre de petróleo', art: 'a', nv: 75, p: 3, cat: 'construção', pre: ['vapor'], c: { aco: 12, engrenagem: 4, tabua: 8 }, dica: 'puxa petróleo do fundo da terra', como: 'Uma broca pesada fura fundo, e a bomba puxa o óleo.' },
  combustivel: { n: 'combustível', art: 'um', nv: 75, vem: 'pocoPetroleo', cat: 'material', c: { petroleo: 1 }, onde: 'laboratorio', calor: 350, repete: 1, dica: 'alimenta os motores', como: 'Esquenta o petróleo e separa cada vapor na sua altura.' },
  lampada: { n: 'lâmpada', art: 'uma', nv: 76, p: 2, cat: 'energia', pre: ['gerador', 'lampiao'], c: { vidro: 2, fio: 2 }, onde: 'laboratorio', dica: 'a noite vira dia na base', como: 'Um fiozinho fica branco de quente dentro de um vidro sem ar.' },
  motor: { n: 'motor', art: 'um', nv: 77, p: 3, cat: 'material', pre: ['pocoPetroleo'], c: { aco: 5, engrenagem: 3, fio: 2 }, onde: 'torno', repete: 1, dica: 'força que cabe num carro', como: 'Pequenas explosões de combustível empurram os pistões, uma depois da outra.' },
  carro: { n: 'carro', art: 'um', nv: 78, p: 3, cat: 'transporte', pre: ['carroca'], c: { motor: 1, aco: 8, borracha: 4, vidro: 2 }, onde: 'torno', dica: 'cruza o mapa em segundos', como: 'Uma carroça que trocou o puxador por um motor.' },
  radio: { n: 'rádio', art: 'um', nv: 78, p: 2, cat: 'comunicação', pre: ['telegrafo'], c: { fio: 6, tabua: 2, vidro: 2, pilha: 2 }, onde: 'laboratorio', dica: 'escuta sinais de muito longe', como: 'Um fio alto pega ondas no ar, e uma válvula de vidro transforma em som.' },
  aviao: { n: 'avião', art: 'o', nv: 79, p: 3, cat: 'transporte', pre: ['balao'], c: { motor: 2, pano: 12, tabua: 8, borracha: 2 }, onde: 'torno', dica: 'passa por cima da neblina', como: 'Asa curva, estrutura leve e um motor puxando rápido o bastante.' },
  plastico: { n: 'plástico', art: 'um', nv: 79, p: 2, cat: 'material', pre: ['pocoPetroleo'], c: { petroleo: 1, carvao: 1 }, onde: 'laboratorio', calor: 160, repete: 1, dica: 'leve, barato e de qualquer forma', como: 'Gases do petróleo se juntam em correntes compridas, moldadas a quente.' },
  motosserra: { n: 'motosserra', art: 'uma', nv: 80, p: 3, cat: 'ferramenta', pre: ['machadoA', 'serra'], c: { motor: 1, aco: 3, combustivel: 2 }, onde: 'torno', dura: 400, rende: 9, dica: '9 madeiras por golpe', como: 'Uma corrente com dentes de serra girando em volta de uma barra.' },
  britadeira: { n: 'britadeira', art: 'uma', nv: 80, p: 3, cat: 'ferramenta', pre: ['picaretaA'], c: { motor: 1, aco: 3, borracha: 1 }, onde: 'torno', dura: 400, rende: 9, dica: '9 pedras ou minérios por golpe', como: 'O motor empurra uma ponta de aço dezenas de vezes por segundo.' },

  /* ---- Hoje (81 em diante; a última tecnologia sai no 90) ---- */
  fornoE: { n: 'forno elétrico', art: 'o', nv: 81, p: 3, cat: 'estação', alcanca: 2000, pre: ['gerador', 'altoForno'], c: { tijolo: 12, aco: 6, fio: 8 }, dica: 'o fogo mais quente de todos, sem lenha', como: 'Um raio controlado pula entre duas barras de carvão e derrete quase tudo.' },
  aluminio: { n: 'alumínio', art: 'um', nv: 81, vem: 'fornoE', cat: 'material', c: { bauxita: 2, carvao: 1 }, onde: 'fornoE', calor: 960, repete: 1, dica: 'metal leve de janela e de asa', como: 'Só a eletricidade separa o alumínio da terra vermelha, dentro de um banho derretido.' },
  bombaAgua: { n: 'água encanada', art: 'a', nv: 81, p: 2, cat: 'água', pre: ['poco', 'gerador'], c: { aco: 6, plastico: 8, motor: 1 }, dica: 'abre a torneira e pronto', como: 'Bomba, areia que filtra, caixa no alto e cano até a torneira.' },
  painel: { n: 'painel solar', art: 'o', nv: 82, p: 3, cat: 'energia', pre: ['gerador'], c: { silicio: 6, aluminio: 4, vidro: 4 }, onde: 'laboratorio', dica: 'energia limpa de graça', como: 'A luz do sol empurra a eletricidade dentro de fatias de silício.' },
  silicio: { n: 'silício', art: 'um', nv: 82, vem: 'painel', cat: 'material', c: { areia: 3, carvao: 1 }, onde: 'fornoE', calor: 1900, repete: 1, dica: 'a areia que pensa', como: 'Areia branca derretida com carvão no forno elétrico, purificada e fatiada.' },
  geladeira: { n: 'geladeira', art: 'a', nv: 82, p: 2, cat: 'comida', pre: ['gerador'], c: { aluminio: 4, plastico: 4, motor: 1 }, dica: 'comida fresca por muito mais tempo', como: 'Um gás espremido e solto num cano rouba o calor de dentro da caixa.' },
  chip: { n: 'chip', art: 'um', nv: 83, p: 3, cat: 'material', pre: ['painel'], c: { silicio: 2, fio: 1, plastico: 1 }, onde: 'laboratorio', repete: 1, dica: 'o cérebro das máquinas', como: 'Desenha com luz milhares de chavinhas numa fatia de silício.' },
  dardo: { n: 'rifle de dardos', art: 'um', nv: 83, p: 2, cat: 'arma', pre: ['mosquete'], c: { aluminio: 3, plastico: 3, vidro: 1 }, onde: 'torno', dura: 200, dica: 'faz o bicho dormir sem machucar', como: 'Ar comprimido empurra uma seringa com calmante.' },
  computador: { n: 'computador', art: 'o', nv: 84, p: 3, cat: 'estação', c: { chip: 4, vidro: 2, plastico: 4, fio: 4 }, dica: 'projeta as máquinas inteligentes', como: 'Chips que somam, chips que lembram e uma tela pra mostrar.' },
  bateria: { n: 'bateria', art: 'uma', nv: 85, p: 2, cat: 'material', pre: ['pilha'], c: { litio: 2, aluminio: 1, plastico: 1 }, onde: 'laboratorio', repete: 1, dica: 'guarda o sol pra usar de noite', como: 'O lítio vai de um lado pro outro: num sentido carrega, no outro descarrega.' },
  internet: { n: 'internet', art: 'a', nv: 86, p: 3, cat: 'comunicação', pre: ['radio', 'computador'], c: { chip: 4, fio: 10, aluminio: 6 }, onde: 'computador', dica: 'liga todos os moradores', como: 'Cada mensagem vira pedacinhos que acham o caminho sozinhos.' },
  turbina: { n: 'turbina de vento', art: 'a', nv: 86, p: 2, cat: 'energia', pre: ['moinho', 'gerador'], c: { aluminio: 10, fio: 8, concreto: 8 }, dica: 'energia até sem sol', como: 'O velho moinho, agora girando um gerador.' },
  carroE: { n: 'carro elétrico', art: 'um', nv: 87, p: 2, cat: 'transporte', pre: ['carro'], c: { bateria: 6, aluminio: 8, chip: 2, borracha: 4 }, onde: 'computador', dica: 'anda longe sem combustível nem barulho', como: 'Baterias no chão e um motor elétrico, que é um gerador ao contrário.' },
  celular: { n: 'celular', art: 'um', nv: 87, p: 2, cat: 'comunicação', pre: ['internet'], c: { chip: 2, bateria: 1, vidro: 1, aluminio: 1 }, onde: 'computador', dica: 'comanda a base de qualquer lugar', como: 'Rádio, computador e bateria espremidos na palma da mão.' },
  impressora: { n: 'impressora 3D', art: 'a', nv: 88, p: 2, cat: 'estação', pre: ['computador'], c: { chip: 3, aluminio: 6, plastico: 8, motor: 1 }, dica: 'faz qualquer peça pequena', como: 'Um bico quente desenha a peça em camadas de plástico, uma em cima da outra.' },
  laser: { n: 'cortador a laser', art: 'um', nv: 88, p: 2, cat: 'ferramenta', pre: ['motosserra', 'britadeira'], c: { chip: 1, vidro: 2, bateria: 2, aluminio: 2 }, onde: 'computador', dura: 800, rende: 12, dica: 'corta madeira, pedra e minério', como: 'Luz de uma cor só, espremida num ponto.', licenca: 'laser de mão que corta pedra ainda não existe' },
  robo: { n: 'robô ajudante', art: 'um', nv: 89, p: 3, cat: 'construção', c: { chip: 4, bateria: 3, aluminio: 8, motor: 2 }, onde: 'impressora', dica: 'conserta e carrega sem cansar', como: 'Sensores no lugar dos olhos, motores no lugar dos músculos e um computador no comando.' },
  drone: { n: 'drone', art: 'um', nv: 89, p: 2, cat: 'transporte', pre: ['aviao'], c: { chip: 2, bateria: 2, plastico: 4, motor: 1 }, onde: 'impressora', dica: 'procura pista sozinho', como: 'Quatro hélices, e um chip acerta a força de cada uma centenas de vezes por segundo.' },
  traje: { n: 'traje de expedição', art: 'o', nv: 90, p: 4, cat: 'roupa', pre: ['armadura', 'drone'], c: { chip: 4, bateria: 4, aluminio: 8, pano: 6, borracha: 4 }, onde: 'impressora', dica: 'deixa entrar no fundo da neblina', como: 'Tudo que ele aprendeu numa roupa só: tecido, borracha, metal leve, bateria e chip.' },
};
for (const R of Object.values(ARVORE)) R.era = eraDoNivel(R.nv).k;

/* ---- Equilíbrio proposto ---- */
// Hoje ele começa com 0 ponto e nos primeiros níveis faltam pontos pra tudo que abre. Começar com 4 resolve.
const PONTOS_INICIAIS = 4, PONTOS_POR_NIVEL = 3;
// XP de hoje: golpe 1, item repetido 3, obra 8, missão 9, igual do começo ao fim.
// Proposta: vale mais a cada era, e quem puxa o nível é novidade (obra e missão), não repetição.
const XP_ERA = {
  primitiva: { golpe: 1, refino: 3, obra: 8, missao: 9 },
  madeira: { golpe: 1.5, refino: 3, obra: 70, missao: 70 },
  pedra: { golpe: 2, refino: 3, obra: 130, missao: 130 },
  industria: { golpe: 2.5, refino: 4, obra: 160, missao: 160 },
  futuro: { golpe: 3, refino: 4, obra: 190, missao: 190 },
};
const xpHoje = n => 18 * n;
// Até o nível 10 é a curva de hoje. Depois sobe reto, porque o XP por atividade também sobe.
const xpProposto = n => n <= 10 ? 18 * n : 20 * n - 20;

/* ---- Tempo. MEDIDO rodando as funções do jogo.js por 20 minutos simulados cada, humor normal, sem parar pra comer. ---- */
const MEDIDO = { madeira: 37, pedra: 34, minerio: 23, fruta: 46, fibra: 44, peixe: 20, carne: 8 }; // golpes por minuto (peixe e carne: unidades)
const TEMPO_FAZER = { repete: 1.8, bancada: 2.6, obra: 3.4 }; // segundos, lidos em FAZ.fazer
// PREMISSAS: o que ainda não existe no jogo pra medir.
const PREMISSA = {
  outros: { agua: 30, milho: 12, algodao: 12, sal: 12, mel: 6, latex: 12, petroleo: 12, cara: 12, bambu: 34, couro: 4.5 },
  novoMinerio: 23, solo: 34,          // minérios novos saem como o ferro; barro e areia, como a pedra
  pausa: 1.25,                        // 25% a mais pra comer, beber, dormir, dançar e conversar
  missoes: 2, missoesFinais: 4, minutosMissao: 2, // por nível: caçada, expedição, pedido de morador; do 91 em diante, 4
  caminho: 5,                         // segundos até a estação, por obra ou lote
};
const materiaBase = k => k in MATERIAIS_ARVORE;
// Melhor ferramenta de coleta já disponível no nível.
const rendimento = (r, nv) => {
  const l = r === 'madeira' ? MACHADOS : r === 'pedra' ? PICARETAS : MATERIAIS_ARVORE[r].com;
  return Math.max(1, ...l.filter(k => ARVORE[k] && ARVORE[k].nv <= nv).map(k => ARVORE[k].rende || 1));
};
const golpesMin = r => MEDIDO[r] || PREMISSA.outros[r] || (r === 'argila' || r === 'areia' ? PREMISSA.solo : PREMISSA.novoMinerio);
// Desce até a matéria bruta e conta quantos itens intermediários precisa fabricar.
function abreCusto(c, vezes = 1, tot = { bruto: {}, refino: 0 }) {
  for (const [r, n] of Object.entries(c)) if (materiaBase(r)) tot.bruto[r] = (tot.bruto[r] || 0) + n * vezes; else { tot.refino += n * vezes; abreCusto(ARVORE[r].c, n * vezes, tot); }
  return tot;
}
// Mesma conta da página da casa (casa.js).
const materiaisDaCasa = n => Math.round((6 + n * 2.2) * (1 + Math.ceil(n / 10) * .25));
function simula(curva, xpDe) {
  const l = []; let horas = 0, sobra = 0;
  for (let nv = 1; nv < 100; nv++) {
    const X = xpDe(eraDoNivel(nv).k); let min = 0, xp = 0;
    const colhe = (r, q) => { const g = Math.ceil(q / rendimento(r, nv)); min += g / golpesMin(r); xp += g * X.golpe; };
    for (const R of Object.values(ARVORE)) if (R.nv === nv) {
      const t = abreCusto(R.c);
      Object.entries(t.bruto).forEach(([r, q]) => colhe(r, q));
      min += (t.refino * TEMPO_FAZER.repete + (t.refino ? PREMISSA.caminho : 0) + (R.repete ? TEMPO_FAZER.repete : R.onde ? TEMPO_FAZER.bancada : TEMPO_FAZER.obra) + PREMISSA.caminho) / 60;
      xp += t.refino * X.refino + X.obra;
    }
    const casa = materiaisDaCasa(nv); colhe('madeira', casa / 2); colhe('pedra', casa / 2); min += (TEMPO_FAZER.obra + PREMISSA.caminho) / 60; xp += X.obra;
    const q = nv > NIVEL_FINAL ? PREMISSA.missoesFinais : PREMISSA.missoes; min += q * PREMISSA.minutosMissao; xp += q * X.missao;
    // O que passa de um nível já conta pro próximo, como no ganhaXp do jogo.
    const novidade = xp + sobra, falta = Math.max(0, curva(nv) - novidade); sobra = Math.max(0, novidade - curva(nv));
    min += falta / (X.golpe * MEDIDO.madeira);
    horas += min * PREMISSA.pausa / 60;
    l.push({ nv, precisa: curva(nv), novidade, falta, min: min * PREMISSA.pausa, horas });
  }
  return l;
}
const NIVEL_FINAL = Math.max(...Object.values(ARVORE).map(R => R.nv));
