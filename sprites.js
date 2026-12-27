// Todos os desenhos do jogo, feitos pixel a pixel por código (sem imagem externa).
const CONTORNO = [38, 24, 32];

function criaTela(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function contorna(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  const img = g.getImageData(0, 0, w, h), d = img.data;
  const cheio = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) cheio[i] = d[i * 4 + 3] > 0 ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (cheio[i]) continue;
    if ((x && cheio[i - 1]) || (x < w - 1 && cheio[i + 1]) || (y && cheio[i - w]) || (y < h - 1 && cheio[i + w])) {
      d[i * 4] = CONTORNO[0]; d[i * 4 + 1] = CONTORNO[1]; d[i * 4 + 2] = CONTORNO[2]; d[i * 4 + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

function desenho(w, h, fn) {
  const c = criaTela(w, h), g = c.getContext('2d', { willReadFrequently: true });
  const r = (x, y, lw, lh, cor) => { g.fillStyle = cor; g.fillRect(Math.round(x), Math.round(y), lw, lh); };
  const linha = (x0, y0, x1, y1, e, cor) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n - (e >> 1), y0 + (y1 - y0) * i / n - (e >> 1), e, e, cor);
  };
  // Luz vindo de cima e da esquerda, igual em todos os objetos.
  const bola = (cx, cy, rx, ry, tons) => {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) > 1) continue;
      const luz = -(x / rx) * 0.45 - (y / ry) * 0.75 + (((x * 7 + y * 13) & 3) - 1.5) * 0.09;
      r(cx + x, cy + y, 1, 1, luz > 0.38 ? tons[0] : luz > -0.3 ? tons[1] : tons[2]);
    }
  };
  fn({ r, linha, bola });
  return contorna(c);
}

/* ---------- PERSONAGEM ---------- */
const PELE = '#dd9c6c', PELE_S = '#b87650', PELE_L = '#f2bb8b';
const CAB = '#4b2c22', CAB_L = '#74462c';
const TANGA = '#c98a3a', TANGA_S = '#94602a';
const ROUPA = '#7fa348', ROUPA_S = '#587836', ROUPA_L = '#a5c464';
const PRETO = '#23161c', BOCA = '#8c4a3a';

// q = quantidade de quadros, v = quadros por segundo
const POSES = {
  parado: { nome: 'Parado', q: 2, v: 2 },
  andar: { nome: 'Andando', q: 4, v: 8 },
  olhar: { nome: 'Ouvindo, olha pra cima', q: 2, v: 2 },
  pensar: { nome: 'Pensando', q: 2, v: 2 },
  falar: { nome: 'Respondendo', q: 4, v: 8 },
  susto: { nome: 'Susto', q: 2, v: 8 },
  vergonha: { nome: 'Com vergonha', q: 2, v: 3 },
  pegar: { nome: 'Colhendo', q: 2, v: 5 },
  cortar: { nome: 'Cortando', q: 3, v: 7 },
  minerar: { nome: 'Minerando', q: 3, v: 7 },
  martelar: { nome: 'Construindo', q: 3, v: 8 },
  comer: { nome: 'Comendo', q: 6, v: 4 },
  beber: { nome: 'Bebendo', q: 6, v: 4 },
  assar: { nome: 'Assando no espeto', q: 4, v: 3 },
  mexer: { nome: 'Mexendo o caldo', q: 4, v: 5 },
  ferver: { nome: 'Fervendo com pedra quente', q: 4, v: 2 },
  tecer: { nome: 'Trançando fibra', q: 4, v: 5 },
  esfregar: { nome: 'Fazendo fogo', q: 4, v: 9 },
  cavar: { nome: 'Cavando', q: 3, v: 5 },
  empilhar: { nome: 'Empilhando pedra', q: 4, v: 4 },
  regar: { nome: 'Regando', q: 2, v: 4 },
  espreitar: { nome: 'De olho no peixe', q: 2, v: 2 },
  fincar: { nome: 'Espetando o peixe', q: 3, v: 5 },
  lancar: { nome: 'Atirando a lança', q: 3, v: 5 },
  atirar: { nome: 'Atirando de arco', q: 4, v: 5 },
  tocar: { nome: 'Tocando flauta', q: 4, v: 4 },
  raspar: { nome: 'Alisando com pedra', q: 4, v: 8 },
  remar: { nome: 'Remando', q: 4, v: 4 },
  banho: { nome: 'Tomando banho', q: 4, v: 5 },
  feliz: { nome: 'Comemorando', q: 2, v: 5 },
  dormir: { nome: 'Dormindo', q: 2, v: 1 },
};
// Danças: posição das mãos e dos pés em cada quadro. dy sobe e desce o corpo.
const DANCAS = {
  forro: { nome: 'Forrozinho', v: 5, tom: [392, 0, 440, 392, 330, 0, 392, 0], maos: [[[18, 33], [31, 28]], [[18, 33], [31, 27]], [[8, 28], [21, 33]], [[8, 27], [21, 33]]], pes: [[[13, 43], [22, 43]], [[17, 41], [22, 43]], [[17, 43], [26, 43]], [[17, 43], [22, 41]]], dy: [0, -1, 0, -1] },
  samba: { nome: 'Sambinha', v: 9, tom: [523, 523, 0, 587, 0, 523, 440, 0], maos: [[[9, 31], [29, 25]], [[8, 28], [31, 28]], [[10, 25], [30, 31]], [[8, 28], [31, 28]]], pes: [[[19, 43], [23, 40]], [[14, 43], [24, 43]], [[16, 40], [20, 43]], [[15, 43], [25, 43]]], dy: [-1, 0, -1, 0] },
  robo: { nome: 'Robozinho', v: 3, tom: [220, 0, 220, 330, 220, 0, 165, 0], maos: [[[8, 20], [31, 36]], [[8, 28], [31, 28]], [[8, 36], [31, 20]], [[8, 28], [31, 28]]], pes: [[[15, 43], [24, 43]], [[15, 43], [24, 43]], [[15, 43], [24, 43]], [[15, 43], [24, 43]]], dy: [0, 1, 0, 1], serio: true },
  // Os dois braços vão juntos pro mesmo lado, que nem maré.
  onda: { nome: 'Ondinha', v: 4, tom: [440, 494, 523, 494, 440, 392, 440, 0], maos: [[[5, 26], [13, 31]], [[15, 33], [24, 33]], [[26, 31], [34, 26]], [[15, 33], [24, 33]]], pes: [[[15, 43], [23, 41]], [[17, 43], [22, 43]], [[16, 41], [24, 43]], [[17, 43], [22, 43]]], dy: [0, 1, 0, 1] },
  // Roda no lugar de braço cruzado, senão parece que está batendo asa.
  giro: { nome: 'Pião maluco', v: 9, tom: [523, 587, 659, 784, 659, 587, 523, 0], maos: [[[21, 32], [18, 32]], [[23, 32], [24, 31]], [[17, 32], [22, 32]], [[23, 32], [24, 31]]], pes: [[[18, 43], [21, 43]], [[19, 43], [21, 42]], [[18, 43], [21, 43]], [[19, 42], [21, 43]]], dy: [0, -1, 0, -1] },
};
for (const [k, d] of Object.entries(DANCAS)) POSES[k] = { nome: d.nome, q: 4, v: d.v };
const GOLPES = new Set(['cortar', 'minerar', 'martelar', 'cavar']);
const DE_LADO = new Set(['remar', 'raspar', 'assar', 'mexer', 'ferver', 'esfregar', 'empilhar', 'regar', 'espreitar', 'fincar', 'lancar', 'atirar']), AGACHA = { assar: 5, ferver: 5, mexer: 4, esfregar: 6, raspar: 5, espreitar: 1, regar: 1 };
// Gesto que acontece uma vez só: acompanha o andamento da tarefa em vez de repetir.
const UMA_VEZ = new Set(['fincar', 'lancar', 'atirar']);
const SO_FRENTE = new Set(['olhar', 'pensar', 'falar', 'susto', 'vergonha', 'comer', 'beber', 'feliz', 'dormir', 'tecer', 'banho', 'tocar']);
const guardaQuadros = new Map();

