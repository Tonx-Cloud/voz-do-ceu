const $ = id => document.getElementById(id);
// Relógio que obedece à pausa: tudo que o jogador lê ou ouve conta o tempo por aqui.
let pausado = false;
const contagens = new Set();
function depois(fn, ms) {
  const c = { fn, resta: ms, liga() { c.desde = performance.now(); c.id = setTimeout(() => { contagens.delete(c); fn(); }, c.resta); } };
  contagens.add(c); if (!pausado) c.liga(); return c;
}
function cancela(c) { if (c) { clearTimeout(c.id); contagens.delete(c); } }
const espera = ms => new Promise(ok => depois(ok, ms));
const sorteia = l => l[Math.floor(Math.random() * l.length)];

/* ================= REGRAS (mexer aqui muda o equilíbrio do jogo) ================= */
const NOMES = {
  fruta: ['frutinha', 'frutinhas'], madeira: ['madeira', 'madeiras'], pedra: ['pedra', 'pedras'], fibra: ['fibra', 'fibras'],
  minerio: ['minério', 'minérios'], argila: ['barro', 'barros'], cobre: ['pedra de cobre', 'pedras de cobre'], estanho: ['pedra de estanho', 'pedras de estanho'], couro: ['couro', 'couros'], pele: ['pele de preguiça', 'peles de preguiça'], couroC: ['couro curtido', 'couros curtidos'],
  lasca: ['lasca', 'lascas'], corda: ['corda', 'cordas'], carvao: ['carvão', 'carvões'], cobreB: ['cobre', 'cobres'], bronze: ['bronze', 'bronzes'], caldo: ['caldo de peixe', 'caldos de peixe'], assado: ['espetinho de fruta', 'espetinhos de fruta'], agua: ['gole de água', 'goles de água'],
  peixe: ['peixe cru', 'peixes crus'], carne: ['carne crua', 'carnes cruas'], peixeA: ['peixe assado', 'peixes assados'], carneA: ['carne assada', 'carnes assadas'], carneD: ['carne defumada', 'carnes defumadas'], mariscada: ['panelada do mar', 'paneladas do mar'], sal: ['sal', 'sais'], algodao: ['fio de palmeira', 'fios de palmeira'], pano: ['pano', 'panos'], mandioca: ['mandioca', 'mandiocas'], pao: ['beiju', 'beijus'], bambu: ['bambu', 'bambus'], tabua: ['tábua', 'tábuas'], farinha: ['farinha', 'farinhas'], farofa: ['farofa', 'farofas'],
  elixir: ['elixir', 'elixires'], soro: ['soro', 'soros'], ica: ['içá torrada', 'içás torradas'],
};
const qtd = (r, n) => `${n} ${NOMES[r][n === 1 ? 0 : 1]}`;
const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];

// c = custo, onde = estação, nv = nível, vem = aprende junto com outra, repete = item que dá pra fazer várias vezes
const RECEITAS = {
  bancada: { n: 'estação de trabalho', art: 'a', nv: 1, c: { madeira: 3, pedra: 3 }, dica: 'onde ele lasca, amarra e conserta' },
  lasca: { n: 'lasca de pedra', art: 'uma', nv: 1, c: { pedra: 1 }, onde: 'bancada', repete: 1, dica: 'a primeira coisa que corta' },
  corda: { n: 'corda de fibra', art: 'uma', nv: 1, c: { fibra: 3 }, onde: 'bancada', repete: 1, dica: 'amarra quase tudo' },
  machado: { n: 'machado', art: 'um', nv: 1, c: { madeira: 2, pedra: 2, corda: 1 }, onde: 'bancada', dica: 'dobra a madeira' },
  lanca: { n: 'lança', art: 'uma', nv: 1, c: { madeira: 2, lasca: 1, fibra: 2 }, onde: 'bancada', dica: 'pesca e caça' },
  abrigo: { n: 'cabaninha', art: 'a', nv: 1, c: { madeira: 4, fibra: 4 }, dica: 'folha em cima, chão seco embaixo' },
  fogueira: { n: 'fogueira', art: 'a', nv: 1, c: { madeira: 4, pedra: 3 }, dica: 'assa comida e espanta onça' },
  peixeA: { n: 'peixe assado', art: 'um', vem: 'fogueira', c: { peixe: 1 }, onde: 'fogueira', repete: 1 },
  carneA: { n: 'carne assada', art: 'uma', vem: 'fogueira', c: { carne: 1 }, onde: 'fogueira', repete: 1 },
  assado: { n: 'espetinho de fruta', art: 'um', vem: 'fogueira', c: { fruta: 2 }, onde: 'fogueira', repete: 1 },
  soro: { n: 'soro', art: 'um', so: () => S.tem.panela, vem: 'fogueira', c: { fruta: 3 }, onde: 'fogueira', pede: 'panela', repete: 1, dica: 'cura a virose' },
  filtro: { n: 'filtro de água', art: 'um', nv: 2, so: () => S.tem.panela, c: { fibra: 4, madeira: 3, pedra: 4 }, onde: 'bancada', pede: 'panela', dica: 'água limpa, sem virose' },
  roupa: { n: 'roupa de fibra', art: 'uma', nv: 2, c: { fibra: 6 }, onde: 'bancada', dica: 'chega de tanguinha' },
  cabaca: { n: 'cabaça', art: 'uma', nv: 2, so: () => S.tem.cabaca || viu('cabaca_praia'), c: { lasca: 1, fibra: 1 }, onde: 'bancada', dica: 'leva água junto' },
  cabana: { n: 'cabana', art: 'a', nv: 5, so: () => S.tem.cabana || S.tempo > DIA * 6, c: { madeira: 12, pedra: 6, fibra: 8 }, dica: 'dorme na metade do tempo' },
  armadilha: { n: 'armadilha de peixe', art: 'a', nv: 3, c: { madeira: 5, fibra: 6 }, onde: 'bancada', dica: 'pesca sozinha' },
  cavadeira: { n: 'vara de cavar', art: 'uma', nv: 3, c: { madeira: 1, lasca: 1 }, onde: 'bancada', dica: 'tira barro do chão' },
  panela: { n: 'panela de barro', art: 'uma', nv: 3, c: { argila: 4 }, onde: 'fogueira', dica: 'cozinha direto no fogo' },
  caldo: { n: 'caldo de peixe', art: 'um', vem: 'panela', c: { peixe: 1, agua: 1 }, onde: 'fogueira', repete: 1, dica: 'mata a fome e a sede' },
  picareta: { n: 'picareta', art: 'uma', nv: 4, c: { madeira: 3, pedra: 3, corda: 1 }, onde: 'bancada', dica: 'dobra a pedra' },
  bau: { n: 'baú', art: 'um', nv: 4, c: { madeira: 8, pedra: 2 }, onde: 'bancada', dica: 'guarda o peso' },
  arco: { n: 'arco e flecha', art: 'um', nv: 4, c: { madeira: 4, corda: 2, lasca: 2 }, onde: 'bancada', dica: 'caça de longe' },
  horta: { n: 'horta', art: 'a', nv: 5, pede: 'panela', c: { madeira: 4, pedra: 2, fibra: 3 }, dica: 'comida que cresce sozinha' },
  elixir: { n: 'elixir', art: 'um', nv: 5, c: { fruta: 2, fibra: 3 }, onde: 'fogueira', pede: 'panela', repete: 1, dica: 'recupera a vida' },
  machadoP: { n: 'machado de pedra polida', art: 'um', nv: 6, c: { pedra: 4, madeira: 2, corda: 1 }, onde: 'bancada', dica: 'triplica a madeira' },
  tocha: { n: 'tocha', art: 'uma', nv: 6, c: { madeira: 2, fibra: 4, corda: 1 }, onde: 'fogueira', dica: 'luz pra noite e pra gruta' },
  fornoBarro: { n: 'forno de barro', art: 'o', nv: 7, c: { argila: 8, pedra: 6 }, dica: 'guarda o calor e faz carvão' },
  picaretaP: { n: 'picareta de pedra polida', art: 'uma', nv: 7, c: { pedra: 5, madeira: 3, corda: 1 }, onde: 'bancada', dica: 'triplica a pedra' },
  carvao: { n: 'carvão', art: 'um', nv: 8, c: { madeira: 2 }, onde: 'fornoBarro', repete: 1, dica: 'queima mais quente que lenha' },
  fole: { n: 'fole', art: 'um', nv: 8, c: { couro: 2, madeira: 2, argila: 1 }, onde: 'bancada', dica: 'sopra o fogo sem parar' },
  fornoMetal: { n: 'forno de fundição', art: 'o', nv: 9, pede: 'fole', c: { argila: 6, pedra: 6, carvao: 2 }, dica: 'derrete metal' },
  cobreB: { n: 'cobre', art: 'um', vem: 'fornoMetal', c: { cobre: 2, carvao: 1 }, onde: 'fornoMetal', repete: 1, dica: 'o primeiro metal, bonito e mole' },
  bronze: { n: 'bronze', art: 'um', nv: 10, c: { cobreB: 2, estanho: 1, carvao: 1 }, onde: 'fornoMetal', repete: 1, dica: 'cobre com estanho fica duro' },
  // As do Felício: mesmas ferramentas, mais um par de mãos.
  machadoA: { n: 'machado do Felício', art: 'o', nv: 10, vem: 'machado', so: () => viu('ferr_ideia'), c: { madeira: 2, pedra: 2, corda: 1 }, onde: 'bancada', dica: 'ele corta em dobro' },
  picaretaA: { n: 'picareta do Felício', art: 'a', nv: 10, vem: 'picareta', so: () => viu('ferr_ideia'), c: { madeira: 3, pedra: 3, corda: 1 }, onde: 'bancada', dica: 'ele quebra em dobro' },
  lancaA: { n: 'lança do Felício', art: 'a', nv: 10, vem: 'lanca', so: () => viu('ferr_ideia'), c: { madeira: 2, lasca: 1, fibra: 2 }, onde: 'bancada', dica: 'ele pesca mais rápido' },
  talha: { n: 'filtro grande', art: 'o', nv: 10, so: () => viu('agua_dois'), pede: 'fornoBarro', c: { argila: 10, pedra: 4, carvao: 2 }, onde: 'fornoBarro', dica: 'guarda água limpa pros dois' },
  camaA: { n: 'cama do Felício', art: 'a', nv: 10, so: () => viu('cama_ideia'), c: { madeira: 6, corda: 3, fibra: 8 }, onde: 'bancada', dica: 'ele descansa e trabalha mais rápido' },
  lancaG: { n: 'lança grande', art: 'uma', nv: 10, so: () => S.sabe.lancaG, c: { madeira: 4, pedra: 3, couro: 2 }, onde: 'bancada', dica: 'vara grossa, ponta presa com couro' },
  // Sal vem do mar fervido: muita água pra pouco pó. A lenha é o preço.
  sal: { n: 'sal', art: 'um', nv: 10, so: () => S.sabe.sal, c: { madeira: 1 }, onde: 'fogueira', pede: 'panela', repete: 1, rende: 3, dica: 'ferve a água do mar até o sal descer' },
  defumador: { n: 'cabana de defumação', art: 'a', nv: 10, so: () => S.sabe.defumador, c: { madeira: 8, fibra: 6, argila: 3 }, dica: 'prende a fumaça e seca a carne' },
  mariscada: { n: 'panelada do mar', art: 'uma', nv: 10, so: () => S.sabe.mariscada, c: { peixe: 1 }, onde: 'fogueira', pede: 'panela', repete: 1, rende: 2, dica: 'marisco, alga e peixe: dá alegria e fôlego' },
  carneD: { n: 'carne defumada', art: 'uma', vem: 'defumador', so: () => S.sabe.defumador, c: { carne: 1, sal: 1 }, onde: 'defumador', repete: 1, dica: 'leve, salgada e não estraga' },
  galpaoChao: { n: 'chão do telheiro', art: 'o', nv: 10, so: () => S.sabe.galpaoChao, c: { pedra: 16, madeira: 4 }, pede: 'cavadeira', dica: 'alto e com valeta, a água não entra' },
  galpaoEsteio: { n: 'armação do telheiro', art: 'a', nv: 10, so: () => S.sabe.galpaoEsteio, c: { madeira: 18, corda: 4, pedra: 6 }, dica: 'um lado mais alto, pra água descer' },
  galpao: { n: 'telheiro', art: 'o', nv: 10, so: () => S.sabe.galpao, c: { fibra: 20, madeira: 8, corda: 2 }, dica: 'guarda o trabalho todo no seco' },
  roupaC: { n: 'roupa de couro', art: 'uma', nv: 10, so: () => S.sabe.roupaC, c: { couroC: 4 }, onde: 'bancada', dica: 'quente, uma pra cada um' },
  machadoB: { n: 'machado de bronze', art: 'um', nv: 11, c: { bronze: 2, madeira: 2 }, onde: 'bancada', dica: '4 madeiras por golpe' },
  picaretaB: { n: 'picareta de bronze', art: 'uma', nv: 12, c: { bronze: 2, madeira: 2 }, onde: 'bancada', dica: '4 pedras por golpe' },
  canoa: { n: 'canoa', art: 'uma', nv: 8, pede: 'machadoP', c: { madeira: 18, corda: 1 }, dica: 'atravessa o rio, já com os remos' },
  enxada: { n: 'enxada', art: 'uma', nv: 9, pede: 'horta', c: { pedra: 2, madeira: 3, corda: 1 }, onde: 'bancada', dica: 'a horta rende bem mais' },
  tear: { n: 'tear', art: 'o', nv: 10, c: { madeira: 6, corda: 4 }, dica: 'tece o fio de palmeira' },
  pano: { n: 'pano', art: 'um', vem: 'tear', c: { algodao: 2 }, onde: 'tear', repete: 1, dica: 'vira mochila' },
  panelaB: { n: 'caldeirão de bronze', art: 'um', nv: 11, pede: 'panela', c: { bronze: 4 }, onde: 'bancada', dica: '3 caldos de uma vez' },
  facaB: { n: 'faca de bronze', art: 'uma', nv: 11, c: { bronze: 1, madeira: 1 }, onde: 'bancada', dica: 'dobra o couro da caça' },
  lancaB: { n: 'lança de bronze', art: 'uma', nv: 12, pede: 'lanca', c: { bronze: 1, madeira: 2 }, onde: 'bancada', dica: 'erra menos e dura mais' },
  pilao: { n: 'pilão', art: 'um', nv: 12, pede: 'horta', c: { madeira: 8, pedra: 2 }, onde: 'bancada', dica: 'soca a mandioca da horta' },
  pao: { n: 'beiju', art: 'um', vem: 'pilao', pede: 'pilao', c: { mandioca: 2 }, onde: 'fornoBarro', repete: 1, dica: 'comida leve pra viagem' },
  arpao: { n: 'arpão', art: 'um', nv: 13, pede: 'lanca', c: { madeira: 3, bronze: 1, corda: 3 }, onde: 'bancada', dica: '2 peixes por pesca' },
  espada: { n: 'espada de bronze', art: 'uma', nv: 13, c: { bronze: 5, couro: 1 }, onde: 'bancada', dica: 'a onça respeita' },
  // Bambu ele só conhece depois de atravessar o rio.
  flauta: { n: 'flauta', art: 'uma', nv: 14, so: () => S.tem.flauta || S.viagens.margem, pede: 'facaB', c: { bambu: 2, fibra: 1 }, onde: 'bancada', dica: 'anima mais que dançar' },
  mochila: { n: 'mochila', art: 'uma', nv: 14, pede: 'facaB', c: { pano: 3, couro: 2, corda: 2 }, onde: 'bancada', dica: 'aguenta 30 kg a mais' },
  serra: { n: 'serra de bronze', art: 'uma', nv: 15, c: { bronze: 2, madeira: 2 }, onde: 'bancada', dica: 'corta tronco em tábua' },
  tabua: { n: 'tábua', art: 'uma', vem: 'serra', pede: 'serra', c: { madeira: 2 }, onde: 'bancada', repete: 1, dica: 'madeira reta' },
  bota: { n: 'bota de couro', art: 'uma', nv: 15, so: () => S.tem.bota || S.viu.couro_fumaca !== undefined, pede: 'facaB', c: { couro: 3, corda: 1 }, onde: 'bancada', dica: 'anda mais rápido' },
  carroca: { n: 'carroça', art: 'uma', nv: 16, pede: 'serra', c: { tabua: 8, corda: 2, bronze: 1 }, onde: 'bancada', dica: 'traz o dobro das viagens' },
  rodaE: { n: "eixo da roda d'água", art: 'um', nv: 16, so: () => S.viu.roda_ideia !== undefined, pede: 'serra', c: { madeira: 10, corda: 2, bronze: 1 }, dica: "começa a roda d'água" },
  rodaP: { n: "pás da roda d'água", art: 'as', nv: 16, so: () => S.viu.roda_eixo !== undefined, pede: 'rodaE', c: { tabua: 8, bambu: 6, corda: 4 }, dica: 'a correnteza empurra' },
  rodaC: { n: 'calha de bambu', art: 'uma', nv: 16, so: () => S.viu.roda_pas !== undefined, pede: 'rodaP', c: { bambu: 8, madeira: 4, corda: 2 }, dica: 'leva a água até em casa' },
  rodaM: { n: "pilão da roda d'água", art: 'um', nv: 17, so: () => S.viu.roda_dentes !== undefined, pede: 'rodaC', c: { tabua: 4, madeira: 6, corda: 2, bronze: 1 }, dica: 'faz farinha sozinho' },
  farofa: { n: 'farofa de peixe', art: 'uma', vem: 'rodaM', pede: 'panela', c: { farinha: 2, peixeA: 1 }, onde: 'fogueira', repete: 1, dica: 'o prato que mais enche' },
};
// Material que não existe perto da base: ele viaja, trabalha lá e volta no mesmo dia.
const EXPED = {
  barranco: { r: 'argila', q: 12, com: 'cavadeira', n: 'Barranco do Rio', pra: 'pro', txt: 'Um morro cortado, com listra de toda cor. O barro cinza guarda a marca do dedo.', x: 560, y: 112 },
  gruta: { r: 'cobre', q: 10, com: 'picareta', pede: 'tocha', n: 'Gruta do Eco', pra: 'pra', txt: 'Um buraco escuro atrás do morro, com a parede toda verde de cobre.', x: 300, y: 112 },
  rioAcima: { r: 'estanho', q: 6, n: 'Cabeceira do Rio', pra: 'pra', txt: 'Água rasa e fria. As pedras escuras do fundo são as mais pesadas.', x: 560, y: 112 },
  margem: { r: 'bambu', q: 8, pede: 'canoa', dois: true, n: 'Outra Margem', pra: 'pra', txt: 'Um campo enorme do outro lado do rio, com taquara fechada dos dois lados.', x: 582, y: 214 },
};
const VEM_DE = Object.fromEntries(Object.entries(EXPED).map(([k, E]) => [E.r, k]));
const xpDoNivel = n => 18 * n;
// Quanto cada comida enche. Só de frutinha ele não passa de 60.
// Quilos de cada item. Só informa, não limita.
const PESO = { fruta: .1, madeira: 2, pedra: 3, fibra: .2, minerio: 4, argila: 1.5, cobre: 3, estanho: 3, couro: .5, pele: 3, couroC: 1, lasca: .1, corda: .2, carvao: .5, cobreB: 2, bronze: 2, caldo: .5, assado: .2, agua: .5, peixe: 1, carne: 1, peixeA: 1, carneA: 1, carneD: .4, mariscada: .5, sal: .1, elixir: .3, soro: .5, algodao: .1, pano: .3, mandioca: 1, pao: .2, bambu: 1, tabua: 1.5, farinha: .2, farofa: .5, ica: .1 };
const PRATOS = { farofa: 80, mariscada: 70, carneD: 65, carneA: 60, caldo: 50, peixeA: 45, pao: 45, assado: 22, ica: 20, fruta: 10 };
const NOS = {
  arbusto: { r: 'fruta', max: 3, volta: 35, raio: 10 }, arvore: { r: 'madeira', max: 3, volta: 45, raio: 9 },
  palmeira: { r: 'madeira', max: 3, volta: 45, raio: 9 }, pedra: { r: 'pedra', max: 4, volta: 50, raio: 13 },
  // Sem ferramenta, só o que já está solto no chão. Cada um é uma unidade e some quando ele pega.
  galho: { r: 'madeira', max: 1, raio: 3, solto: true }, seixo: { r: 'pedra', max: 1, raio: 3, solto: true },
  ferro: { r: 'minerio', max: 4, volta: 60, raio: 13 }, capim: { r: 'fibra', max: 2, volta: 30, raio: 5 },
};
// Pistas do mistério. São sementes: nenhuma responde ainda o que aconteceu.
const ACHADOS = [
  { n: 'O barco sem nome', img: 'barco', txt: 'Destroços de um barco! Não tem nome nenhum pintado. De quem será que era?', da: { madeira: 6 } },
  { n: 'A neblina do norte', img: 'placa', txt: 'A terra continua pra dentro da neblina! Então isso aqui pode nem ser uma ilha.', da: { fibra: 4 } },
  { n: 'A pulseira 17', img: 'bau', txt: 'Um baú com corda velha e uma pulseira. Nela só tem um número: 17.', da: { corda: 6 } },
  { n: 'As pegadas', img: 'pegadas', txt: 'Pegadas descalças, do tamanho exato do meu pé. Mas eu nunca passei por aqui!', da: { fibra: 6 } },
  { n: 'O acampamento morno', img: 'acampamento', txt: 'Um acampamento abandonado... e a cinza da fogueira ainda está morna.', da: { pedra: 6, fibra: 6 } },
];
// A história volta em sonhos, um por noite, nesta ordem. Cada um espera ele chegar a um ponto do jogo.
// Verdade (não contar antes da hora): morreu de um vírus numa pandemia e renasceu no Brasil de 10 mil anos atrás.
// O corpo era de um pescador que veio naquele barco, naufragou e morreu na praia: por isso as pegadas são do tamanho do pé dele.
const SONHOS = [
  { n: 'O barulho', ok: () => S.tem.bancada, txt: 'Sonhei com um barulho: bip... bip... bip... De onde eu conheço isso?' },
  { n: 'A rua vazia', ok: () => S.tem.roupa, txt: 'Sonhei com uma rua cheia de prédios e sem ninguém. As portas todas fechadas. Todo mundo com medo de sair.' },
  { n: 'Os rostos cobertos', ok: () => S.tem.fogueira, txt: 'Tinha gente correndo, todos de máscara. Eu queria ver o rosto de alguém e não conseguia.' },
  { n: 'O leito 17', ok: () => S.achados.includes(2), txt: 'A pulseira 17 estava no meu braço! Era o número do meu leito. Eu estava num hospital.' },
  { n: 'O vírus', ok: () => S.tem.abrigo, txt: 'Lembrei. Era um vírus, e ele deu a volta no mundo inteiro. Eu peguei.' },
  { n: 'O silêncio', ok: () => S.tem.fornoBarro, txt: 'O bip virou um som só, comprido. Depois, silêncio. Voz do céu... eu acho que eu morri.' },
  { n: 'A voz', ok: () => S.tem.fornoMetal, txt: 'Depois do silêncio não veio o além. Veio cheiro de mar, areia nas costas... e a sua voz.' },
  { n: 'O Cruzeiro do Sul', ok: () => S.tem.machadoB, txt: 'Fiquei olhando as estrelas. Aquele ali é o Cruzeiro do Sul! Eu estou no Brasil. Mas cadê as cidades?' },
  { n: 'Outro tempo', ok: () => S.achados.length >= 5, txt: 'Nenhuma luz, nenhuma estrada, nenhum avião no céu. Não é outro lugar. É outro tempo. Uns 10 mil anos antes de eu nascer!' },
  { n: 'Eu não fui o único', ok: () => S.achados.length >= 5, txt: 'Naquele hospital tinha muita gente comigo. Se eu vim parar aqui... quem mais veio? De quem são aquelas pegadas?' },
];
const vesteDele = () => S.tem.roupaC ? 'couro' : !!S.tem.roupa;
const temSonho = () => S.sonhos < SONHOS.length && !!SONHOS[S.sonhos].ok() && S.tempo - S.ultimoSonho > DIA * .4;
const PERGUNTAS_ABERTAS = [
  ['Isto é uma ilha ou a ponta de um continente?', 1], ['De quem era aquele barco?', 0], ['O que significa o número 17?', 2],
  ['De quem são as pegadas iguais às dele?', 3], ['Quem saiu do acampamento agora há pouco?', 4],
];

/* ================= ESTADO ================= */
// Um dia dura 10 minutos de jogo e cada estação, 3 meses, como na vida real. O tempo só anda com o jogo aberto.
const DIA = 600, DIAS_ESTACAO = 90;
const L = 768, A = 480, BASE = { x: 384, y: 330 };
const LUGAR = {
  abrigo: { x: 374, y: 292 },
  bancada: { x: 440, y: 316 }, fornoMetal: { x: 524, y: 332 }, fornoBarro: { x: 504, y: 280 }, fogueira: { x: 398, y: 366 }, horta: { x: 322, y: 342 }, armadilha: { x: 608, y: 268 }, tanque: { x: 548, y: 366 }, varal: { x: 420, y: 408 }, defumador: { x: 506, y: 414 }, bau: { x: 464, y: 368 }, filtro: { x: 372, y: 336 }, cabana: { x: 374, y: 290 },
  sambaqui: { x: 190, y: 384 }, tear: { x: 318, y: 402 }, pilao: { x: 470, y: 418 }, canoa: { x: 612, y: 216 }, carroca: { x: 566, y: 418 },
  rodaE: { x: 603, y: 332 }, rodaP: { x: 603, y: 332 }, rodaC: { x: 594, y: 300 }, rodaM: { x: 648, y: 336 },
  galpaoChao: { x: 494, y: 352 }, galpaoEsteio: { x: 494, y: 352 }, galpao: { x: 494, y: 352 },
};
const novoEstado = () => ({
  nome: '', broto: null, inv: { ica: 0, fruta: 0, madeira: 0, pedra: 0, fibra: 0, minerio: 0, argila: 0, cobre: 0, estanho: 0, couro: 0, pele: 0, couroC: 0, lasca: 0, corda: 0, carvao: 0, cobreB: 0, bronze: 0, caldo: 0, assado: 0, agua: 0, peixe: 0, carne: 0, peixeA: 0, carneA: 0, carneD: 0, mariscada: 0, sal: 0, elixir: 0, soro: 0, algodao: 0, pano: 0, mandioca: 0, pao: 0, bambu: 0, tabua: 0, farinha: 0, farofa: 0 }, roda: 0, bau: {}, uso: {}, vida: 100, limpas: [], colhido: {},
  tem: {}, gente: {}, viu: {}, estrago: {}, vezCena: {}, pediu2: {}, am: null, fez: {}, viagens: {}, sabe: { bancada: true, machado: true, lanca: true, lasca: true, corda: true, fogueira: true, abrigo: true }, nivel: 1, xp: 0, pontos: 6,
  fome: 60, sede: 62, dele: { fome: 70, sede: 70 }, agua: 0, avisouAgua: false, achouRio: false, cru: 0, diaCru: null, idasRio: 0, ditas: {}, visto: Array(20).fill(0), incuba: 0, ferido: 0, virose: 0, viroses: 0, enjoo: 0, moita: 0, refeicoes: 0, cacadas: 0, covo: { t: 0, n: 0 }, energia: 90, feliz: 45, ultimaDanca: '', feitas: {}, achados: [], reliquias: {}, horta: { t: -1, regada: false }, colheitas: 0, x: 384, y: 404, alvo: null, tempo: 80, sonhos: 0, ultimoSonho: 0, viuPreguica: false, estacaoVista: 0, aulas: {}, pediu: '', durDia: DIA,
});
let S = novoEstado();
const sabe = k => !!S.sabe[RECEITAS[k].vem || k];

const alegra = n => { S.feliz = Math.max(0, Math.min(100, S.feliz + n)); };
// Feliz trabalha mais rápido, triste trabalha mais devagar.
// Peixe demais só apodrece: com 8 guardados, chega.
const precisaPeixe = () => S.inv.peixe + S.inv.peixeA < 8, aguenta = () => 60 + (S.reliquias[1] ? 30 : 0) + (S.tem.mochila ? 30 : 0);
// A horta dá mais coisa conforme ele aprende a cuidar dela.
const daHorta = () => ({ fruta: (S.tem.enxada ? 12 : 8) + (S.trilha ? 2 : 0), ...(S.tem.pilao ? { mandioca: 4 } : {}) });
// A carroça só anda em terra: na canoa ela não vai.
const rendeViagem = E => E.q * (S.tem.carroca && !E.dois ? 2 : 1), passo = () => (S.tem.bota ? 1.2 : 1) * (ferido() ? .85 : 1);
// Pedra em pé na pedra chata abre em duas; de lado, só solta um caco.
const rende = k => k === 'caldo' && S.tem.panelaB ? 3 : k === 'lasca' && viu('pedra_teimosa') ? 2 : RECEITAS[k].rende || 1, vezes = (k, n) => Math.ceil(n / rende(k));
const TALHA_CHEIA = 20, TALHA_POUCA = 7, faltaAgua = () => S.tem.talha && S.agua < TALHA_POUCA;
const comida = () => Object.keys(PRATOS).reduce((a, r) => a + S.inv[r], 0);
// S.inv é tudo que ele tem; S.bau diz quanto disso está no baú. O resto está com ele.
const noBau = r => Math.min(S.bau[r] || 0, S.inv[r]), naMochila = r => S.inv[r] - noBau(r);
const carga = () => Math.round(Object.keys(PESO).reduce((a, r) => a + naMochila(r) * PESO[r], 0));
const acertaBau = () => { for (const r in S.bau) S.bau[r] = noBau(r); };
const MATERIAIS = ['madeira', 'pedra', 'fibra', 'minerio', 'argila', 'cobre', 'estanho', 'couro', 'pele', 'couroC', 'lasca', 'corda', 'carvao', 'cobreB', 'bronze', 'sal', 'algodao', 'pano', 'mandioca', 'bambu', 'tabua', 'farinha'];
const melhorPrato = () => Object.keys(PRATOS).find(r => naMochila(r)) || Object.keys(PRATOS).find(r => S.inv[r]);
// Machucado: um dia e meio mais devagar e sem encher a vida. Uma noite de sono só não resolve.
const ferido = () => S.ferido > S.tempo;
const ritmo = () => (S.feliz > 75 ? 1.25 : S.feliz < 25 ? .7 : 1) * (S.energia < 15 ? .8 : 1) * (ferido() ? .85 : 1);
const rabugento = () => S.feliz < 35 || !!S.virose;

/* ================= CALENDÁRIO ================= */
const ESTACOES = [
  { n: 'Primavera', cor: null, cai: ['#f9b8d4', '#fff'], q: 12, vem: 'O frio tá indo embora, e tem broto em todo galho. Acho que a primavera tá chegando.', diz: 'Nossa, olha quantas flores! Deve ser a primavera.' },
  { n: 'Verão', cor: 'rgba(255,214,90,.10)', cai: [], q: 0, vem: 'Tá esquentando cada dia mais. Será que o verão tá chegando?', diz: 'Que calorão! Tô suando parado. Isso aqui é verão, com certeza.' },
  { n: 'Outono', cor: 'rgba(96,140,150,.13)', cai: ['#7fae4a', '#a8b85a'], q: 9, vento: 26, vem: 'O vento virou e veio gelado lá do mar. Acho que o tempo quente tá de saída.', diz: 'Esfriou, e a mata nem ligou. Continua toda verde. Só quem arrepiou fui eu.' },
  { n: 'Inverno', cor: 'rgba(140,166,196,.2)', cai: ['#c4dcec'], q: 46, garoa: true, vem: 'Nossa, tá ficando muito frio. Acho que o inverno tá chegando.', diz: 'Brrr! Até meu pensamento congelou. É o inverno, não tem outra explicação.' },
];
const dia = () => Math.floor(S.tempo / DIA) + 1, hora = () => S.tempo % DIA / DIA * 24;
const estacao = () => ESTACOES[Math.floor((dia() - 1) / DIAS_ESTACAO) % 4];
const horaDeDormir = () => hora() >= 19.5 || hora() < 4.5;
const noite = () => hora() >= 20 || hora() < 5;
// 0 é dia claro, 1 é noite fechada.
const escuro = () => { const h = hora(); return h < 5 ? 1 : h < 7 ? (7 - h) / 2 : h < 17.5 ? 0 : h < 20 ? (h - 17.5) / 2.5 : 1; };
const tempoAqui = () => dia() === 1 ? 'Cheguei hoje. Ainda nem dormi aqui.' : varia('dias', [`Hoje é o dia ${dia()}.`, `A gente já está no dia ${dia()}.`, `Dia ${dia()} neste lugar.`]);
// A estação só aparece quando ele repara nela: um palpite uns dias antes e a certeza uns dias depois da virada.
function reparaEstacao() {
  const d = (dia() - 1) % DIAS_ESTACAO, i = Math.floor((dia() - 1) / DIAS_ESTACAO), certo = d >= 2;
  if (d >= DIAS_ESTACAO - 6 && S.estacaoVista < i * 2 + 2) { S.estacaoVista = i * 2 + 2; return ESTACOES[(i + 1) % 4].vem; }
  if (certo && S.estacaoVista < i * 2 + 1) { S.estacaoVista = i * 2 + 1; return ESTACOES[i % 4].diz; }
  return '';
}
// Fala de rotina: cada frase uma vez, e depois só de vez em quando. O resto ele faz calado.
function poucas(id, l) {
  const n = S.ditas[id] = (S.ditas[id] || 0) + 1;
  return n <= l.length ? l[n - 1] : (n - l.length) % 6 ? '' : l[Math.floor(n / 6) % l.length];
}
const bomDia = () => { S.bomDia = dia(); return `${varia('bomdia', ['Bom dia, voz!', 'Amanheceu, voz! E eu tô vivo. Já é lucro!', 'Bom dia! Mais um neste mundo maluco.', 'Uaaah... Bom dia, voz!', 'Acordei! Bom dia, mundão.', 'O sol nasceu, e eu também. Bom dia!'])} ${tempoAqui()}`; };
function passaTempo(dt) {
  const h = hora();
  S.tempo += dt * (heroi.pose === 'dormir' && !conversando ? DIA / 24 : longe() && heroi.pose === 'andar' ? 5 : 1); // dormindo, a noite passa em uns 10 segundos
  const diz = x => conversa(async () => { fala('heroi', x); });
  // Quem dormiu já deu bom dia ao acordar. Aqui é só pra quem virou a noite.
  if (h < 6 && hora() >= 6 && heroi.pose !== 'dormir' && S.bomDia !== dia()) { const virou = dia() > 1; S.bomDia = dia(); diz(varia(virou ? 'virou' : 'primeiroSol', virou ? VIROU_A_NOITE : PRIMEIRO_SOL)); }
  else if (h < 11 && hora() >= 11 && !S.virose && heroi.pose !== 'dormir') { const x = reparaEstacao(); if (x) x === ESTACOES[0].diz && !calmo.matches && !longe() && !(fila[0] && fila[0].dentro) ? veFlores(x) : diz(x); }
  else if (h < 18 && hora() >= 18 && heroi.pose !== 'dormir') diz(S.tem.fogueira ? varia('tarde', ['Uaaah... Tá escurecendo, e o sono já tá batendo na porta.', 'O sol tá indo embora. Vou ficar perto do fogo.', 'Olha o céu, voz. Ficou todo laranja!', 'Já tá tarde. Meu corpo pediu descanso.', 'Os grilos começaram. É hora de ir parando.', 'Mais um dia inteiro. E eu ainda tô aqui!']) : 'Tá escurecendo, e eu não tenho nem uma luzinha. Isso não me cheira bem.');
}

