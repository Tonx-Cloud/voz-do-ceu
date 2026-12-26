// Árvore de tecnologia, do nível 1 ao 100. Só dados: nada aqui está ligado ao jogo ainda.
// Mesmo formato de RECEITAS (n, art, nv, c, onde, vem, repete, dica), mais:
// era e cat = onde aparece na árvore, pre = o que precisa ter antes, p = pontos pra aprender,
// dura = golpes até quebrar, rende = quanto tira por golpe (só ferramenta de coleta).
// Quem tem "vem" é aprendido de graça junto com o outro item.

const ERAS_ARVORE = [
  { k: 'primitiva', n: 'Idade da pedra', de: 1, ate: 15, cor: '#d2b377' },
  { k: 'madeira', n: 'Era da madeira', de: 16, ate: 50, cor: '#c08c58' },
  { k: 'pedra', n: 'Era da pedra e do ferro', de: 51, ate: 65, cor: '#aebabc' },
  { k: 'industria', n: 'Era das máquinas', de: 66, ate: 80, cor: '#e08a68' },
  { k: 'futuro', n: 'Hoje: alta tecnologia', de: 81, ate: 100, cor: '#58e0e8' },
];
const eraDoNivel = nv => ERAS_ARVORE.find(e => nv <= e.ate);

// Material que se pega na natureza. com = qualquer uma destas serve; com vazio = na mão.
const PICARETAS = ['picaretaF', 'picaretaA', 'britadeira', 'laser'];
const MATERIAIS_ARVORE = {
  fruta: { n: ['frutinha', 'frutinhas'], nv: 1, com: [], de: 'arbustos' },
  madeira: { n: ['madeira', 'madeiras'], nv: 1, com: [], de: 'árvores' },
  pedra: { n: ['pedra', 'pedras'], nv: 1, com: [], de: 'pedras do chão' },
  fibra: { n: ['fibra', 'fibras'], nv: 1, com: [], de: 'capim' },
  agua: { n: ['gole de água', 'goles de água'], nv: 1, com: [], de: 'rio' },
  moeda: { n: ['moeda', 'moedas'], nv: 1, com: [], de: 'começa com 100 e acha mais andando' },
  peixe: { n: ['peixe cru', 'peixes crus'], nv: 1, com: ['lanca', 'armadilha', 'arpao'], de: 'rio' },
  carne: { n: ['carne crua', 'carnes cruas'], nv: 1, com: ['lanca', 'arco', 'besta', 'mosquete', 'dardo'], de: 'caça' },
  minerio: { n: ['minério', 'minérios'], nv: 2, com: ['picareta', ...PICARETAS], de: 'pedras com manchas de ferro' },
  couro: { n: ['couro', 'couros'], nv: 5, com: ['faca'], de: 'caça', novo: 1 },
  argila: { n: ['barro', 'barros'], nv: 7, com: ['pa'], de: 'beira do rio', novo: 1 },
  areia: { n: ['areia', 'areias'], nv: 7, com: ['pa'], de: 'praia', novo: 1 },
  milho: { n: ['espiga de milho', 'espigas de milho'], nv: 14, com: ['horta'], de: 'horta', novo: 1 },
  algodao: { n: ['algodão', 'algodões'], nv: 16, com: ['enxada'], de: 'horta', novo: 1 },
  sal: { n: ['sal', 'sais'], nv: 22, com: ['salina'], de: 'salina', novo: 1 },
  cobre: { n: ['cobre', 'cobres'], nv: 28, com: PICARETAS, de: 'pedras com manchas verdes', novo: 1 },
  estanho: { n: ['estanho', 'estanhos'], nv: 28, com: PICARETAS, de: 'pedras prateadas do rio', novo: 1 },
  mel: { n: ['favo de mel', 'favos de mel'], nv: 33, com: ['colmeia'], de: 'colmeia', novo: 1 },
  calcario: { n: ['calcário', 'calcários'], nv: 41, com: PICARETAS, de: 'paredão branco', novo: 1 },
  enxofre: { n: ['enxofre', 'enxofres'], nv: 49, com: PICARETAS, de: 'fontes quentes', novo: 1 },
  latex: { n: ['látex', 'látex'], nv: 74, com: ['faca'], de: 'corte na seringueira', novo: 1 },
  petroleo: { n: ['barril de petróleo', 'barris de petróleo'], nv: 75, com: ['pocoPetroleo'], de: 'torre de petróleo', novo: 1 },
  bauxita: { n: ['bauxita', 'bauxitas'], nv: 81, com: PICARETAS.slice(1), de: 'terra vermelha', novo: 1 },
  litio: { n: ['lítio', 'lítios'], nv: 85, com: PICARETAS.slice(1), de: 'pedras lilases', novo: 1 },
};