// Comida e bebida na mão dele. mordida = já deu a primeira dentada.
function naMao({ r, linha }, k, x, y, mordida, vira) {
  if (k === 'peixeA') { linha(x - 9, y + 1, x + 9, y + 1, 1, '#8a5a33'); if (mordida) { r(x - 5, y, 5, 1, '#fdf6e0'); r(x - 4, y - 1, 1, 3, '#fdf6e0'); r(x - 2, y - 1, 1, 3, '#fdf6e0'); } const a = mordida ? 0 : -5; r(x + a, y - 2, 5 - a, 5, '#b8702c'); r(x + a, y - 2, 5 - a, 1, '#f0b060'); r(x + 5, y - 3, 2, 7, '#7c4320'); }
  else if (k === 'carneA') { r(x + 3, y + 1, 6, 2, '#fdf6e0'); r(x + 8, y, 2, 4, '#fdf6e0'); const a = mordida ? 0 : -5; r(x + a, y - 3, 5 - a, 7, '#9a5528'); r(x + a, y - 3, 5 - a, 2, '#d08a4a'); if (mordida) r(x, y - 1, 1, 4, '#e8a08a'); }
  else if (k === 'mariscada') { r(x - 6, y - 1, 13, 2, '#e8d2a0'); r(x - 6, y + 1, 13, 5, '#b8683f'); r(x - 6, y + 1, 13, 1, '#e0976a'); (mordida ? [3] : [-4, 0, 4]).forEach(a => { r(x + a - 1, y - 3, 3, 3, '#39434f'); r(x + a - 1, y - 3, 2, 1, '#e8a05a'); }); }
  else if (k === 'ica') { const w = mordida ? 3 : 6; r(x - 3, y - 2, w, 5, '#7a4322'); r(x - 3, y - 2, w, 2, '#b8703a'); r(x - 2, y - 2, 1, 1, '#f0b878'); if (!mordida) r(x + 3, y, 2, 2, '#4f2a16'); }
  else if (k === 'assado') { linha(x - 8, y, x + 8, y, 1, '#8a5a33'); (mordida ? [2, 6] : [-6, -2, 2, 6]).forEach(a => { r(x + a - 1, y - 2, 3, 4, '#b8582c'); r(x + a - 1, y - 2, 2, 1, '#f0a050'); }); }
  else if (k === 'agua') { r(x - 3, y - 1, 7, 6, '#c98a3a'); r(x - 3, y - 1, 2, 5, '#f0c070'); r(x - 1, y - 4, 3, 3, '#8a5a24'); }
  else if (k === 'elixir') { r(x - 3, y - 1, 7, 5, '#e0456a'); r(x - 3, y - 1, 2, 3, '#ff9ab0'); r(x - 1, y - 4, 3, 3, '#cfe8ee'); }
  else if (k === 'mao') { r(x - 4, y - 2, 8, 2, '#6fd0e8'); r(x - 3, y - 2, 3, 1, '#e8fbf4'); if (vira) { r(x - 4, y + 4, 1, 2, '#6fd0e8'); r(x + 4, y + 6, 1, 2, '#6fd0e8'); } }
  else if (k === 'cuia' || k === 'soro') { if (!vira) r(x - 5, y - 2, 11, 2, '#9fe0f0'); r(x - 5, y, 11, 2, '#c98a4a'); r(x - 4, y + 2, 9, 3, '#8a5a33'); }
  else { const w = mordida ? 3 : 5; r(x - 2, y - 2, w, 5, '#d8344a'); r(x - 2, y - 2, 2, 1, '#ff9aa6'); r(x, y - 3, 1, 1, '#5d9a40'); if (mordida) r(x, y - 1, 1, 3, '#ffd9c0'); }
}