/* ================= OBJETIVOS E SUGESTÃO ================= */
// A ordem desta lista é o caminho até o fim do jogo. Pra crescer o jogo, basta pôr objetivo novo aqui.
// Peça que só existe por causa da história entra na lista quando chega a hora.
const vale = o => !o.quando || o.quando(), podeVer = k => !RECEITAS[k].so || !!RECEITAS[k].so();
const construir = (k, txt) => ({ id: k, txt, quando: () => podeVer(k), ok: () => !!S.tem[k], passo: () => rumoA(k, k) });
const PRIMEIROS = [['fruta', 3], ['madeira', 8], ['pedra', 6]];
const OBJETIVOS = [
  { id: 'consertos', txt: 'Consertar o que a chuva quebrou', quando: () => viu('telheiro_ideia') && !viu('telheiro_pronto'), ok: () => !quebrados(false).length, passo: () => irArrumar(quebrados(false)[0]) },
  construir('galpaoChao', 'Fazer o chão do telheiro'), construir('galpaoEsteio', 'Levantar os troncos do telheiro'), construir('galpao', 'Cobrir o telheiro de palha'),
  { id: 'fornos', txt: 'Refazer o forno embaixo do telhado', quando: () => viu('telheiro_pronto'), ok: () => !quebrados(true).length, passo: () => irArrumar(quebrados(true)[0]) },
  construir('talha', 'Fazer um filtro grande'), construir('machadoA', 'Fazer um machado pro Felício'), construir('picaretaA', 'Fazer uma picareta pro Felício'), construir('lancaA', 'Fazer uma lança pro Felício'), construir('camaA', 'Fazer uma cama pro Felício'),
  construir('lancaG', 'Fazer a lança grande'), construir('defumador', 'Construir a cabana de defumação'), construir('roupaC', 'Costurar a roupa de couro'),
  { id: 'junta', txt: 'Juntar os primeiros recursos', ok: () => PRIMEIROS.every(([r, n]) => (S.colhido[r] || 0) >= n), prog: () => [PRIMEIROS.reduce((a, [r, n]) => a + Math.min(n, S.colhido[r] || 0), 0), 17],
    passo: () => pegarVarios(PRIMEIROS.map(([r, n]) => [r, n - (S.colhido[r] || 0)]).filter(([, f]) => f > 0), 'pra começar') },
  { id: 'agua', txt: 'Achar água doce', ok: () => S.achouRio, passo: () => ({ txt: 'Procurar água doce', ordem: { t: 'beber' }, porque: 'sem água ninguém passa de uns 3 dias' }) },
  // Fogo e teto vêm antes de tudo: a primeira noite já é embaixo de alguma coisa.
  construir('fogueira', 'Acender uma fogueira'), construir('abrigo', 'Montar uma cabaninha'),
  construir('bancada', 'Montar a estação de trabalho'), construir('machado', 'Fazer um machado'), construir('lanca', 'Fazer uma lança'),
  { id: 'refeicao', txt: 'Pescar e assar um peixe', ok: () => S.refeicoes > 0, passo: () => S.inv.peixeA || S.inv.carneA ? { txt: 'Comer o assado', ordem: { t: 'comer', r: S.inv.peixeA ? 'peixeA' : 'carneA' }, porque: 'comida de verdade!' } : rumoA('peixeA', 'peixeA', Math.max(2, S.inv.peixe)) },
  { id: 'filtro', txt: 'Beber água limpa', ok: () => !!S.tem.filtro, passo: () => S.viroses && !S.virose ? rumoA('filtro', 'filtro') : null },
  construir('roupa', 'Arrumar uma roupa'), 
  // Só depois de ele cansar de ir e voltar do rio: aí a cabaça resolve um problema que ele já sentiu.
  { ...construir('cabaca', 'Abrir a cabaça pra levar água'), quando: () => S.tem.cabaca || viu('cabaca_praia') },
  { id: 'cacada', txt: 'Caçar pela primeira vez', ok: () => S.cacadas > 0, passo: () => melhor('lanca') ? { txt: 'Caçar um bicho', ordem: { t: 'cacar', n: 1 }, porque: 'carne sustenta bem mais que fruta' } : rumoA('lanca', 'lanca') },
  construir('panela', 'Fazer uma panela de barro'), construir('armadilha', 'Montar uma armadilha de peixe'),
  construir('picareta', 'Fazer uma picareta'), construir('bau', 'Fazer um baú'),
  { id: 'limpa', txt: 'Limpar uma área pra construir', ok: () => S.limpas.length > 0, passo: () => irLimpar('abre espaço e junta material') },
  { id: 'explora2', txt: 'Achar 3 pistas', ok: () => S.achados.length >= 3, prog: () => [Math.min(3, S.achados.length), 3], passo: irExplorar },
  construir('horta', 'Montar a horta'),
  // Parede de verdade só depois de um bom tempo morando na tenda.
  { ...construir('cabana', 'Construir a cabana'), quando: () => S.tem.cabana || S.tempo > DIA * 6 },
  { id: 'colheita', txt: 'Plantar e colher na horta', ok: () => S.colheitas > 0, passo: () => !S.tem.horta ? null : S.horta.t >= 0 && S.horta.t < 40 ? (S.horta.regada ? null : { txt: 'Regar a horta', ordem: { t: 'horta' }, porque: 'cresce no dobro da velocidade' }) : !S.inv.fruta && S.horta.t < 0 ? irPegar('fruta', 1, 'pra usar de semente') : { txt: 'Plantar na horta', ordem: { t: 'horta' }, porque: 'comida que cresce sozinha' } },
  { id: 'elixir', txt: 'Preparar 2 elixires', ok: () => S.inv.elixir >= 2, prog: () => [S.inv.elixir, 2], passo: () => rumoA('elixir', 'elixir', 2 - S.inv.elixir) },
  construir('arco', 'Fazer um arco e flecha'), construir('machadoP', 'Polir um machado'), construir('tocha', 'Fazer uma tocha'),
  construir('fornoBarro', 'Construir o forno de barro'), construir('picaretaP', 'Polir uma picareta'), construir('fole', 'Costurar um fole'), construir('fornoMetal', 'Construir o forno de fundição'),
  { id: 'cobreB', txt: 'Tirar metal da pedra verde', ok: () => !!S.fez.cobreB, passo: () => rumoA('cobreB', 'cobreB') },
  { id: 'bronze', txt: 'Descobrir o bronze', ok: () => !!S.fez.bronze, passo: () => rumoA('bronze', 'bronze') },
  construir('machadoB', 'Fazer o machado de bronze'), construir('picaretaB', 'Fazer a picareta de bronze'),
  { id: 'exploraTudo', txt: 'Achar todas as pistas', ok: () => S.achados.length >= ACHADOS.length, prog: () => [S.achados.length, ACHADOS.length], passo: irExplorar },
  construir('enxada', 'Fazer uma enxada'), construir('canoa', 'Cavar uma canoa'),
  { id: 'margem', txt: 'Atravessar o rio com o Felício', quando: () => S.viagens.margem || S.viu.couro_roupa !== undefined && S.tem.cabaca, ok: () => !!S.viagens.margem, passo: () => irViajar('margem', 'canoa') },
  construir('tear', 'Montar um tear'), { id: 'pano', txt: 'Tecer o primeiro pano', quando: () => S.fez.pano || S.tem.tear, ok: () => !!S.fez.pano, passo: () => rumoA('pano', 'pano') },
  construir('facaB', 'Fazer a faca de bronze'), construir('lancaB', 'Fazer a lança de bronze'), construir('pilao', 'Cavar um pilão'),
  { id: 'pao', txt: 'Assar um beiju', quando: () => S.fez.pao || S.inv.mandioca > 1, ok: () => !!S.fez.pao, passo: () => rumoA('pao', 'pao') },
  construir('arpao', 'Fazer um arpão'), construir('panelaB', 'Bater um caldeirão de bronze'), construir('flauta', 'Fazer uma flauta'), construir('mochila', 'Costurar uma mochila'),
  construir('bota', 'Costurar uma bota'), construir('serra', 'Fazer uma serra'), { id: 'tabua', txt: 'Serrar a primeira tábua', ok: () => !!S.fez.tabua, passo: () => rumoA('tabua', 'tabua') },
  construir('rodaE', "Fazer o eixo da roda d'água"), construir('rodaP', "Pregar as pás da roda d'água"), construir('rodaC', 'Levar a água até em casa'), construir('rodaM', 'Botar a roda pra socar'),
  { id: 'farofa', txt: 'Fazer uma farofa', quando: () => S.fez.farofa || S.inv.farinha > 1, ok: () => !!S.fez.farofa, passo: () => rumoA('farofa', 'farofa') },
  construir('carroca', 'Montar uma carroça'), construir('espada', 'Fazer uma espada'),
  { id: 'sonhos', txt: 'Lembrar quem ele era', ok: () => S.sonhos >= SONHOS.length, prog: () => [S.sonhos, SONHOS.length], passo: () => temSonho() && horaDeDormir() ? { txt: 'Dormir e sonhar', ordem: { t: 'dormir' }, porque: 'as lembranças voltam nos sonhos' } : null },
];
const objetivoAtual = () => OBJETIVOS.find(o => !S.feitas[o.id] && vale(o));

// Cada material tem o seu jeito de conseguir.
const ordemDe = (r, n) => r === 'peixe' ? { t: 'pescar', r, n } : r === 'carne' ? { t: 'cacar', r, n } : { t: 'pegar', r, n };
// Junta tudo numa missão só, em vez de mandar buscar um pouquinho de cada vez.
function pegarVarios(l, porque) {
  if (!l.length) return null;
  if (l.length === 1) return irPegar(...l[0], porque);
  return { txt: `Juntar ${lista(l.map(([r, n]) => qtd(r, n)))}`, ordem: ordemDe(...l[0]), ordens: l.map(x => ordemDe(...x)), porque };
}
function irPegar(r, n, porque) {
  if (r === 'peixe') return { txt: `Pescar ${n} ${n > 1 ? 'peixes' : 'peixe'}`, ordem: ordemDe(r, n), porque };
  if (r === 'carne') return { txt: 'Caçar um bicho', ordem: ordemDe(r, n), porque };
  return irPegarNo(r, n, porque);
}
function irPegarNo(r, n, porque) {
  if (naUnha(r) && soltos(r).length) n = Math.min(n, soltos(r).length); // na unha, só conta o que está no chão
  return { txt: `Pegar ${qtd(r, n)}`, ordem: { t: 'pegar', r, n }, porque }; }
function irLimpar(porque) { return { txt: 'Limpar uma área 3x3', ordem: { t: 'limpar' }, porque }; }
function irExplorar() {
  if (S.achados.length < ACHADOS.length && S.tem.bau) return { txt: 'Sair em expedição', ordem: { t: 'explorar' }, ordens: [{ t: 'preparar' }, { t: 'explorar' }], porque: 'pega arma, comida e água antes' };
  return S.achados.length < ACHADOS.length ? { txt: 'Procurar uma pista', ordem: { t: 'explorar' }, porque: 'pra descobrir o que aconteceu' } : null; }

// O que só nasce na horta: vê em que ponto ela está e o que falta fazer nela.
const PLANTA_COM = { mandioca: 'pilao' };
function irHorta(r, meta, pra) {
  if (!S.tem.horta) return rumoA('horta', 'horta');
  if (!S.tem[PLANTA_COM[r]]) return rumoA(PLANTA_COM[r], meta);
  const H = S.horta;
  if (H.t >= 40) return { txt: 'Colher a horta', ordem: { t: 'horta' }, porque: pra };
  if (H.t < 0) return S.inv.fruta ? { txt: 'Plantar na horta', ordem: { t: 'horta' }, porque: pra } : irPegar('fruta', 1, 'pra usar de semente');
  return H.regada ? null : { txt: 'Regar a horta', ordem: { t: 'horta' }, porque: 'cresce no dobro da velocidade' };
}
// Próximo passo concreto pra conseguir a receita k: resolve antes tudo de que ela depende.
function rumoA(k, meta, n = 1) {
  const R = RECEITAS[k], alvo = R.vem || k, pra = `pra fazer ${RECEITAS[meta].art} ${RECEITAS[meta].n}`;
  if (!R.repete && S.tem[k]) return irReparar(k);
  if (!sabe(k)) {
    if (S.nivel < RECEITAS[alvo].nv || !S.pontos) return ganharExperiencia(S.nivel < RECEITAS[alvo].nv ? `pra chegar no nível ${RECEITAS[alvo].nv}` : 'pra ganhar ponto de receita');
    return { txt: `Aprender ${RECEITAS[alvo].n}`, ordem: { t: 'aprender', k: alvo }, porque: `gasta 1 dos ${S.pontos} pontos`.replace('1 dos 1 pontos', 'seu ponto') };
  }
  if (R.onde && !S.tem[R.onde]) return rumoA(R.onde, meta);
  if (R.onde && quebrou(R.onde)) return irArrumar(R.onde);
  if (R.pede && !S.tem[R.pede]) return rumoA(R.pede, meta);
  const juntos = [], total = R.repete ? {} : Object.fromEntries(materiaisQueFaltam());
  for (const [r, c] of Object.entries(R.c)) {
    const f = c * vezes(k, n) - S.inv[r];
    if (f <= 0) continue;
    if (RECEITAS[r]) return rumoA(r, meta, f);
    if (VEM_DE[r]) return irViajar(VEM_DE[r], meta);
    if (r === 'mandioca') return irHorta(r, meta, pra);
    if (r === 'agua') return { txt: 'Buscar água', ordem: { t: 'beber' }, porque: pra };
    if (r === 'couro') return melhor('lanca') || inteira('arco') ? { txt: 'Caçar um bicho', ordem: { t: 'cacar', r: 'carne', n: 1 }, porque: `${pra}, que leva couro` } : rumoA('lanca', 'lanca');
    if ((r === 'peixe' ? !melhor('lanca') : r === 'carne' && !melhor('lanca') && !inteira('arco'))) return rumoA('lanca', 'lanca');
    // Já traz um pouco a mais, pensando nas próximas construções.
    if (naUnha(r) && !SOLTO[r][2].includes(k) && f > soltos(r).length) { const F = SOLTO[r][1]; return S.tem[F] ? irReparar(F) : rumoA(F, F); }
    juntos.push([r, naUnha(r) ? f : Math.max(f, Math.min(14, total[r] || 0))]);
  }
  if (juntos.length) return pegarVarios(juntos, pra);
  return { txt: `Fazer ${n > 1 ? qtd(k, n) : `${RECEITAS[k].art} ${RECEITAS[k].n}`}`, ordem: { t: 'fazer', k, n }, porque: meta === k ? 'já tem tudo que precisa' : pra };
}

// O que falta somando todas as construções que ainda não foram feitas.
function materiaisQueFaltam() {
  const soma = {}, junta = (r, c) => { if (RECEITAS[r]) for (const [x, n] of Object.entries(RECEITAS[r].c)) junta(x, n * c); else if (['madeira', 'pedra', 'fibra', 'fruta'].includes(r)) soma[r] = (soma[r] || 0) + c; };
  for (const [k, R] of Object.entries(RECEITAS)) if (!R.repete && !S.tem[k] && podeVer(k) && R.nv <= S.nivel + 1) for (const [r, c] of Object.entries(R.c)) junta(r, c);
  return Object.entries(soma).map(([r, n]) => [r, n - S.inv[r]]).filter(([, f]) => f > 0);
}
// Viagem é coisa de manhã. Antes, resolve a ferramenta que ela pede.
const temPra = E => (!E.dois || S.viu.amigo_trato !== undefined) && (!E.com || !!melhor(E.com)) && (!E.pede || !!S.tem[E.pede]);
function irViajar(k, meta) {
  const E = EXPED[k];
  if (E.com && !melhor(E.com)) return S.tem[E.com] ? irReparar(E.com) : rumoA(E.com, meta);
  if (E.pede && !S.tem[E.pede]) return rumoA(E.pede, meta);
  if (hora() > 15) return ganharExperiencia('viajar, só de manhã');
  return { txt: `Viajar atrás de ${NOMES[E.r][1]}`, ordem: { t: 'expedicao', k }, porque: `pra fazer ${RECEITAS[meta].art} ${RECEITAS[meta].n}` };
}
// Pra subir de nível, prefere o que já adianta as próximas construções.
function ganharExperiencia(porque) {
  const falta = materiaisQueFaltam().filter(([r]) => !naUnha(r) || soltos(r).length);
  if (S.tem.machado && S.limpas.length < 4) return irLimpar(porque);
  if (falta.length) return pegarVarios(falta.slice(0, 2).map(([r, f]) => [r, Math.min(10, f)]), porque);
  const e = irExplorar();
  return e ? { ...e, porque } : irPegar(naUnha('madeira') ? 'fibra' : 'madeira', 8, porque);
}

// A casinha de defumar nunca fica vazia: busca sal no mar, caça e pendura a carne, em vez de fazer uma vez só.
const DESPENSA = 6;
function despensa() {
  if (!S.tem.defumador || !S.sabe.sal || S.inv.carneD >= DESPENSA || hora() < 7 || hora() > 15) return null;
  if (S.inv.sal < 2) return rumoA('sal', 'carneD');
  if (S.inv.carne) return rumoA('carneD', 'carneD', Math.min(S.inv.carne, S.inv.sal));
  return melhor('lanca') ? irPegar('carne', 2, 'pra pendurar na casinha de defumar') : null;
}

// O corpo pede coisa do mar de vez em quando. Uma panelada a cada tantos dias, bem antes de fazer falta.
const DIAS_DO_MAR = 5;
function doMar() {
  if (!S.sabe.mariscada || S.tempo - (S.mar || 0) < DIA * DIAS_DO_MAR || hora() < 7 || hora() > 15) return null;
  if (S.inv.mariscada) return S.fome < 85 ? { txt: 'Comer a panelada do mar', ordem: { t: 'comer', r: 'mariscada' }, porque: 'faz dias que ele não come nada do mar' } : null;
  return quebrou('fogueira') || !melhor('lanca') ? null : rumoA('mariscada', 'mariscada');
}

function calculaSugestao() {
  if (S.virose) return S.inv.soro ? { txt: 'Tomar o soro', ordem: { t: 'soro' }, porque: 'pra curar a virose' } : rumoA('soro', 'soro');
  if ((S.vida < 45 || S.ferido - S.tempo > DIA * .6) && S.inv.elixir) return { txt: 'Tomar elixir', ordem: { t: 'curar' }, porque: 'está machucado' };
  if (S.tem.bau && carga() > aguenta()) return { txt: 'Guardar no baú', ordem: { t: 'guardar' }, porque: `está carregando ${carga()} kg` };
  if (faltaAgua() && hora() < SOSSEGO && !noite()) return { txt: 'Encher o filtro', ordem: { t: 'encher' }, porque: `só tem ${Math.floor(S.agua)} de ${TALHA_CHEIA}` };
  if (S.sede < 35) return { txt: S.achouRio ? 'Beber água' : 'Procurar água doce', ordem: { t: 'beber' }, porque: 'a boca está seca' };
  if (S.fome < 30) {
    if (comida()) return { txt: 'Comer', ordem: { t: 'comer' }, porque: 'a barriga está vazia' };
    if (S.tem.fogueira && melhor('lanca')) return S.inv.carne ? rumoA('carneA', 'carneA', S.inv.carne) : rumoA('peixeA', 'peixeA', Math.max(2, S.inv.peixe));
    return irPegar('fruta', 5, 'a comida acabou');
  }
  if (horaDaCama()) return { txt: 'Dormir', ordem: { t: 'dormir' }, porque: 'já é noite' };
  if (S.energia < 10) return { txt: 'Dormir', ordem: { t: 'dormir' }, porque: 'a energia está no fim' };
  if (S.vida < 35 && S.energia < 60) return { txt: 'Dormir', ordem: { t: 'dormir' }, porque: 'pra recuperar a vida' };
  if (tardeAgora()) return servicoLeve();
  const gasto = S.tem.bancada && !quebrou('bancada') && emUso().find(k => estadoUso(k) < 20);
  if (gasto) return irReparar(gasto);
  if (S.feliz < 25 && S.tem.flauta) return { txt: 'Tocar flauta', ordem: { t: 'tocar' }, porque: 'está triste e trabalha devagar' };
  if (S.feliz < 25) return { txt: 'Dançar um pouco', ordem: { t: 'dancar', d: outraDanca() }, porque: 'está triste e trabalha devagar' };
  if (S.tem.armadilha && S.covo.n >= 3 && precisaPeixe()) return { txt: 'Recolher a armadilha', ordem: { t: 'covo' }, porque: `tem ${S.covo.n} peixes presos` };
  if (S.tem.horta && S.horta.t >= 40) return { txt: 'Colher a horta', ordem: { t: 'horta' }, porque: 'já está madura' };
  const def = despensa() || doMar(); if (def) return def;
  if (!viu('jacare_caminho') && jacareNoCaminho() && podeSair() && ajuda()) return { txt: 'Viajar pro Barranco do Rio', ordem: { t: 'expedicao', k: 'barranco' }, porque: 'pra ter barro guardado' };
  if (viu('sabre_plano') && !viu('sabre_luta') && S.tem.lancaG && !inteira('lancaG')) return irReparar('lancaG');
  if (gatoNoCaminho() && podeSair() && ajuda()) return { txt: 'Enfrentar o gato velho', ordem: { t: 'expedicao', k: 'rioAcima' }, porque: 'ele já sabe onde vocês dormem' };
  for (const o of OBJETIVOS) { if (S.feitas[o.id] || !vale(o) || o.ok()) continue; const p = o.passo(); if (p) return p; }
  if (S.tem.horta && S.horta.t < 0 && S.inv.fruta) return { txt: 'Plantar na horta', ordem: { t: 'horta' }, porque: 'pra nunca faltar comida' };
  if (S.tem.fogueira && S.inv.carne + S.inv.peixe) return S.inv.carne ? S.tem.defumador ? rumoA('carneD', 'carneD', S.inv.carne) : rumoA('carneA', 'carneA', S.inv.carne) : S.tem.panelaB && S.inv.agua ? rumoA('caldo', 'caldo') : rumoA('peixeA', 'peixeA', S.inv.peixe);
  if (S.inv.farinha > 1 && S.inv.peixeA && S.inv.farofa < 3 && sabe('farofa')) return rumoA('farofa', 'farofa');
  // Com a roda socando, a mandioca que sobra é dela.
  if (S.inv.mandioca > 1 && S.inv.pao < (S.roda && S.tem.rodaM ? 2 : 8) && S.tem.fornoBarro && sabe('pao')) return rumoA('pao', 'pao', Math.min(4, S.inv.mandioca >> 1));
  if (melhor('lanca') && S.inv.carneA + S.inv.peixeA + S.inv.carneD < 4) return S.cacadas % 2 ? irPegar('peixe', 3, 'pra ter comida guardada') : irPegar('carne', 1, 'pra ter comida guardada');
  if (S.inv.elixir < 2 && sabe('elixir')) return rumoA('elixir', 'elixir', 2);
  return irLimpar('abre espaço pra construir mais');
}
// Com tarefa na fila, calcula como se ela já tivesse terminado: a sugestão é sempre a PRÓXIMA.
const outraDanca = () => { const l = Object.keys(DANCAS); return l[(l.indexOf(S.ultimaDanca) + 1) % l.length]; };
const sugestao = () => sugestoes()[0];
// As 3 mais úteis agora: a principal e depois os próximos objetivos que já dá pra adiantar.
function tresMelhores() {
  const l = [calculaSugestao()], poe = p => { if (p && l.length < 3 && !(tardeAgora() && pesada(p)) && !l.some(x => x.txt === p.txt || (x.ordem.r && x.ordem.r === p.ordem.r))) l.push(p); };
  if (S.tem.talha && !S.roda && S.agua < TALHA_CHEIA - 5) poe({ txt: 'Encher o filtro', ordem: { t: 'encher' }, porque: `tem ${Math.floor(S.agua)} de ${TALHA_CHEIA}` });
  if (S.sede < 60) poe({ txt: 'Beber água', ordem: { t: 'beber' }, porque: 'já está com sede' });
  if (S.fome < 55 && comida()) poe({ txt: 'Comer', ordem: { t: 'comer' }, porque: 'já está com fome' });
  if (S.energia < 35) poe({ txt: 'Dormir', ordem: { t: 'dormir' }, porque: 'está ficando cansado' });
  if (S.feliz < 45) poe(S.tem.flauta ? { txt: 'Tocar flauta', ordem: { t: 'tocar' }, porque: 'pra se animar' } : { txt: 'Dançar um pouco', ordem: { t: 'dancar', d: outraDanca() }, porque: 'pra se animar' });
  for (const o of OBJETIVOS) if (!S.feitas[o.id] && vale(o) && !o.ok()) poe(o.passo());
  materiaisQueFaltam().filter(([r]) => !naUnha(r) || soltos(r).length).forEach(([r, f]) => poe(irPegar(r, Math.min(10, f), 'pras próximas construções')));
  if (S.tem.horta && S.horta.t < 0 && S.inv.fruta) poe({ txt: 'Plantar na horta', ordem: { t: 'horta' }, porque: 'pra nunca faltar comida' });
  poe({ txt: 'Passear pela região', ordem: { t: 'passear' }, porque: 'sempre aparece alguma coisa' });
  poe(irPegar('fruta', 5, 'comida pra depois'));
  return l;
}
function sugestoes() {
  if (!fila.length) return tresMelhores();
  const real = S;
  S = structuredClone(real);
  for (const f of fila) {
    if (f.t === 'pegar') { const n = f.sempre ? 0 : Math.max(0, f.n - f.feito); S.inv[f.r] += n; S.colhido[f.r] = (S.colhido[f.r] || 0) + n; }
    else if (f.t === 'fazer') { const R = RECEITAS[f.k], n = f.resta ?? f.n; for (const [r, c] of Object.entries(R.c)) S.inv[r] = Math.max(0, S.inv[r] - c * vezes(f.k, n)); if (R.repete) S.inv[f.k] += n; else S.tem[f.k] = true; S.fez[f.k] = 1; }
    else if (f.t === 'expedicao') { S.inv[EXPED[f.k].r] += rendeViagem(EXPED[f.k]); S.viagens[f.k] = 1; }
    else if (f.t === 'horta') { if (S.horta.t >= 40) { S.horta.t = -1; S.colheitas++; for (const [r, n] of Object.entries(daHorta())) S.inv[r] += n; } else if (S.horta.t < 0) S.horta.t = 0; else S.horta.regada = true; }
    else if (f.t === 'explorar') { const i = ACHADOS.findIndex((a, i) => !S.achados.includes(i)); if (i >= 0) S.achados.push(i); }
    else if (f.t === 'pescar' || f.t === 'cacar') { S.inv[f.r || (f.t === 'pescar' ? 'peixe' : 'carne')] += Math.max(1, f.n - (f.feito || 0)); if (f.t === 'cacar') S.cacadas++; }
    else if (f.t === 'beber') { S.sede = 100; S.achouRio = true; }
    else if (f.t === 'covo') S.covo.n = 0;
    else if (f.t === 'encher') S.agua = TALHA_CHEIA;
    else if (f.t === 'reparar') S.uso[f.k] = 100;
    else if (f.t === 'arrumar') delete S.estrago[f.k];
    else if (f.t === 'limpar') S.limpas.push([0, 0]);
    else if (f.t === 'guardar') S.bau = { ...S.inv };
    else if (f.t === 'soro') { S.virose = 0; S.inv.soro--; }
    else if (f.t === 'curar') { S.vida = 100; S.inv.elixir--; }
    else if (f.t === 'comer') { S.fome = 90; if (f.r === 'peixeA' || f.r === 'carneA') S.refeicoes++; }
    else if (f.t === 'dormir') S.energia = 100;
    else if (f.t === 'dancar') S.feliz = Math.min(100, S.feliz + 25);
  }
  const r = tresMelhores();
  S = real;
  return r;
}

/* ================= MAPA ================= */
let semente = 7;
const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function ruido(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
// Maior que 0 é terra; passou de 0.24 é grama.
// No norte uma faixa de terra segue pra dentro da neblina: de propósito, não dá pra saber se é ilha.
const altura = (x, y) => {
  const oval = 1 - Math.hypot((x - L / 2) / (L * .46), (y - A / 2) / (A * .45)) + (ruido(x / 55, y / 55) - .5) * .2;
  return y > 150 ? oval : Math.max(oval, .42 - Math.abs(x - 400 - (ruido(y / 40, 5) - .5) * 50) / 210);
};
const NEBLINA = 74;
// Um riozinho de água doce que nasce na neblina e corre pro mar.
const rioX = y => 604 + Math.sin(y / 28) * 9;
const noRio = (x, y, d = 17) => Math.abs(x - rioX(y)) < d;

const chao = criaTela(L, A), espumas = [0, 1, 2].map(() => criaTela(L, A));
(function pintaChao() {
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const C = { raso: hex('#3fb5b0'), raso2: hex('#2b9ca3'), molhada: hex('#d2b377'), areia: hex('#f0dca4'), areia2: hex('#e6cd8e'), g1: hex('#86b957'), g2: hex('#78ad4e'), g3: hex('#93c564'), espuma: hex('#e8fbf4') };
  const novo = () => new ImageData(L, A), im = novo(), es = [novo(), novo(), novo()];
  const pinta = (d, i, c, a = 255) => { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a; };
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
    const v = altura(x, y), p = hash(x, y), i = (y * L + x) * 4;
    let c = null;
    if (v > .24 + (p - .5) * .025) { const n = ruido(x / 26 + 9, y / 20); c = p > .985 ? C.g3 : n > .56 + (p - .5) * .07 ? C.g2 : C.g1; }
    else if (v > .035) c = p > .955 ? C.areia2 : C.areia;
    else if (v > 0) c = C.molhada;
    else if (v > -.07) c = C.raso;
    else if (v > -.15 + (p - .5) * .02) c = C.raso2;
    const rd = Math.abs(x - rioX(y)) + (ruido(x / 7, y / 7) - .5) * 4;
    if (v > 0 && rd < 11) c = rd < 5 ? C.raso2 : rd < 8 ? C.raso : C.molhada;
    if (c) pinta(im.data, i, c);
    es.forEach((e, f) => { const b = -.012 - f * .012; if (v > b - .008 && v < b + .003) pinta(e.data, i, C.espuma, 215 - f * 55); });
  }
  chao.getContext('2d').putImageData(im, 0, 0);
  es.forEach((e, f) => espumas[f].getContext('2d').putImageData(e, 0, 0));
})();

const nos = [];
// Galho caído e pedra solta: na quantidade exata do que ainda falta fazer até ele ter machado e picareta.
const SOLTO = { madeira: ['galho', 'machado', ['fogueira', 'abrigo', 'bancada', 'machado'], ['arvore', 'palmeira']], pedra: ['seixo', 'picareta', ['fogueira', 'bancada', 'machado', 'lanca', 'cavadeira', 'picareta'], ['pedra']] };
const naUnha = r => !!SOLTO[r] && !melhor(SOLTO[r][1]), soltos = r => nos.filter(n => n.q && n.tipo === SOLTO[r][0]);
// O fio sai da folha da palmeira, que continua de pé.
const daNo = (n, r) => NOS[n.tipo].r === r || r === 'algodao' && n.tipo === 'palmeira';
const daPraPegar = n => n.q && (NOS[n.tipo].solto || !naUnha(NOS[n.tipo].r));
function faltaSolto(r) {
  const [, ferr, ate] = SOLTO[r]; let n = 0;
  const soma = (k, q) => { for (const [x, c] of Object.entries(RECEITAS[k].c)) if (x === r) n += c * q; else if (RECEITAS[x]) soma(x, Math.max(0, c * q - S.inv[x])); };
  for (const k of ate) if (!S.tem[k]) soma(k, 1);
  if (S.tem[ferr]) custoReparo(ferr).forEach(([x, c]) => { if (x === r) n += c; }); // quebrou na mão: o que o conserto pede
  return Math.max(0, n - S.inv[r]);
}
function soltaPerto(r, deQuem) {
  const [tipo, , , pais] = SOLTO[r], grandes = deQuem ? [deQuem] : nos.filter(n => n.q && pais.includes(n.tipo)).sort((a, b) => Math.hypot(a.x - BASE.x, a.y - BASE.y) - Math.hypot(b.x - BASE.x, b.y - BASE.y)).slice(0, 6);
  for (let t = 0; t < 90; t++) {
    const p = grandes[t % grandes.length]; if (!p) return null;
    const g = (.08 + Math.random() * .84) * Math.PI, d = 17 + Math.random() * 13 + t * .15, x = Math.round(p.x + Math.cos(g) * d), y = Math.round(p.y + 4 + Math.sin(g) * d * .7);
    if (altura(x, y) < .08 || noRio(x, y, 24) || nos.some(o => existe(o) && Math.hypot(o.x - x, (o.y - y) * 1.3) < 13) || Object.keys(LUGAR).some(k => S.tem[k] && Math.hypot(LUGAR[k].x - x, LUGAR[k].y - y) < 26)) continue;
    // Escondido atrás de uma copa ninguém vê.
    if (nos.some(o => existe(o) && !NOS[o.tipo].solto && o.y > y && o.y - y < [].concat(OBJ[o.tipo])[0].height - 6 && Math.abs(o.x - x) < 20)) continue;
    const n = { tipo, x, y, q: 1, volta: 0, treme: 0 }; nos.push(n); return n;
  }
  return null;
}
function espalhaSoltos() { for (const r in SOLTO) if (naUnha(r)) for (let f = faltaSolto(r) - soltos(r).length; f > 0; f--) if (!soltaPerto(r)) break; }
// Faixa de altura do terreno e distância mínima dos vizinhos, por tipo.
const TERRENO = { arvore: [.3, 2, 34], palmeira: [.08, .22, 40], pedra: [.1, 2, 30], ferro: [.3, 2, 30], capim: [.26, 2, 18] };
const existe = n => n.q > 0 || n.tipo === 'arbusto';
// Árvore fina sai do lugar onde nasceu, e não de um campo novo: assim todo jogo salvo já tem as dele.
const fina = n => n.tipo === 'arvore' && (n.x * 7 + n.y * 13) % 3 === 0;
// Com os dois sabendo cortar do lado que estica, ela rende metade a mais. Ganho ímpar alterna pra cima e pra baixo.
const sobraFina = (n, g) => fina(n) && ajuda() && viu('vara_cai') ? Math.floor(g / 2) + (g & n.q & 1) : 0;
// O lugar mais perto onde nada tampa ele: nem copa de árvore, nem parede, nem moita.
// largo: quanto espaço livre ele precisa à direita. desde: a que distância começa a procurar.
function lugarAberto(largo = 0, desde = 0, chao = .08, serve = () => true) {
  const coisas = [...nos.filter(n => existe(n) && !(largo && (NOS[n.tipo].solto || n.tipo === 'capim'))).map(n => [n.x, n.y, OBJ[n.tipo]]), ...Object.keys(LUGAR).filter(k => (S.tem[k] || k === 'varal' && S.varal || k === 'tanque' && S.tanque) && !(k === 'abrigo' && S.tem.cabana)).map(k => [LUGAR[k].x, LUGAR[k].y, [].concat(OBJ[k] || PORTE_RODA)[0]])];
  const livre = (x, y) => altura(x, y) > chao && !noRio(x, y, 34) && coisas.every(([cx, cy, im]) => Math.abs(cx - x) > im.width / 2 + 26 || cy < y - 16 || cy - im.height > y + 14), aberto = (x, y) => livre(x, y) && (!largo || livre(x + largo / 2, y) && livre(x + largo, y));
  for (let d = desde; d < 420; d += 14) for (let i = 0; i < 16; i++) {
    const g = i * Math.PI / 8, x = Math.round(S.x + Math.cos(g) * d), y = Math.round(S.y + Math.sin(g) * d * .8);
    if (x > 50 && x < L - 50 && y > NEBLINA + 60 && y < A - 40 && aberto(x, y) && serve(x, y)) return [x, y];
  }
  return [S.x, S.y];
}
// O que foi cortado some e abre espaço. Um novo nasce longe da base e dele, pra ilha nunca ficar sem recurso.
function renasce(n) {
  if (NOS[n.tipo].solto) return void nos.splice(nos.indexOf(n), 1);
  const [min, max, d] = TERRENO[n.tipo];
  for (let t = 0; t < 60; t++) {
    const x = Math.round(30 + Math.random() * (L - 60)), y = Math.round(NEBLINA + 26 + Math.random() * (A - NEBLINA - 46)), v = altura(x, y);
    if (v < min || v > max || noRio(x, y) || viu('telheiro_ideia') && zonaGalpao(x, y, n.tipo) || viu('roda_ideia') && zonaRoda(x, y) || S.limpas.slice(-6).some(([a, b]) => Math.abs(x - a) < 74 && Math.abs(y - b) < 66) || ((x - BASE.x - 14) / 215) ** 2 + ((y - BASE.y - 8) / 115) ** 2 < 1 || Math.hypot(x - S.x, y - S.y) < 110) continue;
    if (nos.some(o => o !== n && existe(o) && Math.hypot(o.x - x, (o.y - y) * 1.3) < d) || pontosExplorar.some(p => Math.abs(x - p.x) < 40 && y - p.y > -16 && y - p.y < 58)) continue;
    n.x = x; n.y = y; n.q = NOS[n.tipo].max; return;
  }
  n.volta = 3;
}
(function plantaMapa() {
  const livre = (x, y, d) => {
    const nb = ((x - BASE.x - 14) / 145) ** 2 + ((y - BASE.y - 8) / 74) ** 2;
    const obra = Object.entries(LUGAR).some(([k, l]) => { if (k.startsWith('galpao')) return false; const im = [].concat(OBJ[k])[0]; return im && Math.abs(x - l.x) < im.width / 2 + 18 && y > l.y - im.height - 6 && y < l.y + 20; });
    return nb > 1 && !obra && Math.hypot(x - 384, y - 404) > 24 && nos.every(n => Math.hypot(n.x - x, (n.y - y) * 1.3) > d);
  };
  const poe = (tipo, total, min, max, d) => {
    for (let k = 0, t = 0; k < total && t < 4000; t++) {
      const x = 30 + rnd() * (L - 60), y = NEBLINA + 26 + rnd() * (A - NEBLINA - 46), v = altura(x, y);
      if (v < min || v > max || noRio(x, y) || !livre(x, y, d)) continue;
      nos.push({ tipo, x: Math.round(x), y: Math.round(y), q: NOS[tipo].max, volta: 0, treme: 0 }); k++;
    }
  };
  [['arbusto', 300, 398], ['pedra', 470, 396], ['palmeira', 336, 418], ['capim', 430, 410], ['arvore', 232, 372], ['arbusto', 528, 392]].forEach(([tipo, x, y]) => nos.push({ tipo, x, y, q: NOS[tipo].max, volta: 0, treme: 0 }));
  poe('arvore', 22, .3, 2, 34); poe('palmeira', 9, .08, .22, 40); poe('arbusto', 13, .27, 2, 28);
  poe('pedra', 12, .1, 2, 30); poe('ferro', 7, .3, 2, 30); poe('capim', 26, .26, 2, 18);
})();
const pontosExplorar = [[.16, .45], [.52, .19], [.84, .42], [.72, .8], [.27, .78]].map(([fx, fy]) => {
  let x = L * fx, y = A * fy;
  while (altura(x, y) < .09 || nos.some(n => Math.hypot(n.x - x, n.y - y) < 20)) { x += (L / 2 - x) * .03; y += (A / 2 - y) * .03; }
  return { x: Math.round(x), y: Math.round(y) };
});

// Nada pode ficar na frente de uma pista.
for (let i = nos.length; i--;) if (pontosExplorar.some(p => Math.abs(nos[i].x - p.x) < 40 && nos[i].y - p.y > -16 && nos[i].y - p.y < 58)) nos.splice(i, 1);

/* ================= SOM E VOZ ================= */
let audio = null, vozLigada = localStorage.getItem('ilhaSom') !== 'nao', narra = localStorage.getItem('ilhaNarra') !== 'nao', vozPt = null, semPt = false;
function bip(...notas) {
  if (!audio || !vozLigada) return;
  notas.forEach(([f, t = 0, d = .08, tipo = 'square', v = .04]) => {
    const o = audio.createOscillator(), g = audio.createGain(), q = audio.currentTime + t;
    o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(v, q); g.gain.exponentialRampToValueAtTime(.0001, q + d);
    o.connect(g).connect(audio.destination); o.start(q); o.stop(q + d);
  });
}
const SOM = {
  pega: r => bip(...({ madeira: [[180, 0, .07, 'triangle', .12], [360, .06]], pedra: [[240, 0, .05, 'triangle', .1], [480, .05, .06]], minerio: [[300, 0, .05, 'triangle', .1], [900, .05, .14, 'sine', .06]], fibra: [[600, 0, .05, 'sine', .06], [760, .05, .06, 'sine', .06]], fruta: [[700, 0, .06, 'sine', .08], [1050, .06, .09, 'sine', .08]] }[r] || [[520], [780, .05]])),
  gole: () => bip([420, 0, .06, 'sine', .08], [300, .07, .07, 'sine', .08]), rosna: () => bip([90, 0, .3, 'sawtooth', .09], [70, .25, .4, 'sawtooth', .08]),
  morde: () => bip([210, 0, .05, 'sawtooth', .06], [150, .06, .05, 'sawtooth', .06]), cheia: () => bip([120, 0, .16, 'sawtooth', .07], [90, .14, .22, 'sawtooth', .06], [660, .5, .1, 'sine', .07], [990, .6, .2, 'sine', .07]),
  viva: () => bip([659, 0, .09], [784, .09, .09], [988, .18, .16]), novo: () => bip([523], [659, .1], [784, .2], [1047, .3, .16], [784, .46], [1047, .56, .4]), bate: () => bip([130, 0, .07, 'triangle', .12]), achou: () => bip([990], [1320, .08, .18]),
  pronto: () => bip([523], [659, .09], [784, .18, .2]), nivel: () => bip([523], [659, .08], [784, .16], [1047, .24, .35]), ouve: () => bip([660, 0, .12, 'sine', .06]),
};
function achaVoz() {
  const todas = window.speechSynthesis ? speechSynthesis.getVoices() : [], v = todas.filter(x => /^pt[-_]BR/i.test(x.lang));
  vozPt = v.find(x => /antonio|daniel|felipe/i.test(x.name)) || v[0] || null;
  semPt = todas.length > 0 && !vozPt;
}
// Aparelho sem voz em português: um falatório de robô acompanha o texto.
function robo(texto) {
  if (!audio || !vozLigada) return () => {};
  const saida = audio.createGain(), n = Math.min(40, Math.ceil(texto.length / 3)); saida.connect(audio.destination);
  for (let k = 0; k < n; k++) {
    const o = audio.createOscillator(), g = audio.createGain(), q = audio.currentTime + k * .1;
    o.type = 'square'; o.frequency.value = 170 + texto.charCodeAt(k * 3) * 7 % 150; g.gain.setValueAtTime(.03, q); g.gain.exponentialRampToValueAtTime(.0001, q + .075);
    o.connect(g).connect(saida); o.start(q); o.stop(q + .08);
  }
  return () => saida.disconnect();
}
if (window.speechSynthesis) { achaVoz(); speechSynthesis.onvoiceschanged = achaVoz; }