const ARVORE = {
  /* ---- Idade da pedra (1 a 15). Do 1 ao 4 é o que já existe no jogo, sem mudar nada. ---- */
  bancada: { n: 'estação de trabalho', art: 'a', nv: 1, cat: 'estação', c: { moeda: 50, madeira: 2 }, dica: 'onde ele monta e conserta as coisas' },
  machado: { n: 'machado', art: 'um', nv: 1, cat: 'ferramenta', c: { madeira: 3, pedra: 2 }, onde: 'bancada', dura: 45, rende: 2, dica: 'dobra a madeira' },
  lanca: { n: 'lança', art: 'uma', nv: 1, cat: 'arma', c: { madeira: 2, pedra: 1, fibra: 2 }, onde: 'bancada', dura: 22, dica: 'pesca e caça' },
  picareta: { n: 'picareta', art: 'uma', nv: 2, p: 1, cat: 'ferramenta', c: { madeira: 4, pedra: 3 }, onde: 'bancada', dura: 45, rende: 2, dica: 'dobra a pedra e tira minério' },
  roupa: { n: 'roupa de fibra', art: 'uma', nv: 2, p: 1, cat: 'roupa', c: { fibra: 6 }, onde: 'bancada', dica: 'chega de tanguinha' },
  horta: { n: 'horta', art: 'a', nv: 2, p: 1, cat: 'comida', c: { madeira: 4, pedra: 2, fibra: 3 }, dica: 'comida que cresce sozinha' },
  fogueira: { n: 'fogueira', art: 'a', nv: 2, p: 1, cat: 'estação', c: { madeira: 4, pedra: 3 }, dica: 'assa comida e espanta onça' },
  peixeA: { n: 'peixe assado', art: 'um', nv: 2, vem: 'fogueira', cat: 'comida', c: { peixe: 1 }, onde: 'fogueira', repete: 1, dica: 'enche bem a barriga' },
  carneA: { n: 'carne assada', art: 'uma', nv: 2, vem: 'fogueira', cat: 'comida', c: { carne: 1 }, onde: 'fogueira', repete: 1, dica: 'a comida que mais sustenta' },
  assado: { n: 'espetinho de fruta', art: 'um', nv: 2, vem: 'fogueira', cat: 'comida', c: { fruta: 2 }, onde: 'fogueira', repete: 1, dica: 'lanche rápido' },
  cabaca: { n: 'cabaça', art: 'uma', nv: 2, p: 1, cat: 'água', c: { madeira: 2, fibra: 3 }, onde: 'bancada', dica: 'leva água junto' },
  bau: { n: 'baú', art: 'um', nv: 2, p: 1, cat: 'casa', c: { madeira: 8, pedra: 2 }, dica: 'guarda o peso' },
  armadilha: { n: 'armadilha de peixe', art: 'a', nv: 3, p: 1, cat: 'comida', c: { madeira: 5, fibra: 6 }, dica: 'pesca sozinha' },
  elixir: { n: 'elixir', art: 'um', nv: 3, p: 1, cat: 'saúde', c: { fruta: 2, fibra: 3 }, onde: 'fogueira', repete: 1, dica: 'recupera a vida' },
  cabana: { n: 'cabana', art: 'a', nv: 3, p: 1, cat: 'casa', c: { madeira: 12, pedra: 6, fibra: 8 }, dica: 'dorme na metade do tempo' },
  fornalha: { n: 'fornalha', art: 'a', nv: 3, p: 1, cat: 'estação', c: { pedra: 12, madeira: 4 }, dica: 'derrete minério' },
  barra: { n: 'barra de ferro', art: 'uma', nv: 3, vem: 'fornalha', cat: 'material', c: { minerio: 2, madeira: 1 }, onde: 'fornalha', repete: 1, dica: 'vira ferramenta forte' },
  arco: { n: 'arco e flecha', art: 'um', nv: 4, p: 1, cat: 'arma', c: { madeira: 5, fibra: 6, pedra: 2 }, onde: 'bancada', dura: 40, dica: 'caça de longe' },
  machadoF: { n: 'machado de ferro', art: 'um', nv: 4, p: 1, cat: 'ferramenta', c: { barra: 3, madeira: 3 }, onde: 'bancada', dura: 110, rende: 3, dica: 'triplica a madeira' },
  picaretaF: { n: 'picareta de ferro', art: 'uma', nv: 4, p: 1, cat: 'ferramenta', c: { barra: 3, madeira: 3 }, onde: 'bancada', dura: 110, rende: 3, dica: 'triplica pedra e minério' },
  faca: { n: 'faca de pedra', art: 'uma', nv: 5, p: 2, cat: 'ferramenta', c: { pedra: 2, madeira: 1, fibra: 1 }, onde: 'bancada', dura: 60, dica: 'tira o couro da caça' },
  corda: { n: 'corda', art: 'uma', nv: 5, vem: 'faca', cat: 'material', c: { fibra: 3 }, onde: 'bancada', repete: 1, dica: 'amarra quase tudo' },
  cama: { n: 'cama de palha', art: 'uma', nv: 6, p: 2, cat: 'casa', pre: ['cabana'], c: { madeira: 4, fibra: 10, corda: 2 }, onde: 'bancada', dica: 'dormir rende mais' },
  pa: { n: 'pá', art: 'uma', nv: 7, p: 2, cat: 'ferramenta', c: { madeira: 4, pedra: 1, corda: 1 }, onde: 'bancada', dura: 60, rende: 2, dica: 'tira barro do rio e areia da praia' },
  pote: { n: 'pote de barro', art: 'um', nv: 8, p: 2, cat: 'água', pre: ['pa'], c: { argila: 4 }, onde: 'fogueira', dica: 'deixa água guardada na base' },
  fornoBarro: { n: 'forno de barro', art: 'o', nv: 9, p: 2, cat: 'estação', pre: ['fogueira'], c: { argila: 10, pedra: 6 }, dica: 'assa pão e queima barro' },
  canoa: { n: 'canoa', art: 'uma', nv: 10, p: 2, cat: 'transporte', pre: ['machado'], c: { madeira: 16, corda: 3 }, dica: 'atravessa o rio e pesca no fundo' },
  bota: { n: 'bota de couro', art: 'uma', nv: 11, p: 2, cat: 'roupa', pre: ['faca'], c: { couro: 3, corda: 1 }, onde: 'bancada', dica: 'anda mais rápido' },
  flauta: { n: 'flauta', art: 'uma', nv: 12, p: 2, cat: 'comunicação', pre: ['faca'], c: { madeira: 3, fibra: 1 }, onde: 'bancada', dica: 'anima mais que dançar' },
  arpao: { n: 'arpão', art: 'um', nv: 13, p: 2, cat: 'arma', pre: ['lanca'], c: { madeira: 3, pedra: 2, corda: 3 }, onde: 'bancada', dura: 60, dica: 'fisga peixe grande e puxa de volta' },
  pilao: { n: 'pilão', art: 'um', nv: 14, p: 2, cat: 'comida', pre: ['horta'], c: { madeira: 8, pedra: 2 }, onde: 'bancada', dica: 'transforma milho em farinha' },
  pao: { n: 'pão de milho', art: 'um', nv: 14, vem: 'pilao', cat: 'comida', pre: ['pilao'], c: { milho: 2, agua: 1 }, onde: 'fornoBarro', repete: 1, dica: 'comida leve pra viagem' },
  tocha: { n: 'tocha', art: 'uma', nv: 15, p: 2, cat: 'energia', pre: ['fogueira'], c: { madeira: 2, fibra: 4, corda: 1 }, onde: 'bancada', dica: 'trabalha de noite sem medo' },

  /* ---- Era da madeira (16 a 50) ---- */
  enxada: { n: 'enxada', art: 'uma', nv: 16, p: 2, cat: 'ferramenta', pre: ['horta'], c: { barra: 1, madeira: 3 }, onde: 'bancada', dura: 90, dica: 'dobra a horta e planta algodão' },
  serra: { n: 'serra', art: 'uma', nv: 17, p: 3, cat: 'ferramenta', c: { barra: 2, madeira: 2 }, onde: 'bancada', dura: 90, dica: 'corta tora em tábua' },
  tabua: { n: 'tábua', art: 'uma', nv: 17, vem: 'serra', cat: 'material', pre: ['serra'], c: { madeira: 2 }, onde: 'bancada', repete: 1, dica: 'base de toda construção de madeira' },
  tear: { n: 'tear', art: 'o', nv: 18, p: 3, cat: 'estação', pre: ['enxada'], c: { tabua: 6, corda: 4 }, dica: 'tece o algodão' },
  pano: { n: 'pano', art: 'um', nv: 18, vem: 'tear', cat: 'material', c: { algodao: 2 }, onde: 'tear', repete: 1, dica: 'vira mochila, vela e balão' },
  mochila: { n: 'mochila', art: 'uma', nv: 19, p: 3, cat: 'roupa', pre: ['tear'], c: { pano: 3, couro: 2, corda: 2 }, onde: 'bancada', dica: 'leva mais comida e elixir na expedição' },
  carroca: { n: 'carroça', art: 'uma', nv: 20, p: 3, cat: 'transporte', pre: ['serra'], c: { tabua: 8, corda: 2, barra: 1 }, onde: 'bancada', dica: 'traz o dobro de material por viagem' },
  poco: { n: 'poço', art: 'o', nv: 21, p: 3, cat: 'água', pre: ['pa'], c: { pedra: 14, tabua: 4, corda: 4 }, dica: 'água na porta de casa' },
  salina: { n: 'salina', art: 'a', nv: 22, p: 3, cat: 'comida', pre: ['pa'], c: { argila: 8, tabua: 4 }, dica: 'o sol seca o mar e sobra sal' },
  carneSeca: { n: 'carne seca', art: 'uma', nv: 23, p: 2, cat: 'comida', pre: ['salina'], c: { carne: 2, sal: 1 }, onde: 'fogueira', repete: 1, dica: 'não estraga na expedição' },
  telha: { n: 'telha', art: 'uma', nv: 24, p: 2, cat: 'material', c: { argila: 2 }, onde: 'fornoBarro', repete: 1, dica: 'telhado que não pega fogo' },
  veleiro: { n: 'barco a vela', art: 'um', nv: 25, p: 3, cat: 'transporte', pre: ['canoa', 'tear'], c: { tabua: 12, pano: 6, corda: 4 }, dica: 'chega nas ilhas em volta' },
  carvao: { n: 'carvão', art: 'um', nv: 26, p: 2, cat: 'material', c: { madeira: 2 }, onde: 'fornalha', repete: 1, dica: 'fogo muito mais quente' },
  prego: { n: 'prego', art: 'um', nv: 27, p: 2, cat: 'material', c: { barra: 1 }, onde: 'bancada', repete: 1, dica: 'segura casa de dois andares' },
  bronze: { n: 'bronze', art: 'um', nv: 28, p: 3, cat: 'material', c: { cobre: 2, estanho: 1, carvao: 1 }, onde: 'fornalha', repete: 1, dica: 'metal que não enferruja' },
  sino: { n: 'sino', art: 'o', nv: 29, p: 3, cat: 'comunicação', c: { bronze: 5, corda: 1, tabua: 2 }, dica: 'chama todos os moradores de uma vez' },
  espada: { n: 'espada', art: 'uma', nv: 30, p: 3, cat: 'arma', c: { barra: 4, madeira: 1, couro: 1 }, onde: 'bancada', dura: 90, dica: 'enfrenta onça de perto' },
  sabao: { n: 'sabão', art: 'um', nv: 31, p: 2, cat: 'saúde', c: { carne: 1, carvao: 1, agua: 1 }, onde: 'fogueira', repete: 1, dica: 'banho que evita doença' },
  arado: { n: 'arado', art: 'um', nv: 32, p: 3, cat: 'comida', pre: ['enxada'], c: { barra: 4, tabua: 4, corda: 2 }, onde: 'bancada', dica: 'abre uma plantação grande' },
  colmeia: { n: 'colmeia', art: 'a', nv: 33, p: 3, cat: 'comida', pre: ['serra'], c: { tabua: 6, prego: 4 }, dica: 'dá mel todo dia' },
  elixirF: { n: 'elixir forte', art: 'um', nv: 34, p: 3, cat: 'saúde', pre: ['elixir'], c: { mel: 2, fruta: 3, agua: 1 }, onde: 'fogueira', repete: 1, dica: 'recupera a vida inteira' },
  engrenagem: { n: 'engrenagem', art: 'uma', nv: 35, p: 3, cat: 'material', c: { barra: 1, madeira: 1 }, onde: 'bancada', repete: 1, dica: 'faz uma força virar outra' },
  moinho: { n: 'moinho de vento', art: 'o', nv: 36, p: 3, cat: 'energia', pre: ['pilao', 'tear'], c: { tabua: 12, pedra: 10, telha: 6, engrenagem: 4, pano: 4 }, dica: 'faz farinha sozinho' },
  papel: { n: 'papel', art: 'um', nv: 37, p: 2, cat: 'material', pre: ['tear'], c: { fibra: 4, agua: 1 }, onde: 'bancada', repete: 1, dica: 'pra anotar e desenhar' },
  mapa: { n: 'mapa', art: 'um', nv: 38, p: 3, cat: 'comunicação', c: { papel: 3, carvao: 1 }, onde: 'bancada', dica: 'marca os lugares já visitados' },
  besta: { n: 'besta', art: 'uma', nv: 39, p: 3, cat: 'arma', pre: ['arco'], c: { tabua: 4, corda: 3, barra: 2, engrenagem: 1 }, onde: 'bancada', dura: 90, dica: 'flecha forte que quase não erra' },
  forja: { n: 'forja', art: 'a', nv: 40, p: 3, cat: 'estação', pre: ['fornalha'], c: { pedra: 14, barra: 6, couro: 2, carvao: 4 }, dica: 'molda metal grosso' },
  cal: { n: 'cal', art: 'uma', nv: 41, p: 2, cat: 'material', c: { calcario: 2, carvao: 1 }, onde: 'fornalha', repete: 1, dica: 'reboca e pinta as paredes de branco' },
  armadura: { n: 'armadura', art: 'uma', nv: 42, p: 3, cat: 'roupa', c: { barra: 8, couro: 3 }, onde: 'forja', dica: 'aguenta o dobro de pancada' },
  ponte: { n: 'ponte', art: 'a', nv: 43, p: 3, cat: 'transporte', c: { tabua: 14, pedra: 10, prego: 8 }, dica: 'liga os dois lados do rio' },
  vidro: { n: 'vidro', art: 'um', nv: 44, p: 3, cat: 'material', c: { areia: 3, cal: 1, carvao: 1 }, onde: 'fornalha', repete: 1, dica: 'janela, lente e garrafa' },
  lampiao: { n: 'lampião', art: 'um', nv: 45, p: 3, cat: 'energia', pre: ['tocha'], c: { vidro: 2, barra: 1, mel: 1 }, onde: 'bancada', dica: 'luz que não apaga na chuva' },
  bussola: { n: 'bússola', art: 'uma', nv: 46, p: 3, cat: 'comunicação', pre: ['mapa'], c: { barra: 1, bronze: 2, vidro: 1 }, onde: 'bancada', dica: 'aponta pra próxima pista' },
  prensa: { n: 'prensa de livros', art: 'a', nv: 48, p: 3, cat: 'comunicação', pre: ['papel'], c: { tabua: 10, engrenagem: 3, barra: 4 }, dica: 'ensina os moradores mais rápido' },
  polvora: { n: 'pólvora', art: 'uma', nv: 49, p: 3, cat: 'material', c: { carvao: 1, enxofre: 2 }, onde: 'bancada', repete: 1, dica: 'abre caminho na pedra' },

  /* ---- Era da pedra e do ferro (51 a 65) ---- */
  guindaste: { n: 'guindaste', art: 'o', nv: 51, p: 3, cat: 'construção', c: { tabua: 14, corda: 8, engrenagem: 4 }, dica: 'levanta pedra e corta o tempo das obras' },
  tijolo: { n: 'tijolo', art: 'um', nv: 52, p: 3, cat: 'material', c: { argila: 3 }, onde: 'fornoBarro', repete: 1, dica: 'parede reta e forte' },
  altoForno: { n: 'alto-forno', art: 'o', nv: 53, p: 3, cat: 'estação', pre: ['fornalha'], c: { tijolo: 16, pedra: 10, barra: 4 }, dica: 'esquenta o bastante pra fazer aço' },
  aco: { n: 'aço', art: 'um', nv: 53, vem: 'altoForno', cat: 'material', c: { barra: 2, carvao: 2 }, onde: 'altoForno', repete: 1, dica: 'mais duro e mais leve que o ferro' },
  machadoA: { n: 'machado de aço', art: 'um', nv: 54, p: 3, cat: 'ferramenta', pre: ['machadoF'], c: { aco: 3, tabua: 2 }, onde: 'forja', dura: 220, rende: 5, dica: 'dois fios: 5 madeiras por golpe' },
  picaretaA: { n: 'picareta de aço', art: 'uma', nv: 55, p: 3, cat: 'ferramenta', pre: ['picaretaF'], c: { aco: 3, tabua: 2 }, onde: 'forja', dura: 220, rende: 5, dica: '5 pedras ou minérios por golpe' },
  canhao: { n: 'canhão', art: 'o', nv: 56, p: 3, cat: 'arma', c: { bronze: 10, tabua: 6, polvora: 4 }, onde: 'forja', dica: 'guarda o muro e espanta bicho grande' },
  mosquete: { n: 'mosquete', art: 'um', nv: 57, p: 3, cat: 'arma', pre: ['besta'], c: { aco: 4, tabua: 3, polvora: 3 }, onde: 'forja', dura: 120, dica: 'caça de muito longe' },
  luneta: { n: 'luneta', art: 'uma', nv: 58, p: 3, cat: 'comunicação', c: { vidro: 2, bronze: 2 }, onde: 'bancada', dica: 'enxerga pista de longe' },
  relogio: { n: 'relógio', art: 'um', nv: 59, p: 3, cat: 'comunicação', c: { engrenagem: 5, bronze: 3, vidro: 1 }, onde: 'bancada', dica: 'organiza os turnos dos moradores' },
  microscopio: { n: 'microscópio', art: 'um', nv: 60, p: 3, cat: 'saúde', pre: ['luneta'], c: { vidro: 3, bronze: 3 }, onde: 'bancada', dica: 'mostra o que deixa a gente doente' },
  mina: { n: 'mina', art: 'a', nv: 61, p: 3, cat: 'construção', pre: ['picaretaA'], c: { tabua: 14, prego: 10, polvora: 6 }, dica: 'traz minério e carvão sozinha' },
  laboratorio: { n: 'laboratório', art: 'o', nv: 62, p: 3, cat: 'estação', pre: ['microscopio'], c: { tijolo: 12, telha: 8, vidro: 8, bronze: 3 }, dica: 'mistura remédio e material novo' },
  pomada: { n: 'pomada', art: 'uma', nv: 63, p: 2, cat: 'saúde', c: { mel: 1, enxofre: 1, fibra: 2 }, onde: 'laboratorio', repete: 1, dica: 'fecha machucado durante a luta' },
  semeadeira: { n: 'semeadeira', art: 'uma', nv: 64, p: 3, cat: 'comida', pre: ['arado'], c: { aco: 3, tabua: 6, engrenagem: 3 }, onde: 'forja', dica: 'planta a horta inteira sozinha' },
  paraRaio: { n: 'para-raios', art: 'o', nv: 65, p: 3, cat: 'energia', c: { cobre: 4, barra: 3 }, onde: 'forja', dica: 'protege a base nas tempestades' },

  /* ---- Era das máquinas (66 a 80) ---- */
  vapor: { n: 'máquina a vapor', art: 'a', nv: 66, p: 3, cat: 'energia', pre: ['altoForno'], c: { aco: 8, engrenagem: 6, cobre: 4 }, dica: 'move as máquinas com água fervendo' },
  balao: { n: 'balão', art: 'o', nv: 67, p: 2, cat: 'transporte', c: { pano: 16, corda: 6, carvao: 6 }, dica: 'mostra o mapa visto do alto' },
  vacina: { n: 'vacina', art: 'uma', nv: 68, p: 3, cat: 'saúde', pre: ['microscopio'], c: { vidro: 1, mel: 1, agua: 1 }, onde: 'laboratorio', repete: 1, dica: 'protege os moradores o ano todo' },
  torno: { n: 'torno mecânico', art: 'o', nv: 69, p: 3, cat: 'estação', pre: ['vapor'], c: { aco: 8, engrenagem: 4, tabua: 4 }, dica: 'faz peça de metal com medida certa' },
  fio: { n: 'fio de cobre', art: 'um', nv: 69, vem: 'torno', cat: 'material', c: { cobre: 1 }, onde: 'torno', repete: 1, dica: 'leva a eletricidade' },
  pilha: { n: 'pilha', art: 'uma', nv: 70, p: 2, cat: 'energia', c: { cobre: 2, estanho: 1, sal: 1 }, onde: 'laboratorio', repete: 1, dica: 'eletricidade de bolso' },
  trem: { n: 'trem', art: 'o', nv: 71, p: 3, cat: 'transporte', pre: ['vapor', 'carroca'], c: { aco: 16, engrenagem: 6, carvao: 10 }, onde: 'torno', dica: 'liga a base às minas distantes' },
  fabrica: { n: 'fábrica', art: 'a', nv: 71, p: 3, cat: 'construção', pre: ['vapor'], c: { tijolo: 24, aco: 8, engrenagem: 6 }, dica: 'faz barra, tábua e prego sozinha' },
  concreto: { n: 'concreto', art: 'um', nv: 72, p: 2, cat: 'material', c: { calcario: 1, argila: 1, areia: 1, pedra: 1 }, onde: 'altoForno', repete: 1, dica: 'aguenta prédio alto' },
  gerador: { n: 'gerador', art: 'o', nv: 73, p: 3, cat: 'energia', pre: ['vapor'], c: { fio: 10, aco: 6, engrenagem: 4 }, onde: 'torno', dica: 'dá eletricidade pra base inteira' },
  telegrafo: { n: 'telégrafo', art: 'o', nv: 74, p: 2, cat: 'comunicação', pre: ['sino'], c: { fio: 10, pilha: 2, bronze: 2 }, onde: 'bancada', dica: 'dá ordem pro ajudante de longe' },
  borracha: { n: 'borracha', art: 'uma', nv: 74, p: 2, cat: 'material', c: { latex: 2, enxofre: 1 }, onde: 'laboratorio', repete: 1, dica: 'pneu, bota e capa de fio' },
  pocoPetroleo: { n: 'torre de petróleo', art: 'a', nv: 75, p: 3, cat: 'construção', pre: ['vapor'], c: { aco: 12, engrenagem: 4, tabua: 8 }, dica: 'puxa petróleo do fundo da terra' },
  combustivel: { n: 'combustível', art: 'um', nv: 75, vem: 'pocoPetroleo', cat: 'material', c: { petroleo: 1 }, onde: 'laboratorio', repete: 1, dica: 'alimenta os motores' },
  lampada: { n: 'lâmpada', art: 'uma', nv: 76, p: 2, cat: 'energia', pre: ['gerador', 'lampiao'], c: { vidro: 2, fio: 2 }, onde: 'laboratorio', dica: 'a noite vira dia na base' },
  motor: { n: 'motor', art: 'um', nv: 77, p: 3, cat: 'material', pre: ['pocoPetroleo'], c: { aco: 5, engrenagem: 3, fio: 2 }, onde: 'torno', repete: 1, dica: 'força que cabe num carro' },
  carro: { n: 'carro', art: 'um', nv: 78, p: 3, cat: 'transporte', pre: ['carroca'], c: { motor: 1, aco: 8, borracha: 4, vidro: 2 }, onde: 'torno', dica: 'cruza o mapa em segundos' },
  radio: { n: 'rádio', art: 'um', nv: 78, p: 2, cat: 'comunicação', pre: ['telegrafo'], c: { fio: 6, tabua: 2, vidro: 2, pilha: 2 }, onde: 'laboratorio', dica: 'escuta sinais de muito longe' },
  aviao: { n: 'avião', art: 'o', nv: 79, p: 3, cat: 'transporte', pre: ['balao'], c: { motor: 2, pano: 12, tabua: 8, borracha: 2 }, onde: 'torno', dica: 'passa por cima da neblina' },
  plastico: { n: 'plástico', art: 'um', nv: 79, p: 2, cat: 'material', pre: ['pocoPetroleo'], c: { petroleo: 1, carvao: 1 }, onde: 'laboratorio', repete: 1, dica: 'leve, barato e de qualquer forma' },
  motosserra: { n: 'motosserra', art: 'uma', nv: 80, p: 3, cat: 'ferramenta', pre: ['machadoA'], c: { motor: 1, aco: 3, combustivel: 2 }, onde: 'torno', dura: 400, rende: 8, dica: 'derruba a árvore de uma vez' },
  britadeira: { n: 'britadeira', art: 'uma', nv: 80, p: 3, cat: 'ferramenta', pre: ['picaretaA'], c: { motor: 1, aco: 3, borracha: 1 }, onde: 'torno', dura: 400, rende: 8, dica: '8 pedras ou minérios por golpe' },

  /* ---- Hoje (81 em diante; a última tecnologia sai no 90) ---- */
  aluminio: { n: 'alumínio', art: 'um', nv: 81, p: 2, cat: 'material', pre: ['gerador'], c: { bauxita: 2, carvao: 1 }, onde: 'altoForno', repete: 1, dica: 'metal leve de janela e de asa' },
  bombaAgua: { n: 'água encanada', art: 'a', nv: 81, p: 2, cat: 'água', pre: ['poco', 'gerador'], c: { aco: 6, plastico: 8, motor: 1 }, dica: 'abre a torneira e pronto' },
  painel: { n: 'painel solar', art: 'o', nv: 82, p: 3, cat: 'energia', pre: ['gerador'], c: { silicio: 6, aluminio: 4, vidro: 4 }, onde: 'laboratorio', dica: 'energia limpa de graça' },
  silicio: { n: 'silício', art: 'um', nv: 82, vem: 'painel', cat: 'material', c: { areia: 3, carvao: 1 }, onde: 'altoForno', repete: 1, dica: 'a areia que pensa' },
  geladeira: { n: 'geladeira', art: 'a', nv: 82, p: 2, cat: 'comida', pre: ['gerador'], c: { aluminio: 4, plastico: 4, motor: 1 }, dica: 'comida fresca por muito mais tempo' },
  chip: { n: 'chip', art: 'um', nv: 83, p: 3, cat: 'material', pre: ['painel'], c: { silicio: 2, fio: 1, plastico: 1 }, onde: 'laboratorio', repete: 1, dica: 'o cérebro das máquinas' },
  dardo: { n: 'rifle de dardos', art: 'um', nv: 83, p: 2, cat: 'arma', pre: ['mosquete'], c: { aluminio: 3, plastico: 3, vidro: 1 }, onde: 'torno', dura: 200, dica: 'faz o bicho dormir sem machucar' },
  computador: { n: 'computador', art: 'o', nv: 84, p: 3, cat: 'estação', c: { chip: 4, vidro: 2, plastico: 4, fio: 4 }, dica: 'projeta as máquinas inteligentes' },
  bateria: { n: 'bateria', art: 'uma', nv: 85, p: 2, cat: 'material', pre: ['pilha'], c: { litio: 2, aluminio: 1, plastico: 1 }, onde: 'laboratorio', repete: 1, dica: 'guarda o sol pra usar de noite' },
  internet: { n: 'internet', art: 'a', nv: 86, p: 3, cat: 'comunicação', pre: ['radio', 'computador'], c: { chip: 4, fio: 10, aluminio: 6 }, onde: 'computador', dica: 'liga todos os moradores' },
  turbina: { n: 'turbina de vento', art: 'a', nv: 86, p: 2, cat: 'energia', pre: ['moinho', 'gerador'], c: { aluminio: 10, fio: 8, concreto: 8 }, dica: 'energia até sem sol' },
  carroE: { n: 'carro elétrico', art: 'um', nv: 87, p: 3, cat: 'transporte', pre: ['carro'], c: { bateria: 6, aluminio: 8, chip: 2, borracha: 4 }, onde: 'computador', dica: 'anda longe sem combustível nem barulho' },
  celular: { n: 'celular', art: 'um', nv: 87, p: 2, cat: 'comunicação', pre: ['internet'], c: { chip: 2, bateria: 1, vidro: 1, aluminio: 1 }, onde: 'computador', dica: 'comanda a base de qualquer lugar' },
  impressora: { n: 'impressora 3D', art: 'a', nv: 88, p: 3, cat: 'estação', pre: ['computador'], c: { chip: 3, aluminio: 6, plastico: 8, motor: 1 }, dica: 'faz qualquer peça pequena' },
  laser: { n: 'cortador a laser', art: 'um', nv: 88, p: 3, cat: 'ferramenta', pre: ['motosserra', 'britadeira'], c: { chip: 1, vidro: 2, bateria: 2, aluminio: 2 }, onde: 'computador', dura: 800, rende: 12, dica: 'corta madeira, pedra e minério' },
  robo: { n: 'robô ajudante', art: 'um', nv: 89, p: 3, cat: 'construção', c: { chip: 4, bateria: 3, aluminio: 8, motor: 2 }, onde: 'impressora', dica: 'conserta e carrega sem cansar' },
  drone: { n: 'drone', art: 'um', nv: 89, p: 2, cat: 'transporte', pre: ['aviao'], c: { chip: 2, bateria: 2, plastico: 4, motor: 1 }, onde: 'impressora', dica: 'procura pista sozinho' },
  traje: { n: 'traje de expedição', art: 'o', nv: 90, p: 4, cat: 'roupa', pre: ['armadura', 'drone'], c: { chip: 4, bateria: 4, aluminio: 8, pano: 6, borracha: 4 }, onde: 'impressora', dica: 'deixa entrar no fundo da neblina' },
};
for (const R of Object.values(ARVORE)) R.era = eraDoNivel(R.nv).k;