// Desenhado numa área de 40x48 com margem pra ferramenta não cortar: quadro final 56x56, pés em (28, 48).
// Troca cores prontas por outras: serve pra roupa nova e pra gente nova sem desenhar tudo de novo.
const ROUPA_COURO = { [ROUPA]: '#9a6030', [ROUPA_S]: '#6b3f1e', [ROUPA_L]: '#c08a50' };
function tinge(c, mapa) {
  const e = criaTela(c.width, c.height), g = e.getContext('2d'), n = h => parseInt(h.slice(1), 16), m = new Map(Object.entries(mapa).map(([a, b]) => [n(a), n(b)])); g.drawImage(c, 0, 0);
  const d = g.getImageData(0, 0, e.width, e.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const t = p[i + 3] && m.get(p[i] << 16 | p[i + 1] << 8 | p[i + 2]); if (t !== undefined && t !== 0) { p[i] = t >> 16; p[i + 1] = t >> 8 & 255; p[i + 2] = t & 255; } }
  g.putImageData(d, 0, 0); return e;
}
function quadroHeroi(pose, f, dir, vestido, ferramenta) {
  if ((GOLPES.has(pose) || DE_LADO.has(pose)) && dir !== 'esq') dir = 'dir';
  if (pose === 'cavar' && ferramenta !== 'enxada') ferramenta = 'vara';
  const danca = DANCAS[pose];
  if (SO_FRENTE.has(pose) || danca) dir = pose === 'giro' ? ['baixo', 'dir', 'cima', 'esq'][f] : 'baixo';
  const chave = [pose, f, dir, vestido, ferramenta].join();
  if (guardaQuadros.has(chave)) return guardaQuadros.get(chave);

  let c = desenho(56, 56, k => {
    const r = (x, y, w, h, cor) => k.r(x + 8, y + 4, w, h, cor), linha = (a, b, c, d, e, cor) => k.linha(a + 8, b + 4, c + 8, d + 4, e, cor);
    const golpe = GOLPES.has(pose), lado = dir === 'dir' || dir === 'esq', costas = dir === 'cima';
    const praCima = pose === 'olhar' || pose === 'pensar' || pose === 'falar';
    let dy = 0;
    if (['parado', 'olhar', 'pensar', 'vergonha'].includes(pose)) dy = f % 2;
    if (pose === 'andar') dy = f % 2 ? -1 : 0;
    if (pose === 'pegar') dy = 4 + f;
    if (pose === 'beber' && ferramenta === 'mao') dy = f < 2 ? 5 : 1;
    if (AGACHA[pose]) dy = AGACHA[pose];
    if (pose === 'mexer' || pose === 'espreitar') dy += f % 2;
    if (pose === 'empilhar') dy = [6, 3, 1, 3][f];
    if (pose === 'fincar') dy = [0, 3, 4][f];
    if (pose === 'tecer') dy = 5;
    if (pose === 'banho') dy = 4 + f % 2;
    if (golpe) dy = f === 2 ? 2 : 0;
    const pulo = pose === 'feliz' && f ? -4 : 0;
    dy += pulo;
    if (danca) dy = danca.dy[f];

    // Pernas
    let pe = lado ? [[18, 43], [22, 43]] : [[17, 43], [22, 43]];
    if (pose === 'andar') {
      const p = [1, 0, -1, 0][f];
      pe = lado ? [[20 + p * 4, 43 - (f === 1 ? 2 : 0)], [20 - p * 4, 43 - (f === 3 ? 2 : 0)]]
        : [[17, 43 - (f === 0 ? 3 : 0)], [22, 43 - (f === 2 ? 3 : 0)]];
    }
    if (golpe) pe = [[16, 43], [24, 43]];
    if (danca) pe = danca.pes[f];
    if (pose === 'lancar' || pose === 'atirar' || pose === 'fincar') pe = [[15, 43], [24, 43]];
    if (AGACHA[pose] > 3) pe = [[16, 43], [23, 43]];
    if (pose === 'tecer') pe = [[24, 43], [15, 43]];
    const quadril = lado ? [19, 21] : [17, 22], qy = 36 + Math.min(dy, 3);
    [1, 0].forEach(i => {
      const cor = i ? PELE_S : PELE;
      linha(quadril[i], qy, pe[i][0], pe[i][1] + pulo, 3, cor);
      r(pe[i][0] - 1, pe[i][1] + pulo, lado ? 4 : 3, 2, cor);
    });

    // Mãos: [esquerda, direita]
    let m = lado ? [[19, 35], [21, 35]] : [[12, 35], [27, 35]];
    if (pose === 'andar') {
      const p = [1, 0, -1, 0][f];
      m = lado ? [[20 - p * 5, 34], [20 + p * 5, 34]] : [[12, 35 - p], [27, 35 + p]];
    }
    if (pose === 'falar') m = f < 2 ? [[10, 31], [29, 31]] : [[12, 34], [30, 28]];
    if (pose === 'pensar') m = [[23, 33], [23, 26]];
    if (pose === 'vergonha') m = [[18, 36], [21, 36]];
    if (pose === 'susto') m = [[8, 22 + f], [31, 22 + f]];
    if (pose === 'feliz') m = [[8, 16 + pulo], [31, 16 + pulo]];
    if (pose === 'pegar') m = lado ? [[27, 36 - f], [28, 34 + f]] : [[16, 38 - f], [23, 38 + f]];
    // Olha a comida, leva até a boca, morde e mastiga com ela abaixada. Bebendo, a vasilha fica virada na boca.
    const refeicao = pose === 'comer' || pose === 'beber', [prato, dentada] = refeicao && ferramenta ? ferramenta.split(':') : [], ma = refeicao ? (pose === 'comer' ? [35, 31, 27, 27, 32, 33] : prato === 'mao' ? [40, 37, 27, 26, 27, 34] : [35, 30, 26, 25, 26, 33])[f] : 0;
    if (refeicao) m = pose === 'comer' && (!prato || prato === 'fruta') ? [[12, 35], [22, ma]] : [[15, ma], [25, ma]];
    if (golpe) m = [[[14, 17], [14, 17]], [[26, 20], [27, 21]], [[29, 33], [30, 33]]][f];
    if (danca) m = danca.maos[f];
    if (pose === 'assar') m = [[25, 36], [28, 35]];
    if (pose === 'ferver') m = [[27, [27, 31, 34, 31][f]], [26, [29, 33, 36, 33][f]]];
    if (pose === 'mexer') m = [[28 + [0, 2, 3, 1][f], 32 + [0, 1, 0, -1][f]], [26, 37]];
    if (pose === 'tecer') m = [[[13, 36], [15, 33], [13, 36], [16, 38]][f], [[25, 33], [27, 36], [24, 38], [26, 36]][f]];
    if (pose === 'esfregar') { const d = [0, 3, 6, 3][f]; m = [[f % 2 ? 29 : 27, 31 + d], [f % 2 ? 27 : 29, 31 + d]]; }
    if (pose === 'empilhar') m = [[[27, 39], [27, 35], [30, 31], [28, 33]][f], [[29, 39], [29, 35], [32, 31], [29, 33]][f]];
    if (pose === 'regar') m = [[29, 30], [28, 31]];
    if (pose === 'espreitar') m = [[17, 22], [25, 27]];
    if (pose === 'fincar') m = [[[16, 19], [27, 28], [28, 32]][f], [[24, 24], [32, 33], [33, 38]][f]];
    if (pose === 'lancar') m = [[[11, 21], [18, 19], [31, 26]][f], [[29, 26], [28, 29], [17, 33]][f]];
    if (pose === 'atirar') m = [[[28, 29], [21, 28], [16, 28], [15, 26]][f], [32, 28]];
    if (pose === 'raspar') m = [[27 + [0, 3, 6, 3][f], 35], [25, 38]];
    if (pose === 'tocar') m = [[25, 26 + (f === 1 ? 1 : 0)], [31, 27 + (f === 3 ? 1 : 0)]];
    if (pose === 'remar') m = [[[29, 27], [30, 30], [25, 32], [22, 29]][f], [[27, 33], [26, 36], [20, 37], [19, 35]][f]];
    if (pose === 'banho') m = [[[14, 13], [13, 16], [17, 33], [22, 32]][f], [[22, 32], [17, 33], [26, 16], [25, 13]][f]];
    const ombro = lado ? [[19, 29 + dy], [21, 29 + dy]] : [[14, 29 + dy], [25, 29 + dy]];
    const braco = i => {
      const [hx, hy] = m[i], [ox, oy] = ombro[i];
      linha(ox, oy, hx, hy, 3, i ? PELE_S : PELE);
      if (vestido) linha(ox, oy, ox + (hx - ox) * .35, oy + (hy - oy) * .35, 3, i ? ROUPA_S : ROUPA);
      r(hx - 1, hy - 1, 3, 3, PELE_L);
    };
    if (lado) braco(1);

    if (golpe && ferramenta) {
      const [hx, hy] = m[1], [px, py] = [[-7, -8], [6, -10], [8, 3]][f];
      const x = hx + px, y = hy + py, metal = { B: ['#d9a227', '#fff0a0', '#e6b52e'], P: ['#a9b7ad', '#f1f6f0', '#c6d2c8'] }[ferramenta.slice(-1)];
      // Pra montar, ele bate com pedra na mão: martelo de cabo ele nunca fez.
      if (ferramenta !== 'martelo') linha(hx, hy, x, y, 2, '#8a5a33');
      if (ferramenta === 'lanca') { linha(hx - px, hy - py, hx + px * 1.3, hy + py * 1.3, 2, '#a06f45'); linha(hx + px * 1.1, hy + py * 1.1, hx + px * 1.5, hy + py * 1.5, 3, '#c3cbc9'); }
      else if (ferramenta === 'arco') { linha(hx + 3, hy - 8, hx + 7, hy, 2, '#a06f45'); linha(hx + 7, hy, hx + 3, hy + 8, 2, '#a06f45'); linha(hx + 3, hy - 8, hx + 3, hy + 8, 1, '#fdf6e0'); }
      else if (ferramenta === 'enxada') linha(x, y, x + (f === 2 ? -2 : 5), y + (f === 2 ? 6 : 3), 4, '#8e9aa3');
      else if (ferramenta === 'vara') { linha(hx - px * .8, hy - py * .8, x, y, 2, '#a06f45'); linha(x, y, x + px * .45, y + py * .45, 3, '#c3cbc9'); }
      else if (ferramenta === 'martelo') { const a = hx + px * .35, b = hy + py * .35; r(a - 3, b - 4, 8, 7, '#8f9c9f'); r(a - 3, b - 4, 8, 2, '#c3cbc9'); r(a + 3, b - 2, 2, 5, '#647178'); }
      else if (ferramenta.startsWith('picareta')) {
        const n = Math.hypot(px, py), ox = -py / n, oy = px / n;
        linha(x - ox * 6, y - oy * 6, x + ox * 6, y + oy * 6, 2, metal ? metal[2] : '#aab6bd');
      } else {
        r(x - 3, y - 3, 6, 6, metal ? metal[0] : '#8e9aa3'); r(x - 3, y - 3, 6, 2, metal ? metal[1] : '#cfd8dc');
      }
    }

    // Tronco
    const tx = lado ? 16 : 15, tw = lado ? 8 : 10, ty = 27 + dy, th = Math.max(7, 10 - Math.max(0, dy - 3));
    r(tx, ty, tw, th, vestido ? ROUPA : PELE);
    r(tx + tw - 2, ty, 2, th, vestido ? ROUPA_S : PELE_S);
    r(tx, ty, tw, 1, PELE_S);
    if (vestido) {
      for (let i = 0; i < tw; i += 3) r(tx + i, ty + 2, 1, th - 2, ROUPA_L);
      if (!costas && !lado) r(19, ty + 1, 2, 3, PELE);
    } else if (!costas && !lado) {
      r(17, ty + 3, 2, 1, PELE_L); r(21, ty + 3, 2, 1, PELE_L); r(20, ty + 6, 1, 1, PELE_S);
    }
    const ny = ty + th - 3;
    r(tx, ny, tw, 2, vestido ? '#8a5a33' : TANGA_S);
    r(tx, ny + 2, tw, 2, vestido ? ROUPA_S : TANGA);
    r(tx + 2, ny + 2, tw - 4, vestido ? 3 : 5, vestido ? ROUPA_S : TANGA);
    if (!vestido) { r(tx + 3, ny + 3, 1, 3, TANGA_S); r(tx + tw - 4, ny + 3, 1, 2, TANGA_S); }

    const maoNoRosto = pose === 'pensar' || pose === 'tocar' || refeicao;
    if (pose === 'raspar' && ferramenta) { // polindo: pedra chata, areia molhada em cima e a lâmina indo e voltando
      const mar = ferramenta === 'polirMar', a = m[0][0]; r(20, 41, 24, 5, '#8f9c9f'); r(20, 41, 24, 1, '#c3cbc9'); r(20, 45, 24, 1, '#647178'); r(23, 40, 18, 2, mar ? '#f0d9a0' : '#c2a070'); for (let i = 0; i < 5; i++) r(24 + i * 3 + (f & 1), 40 + (i & 1), 1, 1, mar ? '#fff8e6' : '#9fe0f0');
      r(a - 3, 35, 10, 5, '#5f6f6a'); r(a - 3, 35, 10, 1, '#93a59c'); r(a + 6, 36, 2, 4, mar ? '#5f6f6a' : '#f1f6f0');
    } else if (pose === 'raspar') { r(22, 40, 20, 4, '#a06f45'); r(22, 40, 20, 1, '#dba869'); r(m[0][0] - 2, 36, 8, 4, '#8f9c9f'); r(m[0][0] - 2, 36, 8, 1, '#c3cbc9'); }
    if (pose === 'remar') { const [a, b] = m[0], [x, y] = m[1], ex = x + (x - a) * 1.5, ey = y + (y - b) * 1.6; linha(a, b, ex, ey, 2, '#a06f45'); linha(ex - 1, ey, ex + (x - a) * .5, ey + 5, 4, '#dba869'); }
    // O que ele segura enquanto trabalha.
    if (pose === 'assar') {
      const [oq, ponto = 0] = (ferramenta || 'peixeA:1').split(':'), sobe = f % 2, cor = (oq === 'assado' ? ['#d8344a', '#c8442c', '#b8582c', '#a04a24'] : oq === 'carneA' ? ['#cf4a55', '#b85a45', '#9a5528', '#8a4a24'] : ['#7fa9bd', '#a8a08a', '#c08a48', '#b8702c'])[ponto], luz = ['#ffb0b8', '#ffc0a0', '#f0b060', '#f0b060'][ponto];
      linha(24, 37, 43, 32 - sobe, 1, '#a06f45');
      if (oq === 'assado') [33, 37, 41].forEach(x => { r(x - 1, 32 - sobe, 3, 4, cor); r(x - 1, 32 - sobe, 2, 1, luz); });
      else if (oq === 'carneA') { r(34, 29 - sobe, 9, 7, cor); r(35, 29 - sobe, 6, 2, luz); r(37, 32 - sobe, 2, 2, '#fdf6e0'); }
      else { r(34, 30 - sobe, 8, 5, cor); r(34, 30 - sobe, 8, 1, luz); r(31, 29 - sobe, 3, 7, cor); r(40, 31 - sobe, 1, 1, PRETO); }
    }
    const cuia = (x, y, caldo) => { r(x - 7, y, 15, 2, caldo); r(x - 7, y + 2, 15, 3, '#8a5a33'); r(x - 7, y + 2, 15, 1, '#c98a4a'); r(x - 5, y + 5, 11, 2, '#6d4229'); };
    if (pose === 'mexer') { const a = [0, 2, 3, 1][f]; r(29, 36, 15, 2, ferramenta === 'agua' ? '#9fe0f0' : '#e0705c'); r(28, 38, 17, 2, '#e0976a'); r(29, 40, 15, 5, '#b8683f'); r(29, 40, 3, 5, '#d08355'); r(31, 45, 11, 2, '#86452a');  linha(28 + a, 28, 37 - a, 39, 2, '#a06f45'); r(33 + f, 33 - f * 2, 2, 2, '#fff'); }
    // Pinça de galho soltando a pedra em brasa dentro da cuia.
    if (pose === 'ferver') { const y = [27, 32, 38, 38][f]; cuia(36, 39, '#9fe0f0'); linha(27, m[0][1], 34, y, 1, '#a06f45'); linha(27, m[0][1] + 3, 34, y + 3, 1, '#a06f45'); if (f < 2) { r(34, y, 5, 5, '#e8622a'); r(35, y, 3, 2, '#ffd45c'); } else { r(32, 36, 3, 3, '#fff'); r(38, 34 - f, 3, 3, '#fff'); r(35, 30 - f, 2, 2, '#dff3f5'); } }
    if (pose === 'pegar' && ferramenta === 'cuia') cuia(lado ? 31 : 20, 38, '#9fe0f0');
    if (pose === 'pegar' && ferramenta === 'semente') { const x = lado ? 30 : 20; r(x - 5, 43, 11, 2, '#7b4f30'); r(x - 2, 37 + f * 3, 4, 4, '#d8344a'); r(x - 2, 37 + f * 3, 2, 1, '#ff9aa6'); }
    if (pose === 'tecer') { r(14, 36, 12, 5, '#8faf45'); for (let i = 0; i < 4; i++) r(14 + i * 3 + f % 2, 36, 1, 5, '#c3cf5d'); linha(20, 37, m[0][0], m[0][1], 1, '#c3cf5d'); linha(20, 37, m[1][0], m[1][1], 1, '#c3cf5d'); }
    if (pose === 'esfregar') { linha(28, 26, 28, 43, 2, f % 2 ? '#a06f45' : '#8a5a33'); r(22, 43, 14, 3, '#7b4f30'); r(22, 43, 14, 1, '#a06f45'); r(27, 42, 3, 1, f % 2 ? '#ff9b3d' : '#ffd45c'); r(31 + f % 2, 39 - f * 3, 2, 2, '#dfe5e6'); }
    if (pose === 'empilhar') { const [x, y] = m[1]; r(x - 3, y - 6, 10, 7, '#8f9c9f'); r(x - 2, y - 6, 8, 2, '#c3cbc9'); }
    if (pose === 'regar') { linha(29, 28, 36, 31, 5, '#8a5a33'); linha(29, 27, 36, 30, 2, '#c98a4a'); [[37, 33], [39, 37], [38, 41]].forEach(([x, y]) => r(x + f, y + f * 2, 1, 3, '#6fd0e8')); }
    const ponta = ferramenta === 'lancaB' || ferramenta === 'arpao' ? '#e6b52e' : '#c3cbc9';
    if (pose === 'espreitar') { linha(12, 18, 38, 36, 2, '#a06f45'); linha(37, 35, 41, 38, 3, ponta); }
    if (pose === 'fincar') { const [a, b, x, y] = [[10, 14, 34, 32], [22, 23, 40, 41], [24, 27, 42, 46]][f]; linha(a, b, x, y, 2, '#a06f45'); linha(x - 1, y - 1, x + 2, y + 2, 3, ponta); }
    if (pose === 'lancar' && f < 2) { const [x, y] = m[0]; linha(x - 11, y - 1, x + 17, y - 3, 2, '#a06f45'); linha(x + 17, y - 3, x + 21, y - 3, 3, ponta); }
    if (pose === 'atirar') {
      const cx = f < 3 ? m[0][0] : 31; linha(31, 17, 35, 22, 2, '#a06f45'); linha(35, 22, 35, 34, 2, '#a06f45'); linha(35, 34, 31, 39, 2, '#a06f45');
      linha(31, 17, cx, 28, 1, '#fdf6e0'); linha(cx, 28, 31, 39, 1, '#fdf6e0');
      if (f < 3) { linha(cx, 28, cx + 18, 28, 1, '#dba869'); r(cx + 18, 27, 3, 3, '#c3cbc9'); }
    }
    if (!refeicao) braco(0);
    if (!lado && !maoNoRosto) braco(1);

    // Cabeça
    const hy = 12 + dy - (praCima ? 1 : 0);
    r(13, hy, 14, 15, PELE); r(12, hy + 2, 16, 11, PELE);
    r(26, hy + 3, 2, 10, PELE_S); r(14, hy + 14, 12, 1, PELE_S);
    if (costas) {
      r(12, hy - 1, 16, 12, CAB); r(14, hy - 3, 12, 3, CAB); r(14, hy + 11, 12, 2, CAB);
      r(15, hy - 1, 5, 2, CAB_L); r(16, hy + 4, 1, 6, CAB_L); r(21, hy + 3, 1, 7, CAB_L);
      r(11, hy + 6, 1, 3, PELE); r(28, hy + 6, 1, 3, PELE_S);
    } else if (lado) {
      r(12, hy - 1, 14, 5, CAB); r(12, hy, 7, 11, CAB); r(14, hy - 3, 10, 2, CAB); r(24, hy + 1, 3, 3, CAB);
      r(15, hy - 1, 7, 2, CAB_L); r(17, hy + 7, 2, 3, PELE_S); r(28, hy + 8, 1, 2, PELE_L);
      r(24, hy + 6, 2, 3, PRETO); r(23, hy + 11, 3, 1, BOCA);
    } else {
      // Olhando pra cima: o rosto sobe, o cabelo encolhe e o queixo aparece.
      const s = praCima ? 3 : 0, oy = hy + 7 - s, by = oy + 5, olhos = [16, 22];
      r(12, hy - 1, 16, s ? 3 : 5, CAB); r(14, hy - 3, 12, 2, CAB); r(17, hy - 4, 3, 1, CAB); r(23, hy - 4, 2, 1, CAB);
      r(12, hy + 2, 2, 6 - s, CAB); r(26, hy + 2, 2, 6 - s, CAB);
      if (!s) { r(16, hy + 3, 3, 2, CAB); r(22, hy + 3, 2, 2, CAB); }
      r(15, hy - 1, 6, 2, CAB_L); r(11, oy, 1, 3, PELE); r(28, oy, 1, 3, PELE_S);
      olhos.forEach(x => {
        if (pose === 'dormir' || pose === 'feliz' || pose === 'banho' || pose === 'beber' && f > 1 || pose === 'comer' && f > 3 || (danca && !danca.serio)) r(x - 1, oy + 1, 3, 1, PRETO);
        else if (pose === 'susto') { r(x - 1, oy - 1, 4, 4, '#fff'); r(x, oy, 2, 2, PRETO); }
        else if (s) { r(x - 1, oy - 1, 3, 4, '#fff'); r(pose === 'pensar' ? x : x - 1, oy - 1, 2, 2, PRETO); }
        else { r(x, oy, 2, 3, PRETO); r(x, oy, 1, 1, '#fff'); }
        if (pose === 'vergonha' || pose === 'susto') r(x - 1, oy + 3, 3, 1, '#e0705c');
      });
      r(19, oy + 3, 2, 1, PELE_S);
      if (pose === 'falar') { const a = [1, 3, 2, 3][f]; r(18, by, 4, a, '#7c2830'); if (a > 2) r(19, by + 2, 2, 1, '#e0705c'); }
      else if (pose === 'susto') r(18, by - 1, 4, 3, '#7c2830');
      else if (pose === 'feliz' || (danca && !danca.serio)) { r(17, by - 1, 6, 2, '#7c2830'); r(18, by - 1, 4, 1, '#fff'); }
      else if (pose === 'vergonha') { r(18, by, 1, 1, BOCA); r(19, by - 1, 2, 1, BOCA); r(21, by, 1, 1, BOCA); }
      else if (pose === 'pensar') r(19, by, 2, 1, BOCA);
      else if (pose === 'comer') {
        if (f === 1) r(18, by - 1, 4, 2, '#7c2830'); else if (f === 2) { r(17, by - 2, 6, 4, '#7c2830'); r(18, by - 2, 4, 1, '#fff'); }
        else if (f) { r(f % 2 ? 18 : 19, by, 3, 1, BOCA); r(24, by - 1, 3, 3, PELE_L); r(13, by - 1, 2, 2, PELE_L); } else r(18, by, 4, 1, BOCA);
      }
      else if (pose === 'beber') { if (f === 5) { r(18, by - 1, 4, 2, '#7c2830'); r(22, by + 1, 1, 2, '#6fd0e8'); } else r(18, by, 4, 1, BOCA); }
      else r(18, by, 4, 1, BOCA);
      if (s) r(15, hy + 12, 10, 2, PELE_S);
    }
    if (maoNoRosto) {
      if (refeicao || pose === 'tocar') braco(0);
      braco(1);
      if (pose === 'tocar') { linha(18, 25, 35, 28, 3, '#9cbf4a'); linha(18, 24, 35, 27, 1, '#d4e88a'); r(25, 25, 1, 1, PRETO); r(28, 26, 1, 1, PRETO); r(31, 27, 1, 1, PRETO); [m[0], m[1]].forEach(([x, y]) => r(x - 1, y - 1, 3, 2, PELE_L)); }
      if (refeicao) naMao({ r, linha }, prato || 'fruta', Math.round((m[1][0] + (m[0][0] > 13 ? m[0][0] : m[1][0])) / 2), ma - 3 + (pose === 'beber' && prato !== 'mao' ? 1 : 0), dentada === '1' || pose === 'comer' && !dentada && f > 2, f > 1 && f < 5);
    }
  });

  // Da cintura pra baixo ele está dentro d'água.
  if (pose === 'banho') {
    const g = c.getContext('2d'); g.clearRect(0, 41, 56, 15);
    g.fillStyle = '#e8fbf4'; g.fillRect(17 - f % 2, 41, 22 + f % 2 * 2, 1); g.fillStyle = '#7fd6d0'; g.fillRect(14 + f % 2, 43, 28 - f % 2 * 2, 1);
    [[18, 14], [38, 18], [15, 24], [40, 27]].forEach(([x, y], i) => { if ((i + f) % 2) g.fillRect(x, y + f, 2, 2); });
  }
  if (vestido === 'couro') c = tinge(c, ROUPA_COURO);
  if (dir === 'esq') {
    const e = criaTela(56, 56), g = e.getContext('2d');
    g.translate(56, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); c = e;
  }
  if (pose === 'dormir') {
    const e = criaTela(56, 56), g = e.getContext('2d');
    g.translate(0, 56); g.rotate(-Math.PI / 2); g.drawImage(c, 0, 0); c = e;
  }
  guardaQuadros.set(chave, c);
  return c;
}