// Quando ele fala de um bicho ou de uma coisa que está por perto, a câmera vai até lá.
let foco = null, focoLivre = 0;
// A pedra dos mariscos só aparece na maré baixa: 0 coberta, 1 cheia de marisco, 2 já colhida.
let mare = 0;
const naPedra = () => { achaPraia(); return [LUGAR_AMIGO.x - 6, LUGAR_AMIGO.y + 1]; };
const cataMarisco = () => { mare = 2; SOM.pega('pedra'); lascas(S.x + 20, S.y - 6, ['#39434f', '#8a97a6', '#6fa84a', '#9fe0f0'], 12); };
const bemDoMar = () => { S.mar = S.tempo; alegra(10); S.energia = Math.min(100, S.energia + 12); };
const noMorro = n => Math.abs(n.x - LUGAR.sambaqui.x) < 44 && n.y > LUGAR.sambaqui.y - 34 && n.y < LUGAR.sambaqui.y + 34;
const focaEm = (onde, dura) => { foco = { onde, ate: relogio + dura }; };
const perto = l => l.reduce((m, p) => !m || Math.hypot(p.x - S.x, p.y - S.y) < Math.hypot(m.x - S.x, m.y - S.y) ? p : m, null);
const bicho = k => () => perto(bichos.filter(b => b.k === k && !(b.volta > 0) && !b.some)), feito = k => () => S.tem[k] && LUGAR[k], no = (...l) => () => perto(nos.filter(n => n.q && l.includes(n.tipo)));
const ASSUNTOS = [
  [/pregui[çc]a/i, bicho('preguica'), 4.5], [/onça/i, () => onca, 1.6], [/capivara/i, bicho('capivara'), 3], [/cutia/i, bicho('cutia'), 3],
  [/defuma|casinha/i, feito('defumador'), 2.6], [/neblina/i, () => ({ x: S.x, y: NEBLINA + 16 }), 3], [/riozinho|\brio\b/i, () => ({ x: rioX(S.y), y: S.y }), 2.6], [/\bbaú\b/i, feito('bau'), 2.6], [/filtr/i, feito('filtro'), 2.6], [/forno/i, () => S.tem.fornoMetal ? LUGAR.fornoMetal : S.tem.fornoBarro && LUGAR.fornoBarro, 2.6],
  [/fogueira|\bfogo\b/i, feito('fogueira'), 2.6], [/telheiro/i, feito('galpao'), 2.6], [/horta/i, feito('horta'), 2.6], [/armadilha/i, feito('armadilha'), 2.6], [/caban(a|inha)|\bcasa\b|\bteto\b/i, () => S.tem.cabana ? LUGAR.cabana : S.tem.abrigo && LUGAR.abrigo, 2.6], [/estação|bancada/i, feito('bancada'), 2.6],
  [/árvore/i, no('arvore', 'palmeira'), 2.4], [/arbusto|frutinha/i, no('arbusto'), 2.4], [/\bpedras?\b/i, no('pedra'), 2.4],
];
function procuraAssunto(texto) {
  if (emIntro || cenaAtiva || calmo.matches || longe() || closeDe || Oficina.aberto || fila[0] && (fila[0].dentro || fila[0].t === 'moita')) return;
  for (const [i, [re, onde, dura]] of ASSUNTOS.entries()) {
    if (!re.test(texto)) continue;
    const p = onde(); if (!p) continue;
    const d = Math.hypot(p.x - S.x, p.y - S.y);
    // Bicho é sempre novidade; coisa parada, só de vez em quando, senão a câmera cansa.
    if (d > 260 || d < 26 && i > 3 || i > 3 && relogio < focoLivre) continue;
    focoLivre = relogio + 25; return focaEm(onde, dura);
  }
}

let repeteFala = null, vozVez = 0, quemFala = null, poseConversa = null, conversando = false, pulaFala = null, ultimaFala = null;

// Guarda o arquivo como veio: aberto na memória cada um ocupa muito mais, e o celular engasga.
const somVoz = {};
const baixaVoz = texto => somVoz[texto] || (somVoz[texto] = fetch('voz/' + VOZES[texto]).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(e => { delete somVoz[texto]; throw e; }));
const gravada = async texto => audio.decodeAudioData((await baixaVoz(texto)).slice(0));
const prazo = (p, ms) => Promise.race([p, new Promise((_, nao) => setTimeout(nao, ms, Error('demorou')))]);
// Bloquear o celular ou abrir outro app faz o navegador adormecer o som. Aqui ele acorda, ou é criado de novo.
async function acordaSom() {
  if (!audio || pausado || audio.state === 'running') return;
  try { await prazo(audio.resume(), 700); } catch { /* preso: cria outro logo abaixo */ }
  if (audio.state === 'running') return;
  const velho = audio; audio = new (window.AudioContext || window.webkitAudioContext)(); velho.close().catch(() => {});
  if (audio.state !== 'running') await prazo(audio.resume(), 700);
  if (audio.state !== 'running') throw Error('som bloqueado');
}
// Baixa todas as falas aos poucos, pra nenhuma atrasar no meio do jogo.
async function baixaTodas() {
  if (navigator.connection && navigator.connection.saveData) return;
  for (const a of Object.values(VOZES)) await fetch('voz/' + a).then(r => r.blob()).catch(() => {});
}

// A boca segue o som, não o balão: o texto fica na tela pra dar tempo de ler, e ele já calou faz tempo.
// Quem toca a voz pode dizer em somAgora() o que sai neste instante: 0 acabou, 1 pausa entre frases, 2 som.
let boca = null;
const nivelBoca = quem => boca !== quem ? 0 : window.somAgora ? somAgora() : 2;
const poseBoca = (p, quem) => p === 'falar' && !nivelBoca(quem) ? 'parado' : p;
const quadroBoca = (p, quem, q) => p === 'falar' && nivelBoca(quem) < 2 ? 0 : q;
// Mostra a fala e só termina quando a voz acaba (ou quando dá o tempo de ler).
function fala(quem, texto, pose) {
  if (pulaFala) pulaFala();
  quemFala = quem; boca = null;
  poseConversa = pose || (quem === 'heroi' ? 'falar' : quem === 'voce' ? 'olhar' : 'parado');
  const caixa = $(quem === 'voce' ? 'vozceu' : 'balao'); $('balao').dataset.quem = quem;
  caixa.querySelector('p').textContent = texto;
  caixa.hidden = false;
  procuraAssunto(texto);
  // O texto fica o tempo de ler com calma, mesmo se a voz falhar ou terminar antes.
  return ultimaFala = new Promise(ok => {
    const mexe = ms => { boca = quem; if (ms) depois(() => { if (!fim) boca = null; }, ms); };
    let fim = false, calaRobo = () => {}, leu = false, falou = true;
    const acaba = () => {
      if (fim) return;
      fim = true; cancela(leitura); cancela(limite); pulaFala = repeteFala = null; quemFala = boca = null; caixa.hidden = true; calaRobo();
      ok();
    };
    const tenta = () => { if (leu && falou) acaba(); };
    const leitura = depois(() => { leu = true; tenta(); }, 2000 + texto.length * 75), estica = ms => { cancela(limite); limite = depois(acaba, ms); };
    let limite = depois(acaba, 6000 + texto.length * 190);
    pulaFala = () => { if (window.speechSynthesis) speechSynthesis.cancel(); acaba(); };
    if (!narra) return void mexe(400 + texto.length * 55); // sem voz, o tempo que levaria pra dizer
    const doAparelho = () => {
      // Pausou: a voz do aparelho cala, e na volta diz a frase de novo. Pausar no meio trava em vários celulares.
      repeteFala = () => { if (!falou) { estica(6000 + texto.length * 190); doAparelho(); } };
      if (pausado) { falou = false; return; }
      if (!window.speechSynthesis || semPt) { falou = true; calaRobo = robo(texto); mexe(Math.min(40, Math.ceil(texto.length / 3)) * 100); return; }
      const u = new SpeechSynthesisUtterance(texto);
      if (vozPt) u.voice = vozPt;
      // Tom grave e reto deixa a voz do aparelho com jeito de robô; a da voz do céu vai mais lenta e mais funda.
      u.lang = 'pt-BR'; u.rate = quem === 'heroi' ? 1 : quem === 'outro' ? .92 : .8; u.pitch = quem === 'heroi' ? .3 : quem === 'outro' ? .85 : .1;
      falou = false; const minha = vozVez; u.onend = u.onerror = () => { if (minha !== vozVez) return; falou = true; if (!fim) boca = null; tenta(); }; u.onstart = () => { if (minha === vozVez && !fim) mexe(); };
      if (quem === 'heroi') bip([880, 0, .05, 'square', .02], [1320, .06, .05, 'square', .02]);
      speechSynthesis.speak(u);
    };
    if (quem !== 'voce' || !VOZES[texto] || !audio) return doAparelho();
    falou = false; estica(40000);
    prazo(acordaSom().then(() => gravada(texto)), 12000).then(b => {
      if (fim) return;
      const f = audio.createBufferSource(), g = audio.createGain(); f.buffer = b; f.connect(g).connect(audio.destination); f.start();
      estica(b.duration * 1000 + 4000);
      f.onended = () => { falou = true; tenta(); };
      calaRobo = () => { g.gain.setTargetAtTime(0, audio.currentTime, .08); f.stop(audio.currentTime + .4); };
    }).catch(e => { console.warn('voz do céu sem gravação:', e.message); falou = true; if (!fim) { estica(6000 + texto.length * 190); doAparelho(); } });
  });
}

/* ================= MENU DE AÇÕES ================= */
const PEDE = { rodaE: 'Montar', rodaP: 'Pregar', rodaC: 'Montar', rodaM: 'Montar', canoa: 'Cavar', tear: 'Montar', carroca: 'Montar', defumador: 'Construir', abrigo: 'Montar', filtro: 'Montar', bau: 'Montar', armadilha: 'Montar', bancada: 'Montar', horta: 'Montar', fogueira: 'Acender', cabana: 'Construir', fornoBarro: 'Construir', fornoMetal: 'Construir' };
let menuAtual, opcoes = [], pintado = '', quanto = 5, aberto = true, mais = false;
const custo = k => Object.entries(RECEITAS[k].c).map(([r, n]) => ({ r, n, falta: Math.max(0, n - (S.inv[r] || 0)) }));
const abrir = (m, txt, ic, sub) => ({ txt, icone: ic, sub, menu: m, categoria: true });

function opcaoReceita(k) {
  const R = RECEITAS[k], alvo = R.vem || k, o = { txt: `${PEDE[k] || 'Fazer'} ${R.n}`, ordem: { t: 'fazer', k, n: 1 } };
  if (!R.repete && S.tem[k]) return { ...o, sub: 'pronto', feito: true };
  if (!sabe(k)) return { ...o, sub: S.nivel < RECEITAS[alvo].nv ? `aprende no nível ${RECEITAS[alvo].nv}` : 'falta aprender', trancado: true, selo: S.nivel < RECEITAS[alvo].nv ? `nv ${RECEITAS[alvo].nv}` : '1 pt' };
  const c = custo(k);
  return { ...o, custo: c, da: c.every(x => !x.falta) };
}
const MENUS = {
  tempo: { pergunta: 'Pra quando a gente volta?', itens: () => {
    const l = [...retratos].reverse(), antes = l.find(r => !r.aqui && r.t < S.tempo - DIA * .05), item = (r, txt) => ({ txt: txt || (r.aqui ? 'Onde eu estava: ' : '') + quandoFoi(r.t), icone: r.t > S.tempo ? 'toca' : 'volta', tempo: true, semNumero: true, principal: !!txt, sub: `${txt ? quandoFoi(r.t) + ', ' : ''}nível ${r.nv}: ${r.obj}`, acao: () => voltaPara(r) });
    return [...(antes ? [item(antes, 'Voltar um pouco')] : []), ...l.filter(r => r !== antes).map(r => item(r))];
  } },
  raiz: { pergunta: 'O que você quer que eu faça?', itens: () => [
    ...sugestoes().map((s, i) => ({ ...s, sub: s.porque, sugerida: true, principal: !i })),
    ...(S.viu.amigo_trato !== undefined ? [abrir('amigo', 'Falar com o Felício', 'rosto', longe() && (fila[0].par || fila[0].dois) ? 'está na estrada com você' : S.am ? `ele foi buscar ${NOMES[S.am.r][1]}` : ajuda() && missaoDele() ? 'está te ajudando' : amigo.lida ? 'está cuidando da base' : 'ele está à toa')] : []),
    { txt: mais ? 'Mostrar menos' : 'Mostrar mais', icone: mais ? 'menos' : 'mais', semNumero: true, acao: () => { mais = !mais; pintaMenu(); } },
    ...(mais ? [abrir('coletar', 'Coletar e plantar', 'madeira'), abrir('construir', 'Construir', 'cabana'), abrir('craftar', 'Craftar', 'machado'),
    abrir('aprender', 'Aprender', 'livro', S.pontos ? (S.pontos === 1 ? '1 ponto' : `${S.pontos} pontos`) : ''), abrir('explorar', 'Explorar', 'lupa', `${S.achados.length} de ${ACHADOS.length} pistas`), abrir('cuidar', 'Cuidar e conversar', 'coracao'), { txt: 'Mochila e baú', icone: 'bau', acao: abreInventario, sub: `carregando ${carga()} kg` },
    { ...abrir('ajustes', 'Ajustes', 'engrenagem'), semNumero: true }] : []),
  ] },
  amigo: { pergunta: 'O que ele vai fazer?', itens: () => Object.keys(TAREFAS_AMIGO).map(r => ({ txt: `Buscar ${NOMES[r][1]}`, icone: r, sub: S.am && S.am.r === r ? 'está nisso agora' : `tem ${S.inv[r]}`, feito: !!S.am && S.am.r === r, acao: () => { dividir(r); abreMenu('raiz'); } })) },
  coletar: { pergunta: 'O que eu coleto?', itens: () => [
    ...['fruta', 'madeira', 'pedra', 'fibra'].map(r => ({
      txt: quanto === 'sempre' ? `Farmar ${NOMES[r][1]}` : `Pegar ${qtd(r, quanto)}`, icone: r, ordem: quanto === 'sempre' ? { t: 'pegar', r, n: Infinity, sempre: true } : { t: 'pegar', r, n: quanto },
      sub: `tem ${S.inv[r]}`,
    })),
    { txt: 'Limpar uma área 3x3', ordem: { t: 'limpar' }, sub: 'corta tudo e abre espaço' },
    { txt: 'Beber água', ordem: { t: 'beber' }, sub: S.inv.agua ? `cabaça: ${qtd('agua', S.inv.agua)}` : S.achouRio ? 'no riozinho' : 'procurar um rio' },
    { txt: `Pescar ${quanto === 5 ? 3 : 8} peixes`, ordem: { t: 'pescar', r: 'peixe', n: quanto === 5 ? 3 : 8 }, sub: melhor('lanca') ? `tem ${S.inv.peixe}` : S.tem.lanca ? 'a lança quebrou' : 'precisa de lança', trancado: !melhor('lanca') },
    { txt: 'Caçar um bicho', ordem: { t: 'cacar', r: 'carne', n: 1 }, sub: S.tem.lanca || S.tem.arco ? `tem ${S.inv.carne}` : 'precisa de lança', trancado: !melhor('lanca') && !inteira('arco') },
    ...(S.tem.talha ? [{ txt: 'Encher o filtro', ordem: { t: 'encher' }, sub: `tem ${Math.floor(S.agua)} de ${TALHA_CHEIA}` }] : []),
    { txt: 'Recolher a armadilha', ordem: { t: 'covo' }, sub: S.tem.armadilha ? `${S.covo.n} de 3 peixes` : 'ainda não tem', trancado: !S.tem.armadilha },
    ...[['Plantar na horta', S.horta.t < 0], ['Regar a horta', S.horta.t >= 0 && S.horta.t < 40 && !S.horta.regada], ['Colher a horta', S.horta.t >= 40]]
      .map(([txt, da]) => ({ txt, ordem: { t: 'horta' }, sub: !S.tem.horta ? 'ainda não tem horta' : da ? 'dá pra fazer agora' : estadoHorta(), trancado: !S.tem.horta, feito: !!S.tem.horta && !da })),
  ] },
  construir: { grade: true, pergunta: 'O que eu construo?', itens: () => Object.keys(PEDE).filter(podeVer).map(opcaoReceita).filter(o => !o.feito) },
  craftar: { grade: true, pergunta: 'O que eu crafto?', itens: () => [
    ...emUso().filter(k => estadoUso(k) < 100).map(k => ({ txt: `Consertar ${RECEITAS[k].n} (${Math.round(estadoUso(k))}%)`, selo: `${Math.round(estadoUso(k))}%`, ordem: { t: 'reparar', k }, custo: custoReparo(k).map(([r, n]) => ({ r, n, falta: Math.max(0, n - S.inv[r]) })) })),
    ...Object.keys(RECEITAS).filter(k => !PEDE[k] && podeVer(k) && (RECEITAS[k].nv || 0) <= S.nivel + 3).map(opcaoReceita).filter(o => !o.feito),
  ] },
  aprender: { pergunta: 'Qual receita eu aprendo?', itens: () => Object.keys(RECEITAS).filter(k => !RECEITAS[k].vem && podeVer(k) && RECEITAS[k].nv > 1 && RECEITAS[k].nv <= S.nivel + 3).map(k => {
    const R = RECEITAS[k];
    return { txt: 'Aprender ' + R.n, ordem: { t: 'aprender', k }, sub: sabe(k) ? 'já sabe' : S.nivel < R.nv ? `nível ${R.nv}` : R.dica, feito: sabe(k), trancado: S.nivel < R.nv || !S.pontos };
  }) },
  explorar: { pergunta: 'Pra onde eu vou?', itens: () => [
    ...Object.entries(EXPED).filter(([k]) => S.viagens[k] || S.sabe[{ barranco: 'cavadeira', gruta: 'fornoMetal', rioAcima: 'bronze', margem: 'canoa' }[k]]).map(([k, E]) => ({ txt: `Viajar: ${E.n}`, ordem: { t: 'expedicao', k }, sub: temPra(E) ? `traz ${qtd(E.r, rendeViagem(E))}` : !E.com && (!E.pede || S.tem[E.pede]) ? 'precisa de companhia' : `precisa de ${RECEITAS[E.com && !melhor(E.com) ? E.com : E.pede].n}`, trancado: !temPra(E) })),
    { txt: 'Preparar expedição', ordem: { t: 'preparar' }, sub: S.tem.bau ? 'arma, comida, água e elixir' : 'precisa de um baú', trancado: !S.tem.bau },
    { txt: 'Procurar uma pista', ordem: { t: 'explorar' }, sub: `${S.achados.length} de ${ACHADOS.length}`, feito: S.achados.length >= ACHADOS.length },
    { txt: 'Passear pela região', ordem: { t: 'passear' }, sub: 'pode achar coisas' },
    { txt: 'Ir até a neblina', ordem: { t: 'ir', lugar: 'neblina' } }, { txt: 'Ir pra praia', ordem: { t: 'ir', lugar: 'praia' } }, { txt: 'Voltar pra base', ordem: { t: 'ir', lugar: 'base' } },
    { txt: 'Abrir o diário de pistas', acao: abreDiario, icone: 'livro', sub: 'o mistério até agora' },
  ] },
  cuidar: { pergunta: 'Do que eu preciso?', itens: () => [
    ...Object.keys(PRATOS).filter(r => S.inv[r] || r === 'fruta').map(r => ({ txt: `Comer ${NOMES[r][0]}`, icone: r, ordem: { t: 'comer', r }, sub: `tem ${S.inv[r]}, enche ${PRATOS[r]}` })),
    ...(S.virose || S.inv.soro ? [{ txt: 'Tomar soro', ordem: { t: 'soro' }, sub: S.inv.soro ? 'cura a virose' : 'ainda não tem' }] : []),
    ...(S.inv.elixir ? [{ txt: 'Tomar elixir', ordem: { t: 'curar' }, sub: `vida ${Math.round(S.vida)}%` }] : []),
    { txt: 'Beber água', ordem: { t: 'beber' }, sub: `água ${Math.round(S.sede)}%` },
    { txt: 'Dormir', ordem: { t: 'dormir' }, sub: `energia ${Math.round(S.energia)}%` },
    ...(S.tem.flauta ? [{ txt: 'Tocar flauta', ordem: { t: 'tocar' }, sub: 'anima mais que dançar' }] : []),
    { txt: 'Tomar banho de mar', ordem: { t: 'banho' }, sub: 'dá um gás' }, { ...abrir('dancar', 'Dançar', 'nota', `alegria ${Math.round(S.feliz)}%`), categoria: false },
    { ...abrir('conversar', 'Conversar', 'balao'), categoria: false }, { txt: 'Trocar meu nome', icone: 'rosto', acao: trocaNome },
  ] },
  dancar: { pai: 'cuidar', pergunta: 'Qual dancinha eu faço?', itens: () => Object.entries(DANCAS).map(([d, x]) => ({ txt: x.nome, ordem: { t: 'dancar', d }, sub: S.ultimaDanca === d ? 'acabou de dançar essa' : 'anima bastante' })) },
  ajustes: { itens: () => [
    { txt: auto ? 'Parar o automático' : 'Jogar automático', icone: 'menu', sub: auto ? 'está jogando sozinho' : 'ele segue as sugestões sozinho', acao: trocaAuto },
    { txt: vozLigada ? 'Desligar o som' : 'Ligar o som', icone: 'som', acao: trocaSom }, { txt: 'Sons da natureza', icone: 'nota', sub: { normal: 'volume normal', baixo: 'volume baixo', desligado: 'desligados' }[Ambiente.nivel()], acao: () => { Ambiente.muda(); pintaMenu(); } }, { txt: narra ? 'Desligar as vozes' : 'Ligar as vozes', icone: 'balao', acao: trocaNarra }, { txt: 'Ver os sprites', icone: 'rosto', acao: abreGaleria }, { txt: 'Diário de pistas', icone: 'livro', acao: abreDiario },
  ] },
  conversar: { pai: 'cuidar', pergunta: 'O que você quer me perguntar?', itens: () => [
    ['Como você está?', 'estado'], ['O que você tem?', 'inventario'], ['Há quanto tempo você está aqui?', 'tempo'], ['Do que você se lembra?', 'lembra'], ['O que você acha deste lugar?', 'lugar'], ['Qual é o plano?', 'missao'],
  ].map(([txt, k]) => ({ txt, ordem: { t: k } })) },
};
menuAtual = MENUS.raiz;

function abreMenu(m, pergunta) {
  if (Array.isArray(m)) aberto = !auto;
  menuAtual = Array.isArray(m) ? { pergunta: pergunta || 'E agora?', itens: () => m.map((o, i) => ({ ...o, sugerida: !i, principal: !i })) } : MENUS[m];
  mais = false;
  $('opcoes').scrollTop = 0;
  pintaMenu();
}
const ICONE_DA_ORDEM = { aprender: 'livro', horta: 'broto', explorar: 'lupa', passear: 'pe', dormir: 'lua', fogo: 'fogueira', banho: 'onda', dancar: 'nota', tocar: 'flauta', pescar: 'peixe', cacar: 'carne', beber: 'agua', encher: 'agua', covo: 'armadilha', limpar: 'machado', guardar: 'bau', mover: 'bau', preparar: 'mochila', curar: 'elixir', soro: 'soro' };
const iconeDe = o => {
  if (o.icone) return o.icone;
  const d = o.ordem || o.ordens[o.ordens.length - 1];
  return d.t === 'pegar' ? d.r : ['fazer', 'reparar', 'arrumar'].includes(d.t) ? d.k : d.t === 'comer' ? d.r || 'fruta' : d.t === 'expedicao' ? EXPED[d.k].r : d.t === 'ir' ? { neblina: 'nuvem', praia: 'palmeira', base: 'cabana' }[d.lugar] : ICONE_DA_ORDEM[d.t] || 'balao';
};
// Dentro das categorias a ordem não muda; o que está entre as sugestões só ganha destaque.
function marcaSugeridas(l) {
  const s = sugestoes().map(x => x.ordem);
  return l.map(o => ({ ...o, sugerida: o.sugerida || (!!o.ordem && !o.feito && s.some(x => x.t === o.ordem.t && x.r === o.ordem.r && x.k === o.ordem.k)) }));
}
function pintaMenu() {
  pintaFicha();
  const raiz = menuAtual === MENUS.raiz;
  opcoes = raiz ? menuAtual.itens() : marcaSugeridas(menuAtual.itens());
  if (!raiz) opcoes = [{ txt: 'Voltar', icone: 'voltar', semNumero: true, volta: true, acao: () => abreMenu(menuAtual.pai || 'raiz') }, ...opcoes];
  const f = fila[0];
  const faz = f ? agora(f) + (fila.length > 1 ? `, depois mais ${fila.length - 1}` : '') : '';
  // No automático uma barra só mostra tudo, pra não tapar o cenário.
  $('fazendo').hidden = !f || auto; $('autoAviso').hidden = !auto;
  $('fazendoTxt').textContent = faz; $('autoAviso').querySelector('span').textContent = faz || 'Jogando sozinho';
  $('quanto').hidden = !aberto || menuAtual !== MENUS.coletar;
  // Recolhido, sobra só a bolinha da sugestão principal, sem o nome.
  const visiveis = aberto ? opcoes : raiz ? opcoes.slice(0, 1) : [];
  const chave = JSON.stringify([visiveis, quanto, aberto]);
  if (chave === pintado) return;
  pintado = chave;
  $('painel').classList.toggle('recolhido', !aberto); $('opcoes').classList.toggle('grade', !!menuAtual.grade);
  $('recolhe').setAttribute('aria-expanded', aberto); $('recolhe').setAttribute('aria-label', aberto ? 'Esconder as ações' : 'Mostrar as ações');
  $('recolhe').replaceChildren(icone(aberto ? 'fechar' : 'menu'));
  let n = 0;
  $('opcoes').replaceChildren(...visiveis.map(o => {
    const b = document.createElement('button'), t = document.createElement('span'), c = document.createElement('span');
    b.className = ['opcao', o.sugerida && 'sugerida', o.principal && 'principal', o.trancado && 'trancado', o.feito && 'feito', o.semNumero && 'extra', o.da && 'da', o.volta && 'volta'].filter(Boolean).join(' ');
    b.disabled = !!o.feito; b.setAttribute('aria-label', o.txt);
    t.className = 'rotulo'; t.textContent = o.txt; c.className = 'bolinha'; c.append(icone(iconeDe(o)));
    if (o.custo || o.sub) {
      const s = document.createElement('small');
      if (o.custo) o.custo.forEach(c => { const e = document.createElement('i'); e.append(icone(c.r), `${Math.min(S.inv[c.r], c.n)}/${c.n}`); if (c.falta) e.className = 'falta'; e.title = NOMES[c.r][1]; s.append(e); });
      else s.textContent = o.sub;
      t.append(s);
    }
    if (menuAtual.grade && !o.volta) { n++; b.title = o.txt; if (o.selo) { const e = document.createElement('em'); e.textContent = o.selo; c.append(e); } }
    else if (!o.semNumero) { const e = document.createElement('b'); e.textContent = ++n; c.append(e); }
    b.append(t, c);
    b.onclick = () => escolhe(o);
    return b;
  }));
}
// Degradê embaixo avisa que ainda tem opção pra rolar.
function marcaRolagem() { const o = $('opcoes'); o.classList.toggle('mais', o.scrollHeight - o.scrollTop - o.clientHeight > 12); }
$('opcoes').onscroll = marcaRolagem;
const FAZENDO = { arrumar: f => `consertando ${RECEITAS[f.k].n}`, encher: () => `enchendo o filtro: ${Math.floor(S.agua)} de ${TALHA_CHEIA}`, encena: () => S.gente.felicio ? 'com o Felício' : 'vendo o que aconteceu', expedicao: f => !f.longe ? 'saindo pra viagem' : !f.chegou ? `indo ${EXPED[f.k].pra} ${EXPED[f.k].n}` : f.feito < rendeViagem(EXPED[f.k]) ? `${EXPED[f.k].n}: ${f.feito} de ${rendeViagem(EXPED[f.k])}` : 'voltando pra casa', soro: () => 'tomando soro', tocar: () => 'tocando flauta', moita: () => 'correndo pra moita', reparar: f => `consertando ${RECEITAS[f.k].n}`, limpar: f => `limpando a área: ${f.feitos || 0} de ${f.total || '...'}`, guardar: () => 'guardando no baú', mover: () => 'mexendo no baú', preparar: () => 'se preparando pra expedição', curar: () => 'tomando elixir', pescar: f => `pescando: ${f.feito || 0} de ${f.n}`, cacar: () => 'caçando', beber: f => f.ferveu ? 'bebendo água' : f.coou ? 'fervendo a água' : f.busca ? 'filtrando a água' : S.achouRio ? 'indo beber água' : 'procurando água doce', covo: () => 'recolhendo a armadilha', fugir: () => 'recuando da onça', fazer: f => `fazendo ${RECEITAS[f.k].n}`, horta: () => 'cuidando da horta', explorar: () => 'procurando pista', passear: () => 'passeando', ir: () => 'andando', comer: () => 'comendo', dormir: () => 'dormindo', banho: () => 'tomando banho de mar', fogo: () => 'olhando o fogo', dancar: f => `dançando ${DANCAS[f.d].nome.toLowerCase()}` };
const agora = f => { const x = f.t === 'pegar' ? `pegando ${NOMES[f.r][1]}: ${f.sempre ? f.feito : `${Math.min(f.feito, f.n)} de ${f.n}`}` : FAZENDO[f.t](f); return x[0].toUpperCase() + x.slice(1); };
const urls = {};
function icone(k) { const i = new Image(); i.src = urls[k] || (urls[k] = (ICONES[k] || [].concat(OBJ[k]).pop()).toDataURL()); i.alt = ''; return i; }