/* ---- Equilíbrio proposto ---- */
// Hoje ele começa com 0 ponto e do nível 2 ao 5 faltam pontos pra tudo que abre. Começar com 4 resolve.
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
  outros: { agua: 30, couro: 4.5, milho: 12, algodao: 12, sal: 12, mel: 6, latex: 12, petroleo: 12, moeda: Infinity },
  novoMinerio: 23, solo: 34,          // minérios novos saem como o ferro; barro e areia, como a pedra
  pausa: 1.25,                        // 25% a mais pra comer, beber, dormir, dançar e conversar
  missoes: 2, missoesFinais: 4, minutosMissao: 2, // por nível: caçada, expedição, pedido de morador; do 91 em diante, 4
  caminho: 5,                         // segundos até a estação, por obra ou lote
};
const materiaBase = k => k in MATERIAIS_ARVORE;
// Melhor ferramenta de coleta já disponível no nível.
const rendimento = (r, nv) => {
  const l = r === 'madeira' ? ['machado', 'machadoF', 'machadoA', 'motosserra', 'laser'] : r === 'pedra' ? ['picareta', ...PICARETAS] : MATERIAIS_ARVORE[r].com;
  if (r === 'minerio' && nv < 4) return 1;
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
    const colhe = (r, q) => { const g = Math.ceil(q / rendimento(r, nv)); if (golpesMin(r) === Infinity) return; min += g / golpesMin(r); xp += g * X.golpe; };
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