/* ---------- OBJETOS ---------- */
const FOLHA = ['#8cc152', '#5d9a40', '#3a6f38'];
const PEDRA = ['#c3cbc9', '#8f9c9f', '#647178'];
const FERRO = ['#d99a78', '#a8654a', '#6f4238'];
const FRUTA = ['#ff7d8a', '#d8344a', '#9b1f38'];

const OBJ = {
  // Tripé de varas com o cone de fibra pingando numa cuia.
  // Dois potes de barro, um em cima do outro, num pé de madeira.
  talha: desenho(34, 50, ({ r, bola }) => {
    r(5, 44, 4, 6, '#6d4229'); r(23, 44, 4, 6, '#6d4229'); r(3, 42, 26, 3, '#a06f45');
    bola(16, 33, 13, 10, ['#c98a4a', '#a06f45', '#6d4229']); bola(16, 14, 11, 9, ['#dba869', '#c98a4a', '#8a5a33']);
    r(9, 22, 14, 3, '#6d4229'); r(8, 4, 16, 3, '#8a5a33'); r(10, 2, 12, 2, '#c08c58'); r(7, 30, 18, 1, '#e8cf94'); r(8, 12, 16, 1, '#e8cf94'); r(14, 38, 4, 2, '#5a3a26'); r(15, 40, 2, 1, '#9fe0f0');
  }),
  filtro: desenho(30, 40, ({ r, linha, bola }) => { linha(3, 36, 14, 2, 2, '#8a5a33'); linha(25, 36, 14, 2, 2, '#a06f45'); for (let i = 0; i < 17; i++) { const l = Math.max(3, 17 - i); r(14 - l / 2, 8 + i, l, 1, i < 5 ? '#9fe0f0' : i < 9 ? '#e8cf94' : i < 13 ? '#3a3036' : '#9aa5a8'); } r(5, 7, 19, 2, '#c3cf5d'); r(14, 26, 1, 3, '#4aa8d8'); bola(14, 33, 6, 4, ['#c98a4a', '#a06f45', '#6d4229']); r(9, 30, 11, 2, '#4aa8d8'); }),
  armadilha: desenho(32, 22, ({ r, linha }) => { r(4, 6, 22, 12, '#a06f45'); for (let x = 4; x < 26; x += 4) r(x, 5, 1, 14, '#dba869'); for (let y = 6; y < 18; y += 4) r(4, y, 22, 1, '#7b4f30'); r(24, 9, 4, 6, '#3b2430'); linha(4, 5, 1, 1, 1, '#c3cf5d'); }),
  arvore: desenho(48, 60, ({ r, bola }) => {
    r(21, 36, 7, 21, '#7b4f30'); r(21, 36, 2, 21, '#a06f45'); r(26, 36, 2, 21, '#553421');
    r(18, 55, 4, 3, '#7b4f30'); r(27, 55, 4, 3, '#553421'); r(23, 46, 2, 3, '#553421');
    bola(14, 28, 11, 10, FOLHA); bola(34, 28, 11, 10, FOLHA); bola(24, 32, 13, 9, FOLHA); bola(24, 16, 15, 13, FOLHA);
    [[17, 11], [29, 15], [12, 25], [33, 25], [23, 21]].forEach(([x, y]) => { r(x, y, 3, 1, '#b4dc72'); r(x + 1, y + 1, 1, 1, '#b4dc72'); });
  }),
  toco: desenho(48, 60, ({ r }) => {
    r(20, 49, 9, 8, '#7b4f30'); r(20, 49, 2, 8, '#a06f45'); r(17, 55, 4, 3, '#7b4f30'); r(28, 55, 4, 3, '#553421');
    r(20, 47, 9, 3, '#d9a86c'); r(23, 48, 3, 1, '#a06f45');
  }),
  palmeira: desenho(60, 64, ({ r }) => {
    for (let i = 0; i < 40; i++) {
      const x = 26 + Math.sin(i / 40 * 1.5) * 6;
      r(x, 60 - i, 5, 1, i % 5 === 0 ? '#7a5230' : '#b0804c'); r(x + 4, 60 - i, 1, 1, '#7a5230');
    }
    [[-24, 6], [-20, -9], [-7, -14], [10, -14], [21, -8], [23, 7], [-12, 13], [13, 13]].forEach(([dx, dy], n) => {
      for (let i = 0; i <= 24; i++) {
        const t = i / 24, x = 33 + dx * t, y = 21 + dy * t - Math.sin(t * Math.PI) * 5;
        r(x - 1, y, 3, 4 - (i & 1) * 2 + (t < .7 ? 1 : 0), FOLHA[n % 2 ? 0 : 1]); r(x, y, 1, 1, '#b4dc72');
      }
    });
    // Jerivá: cacho laranja pendurado. Duas bolas marrons viram coqueiro, que ainda não tinha chegado.
    r(35, 22, 1, 4, '#a06f45'); for (let i = 0; i < 6; i++) for (let j = 0; j < (i < 4 ? 3 : 2); j++) r(33 + j * 2 + (i & 1), 24 + i * 2, 2, 2, (i + j) % 3 ? '#e8932c' : '#f6bd5a');
  }),
  pedra: desenho(30, 24, ({ r, bola }) => {
    bola(10, 15, 8, 7, PEDRA); bola(18, 12, 9, 10, PEDRA); r(16, 8, 1, 4, '#647178'); r(17, 11, 3, 1, '#647178'); r(7, 13, 3, 1, '#647178');
    r(5, 20, 4, 1, '#6c9c48'); r(20, 21, 5, 1, '#6c9c48');
  }),
  ferro: desenho(30, 24, ({ r, bola }) => {
    bola(10, 15, 8, 7, PEDRA); bola(18, 12, 9, 10, PEDRA);
    [[7, 12], [15, 6], [20, 11], [13, 16], [22, 16]].forEach(([x, y]) => { bola(x, y, 2, 2, FERRO); r(x - 1, y - 1, 1, 1, '#ffd0b0'); });
  }),
  pedrinha: desenho(30, 24, ({ bola }) => { bola(10, 19, 4, 3, PEDRA); bola(19, 20, 3, 2, PEDRA); }),
  galho: desenho(20, 12, ({ r, linha }) => { linha(2, 9, 17, 4, 2, '#7b4f30'); linha(2, 8, 16, 3, 1, '#b98350'); linha(9, 6, 7, 2, 1, '#8a5a33'); linha(13, 5, 16, 8, 1, '#6d4229'); r(1, 8, 2, 3, '#dba869'); r(6, 1, 3, 2, '#8cc152'); r(16, 8, 2, 2, '#6fa83f'); }),
  seixo: desenho(13, 11, ({ r, bola }) => { bola(6, 6, 4, 3, PEDRA); r(4, 4, 2, 1, '#e9eeee'); r(2, 9, 2, 1, '#6c9c48'); }),
  capim: desenho(18, 18, ({ linha }) => {
    [[9, 2, 1], [5, 5, 0], [13, 4, 0], [2, 9, 1], [15, 9, 1]].forEach(([x, y, t]) => linha(9 + (x - 9) * .3, 16, x, y, 2, ['#c3cf5d', '#8faf45'][t]));
  }),
  capimCortado: desenho(18, 18, ({ r }) => { r(5, 14, 2, 3, '#8faf45'); r(9, 13, 2, 4, '#c3cf5d'); r(13, 14, 2, 3, '#8faf45'); }),
  bancada: desenho(46, 38, ({ r }) => {
    r(5, 20, 5, 16, '#6d4229'); r(36, 20, 5, 16, '#553421'); r(9, 28, 28, 3, '#6d4229');
    r(2, 13, 42, 5, '#dba869'); r(2, 18, 42, 4, '#a06f45'); r(14, 13, 1, 5, '#a06f45'); r(29, 13, 1, 5, '#a06f45');
    r(7, 9, 9, 4, '#8e9aa3'); r(7, 9, 9, 1, '#cfd8dc'); r(10, 4, 2, 6, '#7b4f30');
    r(23, 10, 13, 3, '#7b4f30'); r(23, 10, 3, 3, '#dba869'); r(37, 8, 4, 5, '#d8543f');
  }),
  cabana: desenho(74, 66, ({ r, linha }) => {
    r(12, 34, 50, 29, '#a06f45');
    for (let y = 34; y < 63; y += 5) { r(12, y, 50, 1, '#6d4229'); r(12, y + 1, 50, 1, '#c08c58'); }
    r(12, 34, 3, 29, '#7b4f30'); r(59, 34, 3, 29, '#553421');
    r(30, 42, 14, 21, '#3b2430'); r(30, 42, 14, 2, '#6d4229'); r(42, 44, 2, 19, '#d8a24a');
    for (let i = 0; i < 32; i++) {
      const x = 36 - i * 1.05, l = Math.round(2 + i * 2.1);
      r(x, 5 + i, l, 1, i % 6 === 5 ? '#94702c' : '#d3a845');
      if (i % 2) for (let k = i % 5; k < l; k += 7) r(x + k, 5 + i, 1, 1, '#f0cf73');
    }
    linha(37, 3, 37, 7, 3, '#6d4229');
  }),
  bau: desenho(26, 22, ({ r }) => {
    r(3, 7, 20, 13, '#8a5a33'); r(3, 4, 20, 6, '#b0763f'); r(3, 9, 20, 1, '#553421');
    r(6, 4, 2, 16, '#f5bd3a'); r(18, 4, 2, 16, '#f5bd3a'); r(11, 8, 4, 5, '#ffe58a');
  }),
  bauAberto: desenho(26, 22, ({ r }) => {
    r(3, 10, 20, 10, '#8a5a33'); r(3, 2, 20, 5, '#6d4229'); r(4, 7, 18, 4, '#2b1a22');
    r(6, 11, 2, 9, '#c98a1e'); r(18, 11, 2, 9, '#c98a1e');
  }),
};
Object.assign(OBJ, {
  barco: desenho(62, 36, ({ r, linha }) => {
    for (let i = 0; i < 16; i++) r(4 + i * .8, 16 + i, 50 - i * 1.6 | 0, 1, i % 4 === 3 ? '#553421' : '#8a5a33');
    r(4, 14, 24, 3, '#b0804c'); r(36, 15, 18, 3, '#b0804c'); r(27, 17, 9, 9, '#2b1a22'); r(29, 25, 5, 5, '#2b1a22');
    r(11, 20, 12, 4, '#a06f45'); linha(12, 23, 22, 20, 1, '#dba869'); linha(12, 21, 22, 23, 1, '#dba869');
    linha(40, 15, 47, 2, 2, '#7b4f30'); linha(47, 4, 55, 12, 1, '#e8dcc0');
  }),
  placa: desenho(28, 34, ({ r }) => { r(12, 14, 4, 19, '#7b4f30'); r(3, 4, 22, 12, '#b0804c'); r(3, 14, 22, 2, '#7a5230'); r(6, 7, 7, 1, '#553421'); r(15, 7, 6, 1, '#553421'); r(6, 10, 4, 1, '#553421'); r(12, 10, 9, 1, '#553421'); }),
  acampamento: desenho(54, 36, ({ r }) => {
    for (let i = 0; i < 24; i++) r(20 - i * .75, 7 + i, 3 + i * 1.5 | 0, 1, i % 7 === 6 ? '#8c8468' : '#c9bd98');
    r(18, 18, 7, 13, '#3b2f33'); r(9, 25, 4, 4, '#8c8468'); r(20, 4, 2, 4, '#7b4f30');
    r(42, 29, 9, 3, '#4a4348'); r(43, 27, 6, 2, '#6d656a'); r(45, 28, 2, 1, '#d8542c'); r(40, 31, 3, 2, '#8f9c9f'); r(50, 31, 3, 2, '#8f9c9f');
  }),
});
// Marcas no chão não levam contorno.
OBJ.pegadas = (() => {
  const c = criaTela(44, 26), g = c.getContext('2d'); g.fillStyle = 'rgba(92,66,38,.6)';
  [[3, 18], [12, 11], [21, 15], [30, 5], [38, 9]].forEach(([x, y]) => { g.fillRect(x, y, 3, 5); g.fillRect(x - 1, y - 2, 1, 1); g.fillRect(x + 1, y - 2, 1, 1); g.fillRect(x + 3, y - 1, 1, 1); });
  return c;
})();
OBJ.arbusto = [0, 1, 2, 3].map(q => desenho(34, 28, ({ r, bola }) => {
  bola(10, 17, 8, 8, FOLHA); bola(24, 17, 8, 8, FOLHA); bola(17, 13, 10, 10, FOLHA); bola(17, 19, 11, 6, FOLHA);
  [[10, 14], [22, 12], [16, 20], [26, 19], [15, 8], [7, 20]].slice(0, q * 2).forEach(([x, y]) => { r(x, y, 3, 3, FRUTA[1]); r(x, y, 1, 1, '#ffb0b8'); r(x + 2, y + 2, 1, 1, FRUTA[2]); });
}));
// O morro da praia: por fora parece mato; depois de afastar a folha, aparecem as conchas.
OBJ.sambaqui = [0, 1].map(aberto => desenho(64, 42, ({ r, bola }) => {
  const C = ['#efe6d2', '#d3c6aa', '#a99a80'];
  bola(16, 31, 15, 10, C); bola(47, 32, 15, 9, C); bola(31, 24, 21, 17, C);
  for (let i = 0; i < 70; i++) { const x = 6 + i * 23 % 53, y = 11 + i * 17 % 27, d = Math.abs(x - 31); if (y > 9 + d * .55) { r(x, y, 3, 2, i % 3 ? '#fff8e6' : '#bfae8e'); r(x, y + 1, 1, 1, '#8f8068'); } }
  bola(30, 12, 17, 7, FOLHA); bola(14, 25, 8, 5, FOLHA); if (!aberto) { bola(31, 24, 14, 9, FOLHA); bola(47, 27, 11, 7, FOLHA); bola(20, 33, 9, 5, FOLHA); r(38, 34, 5, 2, '#fff8e6'); r(9, 34, 4, 2, '#fff8e6'); }
}));
OBJ.cabacaMar = desenho(16, 14, ({ r, bola }) => { const V = ['#ecd08c', '#c2a052', '#8a6c30']; bola(6, 9, 4, 3, V); bola(12, 7, 2, 2, V); r(1, 12, 13, 1, '#bfeaf6'); });
OBJ.pedraMar = [0, 1].map(colhida => desenho(34, 22, ({ r, bola }) => {
  bola(12, 14, 11, 7, PEDRA); bola(23, 15, 9, 6, PEDRA);
  if (!colhida) [[6, 11], [10, 8], [14, 11], [9, 14], [18, 9], [16, 15]].forEach(([x, y]) => { r(x, y, 3, 4, '#2c3440'); r(x, y, 1, 3, '#66788c'); });
  (colhida ? [[29, 16]] : [[24, 11], [27, 13], [22, 14], [29, 15]]).forEach(([x, y]) => { r(x, y, 2, 6, '#5f8a34'); r(x + 1, y + 1, 1, 4, '#8fbf4a'); });
}));
OBJ.arbustoChato = desenho(40, 14, ({ r, bola }) => { bola(9, 9, 8, 3, FOLHA); bola(30, 9, 8, 3, FOLHA); bola(19, 8, 11, 4, FOLHA); r(10, 6, 18, 1, '#33582f'); r(14, 9, 2, 1, FRUTA[2]); r(25, 10, 3, 1, FRUTA[2]); r(5, 11, 2, 1, FRUTA[1]); });
OBJ.fogueira = [0, 1, 2].map(f => desenho(30, 34, ({ r, linha, bola }) => {
  linha(7, 29, 22, 25, 3, '#6d4229'); linha(7, 25, 22, 29, 3, '#8a5a33');
  const o = [0, 1, -1][f];
  bola(15, 20, 6, 7, ['#ff9b3d', '#f2662c', '#d8442c']); r(14 + o, 8 + f, 3, 6, '#f2662c'); r(11 - o, 12, 2, 4, '#ff9b3d');
  bola(15, 22, 3, 4, ['#fff3b0', '#ffd45c', '#ffb83d']);
  [5, 11, 17, 23].forEach(x => r(x, 29, 4, 3, '#8f9c9f'));
}));
OBJ.fornalha = [0, 1].map(f => desenho(36, 48, ({ r, bola }) => {
  bola(18, 30, 15, 16, PEDRA); r(3, 32, 30, 13, '#8f9c9f'); r(29, 32, 4, 13, '#647178');
  r(12, 4, 12, 14, '#8f9c9f'); r(12, 4, 3, 14, '#c3cbc9'); r(21, 4, 3, 14, '#647178'); r(11, 3, 14, 3, '#647178');
  r(6, 26, 6, 1, '#647178'); r(24, 24, 6, 1, '#647178'); r(5, 38, 4, 1, '#647178');
  r(11, 32, 14, 13, '#2b1a22'); r(12, 38 - f, 12, 7 + f, '#f2662c'); r(14, 40 - f, 8, 5 + f, '#ffd45c');
}));
// Estágios: 0 vazia, 1 broto, 2 crescendo, 3 madura
OBJ.horta = [0, 1, 2, 3].map(e => desenho(62, 40, ({ r, bola }) => {
  r(2, 6, 58, 31, '#a06f45'); r(4, 8, 54, 27, '#6b4030');
  for (let y = 11; y < 34; y += 8) { r(5, y, 52, 4, '#875340'); r(5, y + 4, 52, 1, '#4d2c26'); }
  if (e) for (let l = 0; l < 3; l++) for (let k = 0; k < 5; k++) {
    const x = 11 + k * 10, y = 12 + l * 8;
    if (e === 1) { r(x, y - 1, 1, 3, FOLHA[1]); r(x - 1, y - 2, 1, 1, FOLHA[0]); r(x + 1, y - 2, 1, 1, FOLHA[0]); }
    else { bola(x, y - 1, 3, e === 2 ? 2 : 3, FOLHA); if (e === 3) { r(x - 2, y - 1, 2, 2, FRUTA[1]); r(x + 1, y - 2, 2, 2, FRUTA[1]); } }
  }
}));