/* ================= FICHA: O QUE PRECISA PRA FAZER ================= */
const verbo = k => PEDE[k] || 'Fazer';
const nomeAlvo = (k, n) => n > 1 ? qtd(k, n) : `${RECEITAS[k].art} ${RECEITAS[k].n}`;
const vindo = r => fila.filter(f => ['pegar', 'pescar', 'cacar'].includes(f.t) && f.r === r && !f.sempre && !f.auto).reduce((a, f) => a + Math.max(0, f.n - (f.feito || 0)), 0);
// Cada linha da ficha: o que é, se já está ok e, se não, o botão que resolve.
function requisitos(k, n) {
  const R = RECEITAS[k], alvo = R.vem || k, l = [];
  if (!sabe(k)) {
    const baixo = S.nivel < RECEITAS[alvo].nv, treino = ganharExperiencia('').ordem, treinando = fila.some(f => !f.auto);
    l.push({ ic: 'livro', nome: `Aprender ${RECEITAS[alvo].n}`, nota: baixo ? `precisa do nível ${RECEITAS[alvo].nv}, está no ${S.nivel}` : S.pontos ? 'gasta 1 ponto de receita' : 'falta 1 ponto, ganha no próximo nível',
      botao: baixo || !S.pontos ? { txt: treinando ? 'Ganhando' : 'Ganhar experiência', ordens: [treino], indo: treinando } : { txt: 'Aprender', ordens: [{ t: 'aprender', k: alvo }] } });
  }
  if (R.pede) l.push({ ic: R.pede, nome: RECEITAS[R.pede].n, ok: !!S.tem[R.pede], nota: S.tem[R.pede] ? 'pronta' : 'ainda não tem', botao: { txt: 'Fazer antes', ficha: { k: R.pede, n: 1 } } });
  if (R.onde) l.push({ ic: R.onde, nome: RECEITAS[R.onde].n, ok: !!S.tem[R.onde], nota: S.tem[R.onde] ? 'pronta' : 'ainda não tem', botao: { txt: 'Fazer antes', ficha: { k: R.onde, n: 1 } } });
  for (const [r, c] of Object.entries(R.c)) {
    const precisa = c * vezes(k, n), falta = precisa - S.inv[r], x = { ic: r, nome: NOMES[r][1], nota: `${Math.min(S.inv[r], precisa)} de ${precisa}`, ok: falta <= 0 };
    if (RECEITAS[r]) x.botao = { txt: `Fazer ${falta}`, ficha: { k: r, n: falta } };
    else if (VEM_DE[r]) {
      const E = EXPED[VEM_DE[r]], indo = fila.some(f => f.t === 'expedicao' && f.k === VEM_DE[r]), sem = E.com && !melhor(E.com) ? E.com : E.pede && !S.tem[E.pede] ? E.pede : null;
      x.botao = indo ? { txt: 'Buscando', indo } : !sem ? { txt: 'Viajar e buscar', ordens: [{ t: 'expedicao', k: VEM_DE[r] }], busca: true } : S.tem[sem] ? { txt: 'Consertar', ordens: [{ t: 'reparar', k: sem }] } : { txt: `Fazer ${RECEITAS[sem].n}`, ficha: { k: sem, n: 1 } };
    }
    else if (r === 'farinha') x.botao = { txt: 'Na roda', indo: true };
    else if (r === 'mandioca') {
      const p = PLANTA_COM[r], sem = !S.tem.horta ? 'horta' : !S.tem[p] ? p : null, H = S.horta;
      x.botao = sem ? { txt: `Fazer ${RECEITAS[sem].n}`, ficha: { k: sem, n: 1 } } : fila.some(f => f.t === 'horta') || H.t >= 0 && H.t < 40 && H.regada ? { txt: 'Crescendo', indo: true } : { txt: H.t >= 40 ? 'Colher' : H.t < 0 ? 'Plantar' : 'Regar', ordens: [{ t: 'horta' }] };
    }
    else if (r === 'agua') x.botao = { txt: 'Buscar', ordens: [{ t: 'beber' }], busca: true };
    else if (r === 'couro' && (melhor('lanca') || inteira('arco'))) x.botao = fila.some(f => f.t === 'cacar') ? { txt: 'Buscando', indo: true } : { txt: 'Caçar', ordens: [{ t: 'cacar', r: 'carne', n: 1 }], busca: true };
    else if ((r === 'peixe' || r === 'carne' || r === 'couro') && S.tem.lanca && !melhor('lanca')) x.botao = { txt: 'Consertar', ordens: [{ t: 'reparar', k: aLanca() }] };
    else if ((r === 'peixe' || r === 'carne' || r === 'couro') && !S.tem.lanca) x.botao = { txt: 'Fazer lança', ficha: { k: 'lanca', n: 1 } };
    else { const mais = falta - vindo(r); x.botao = mais > 0 ? { txt: `${r === 'peixe' ? 'Pescar' : r === 'carne' ? 'Caçar' : 'Buscar'} ${mais}`, ordens: [ordemDe(r, mais)], busca: true } : { txt: 'Buscando', indo: true }; }
    l.push(x);
  }
  return l;
}
const alvoPronto = () => !!S.alvo && requisitos(S.alvo.k, S.alvo.n).every(x => x.ok) && !fila.some(f => f.t === 'fazer' && f.k === S.alvo.k);
// O que ele pergunta quando você escolhe um objeto.
function pergunta(k, n = 1) {
  const p = impede(k, n), l = requisitos(k, n);
  const x = nomeAlvo(k, n), v = verbo(k).toLowerCase();
  if (!p) return varia('pronto', [`Tá tudo aqui pra ${v} ${x}. Deixa eu estalar os dedos!`, `Material completo! Hoje tem ${x}.`, `Não falta mais nada pra ${v} ${x}. Bora!`, `Juntei tudo pra ${v} ${x}. Minhas mãos tão doendo, mas vamos.`, `Tenho tudo pra ${v} ${x}. Já tô aceitando aplausos.`, `Conferi duas vezes: dá pra ${v} ${x}!`, `Tudo separado pra ${v} ${x}. Eu sou muito organizado, né?`, `Pronto pra ${v} ${x}. Se ficar feio, a gente fala que é arte.`, `Olha a pilha que eu juntei! Dá pra ${v} ${x} com folga.`, `Já posso ${v} ${x}. Só me dá um segundo pras costas.`, `Era isso que faltava pra ${v} ${x}. Sai da frente!`, `Já dá pra ${v} ${x}. E eu ganhei um calo novo de brinde.`]);
  return p.diz;
}
function mostraFicha(k, n = 1, pai = null) {
  S.alvo = { k, n, pai };
  if (innerWidth <= 900) aberto = false;
  menuAtual = MENUS.raiz; pintaMenu();
}
function abreFicha(k, n = 1, pai = null) {
  SOM.pega(); mostraFicha(k, n, pai);
  if (pulaFala) pulaFala();
  // Se ele já está trabalhando, pergunta sem parar o serviço.
  conversa(async () => {
    const [frase, aula] = vozDiz({ txt: `${verbo(k)} ${RECEITAS[k].n}`, ordem: { t: 'fazer', k } });
    if (aula) await fala('voce', frase);
    if (!S.alvo || S.alvo.k !== k) return;
    const f = fala('heroi', pergunta(k, n)); if (fila.length) poseConversa = null; else await f; });
}
function fechaFicha() { S.alvo = S.alvo && S.alvo.pai || null; if (!S.alvo) aberto = !auto; pintaMenu(); }
let fichaPintada = '';
function pintaFicha() {
  if (S.alvo && !RECEITAS[S.alvo.k].repete && S.tem[S.alvo.k]) { S.alvo = S.alvo.pai || null; if (!S.alvo) aberto = !auto; }
  const a = S.alvo;
  $('ficha').hidden = !a;
  if (!a) { fichaPintada = ''; return; }
  const l = requisitos(a.k, a.n), fazendo = fila.some(f => f.t === 'fazer' && f.k === a.k), chave = JSON.stringify([a, l, fazendo]);
  if (chave === fichaPintada) return;
  fichaPintada = chave;
  const R = RECEITAS[a.k], titulo = a.n > 1 ? qtd(a.k, a.n) : R.n, pronto = l.every(x => x.ok);
  $('fichaIcone').replaceChildren(icone(a.k)); $('fichaNome').textContent = `${verbo(a.k)} ${titulo}`;
  $('fichaLista').replaceChildren(...l.map(x => {
    const e = document.createElement('li'), c = document.createElement(x.ok ? 'span' : 'button'), m = document.createElement('small'), s = document.createElement('b');
    c.className = 'bolinha'; s.textContent = x.ok ? '✓' : x.botao.indo ? '…' : '+'; c.append(icone(x.ic), s); e.className = x.ok ? 'ok' : '';
    m.textContent = /^\d+ de \d+$/.test(x.nota) ? x.nota.replace(' de ', '/') : x.ok ? 'pronta' : x.ic !== 'livro' ? 'Fazer' : S.nivel < RECEITAS[R.vem || a.k].nv ? `nv ${RECEITAS[R.vem || a.k].nv}` : '1 pt';
    if (x.ok) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${x.nome}: ok`); }
    else {
      c.disabled = !!x.botao.indo; c.title = x.nome; c.setAttribute('aria-label', `${x.botao.txt}: ${x.nome}, ${x.nota}`);
      c.onclick = () => x.botao.ficha ? abreFicha(x.botao.ficha.k, x.botao.ficha.n, S.alvo) : escolhe({ txt: `${x.botao.txt}${x.botao.busca ? ' ' + x.nome : ''}`, ordens: x.botao.ordens, direto: true });
    }
    e.append(c, m);
    return e;
  }));
  const busca = l.filter(x => !x.ok && x.botao.busca), vai = $('fichaVai'), indo = l.some(x => !x.ok && x.botao.indo);
  vai.hidden = !(fazendo || pronto || busca.length || indo); vai.disabled = fazendo || !pronto && !busca.length; vai.classList.toggle('pronto', pronto && !fazendo);
  vai.textContent = fazendo ? 'Fazendo' : pronto ? verbo(a.k) : busca.length ? 'Buscar' : 'Buscando';
  vai.setAttribute('aria-label', busca.length && !pronto && !fazendo ? 'Buscar tudo que falta' : vai.textContent);
  vai.onclick = () => escolhe(pronto ? { txt: `${verbo(a.k)} ${titulo}`, ordens: [{ t: 'fazer', k: a.k, n: a.n }], direto: true } : { txt: 'Buscar tudo', ordens: busca.flatMap(x => x.botao.ordens), direto: true });
}
$('fichaFecha').onclick = fechaFicha;

/* ================= CONVERSA E ORDENS ================= */
const fila = [];
let corrente = Promise.resolve(), emIntro = true, pendente = false;
// Uma conversa de cada vez: a próxima só começa quando a anterior acaba.
const conversa = fn => corrente = corrente.then(async () => {
  await ultimaFala; // deixa terminar de ler o que ele disse andando
  conversando = true;
  // Um erro numa fala não pode calar ele pro resto do jogo.
  try { await fn(); } catch (e) { console.error(e); }
  conversando = false; poseConversa = null;
});

function escolhe(o) {
  if (o.tempo) return o.acao();
  if (fechaCartao) fechaCartao();
  if (emIntro || o.feito || pendente) return;
  if (o.menu) { SOM.pega(); return abreMenu(o.menu); }
  if (pausado) trocaPausa(); // deu uma ordem: o jogo volta a andar
  if (o.acao) return o.acao();
  if (!o.direto && o.ordem && o.ordem.t === 'fazer') return abreFicha(o.ordem.k, o.ordem.n || 1);
  if (pulaFala) pulaFala();
  pendente = true;
  conversa(async () => {
    SOM.ouve();
    if (dia() > 1 && S.planoDia !== dia() && hora() > 5 && hora() < 9.5) { S.planoDia = dia(); await fala('voce', varia('vmanha', VOZ_RITMO.manha)); }
    const [frase] = vozDiz(o);
    await fala('voce', frase);
    pendente = false;
    await cumpre(o.ordens || [o.ordem]);
  });
}
function mandaParar() {
  if (pausado) trocaPausa();
  if (fechaCartao) fechaCartao();
  if (pulaFala) pulaFala();
  conversa(async () => { fila.length = 0; salva(); abreMenu('raiz'); await fala('heroi', varia('parei', ['Parei, parei! Decide aí.', 'Ué, mudou de ideia?', 'Agora que eu tava pegando o ritmo?'])); });
}

async function cumpre(ordens) {
  const vou = [], jaTinha = fila.some(f => !f.sempre && !f.auto);
  for (const o of ordens) {
    const r = responde(o, vou.length > 0 || fila.some(f => !f.sempre && !f.auto));
    if (r.tarefa) {
      // Farmar sem parar nunca termina, então qualquer ordem nova entra no lugar.
      if (!vou.length) for (let i = fila.length; i--;) if (fila[i].sempre || fila[i].auto) fila.splice(i, 1);
      fila.push(r.tarefa); if (tardeAgora()) marcaTarde(r.tarefa.t); vou.push(r.diz); if (vou.length === 1) abreMenu('raiz');
    } else {
      if (r.ficha) mostraFicha(r.ficha.k, r.ficha.n, r.ficha.pai); else if (r.menu) abreMenu(r.menu, r.pergunta);
      await fala('heroi', r.diz, r.pose);
    }
  }
  // Não espera a fala acabar: ele já sai andando enquanto responde.
  if (vou.length) { fala('heroi', reage(ordens, jaTinha)); poseConversa = null; }
}

const achou = i => S.achados.includes(i);
function responde(o, temFila) {
  switch (o.t) {
    case 'missao': return { diz: objetivoAtual() ? `Quem guia aqui é você, ué! Pra mim, o plano é ${objetivoAtual().txt.toLowerCase()} e descobrir como eu vim parar aqui.` : 'Sobreviver eu já sei. Agora eu quero respostas, voz.' };
    case 'lembra': return { diz: S.sonhos ? `O último sonho não me sai da cabeça. ${SONHOS[S.sonhos - 1].txt}` : S.achados.length < 3 ? 'Eu lembro do meu nome... e mais nada.' : 'Nada ainda. Mas quando vi aquelas pistas, me deu um arrepio, como se eu já conhecesse este lugar.' };
    case 'lugar': return { diz: S.achados.length >= ACHADOS.length ? 'Alguém esteve aqui antes de mim. E acho que ainda está.' : achou(1) ? 'A terra continua dentro da neblina. Pode ser ilha, pode ser a ponta de um continente.' : 'Vejo mar pra três lados. No norte tem uma neblina que não sai do lugar.' };
    case 'tempo': return { diz: tempoAqui() };
    case 'inventario': {
      const t = Object.entries(S.inv).filter(([, n]) => n).map(([r, n]) => qtd(r, n));
      return { diz: t.length ? `Meu tesouro: ${lista(t)}.` : 'Nada! Eu só tenho esta tanguinha, e ela tá por um fio.', pose: t.length ? null : 'vergonha' };
    }
    case 'estado': return { diz: S.sede < 30 ? 'Seco! Dá pra fazer fogo com a minha língua.' : S.fome < 30 ? 'Com uma fome de comer casca de árvore!' : S.energia < 30 ? 'Um caco. Tô dormindo em pé.' : S.feliz < 30 ? 'Pra baixo. Isso aqui cansa, sabia?' : S.feliz > 75 ? 'Ótimo! Tô quase gostando desse lugar. Quase!' : 'Vivo. Perdido, mas vivo. E você, como tá aí em cima?' };
    case 'aprender': {
      const alvo = RECEITAS[o.k].vem || o.k, R = RECEITAS[alvo];
      if (sabe(alvo)) return { diz: `Essa eu já sei, voz. Tá me estranhando?` };
      if (S.nivel < R.nv) return { diz: `Calma! Isso é nível ${R.nv}, e eu ainda tô no ${S.nivel}.` };
      if (!S.pontos) return { diz: 'Acabaram os pontos! Cada nível dá três. Ou você libera uns de graça?' };
      S.pontos--; aprendeu(alvo); confereMissao(); salva();
      const a = S.alvo && (RECEITAS[S.alvo.k].vem || S.alvo.k) === alvo ? S.alvo : { k: alvo, n: 1, pai: S.alvo };
      return { diz: `${varia('aprendi', ['Opa! Entrou tudo na minha cabeça de uma vez!', 'Que sensação esquisita. De repente eu simplesmente sei!', 'Ah, então é assim que se faz!'])} ${pergunta(a.k, a.n)}`, ficha: a };
    }
    case 'fazer': {
      const p = temFila ? null : impede(o.k, o.n || 1);
      return p || { tarefa: { ...o, n: RECEITAS[o.k].repete ? o.n || 1 : 1 }, diz: `fazer ${RECEITAS[o.k].repete && o.n > 1 ? qtd(o.k, o.n) : `${RECEITAS[o.k].art} ${RECEITAS[o.k].n}`}` };
    }
    case 'pegar':
      return { tarefa: { ...o, feito: 0 }, diz: o.sempre ? `farmar ${NOMES[o.r][1]} até você mandar parar` : `pegar ${qtd(o.r, o.n)}` };
    case 'horta': {
      if (!S.tem.horta && !temFila) return { diz: `Que horta? ${pergunta('horta')}`, ficha: { k: 'horta', n: 1 } };
      return { tarefa: { t: 'horta' }, diz: 'cuidar da horta' };
    }
    case 'explorar': return S.achados.length >= ACHADOS.length ? { diz: 'Já revirei tudo. Não tem mais pista nenhuma por aqui.' } : { tarefa: { t: 'explorar' }, diz: 'procurar uma pista' };
    case 'expedicao': {
      const E = EXPED[o.k], sem = E.com && !melhor(E.com) ? E.com : E.pede && !S.tem[E.pede] ? E.pede : null;
      if (sem && !temFila) return S.tem[sem] ? responde({ t: 'reparar', k: sem }) : { diz: `Ir lá fazer o quê, sem ${RECEITAS[sem].n}? ${pergunta(sem)}`, ficha: { k: sem, n: 1, pai: S.alvo } };
      if (!temPra(E) && !temFila) return { diz: 'Remar sozinho? Eu ia ficar girando no mesmo lugar.' };
      return { tarefa: { ...o, feito: 0 }, diz: `viajar atrás de ${NOMES[E.r][1]}` };
    }
    case 'passear': return { tarefa: { t: 'passear' }, diz: 'dar uma volta' };
    case 'ir': return { tarefa: { ...o }, diz: { neblina: 'até a neblina', praia: 'pra praia', base: 'voltar pra base' }[o.lugar] };
    case 'reparar': {
      const falta = temFila ? [] : faltaReparo(o.k), nome = RECEITAS[o.k].n;
      if (!falta.length) return { tarefa: { ...o }, diz: `consertar ${nome} na estação` };
      const p = irReparar(o.k);
      return { diz: `Consertar com o quê? Pra arrumar ${nome} ainda faltam: ${lista(falta.map(([r, f]) => qtd(r, f)))}.`, menu: [p], pergunta: 'Busco e conserto?' };
    }
    case 'arrumar': return { tarefa: { ...o }, diz: `consertar ${RECEITAS[o.k].n}` };
    case 'limpar': return { tarefa: { t: 'limpar' }, diz: 'limpar uma área 3x3' };
    case 'soro': return S.inv.soro || temFila ? { tarefa: { t: 'soro' }, diz: 'tomar o soro' } : { diz: `Que soro? ${pergunta('soro')}`, ficha: { k: 'soro', n: 1, pai: S.alvo } };
    case 'curar': return S.inv.elixir || temFila ? { tarefa: { t: 'curar' }, diz: 'tomar o elixir' } : { diz: `Que elixir? ${pergunta('elixir')}`, ficha: { k: 'elixir', n: 1, pai: S.alvo } };
    case 'guardar': case 'mover': case 'preparar':
      if (!S.tem.bau && !temFila) return { diz: `Que baú? ${pergunta('bau')}`, ficha: { k: 'bau', n: 1, pai: S.alvo } };
      return { tarefa: { ...o }, diz: { guardar: 'guardar tudo no baú', mover: o.para === 'bau' ? 'guardar no baú' : 'pegar no baú', preparar: 'me preparar pra expedição' }[o.t] };
    case 'beber': return { tarefa: { t: 'beber' }, diz: S.achouRio ? 'beber água' : 'procurar água doce' };
    case 'pescar': case 'cacar':
      if (S.tem.lanca && !melhor('lanca') && (o.t === 'pescar' || !inteira('arco')) && !temFila) return responde({ t: 'reparar', k: aLanca() });
      if (!S.tem.lanca && !S.tem.arco && !temFila) return { diz: `Na mão? O bicho ri da minha cara. ${pergunta('lanca')}`, ficha: { k: 'lanca', n: 1, pai: S.alvo } };
      return { tarefa: { ...o, r: o.t === 'pescar' ? 'peixe' : 'carne', feito: 0 }, diz: o.t === 'pescar' ? `pescar ${o.n} ${o.n > 1 ? 'peixes' : 'peixe'}` : 'caçar' };
    case 'encher': return S.tem.talha || temFila ? { tarefa: { t: 'encher' }, diz: 'encher o filtro' } : { diz: `Que filtro? ${pergunta('talha')}`, ficha: { k: 'talha', n: 1 } };
    case 'covo': return S.tem.armadilha || temFila ? { tarefa: { t: 'covo' }, diz: 'recolher a armadilha' } : { diz: `Que armadilha? ${pergunta('armadilha')}`, ficha: { k: 'armadilha', n: 1 } };
    case 'comer': return !(o.r ? S.inv[o.r] : comida()) && !temFila
      ? o.r && o.r !== 'fruta' ? { diz: `Bem que eu queria! Mas não tem ${NOMES[o.r][0]}, não!` } : { diz: 'Comer o quê? Não tem nem uma frutinha!', menu: [{ txt: 'Colher 5 frutinhas', ordem: { t: 'pegar', r: 'fruta', n: 5 } }], pergunta: 'Colho comida?' }
      : { tarefa: { ...o }, diz: 'comer' };
    case 'dormir': return { tarefa: { t: 'dormir' }, diz: 'dormir um pouco' };
    case 'tocar': return S.tem.flauta || temFila ? { tarefa: { t: 'tocar' }, diz: 'tocar flauta' } : { diz: pergunta('flauta'), ficha: { k: 'flauta', n: 1, pai: S.alvo } };
    case 'banho': return { tarefa: { t: 'banho' }, diz: 'tomar um banho de mar' };
    case 'fogo': return { tarefa: { t: 'fogo' }, diz: 'ficar perto do fogo' };
    case 'dancar': return { tarefa: { ...o }, diz: `dançar ${DANCAS[o.d].nome.toLowerCase()}` };
  }
}

// Diz por que não dá pra fazer agora e qual ficha mostra o que falta. Devolve null quando dá.
function impede(k, n) {
  const R = RECEITAS[k], alvo = R.vem || k, ficha = S.alvo && S.alvo.k === k ? S.alvo : { k, n, pai: S.alvo };
  if (!R.repete && S.tem[k]) return { diz: `De novo? Eu já fiz ${R.n}, ó.` };
  if (!sabe(k)) return { ficha, diz: S.nivel < RECEITAS[alvo].nv ? `${maiuscula(R.n)}? Isso é coisa de nível ${RECEITAS[alvo].nv}, e eu tô no ${S.nivel}. Preciso de mais experiência.`
    : !S.pontos ? `${maiuscula(R.n)}? Não faço ideia de como faz, e meus pontos acabaram. Só no próximo nível.` : varia('naosei', [`${maiuscula(R.n)}? Eu nem sei por onde começa. Me ensina!`, `Gostei da ideia. Mas eu nunca fiz ${nomeAlvo(k, 1)} na vida.`]) };
  if (R.onde && !S.tem[R.onde]) return { ficha, diz: `E eu faço isso onde, no joelho? Primeiro precisa de ${RECEITAS[R.onde].art === 'o' ? 'um' : 'uma'} ${RECEITAS[R.onde].n}.` };
  if (R.onde && quebrou(R.onde)) return { diz: 'Não dá. A chuva quebrou isso, e eu preciso consertar antes.', menu: [irArrumar(R.onde)], pergunta: 'Conserto primeiro?' };
  if (R.pede && !S.tem[R.pede]) return { ficha, diz: `Falta uma peça importante: ${RECEITAS[R.pede].art} ${RECEITAS[R.pede].n}.` };
  const falta = Object.entries(R.c).map(([r, c]) => [r, c * vezes(k, n) - S.inv[r]]).filter(([, f]) => f > 0);
  if (!falta.length) return null;
  const oque = lista(falta.map(([r, f]) => qtd(r, f)));
  return { ficha, diz: varia('falta', [`Gostei! Só que ainda faltam: ${oque}.`, `E eu vou fazer com o quê, com vento? Faltam: ${oque}.`, `Tô dentro! Mas a conta não fecha. Faltam: ${oque}.`,
    `Tô dentro! Mas o material não dá. Faltam: ${oque}.`, `Eu topo! Mas ainda tá incompleto. Faltam: ${oque}.`, `Bora! Opa, espera. Ainda faltam: ${oque}.`, `Contei nos dedos, e não chega. Faltam: ${oque}.`,
    `Quero muito! Mas assim não sai do papel. Faltam: ${oque}.`, `Tá quase! Pra completar, faltam: ${oque}.`, `Boa ideia! Só que o que eu tenho é pouco. Faltam: ${oque}.`, `Olhei tudo aqui, e não é o bastante. Faltam: ${oque}.`]) };
}

// Aprender é momento de festa: a luz desce, o desenho entra na cabeça dele e o nome aparece grande.
let licao = null;
// Estas não custam ponto, mas ele também não nasceu sabendo: a festa vem na primeira vez, quando a voz ensina.
const NASCE = ['fogueira', 'abrigo', 'bancada', 'machado', 'lanca'];
function aprendeu(k) {
  const xp = 5; S.sabe[k] = true; licao = { k, t: relogio, fim: false }; SOM.novo(); ganhaXp(xp); alegra(3);
  const a = $('aprendeu'); $('aprendeuIcone').replaceChildren(icone(k)); $('aprendeuNome').textContent = RECEITAS[k].n[0].toUpperCase() + RECEITAS[k].n.slice(1); $('aprendeuXp').textContent = `+${xp} de experiência`;
  a.hidden = false; a.style.animation = 'none'; a.offsetWidth; a.style.animation = ''; cancela(aprendeu.some); aprendeu.some = depois(() => { a.hidden = true; }, 3600);
}
function pintaLicao(hx, hy) {
  const t = relogio - licao.t; if (t > 2.6) return void (licao = null);
  const cai = Math.min(1, t / 1.1), y = hy - 118 + 66 * cai * cai, some = t > 1.1 ? Math.max(0, 1 - (t - 1.1) / .35) : 1, luz = Math.min(1, (2.6 - t) / .8);
  for (const [w, f] of [[44, .16], [28, .2], [14, .24]]) { ctx.fillStyle = `rgba(255,236,150,${(f * luz).toFixed(3)})`; ctx.fillRect(hx - w / 2, 0, w, hy); }
  if (some > 0) { const l = Math.round(26 * some); if (!calmo.matches) for (let i = 0; i < 8; i++) { const g = i * Math.PI / 4 + t * 2, d = 19 + Math.sin(t * 9 + i) * 3; ctx.fillStyle = i % 2 ? '#ffd45c' : '#fff'; ctx.fillRect(Math.round(hx + Math.cos(g) * d) - 1, Math.round(y + Math.sin(g) * d) - 1, 3, 3); } ctx.drawImage(ICONES[licao.k] || [].concat(OBJ[licao.k]).pop(), Math.round(hx - l / 2), Math.round(y - l / 2), l, l); }
  else { if (!licao.fim) { licao.fim = true; lascas(S.x, S.y - 40, ['#ffd45c', '#fff', '#ff7a5c'], 26); SOM.pronto(); }
    const v = (t - 1.45) / 1.1; for (let i = 0; i < 12 && v < 1; i++) { const g = i * Math.PI / 6, d = 14 + 30 * v; ctx.fillStyle = `rgba(255,212,92,${Math.max(0, 1 - v).toFixed(2)})`; ctx.fillRect(Math.round(hx + Math.cos(g) * d) - 1, Math.round(hy - 40 + Math.sin(g) * d) - 1, 3, 3); } }
}
function ganhaXp(n) {
  S.xp += n;
  while (S.xp >= xpDoNivel(S.nivel)) {
    S.xp -= xpDoNivel(S.nivel); S.nivel++; S.pontos += 3; SOM.nivel(); window.Medicao?.envia('nivel_alcancado', { nivel: S.nivel });
    const nv = S.nivel;
    conversa(async () => {
      if (S.aulas.nivel) return fala('heroi', `Nível ${nv}! ${varia('nivel', NIVEIS)}`, 'feliz');
      S.aulas.nivel = true;
      await fala('heroi', 'Uma luz passou por mim! Peraí... eu tenho NÍVEL?!', 'susto');
      await fala('voce', VOZ_NIVEL);
    });
  }
}
function confereMissao() {
  const novas = OBJETIVOS.filter(o => !S.feitas[o.id] && vale(o) && o.ok());
  if (!novas.length) return false;
  novas.forEach(o => { S.feitas[o.id] = true; ganhaXp(9); alegra(5); });
  SOM.pronto(); pintaPainel(); salva();
  return true;
}
const falaMissao = () => desejo();
// Voltar no tempo: guarda um retrato do jogo a cada seis horas do dia dele. O primeiro de cada dia fica; os outros só por perto.
const VERSAO = 51;
let retratos = [], ultimoQuarto = null, viajando = false;
try { retratos = JSON.parse(localStorage.getItem('ilhaDias')) || []; } catch { /* guardado estragado: começa outro */ }
const quartoDe = t => Math.floor(t / (DIA / 4)), diaDe = t => Math.floor(t / DIA) + 1, quandoFoi = t => `Dia ${diaDe(t)}, ${Math.floor(t % DIA / DIA * 24)}h`;
function guardaRetrato(extra) {
  S.mapa = nos.map(n => [n.tipo, n.x, n.y, n.q, Math.round(n.volta)]);
  const q = quartoDe(S.tempo), o = objetivoAtual();
  retratos = retratos.filter(r => extra ? !r.aqui : quartoDe(r.t) !== q || r.aqui);
  retratos.push({ t: S.tempo, nv: S.nivel, obj: o ? o.txt : 'tudo cumprido', s: JSON.stringify(S), ...extra }); retratos.sort((a, b) => a.t - b.t);
  const hoje = diaDe(S.tempo), vistos = new Set();
  retratos = retratos.filter(r => { const d = diaDe(r.t), primeiro = !vistos.has(d); vistos.add(d); return primeiro || r.aqui || Math.abs(d - hoje) < 3; });
  while (retratos.length > 70) retratos.shift();
  // Celular sem espaço: abre mão dos mais velhos, nunca do jogo.
  for (;;) try { localStorage.setItem('ilhaDias', JSON.stringify(retratos)); return; } catch { if (!retratos.length) return; retratos.splice(0, 5); }
}
function vigiaTempo() {
  const q = quartoDe(S.tempo), f = fila[0];
  if (ultimoQuarto === null && retratos.some(r => quartoDe(r.t) === q)) ultimoQuarto = q;
  if (q === ultimoQuarto || conversando || heroi.pose === 'dormir' || f && (f.longe || f.dentro || f.t === 'encena')) return;
  ultimoQuarto = q; guardaRetrato();
}
function voltaPara(r) {
  guardaRetrato({ aqui: true }); viajando = true;
  localStorage.setItem('ilha', r.s); location.reload();
}
function salva() { if (viajando) return; S.mapa = nos.map(n => [n.tipo, n.x, n.y, n.q, Math.round(n.volta)]); localStorage.setItem('ilha', JSON.stringify(S)); }

/* ================= TAREFAS ================= */
const heroi = { dir: 'baixo', pose: 'parado', t: 0, ferramenta: null };
const particulas = [], letreiros = [];
let progresso = null, closeDe = null, antesClose = 0, aperto = 1;
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const solta = (txt, ic) => { letreiros.push({ txt, ic, x: S.x, y: S.y - 42, v: 1.3 }); if (NOMES[ic]) voa(ic); };
// O item sai da mão dele e voa até a mochila lá em cima.
let voando = 0;
function voa(r) {
  const vai = $('mochila').querySelector(`[data-r=${r}]`) || $('mochila');
  if (calmo.matches || voando > 5 || document.hidden) return;
  const a = vai.getBoundingClientRect(), i = icone(r), x = heroi.sx - 16, y = heroi.sy - 40;
  i.className = 'voa'; document.body.append(i); voando++;
  i.animate([{ transform: `translate(${x}px, ${y}px) scale(1.2)` }, { transform: `translate(${x + (a.left - x) * .3}px, ${y - 50}px) scale(1.6)`, offset: .35 }, { transform: `translate(${a.left}px, ${a.top}px) scale(.9)` }], { duration: 750, easing: 'ease-in-out' }).finished.finally(() => { i.remove(); voando--; });
}
/* Comemoração: ele ergue o que conseguiu, com raios e confete. */
let trofeu = null;
function comemora(ic, som = 'viva') {
  trofeu = { img: ICONES[ic] || [].concat(OBJ[ic]).pop(), t: 0, dura: 2.6 };
  SOM[som](); lascas(S.x, S.y - 46, ['#ffd45c', '#ff6b4a', '#8cc152', '#6fb3e0', '#f39ac0'], 18);
}
function pintaTrofeu(hx, hy) {
  const { img, t } = trofeu, k = Math.min(1, 24 / Math.max(img.width, img.height)), cresce = calmo.matches ? 1 : Math.min(1, t * 5) + Math.sin(Math.min(1, t * 3) * Math.PI) * .3;
  const w = Math.round(img.width * k * cresce), h = Math.round(img.height * k * cresce), y = hy - 50 + (calmo.matches ? 0 : Math.round(Math.sin(t * 7) * 2));
  ctx.fillStyle = '#ffe58a';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + (calmo.matches ? 0 : t * 1.5); for (let d = 15; d < 21; d += 2) ctx.fillRect(Math.round(hx + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), 2, 2); }
  ctx.drawImage(img, Math.round(hx - w / 2), Math.round(y - h / 2), w, h);
}
// Cartão do que ele fez pela primeira vez. Os números vêm das regras do jogo.
const CARTAO = {
  bancada: ['Onde ele monta ferramentas e roupa.', ['Libera corda, lasca, machado, lança e mais']],
  machado: ['A primeira ferramenta de verdade!', ['2 madeiras por corte, antes era 1', 'Aguenta 45 golpes, depois precisa de conserto']],
  picareta: ['Pedra nenhuma escapa.', ['2 pedras por batida, antes era 1', 'Serve pra viajar atrás de cobre']],
  roupa: ['Feita à mão, folha por folha.', ['Adeus, tanguinha']],
  horta: ['Comida que cresce sozinha.', ['8 frutinhas por colheita', 'Regada, cresce no dobro da velocidade']],
  abrigo: ['Quatro paus e um monte de folha. É dele!', ['Dorme no seco, não no chão', 'Um dia vira cabana de verdade']],
  fogueira: ['Luz, calor e jantar.', ['Assa peixe, carne e fruta', 'O fogo espanta a onça de noite']],
  lanca: ['Madeira, pedra afiada e fibra trançada.', ['Pesca no riozinho', 'Caça cutia e capivara', 'Aguenta 22 golpes']],
  filtro: ['Pedrinha, areia e carvão num cone de fibra.', ['Tira a sujeira da água', 'Depois ferve na panela de barro', 'Água limpa não dá virose']],
  bau: ['Agora ele tem onde guardar.', ['Tira o peso das costas', 'O que está no baú também serve pra construir']],
  cabaca: ['Veio boiando no mar e virou cantil.', ['Leva 4 goles de água', 'Bebe em qualquer lugar']],
  armadilha: ['Um cesto que o peixe entra e não sai.', ['1 peixe a cada 70 segundos', 'Guarda até 3 peixes']],
  arco: ['Silencioso e certeiro.', ['Caça de longe', 'Acerta 85% das vezes, a lança acerta 60%']],
  cabana: ['Um teto só dele.', ['Dorme na metade do tempo']],
  cavadeira: ['Um galho com a ponta chata.', ['Tira barro do barranco']],
  panela: ['Barro que virou pedra no fogo.', ['Libera o caldo, que mata a fome e a sede', 'Ferve água e remédio']],
  machadoP: ['Pedra lisa não lasca à toa.', ['3 madeiras por corte, antes eram 2', 'Aguenta 70 golpes']],
  tocha: ['O fogo saiu pra passear.', ['Ilumina bem mais em volta, de noite', 'A onça desiste mais rápido', 'Dá pra entrar na gruta']],
  fornoBarro: ['Uma fogueira de casaco.', ['Segura o calor lá dentro', 'Transforma lenha em carvão']],
  picaretaP: ['Furada com areia e paciência.', ['3 pedras por batida, antes eram 2', 'Aguenta 70 golpes']],
  carvao: ['Lenha assada sem ar.', ['Esquenta muito mais que lenha', 'Sem ele, metal não derrete']],
  fole: ['Um pulmão que não cansa.', ['Sopra o forno sem parar', 'Faltava ele pra derreter metal']],
  fornoMetal: ['O fogo mais bravo da ilha.', ['Tira cobre da pedra verde']],
  cobreB: ['O primeiro metal dele!', ['Bonito, mas mole', 'Misturado com estanho vira bronze']],
  bronze: ['Começou a Idade do Bronze.', ['Mais duro que o cobre', 'Vira machado e picareta']],
  machadoB: ['Despejado no molde e afiado na pedra.', ['4 madeiras por corte, antes eram 3', 'Aguenta 110 golpes']],
  mariscada: ['Marisco, alga e peixe na mesma panela.', ['Alegra e dá fôlego', 'O iodo do mar segura a saúde lá na frente']],
  sal: ['O mar ferveu, ferveu, e sobrou isso.', ['Tempera o assado: alegra mais', 'Sem ele, a carne não defuma']],
  defumador: ['Uma casa inteira só pra fumaça.', ['Transforma carne em carne defumada', 'Leve pra levar em viagem']],
  carneD: ['Escura, salgada e cheirosa.', ['Enche mais que a assada', 'Pesa menos da metade']],
  machadoA: ['Dois machados, uma floresta preocupada.', ['O Felício corta 2 madeiras por vez, na mão era 1', 'As ordens de coleta são dos dois']],
  picaretaA: ['Agora nem as pedras vão ter paz.', ['O Felício quebra 2 pedras por vez, na mão era 1']],
  lancaA: ['O rio agora tem dois pescadores.', ['O Felício pesca quase no dobro da velocidade']],
  talha: ['Barro por fora, água fresca por dentro.', ['Guarda água limpa pra vinte goles', 'O risco do lado mostra quanto ainda tem']],
  camaA: ['Quatro pés, muita corda e nenhum chão.', ['Descansado, o Felício trabalha mais rápido']],
  lancaG: ['Vara grossa e ponta do tamanho da mão.', ['A tira de couro seca e aperta', 'Aguenta o peso da preguiça-gigante']],
  galpaoChao: ['Terra e pedra socadas, mais altas que o terreno.', ['A água desce pela valeta até o rio']],
  galpaoEsteio: ['Seis troncos e um lado mais alto.', ['A água vai correr pra longe da casa']],
  galpao: ['Maior que a casa. O martelo mora melhor que ele.', ['Tudo junto, arrumado e no seco', 'A fumaça sai pelo buraco de cima']],
  roupaC: ['Uma pra cada um. Agora eles têm ombro.', ['A onça machuca só a metade', 'O Felício também ganhou uma']],
  canoa: ['Um tronco que virou barco.', ['Vem com dois remos', 'Leva até a Outra Margem']],
  enxada: ['A terra agora vem até ele.', ['A horta dá 12 frutas em vez de 8']],
  tear: ['Uma teia de aranha com moldura.', ['Transforma fio de palmeira em pano']],
  pano: ['A primeira coisa tecida daqui.', ['Vira mochila']],
  panelaB: ['Amassa, mas não se espatifa.', ['Cada panelada rende 3 caldos']],
  facaB: ['Corta até olhar torto.', ['Cada caça rende 2 couros, antes era 1', 'Rende mais carne também']],
  lancaB: ['A ponta veste a vara que nem dedal.', ['Acerta 80% das vezes, a de pedra acerta 60%', 'Aguenta 80 golpes']],
  pilao: ['Um buraco, um pau e muita paciência.', ['A horta também dá mandioca', 'Soca a massa do beiju']],
  pao: ['Fininho, quentinho e com cheiro de casa.', ['Enche tanto quanto o peixe assado', 'Pesa quase nada']],
  arpao: ['A ponta solta, a corda não.', ['2 peixes por pesca', 'Quase nenhum escapa']],
  espada: ['Tomara que ela só sirva de enfeite.', ['A onça vai embora sem machucar']],
  flauta: ['Um bambu, uns furinhos e muito fôlego.', ['Anima mais que dançar']],
  mochila: ['As duas mãos livres, enfim.', ['Aguenta 30 kg a mais', 'Leva o dobro de comida na viagem']],
  serra: ['Uma fila de dentes que só morde madeira.', ['Transforma tronco em tábua']],
  tabua: ['A primeira coisa reta daqui.', ['Vira carroça']],
  bota: ['Espinho, hoje não.', ['Anda 20% mais rápido', 'As viagens ficam mais curtas']],
  rodaE: ['Um tronco reto e muita teimosia.', ['Aguenta o peso da roda inteira', 'Faltam as pás']],
  rodaP: ['O rio empurra, ela obedece.', ['Pega água a cada volta', 'Falta a calha']],
  rodaC: ['Bambu, bambu e uma descidinha.', ['Leva a água até o filtro e a horta']],
  rodaM: ['O rio soca, ele descansa.', ['Mandioca vira farinha sozinha']],
  farofa: ['Farinha, peixe e fogo baixo.', ['É a comida que mais enche']],
  carroca: ['Duas rodas e nenhum cavalo.', ['Traz o dobro das viagens por terra']],
  picaretaB: ['Pedra, hoje a conversa é outra.', ['4 pedras por batida, antes eram 3', 'Aguenta 110 golpes']],
};
let fechaCartao = null;
function mostraCartao(c, diz, pose) {
  $('cartaoSelo').textContent = c.selo; $('cartaoIcone').replaceChildren(icone(c.ic)); $('cartaoNome').textContent = c.nome[0].toUpperCase() + c.nome.slice(1); $('cartaoTexto').textContent = c.txt;
  $('cartaoEfeitos').replaceChildren(...c.efeitos.map(x => { const e = document.createElement('li'); e.textContent = x; return e; }));
  document.body.classList.add('comCartao'); $('cartao').hidden = false;
  return new Promise(ok => {
    const some = depois(() => fechaCartao && fechaCartao(), 12000);
    fechaCartao = () => { cancela(some); if (pausado) trocaPausa(); fechaCartao = null; $('cartao').hidden = true; document.body.classList.remove('comCartao'); if (pulaFala) pulaFala(); ok(); };
    fala('heroi', diz, pose).then(() => { if (fechaCartao) poseConversa = 'feliz'; });
  });
}
const estadoHorta = () => S.horta.t < 0 ? 'pronta pra plantar' : S.horta.t >= 40 ? 'pronta pra colher' : S.horta.regada ? 'crescendo' : 'precisa regar';
const estagioHorta = () => S.horta.t < 0 ? 0 : S.horta.t >= 40 ? 3 : S.horta.t > 16 ? 2 : 1;

const SOLIDO = { rodaE: 14, rodaM: 9, filtro: 9, bau: 14, bancada: 25, fornoMetal: 18, fornoBarro: 18, defumador: 20, tear: 18, pilao: 9, carroca: 20, fogueira: 13, cabana: 36, sambaqui: 26 };
function vira(dx, dy) { heroi.dir = Math.abs(dx) > Math.abs(dy) * .8 ? (dx > 0 ? 'dir' : 'esq') : dy > 0 ? 'baixo' : 'cima'; }
function andaAte(tf, x, y, dt) {
  const dx = x - S.x, dy = y - S.y, d = Math.hypot(dx, dy);
  if (d < 2) { tf.andando = 0; return true; }
  tf.andando = (tf.andando || 0) + dt;
  const v = (tf.corre ? 108 : tf.t === 'fugir' ? 50 : S.fome < 8 || S.sede < 8 || S.energia < 8 ? 34 : S.virose && tf.t !== 'moita' ? 46 : S.enjoo > 0 && tf.t !== 'moita' ? 54 : 64) * passo() * dt, p = Math.min(1, v / d);
  S.x += dx * p; S.y += dy * p;
  heroi.pose = 'andar'; vira(dx, dy);
  // Desvia de tronco e pedra; se enroscar por muito tempo, passa direto.
  if (tf.andando < 8) for (const n of [...nos.filter(existe), ...Object.keys(SOLIDO).filter(k => S.tem[k] && naBase(k)).map(k => ({ ...LUGAR[k], tipo: k })), { ...LUGAR.sambaqui, tipo: 'sambaqui' }]) {
    if (n === tf.no || n.tipo === 'capim' || NOS[n.tipo] && NOS[n.tipo].solto || n.tipo === tf.alvo) continue;
    const ax = S.x - n.x, ay = (S.y - n.y) * 1.6, r = SOLIDO[n.tipo] || NOS[n.tipo].raio, q = Math.hypot(ax, ay) || 1;
    if (q < r) { const lado = ax * dy - ay * dx > 0 ? 1 : -1; S.x = n.x + ax / q * r - ay / q * lado * v * .9; S.y = n.y + ay / q * r / 1.6 + ax / q * lado * v * .6; }
  }
  return false;
}
function trabalha(tf, dt, dura, pose, ferramenta) {
  heroi.pose = pose; heroi.ferramenta = ferramenta;
  if (UMA_VEZ.has(pose)) heroi.quadro = Math.min(POSES[pose].q - 1, Math.floor((tf.trab || 0) / dura * POSES[pose].q));
  tf.trab = (tf.trab || 0) + dt * ritmo(); progresso = tf.trab / dura;
  if (tf.trab < dura) return false;
  tf.trab = 0; progresso = null;
  return true;
}
// Refeição com começo, meio e fim: cada volta leva a comida à boca uma vez. A câmera chega perto pra ver.
function serve(tf, dt, dura, pose, k, voltas = 1) {
  if (!tf.perto && !calmo.matches) { tf.perto = true; focaEm(() => ({ x: S.x, y: S.y - 12, eu: true }), Math.min(4, dura * 2)); }
  const antes = Math.floor((tf.trab || 0) / dura * voltas * 6), fim = trabalha(tf, dt, dura, pose, k), q = fim ? voltas * 6 - 1 : Math.floor(tf.trab / dura * voltas * 6);
  heroi.ferramenta = pose === 'comer' ? `${k}:${q >= 3 ? 1 : 0}` : k; heroi.quadro = q % 6;
  if (q !== antes && q % 6 === 3) { if (pose === 'comer') { SOM.morde(); lascas(S.x + 2, S.y - 26, ['#e0433c', '#ffb09c', '#b8702c'], 5); } else { SOM.gole(); lascas(S.x, S.y - 24, ['#9fe0f0', '#e8fbf4'], 3); } }
  return fim;
}
// Fabricar e consertar: cada coisa tem o seu gesto. Só bate martelo no que se faz batendo.
function fabrica(tf, dt, dura) {
  const g = Oficina.gesto(tf.k), ponto = Math.min(3, Math.floor((tf.trab || 0) / dura * 4));
  if (g === 'mexer' && Math.random() < dt * 5) lascas(S.x + 20, S.y - 12, ['#fff', '#dff3f5'], 1);
  return trabalha(tf, dt * (amigo.mao ? 1.7 : 1), dura, g, g === 'assar' ? `${tf.k}:${ponto}` : g === 'cavar' && S.tem.enxada ? 'enxada' : 'martelo');
}
function lascas(x, y, cores, n = 6) { for (let i = 0; i < n; i++) particulas.push({ x, y, vx: (Math.random() - .5) * 60, vy: -30 - Math.random() * 40, v: .5, cor: sorteia(cores) }); }

const COMENTA = {
  algodao: ['Desfiei folha até a unha reclamar.', 'E a palmeira nem ficou careca.'],
  fruta: ['Estão madurinhas!', 'Essas parecem doces.', 'Só comi uma no caminho.', 'Peguei só as melhores. O resto fica pros bichos.', 'Meus dedos ficaram roxos de fruta.', 'Uma tava azeda. Eu fiz careta sozinho.'], madeira: ['Meus braços vão ficar fortes!', 'Madeira da boa!', 'Abri um espaço ali.', 'Essa deu trabalho.', 'Tem farpa no meu dedo. Deixa, já somos amigos.', 'Olha essa tora! Fui eu, viu?', 'Essa madeira tá mais pesada que a minha consciência.'],
  pedra: ['Ufa, como pesa!', 'Essa aqui tem cara de sapo.', 'Dura que nem minha cabeça.', 'Vitória! A pedra nem teve chance.', 'Escolhi as mais simpáticas.', 'Arranquei a pedra do chão. Peso de academia!', 'Olha o peso disso, voz!'], fibra: ['Dá pra trançar um monte de coisa.', 'Um belo maço de mato!', 'Cortei só dois dedos. Tô melhorando.', 'Tô com mato até na orelha.', 'Fibra da comprida, a boa!', 'Minhas mãos tão ardendo, mas veio bastante.'], minerio: ['Olha como brilha!', 'Isso vai virar ferro!'],
};
// Quantos golpes cada ferramenta aguenta. Quebrada, só volta a servir depois do conserto na estação.
const RESISTE = { machado: 45, picareta: 45, machadoP: 70, picaretaP: 70, machadoB: 110, picaretaB: 110, lanca: 22, lancaB: 80, arco: 40, arpao: 60, espada: 90, lancaG: 12 };
const estadoUso = k => S.uso[k] ?? 100, inteira = k => !!S.tem[k] && estadoUso(k) > 0;
const degraus = f => [f + 'B', f + 'P', f], melhor = f => degraus(f).find(inteira) || null;
const emUso = () => [...['machado', 'picareta'].map(f => degraus(f).find(k => S.tem[k])), aLanca(), 'arco', 'arpao', 'espada'].filter(k => k && S.tem[k]);
const aLanca = () => S.tem.lancaB ? 'lancaB' : 'lanca';
function gasta(k) {
  if (!k) return;
  S.uso[k] = Math.max(0, estadoUso(k) - 100 / RESISTE[k]);
  if (S.uso[k]) return;
  bip([300, 0, .08, 'sawtooth', .08], [140, .08, .2, 'sawtooth', .08]); lascas(S.x, S.y - 24, ['#8a5a33', '#c3cbc9'], 14);
  conversa(async () => { fala('heroi', `Ih, quebrou! ${RECEITAS[k].n[0].toUpperCase() + RECEITAS[k].n.slice(1)} agora só com conserto lá na estação.`, 'susto'); });
}
const custoReparo = k => Object.entries(RECEITAS[k].c).map(([r, c]) => [r, Math.ceil(c / 3)]);
const faltaReparo = k => custoReparo(k).map(([r, c]) => [r, c - S.inv[r]]).filter(([, f]) => f > 0);
function irReparar(k) {
  const falta = faltaReparo(k), peca = falta.find(([r]) => RECEITAS[r]), nome = RECEITAS[k].n;
  if (peca) return rumoA(peca[0], peca[0], peca[1]);
  if (!falta.length) return { txt: `Consertar ${nome}`, ordem: { t: 'reparar', k }, porque: estadoUso(k) ? `só tem ${Math.round(estadoUso(k))}% de resistência` : 'está quebrado' };
  const p = pegarVarios(falta, `pra consertar ${nome}`);
  return { ...p, txt: `Consertar ${nome}`, ordens: [...(p.ordens || [p.ordem]), { t: 'reparar', k }] };
}
const despeja = (n, x, y) => { S.agua = Math.min(TALHA_CHEIA, S.agua + n); if (S.agua >= TALHA_POUCA) S.avisouAgua = false; SOM.gole(); lascas(LUGAR.filtro.x, LUGAR.filtro.y - 40, ['#9fe0f0', '#fff'], 8); letreiros.push({ txt: `+${n}`, ic: 'agua', x, y: y - 44, v: 1.6 }); };
// Janelinha do baú: abre quando ele mexe lá dentro, destaca o que acabou de entrar e fecha sozinha.
let bauFecha = 0;
function mostraBau(antes) {
  if (document.hidden) return;
  const l = Object.keys(S.inv).filter(noBau).sort((a, b) => (antes ? (noBau(b) > (antes[b] || 0)) - (noBau(a) > (antes[a] || 0)) : 0) || noBau(b) - noBau(a)), slots = Math.max(8, Math.ceil(l.length / 4) * 4);
  $('bauIcone').replaceChildren(icone('bau')); $('bauPeso').textContent = l.length ? `${l.length} ${l.length > 1 ? 'tipos' : 'tipo'} de coisa` : 'vazio';
  const sobem = []; $('bauSlots').replaceChildren(...Array.from({ length: slots }, (_, i) => {
    const li = document.createElement('li'), r = l[i]; if (!r) return li;
    const n = document.createElement('b'), t = document.createElement('span'), de = antes ? antes[r] || 0 : noBau(r), ate = noBau(r); n.textContent = de; t.textContent = NOMES[r][ate > 1 ? 1 : 0];
    // O número sobe de um em um, um material depois do outro, com brilho.
    if (ate > de) { li.style.setProperty('--vez', `${i * .22}s`); li.className = 'entrou'; sobem.push([n, de, ate, i * 220]); }
    li.append(icone(r), n, t); return li;
  }));
  $('bauJanela').hidden = false; clearTimeout(bauFecha); bauFecha = setTimeout(() => { $('bauJanela').hidden = true; }, antes ? 4200 + sobem.length * 220 : 6000);
  const t0 = performance.now(), sobe = agora => { let falta = false; for (const [n, de, ate, espera] of sobem) { const p = Math.max(0, Math.min(1, (agora - t0 - espera) / 900)); n.textContent = Math.round(de + (ate - de) * p); if (p < 1) falta = true; } if (falta) requestAnimationFrame(sobe); };
  if (sobem.length) requestAnimationFrame(sobe);
}
const colheu = tf => ({ diz: `${tf.dupla ? varia('junto', ['A gente juntou', 'Nós dois pegamos', 'Eu e o Felício trouxemos']) : 'Peguei'} ${qtd(tf.r, tf.feito)}! ${tf.solto ? varia('fimsolto' + tf.r, COMENTA_SOLTO[tf.r]) : varia('fim' + tf.r, COMENTA[tf.r])}`, festa: tf.r, pose: 'feliz' });
const FAZ = {
  pegar(tf, dt) {
    if (!tf.sempre && tf.feito >= tf.n) return colheu(tf); // o Felício completou o que faltava
    // Farmando sem parar, ele se cuida sozinho e volta pro trabalho.
    if (tf.sempre && S.feliz < 15) { fila.unshift({ t: 'dancar', d: outraDanca(), auto: true }); return false; }
    if (tf.sempre && S.energia < 10) { fila.unshift({ t: 'dormir', auto: true }); return false; }
    if (tf.sempre && S.sede < 15) { fila.unshift({ t: 'beber', auto: true }); return false; }
    if (tf.sempre && S.fome < 15) { fila.unshift(comida() ? { t: 'comer', auto: true } : { t: 'pegar', r: 'fruta', n: 5, feito: 0, auto: true }); return false; }
    const dona = aPreguica(), sai = n => Math.hypot(n.x - dona.x, n.y - dona.y) > 105;
    if (!(dona.volta > 0) && !dona.some && relogio > fogeDela && Math.hypot(S.x - dona.x, S.y - dona.y) < 62 && !conversando && tf === fila[0]) {
      S.viuPreguica = true; fogeDela = relogio + 150; tf.no = null; vira(dona.x - S.x, dona.y - S.y); focaEm(() => dona, 2.4);
      conversa(() => fala('heroi', varia('preguicona', ['Sai pra lá, preguiçona! Se essas unhas pegam em mim, eu já era!', 'Tá bom, dona, essa aqui é sua. Eu acho outra mais longe. BEM mais longe.', 'Ela tá vindo. Devagar. Isso é muito pior! Tchau!', 'Calma, dona, eu já tava de saída. Olha só eu saindo.']), 'susto')); return false;
    }
    const medo = !(dona.volta > 0) && !dona.some;
    if (!tf.no || !tf.no.q) {
      tf.no = nos.filter(n => daNo(n, tf.r) && (tf.r === 'algodao' ? n.q : daPraPegar(n))).sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y)).sort((a, b) => medo ? sai(b) - sai(a) : (a === amigo.no) - (b === amigo.no))[0];
      if (!tf.no) {
        heroi.pose = 'parado'; if (!naUnha(tf.r)) return false;
        espalhaSoltos(); if (soltos(tf.r).length) return false;
        return tf.feito ? colheu(tf) : { diz: SEM_SOLTO[tf.r], pose: 'pensar' };
      }
      tf.lado = S.x < tf.no.x ? -1 : 1;
    }
    const n = tf.no, T = NOS[n.tipo];
    if (!andaAte(tf, n.x + tf.lado * (T.raio + 7), n.y + 1, dt)) return false;
    heroi.dir = tf.lado < 0 ? 'dir' : 'esq';
    const chao = NOS[n.tipo].solto; if (chao) tf.solto = true; const f = chao ? null : tf.r === 'madeira' ? melhor('machado') : tf.r === 'pedra' ? melhor('picareta') : null;
    const pose = f ? (tf.r === 'madeira' ? 'cortar' : 'minerar') : 'pegar';
    tf.bate = (tf.bate || 0) + dt;
    if (tf.bate > .42) { tf.bate = 0; if (!chao) n.treme = .2; if (f) SOM.bate(); else bip([260 + Math.random() * 80, 0, .05, 'triangle', .035]); if (f) lascas(n.x, n.y - 10, tf.r === 'madeira' ? ['#a06f45', '#dba869'] : ['#8f9c9f', '#c3cbc9'], 4); }
    if (!trabalha(tf, dt, chao ? .55 : tf.r === 'fruta' || tf.r === 'fibra' ? .8 : 1.25, pose, f)) return false;
    const ganho = (f ? { B: 4, P: 3 }[f.slice(-1)] || 2 : 1) + (f ? sobraFina(n, { B: 4, P: 3 }[f.slice(-1)] || 2) : 0);
    gasta(f);
    if (tf.r !== 'algodao') n.q--; if (chao) nos.splice(nos.indexOf(n), 1); else if (!n.q) { n.volta = T.volta; if (n.tipo !== 'arbusto') lascas(n.x, n.y - 8, ['#dba869', '#8cc152', '#c3cbc9'], 16); }
    S.inv[tf.r] += ganho; S.colhido[tf.r] = (S.colhido[tf.r] || 0) + ganho; tf.feito += ganho;
    S.energia = Math.max(0, S.energia - .1); alegra(-.15);
    SOM.pega(tf.r); solta(`+${ganho}`, tf.r); ganhaXp(1);
    if (tf.sempre && confereMissao()) conversa(() => fala('heroi', falaMissao(), 'feliz'));
    return tf.feito >= tf.n && colheu(tf);
  },
  fazer(tf, dt) {
    const R = RECEITAS[tf.k];
    if (!tf.pago) { const p = impede(tf.k, tf.n); if (p) return p; tf.pago = true; tf.resta = tf.n; if (NASCE.includes(tf.k) && !S.fez[tf.k] && !S.tem[tf.k]) aprendeu(tf.k); }
    const alvo = R.onde || (LUGAR[tf.k] ? tf.k : null), l = LUGAR[alvo];
    tf.alvo = alvo;
    if (tf.k === 'sal' && !tf.mar) {
      achaPraia(); if (!andaAte(tf, LUGAR_AMIGO.x, LUGAR_AMIGO.y + 5, dt)) return false;
      heroi.dir = 'baixo'; if (!trabalha(tf, dt, 2.2, 'pegar', 'cuia')) return false;
      SOM.gole(); lascas(S.x, S.y + 2, ['#9fe0f0', '#fff'], 8); tf.mar = true; tf.andando = 0;
    }
    // Na maré baixa a pedra aparece: arranca o marisco e já traz a alga do lado.
    if (tf.k === 'mariscada' && !tf.mar) {
      mare = 1; if (!andaAte(tf, ...naPedra(), dt)) return false;
      heroi.dir = 'dir'; if (!trabalha(tf, dt, 2.6, 'pegar')) return false;
      cataMarisco(); tf.mar = true; tf.andando = 0;
    }
    const lugar = LUGAR[tf.k] || l;
    if (!tf.pronta) {
    const campo = obraDe(tf.k), [ax, ay] = campo ? campo[0] : [l.x - (alvo === 'cabana' || alvo === 'horta' ? 40 : 30), l.y + 2];
    if (!andaAte(tf, ax, ay, dt)) return false;
    heroi.dir = campo ? campo[0][2] : 'dir'; if (campo) obraRoda(tf);
    if (POLIDAS.has(tf.k) && comecaMissao(S.viu.areia_riacho === undefined && 'areia_mar')) return false;
    if (tf.k === 'lasca' && comecaMissao(!viu('pedra_teimosa') ? 'pedra_teimosa' : S.fez.lasca && 'pedra_buraco')) return false;
    if (!fabrica(tf, dt, campo ? DURA_CAMPO : Oficina.dura(tf.k, tf.resta < tf.n))) { if (campo) return false; closeDe = { k: tf.k, p: progresso, x: l.x, y: l.y }; return false; }
    }
    // Montou na bancada, mas o lugar é outro: leva a peça pronta até lá.
    if (R.onde && lugar !== l) {
      if (!tf.pronta) { tf.pronta = true; tf.andando = 0; SOM.pega(); }
      tf.alvo = tf.k; tf.leva = tf.k; if (!andaAte(tf, lugar.x - 26, lugar.y + 3, dt)) return false;
      tf.leva = null; heroi.dir = 'dir';
    }
    if (GRANDES.has(tf.k) && !S.fez[tf.k]) {
      if (!tf.mostra) { tf.mostra = tf.pronta = true; CINE.toma('revela', 2.8, { im: [].concat(OBJ[tf.k] || ICONES[tf.k]).pop(), dois: temAmigo() }); }
      if (CINE.ativa) return false; tf.pronta = false;
    }
    if (LUGAR[tf.k] && !calmo.matches) focaEm(() => lugar, 2.2);
    // Só gasta o material quando termina: se mandar parar no meio, não perde nada.
    if (Object.entries(R.c).some(([r, c]) => S.inv[r] < c)) return impede(tf.k, 1);
    for (const [r, c] of Object.entries(R.c)) S.inv[r] -= c;
    if (R.repete) { S.inv[tf.k] += rende(tf.k); tf.saiu = (tf.saiu || 0) + rende(tf.k); solta(`+${rende(tf.k)}`, tf.k); } else S.tem[tf.k] = true;
    S.fez[tf.k] = (S.fez[tf.k] || 0) + 1; if (S.fez[tf.k] === 1) tf.novo = true;
    ganhaXp(R.repete ? 3 : 8); SOM.pronto(); lascas(lugar.x, lugar.y - 16, ['#ffd45c', '#fff', '#ff9b3d'], 14);
    tf.resta -= rende(tf.k); if (tf.resta > 0) return false;
    if (S.alvo && S.alvo.k === tf.k) { S.alvo = S.alvo.pai || null; if (!S.alvo) aberto = !auto; }
    return { diz: tf.novo && FEITO[tf.k] ? FEITO[tf.k] : tf.k === 'roupa' ? 'Finalmente vestido! Descanse em paz, tanguinha.' : `${rabugento() ? varia('fizRab', ['Pronto. Satisfeito?', 'Tá aí. Não precisa agradecer, você nunca agradece.', 'Fiz. Ficou bom, infelizmente.']) : varia('fiz', ['Eu que fiz!', 'Ficou melhor do que eu esperava.', 'Pode aplaudir, voz.', 'Obra-prima!', 'Nem doeu. Mentira, doeu.', 'Ficou torto só de um lado.', 'Minhas mãos merecem um descanso depois dessa.', 'Isso aqui devia ir pra um museu.', 'Nem eu acreditei que ia dar certo.'])} ${tf.saiu > 1 ? `Saíram ${qtd(tf.k, tf.saiu)}.` : `Olha só que ${R.n}!`}`, pose: rabugento() && tf.k !== 'roupa' ? 'falar' : 'feliz', festa: tf.k, cartao: CARTAO[tf.k] && (tf.novo || !R.repete) && { selo: 'Novo!', ic: tf.k, nome: R.n, txt: CARTAO[tf.k][0], efeitos: CARTAO[tf.k][1] } };
  },
  horta(tf, dt) {
    if (!S.tem.horta) return responde({ t: 'horta' });
    if (!andaAte(tf, LUGAR.horta.x + 32, LUGAR.horta.y - 8, dt)) return false;
    heroi.dir = 'esq';
    const H = S.horta;
    if (H.t >= 40) {
      if (!trabalha(tf, dt, 2, 'pegar')) return false;
      const da = daHorta(), raiz = da.mandioca && !S.viu.mandioca; if (raiz) S.viu.mandioca = S.tempo;
      H.t = -1; H.regada = false; S.colheitas++; ganhaXp(6); for (const [r, n] of Object.entries(da)) { S.inv[r] += n; solta(`+${n}`, r); } SOM.pega();
      return { diz: raiz ? 'Olha o tamanho dessa raiz! É mandioca, voz! Eu conheço isso!' : da.mandioca ? varia('colhe2', ['Colhi fruta e arranquei mandioca. Hoje a terra caprichou.', 'A terra trabalhou, e eu levo a fama. Combinado.', 'Enchi os braços! Cada raiz tem o tamanho do meu pé.', 'Plantei uma fruta e saiu tudo isso. Que negócio bom!']) : `Colhi ${da.fruta} frutinhas da horta! Já dá pra plantar de novo.`, pose: 'feliz', festa: 'fruta' };
    }
    if (H.t < 0) {
      if (!S.inv.fruta) return { diz: 'Plantar o quê, ar? Não tem nem uma frutinha pra semente.', menu: [{ txt: 'Buscar frutinha e plantar', ordens: [{ t: 'pegar', r: 'fruta', n: 1 }, { t: 'horta' }] }], pergunta: 'Busco a semente?' };
      // Primeiro abre a cova, depois põe a semente.
      if (!tf.cavou) { if (!trabalha(tf, dt, 1.7, 'cavar', S.tem.enxada ? 'enxada' : null)) return false; tf.cavou = true; }
      if (!trabalha(tf, dt, 1.3, 'pegar', 'semente')) return false;
      S.inv.fruta--; H.t = 0; H.regada = false; ganhaXp(3);
      return { diz: 'Plantei! Se eu regar, cresce no dobro da velocidade.', pose: 'feliz', festa: 'broto' };
    }
    if (!H.regada) {
      if (Math.random() < dt * 14) particulas.push({ x: LUGAR.horta.x + (Math.random() - .5) * 50, y: LUGAR.horta.y - 34, vx: 0, vy: 10, v: .5, cor: '#9fe0f0' });
      if (!trabalha(tf, dt, 2, 'regar')) return false;
      H.regada = true; ganhaXp(2);
      return { diz: 'Reguei tudinho! Cresce, plantinha!', pose: 'feliz', festa: 'broto' };
    }
    return { diz: `A horta está crescendo. Faltam uns ${Math.ceil(40 - H.t)} segundos.` };
  },
  explorar(tf, dt) {
    if (tf.i === undefined) tf.i = pontosExplorar.map((p, i) => i).filter(i => !S.achados.includes(i)).sort((a, b) => Math.hypot(pontosExplorar[a].x - S.x, pontosExplorar[a].y - S.y) - Math.hypot(pontosExplorar[b].x - S.x, pontosExplorar[b].y - S.y))[0];
    if (tf.i === undefined) return { diz: 'Já revirei tudo. Não tem mais pista nenhuma por aqui.' };
    const p = pontosExplorar[tf.i];
    if (!andaAte(tf, p.x - 18, p.y + 1, dt)) return false;
    heroi.dir = 'dir';
    if (!tf.viu) { tf.viu = true; focaEm(() => p, 2.4); }
    if (!trabalha(tf, dt, 2.2, 'pegar')) return false;
    S.achados.push(tf.i);
    const a = ACHADOS[tf.i];
    for (const [r, n] of Object.entries(a.da)) { S.inv[r] += n; solta(`+${n}`, r); }
    SOM.achou(); ganhaXp(8); alegra(4); lascas(p.x, p.y - 10, ['#ffd45c', '#fff'], 12);
    return { diz: a.txt, pose: 'susto', festa: 'lupa', cartao: { selo: `Pista ${S.achados.length} de ${ACHADOS.length}`, ic: a.img, nome: a.n, txt: a.txt, efeitos: [`Achou também ${lista(Object.entries(a.da).map(([r, n]) => qtd(r, n)))}`] } };
  },
  comer(tf, dt) {
    const r = tf.r || melhorPrato() || 'fruta';
    if (r === 'fruta' && S.inv.fruta && S.fome >= 59) return { diz: 'Frutinha de novo, não! Só com isso eu não me sustento. Eu preciso de carne!', pose: 'pensar' };
    if (!S.inv[r]) return responde({ t: 'comer', r: tf.r });
    if (S.tem.bau && S.inv[r] && !naMochila(r)) { if (!FAZ.noBau(tf, dt)) return false; S.bau[r] = Math.max(0, noBau(r) - 3); return false; }
    // A carne defumada mora pendurada na casinha: ele vai lá, abre e tira um pedaço.
    if (r === 'carneD' && S.tem.defumador && !tf.varal) { tf.alvo = 'defumador'; if (!andaAte(tf, LUGAR.defumador.x - 30, LUGAR.defumador.y + 6, dt)) return false; heroi.dir = 'dir'; if (!trabalha(tf, dt, 1.4, 'pegar')) return false; tf.varal = true; SOM.pega(); lascas(S.x + 14, S.y - 24, ['#d9dde0', '#aab6bd'], 6); return false; }
    if (!serve(tf, dt, r === 'fruta' ? 1.4 : 3.2, 'comer', r === 'carneD' ? 'carneA' : r, r === 'fruta' ? 1 : 2)) return false;
    S.inv[r]--; S.fome = r === 'fruta' ? Math.max(S.fome, Math.min(60, S.fome + PRATOS.fruta)) : Math.min(100, S.fome + PRATOS[r]); alegra(r === 'fruta' ? 1 : r === 'ica' ? 14 : 6); if (r === 'caldo') S.sede = Math.min(100, S.sede + 30); if (['peixeA', 'carneA', 'carneD'].includes(r)) S.refeicoes++; if (r === 'mariscada') bemDoMar(); if (S.inv.sal > 2 && (r === 'peixeA' || r === 'carneA')) { S.inv.sal--; alegra(5); letreiros.push({ txt: 'Com sal!', x: S.x, y: S.y - 54, v: 1.2 }); } letreiros.push({ txt: 'Nhac!', x: S.x, y: S.y - 42, v: 1 });
    return (S.fome > 80 || !(tf.r ? S.inv[r] : comida()) || (r === 'fruta' && S.fome >= 59)) && (S.fome > 80 ? { diz: sorteia(['Uau! Barriga cheia!', 'Que delícia! Tô cheinho!', 'Opa, escapou um arroto. Que comida boa!']), pose: 'feliz', festa: r, som: 'cheia' } : { diz: S.fome >= 59 && r === 'fruta' ? 'Enganou a barriga. Mas só com frutinha eu não me alimento. Eu preciso de carne!' : 'Hum, comi tudo que tinha. Cabia mais um pouquinho.' });
  },
  // Corta tudo dentro de um quadrado e deixa o lugar livre de vez.
  limpar(tf, dt) {
    const serve = n => daPraPegar(n) && n.tipo !== 'arbusto' && n.tipo !== 'ferro';
    if (!tf.area) {
      let nota = -99;
      for (const c of nos.filter(serve)) {
        const n = nos.filter(o => serve(o) && Math.abs(o.x - c.x) < 62 && Math.abs(o.y - c.y) < 54).length, v = n - Math.hypot(c.x - BASE.x, c.y - BASE.y) / 70 - Math.hypot(c.x - S.x, c.y - S.y) / 160;
        if (v > nota) { nota = v; tf.area = [c.x, c.y]; }
      }
      if (!tf.area) return { diz: 'Não tem mais nada pra limpar por aqui.' };
      tf.alvos = nos.filter(o => serve(o) && Math.abs(o.x - tf.area[0]) < 62 && Math.abs(o.y - tf.area[1]) < 54); tf.total = tf.alvos.length; tf.feitos = 0; tf.antes = { ...S.inv };
    }
    if (S.sede < 15) { fila.unshift({ t: 'beber', auto: true }); return false; }
    if (S.fome < 15 && comida()) { fila.unshift({ t: 'comer', auto: true }); return false; }
    if (S.energia < 8) { fila.unshift({ t: 'dormir', auto: true }); return false; }
    if (tf.sub && !tf.sub.no.q) { tf.alvos = tf.alvos.filter(o => o !== tf.sub.no); tf.sub = null; tf.feitos++; }
    if (!tf.sub) {
      const no = tf.alvos.filter(serve).sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0];
      if (!no) {
        S.limpas.push(tf.area); ganhaXp(10);
        const g = MATERIAIS.map(r => [r, S.inv[r] - tf.antes[r]]).filter(([, n]) => n > 0);
        return { diz: `Área limpa! Juntei ${lista(g.map(([r, n]) => qtd(r, n)))}. Dá pra construir aqui.`, pose: 'feliz', festa: 'machado' };
      }
      tf.sub = { t: 'pegar', r: NOS[no.tipo].r, n: Infinity, feito: 0, no, lado: S.x < no.x ? -1 : 1 };
    }
    FAZ.pegar(tf.sub, dt); tf.no = tf.sub.no; tf.andando = tf.sub.andando;
    return false;
  },
  reparar(tf, dt) {
    if (!S.tem.bancada) return responde({ t: 'fazer', k: 'bancada', n: 1 });
    if (quebrou('bancada')) return responde({ t: 'arrumar', k: 'bancada' });
    if (faltaReparo(tf.k).length) return responde({ t: 'reparar', k: tf.k });
    tf.alvo = 'bancada';
    if (!andaAte(tf, LUGAR.bancada.x - 30, LUGAR.bancada.y + 2, dt)) return false;
    heroi.dir = 'dir';
    if (!fabrica(tf, dt, 4)) { closeDe = { k: tf.k, p: progresso, conserto: true }; return false; }
    custoReparo(tf.k).forEach(([r, c]) => S.inv[r] -= c); S.uso[tf.k] = 100; ganhaXp(3);
    return { diz: `Consertei! ${RECEITAS[tf.k].n[0].toUpperCase() + RECEITAS[tf.k].n.slice(1)} com 100% de resistência.`, pose: 'feliz', festa: tf.k };
  },
  noBau(tf, dt) { tf.alvo = 'bau'; if (!andaAte(tf, LUGAR.bau.x - 24, LUGAR.bau.y + 2, dt)) return false; heroi.dir = 'dir'; if (!tf.abriu) { tf.abriu = true; mostraBau(); } return trabalha(tf, dt, 1.4, 'pegar'); },
  guardar(tf, dt) {
    if (!S.tem.bau) return responde({ t: 'guardar' });
    if (!FAZ.noBau(tf, dt)) return false;
    const kg = carga(), antes = { ...S.bau }; MATERIAIS.forEach(r => S.bau[r] = S.inv[r]);
    let sobra = S.tem.mochila ? 8 : 4; ['carneD', ...Object.keys(PRATOS).filter(r => r !== 'carneD')].forEach(r => { const fica = Math.min(sobra, S.inv[r]); sobra -= fica; S.bau[r] = S.inv[r] - fica; }); ['peixe', 'carne'].forEach(r => S.bau[r] = S.inv[r]);
    mostraBau(antes);
    return { diz: `Guardei ${kg - carga()} kg no baú. Tô leve de novo!`, pose: 'feliz', festa: 'bau' };
  },
  mover(tf, dt) {
    if (!S.tem.bau) return responde({ t: 'mover' });
    if (!FAZ.noBau(tf, dt)) return false;
    const antes = { ...S.bau }; S.bau[tf.r] = tf.para === 'bau' ? S.inv[tf.r] : 0; mostraBau(antes);
    return { diz: tf.para === 'bau' ? `Guardei: ${NOMES[tf.r][1]}.` : `Peguei: ${NOMES[tf.r][1]}.` };
  },
  preparar(tf, dt) {
    if (!S.tem.bau) return responde({ t: 'preparar' });
    if (!FAZ.noBau(tf, dt)) return false;
    MATERIAIS.concat('peixe', 'carne').forEach(r => S.bau[r] = S.inv[r]);
    let falta = S.tem.mochila ? 8 : 4; const leva = [S.tem.arco ? 'o arco' : S.tem.lanca && 'a lança'].filter(Boolean);
    ['carneD', ...Object.keys(PRATOS).filter(r => r !== 'carneD')].forEach(r => { const n = Math.min(falta, S.inv[r]); falta -= n; S.bau[r] = S.inv[r] - n; if (n) leva.push(qtd(r, n)); });
    S.bau.elixir = 0; if (S.inv.elixir) leva.push(qtd('elixir', S.inv.elixir)); if (S.inv.agua) leva.push(qtd('agua', S.inv.agua));
    return { diz: leva.length ? `Estou levando ${lista(leva)}. Pronto pra expedição!` : 'Não tenho nada pra levar, mas vou assim mesmo!', pose: 'feliz', festa: 'mochila' };
  },
  curar(tf, dt) {
    if (!S.inv.elixir) return responde({ t: 'curar' });
    if (!serve(tf, dt, 2.2, 'beber', 'elixir')) return false;
    S.inv.elixir--; if (ferido()) S.ferido = Math.min(S.ferido, S.tempo + DIA * .5); S.vida = Math.min(100, S.vida + 60); SOM.gole();
    return { diz: 'Que gosto horrível! Mas já me sinto melhor.', pose: 'vergonha', festa: 'elixir' };
  },
  soro(tf, dt) {
    if (!S.inv.soro) return responde({ t: 'soro' });
    if (!serve(tf, dt, 4.5, 'beber', 'soro', 3)) return false;
    S.inv.soro--; S.sede = Math.min(100, S.sede + 40); S.vida = Math.min(100, S.vida + 20); S.energia = Math.min(100, S.energia + 20); SOM.gole();
    if (!S.virose) return { diz: 'Docinho e salgado ao mesmo tempo. Que coisa estranha!', pose: 'feliz' };
    S.virose = 0; S.enjoo = 0; S.cru = 0; S.diaCru = null; S.incuba = 0; alegra(30); aprendeu('filtro');
    return { diz: 'Ufa! Minha barriga parou de brigar comigo.', pose: 'feliz', festa: 'soro', cena: S.tem.filtro || S.viroses > 1 ? [] : CENAS.curou };
  },
  // Virose não espera: ele larga tudo e corre pro arbusto mais perto.
  moita(tf, dt) {
    if (!tf.no) { tf.no = nos.filter(n => n.tipo === 'arbusto').sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0]; tf.lado = S.x < tf.no.x ? -1 : 1; }
    if (!andaAte(tf, tf.no.x + tf.lado * 3, tf.no.y - 5, dt)) return false;
    if (!tf.disse) { tf.disse = true; fala('heroi', !S.aulas.moita ? 'Não olha, voz! NÃO OLHA!' : varia('moita', ['Não olha, voz! NÃO OLHA!', 'De novo?! Vira pra lá, voz!', 'Ai... Finge que você não tá vendo.'])); poseConversa = null; S.aulas.moita = true; }
    heroi.dir = 'baixo'; tf.t0 = (tf.t0 || 0) + dt; heroi.pose = 'vergonha'; tf.no.treme = Math.max(tf.no.treme, .1);
    return tf.t0 > 3.2 && { diz: '' };
  },
  // Balde do rio, fervura na fogueira e pote. O Felício faz a mesma viagem ao mesmo tempo (veja ajudaNaAgua).
  encher(tf, dt) {
    if (S.agua >= TALHA_CHEIA) return { diz: varia('encheu', ENCHEU), pose: 'feliz', festa: 'agua' };
    if (tf.y === undefined) tf.y = Math.max(300, beiraLivre(S.y));
    if (!tf.pegou) { if (!andaAte(tf, rioX(tf.y) - 14, tf.y, dt)) return false; heroi.dir = 'dir'; if (!trabalha(tf, dt, 1.4, 'pegar', 'cuia')) return false; SOM.gole(); S.achouRio = true; tf.pegou = true; tf.andando = 0; }
    if (!tf.ferveu) { if (!andaAte(tf, LUGAR.fogueira.x - 34, LUGAR.fogueira.y + 4, dt)) return false; heroi.dir = 'dir'; if (!trabalha(tf, dt, 2.4, 'mexer', 'agua')) return false; tf.ferveu = true; tf.andando = 0; }
    if (!andaAte(tf, LUGAR.filtro.x + 26, LUGAR.filtro.y - 6, dt)) return false;
    heroi.dir = 'esq'; if (!trabalha(tf, dt, 1.4, 'regar')) return false;
    despeja(6, S.x, S.y); tf.pegou = tf.ferveu = false; tf.andando = 0;
    return false;
  },
  beber(tf, dt) {
    if (S.tem.talha && S.agua >= 1) {
      if (!andaAte(tf, LUGAR.filtro.x + 24, LUGAR.filtro.y - 6, dt)) return false;
      heroi.dir = 'esq'; if (!serve(tf, dt, 2, 'beber', 'cuia')) return false;
      S.agua--; S.sede = 100; if (S.tem.cabaca && S.agua > 4 && S.inv.agua < 4) { S.inv.agua = 4; S.agua--; } SOM.gole();
      return { diz: poucas('talha', ['Fresquinha! Barro é a melhor geladeira que eu já tive.', 'Água limpa a três passos da cama. Isso é luxo.']), pose: 'feliz', festa: 'agua' };
    }
    if (S.inv.agua && S.sede < 85) {
      if (!serve(tf, dt, 1.8, 'beber', 'agua')) return false;
      S.inv.agua--; S.sede = Math.min(100, S.sede + 40); SOM.gole();
      return S.sede >= 85 && { diz: poucas('goleCabaca', ['Aah, água da cabaça. Que invenção boa!']), pose: 'feliz', festa: 'agua' };
    }
    // Com a roda girando a água já chega no filtro: ninguém precisa ir até o rio.
    if (S.roda && !tf.busca && S.tem.filtro && S.tem.fogueira) tf.busca = true;
    if (tf.busca) { // com filtro: a água vem do rio e ferve do lado da fogueira
      if (!tf.coou) {
        if (!andaAte(tf, LUGAR.filtro.x + 24, LUGAR.filtro.y - 8, dt)) return false;
        heroi.dir = 'esq'; if (!trabalha(tf, dt, 2, 'regar')) return false;
        tf.coou = true; tf.andando = 0;
      }
      if (!tf.ferveu) {
        if (!andaAte(tf, LUGAR.fogueira.x - 34, LUGAR.fogueira.y + 4, dt)) return false;
        heroi.dir = 'dir'; if (Math.random() < dt * 9) lascas(S.x + 14, S.y - 10, ['#fff', '#dff3f5'], 1);
        if (!trabalha(tf, dt, 3, S.tem.panela ? 'mexer' : 'ferver', 'agua')) return false;
        tf.ferveu = true;
      }
      if (!serve(tf, dt, 2.4, 'beber', 'cuia')) return false;
      S.sede = 100; if (S.tem.cabaca) S.inv.agua = 4; SOM.gole();
      if (!S.aulas.ferveu) { S.aulas.ferveu = true; return { diz: S.tem.panela ? 'Olha as bolhas! Hoje o prato do dia é ÁGUA.' : 'Pedra quente dentro da água... e ela FERVEU! Sem panela!', pose: 'susto', festa: 'agua', cena: CENAS.ferveu }; }
      return { diz: poucas('limpa', ['Água limpinha! Minha barriga agradece.', 'Filtrada e fervida. Agora eu sou chique.', 'Demora mais, mas não me manda pra moita.']), pose: 'feliz', festa: 'agua' };
    }
    if (tf.y === undefined) tf.y = beiraLivre(S.y);
    if (!andaAte(tf, rioX(tf.y) - 14, tf.y, dt)) return false;
    heroi.dir = 'dir';
    if (S.tem.filtro && S.tem.fogueira) { if (!trabalha(tf, dt, 1.4, 'pegar', 'cuia')) return false; SOM.gole(); S.achouRio = true; S.idasRio++; tf.busca = true; tf.andando = 0; return false; }
    if (!serve(tf, dt, 3.4, 'beber', 'mao', 2)) return false;
    // Nos primeiros dias a água só parece boa. O enjoo vem depois de ele insistir.
    S.cru++; S.idasRio++; if (S.diaCru === null) S.diaCru = S.tempo; const pesou = S.tem.panela && S.tempo - S.diaCru > DIA * 1.4;
    if (pesou) S.enjoo = 45; S.sede = 100; if (S.tem.cabaca) S.inv.agua = 4;
    if (S.achouRio) return { diz: S.tem.cabaca && !pesou ? poucas('enche', ['Matei a sede e enchi a cabaça!']) : !pesou ? poucas('boa', ['Essa água do rio é uma beleza. Bebo direto, nem precisa de copo!', 'Lá vim eu de novo até o rio. Isso cansa, viu?']) : varia('crua', ['Matei a sede! Mas essa água desceu dando cambalhota.', 'Aah! Geladinha... Ué, por que minha barriga roncou?', 'Refrescou. Só que agora eu tô meio enjoado.', 'A sede foi embora e chegou o enjoo. Que troca, hein?']), pose: pesou ? 'pensar' : 'feliz', festa: 'agua' };
    S.achouRio = true; ganhaXp(5);
    return { diz: 'Água doce! Achei um riozinho! Agora eu não morro de sede.', pose: 'feliz', festa: 'agua', cartao: { selo: 'Descoberta!', ic: 'agua', nome: 'Riozinho', txt: 'Água doce que vem de dentro da neblina.', efeitos: ['Mata a sede toda vez que ele beber', 'Tem peixe aqui'] } };
  },
  pescar(tf, dt) {
    if (tf.dupla && tf.feito >= tf.n) return { diz: `Com o Felício ajudando, deu ${qtd('peixe', tf.feito)}! Hoje tem banquete!`, pose: 'feliz', festa: 'peixe' };
    const usa = inteira('arpao') ? 'arpao' : melhor('lanca'), pega = usa === 'arpao' ? 2 : 1;
    if (!usa) return responde({ t: 'pescar', n: 1 });
    if (tf.y === undefined) tf.y = beiraLivre(S.y);
    if (!andaAte(tf, rioX(tf.y) - 14, tf.y, dt)) return false;
    heroi.dir = 'dir';
    // Espera quieto o peixe chegar perto e só então espeta.
    tf.mira = (tf.mira || 0) + dt;
    if (tf.mira < 1.3) { heroi.pose = 'espreitar'; heroi.ferramenta = usa; return false; }
    if (!trabalha(tf, dt, .7, 'fincar', usa)) return false;
    tf.mira = 0; gasta(usa); S.energia = Math.max(0, S.energia - .12); lascas(S.x + 14, S.y - 2, ['#9fe0f0', '#fff'], 10);
    if (Math.random() > (usa === 'arpao' ? .92 : usa === 'lancaB' ? .8 : .7)) { SOM.gole(); letreiros.push({ txt: 'Escapou!', x: S.x, y: S.y - 42, v: 1.2 }); return false; }
    S.inv.peixe += pega; tf.feito += pega; ganhaXp(3); SOM.pega('fruta'); solta(`+${pega}`, 'peixe');
    return tf.feito >= tf.n && { diz: `Peguei ${tf.feito > 1 ? `${tf.feito} peixes` : 'um peixe'} com ${usa === 'arpao' ? 'o arpão' : 'a lança'}! ${S.tem.fogueira ? 'Hoje tem peixe assado!' : 'Mas cru eu não como. Tá pensando que eu sou o quê, um urso?'}`, pose: 'feliz', festa: 'peixe' };
  },
  cacar(tf, dt) {
    if (tiro) { heroi.quadro = POSES[heroi.pose].q - 1; return false; }
    const arma = inteira('arco') ? 'arco' : melhor('lanca');
    if (!tf.acertou && !arma) return responde({ t: 'cacar', n: 1 });
    if (!tf.bicho || tf.bicho.volta > 0) tf.bicho = bichos.filter(b => b.carne && !(b.volta > 0)).sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0];
    if (!tf.bicho) { heroi.pose = 'olhar'; return false; }
    const b = tf.bicho, longe = arma === 'arco' ? 90 : 46;
    if (tf.acertou) { // foi buscar
      if (!andaAte(tf, b.x, b.y, dt)) return false;
      if (!trabalha(tf, dt, .8, 'pegar')) return false;
      const faca = S.tem.facaB ? 1 : 0; b.volta = 60; S.inv.carne += b.carne + faca; S.inv.couro += 1 + faca; S.cacadas++; ganhaXp(6); SOM.pega('fruta'); solta(`+${b.carne + faca}`, 'carne');
      return { diz: `${b.k === 'capivara' ? 'Uma capivara! Dá comida pra dias.' : 'Peguei uma cutia!'} Nada vai ser desperdiçado.`, pose: 'feliz', festa: 'carne' };
    }
    if (Math.hypot(b.x - S.x, (b.y - S.y) * 1.5) > longe + 6) { if (!tf.lado) tf.lado = S.x < b.x ? -1 : 1; tf.andando = 0; andaAte(tf, b.x + tf.lado * longe, b.y, dt); return false; }
    vira(b.x - S.x, 0);
    if (!tf.viu && !calmo.matches) { tf.viu = true; focaEm(() => tf.bicho, 1.6); }
    if (!trabalha(tf, dt, arma === 'arco' ? .9 : .6, arma === 'arco' ? 'atirar' : 'lancar', arma)) return false;
    const acerta = Math.random() < (arma === 'arco' ? .85 : arma === 'lancaB' ? .8 : .6); gasta(arma); S.energia = Math.max(0, S.energia - .16); SOM.bate();
    tiro = { x: S.x, y: S.y - 20, tx: b.x + (acerta ? 0 : 14), ty: b.y - 6, t: 0, fim: () => {
      if (acerta) { tf.acertou = true; b.caido = true; tf.andando = 0; }
      else { b.foge = 1.1; b.lado = Math.sign(b.x - S.x) || 1; tf.lado = 0; letreiros.push({ txt: 'Errou!', x: S.x, y: S.y - 42, v: 1.2 }); }
    } };
    return false;
  },
  covo(tf, dt) {
    if (!S.tem.armadilha) return responde({ t: 'covo' });
    if (!andaAte(tf, LUGAR.armadilha.x - 20, LUGAR.armadilha.y, dt)) return false;
    if (!trabalha(tf, dt, 1.4, 'pegar')) return false;
    const n = S.covo.n; S.covo = { t: 0, n: 0 }; S.inv.peixe += n; if (n) { solta(`+${n}`, 'peixe'); ganhaXp(3); }
    return n ? { diz: `Tinha ${n > 1 ? `${n} peixes` : 'um peixe'} na armadilha${varia('covo', [', e eu nem precisei pescar!', '! Sorte minha, azar deles.', '! Essa cesta trabalha mais que eu.', '. O almoço veio sozinho!'])}`, pose: 'feliz', festa: 'peixe' } : { diz: 'Ainda não caiu nenhum peixe aqui.' };
  },
  // Bicho grande não se enfrenta: corre pra perto do fogo.
  fugir(tf, dt) {
    if (!andaAte(tf, LUGAR.fogueira.x - 24, LUGAR.fogueira.y + 4, dt)) return false;
    return { diz: '' };
  },
  dormir(tf, dt) {
    tf.alvo = 'cabana';
    // Na cabaninha não tem dentro: ele deita embaixo das folhas.
    if (S.tem.abrigo && !S.tem.cabana && !tf.deitou) { if (!andaAte(tf, LUGAR.abrigo.x + 1, LUGAR.abrigo.y + 1, dt)) return false; tf.deitou = true; S.x = LUGAR.abrigo.x; S.y = LUGAR.abrigo.y + 2; }
    if (S.tem.cabana && !tf.dentro) {
      if (!andaAte(tf, LUGAR.cabana.x, LUGAR.cabana.y + 6, dt)) return false;
      tf.dentro = true; bip([160, 0, .12, 'triangle', .1], [120, .1, .14, 'triangle', .1]);
    }
    tf.f = (tf.f || 0) + dt;
    if (tf.dentro && tf.f < 2.6) { heroi.pose = 'andar'; return false; }
    // De noite ele só levanta com o sol; de dia é cochilo, e acaba logo.
    if (tf.noite === undefined) { tf.noite = hora() >= 17 || hora() < 4.5; tf.acorda = 5.1 + Math.random() * .8; tf.desde = S.tempo; tf.e0 = S.energia; }
    heroi.pose = 'dormir';
    if (tf.dentro && tf.f > 3.6 && tf.noite && S.gente.felicio && !tf.papo) { tf.papo = true; if (!viu('amigo_obrigado')) { S.viu.amigo_obrigado = S.tempo; conversa(() => cenaGente('amigo_obrigado')); } else if (S.amigoNoite !== dia() && Math.random() < .4) conversa(() => cenaGente('junto_dormir')); }
    const falta = tf.noite ? ((tf.acorda - tf.desde % DIA / DIA * 24 + 24) % 24) / 24 * DIA : DIA * .1, q = Math.min(1, (S.tempo - tf.desde) / falta);
    S.energia = Math.max(S.energia, tf.e0 + ((tf.noite ? 100 : Math.max(60, tf.e0 + 20)) - tf.e0) * q); S.energia = Math.min(100, S.energia); progresso = q;
    if (q < 1 || tf.f < 5.2) return false;
    alegra(tf.noite ? (S.tem.cabana ? 18 : S.tem.abrigo ? 14 : 10) : 3);
    if (tf.dentro) S.y = LUGAR.cabana.y + 14;
    if (!tf.noite) return { diz: varia('cochilo', ['Um cochilo e pronto. Tô novo... quase.', 'Fechei o olho um minutinho. Foi um minutinho, né?']), pose: 'feliz' };
    // O bom dia vem antes de tudo: antes do sonho e antes de voltar pro serviço.
    acordouEm = relogio; if (adiadas.length) { fila.push(...adiadas); adiadas = []; retoma = true; }
    const antes = bomDia();
    if (!temSonho()) return { antes, diz: varia('acordou', S.tem.cabana ? ['Aah, dormi que nem uma pedra!', 'Acordei junto com o sol. Que chique!', 'Uaaah! Só faltou o café.'] : S.tem.abrigo ? ['Dormi torto, mas dormi no seco. Luxo!', 'Tem uma folha na minha boca.', 'A cabaninha não caiu! Eu tinha apostado que caía.'] : ['Ai, minhas costas. O chão não é cama.', 'Acordei com uma formiga no nariz.', 'O sol nasceu na minha cara. Tá bom, levantei!']), pose: S.tem.cabana ? 'feliz' : 'vergonha', festa: 'lua' };
    const m = SONHOS[S.sonhos++]; S.ultimoSonho = S.tempo;
    return { antes, diz: m.txt, pose: 'pensar', festa: 'lua', cartao: { selo: `Sonho ${S.sonhos} de ${SONHOS.length}`, ic: 'lua', nome: m.n, txt: m.txt, efeitos: [] } };
  },
  fogo(tf, dt) {
    if (!tf.chegou) { if (!andaAte(tf, ...naFogueira(), dt)) return false; tf.chegou = true; }
    heroi.dir = 'dir'; if (!trabalha(tf, dt, 8, 'pensar')) return false;
    alegra(6);
    return { diz: varia('fogo', RITMO.fogo) };
  },
  dancar(tf, dt) {
    if (!tf.palco) { tf.palco = lugarAberto(); tf.andando = 0; }
    if (!tf.chegou) { if (!andaAte(tf, tf.palco[0], tf.palco[1], dt)) return false; tf.chegou = true; focaEm(() => ({ x: S.x, y: S.y - 18, eu: true }), 6); }
    heroi.dir = 'baixo';
    const D = DANCAS[tf.d], passo = Math.floor((tf.trab || 0) * 4);
    if (passo !== tf.passo) {
      tf.passo = passo; const f = D.tom[passo % D.tom.length];
      if (f) bip([f, 0, .13, 'triangle', .07]);
      if (passo % 2) letreiros.push({ txt: '♪', x: S.x + (passo % 4 > 1 ? 16 : -22), y: S.y - 34, v: 1 });
    }
    if (!trabalha(tf, dt, 5 * ritmo(), tf.d)) return false;
    const nova = S.ultimaDanca !== tf.d;
    S.ultimaDanca = tf.d; S.energia = Math.max(0, S.energia - 3); alegra(nova ? 25 : 10);
    return { diz: nova ? sorteia(['Uhul! Agora sim, tô animado!', 'Essa é das boas!', 'Se tivesse música de verdade, ninguém me segurava!']) : 'Boa! Mas na próxima quero uma dança diferente.', pose: 'feliz' };
  },
  // Só notas da pentatônica: em qualquer ordem elas combinam, então cada vez sai uma música.
  tocar(tf, dt) {
    if (!S.tem.flauta) return responde({ t: 'tocar' });
    if (!tf.palco2) { tf.palco2 = lugarAberto(); tf.andando = 0; tf.nota = 2; }
    if (!tf.chegou) { if (!andaAte(tf, ...tf.palco2, dt)) return false; tf.chegou = true; focaEm(() => ({ x: S.x, y: S.y - 18, eu: true }), 6); }
    heroi.dir = 'baixo'; const tempo = Math.floor((tf.trab || 0) * 2.6);
    if (tempo !== tf.tempo) { tf.tempo = tempo; tf.nota = Math.max(0, Math.min(6, tf.nota + sorteia([-2, -1, -1, 1, 1, 2]))); if (tempo % 8 !== 7) { bip([[523, 587, 659, 784, 880, 1047, 1175][tf.nota], 0, .3, 'sine', .07]); letreiros.push({ txt: '♪', x: S.x + (tempo % 2 ? 16 : -22), y: S.y - 34, v: 1 }); } }
    if (!trabalha(tf, dt, 6 * ritmo(), 'tocar')) return false;
    alegra(35); S.energia = Math.max(0, S.energia - 1);
    return { diz: varia('tocou', ['Fiuuu! Essa até o vento parou pra ouvir.', 'Toquei, e ninguém jogou pedra. Já é sucesso.', 'Errei três notas. Ninguém percebeu, né, voz?', 'Olha, voz! Já sai música, e não só vento.', 'Essa eu inventei agora. Dá pra perceber?', 'Acho que o passarinho respondeu. Ou reclamou.', 'Fiquei sem ar no final. Mas foi um final bonito.']), pose: 'feliz' };
  },
  passear(tf, dt) {
    while (!tf.x) { const x = 60 + Math.random() * (L - 120), y = NEBLINA + 30 + Math.random() * (A - NEBLINA - 60); if (altura(x, y) > .08) { tf.x = x; tf.y = y; } }
    if (!andaAte(tf, tf.x, tf.y, dt)) return false;
    if (!trabalha(tf, dt, 1.2, 'pegar')) return false;
    ganhaXp(2);
    if (Math.random() < .3) return { diz: 'Não achei nada, mas a vista é bonita.' };
    const r = sorteia(['fruta', 'madeira', 'pedra', 'fibra']), n = 2 + Math.floor(Math.random() * 3);
    S.inv[r] += n; solta(`+${n}`, r); SOM.achou();
    return { diz: `Olha! Achei ${qtd(r, n)} pelo caminho.`, pose: 'feliz', festa: r };
  },
  ir(tf, dt) {
    const p = { base: [BASE.x - 10, BASE.y + 26], neblina: [400, NEBLINA + 12], praia: [384, 412] }[tf.lugar];
    return andaAte(tf, p[0], p[1], dt) && { diz: { base: 'Lar, doce lar.', neblina: 'Não enxergo nada lá dentro. E parece que alguém está respirando...', praia: 'Foi aqui que eu acordei.' }[tf.lugar] };
  },
  banho(tf, dt) {
    if (!tf.y) { tf.y = 404; while (altura(384, tf.y) > -.05) tf.y++; }
    if (!tf.limpo) {
      if (!andaAte(tf, 384, tf.y, dt)) return false;
      if (Math.random() < dt * 16) lascas(S.x + (Math.random() - .5) * 20, S.y - 6, ['#e8fbf4', '#7fd6d0'], 2);
      if (!trabalha(tf, dt, 4, 'banho')) return false;
      tf.limpo = true; tf.andando = 0;
    }
    if (!andaAte(tf, 384, 414, dt)) return false; // comemora na areia, não em cima da água
    S.energia = Math.min(100, S.energia + 12); alegra(12);
    return { diz: 'Que água boa! Me deu um gás.', pose: 'feliz', festa: 'onda' };
  },
};

// Sem vida ele não morre: acorda na base, fraco e sem saber quem o trouxe.
function desmaia() {
  fila.length = 0; onca = null; calmaria = 120; S.vida = 40; S.sede = Math.max(S.sede, 45); S.fome = Math.max(S.fome, 35); S.x = BASE.x; S.y = BASE.y + 30; heroi.pose = 'parado';
  if (pulaFala) pulaFala();
  conversa(() => fala('heroi', 'Eu apaguei... Mas quem me trouxe pra cá? Foi você, voz?', 'susto'));
}
// Falas em sequência, uma esperando a outra.
// Viagem: sai pela beira do mapa, anda até lá, trabalha e volta. Na primeira vez a história acontece no caminho.
// O caminho que a manada abriu encurta a Outra Margem.
const daTrilha = tf => S.trilha && tf.k === 'margem' ? 4 / 3 : 1;
const IDA = 9, VOLTA = 7, naAgua = tf => tf.dois && tf.anda * 64 < 344, longe = () => !!(fila[0] && fila[0].longe);
FAZ.expedicao = (tf, dt) => {
  const E = EXPED[tf.k], nova = !S.viagens[tf.k], quanto = rendeViagem(E), conta = (qual, fn) => conversa(fn || (() => cena(CENAS[`${tf.k}_${qual}`])));
  if (tf.k === 'margem') tf.dois = true; else if (tf.par === undefined) tf.par = ajuda();
  const junto = tf.dois || tf.par;
  if (!tf.longe) {
    if (S.virose) return { diz: 'Viajar assim? Eu não passo nem da primeira moita!', pose: 'vergonha' };
    if (S.enjoo > 0) { // ninguém sai de casa com a barriga roncando
      if (!tf.disse) { tf.disse = true; S.enjoo = Math.min(S.enjoo, 6); fala('heroi', 'Peraí. Deixa a minha barriga sossegar primeiro.', 'vergonha'); }
      heroi.dir = 'baixo'; heroi.pose = 'vergonha'; return false;
    }
    if (!temPra(E)) return responde({ t: 'expedicao', k: tf.k });
    if (hora() >= 17 || hora() < 5) { fila.unshift({ t: 'dormir', auto: true }); return false; }
    if (S.sede < 55) { fila.unshift({ t: 'beber', auto: true }); return false; }
    if (S.fome < 45 && comida()) { fila.unshift({ t: 'comer', auto: true }); return false; }
    if (junto && !tf.falou) { // espera o amigo chegar perto antes de combinar
      amigo.ir = { x: S.x + 28, y: S.y + 2 }; heroi.pose = 'parado'; heroi.dir = amigo.x > S.x ? 'dir' : 'esq';
      if (Math.hypot(amigo.x - amigo.ir.x, amigo.y - amigo.ir.y) > 5 && (tf.chama = (tf.chama || 0) + dt) < 9) return false;
    }
    if (nova && !tf.falou) { tf.falou = true; conta('vai', tf.dois ? () => cenaGente('exped_margem_prepara') : null); return false; }
    tf.falou = true; if (junto) amigo.ir = { x: S.x - 24, y: S.y + 3 };
    if (!andaAte(tf, E.x, E.y, dt)) return false;
    tf.longe = true; tf.anda = 0; tf.volta = 0; perigo = null; if (junto) amigo.ir = null;
  }
  if (!tf.chegou) {
    if (fazPerigo(tf, dt)) return false;
    // Depois da luta ninguém segue viagem: os dois voltam do lugar onde estão.
    if (tf.corta) { tf.chegou = true; tf.feito = Infinity; tf.volta = VOLTA * (1 - tf.anda / IDA); return false; }
    // A fala pode esperar a vez: a canoa espera junto, senão eles conversam sobre o rio já em terra.
    if (tf.papo) { heroi.dir = 'dir'; return false; }
    heroi.pose = 'andar'; heroi.dir = 'dir'; tf.anda += dt * (naAgua(tf) ? 1 : passo()) * daTrilha(tf); progresso = tf.anda / IDA;
    // Na água, cada parte da conversa tem a sua hora.
    if (tf.dois) for (const [m, quando, fala] of [[.7, nova, () => cenaGente('area_margem', 0, 2)], [2.6, nova, async () => { tf.enche = true; await cenaGente('exped_margem_aperto'); tf.enche = false; }], [2, S.viagens.margem === 1 && !viu('corpo_mar'), () => { S.viu.corpo_mar = S.tempo; return cenaGente('corpo_mar'); }]]) if (quando && tf.anda >= m && !(tf.parte || (tf.parte = {}))[m]) { tf.parte[m] = tf.papo = 1; conversa(fala).then(() => { tf.papo = 0; }); return false; }
    if (tf.anda < IDA) return false;
    tf.anda = IDA; tf.chegou = true; heroi.pose = 'parado';
    if (nova) conta('la', tf.k === 'gruta' ? async () => { await cena(CENAS.gruta_la.slice(0, 2)); tf.apagou = true; await cena(CENAS.gruta_la.slice(2)); tf.apagou = false; } : tf.dois ? () => cenaGente('area_margem', 2) : null);
    return false;
  }
  if (tf.feito < quanto) {
    const f = E.com === 'picareta' ? melhor('picareta') : null, corta = tf.dois ? melhor('machado') : null, leva = quanto / E.q * 2;
    heroi.dir = 'dir'; tf.bate = (tf.bate || 0) + dt;
    if (tf.bate > .42) { tf.bate = 0; if (E.com || tf.dois) { SOM.bate(); lascas(S.x + 20, S.y - 14, tf.dois ? ['#d4e88a', '#9cbf4a'] : tf.k === 'gruta' ? ['#5fbf8a', '#aab6bd'] : ['#a9a39b', '#b8683f'], 4); } else { SOM.gole(); lascas(S.x + 8, S.y - 4, ['#9fe0f0', '#fff'], 4); } }
    if (!trabalha(tf, dt, tf.par ? 1.1 : 1.5, f ? 'minerar' : corta ? 'cortar' : E.com ? 'cavar' : 'pegar', f || corta)) return false;
    if (f || corta) gasta(f || corta);
    tf.feito += leva; S.inv[E.r] += leva; solta(`+${leva}`, E.r); SOM.pega('pedra'); ganhaXp(3);
    return false;
  }
  heroi.pose = 'andar'; heroi.dir = 'esq'; tf.volta += dt * (tf.dois ? 1 : passo()) * daTrilha(tf); tf.anda = Math.max(0, IDA * (1 - tf.volta / VOLTA)); progresso = null;
  if (tf.volta < VOLTA) return false;
  if (junto) Object.assign(amigo, { x: S.x - 34, y: S.y + 3 });
  tf.longe = false; if (tf.corta) return { diz: '' };
  S.viagens[tf.k] = (S.viagens[tf.k] || 0) + 1; alegra(8); ganhaXp(nova ? 12 : 4);
  return { diz: nova ? 'Casa! Nunca fiquei tão feliz de ver essa areia.' : varia('voltei', [`Cheguei! Trouxe ${qtd(E.r, quanto)}.`, `Voltei inteiro e com ${qtd(E.r, quanto)}. Pode contar.`, 'Voltei! A base ficou me esperando quietinha.', 'Cheguei com as pernas moles e as mãos cheias.', 'Já conheço cada pedra desse caminho. Umas duas até me cumprimentam.', 'Missão cumprida! Agora me deixa sentar um minutinho.']), pose: 'feliz', festa: E.r, cena: nova ? tf.dois ? CENAS_GENTE.exped_margem_volta[0] : CENAS[`${tf.k}_volta`] : null, cartao: nova && { selo: 'Lugar novo!', ic: E.r, nome: E.n, txt: E.txt, efeitos: [`Trouxe ${qtd(E.r, quanto)}`] } };
};
FAZ.encena = encena; FAZ.arrumar = arrumar;
const cena = async l => { for (const [q, x, pose] of l) await fala(q, x, pose); };
// Ele não pediu pra estar ali. Doente ou muito zangado, cobra a voz, e ela dá um jeito.
let queixa = 30;
function cobraVoz(dt) {
  const mal = S.virose ? 'doente' : S.feliz < 20 ? 'zangado' : null;
  if (!mal || conversando || pendente || quemFala || fechaCartao || onca || longe() || heroi.pose === 'dormir' || fila[0] && ['moita', 'encena', 'soro', 'fugir', 'dormir'].includes(fila[0].t) || (queixa -= dt) > 0) return;
  queixa = S.virose ? 9 : 150; const l = Object.keys(CENAS).filter(k => k.startsWith(mal));
  conversa(async () => { await cena(CENAS[varia(mal, l)]); alegra(S.virose ? 2 : 8); });
}
function adoece() {
  S.virose = 1; S.incuba = 0; S.moita = 0; S.viroses++; alegra(-15); queixa = 3;
  // Dor de barriga não espera missão nenhuma: o que ele ia fazer fica pra depois de curado.
  fila.length = 0; if (S.alvo) { S.alvo = null; fechaFicha(); }
  fila.unshift({ t: 'moita', auto: true });
  conversa(() => cena(S.viroses > 1 ? CENAS.recaida : CENAS.virose));
}
let contaSolto = 0;
// Com pouca comida ou pouca água a vida escorre: quanto mais vazia a barra, mais rápido. As duas juntas somam, e a sede pesa mais.
// As primeiras vezes que mudam a vida deles ganham uma página só delas.
const GRANDES = new Set(['fogueira', 'cabana', 'fornoMetal', 'bronze', 'roupaC', 'espada']);
const FRACO = 25, fraqueza = () => Math.max(0, FRACO - S.sede) / FRACO * .45 + Math.max(0, FRACO - S.fome) / FRACO * .25;
function atualiza(dt) {
  if (mare && !(fila[0] && (fila[0].k === 'mariscada' || /^mar_/.test(fila[0].id)) || naTela({ x: naPedra()[0], y: naPedra()[1] }))) mare = 0;
  if ((contaSolto -= dt) < 0) { contaSolto = 1; espalhaSoltos(); }
  closeDe = null;
  // Na luta grande a tela é deles: os quadrinhos somem e só fica a decisão.
  if (!flores && typeof naLuta === 'function') document.body.classList.toggle('cenario', naLuta() || CINE.ativa || !!(fila[0] && fila[0].palco && !fila[0].k || typeof perigo !== 'undefined' && perigo && (perigo.pagina || perigo.choque))); document.body.classList.toggle('pagina', CINE.ativa || !!(fila[0] && ['olhos', 'baixo', 'cai'].includes(fila[0].palco)) || !!(typeof perigo !== 'undefined' && perigo && (perigo.pagina || perigo.impacto || perigo.choque || perigo.breu)));
  heroi.t += dt; relogio += dt;
  if (trofeu && (trofeu.t += dt) > trofeu.dura) trofeu = null;
  for (const n of nos) { n.treme = Math.max(0, n.treme - dt); if (!n.q && (n.volta -= dt) <= 0) { if (n.tipo === 'arbusto') n.q = NOS.arbusto.max; else renasce(n); } }
  for (const p of particulas) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; p.v -= dt; }
  for (const l of letreiros) { l.y -= 16 * dt; l.v -= dt; }
  [particulas, letreiros].forEach(l => { for (let i = l.length; i--;) if (l[i].v <= 0) l.splice(i, 1); });
  if (emIntro) return;
  passaTempo(dt); mexeBichos(dt); mexeTemporal(dt);
  if (S.horta.t >= 0) S.horta.t += S.horta.regada ? dt : dt / 2;
  S.fome = Math.max(0, S.fome - dt * .1);
  // Três dias de jogo sem beber secam a barra inteira.
  const sedeAntes = S.sede; S.sede = Math.max(0, S.sede - dt * 100 / (1.15 * DIA) * (S.virose ? 1.5 : 1));
  if (sedeAntes >= 25 && S.sede < 25) conversa(async () => { fala('heroi', 'Voz, é sério: eu vou secar aqui!'); });
  S.vida = Math.max(0, Math.min(ferido() ? Math.max(70, S.vida) : 100, S.vida + dt * (S.virose || fraqueza() ? -(S.virose ? .15 : 0) - fraqueza() : S.fome > 30 && S.sede > 30 ? (heroi.pose === 'dormir' ? S.reliquias[2] ? 4 : 2 : .12) : 0)));
  if (!S.vida) desmaia();
  if (S.enjoo > 0) { S.enjoo -= dt; S.energia = Math.max(0, S.energia - dt * .1); }
  if (S.virose) {
    S.energia = Math.max(0, S.energia - dt * .12);
    if ((S.moita += dt) > 50 && !longe() && !conversando && !fila.some(f => ['moita', 'fugir', 'dormir', 'soro'].includes(f.t))) { S.moita = 0; fila.unshift({ t: 'moita', auto: true }); }
    // Só adoece quem já tem panela: sem vasilha não dá pra ferver o soro.
  } else if (!S.tem.filtro && S.tem.panela && S.cru >= 2 && S.tempo - (S.diaCru || 0) > DIA * 2.2 && (S.incuba += dt) > DIA * .4 && !(fila[0] && fila[0].t === 'encena') && !conversando && !quemFala && !pendente && !fechaCartao && !onca && !longe() && heroi.pose !== 'dormir') adoece();
  if (faltaAgua() && !S.avisouAgua && !conversando && !quemFala && !pendente && !fechaCartao && !longe() && heroi.pose !== 'dormir' && !(fila[0] && fila[0].t === 'encena')) { S.avisouAgua = true; conversa(() => fala('voce', varia('poucaAgua', POUCA_AGUA))); }
  if (S.tem.armadilha && S.covo.n < 3 && (S.covo.t += dt) > 70) S.covo = { t: 0, n: S.covo.n + 1 };
  if (tiro && (tiro.t += dt * 3.5) >= 1) { const f = tiro.fim; tiro = null; f(); }
  // O cansaço segue o sol: acorda inteiro e lá pelas 8 da noite já está caindo de sono.
  if (heroi.pose !== 'dormir') { S.energia = Math.max(0, S.energia - dt * (S.reliquias[2] ? 100 : 120) / DIA); alegra(-dt * (S.presa ? .85 : 1) * (.02 + .14 * S.feliz / 100 + (S.fome < 25 ? .15 : 0) + (S.sede < 25 ? .15 : 0) + (S.energia < 20 ? .1 : 0) + (S.virose ? 1 : 0))); }
  passoDoDia();
  passoHistoria(); cobraVoz(dt); vontadePropria(dt);
  if (conversando) { if (heroi.dir === 'cima') heroi.dir = 'baixo'; return; } // ninguém conversa de costas
  // Acabou a conversa, acabou a pose dela: senão ele trabalha pulando de alegria ou mexendo a boca.
  if (!emIntro) poseConversa = null;
  progresso = null; heroi.ferramenta = null; heroi.quadro = null;
  if (!fila.length) { heroi.pose = 'parado'; if (heroi.dir === 'cima') heroi.dir = 'baixo'; return; }
  const fim = FAZ[fila[0].t](fila[0], dt);
  if (!fim) return;
  if (fila.shift().auto && !fim.antes) return;
  if (!fim.diz && !fim.cartao && !fim.antes && !fim.cena && !fim.ficha && !fim.menu) { if (fim.festa) comemora(fim.festa); if (!fila.length) abreMenu('raiz'); return salva(); }
  const missao = confereMissao();
  const pronto = alvoPronto(), convite = pronto ? pergunta(S.alvo.k, S.alvo.n) : '', alvo = S.alvo;
  if (fim.festa) comemora(fim.festa, fim.som || (fim.cartao ? 'novo' : 'viva'));
  if (fim.ficha) { fila.length = 0; mostraFicha(fim.ficha.k, fim.ficha.n, fim.ficha.pai); conversa(() => fala('heroi', fim.diz)); }
  else if (fim.menu) { fila.length = 0; abreMenu(fim.menu, fim.pergunta); conversa(() => fala('heroi', fim.diz)); }
  else if (!fila.length || missao || fim.pose || pronto) {
    if (!fila.length) abreMenu('raiz');
    conversa(async () => {
      if (fim.antes) await fala('heroi', fim.antes, 'feliz');
      if (fim.cartao) { await mostraCartao(fim.cartao, fim.diz, fim.pose); if (pronto && S.alvo === alvo) await fala('heroi', convite); }
      else { const f = fala('heroi', fim.diz + (pronto && S.alvo === alvo ? ' ' + convite : ''), fim.pose); if (!fila.length || missao || pronto || fim.antes) await f; }
      if (fim.cena) await cena(fim.cena);
      if (missao && !pronto) await fala('heroi', falaMissao());
    });
  }
  salva();
}

/* ================= DESENHO NA TELA ================= */
const tela = $('tela'), ctx = tela.getContext('2d');
let esc = 3, vw = 0, vh = 0, relogio = 0, cam = { x: S.x, y: S.y };
function mede() {
  const W = innerWidth, H = innerHeight;
  esc = Math.max(2, Math.min(5, Math.round(Math.min(W, H * 1.2) / 205)));
  vw = Math.ceil(W / esc); vh = Math.ceil(H / esc);
  tela.width = vw; tela.height = vh; tela.style.width = vw * esc + 'px'; tela.style.height = vh * esc + 'px';
  ctx.imageSmoothingEnabled = false;
}
// O herói fica na área livre entre o topo e as barras de baixo, quase no meio, com espaço pro balão.
const area = { alto: 0, livre: 0, meio: 0, esq: 0 };
function medeArea() {
  const p = $('painel').getBoundingClientRect(), tem = !$('painel').hidden, H = innerHeight;
  area.alto = $('hud').hidden ? 0 : $('estado').getBoundingClientRect().bottom;
  // Celular deitado: a ficha fica à esquerda e ele vai pro espaço ao lado dela.
  area.esq = H <= 520 && !$('ficha').hidden ? $('ficha').getBoundingClientRect().right : 0;
  const lista = $('opcoes').getBoundingClientRect(), beira = Math.min(lista.width ? lista.left : p.right - 52, $('quanto').hidden ? Infinity : $('quanto').getBoundingClientRect().left);
  const largo = tem && beira > 420;
  area.livre = largo ? beira : innerWidth;
  // Tela estreita: ele fica no meio, embaixo das bolinhas; se a lista descer até ele, vai pro lado.
  area.meio = area.esq ? (area.esq + area.livre) / 2 : largo ? beira / 2 : tem && aberto && p.bottom > centroLivre() - 30 * esc ? Math.max(70, beira / 2) : innerWidth / 2;
}
function centroLivre() {
  // Deitado, as barras ficam no canto esquerdo e não tapam ele; em pé, contam como espaço ocupado.
  const barras = innerHeight <= 520 ? 0 : $('rodape').offsetHeight + 8, h = innerHeight - area.alto - barras;
  if (!$('inicio').hidden) return innerHeight * .3;
  return $('hud').hidden ? innerHeight * .5 : area.alto + h * .54;
}
// Balão sempre logo acima da cabeça, sem subir em cima do topo da tela nem sair pelos lados.
function poeBalao(el, x, cabeca) {
  if (el.hidden) return;
  const w = el.offsetWidth, h = el.offsetHeight, bx = Math.max(area.esq + 8, Math.min(area.livre - w - 8, x - w / 2));
  el.style.transform = `translate(${bx}px, ${Math.max(area.alto + 4, cabeca - h - 10)}px)`;
  el.style.setProperty('--ponta', `${x - bx}px`);
}

const lente = criaTela(1, 1);
// Amplia o que já foi pintado em volta de um ponto da tela.
function aproxima(z, x, y) {
  if (lente.width !== vw || lente.height !== vh) { lente.width = vw; lente.height = vh; }
  lente.getContext('2d').drawImage(tela, 0, 0); ctx.drawImage(lente, x - x / z, y - y / z, vw / z, vh / z, 0, 0, vw, vh);
}
const BRUMA = Array.from({ length: 10 }, (_, k) => `rgba(226,238,236,${Math.min(.97, k / 9)})`); let ondaA = new Float64Array(0), ondaB = ondaA;
function pinta() {
  if (!$('hud').hidden) $('painel').style.setProperty('--topo', Math.round($('estado').getBoundingClientRect().bottom + 10) + 'px');
  $('painel').style.setProperty('--pe', Math.round(10 + $('rodape').offsetHeight) + 'px');
  $('calendario').style.top = Math.round($('blocoMissao').getBoundingClientRect().bottom + 8) + 'px';
  medeArea(); marcaRolagem();
  const F = foco && relogio < foco.ate && !closeDe && foco.onde(); if (!F) foco = null;
  const alvoY = (F ? F.y - 6 : S.y - 18) - (centroLivre() / esc - vh / 2), alvoX = (F ? F.x : S.x) - (fila[0] && fila[0].palco ? 26 : 0) + (innerWidth / 2 - area.meio) / esc;
  aperto += ((F ? F.z || 1.9 : 1) - aperto) * .09; if (!F && aperto < 1.02) aperto = 1;
  cam.x += (alvoX - cam.x) * .12; cam.y += (alvoY - cam.y) * .12;
  const ox = Math.round(vw / 2 - cam.x), oy = Math.round(vh / 2 - cam.y);
  ctx.fillStyle = '#1b7f90'; ctx.fillRect(0, 0, vw, vh);
  ctx.fillStyle = '#48a6ad';
  for (let j = Math.floor(-oy / 22) - 1; j < (vh - oy) / 22 + 1; j++) for (let i = Math.floor(-ox / 38) - 1; i < (vw - ox) / 38 + 1; i++) {
    const h = hash(i, j), a = Math.sin(relogio * 1.2 + h * 9);
    if (a > .1) ctx.fillRect(Math.round(i * 38 + h * 30 + ox), Math.round(j * 22 + hash(j, i) * 16 + oy), Math.round(4 + a * 5), 1);
  }
  ctx.drawImage(chao, ox, oy);
  ctx.drawImage(espumas[Math.floor((Math.sin(relogio * 1.1) + 1) * 1.49)], ox, oy);

  const sombra = (x, y, w) => { ctx.fillStyle = 'rgba(25,45,35,.24)'; ctx.fillRect(Math.round(x - w / 2) + ox, Math.round(y) - 1 + oy, w, 3); ctx.fillRect(Math.round(x - w / 2) + 2 + ox, Math.round(y) - 2 + oy, w - 4, 5); };
  pintaChaoGalpao(ox, oy);
  const cena = [];
  const poe = (img, x, y, w, base = 3) => cena.push({ y, f: () => { if (w) sombra(x, y, w); ctx.drawImage(img, Math.round(x - img.width / 2) + ox, Math.round(y - img.height + base) + oy); } });
  for (const n of nos) {
    if (!existe(n) || fila[0] && fila[0].esconde === n) continue;
    const x = n.x + (n.treme ? Math.round(Math.sin(n.treme * 60)) : 0), cheio = n.q > 0;
    if (n.tipo === 'arbusto') { if (n.q) n.chato = false; poe(n.chato ? OBJ.arbustoChato : OBJ.arbusto[n.q], x, n.y, 24); }
    else if (n.tipo === 'arvore' || n.tipo === 'palmeira') {
      // Árvore na frente do personagem fica transparente, pra ele nunca sumir.
      const tapa = cheio && !(fila[0] && fila[0].no === n && !fila[0].andando) && n.y > S.y && n.y - S.y < 58 && Math.abs(n.x - S.x) < 32;
      const img = !cheio ? OBJ.toco : fina(n) ? OBJ.vara[3] : OBJ[n.tipo], w = !cheio || n.tipo === 'palmeira' || fina(n) ? 14 : 26;
      cena.push({ y: n.y, f: () => { sombra(x, n.y, w); if (tapa) ctx.globalAlpha = .4; ctx.drawImage(img, Math.round(x - img.width / 2) + ox, Math.round(n.y - img.height + 3) + oy); ctx.globalAlpha = 1; } });
    }
    else if (n.tipo === 'capim') poe(cheio ? OBJ.capim : OBJ.capimCortado, x, n.y, 0);
    else if (NOS[n.tipo].solto) poe(OBJ[n.tipo], x, n.y, 0);
    else poe(cheio ? OBJ[n.tipo] : OBJ.pedrinha, x, n.y, cheio ? 24 : 0);
  }
  if (fila[0] && fila[0].t === 'limpar' && fila[0].area) {
    const [ax, ay] = fila[0].area; ctx.fillStyle = '#ffe58a';
    for (let i = 0; i < 144; i += 8) { const p = (i + relogio * 10) % 144 - 72; ctx.fillRect(Math.round(ax + p) + ox, ay - 64 + oy, 4, 2); ctx.fillRect(Math.round(ax - p) + ox, ay + 62 + oy, 4, 2); }
    for (let i = 0; i < 126; i += 8) { const p = (i + relogio * 10) % 126 - 63; ctx.fillRect(ax + 72 + ox, Math.round(ay + p) + oy, 2, 4); ctx.fillRect(ax - 74 + ox, Math.round(ay - p) + oy, 2, 4); }
  }
  // Sombras de peixe no rio, e a lança ou a flecha voando.
  for (let i = 0; i < 9; i++) { const y = 130 + (hash(i, 40) * 250 + relogio * (4 + i % 3 * 3)) % 250; ctx.fillStyle = 'rgba(20,70,90,.5)'; ctx.fillRect(Math.round(rioX(y) + Math.sin(relogio + i) * 3) + ox, Math.round(y) + oy, 2, 5); }
  if (S.tem.armadilha) poe(OBJ.armadilha, LUGAR.armadilha.x, LUGAR.armadilha.y, 0);
  if (tiro) cena.push({ y: 999, f: () => { const { x, y, tx, ty, t: p } = tiro, d = Math.hypot(tx - x, ty - y) || 1, px = x + (tx - x) * p, py = y + (ty - y) * p - Math.sin(p * Math.PI) * 10; for (let i = 0; i < 16; i++) { ctx.fillStyle = i > 13 ? '#c3cbc9' : '#8a5a33'; ctx.fillRect(Math.round(px + (tx - x) / d * i) + ox, Math.round(py + (ty - y) / d * i) + oy, 2, 2); } } });
  if (onca) cena.push({ y: onca.y, f: () => { sombra(onca.x, onca.y, 28); ctx.save(); ctx.translate(Math.round(onca.x) + ox, Math.round(onca.y) - 19 + oy + Math.floor(relogio * 8) % 2); ctx.scale(onca.vai ? -onca.lado : onca.lado, 1); ctx.drawImage(BICHO.onca, -19, 0); ctx.restore(); } });
  for (const b of bichos.filter(b => !(b.volta > 0) && !b.some)) { const im = BICHO[b.k]; cena.push({ y: b.y, f: () => { sombra(b.x, b.y, im.width - 8); ctx.save(); ctx.translate(Math.round(b.x) + ox, Math.round(b.y - im.height + 3) + oy + (b.anda ? Math.floor(relogio * 5) % 2 : 0)); ctx.scale(b.lado, b.caido ? -1 : 1); if (b.caido) ctx.translate(0, -im.height); ctx.drawImage(im, -im.width >> 1, 0); ctx.restore(); } }); }
  const Q = f => Math.floor(relogio * 7) % f;
  // O que o temporal estragou aparece estragado; o que está sendo carregado sai do chão.
  const base = (k, im, w) => naBase(k) && poe(quebrou(k) ? QUEBRADO[k] : im, LUGAR[k].x + balanca(k), LUGAR[k].y, w, levando === k ? -4 : 3);
  if (S.tem.bau) base('bau', fila[0] && fila[0].abriu ? OBJ.bauAberto : OBJ.bau, 26);
  pintaRoda(cena, sombra, ox, oy);
  for (const k of ['tear', 'pilao', 'carroca']) if (S.tem[k] && !(k === 'carroca' && longe() && !fila[0].dois)) base(k, OBJ[k], OBJ[k].width - 6);
  poe(OBJ.sambaqui[S.sambaqui ? 1 : 0], LUGAR.sambaqui.x, LUGAR.sambaqui.y, 0);
  if (mare) poe(OBJ.pedraMar[mare - 1], naPedra()[0] + 24, naPedra()[1] + 1, 0);
  if (fila[0] && fila[0].boia) poe(OBJ.cabacaMar, naPedra()[0] + 14, naPedra()[1] + 13 + Math.round(Math.sin(relogio * 2)), 0);
  if (S.tem.canoa) poe(OBJ.canoa, LUGAR.canoa.x, LUGAR.canoa.y + Math.round(Math.sin(relogio * 1.6)), 0);
  if (S.tem.bancada) base('bancada', OBJ.bancada, 40);
  if (S.tem.defumador) base('defumador', OBJ.defumador[S.varal === 1 || S.varal === 2 ? S.varal : S.inv.carneD ? 1 : 0], 40);
  for (const f of ['fornoBarro', 'fornoMetal']) if (S.tem[f]) base(f, OBJ[f][Q(2)], 32);
  if (S.tem.talha) {
    poe(OBJ.talha, LUGAR.filtro.x, LUGAR.filtro.y, 24);
    // O medidor: o barro molhado fica escuro até onde tem água, e pisca quando está no fim.
    cena.push({ y: LUGAR.filtro.y + .1, f: () => { const x = LUGAR.filtro.x + 13 + ox, y = LUGAR.filtro.y - 5 + oy, h = Math.round(22 * S.agua / TALHA_CHEIA), pouca = faltaAgua(); ctx.fillStyle = CONTORNO_CSS; ctx.fillRect(x, y - 24, 6, 26); ctx.fillStyle = '#e8cf94'; ctx.fillRect(x + 1, y - 23, 4, 24); ctx.fillStyle = pouca ? relogio % 1 < .5 ? '#e0433c' : '#ff9b3d' : '#4aa8d8'; ctx.fillRect(x + 1, y + 1 - Math.max(2, h), 4, Math.max(2, h)); } });
  } else if (S.tem.filtro) poe(OBJ.filtro, LUGAR.filtro.x, LUGAR.filtro.y, 18);
  if (S.tem.fogueira) base('fogueira', OBJ.fogueira[Q(3)], 24);
  if (S.tem.abrigo && !S.tem.cabana) poe(OBJ.abrigo, LUGAR.abrigo.x, LUGAR.abrigo.y, 46);
  if (S.tem.cabana) poe(OBJ.cabana, LUGAR.cabana.x, LUGAR.cabana.y, 54);
  if (S.tem.horta) { const o = OBJ.horta[estagioHorta()], l = LUGAR.horta; cena.push({ y: l.y - 30, f: () => ctx.drawImage(o, l.x - 31 + ox, l.y - 32 + oy) }); }
  pontosExplorar.forEach((p, i) => {
    const im = ACHADOS[i].img;
    poe(OBJ[im === 'bau' && achou(i) ? 'bauAberto' : im], p.x, p.y, im === 'pegadas' ? 0 : 20);
    if (!achou(i)) cena.push({ y: 9999, f: () => { const y = p.y - OBJ[im].height - 6 + Math.round(Math.sin(relogio * 4)) + oy, x = p.x + ox; ctx.fillStyle = CONTORNO_CSS; ctx.fillRect(x - 3, y - 7, 6, 13); ctx.fillStyle = '#ffd45c'; ctx.fillRect(x - 1, y - 5, 2, 6); ctx.fillRect(x - 1, y + 2, 2, 2); } });
  });

  poeNaCena(cena, sombra, ox, oy); poeGalpao(cena, ox, oy);
  const pose = poseBoca(poseConversa || heroi.pose, 'heroi'), P = POSES[pose];
  const q = quadroHeroi(pose, pose === heroi.pose && heroi.quadro != null ? heroi.quadro : quadroBoca(pose, 'heroi', Math.floor(heroi.t * P.v) % P.q), heroi.dir, vesteDele(), heroi.ferramenta);
  if (fila[0] && fila[0].leva) cena.push({ y: S.y + .2, f: () => { const im = [].concat(OBJ[fila[0].leva])[0], e = 30 / Math.max(im.width, im.height), w = Math.round(im.width * e), h = Math.round(im.height * e); ctx.drawImage(im, Math.round(S.x - w / 2) + ox, Math.round(S.y - 46 - h + Math.sin(relogio * 9)) + oy, w, h); } });
  cena.push({ y: S.y + .1, f: () => { if (pose !== 'banho') sombra(S.x, S.y, pose === 'dormir' ? 34 : 16); ctx.drawImage(q, Math.round(S.x - q.width / 2) + ox, Math.round(S.y - (pose === 'dormir' ? 35 : 48)) + oy); if (S.colar && ['parado', 'andar', 'falar', 'feliz', 'pensar', 'susto'].includes(pose) && heroi.dir !== 'cima') { const cx = Math.round(S.x) + ox + (heroi.dir === 'dir' ? 3 : heroi.dir === 'esq' ? -4 : -1), cy = Math.round(S.y) + oy - 15; ctx.fillStyle = '#8a5a33'; ctx.fillRect(cx - 3, cy, 9, 1); ctx.fillStyle = '#fff6e0'; ctx.fillRect(cx, cy + 1, 3, 4); ctx.fillStyle = '#d8ccb0'; ctx.fillRect(cx + 1, cy + 5, 1, 1); } if (ferido() && !['dormir', 'banho'].includes(pose)) pintaPano(Math.round(S.x) + ox, Math.round(S.y) + oy, (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }); if (relogio < empunha && S.tem.espada) ctx.drawImage(ICONES.espada, Math.round(S.x) + ox + 7, Math.round(S.y) + oy - 52, 24, 24); } });
  cena.sort((a, b) => a.y - b.y).forEach(o => o.f());

  // Neblina do norte: quanto mais pra cima, mais fechada.
  // A ondulação só depende da coluna: calcula uma vez por quadro. Vizinhos da mesma cor saem num retângulo só.
  const fimNeblina = Math.min(vh, NEBLINA + 14 + oy);
  if (fimNeblina > 0) {
    const n = Math.ceil(vw / 6); if (ondaA.length < n) { ondaA = new Float64Array(n); ondaB = new Float64Array(n); }
    for (let i = 0; i < n; i++) { const mx = i * 6 - ox; ondaA[i] = Math.sin(mx / 23 + relogio * .5) * 7; ondaB[i] = Math.sin(mx / 9 - relogio * .3) * 3; }
    for (let y = 0; y < fimNeblina; y += 2) {
      const my = y - oy; let cor = 0, de = 0;
      for (let i = 0; i <= n; i++) {
        const a = i < n ? (NEBLINA - my + ondaA[i] + ondaB[i]) / 46 : 0, k = a > .06 ? Math.min(9, Math.round(a * 9)) : 0;
        if (k === cor) continue;
        if (cor) { ctx.fillStyle = BRUMA[cor]; ctx.fillRect(de * 6, y, (i - de) * 6, 2); }
        cor = k; de = i;
      }
    }
  }
  const voo = relogio % 26 * 60 - 60;
  if (!emIntro && !noite()) ctx.drawImage(BICHO.arara[Math.floor(relogio * 6) % 2], Math.round(voo + ox), Math.round(230 + Math.sin(relogio) * 12 + oy));
  pintaClima(ox, oy); if (temporal.forca) pintaTemporal(ox, oy);
  const naCasa = fila[0] && fila[0].dentro;
  amigo.tela = heroi.tela = null;
  if (longe()) (fila[0].palco && !fila[0].k ? pintaCaca : pintaViagem)(Math.round(S.x) + ox, Math.round(S.y) + oy, fila[0]);
  if (naCasa) pintaQuarto(Math.round(S.x) + ox, Math.round(S.y) + oy, fila[0]);
  if (flores) pintaFlores(Math.round(S.x) + ox, Math.round(S.y) + oy);
  for (const p of particulas) { ctx.fillStyle = p.cor; ctx.fillRect(Math.round(p.x) + ox, Math.round(p.y) + oy, 2, 2); }
  const hx = Math.round(S.x) + ox, hy = Math.round(S.y) + oy;

  // A voz do jogador desce como um facho de luz.
  if (quemFala === 'voce') {
    const pulso = .16 + Math.sin(relogio * 9) * .03;
    [[34, 1], [24, 1], [13, 1.2]].forEach(([w, k]) => {
      ctx.fillStyle = `rgba(255,244,190,${pulso * k})`; ctx.beginPath();
      ctx.moveTo(hx - w * .45, 0); ctx.lineTo(hx + w * .45, 0); ctx.lineTo(hx + w, hy + 2); ctx.lineTo(hx - w, hy + 2); ctx.fill();
    });
    ctx.fillStyle = '#fff6cf';
    for (let i = 0; i < 9; i++) ctx.fillRect(Math.round(hx - 20 + hash(i, 3) * 40), Math.round((hash(i, 7) * hy + relogio * 34) % hy), 1, 2);
  }
  if (pose === 'pensar') for (let i = 0; i < 3; i++) { ctx.fillStyle = CONTORNO_CSS; ctx.fillRect(hx - 9 + i * 7, hy - 53 - (Math.floor(relogio * 5) % 3 === i ? 3 : 0), 5, 5); ctx.fillStyle = '#fff'; ctx.fillRect(hx - 8 + i * 7, hy - 52 - (Math.floor(relogio * 5) % 3 === i ? 3 : 0), 3, 3); }
  if (progresso !== null && !conversando) { ctx.fillStyle = CONTORNO_CSS; ctx.fillRect(hx - 13, hy - 48, 26, 5); ctx.fillStyle = '#ffd45c'; ctx.fillRect(hx - 12, hy - 47, Math.round(24 * Math.min(1, progresso)), 3); }

  if (trofeu) pintaTrofeu(hx, hy);
  if ((S.virose || S.enjoo > 0) && !(fila[0] && fila[0].dentro)) for (let i = 0; i < 3; i++) { const g = relogio * 3 + i * 2.1; ctx.fillStyle = i % 2 ? '#8cc152' : '#c3cf5d'; ctx.fillRect(Math.round(hx + Math.cos(g) * 11), Math.round(hy - 34 + Math.sin(g) * 3), 3, 3); }
  const cy = (area.alto + (innerHeight - area.alto - $('rodape').offsetHeight) * .5) / esc, mx = area.meio / esc, my = centroLivre() / esc;
  let bx = hx, by = hy - 36;
  // Quando é o amigo que fala, o balão sai da boca dele.
  if (quemFala === 'outro') { const p = amigo.tela || { x: Math.round(amigo.x) + ox, y: Math.round(amigo.y) + oy }; bx = p.x; by = p.y - 48; } else if (quemFala && heroi.tela) { bx = heroi.tela.x; by = heroi.tela.y - 48; }
  const px = bx, py = by;
  if (aperto > 1) { aproxima(aperto, mx, my); bx = mx + (px - mx) * aperto; by = my + (py - my) * aperto; }
  const fechado = Oficina.pinta(Math.min(.05, relogio - antesClose), closeDe, vw, vh, hx, hy, cy); antesClose = relogio;
  if (fechado > .5) { bx = hx; by = cy - 62; }
  // A página cobre tudo, até o close da mão trabalhando.
  if (CINE.ativa) { heroi.tela = null; CINE.pintaTomada(hx, hy); if (heroi.tela) { bx = heroi.tela.x; by = heroi.tela.y - 48; } }
  heroi.sx = hx * esc; heroi.sy = hy * esc;
  // Olhando pra outra coisa, o balão fica embaixo da cena e sem a pontinha, que é de quem fala.
  const solto = !!F && !F.eu && aperto > 1.25; $('balao').classList.toggle('longe', solto); if (solto) { const b = $('balao').offsetHeight + 10; bx = mx; by = Math.min(innerHeight - $('rodape').offsetHeight - 14, (my + 56) * esc + b) / esc; }
  poeBalao($('balao'), bx * esc, (by - (trofeu && !solto ? 36 : 0)) * esc);
  poeBalao($('vozceu'), bx * esc, by * esc);
  ctx.font = 'bold 9px Verdana, sans-serif';
  if (licao) pintaLicao(Math.round(S.x) + ox, Math.round(S.y) + oy);
  for (const l of letreiros) {
    const x = Math.round(l.x) + ox, y = Math.round(l.y) + oy;
    if (l.ic) ctx.drawImage(ICONES[l.ic], x - 14, y - 11, 14, 14); ctx.fillStyle = CONTORNO_CSS;
    [[-1, 0], [1, 0], [0, 1], [0, -1]].forEach(([a, b]) => ctx.fillText(l.txt, x + 2 + a, y + b)); ctx.fillStyle = '#fff'; ctx.fillText(l.txt, x + 2, y);
  }
}
/* Bichos: só enfeitam e contam que tempo é esse. */
const BICHO = {
  capivara: desenho(26, 18, ({ r, bola }) => { bola(10, 9, 8, 5, ['#b98350', '#9a6a3f', '#7b4f30']); r(16, 4, 7, 7, '#9a6a3f'); r(16, 4, 7, 2, '#b98350'); r(21, 7, 3, 4, '#7b4f30'); r(19, 6, 1, 1, PRETO); r(16, 3, 2, 2, '#7b4f30'); [4, 8, 13, 16].forEach(x => r(x, 13, 2, 4, '#6d4229')); }),
  arara: [0, 1].map(f => desenho(24, 18, ({ r }) => { r(8, 8, 9, 4, '#d8332c'); r(17, 7, 4, 4, '#d8332c'); r(18, 8, 2, 2, '#fff'); r(21, 8, 2, 2, PRETO); r(2, 9, 6, 2, '#2f6fc0'); r(9, f ? 11 : 2, 6, f ? 5 : 6, '#ffcf4d'); r(10, f ? 14 : 2, 5, 3, '#2f6fc0'); })),
  preguica: desenho(64, 52, ({ r, bola }) => {
    bola(26, 27, 21, 18, ['#a8835a', '#85633f', '#634728']); bola(47, 15, 8, 8, ['#a8835a', '#85633f', '#634728']); bola(52, 17, 6, 5, ['#d0b184', '#b8956a', '#94744d']); r(51, 14, 2, 2, PRETO); r(56, 16, 2, 2, PRETO);
    r(12, 40, 10, 9, '#634728'); r(31, 40, 10, 9, '#634728'); r(43, 24, 7, 17, '#85633f'); [43, 46, 49].forEach(x => r(x, 41, 1, 4, '#fdf6e0')); r(1, 33, 8, 8, '#634728'); for (let i = 0; i < 30; i++) r(9 + i * 11 % 34, 14 + i * 7 % 26, 1, 4, i % 2 ? '#a8835a' : '#634728');
  }),
};
BICHO.cutia = desenho(18, 13, ({ r, bola }) => { bola(7, 6, 5, 4, ['#c98550', '#a8622f', '#7b4320']); r(11, 3, 5, 5, '#a8622f'); r(12, 1, 2, 2, '#7b4320'); r(14, 4, 1, 1, PRETO); r(4, 9, 2, 3, '#5a3018'); r(10, 9, 2, 3, '#5a3018'); });
BICHO.onca = desenho(38, 22, ({ r, bola, linha }) => { linha(3, 5, 8, 10, 2, '#d9932f'); r(6, 7, 21, 9, '#e8a63c'); r(6, 14, 21, 2, '#fdf0d0'); bola(30, 8, 5, 5, ['#f5c060', '#e8a63c', '#c47f22']); r(26, 2, 3, 3, '#c47f22'); r(32, 2, 3, 3, '#c47f22'); r(31, 7, 2, 1, PRETO); r(34, 7, 1, 1, PRETO); r(32, 10, 3, 2, '#fdf0d0'); [8, 12, 21, 25].forEach(x => r(x, 15, 3, 6, '#d9932f')); [[9, 9], [13, 8], [17, 10], [21, 8], [11, 12], [15, 13], [19, 13], [24, 11]].forEach(([x, y]) => r(x, y, 2, 2, '#5a3018')); });
let fogeDela = 0, tiro = null, onca = null, calmaria = 60;
const bichos = [{ k: 'cutia', x: 214, y: 300, v: 14, carne: 1 }, { k: 'cutia', x: 520, y: 260, v: 14, carne: 1 }, { k: 'cutia', x: 470, y: 408, v: 14, carne: 1 },{ k: 'capivara', x: 250, y: 400, v: 9, carne: 3 }, { k: 'capivara', x: 566, y: 330, v: 9, carne: 3 }, { k: 'preguica', x: 330, y: 122, v: 4 }].map(b => ({ ...b, x0: b.x, y0: b.y, lado: 1, t: 2 }));
// A preguiça-gigante fica no ponto mais aberto perto da neblina, pra dar pra ver.
{ let melhorLivre = 0; for (let y = 145; y <= 185; y += 8) for (let x = 250; x <= 530; x += 8) { const d = Math.min(...nos.map(n => Math.hypot(n.x - x, (n.y - y - 14) * 1.2)), ...pontosExplorar.map(q => Math.hypot(q.x - x, q.y - y))); if (altura(x, y) > .24 && d > melhorLivre) { melhorLivre = d; Object.assign(bichos.find(b => b.k === 'preguica'), { x, y, x0: x, y0: y }); } } }
// De noite uma onça ronda. O fogo espanta; sem fogo, ela desiste depois de um tempo.
let empunha = 0; // até quando a espada fica levantada
function mexeOnca(dt) {
  const dentro = fila[0] && (fila[0].dentro || fila[0].longe), casa = Math.hypot(S.x - LUGAR.fogueira.x, S.y - LUGAR.fogueira.y);
  if (!onca) {
    if (!(hora() >= 18.5 || hora() < 5) || dia() < 2 || dentro || heroi.pose === 'dormir' || casa < 130 || (calmaria -= dt) > 0) return;
    const lado = S.x > L / 2 ? 1 : -1, x = S.x + lado * 125;
    if (altura(x, S.y) < .05) { calmaria = 5; return; }
    onca = { x, y: S.y, lado: -lado, t: 0, testa: Math.random() < .25 }; SOM.rosna();
    if (!fila.some(f => f.t === 'fugir')) fila.unshift({ t: 'fugir', auto: true });
    if (pulaFala) pulaFala();
    conversa(() => { if (!viu('onca_primeira')) { S.viu.onca_primeira = S.tempo; onca.testa = false; CINE.toma('pagina', 2.2, { bicho: 'onca', quem: [['ele', 'medo']] }); return cenaGente('onca_primeira'); } return fala('heroi', varia('onca', ['ONÇA! Não corre, não corre, não corre... Tô falando com a minha perna.', 'Boa noite, dona. Eu já tô de saída. De ré, mas de saída.', 'Eu sou ENORME! Olha o tamanho do meu braço! Não olha muito.', 'De novo você? Você fica aí, eu vou andando pra trás. Combinado.']), 'susto'); });
    return;
  }
  if (conversando) return;
  onca.t += dt;
  // De frente e recuando ele segura a distância. Quem larga isso pra fazer outra coisa leva o bote.
  const encara = fila[0] && fila[0].t === 'fugir'; if (encara) heroi.dir = onca.x > S.x ? 'dir' : 'esq';
  if (onca.vai || dentro || onca.t > (S.tem.tocha ? 5 : 12) || casa < 75 || !(hora() >= 18.5 || hora() < 5)) { onca.vai = true; onca.x -= onca.lado * 70 * dt; if (Math.abs(onca.x - S.x) > 260) { onca = null; calmaria = 100; } return; }
  const dx = S.x - onca.x, dy = S.y - onca.y, d = Math.hypot(dx, dy);
  onca.lado = Math.sign(dx) || 1; if (!encara || onca.testa || d > 56) { onca.x += dx / d * 72 * dt; onca.y += dy / d * 72 * dt; }
  if (d < 26 && inteira('espada')) { onca.vai = true; onca.lado *= -1; gasta('espada'); empunha = relogio + 4; SOM.bate(); lascas((S.x + onca.x) / 2, S.y - 20, ['#fff0a0', '#e6b52e'], 8); conversa(async () => { fala('heroi', varia('espada', ['Ela olhou a espada, olhou pra mim e foi embora. Pensa bem, moça!', 'Eu nem precisei usar! Só levantei a espada e fiz cara de bravo.', 'A onça bocejou e deu meia-volta. Vou fingir que foi medo.', 'Isso, vai pra casa! E avisa as suas amigas!', 'Meu joelho tremeu inteiro, mas a espada não. Boa, espada!', 'Ela viu o brilho e mudou de ideia. Bronze também espanta gato.']), 'feliz'); }); }
  else if (d < 14) { onca.vai = true; onca.lado *= -1; S.vida = Math.max(0, S.vida - (S.tem.roupaC ? 17 : 35)); alegra(-15); CINE.toma('choque', .5, { lado: onca.x > S.x ? 1 : -1, im: BICHO.onca }); lascas(S.x, S.y - 20, ['#e0433c'], 8); conversa(async () => { fala('heroi', 'AI! Ela me arranhou! Isso não é um jogo, voz, isso DÓI!', 'susto'); }); }
}
// A preguiça-gigante mora longe: some no mato e só de vez em quando aparece numa ponta afastada de quem está trabalhando.
const VIU_ELA = 'Aquilo é uma PREGUIÇA?! Do tamanho de um carro?! Isso não existe mais há muito tempo...';
const LONGE_DELA = 150;
let ronda = 20;
const pertoDela = (x, y) => Math.min(Math.hypot(x - S.x, y - S.y), fila[0] && fila[0].no ? Math.hypot(x - fila[0].no.x, y - fila[0].no.y) : 999, temAmigo() ? Math.hypot(x - amigo.x, y - amigo.y) : 999, Math.hypot(x - LUGAR.fogueira.x, y - LUGAR.fogueira.y));
const naTela = b => Math.abs(b.x - cam.x) < vw / 2 + 44 && Math.abs(b.y - cam.y) < vh / 2 + 60;
function achaPonta() {
  const l = []; for (let i = 0; i < 160; i++) { const x = 60 + Math.random() * (L - 120), y = 130 + Math.random() * 290; if (altura(x, y) > .24 && !noRio(x, y, 34) && pertoDela(x, y) > LONGE_DELA && Math.min(...nos.map(n => Math.hypot(n.x - x, (n.y - y) * 1.4))) > 20) l.push({ x, y }); }
  return l.sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y)).find(q => !naTela(q));
}
function rondaDela(p, dt) {
  if (p.volta > 0 || conversando || fila[0] && ['encena', 'dormir'].includes(fila[0].t)) return;
  ronda -= dt;
  if (p.some) { if (ronda > 0) return; const q = achaPonta(); if (!q) { ronda = 5; return; } Object.assign(p, q, { x0: q.x, y0: q.y, some: false, t: 1 }); ronda = 45; return; }
  // Chegou gente perto: ela vai embora no passo dela, e só some fora da tela.
  if (pertoDela(p.x, p.y) < LONGE_DELA - 30 || ronda <= 0) { p.lado = p.x > S.x ? 1 : -1; p.anda = true; p.t = 1; const nx = p.x + p.lado * 12 * dt; if (altura(nx, p.y) > .1 && !noRio(nx, p.y, 20)) p.x = nx; if (!naTela(p)) { p.some = true; ronda = 110 + Math.random() * 90; } }
}
function mexeBichos(dt) {
  for (const b of bichos) {
    if (b.some) continue;
    if (b.volta > 0) { if ((b.volta -= dt) <= 0) { b.x = b.x0; b.caido = false; } continue; }
    if (b.caido) continue;
    // Bicho manso sai de perto de quem está batendo pedra ou correndo atrás de coisa, senão pasta em cima da cena.
    if (!(b.foge > 0) && b.carne && fila[0] && fila[0].coisas && Math.abs(b.x - S.x) < 130 && Math.abs(b.y - S.y) < 50) { b.lado = b.x > S.x + 30 ? 1 : -1; b.foge = 1.6; }
    if (b.foge > 0) { b.foge -= dt; const nx = b.x + b.lado * 80 * dt; if (altura(nx, b.y) > .1 && !noRio(nx, b.y, 14)) b.x = nx; else b.lado *= -1; continue; }
    if ((b.t -= dt) <= 0) { b.t = 2 + Math.random() * 5; b.anda = !b.anda; if (b.anda) b.lado = Math.abs(b.x - b.x0) > 40 ? Math.sign(b.x0 - b.x) : Math.random() < .5 ? -1 : 1; }
    if (b.anda) b.x += b.lado * b.v * dt;
  }
  mexeOnca(dt); mexeAmigo(dt); mexeRoda(dt);
  const p = bichos.find(b => b.k === 'preguica'); rondaDela(p, dt);
  if (!S.viuPreguica && !p.some && !(p.volta > 0) && naTela(p) && Math.hypot(p.x - S.x, p.y - S.y) > 34 && !conversando && !(fila[0] && fila[0].dentro)) { S.viuPreguica = true; conversa(() => fala('heroi', VIU_ELA, 'susto')); }
}
/* Dentro da casa: por enquanto, uma cama e uma mesinha de cabeceira. */
const QUARTO = desenho(164, 100, ({ r }) => {
  r(4, 4, 156, 58, '#a06f45'); for (let y = 4; y < 62; y += 8) { r(4, y, 156, 1, '#c08c58'); r(4, y + 7, 156, 1, '#7b4f30'); }
  r(4, 62, 156, 34, '#c99a63'); for (let y = 62; y < 96; y += 7) r(4, y, 156, 1, '#a87a48'); for (let i = 0; i < 12; i++) r(10 + i * 53 % 146, 62 + i * 5 % 5 * 7, 1, 7, '#a87a48');
  r(4, 60, 156, 3, '#6d4229'); r(12, 22, 26, 41, '#5a3a26'); r(15, 25, 20, 38, '#2b1a22');
  r(62, 14, 30, 26, '#5a3a26');
  r(76, 56, 18, 3, '#dba869'); r(77, 59, 16, 14, '#a06f45'); r(79, 62, 12, 5, '#7b4f30'); r(84, 64, 2, 1, '#ffd45c'); r(77, 73, 3, 4, '#6d4229'); r(90, 73, 3, 4, '#6d4229'); r(83, 50, 4, 6, '#fdf6e0');
  r(100, 48, 4, 38, '#6d4229'); r(152, 60, 4, 26, '#6d4229'); r(103, 72, 50, 10, '#7b4f30'); r(103, 64, 50, 9, '#fdf6e0'); r(105, 60, 14, 7, '#fff');
});
function pintaQuarto(hx, hy, tf) {
  ctx.fillStyle = 'rgba(20,14,22,.93)'; ctx.fillRect(0, 0, vw, vh);
  const x = hx - 82, y = hy - 84, a = escuro(), deitado = tf.f >= 2.6;
  ctx.drawImage(QUARTO, x, y);
  // Pela janela dá pra ver o tempo passando.
  ctx.fillStyle = `rgb(${[127 - 107 * a, 196 - 160 * a, 224 - 140 * a].map(Math.round)})`; ctx.fillRect(x + 65, y + 17, 24, 20);
  if (a > .5) { ctx.fillStyle = '#fff6cf'; ctx.fillRect(x + 80, y + 20, 4, 4); [[68, 21], [73, 30], [86, 33]].forEach(([i, j]) => ctx.fillRect(x + i, y + j, 1, 1)); } else { ctx.fillStyle = '#ffcf4d'; ctx.fillRect(x + 78, y + 20, 6, 6); }
  ctx.fillStyle = '#5a3a26'; ctx.fillRect(x + 76, y + 17, 2, 20); ctx.fillRect(x + 65, y + 26, 24, 2);
  const D = POSES.dormir, P = deitado ? D : POSES.andar, q = Math.floor(heroi.t * P.v) % P.q;
  if (deitado) {
    ctx.drawImage(quadroHeroi('dormir', q, 'baixo', vesteDele(), null), x + 98, y + 39);
    ctx.fillStyle = '#b9503a'; ctx.fillRect(x + 122, y + 60, 31, 20); ctx.fillStyle = '#d9775c'; ctx.fillRect(x + 122, y + 60, 4, 20); ctx.fillStyle = '#83331f'; ctx.fillRect(x + 126, y + 77, 27, 3);
  } else ctx.drawImage(quadroHeroi('andar', q, 'dir', vesteDele(), null), Math.round(x + 25 + tf.f / 2.6 * 62 - 28), y + 88 - 48);
  if (S.gente.felicio) {
    const c = (i, j, w, h, cor) => { ctx.fillStyle = cor; ctx.fillRect(x + i, y + j, w, h); }, dele = quadroAmigo('dormir', Math.floor(relogio * 1.2) % POSES.dormir.q, 'baixo', null);
    if (S.tem.camaA) { c(8, 60, 4, 34, '#6d4229'); c(64, 72, 4, 22, '#6d4229'); c(11, 82, 54, 7, '#7b4f30'); for (let i = 14; i < 64; i += 6) c(i, 83, 2, 5, '#d8b978'); c(11, 76, 54, 7, '#c9a552'); c(13, 71, 14, 7, '#e3c778'); ctx.drawImage(dele, x + 9, y + 47); c(34, 69, 30, 13, '#5f8a3c'); c(34, 69, 4, 13, '#8cc152'); }
    else { c(12, 84, 52, 7, '#c9a552'); c(12, 89, 52, 2, '#94742f'); ctx.drawImage(dele, x + 9, y + 53); }
    amigo.tela = { x: x + 24, y: y + 104 };
  }
  // Vela acesa e o quarto escurecendo em volta.
  ctx.fillStyle = Math.floor(relogio * 6) % 2 ? '#ffcf4d' : '#ff9b3d'; ctx.fillRect(x + 84, y + 46, 2, 4);
  if (deitado) { const g = ctx.createRadialGradient(x + 85, y + 50, 8, x + 85, y + 50, 90); g.addColorStop(0, 'rgba(18,16,44,0)'); g.addColorStop(1, `rgba(18,16,44,${.25 + .3 * a})`); ctx.fillStyle = g; ctx.fillRect(x + 4, y + 4, 156, 92); }
}
// O caminho até longe: o cenário corre e ele anda no lugar. O destino aparece no fim da estrada.
function pintaViagem(hx, hy, tf) {
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const k = tf.k, d = tf.anda * 64, X = hx + IDA * 64 - d, y = hy - 3, a = escuro(), volta = (i, passo, v) => { const L = Math.ceil(vw / passo + 2) * passo; return ((i * passo - d * v) % L + L) % L - passo; };
  r(0, 0, vw, vh, `rgb(${[143 - 110 * a, 208 - 160 * a, 230 - 130 * a].map(Math.round)})`);
  for (let i = 0; i < 5; i++) { const x = volta(i, 90, .05), c = y - 190 + i * 37 % 70; r(x, c, 40, 7, '#e8f6f8'); r(x + 8, c - 5, 20, 6, '#fff'); }
  for (let i = 0; i <= vw / 6 + 1; i++) { const m = i * 6 + d * .15, t = 62 + Math.sin(m / 47) * 22 + Math.sin(m / 19) * 7; r(i * 6, y - t, 6, t, '#7fb3a0'); }
  for (let i = 0; i <= vw / 5 + 1; i++) { const m = i * 5 + d * .4, t = 34 + Math.sin(m / 31) * 9 + Math.sin(m / 7) * 4; r(i * 5, y - t, 5, t, '#4f8f5a'); }
  r(0, y - 9, vw, vh, '#78ad4e'); r(0, y - 4, vw, 10, '#a97c4f'); r(0, y + 5, vw, 1, '#7d5836');
  const objeto = (o, x, b) => ctx.drawImage(o, Math.round(x - o.width / 2), Math.round(b - o.height));
  for (let i = 0; i < vw / 56 + 2; i++) { const x = volta(i, 56, .8); if (x < X - 80 && k !== 'margem' && !noVao(x, hx, tf)) objeto(i % 3 ? OBJ.arvore : OBJ.palmeira, x, y - 7); }
  if (k === 'altar') {
    // Mata fechada o caminho todo; no fim, uma clareira com sol e a pedra dos oito buracos.
    r(0, y - 5, vw, 11, '#7f9a4a'); const luz = X - 50; r(luz, y - 40, 190, 31, 'rgba(255,244,190,.28)'); r(luz + 24, 0, 40, y - 9, 'rgba(255,248,205,.16)'); r(luz + 96, 0, 26, y - 9, 'rgba(255,248,205,.13)');
    for (let i = 0; i < 11; i++) { const x = ((i * 34 - d * .6) % 374 + 374) % 374 - 40; if (x < X - 66 || x > X + 170) objeto(OBJ.arvore, x, y - 12 + i % 3 * 2); }
    [-44, 128, 156].forEach((x, i) => { r(X + x, y - 34 + i * 7, 11, 34 - i * 7, '#8d9695'); r(X + x, y - 34 + i * 7, 3, 34 - i * 7, '#b9c0b8'); r(X + x - 2, y - 36 + i * 7, 15, 4, '#a4aca8'); r(X + x + 4, y - 36 + i * 7, 8, 3, '#6f9a55'); });
    const lx = Math.round(X - 30), ly = Math.round(y + 9); ctx.drawImage(OBJ.laje, lx, ly, 93, 50); for (const [n, b, o] of [[2, 6, 'bocejudo'], [1, 2, 'emburrado']]) if (S.reliquias[n]) ctx.drawImage(OBJ[o], lx + Math.round(BURACOS[b][0] * 1.25) - 12, ly + Math.round(BURACOS[b][1] * 1.25) - 25, 25, 30);
    if (tf.chao) ctx.drawImage(OBJ.emburrado, Math.round(hx + 9), hy - 21);
  } else if (k === 'margem') pintaMargem(hx, hy, tf, X, r, objeto);
  else if (k === 'barranco') {
    // Morro cortado, com uma listra de cada cor. A cinza é a do barro bom.
    for (let j = 0; j < 90; j += 3) { const c = ['#8a5a3a', '#c9854f', '#b0623c', '#a9a39b', '#a9a39b', '#d9a566', '#8f4f35', '#c27a48'][(j / 9 | 0) % 8]; r(X + 16 + Math.sin(j * .9) * 3 + j * .16, y - j, vw, 3, c); }
    r(X + 31, y - 94, vw, 6, '#78ad4e'); if (tf.feito) r(X + 14, y - 14 - tf.feito, 12, 10 + tf.feito, '#6d5648');
    // O rio corre na frente o caminho todo. Barro bom só tem na beira dele.
    r(0, y + 24, vw, 5, '#8b8279'); r(0, y + 29, vw, 58, '#4aa8d8'); r(0, y + 29, vw, 2, '#dff3f5'); r(X - 60, y + 4, vw, 21, '#8b8279'); r(X - 52, y + 4, vw, 3, '#a9a39b');
    for (let i = 0; i < 30; i++) r(((hash(i, 2) * 420 - relogio * 14 - d) % (vw + 40) + vw + 40) % (vw + 40) - 20, y + 36 + hash(i, 3) * 46, 10, 1, '#9fe0f0');
  } else if (k === 'gruta') {
    const e = X - 92; r(e + 14, 0, vw * 2, y + 6, '#3a3546'); for (let j = 0; j < y; j += 5) r(e + 8 + Math.sin(j * .7) * 6, j, 12, 5, '#565064');
    for (let i = 0; i < 26; i++) { const x = e + 40 + hash(i, 5) * 190, z = y - 12 - hash(i, 6) * 120; r(x, z, 5, 3, '#3f9a6c'); r(x, z, 2, 1, '#8fe0b0'); }
    r(X + 20, y - 46, vw * 2, 50, '#4a4458'); for (let i = 0; i < 9; i++) if (i >= tf.feito) r(X + 22 + hash(i, 8) * 16, y - 42 + hash(i, 9) * 34, 6, 4, i % 2 ? '#5fbf8a' : '#3f9a6c');
    r(e + 14, y - 4, vw * 2, vh, '#4d475a');
  } else {
    r(X - 74, y - 7, vw * 2, 30, '#4aa8d8'); for (let i = 0; i < 26; i++) r(X - 74 + ((hash(i, 2) * 240 - relogio * 14) % 240 + 240) % 240, y - 5 + hash(i, 3) * 24, 9, 1, '#9fe0f0');
    for (let i = 0; i < 8; i++) if (i >= tf.feito) { const x = X - 6 + hash(i, 4) * 70, z = y - 3 + hash(i, 7) * 16; r(x, z, 7, 4, '#4a4048'); r(x + 1, z, 3, 1, '#8f8478'); }
  }
  for (let i = 0; i < vw / 34 + 2; i++) { const x = volta(i, 34, 1.15); if (k !== 'margem' && x < X - (k === 'barranco' ? 64 : 110) && !noVao(x, hx, tf)) objeto(OBJ.capim, x, y + 22); }
  const pose = poseBoca(poseConversa || heroi.pose, 'heroi'), P = POSES[pose], q = quadroHeroi(pose, pose === heroi.pose && heroi.quadro != null ? heroi.quadro : quadroBoca(pose, 'heroi', Math.floor(heroi.t * P.v) % P.q), heroi.dir, vesteDele(), heroi.ferramenta);
  pintaVao(hx, hy, tf, r);
  const carroca = x => { const b = heroi.pose === 'andar' ? Math.floor(relogio * 8) % 2 : 0; ctx.save(); ctx.translate(Math.round(x), hy + 3 - b); ctx.scale(heroi.dir === 'esq' ? -1 : 1, 1); ctx.drawImage(OBJ.carroca, -OBJ.carroca.width >> 1, -OBJ.carroca.height); ctx.restore(); };
  if (perigo && perigo.tf === tf) pintaPerigo(hx, hy, tf, r);
  else if (tf.dois || tf.par) { if (tf.par && S.tem.carroca) carroca(hx + (heroi.dir === 'esq' ? 66 : -66)); pintaDupla(hx, hy, tf, q, r); }
  else { if (S.tem.carroca && !tf.palco) carroca(hx + (heroi.dir === 'esq' ? 34 : -34)); r(hx - 8, hy - 2, 16, 3, 'rgba(25,45,35,.3)'); ctx.drawImage(q, Math.round(hx - q.width / 2), hy - 48); if (ferido() && !tf.palco) pintaPano(Math.round(hx), hy, r); }
  if (tf.leva && OBJ[tf.leva] && tf.palco && !(tf.k === 'margem' && naAgua(tf))) ctx.drawImage(OBJ[tf.leva], Math.round(hx - 10), Math.round(hy - 70 + (heroi.pose === 'andar' ? Math.sin(relogio * 9) : 0)));
  // Dentro d'água, o pé some.
  if (k === 'rioAcima' && X < hx + 60) { r(hx - 13, hy - 6, 26, 5, 'rgba(74,168,216,.8)'); r(hx - 13, hy - 6, 26, 1, '#dff3f5'); }
  if (k === 'gruta' && X < hx + 70) {
    const luz = tf.apagou ? 20 : 74 + (calmo.matches ? 0 : Math.sin(relogio * 9) * 3), g = ctx.createRadialGradient(hx, hy - 24, 4, hx, hy - 24, luz);
    if (!tf.apagou) { ctx.drawImage(ICONES.tocha, hx - 24, hy - 46, 18, 18); }
    g.addColorStop(0, tf.apagou ? 'rgba(10,8,20,.55)' : 'rgba(255,170,70,.14)'); g.addColorStop(1, `rgba(10,8,20,${tf.apagou ? .96 : .8})`); ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
  }
}
// Primavera: a câmera desce pro meio das flores, o vento passa e só depois ele fala.
let flores = null;
const veFlores = x => conversa(async () => {
  document.body.classList.add('cenario'); flores = { t0: performance.now(), fim: Infinity }; poseConversa = 'olhar';
  await espera(2600); await fala('heroi', x, 'feliz'); poseConversa = 'olhar'; await espera(1500);
  flores.fim = performance.now(); document.body.classList.remove('cenario');
});
// Todas nativas do Brasil: salsa-da-praia, onze-horas, petúnia e, no fundo, o ipê-amarelo.
const petalas = (w, raio, k, cor, miolo, n) => desenho(w, w, ({ r, bola }) => {
  const m = w >> 1; for (let i = 0; i < n; i++) { const g = -Math.PI / 2 + i * Math.PI * 2 / n; bola(Math.round(m + Math.cos(g) * raio), Math.round(m + Math.sin(g) * raio), Math.round(k), Math.round(k), cor); }
  for (let i = 0; i < n; i++) { const g = -Math.PI / 2 + (i + .5) * Math.PI * 2 / n; r(Math.round(m + Math.cos(g) * raio * .8), Math.round(m + Math.sin(g) * raio * .8), 1, 1, cor[2]); }
  bola(m, m, 2, 2, [miolo[0], miolo[0], miolo[1]]); r(m, m, 1, 1, miolo[1]);
});
const FLOR = {
  salsa: petalas(17, 5.2, 3.6, ['#f7b4ea', '#e07ed2', '#b2549f'], ['#8d2f86', '#6d2168'], 5),
  onze: petalas(15, 4.6, 2.9, ['#ff9a80', '#f0523f', '#b8322c'], ['#fff0a0', '#ffc53d'], 5),
  petunia: petalas(15, 4.4, 3.1, ['#ffffff', '#f3eefc', '#c4b8e0'], ['#f0e27a', '#c9b23e'], 5),
  ipe: desenho(58, 62, ({ r, bola, linha }) => { linha(29, 60, 28, 32, 5, '#6d4a35'); linha(28, 40, 14, 24, 3, '#6d4a35'); linha(29, 38, 44, 22, 3, '#6d4a35'); [[14, 20, 11], [29, 13, 13], [44, 20, 11], [21, 28, 9], [37, 29, 9]].forEach(([x, y, k]) => bola(x, y, k, k - 2, ['#ffe873', '#f8c62e', '#d69a1c'])); for (let i = 0; i < 26; i++) r(6 + i * 17 % 46, 6 + i * 11 % 27, 2, 2, i % 2 ? '#fff3a8' : '#c98a14'); }),
};
function pintaFlores(hx, hy) {
  const agora = performance.now(), t = (agora - flores.t0) / 1000, sai = (agora - flores.fim) / 1000; if (sai > .7) { flores = null; return; }
  const v = Math.min(1, t / .7, 1 - sai / .7), r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  // A rajada atravessa a tela da esquerda pra direita: cada flor se deita na sua vez.
  const vento = x => 2.2 * Math.sin(relogio * 1.7 + x * .02) + 7 * Math.max(0, Math.sin(relogio * 1.15 - x * .012)) ** 3, y = hy + 2;
  ctx.save(); ctx.globalAlpha = v;
  r(0, 0, vw, vh, '#a9def0'); r(0, y - 80, vw, 90, '#cdeef0'); r(vw - 52, 26, 22, 22, '#fff3b8'); r(vw - 48, 22, 14, 30, '#fff3b8');
  for (let i = 0; i < 4; i++) { const x = (i * 97 + relogio * 5) % (vw + 60) - 50, c = 20 + i * 41 % 90; r(x, c, 42, 7, '#eefafc'); r(x + 9, c - 5, 20, 6, '#fff'); }
  for (let i = 0; i <= vw / 6; i++) { const h = 58 + Math.sin(i / 7) * 16 + Math.sin(i / 3) * 4; r(i * 6, y - h, 6, h, '#86bfa2'); }
  for (let i = 0; i <= vw / 5; i++) { const h = 28 + Math.sin(i / 9 + 2) * 9; r(i * 5, y - h, 5, h, '#6fae5c'); }
  [[.1, 14], [.86, 9]].forEach(([p, b]) => ctx.drawImage(FLOR.ipe, Math.round(vw * p - 29), Math.round(y - 62 - b)));
  r(0, y - 12, vw, vh, '#7fbb52');
  const pe = (n, a, b, tam) => { for (let i = 0; i < n; i++) {
    const x = (i * .618 % 1) * (vw + 20) - 10 + hash(i, a) * 8, z = y + b + i / n * tam, h = 9 + hash(i, a + 1) * 9 + b * .12, d = vento(x) * (h / 14), f = [FLOR.salsa, FLOR.onze, FLOR.petunia][i % 3];
    for (let j = 0; j < h; j += 2) r(x + d * (j / h) ** 2, z - j - 2, 2, 2, '#3f8a3c'); r(x - 4, z - 4, 4, 2, '#4f9a40'); r(x + 3, z - 6, 4, 2, '#4f9a40');
    ctx.drawImage(f, Math.round(x + d - f.width / 2 + 1), Math.round(z - h - f.height / 2 - 1));
  } };
  for (let i = 0; i < vw * .7; i++) { const x = hash(i, 21) * vw, z = y - 8 + hash(i, 22) * (vh - y + 8); r(x + vento(x) * .3, z - 4, 1, 5, i % 2 ? '#5d9a40' : '#a2d46a'); }
  pe(Math.round(vw / 11), 31, -7, 6);
  const pose = poseBoca(poseConversa || 'olhar', 'heroi'), P = POSES[pose], q = quadroHeroi(pose, quadroBoca(pose, 'heroi', Math.floor(relogio * P.v) % P.q), heroi.dir, vesteDele(), null);
  r(hx - 8, hy - 2, 16, 3, 'rgba(25,45,35,.3)'); ctx.drawImage(q, Math.round(hx - q.width / 2), hy - 48);
  pe(Math.round(vw * (vh - y) / 620), 41, 14, vh - y + 14);
  // Pétalas na rajada e uma borboleta passeando.
  for (let i = 0; i < 26; i++) { const x = (hash(i, 51) * vw + relogio * (34 + hash(i, 52) * 40)) % (vw + 20) - 10, z = (hash(i, 53) * vh + relogio * 11 + Math.sin(relogio * 2 + i) * 9) % vh; r(x, z, 3, 2, ['#ffe873', '#f0a6e0', '#fff'][i % 3]); }
  const bx = hx + 34 + Math.sin(relogio * .9) * 30, by = hy - 46 + Math.sin(relogio * 2.3) * 12, asa = Math.floor(relogio * 9) % 2 ? 4 : 2;
  r(bx - asa, by - 3, asa, 5, '#4aa8ff'); r(bx + 1, by - 3, asa, 5, '#4aa8ff'); r(bx, by - 3, 1, 6, PRETO);
  ctx.restore();
}
const sombraNoite = criaTela(1, 1), sn = sombraNoite.getContext('2d');
function pintaClima(ox, oy) {
  const E = estacao(), a = escuro(), h = hora();
  if (E.cor) { ctx.fillStyle = E.cor; ctx.fillRect(0, 0, vw, vh); }
  // No litoral o inverno é garoa e vento, nunca neve. A garoa cai cedo e no fim da tarde, pra não chover o dia todo.
  if (E.garoa) { if (!calmo.matches && (h < 9.5 || h > 16)) { ctx.fillStyle = E.cai[0]; for (let i = 0; i < E.q; i++) { const y = (hash(i, 2) * vh + relogio * (150 + hash(i, 3) * 60)) % vh, x = (hash(i, 1) * vw + vw - y * .25) % vw; ctx.fillRect(Math.round(x), Math.round(y), 1, 3); ctx.fillRect(Math.round(x) - 1, Math.round(y) + 3, 1, 2); } } }
  else if (!calmo.matches) for (let i = 0; i < E.q; i++) {
    ctx.fillStyle = E.cai[i % E.cai.length];
    ctx.fillRect(Math.round((hash(i, 1) * vw + Math.sin(relogio + i) * 8 - relogio * (E.vento || 6) % vw + vw) % vw), Math.round((hash(i, 2) * vh + relogio * (10 + hash(i, 3) * 12)) % vh), i % 3 ? 2 : 1, 2);
  }
  if (h > 5 && h < 7.5 || h > 16.5 && h < 20) { ctx.fillStyle = `rgba(255,120,60,${.2 * Math.sin((h < 12 ? (h - 5) / 2.5 : (h - 16.5) / 3.5) * Math.PI)})`; ctx.fillRect(0, 0, vw, vh); }
  if (!a) return;
  // Noite com buracos de luz: ele, o fogo e a casa.
  sombraNoite.width = vw; sombraNoite.height = vh;
  sn.fillStyle = `rgba(12,20,56,${.62 * a})`; sn.fillRect(0, 0, vw, vh); sn.globalCompositeOperation = 'destination-out';
  const treme = calmo.matches ? 0 : Math.sin(relogio * 9) * 2, luzes = [S.tem.tocha ? [S.x, S.y - 18, 84 + treme, .85] : [S.x, S.y - 18, 46, .55]];
  if (S.tem.fogueira && !quebrou('fogueira')) luzes.push([LUGAR.fogueira.x, LUGAR.fogueira.y - 8, 84 + treme, 1]);
  for (const f of ['fornoBarro', 'fornoMetal']) if (S.tem[f] && !quebrou(f)) luzes.push([LUGAR[f].x, LUGAR[f].y - 10, 50 + treme, .9]);
  if (S.tem.cabana) luzes.push([LUGAR.cabana.x, LUGAR.cabana.y - 10, 44, .7]);
  for (const [x, y, r, f] of luzes) { const g = sn.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); g.addColorStop(0, `rgba(0,0,0,${f})`); g.addColorStop(1, 'rgba(0,0,0,0)'); sn.fillStyle = g; sn.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); }
  ctx.drawImage(sombraNoite, 0, 0);
}
const CONTORNO_CSS = `rgb(${CONTORNO})`;

let invPintado = '', invAntes = {};
// Mini-mapa: o chão de verdade, só onde ele já andou. Cada linha de S.visto guarda 32 casas de 24 pontos.
let mapaPronto = null;
function clareia(x, y, r) {
  for (let l = 0; l < 20; l++) for (let c = 0; c < 32; c++) if (Math.hypot(c * 24 + 12 - x, l * 24 + 12 - y) < r) S.visto[l] |= 1 << c;
}
function pintaMapinha() {
  const c = $('mapinha').firstElementChild, g = c.getContext('2d'), e = 1 / 3;
  if (!longe()) clareia(S.x, S.y, 72);
  if (!mapaPronto) { mapaPronto = criaTela(256, 160); mapaPronto.getContext('2d').drawImage(chao, 0, 0, 256, 160); }
  g.clearRect(0, 0, 256, 160); g.drawImage(mapaPronto, 0, 0);
  for (let l = 0; l < 20; l++) for (let k = 0; k < 32; k++) if (!(S.visto[l] >>> k & 1)) g.clearRect(k * 8, l * 8, 8, 8);
  const vista = (x, y) => S.visto[Math.min(19, Math.max(0, y / 24 | 0))] >>> Math.min(31, Math.max(0, x / 24 | 0)) & 1;
  const ponto = (x, y, t, cor) => { x = Math.round(x * e); y = Math.round(y * e); g.fillStyle = '#14333d'; g.fillRect(x - t / 2 - 2, y - t / 2 - 2, t + 4, t + 4); g.fillStyle = cor; g.fillRect(x - t / 2, y - t / 2, t, t); };
  g.fillStyle = '#2f6b3a'; for (const n of nos) if (existe(n) && (n.tipo === 'arvore' || n.tipo === 'palmeira') && vista(n.x, n.y)) g.fillRect(n.x * e - 2 | 0, n.y * e - 4 | 0, 5, 5);
  for (const [k, E] of Object.entries(EXPED)) if (S.viagens[k]) ponto(E.x, E.y - 14, 6, '#ff9b3d');
  if (S.reliquias[1]) ponto(...SAIDA_MATA, 6, '#c3cbc9');
  if (S.tem.cabana || S.tem.abrigo || S.tem.fogueira) { const l = LUGAR[S.tem.cabana ? 'cabana' : S.tem.abrigo ? 'abrigo' : 'fogueira']; ponto(l.x, l.y - 10, 8, '#ffd45c'); }
  if (temAmigo() && amigo.x && !amigo.some && vista(amigo.x, amigo.y)) ponto(amigo.x, amigo.y, 5, '#b98350');
  if (!longe()) ponto(S.x, S.y, Math.floor(relogio * 2) % 2 && !calmo.matches ? 8 : 6, '#ff5a4d');
}
$('mapinha').onclick = () => { $('mapinha').classList.toggle('grande'); };
// As barras mudam um tiquinho quatro vezes por segundo. Com a transição do CSS ligada o tempo todo, o navegador
// refazia a página inteira a cada quadro; agora passo miúdo vai direto e só o pulo grande (comer, beber) desliza.
const largura = {};
function larga(id, v) {
  const t = Math.round(v * 2) / 2, antes = largura[id]; if (t === antes) return;
  const e = $(id); largura[id] = t; e.style.transition = antes === undefined || Math.abs(t - antes) > 2 ? '' : 'none'; e.style.width = t + '%';
}
function pintaPainel() {
  $('mapinha').hidden = $('calendario').hidden; { // celular deitado: embaixo do dia não cabe, então ele vai pro lado do objetivo
    const cal = $('calendario').getBoundingClientRect(), mis = $('blocoMissao').getBoundingClientRect(), lado = innerHeight < 480 && innerWidth > innerHeight;
    $('mapinha').style.top = (lado ? mis.top : cal.bottom + 6) + 'px'; $('mapinha').style.left = lado ? Math.max(cal.right, mis.right) + 8 + 'px' : '';
  }
  pintaMapinha();
  // Se o objetivo está só esperando (horta crescendo), mostra o que dá pra tocar enquanto isso.
  const m = faltaAgua() ? { txt: 'Encher o filtro', prog: () => [Math.floor(S.agua), TALHA_CHEIA] } : OBJETIVOS.find(o => !S.feitas[o.id] && vale(o) && o.passo()) || objetivoAtual(), p = m && m.prog && m.prog();
  $('missao').textContent = m ? m.txt + (p ? ` (${Math.min(p[0], p[1])}/${p[1]})` : '') : 'Tudo cumprido!';
  $('nivel').textContent = S.nivel;
  $('calTxt').textContent = `Dia ${dia()}, ${Math.floor(hora())}h`; $('calEstacao').textContent = S.estacaoVista > Math.floor((dia() - 1) / DIAS_ESTACAO) * 2 ? estacao().n : '';
  const astro = noite() ? 'lua' : 'sol';
  if ($('calIcone').dataset.k !== astro) { $('calIcone').dataset.k = astro; $('calIcone').replaceChildren(icone(astro)); }
  larga('bXp', S.xp / xpDoNivel(S.nivel) * 100); larga('bFome', S.fome); larga('bSede', S.sede); $('bSede').parentNode.classList.toggle('baixa', S.sede < 25); larga('bEnergia', S.energia); larga('bFeliz', S.feliz); $('bFeliz').parentNode.classList.toggle('baixa', S.feliz < 25);
  $('bFome').parentNode.classList.toggle('baixa', S.fome < 25); $('bEnergia').parentNode.classList.toggle('baixa', S.energia < 25);
  acertaBau(); larga('bVida', S.vida); $('bVida').parentNode.classList.toggle('baixa', S.vida < 40); $('bVida').parentNode.classList.toggle('caindo', !emIntro && fraqueza() > 0 && S.vida > 0);
  const chave = JSON.stringify([S.inv, S.tem, S.bau, S.uso]);
  if (chave !== invPintado) {
    invPintado = chave;
    const itens = Object.keys(S.inv).map(r => [r, naMochila(r)]).filter(([r, n]) => n || (!S.tem.bau && ['fruta', 'madeira', 'pedra'].includes(r))).map(([r, n]) => {
      const e = document.createElement('li'); e.title = NOMES[r][1]; e.dataset.r = r; if (n > (invAntes[r] ?? n)) e.className = 'pulo'; e.append(icone(r), String(n)); return e;
    });
    emUso().forEach(f => {
      const e = document.createElement('li'), m = document.createElement('i'), u = Math.round(estadoUso(f));
      e.title = `${RECEITAS[f].n}: ${u}%`; e.className = 'ferramenta' + (u < 20 ? ' ruim' : ''); m.style.setProperty('--u', u + '%'); e.append(icone(f), m); itens.push(e);
    });
    const kg = document.createElement('li'); kg.append(icone('mochila'), `${carga()} kg`); itens.unshift(kg);
    $('mochila').replaceChildren(...itens); invAntes = Object.fromEntries(Object.keys(S.inv).map(r => [r, naMochila(r)]));
  }
  pintaMenu();
}

/* ================= SPRITES ================= */
let galeria = null;
function abreGaleria() {
  const d = $('galeria'), area = $('quadros'); area.replaceChildren();
  const roupa = $('comRoupa').checked, itens = [];
  const cartao = (nome, w, h) => { const f = document.createElement('figure'), c = criaTela(w, h), l = document.createElement('figcaption'); l.textContent = nome; f.append(c, l); area.append(f); return c.getContext('2d'); };
  for (const [k, P] of Object.entries(POSES)) for (const dir of k === 'andar' ? ['baixo', 'dir', 'cima'] : ['baixo'])
    itens.push([cartao(P.nome + (k === 'andar' ? { baixo: ' de frente', dir: ' de lado', cima: ' de costas' }[dir] : ''), 56, 56), t => quadroHeroi(k, Math.floor(t * P.v) % P.q, dir, roupa, { cortar: 'machado', minerar: 'picareta', martelar: 'martelo', assar: 'peixeA:2' }[k] || null)]);
  const nomes = { arvore: 'Árvore', toco: 'Toco', palmeira: 'Palmeira', pedra: 'Pedra', ferro: 'Minério de ferro', pedrinha: 'Pedra quebrada', capim: 'Capim', capimCortado: 'Capim cortado', bancada: 'Estação de trabalho', cabana: 'Cabana', bau: 'Baú', bauAberto: 'Baú aberto', barco: 'Barco quebrado', placa: 'Placa', pegadas: 'Pegadas', acampamento: 'Acampamento', arbusto: 'Arbusto', arbustoChato: 'Arbusto achatado', sambaqui: 'Morro de conchas', pedraMar: 'Pedra na maré baixa', galho: 'Galho caído', seixo: 'Pedra solta', fogueira: 'Fogueira', fornoBarro: 'Forno de barro', fornoMetal: 'Forno de fundição', mochila: 'Mochila', horta: 'Horta', armadilha: 'Armadilha de peixe', filtro: 'Filtro de água' };
  for (const [k, o] of Object.entries(OBJ)) itens.push([cartao(nomes[k], 74, 66), t => Array.isArray(o) ? o[Math.floor(t * (k === 'fogueira' || k.startsWith('forno') ? 7 : 1)) % o.length] : o]);
  cancelAnimationFrame(galeria);
  const roda = ms => { for (const [g, q] of itens) { const i = q(ms / 1000), c = g.canvas; g.clearRect(0, 0, c.width, c.height); g.drawImage(i, (c.width - i.width) >> 1, c.height - i.height); } galeria = requestAnimationFrame(roda); };
  roda(0);
  if (!d.open) d.showModal();
}

/* ================= ABERTURA ================= */
let pulou = false;
// O nome só tem letras: ele vai pra tela e pra voz do aparelho. A voz do céu é gravada, então nunca diz o nome.
const limpaNome = t => t.replace(/[^\p{L}\p{M} '-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim();
function pedeNome() {
  return new Promise(ok => {
    const d = $('batismo'), c = $('nomeNovo');
    c.value = S.nome; $('apelido').textContent = S.nome ? `Continuar ${S.nome}` : 'Fica Tanguinha';
    d.onclose = () => ok(d.returnValue === 'sim' ? limpaNome(c.value) : '');
    d.returnValue = ''; d.showModal();
  });
}
async function batismo() {
  // Quem pulou a abertura vai direto pra caixa.
  const diz = async l => { for (const [q, t, p] of l) { if (pulou) return; await fala(q, t, p); if (!pulou) await espera(250); } };
  await diz([
    ['voce', VOZ_NOME[0], 'olhar'], ['heroi', 'Eu me chamo... Ué. Eu não sei. Como é que eu não sei?!', 'susto'],
    ['voce', VOZ_NOME[1], 'olhar'], ['heroi', 'Nem pensar!', 'vergonha'], ['voce', VOZ_NOME[2], 'olhar'],
  ]);
  const nome = await pedeNome();
  S.nome = nome || 'Tanguinha';
  if (nome && nome !== 'Tanguinha') await diz([['heroi', `${nome}. ... ${nome}! Gostei. Tem cara de mim.`, 'feliz'], ['voce', VOZ_NOME[3], 'olhar'], ['heroi', 'E acabou esse negócio de Tanguinha!', 'falar'], ['voce', VOZ_NOME[4], 'olhar']]);
  else await diz([['heroi', 'Tanguinha. Tá bom. Mas é provisório!', 'vergonha'], ['voce', VOZ_NOME[5], 'olhar']]);
}
async function trocaNome() {
  const nome = await pedeNome();
  if (!nome || nome === S.nome) return;
  S.nome = nome; salva(); abreMenu('raiz');
  conversa(() => fala('heroi', `${nome}? Tem cara de herói. Pode me chamar de ${nome}!`, 'feliz'));
}
function pulaIntro() { pulou = true; if (pulaFala) pulaFala(); }
async function intro() {
  $('pular').hidden = false;
  heroi.pose = 'dormir';
  await espera(1400);
  const cenas = [
    ['heroi', 'Oh, meu Deus... onde eu estou?', 'susto'], ['heroi', 'O que aconteceu?', 'falar'], ['heroi', 'Cadê minhas roupas?!', 'vergonha'],
    ['voce', VOZ_INTRO[0], 'olhar'],
    ['heroi', 'Um jogo?! E quem está falando? Essa voz vem do céu?', 'falar'],
    ['voce', VOZ_INTRO[1], 'olhar'],
    ['voce', VOZ_INTRO[2], 'olhar'],
    ['heroi', 'Tá... Mas já aviso: eu não sou de obedecer qualquer voz, não. Me convence!', 'falar'],
  ];
  for (const [q, t, p] of cenas) { if (pulou) break; await fala(q, t, p); if (!pulou) await espera(250); }
  await batismo();
  $('pular').hidden = true;
  comecaJogo(desejo());
}
function comecaJogo(texto) {
  emIntro = false; heroi.pose = 'parado'; if (auto) aberto = false; $('painel').hidden = false; $('hud').hidden = false; $('calendario').hidden = false;
  abreMenu('raiz'); pintaPainel(); salva();
  conversa(() => fala('heroi', texto));
}
// Quem já tinha ferro no jogo antigo recebe o mesmo degrau em bronze.
function atualizaSalvo() {
  S.dele = S.dele || { fome: 70, sede: 70 }; S.agua = S.agua || 0;
  if (S.viu.lerdeza_sal !== undefined) S.sabe.sal = true; // a aula do sal nem sempre gravou a receita
  // Quem fechou o jogo no cartão da caçada ficava com a pele e com a preguiça viva de novo.
  if (S.viu.lerdeza_respeito !== undefined && S.viu.lerdeza_golpe === undefined) S.viu.lerdeza_golpe = S.viu.lerdeza_respeito;
  Object.assign(S.sabe, { lanca: true, lasca: true, corda: true, fogueira: true, abrigo: true }); if (S.tem.cabana) S.tem.abrigo = true; if (S.cru && S.diaCru === null) S.diaCru = S.tempo - DIA;
  // Doente sem panela não tinha como fazer o soro nem viajar atrás de barro: sara, e a virose fica pra depois.
  if (S.virose && !S.tem.panela) { Object.assign(S, { virose: 0, viroses: 0, enjoo: 0, moita: 0 }); if (S.alvo && S.alvo.k === 'soro') S.alvo = null; }
  if (!S.tem.panela) S.incuba = 0;
  const vira = { fornalha: 'fornoMetal', machadoF: 'machadoB', picaretaF: 'picaretaB' };
  for (const l of [S.tem, S.sabe, S.uso]) for (const [a, b] of Object.entries(vira)) if (a in l) { l[b] = l[a]; delete l[a]; }
  if (S.tem.fornoMetal) for (const k of ['fole', 'fornoBarro']) S.tem[k] = S.sabe[k] = true;
  for (const l of [S.inv, S.bau]) if ('barra' in l) { l.bronze = (l.bronze || 0) + l.barra; delete l.barra; }
  delete S.inv.moeda; delete S.bau.moeda; delete S.carteira;
  if (S.alvo && !RECEITAS[S.alvo.k]) S.alvo = null;
  for (const k of ['tear', 'pilao', 'carroca']) arruma(LUGAR[k]);
  if (S.viu.roda_ideia !== undefined) limpaRoda();
  const l = LUGAR.fornoBarro; for (let i = nos.length; i--;) if (Math.abs(nos[i].x - l.x) < 34 && nos[i].y > l.y - 40 && nos[i].y < l.y + 24) nos.splice(i, 1);
  if (S.tem.galpao) Object.assign(LUGAR, structuredClone(NO_GALPAO)); if (S.tem.galpaoChao) limpaGalpao();
  if (S.tem.defumador) arruma(LUGAR.defumador); if (S.tanque) arruma(LUGAR.tanque); if (S.varal && !S.tem.defumador) arruma(LUGAR.varal);
}
function inicia(continuar) {
  audio = new (window.AudioContext || window.webkitAudioContext)();
  // O celular só libera a voz se a primeira fala sair do toque no botão.
  if (narra && window.speechSynthesis) { achaVoz(); speechSynthesis.speak(new SpeechSynthesisUtterance(' ')); }
  setTimeout(baixaTodas, 4000);
  $('inicio').hidden = true;
  if (continuar) { 
    // Quem salvou com outra duração de dia continua no mesmo dia e na mesma hora.
    const salvo = JSON.parse(localStorage.getItem('ilha')), k = DIA / (salvo.durDia || 240);
    S = Object.assign(novoEstado(), salvo, { tempo: salvo.tempo * k, ultimoSonho: (salvo.ultimoSonho || 0) * k, durDia: DIA });
    if (S.mapa) nos.splice(0, nos.length, ...S.mapa.map(([tipo, x, y, q, volta]) => ({ tipo, x: noRio(x, y) ? Math.round(rioX(y)) + 22 : x, y, q, volta, treme: 0 })).filter(n => !noMorro(n))); S.inv = { ...novoEstado().inv, ...S.inv }; atualizaSalvo(); aPreguica().volta = S.viu.lerdeza_golpe !== undefined ? 1e9 : 0; if (S.achouRio && !S.tem.filtro) S.cru = Math.max(1, S.cru); cam = { x: S.x, y: S.y }; comecaJogo('Olha quem voltou! Achei que tinha me largado aqui, voz.'); }
  else intro();
  window.Medicao?.envia('comecou_a_jogar', { nivel: S.nivel });
}
window.Medicao?.aviso($('avisoMedicao'));

$('novo').onclick = () => { retratos = []; localStorage.removeItem('ilhaDias'); inicia(false); };
$('versao').textContent = `Versão ${VERSAO}`;
try { const s = JSON.parse(localStorage.getItem('ilha')); if (s) $('continuar').textContent = `Continuar (${quandoFoi(s.tempo).toLowerCase()})`; } catch { /* sem jogo salvo */ }
$('continuar').onclick = () => inicia(true);
$('continuar').hidden = !localStorage.getItem('ilha');
$('pular').onclick = pulaIntro;
$('recolhe').onclick = () => { aberto = !aberto; if (!aberto) menuAtual = MENUS.raiz; pintaMenu(); };
$('parar').onclick = mandaParar;
$('cartaoOk').onclick = () => fechaCartao && fechaCartao();
document.querySelectorAll('#quanto button').forEach(b => b.onclick = () => {
  quanto = b.value === 'sempre' ? 'sempre' : +b.value;
  document.querySelectorAll('#quanto button').forEach(x => x.setAttribute('aria-pressed', x === b));
  pintaMenu();
});
function abreInventario() {
  acertaBau();
  const linha = (r, n, para) => {
    const e = document.createElement('li'), d = document.createElement('div'), b = document.createElement('strong'), m = document.createElement('small');
    b.textContent = NOMES[r][n === 1 ? 0 : 1]; m.textContent = `${n}, ${+(n * PESO[r]).toFixed(1)} kg`; d.append(b, m); e.append(icone(r), d);
    if (S.tem.bau) { const c = document.createElement('button'); c.textContent = para === 'bau' ? 'Guardar' : 'Pegar'; c.setAttribute('aria-label', `${c.textContent} ${b.textContent}`); c.onclick = () => { $('inventario').close(); escolhe({ txt: `${c.textContent} ${b.textContent}`, ordem: { t: 'mover', r, para } }); }; e.append(c); }
    return e;
  };
  const vazio = x => { const e = document.createElement('li'); e.textContent = x; return e; }, enche = (el, l, x) => el.replaceChildren(...(l.length ? l : [vazio(x)]));
  enche($('invMochila'), Object.keys(S.inv).filter(naMochila).map(r => linha(r, naMochila(r), 'bau')), 'Vazia.');
  enche($('invBau'), Object.keys(S.inv).filter(noBau).map(r => linha(r, noBau(r), 'mochila')), S.tem.bau ? 'Vazio.' : 'Ele ainda não tem um baú.');
  enche($('invEquipa'), [...emUso(), ...['roupa', 'cabaca', 'facaB', 'enxada', 'mochila', 'bota', 'serra', 'flauta'].filter(k => S.tem[k])].filter(Boolean).map(k => {
    const e = document.createElement('li'); e.append(icone(k), RECEITAS[k].n + (RESISTE[k] ? ` ${Math.round(estadoUso(k))}%` : ''));
    if (RESISTE[k] && estadoUso(k) < 100) { const c = document.createElement('button'); c.textContent = 'Consertar'; c.setAttribute('aria-label', `Consertar ${RECEITAS[k].n}`); c.onclick = () => { $('inventario').close(); escolhe({ txt: `Consertar ${RECEITAS[k].n}`, ordem: { t: 'reparar', k } }); }; e.append(c); }
    return e;
  }), 'Só a tanguinha.');
  $('invCarga').textContent = `Carregando ${carga()} kg`;
  $('invGuarda').textContent = S.tem.bau ? 'Guardar tudo' : 'Fazer um baú'; $('invPrepara').hidden = !S.tem.bau;
  $('inventario').showModal();
}
$('fechaInventario').onclick = () => $('inventario').close();
$('invGuarda').onclick = () => { $('inventario').close(); escolhe(S.tem.bau ? { txt: 'Guardar tudo no baú', ordem: { t: 'guardar' } } : { txt: 'Fazer um baú', ordem: { t: 'fazer', k: 'bau', n: 1 } }); };
$('invPrepara').onclick = () => { $('inventario').close(); escolhe({ txt: 'Preparar expedição', ordem: { t: 'preparar' } }); };
$('mochila').onclick = abreInventario;
function abreDiario() {
  const li = (l, el) => el.replaceChildren(...l.map(([a, b]) => { const e = document.createElement('li'); if (b) { const s = document.createElement('strong'); s.textContent = a; e.append(s, b); } else e.textContent = a; return e; }));
  $('diarioTempo').textContent = tempoAqui();
  li(S.achados.length ? S.achados.map(i => [ACHADOS[i].n, ACHADOS[i].txt]) : [['Nenhuma pista ainda. Mande procurar uma!']], $('pistas'));
  li(S.sonhos ? SONHOS.slice(0, S.sonhos).map(m => [m.n, m.txt]) : [['Nada ainda. Quando ele dorme, às vezes sonha com alguma coisa.']], $('sonhos'));
  li([...(S.sonhos < 6 ? [['O que aconteceu com ele?']] : []), ['Por que ele veio parar aqui?'], ...(S.sonhos >= SONHOS.length ? [['Quem mais acordou neste tempo?'], ['Por que só ele escuta a voz do céu?']] : []), ...PERGUNTAS_ABERTAS.filter(([, i]) => achou(i))].map(([a]) => [a]), $('perguntas'));
  $('diario').showModal();
}
$('fechaDiario').onclick = () => $('diario').close();
function trocaSom() { vozLigada = !vozLigada; localStorage.setItem('ilhaSom', vozLigada ? 'sim' : 'nao'); pintaMenu(); }
let auto = localStorage.getItem('ilhaAuto') === 'sim', esperaAuto = 0;
window.Medicao?.pausa(auto);
function trocaAuto() {
  auto = !auto; aberto = !auto; localStorage.setItem('ilhaAuto', auto ? 'sim' : 'nao'); esperaAuto = 0; window.Medicao?.pausa(auto); if (!auto) window.Medicao?.envia('comecou_a_jogar', { nivel: S.nivel });
  if (auto) abreMenu('raiz'); else pintaMenu();
  pintaControles();
}
$('autoPara').onclick = $('botaoAuto').onclick = trocaAuto;
function trocaPausa() {
  pausado = !pausado; document.body.classList.toggle('pausado', pausado); $('pausado').hidden = !pausado; pintaControles();
  if (pausado) {
    for (const c of contagens) { clearTimeout(c.id); c.resta = Math.max(0, c.resta - (performance.now() - c.desde)); }
    vozVez++; if (window.speechSynthesis) speechSynthesis.cancel();
    if (audio) audio.suspend().catch(() => {});
    if (!emIntro) salva();
  } else {
    acordaSom().catch(() => {});
    for (const c of contagens) c.liga();
    if (repeteFala) repeteFala();
  }
}
function pintaControles() {
  $('botaoPausa').replaceChildren(icone(pausado ? 'toca' : 'pausa')); $('botaoPausa').setAttribute('aria-label', pausado ? 'Continuar o jogo' : 'Pausar o jogo'); $('botaoPausa').title = pausado ? 'Continuar (P)' : 'Pausar (P)'; $('botaoPausa').setAttribute('aria-pressed', pausado);
  $('botaoAuto').replaceChildren(icone('sozinho')); $('botaoAuto').setAttribute('aria-label', 'Jogar automático'); $('botaoAuto').title = auto ? 'Automático ligado' : 'Automático desligado'; $('botaoAuto').setAttribute('aria-pressed', auto);
}
$('botaoPausa').onclick = $('pausado').onclick = trocaPausa;
// Escolher o dia com o jogo andando atrapalha: ele para enquanto a lista está aberta.
$('botaoVolta').onclick = () => { if (emIntro) return; if (menuAtual === MENUS.tempo && aberto) { aberto = !auto; if (pausado) trocaPausa(); return abreMenu('raiz'); } if (!pausado) trocaPausa(); abreMenu('tempo'); aberto = true; pintaMenu(); };
$('botaoVolta').replaceChildren(icone('volta'));
pintaControles();
// Faz o que um jogador faria: resolve a ficha aberta ou toca na primeira sugestão, com pausa pra dar tempo de ver.
let insiste = 0, ultimoPede = null;
function jogaSozinho(dt) {
  if (!auto || $('inventario').open || $('diario').open || $('galeria').open) return;
  if (fechaCartao) { if ((esperaAuto += dt) > 5) { esperaAuto = 0; fechaCartao(); } return; }
  if (fila.length || conversando || pendente || quemFala) { esperaAuto = 0; return; }
  if ((esperaAuto += dt) < 1.4) return;
  esperaAuto = 0;
  // Ficha aberta também respeita o relógio: de tardinha só monta o que já tem tudo na mão.
  if (S.alvo && tardeAgora() && !(alvoPronto() && hora() < SOSSEGO)) { S.alvo.pai = null; fechaFicha(); }
  const b = S.alvo && [$('fichaVai'), ...$('fichaLista').querySelectorAll('button')].find(x => !x.hidden && !x.disabled);
  // Botão que não vira trabalho depois de 3 toques é beco sem saída (o forno que a chuva derreteu, por exemplo): larga e segue a vida.
  const pede = b && JSON.stringify([S.alvo, b.id, S.inv]); insiste = pede === ultimoPede ? insiste + 1 : 0; ultimoPede = pede;
  if (b && insiste < 3) return b.click();
  if (S.alvo) { if (b) S.alvo.pai = null; fechaFicha(); }
  const s = sugestao(); if (s.ordem.t === 'dormir' && (hora() >= 17.5 || hora() < 4.5)) return boaNoite();
  escolhe(s);
}
function trocaNarra() {
  narra = !narra; localStorage.setItem('ilhaNarra', narra ? 'sim' : 'nao');
  if (!narra && window.speechSynthesis) speechSynthesis.cancel();
  pintaMenu();
  if (narra) conversa(() => fala('heroi', 'Bip bop! Agora eu falo.'));
}
$('verSprites2').onclick = abreGaleria;
$('comRoupa').onchange = abreGaleria;
$('fechaGaleria').onclick = () => $('galeria').close();
$('galeria').onclose = () => cancelAnimationFrame(galeria);
tela.onclick = () => { if (pausado) trocaPausa(); else if (pulaFala) pulaFala(); };
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || $('painel').hidden || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key.toLowerCase() === 'p') return trocaPausa();
  const o = e.key === '0' ? opcoes.find(x => x.volta) : /^[1-9]$/.test(e.key) && opcoes.filter(x => !x.semNumero)[e.key - 1];
  if (o) escolhe(o);
});
addEventListener('resize', mede);
mede();

// Versão nova publicada: troca sozinho, mas só na tela inicial ou quando ele volta pro jogo.
let temNova = false;
const troca = () => { if (temNova && (!$('inicio').hidden || !document.hidden && !emIntro)) { if ($('inicio').hidden) salva(); location.reload(); } };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (!emIntro) salva(); return; }
  acordaSom().catch(() => {}); if (temNova) troca(); else if (registro) registro.update().catch(() => {});
});
document.addEventListener('pointerdown', () => { acordaSom().catch(() => {}); });
let antes = performance.now(), contaPainel = 0, contaSalva = 0;
requestAnimationFrame(function quadro(agora) {
  requestAnimationFrame(quadro); // primeiro: se algo falhar aqui dentro, o jogo não congela
  const dt = Math.max(0, Math.min(.05, (agora - antes) / 1000)); antes = agora; // o primeiro quadro pode vir com hora de antes do carregamento
  if (!pausado) atualiza(dt);
  pinta();
  if (pausado) return;
  if (!emIntro) jogaSozinho(dt);
  if ((contaSalva += dt) > 3 && !emIntro) { contaSalva = 0; vigiaTempo(); salva(); }
  if ((contaPainel += dt) > .25 && !emIntro) { contaPainel = 0; pintaPainel(); }
});
let registro = null;
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const jaTinha = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (jaTinha) { temNova = true; if (!$('inicio').hidden) troca(); } });
  navigator.serviceWorker.register('sw.js').then(r => { registro = r; });
}