const iconeMachado = (a, b) => desenho(14, 14, ({ linha, r }) => { linha(3, 12, 9, 3, 2, '#8a5a33'); r(7, 1, 5, 5, a); r(7, 1, 5, 1, b); });
const iconePicareta = a => desenho(14, 14, ({ linha }) => { linha(3, 12, 8, 5, 2, '#8a5a33'); linha(3, 3, 9, 3, 2, a); linha(9, 3, 11, 9, 2, a); });
const ICONES = {
  fruta: desenho(14, 14, ({ r, bola }) => { bola(4, 9, 3, 3, FRUTA); bola(9, 8, 3, 3, FRUTA); r(6, 2, 4, 2, '#5d9a40'); }),
  madeira: desenho(14, 14, ({ r }) => { r(3, 3, 10, 3, '#a06f45'); r(1, 8, 11, 4, '#7b4f30'); r(1, 8, 3, 4, '#dba869'); r(3, 3, 2, 3, '#dba869'); }),
  pedra: desenho(14, 14, ({ bola }) => bola(6, 7, 5, 4, PEDRA)),
  fibra: desenho(14, 14, ({ linha, r }) => { linha(3, 2, 6, 12, 2, '#8faf45'); linha(11, 2, 8, 12, 2, '#c3cf5d'); linha(7, 2, 7, 12, 2, '#a5c464'); r(4, 7, 7, 2, '#94602a'); }),
  minerio: desenho(14, 14, ({ bola, r }) => { bola(6, 7, 5, 4, FERRO); r(4, 5, 2, 1, '#ffd0b0'); }),
  assado: desenho(14, 14, ({ linha, bola }) => { linha(2, 12, 12, 2, 1, '#8a5a33'); bola(5, 9, 2, 2, ['#f0a050', '#b8582c', '#7c3420']); bola(9, 5, 2, 2, ['#f0a050', '#b8582c', '#7c3420']); }),
  camaA: desenho(18, 18, ({ r }) => { r(1, 4, 2, 11, '#6d4229'); r(15, 8, 2, 7, '#6d4229'); r(3, 11, 12, 2, '#7b4f30'); r(3, 8, 12, 3, '#5f8a3c'); r(3, 6, 5, 3, '#fdf6e0'); }),
  machado: iconeMachado('#8e9aa3', '#e4ebee'),
  picareta: iconePicareta('#aab6bd'),
  agua: desenho(14, 14, ({ r, bola }) => { bola(6, 8, 4, 4, ['#9fe0f0', '#4aa8d8', '#2b77ad']); r(5, 3, 3, 3, '#4aa8d8'); r(6, 1, 1, 2, '#4aa8d8'); r(4, 7, 1, 2, '#fff'); }),
  peixe: desenho(14, 14, ({ r, bola }) => { bola(6, 7, 4, 3, ['#b9d8e4', '#7fa9bd', '#517c93']); r(10, 5, 2, 5, '#517c93'); r(4, 6, 1, 1, '#23161c'); }),
  peixeA: desenho(14, 14, ({ r, bola }) => { bola(6, 7, 4, 3, ['#f0b060', '#b8702c', '#7c4320']); r(10, 5, 2, 5, '#7c4320'); r(5, 6, 1, 3, '#5a3018'); r(7, 6, 1, 3, '#5a3018'); }),
  carne: desenho(14, 14, ({ r, bola }) => { bola(6, 6, 4, 4, ['#f0808a', '#cf4a55', '#93303a']); r(9, 9, 3, 2, '#fdf6e0'); r(11, 10, 2, 2, '#fdf6e0'); r(4, 5, 3, 1, '#ffd5d0'); }),
  carneA: desenho(14, 14, ({ r, bola }) => { bola(6, 6, 4, 4, ['#d08a4a', '#9a5528', '#623218']); r(9, 9, 3, 2, '#fdf6e0'); r(11, 10, 2, 2, '#fdf6e0'); r(4, 5, 3, 1, '#f0b878'); }),
  lanca: desenho(14, 14, ({ linha, r }) => { linha(2, 12, 9, 5, 2, '#a06f45'); r(9, 3, 3, 3, '#aab6bd'); r(11, 1, 2, 2, '#e4ebee'); r(7, 6, 2, 1, '#c3cf5d'); }),
  arco: desenho(14, 14, ({ linha }) => { linha(4, 1, 10, 4, 2, '#a06f45'); linha(10, 4, 11, 10, 2, '#a06f45'); linha(4, 1, 12, 12, 1, '#fdf6e0'); linha(2, 11, 11, 4, 1, '#c3cbc9'); }),
  cabaca: desenho(14, 14, ({ r, bola }) => { bola(6, 9, 4, 3, ['#f0c070', '#c98a3a', '#8a5a24']); bola(6, 4, 2, 2, ['#f0c070', '#c98a3a', '#8a5a24']); r(6, 1, 1, 2, '#6d4229'); }),
  elixir: desenho(14, 14, ({ r, bola }) => { bola(6, 8, 4, 4, ['#ff9ab0', '#e0456a', '#a0264a']); r(5, 2, 3, 3, '#cfe8ee'); r(5, 1, 3, 1, '#8a5a33'); r(4, 7, 1, 2, '#fff'); }),
  mochila: desenho(14, 14, ({ r }) => { r(3, 4, 8, 9, '#a06f45'); r(3, 4, 8, 4, '#c98a4a'); r(5, 1, 4, 2, '#6d4229'); r(5, 8, 4, 3, '#7b4f30'); r(6, 7, 2, 2, '#ffd45c'); }),
  soro: desenho(14, 14, ({ r, bola }) => { bola(6, 8, 5, 4, ['#c98a4a', '#a06f45', '#6d4229']); r(2, 5, 9, 2, '#dff3f5'); r(3, 5, 4, 1, '#fff'); r(8, 1, 2, 4, '#e0453c'); r(9, 1, 1, 1, '#8cc152'); }),
  // Bolinhas do menu
  livro: desenho(14, 14, ({ r }) => { r(2, 2, 10, 10, '#a8442f'); r(4, 3, 7, 7, '#fdf6e0'); r(5, 5, 5, 1, '#8c8468'); r(5, 7, 4, 1, '#8c8468'); r(2, 2, 2, 10, '#7c2830'); }),
  lupa: desenho(14, 14, ({ r, bola, linha }) => { linha(8, 8, 12, 12, 2, '#8a5a33'); bola(5, 5, 4, 4, ['#cfd8dc', '#8e9aa3', '#647178']); bola(5, 5, 2, 2, ['#e8fbf4', '#9fe0f0', '#6fb3e0']); }),
  coracao: desenho(14, 14, ({ r }) => { r(2, 3, 4, 5, '#f0607a'); r(8, 3, 4, 5, '#f0607a'); r(2, 5, 10, 3, '#f0607a'); r(3, 8, 8, 1, '#d8344a'); r(4, 9, 6, 1, '#d8344a'); r(5, 10, 4, 1, '#d8344a'); r(6, 11, 2, 1, '#9b1f38'); r(3, 4, 2, 1, '#ffc0ca'); }),
  engrenagem: desenho(14, 14, ({ r }) => { r(3, 3, 8, 8, '#aab6bd'); r(6, 1, 2, 12, '#aab6bd'); r(1, 6, 12, 2, '#aab6bd'); r(5, 5, 4, 4, '#3a4a50'); }),
  balao: desenho(14, 14, ({ r }) => { r(1, 2, 12, 7, '#fff'); r(3, 9, 3, 2, '#fff'); r(3, 11, 1, 1, '#fff'); r(4, 5, 1, 1, '#23161c'); r(6, 5, 1, 1, '#23161c'); r(8, 5, 1, 1, '#23161c'); }),
  nota: desenho(14, 14, ({ r }) => { r(5, 2, 7, 2, '#f39ac0'); r(5, 2, 2, 8, '#f39ac0'); r(10, 2, 2, 7, '#f39ac0'); r(2, 9, 5, 3, '#d8648f'); r(7, 8, 5, 3, '#d8648f'); }),
  lua: desenho(14, 14, ({ r }) => { r(4, 1, 5, 2, '#ffe58a'); r(2, 3, 5, 7, '#ffe58a'); r(4, 10, 7, 2, '#f5bd3a'); r(6, 8, 6, 2, '#ffe58a'); r(9, 3, 3, 1, '#fff'); r(10, 4, 1, 1, '#fff'); r(9, 5, 3, 1, '#fff'); }),
  onda: desenho(14, 14, ({ r }) => { r(1, 7, 12, 5, '#3fb5b0'); r(2, 4, 4, 3, '#6fd6d0'); r(8, 5, 4, 2, '#6fd6d0'); r(2, 4, 3, 1, '#fff'); r(8, 5, 3, 1, '#fff'); r(3, 9, 8, 1, '#2b9ca3'); }),
  pe: desenho(14, 14, ({ r }) => { r(5, 5, 5, 7, '#dd9c6c'); r(4, 6, 1, 4, '#dd9c6c'); r(4, 3, 2, 2, '#f2bb8b'); r(7, 2, 1, 2, '#f2bb8b'); r(9, 2, 1, 2, '#f2bb8b'); r(11, 3, 1, 2, '#f2bb8b'); }),
  nuvem: desenho(14, 14, ({ r }) => { r(1, 7, 12, 4, '#e2eeec'); r(4, 4, 5, 3, '#fff'); r(9, 5, 3, 2, '#fff'); r(2, 10, 10, 1, '#a9c0c2'); }),
  broto: desenho(14, 14, ({ r }) => { r(1, 10, 12, 2, '#6b4030'); r(6, 5, 2, 5, '#5d9a40'); r(2, 3, 4, 3, '#8cc152'); r(8, 2, 4, 3, '#8cc152'); }),
  som: desenho(14, 14, ({ r }) => { r(1, 5, 3, 4, '#cfd8dc'); r(4, 3, 2, 8, '#cfd8dc'); r(6, 2, 1, 10, '#cfd8dc'); r(9, 5, 1, 4, '#ffcf4d'); r(11, 3, 1, 8, '#ffcf4d'); }),
  rosto: desenho(14, 14, ({ r }) => { r(2, 3, 10, 9, '#dd9c6c'); r(2, 1, 10, 4, '#4b2c22'); r(4, 6, 2, 2, '#23161c'); r(8, 6, 2, 2, '#23161c'); r(5, 10, 4, 1, '#8c4a3a'); }),
  roupa: desenho(14, 14, ({ r }) => { r(3, 2, 8, 10, '#7fa348'); r(1, 3, 3, 4, '#a5c464'); r(10, 3, 3, 4, '#587836'); r(6, 2, 2, 2, '#dd9c6c'); r(3, 8, 8, 1, '#8a5a33'); }),
  mais: desenho(14, 14, ({ r }) => { [[2, 4], [3, 5], [4, 6], [5, 7]].forEach(([x, y]) => { r(x, y, 2, 2, '#fff'); r(12 - x, y, 2, 2, '#fff'); }); r(6, 8, 2, 2, '#fff'); }),
  menos: desenho(14, 14, ({ r }) => { [[2, 8], [3, 7], [4, 6], [5, 5]].forEach(([x, y]) => { r(x, y, 2, 2, '#fff'); r(12 - x, y, 2, 2, '#fff'); }); r(6, 4, 2, 2, '#fff'); }),
  voltar: desenho(14, 14, ({ r }) => { r(3, 6, 9, 2, '#fff'); r(2, 6, 2, 2, '#fff'); r(4, 4, 2, 2, '#fff'); r(6, 2, 2, 2, '#fff'); r(4, 8, 2, 2, '#fff'); r(6, 10, 2, 2, '#fff'); }),
  fechar: desenho(14, 14, ({ linha }) => { linha(4, 4, 10, 10, 2, '#fff'); linha(10, 4, 4, 10, 2, '#fff'); }),
  sol: desenho(14, 14, ({ r, bola }) => { bola(7, 7, 3, 3, ['#ffe58a', '#ffcf4d', '#f5a83a']); [[6, 1], [6, 11], [1, 6], [11, 6]].forEach(([a, b]) => r(a, b, 2, 2, '#ffcf4d')); [[3, 3], [10, 3], [3, 10], [10, 10]].forEach(([a, b]) => r(a, b, 1, 1, '#ffcf4d')); }),
  volta: desenho(14, 14, ({ r }) => { for (const x of [1, 7]) for (let i = 0; i < 3; i++) r(x + i * 2, 5 - i * 2 + 1, 2, 2 + i * 4, '#fff'); }),
  pausa: desenho(14, 14, ({ r }) => { r(3, 2, 3, 10, '#fff'); r(8, 2, 3, 10, '#fff'); }),
  toca: desenho(14, 14, ({ r }) => { for (let i = 0; i < 5; i++) r(4 + i * 2, 2 + i, 2, 10 - i * 2, '#fff'); }),
  // Robozinho: quem joga é o próprio jogo.
  sozinho: desenho(14, 14, ({ r }) => { r(6, 0, 2, 3, '#ffcf4d'); r(2, 3, 10, 8, '#cfd8dc'); r(2, 9, 10, 2, '#9db0b6'); r(0, 5, 2, 3, '#9db0b6'); r(12, 5, 2, 3, '#9db0b6'); r(4, 5, 2, 2, '#23161c'); r(8, 5, 2, 2, '#23161c'); r(5, 8, 4, 1, '#23161c'); r(4, 12, 6, 2, '#9db0b6'); }),
  menu: desenho(14, 14, ({ r }) => { r(2, 3, 10, 2, '#fff'); r(2, 6, 10, 2, '#fff'); r(2, 9, 10, 2, '#fff'); }),
};
