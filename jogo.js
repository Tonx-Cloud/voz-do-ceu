const $ = id => document.getElementById(id);
const espera = ms => new Promise(ok => setTimeout(ok, ms));
const sorteia = l => l[Math.floor(Math.random() * l.length)];

/* ================= REGRAS (mexer aqui muda o equilíbrio do jogo) ================= */
const NOMES = {
  fruta: ['frutinha', 'frutinhas'], madeira: ['madeira', 'madeiras'], pedra: ['pedra', 'pedras'], fibra: ['fibra', 'fibras'],
  minerio: ['minério', 'minérios'], barra: ['barra de ferro', 'barras de ferro'], assado: ['espetinho assado', 'espetinhos assados'], moeda: ['moeda', 'moedas'],
};
const qtd = (r, n) => `${n} ${NOMES[r][n === 1 ? 0 : 1]}`;
const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];

// c = custo, onde = estação, nv = nível, vem = aprende junto com outra, repete = item que dá pra fazer várias vezes
const RECEITAS = {
  bancada: { n: 'estação de trabalho', art: 'a', nv: 1, c: { moeda: 50, madeira: 2 } },
  machado: { n: 'machado', art: 'um', nv: 1, c: { madeira: 3, pedra: 2 }, onde: 'bancada', dica: 'dobra a madeira' },
  picareta: { n: 'picareta', art: 'uma', nv: 2, c: { madeira: 4, pedra: 3 }, onde: 'bancada', dica: 'dobra a pedra e tira minério' },
  roupa: { n: 'roupa de fibra', art: 'uma', nv: 2, c: { fibra: 6 }, onde: 'bancada', dica: 'chega de tanguinha' },
  horta: { n: 'horta', art: 'a', nv: 2, c: { madeira: 4, pedra: 2, fibra: 3 }, dica: 'comida que cresce sozinha' },
  fogueira: { n: 'fogueira', art: 'a', nv: 2, c: { madeira: 4, pedra: 3 }, dica: 'assa comida' },
  assado: { n: 'espetinho assado', art: 'um', vem: 'fogueira', c: { fruta: 2 }, onde: 'fogueira', repete: 1, dica: 'mata mais fome' },
  cabana: { n: 'cabana', art: 'a', nv: 3, c: { madeira: 12, pedra: 6, fibra: 8 }, dica: 'dorme na metade do tempo' },
  fornalha: { n: 'fornalha', art: 'a', nv: 3, c: { pedra: 12, madeira: 4 }, dica: 'derrete minério' },
  barra: { n: 'barra de ferro', art: 'uma', vem: 'fornalha', c: { minerio: 2, madeira: 1 }, onde: 'fornalha', repete: 1 },
  machadoF: { n: 'machado de ferro', art: 'um', nv: 4, c: { barra: 3, madeira: 3 }, onde: 'bancada', dica: 'triplica a madeira' },
  picaretaF: { n: 'picareta de ferro', art: 'uma', nv: 4, c: { barra: 3, madeira: 3 }, onde: 'bancada', dica: 'triplica pedra e minério' },
};
const xpDoNivel = n => 20 * n;
const NOS = {
  arbusto: { r: 'fruta', max: 3, volta: 35, raio: 10 }, arvore: { r: 'madeira', max: 3, volta: 45, raio: 9 },
  palmeira: { r: 'madeira', max: 3, volta: 45, raio: 9 }, pedra: { r: 'pedra', max: 4, volta: 50, raio: 13 },
  ferro: { r: 'minerio', max: 4, volta: 60, raio: 13 }, capim: { r: 'fibra', max: 2, volta: 30, raio: 5 },
};
// Pistas do mistério. São sementes: nenhuma responde ainda o que aconteceu.
const ACHADOS = [
  { n: 'O barco sem nome', img: 'barco', txt: 'Destroços de um barco! O nome foi raspado do casco, de propósito.', da: { madeira: 6 } },
  { n: 'A neblina do norte', img: 'placa', txt: 'A terra continua pra dentro da neblina! Então isso aqui pode nem ser uma ilha.', da: { fibra: 4 } },
  { n: 'A pulseira 17', img: 'bau', txt: 'Um baú com moedas e uma pulseira. Nela só tem um número: 17.', da: { moeda: 20 } },
  { n: 'As pegadas', img: 'pegadas', txt: 'Pegadas descalças, do tamanho exato do meu pé. Mas eu nunca passei por aqui!', da: { fibra: 6 } },
  { n: 'O acampamento morno', img: 'acampamento', txt: 'Um acampamento abandonado... e a cinza da fogueira ainda está morna.', da: { pedra: 6, minerio: 4 } },
];
const PERGUNTAS_ABERTAS = [
  ['Isto é uma ilha ou a ponta de um continente?', 1], ['Quem raspou o nome do barco?', 0], ['O que significa o número 17?', 2],
  ['De quem são as pegadas iguais às dele?', 3], ['Quem saiu do acampamento agora há pouco?', 4],
];

/* ================= ESTADO ================= */
const L = 768, A = 480, BASE = { x: 384, y: 330 };
const LUGAR = {
  bancada: { x: 440, y: 316 }, fornalha: { x: 524, y: 332 }, fogueira: { x: 398, y: 366 }, horta: { x: 322, y: 342 }, cabana: { x: 374, y: 290 },
};
const novoEstado = () => ({
  nome: 'Tico', inv: { fruta: 0, madeira: 0, pedra: 0, fibra: 0, minerio: 0, barra: 0, assado: 0, moeda: 0 }, colhido: {},
  tem: {}, sabe: { bancada: true, machado: true }, nivel: 1, xp: 0, pontos: 0, carteira: 100,
  fome: 60, energia: 90, feliz: 45, ultimaDanca: '', feitas: {}, achados: [], horta: { t: -1, regada: false }, colheitas: 0, x: 384, y: 404, alvo: null,
});
let S = novoEstado();
const sabe = k => !!S.sabe[RECEITAS[k].vem || k];

const alegra = n => { S.feliz = Math.max(0, Math.min(100, S.feliz + n)); };
// Feliz trabalha mais rápido, triste trabalha mais devagar.
const ritmo = () => S.feliz > 75 ? 1.25 : S.feliz < 25 ? .7 : 1;

/* ================= OBJETIVOS E SUGESTÃO ================= */
// A ordem desta lista é o caminho até o fim do jogo. Pra crescer o jogo, basta pôr objetivo novo aqui.
const juntar = (r, n) => ({ id: 'junta_' + r, txt: `Junte ${qtd(r, n)}`, ok: () => (S.colhido[r] || 0) >= n, prog: () => [S.colhido[r] || 0, n], passo: () => irPegar(r, n - (S.colhido[r] || 0), 'primeiros recursos') });
const construir = (k, txt) => ({ id: k, txt, ok: () => !!S.tem[k], passo: () => rumoA(k, k) });
const OBJETIVOS = [
  juntar('fruta', 5), juntar('madeira', 6), juntar('pedra', 4),
  construir('bancada', 'Montar a estação de trabalho'), construir('machado', 'Fazer um machado'), construir('roupa', 'Arrumar uma roupa'),
  construir('horta', 'Montar a horta'),
  { id: 'colheita', txt: 'Plantar e colher na horta', ok: () => S.colheitas > 0, passo: () => !S.tem.horta ? null : S.horta.t >= 0 && S.horta.t < 40 ? (S.horta.regada ? null : { txt: 'Regar a horta', ordem: { t: 'horta' }, porque: 'cresce no dobro da velocidade' }) : !S.inv.fruta && S.horta.t < 0 ? irPegar('fruta', 1, 'pra usar de semente') : { txt: 'Plantar na horta', ordem: { t: 'horta' }, porque: 'comida que cresce sozinha' } },
  construir('picareta', 'Fazer uma picareta'), construir('fogueira', 'Acender uma fogueira'),
  { id: 'explora2', txt: 'Achar 2 pistas', ok: () => S.achados.length >= 2, prog: () => [S.achados.length, 2], passo: irExplorar },
  construir('cabana', 'Construir a cabana'), construir('fornalha', 'Construir a fornalha'),
  construir('machadoF', 'Fazer o machado de ferro'), construir('picaretaF', 'Fazer a picareta de ferro'),
  { id: 'exploraTudo', txt: 'Achar todas as pistas', ok: () => S.achados.length >= ACHADOS.length, prog: () => [S.achados.length, ACHADOS.length], passo: irExplorar },
];
const objetivoAtual = () => OBJETIVOS.find(o => !S.feitas[o.id]);

function irPegar(r, n, porque) { return { txt: `Pegar ${qtd(r, n)}`, ordem: { t: 'pegar', r, n }, porque }; }
function irExplorar() { return S.achados.length < ACHADOS.length ? { txt: 'Procurar uma pista', ordem: { t: 'explorar' }, porque: 'pra descobrir o que aconteceu' } : null; }

// Próximo passo concreto pra conseguir a receita k: resolve antes tudo de que ela depende.
function rumoA(k, meta, n = 1) {
  const R = RECEITAS[k], alvo = R.vem || k, pra = `pra fazer ${RECEITAS[meta].art} ${RECEITAS[meta].n}`;
  if (!sabe(k)) {
    if (S.nivel < RECEITAS[alvo].nv || !S.pontos) return ganharExperiencia(S.nivel < RECEITAS[alvo].nv ? `pra chegar no nível ${RECEITAS[alvo].nv}` : 'pra ganhar ponto de receita');
    return { txt: `Aprender ${RECEITAS[alvo].n}`, ordem: { t: 'aprender', k: alvo }, porque: `gasta 1 dos ${S.pontos} pontos`.replace('1 dos 1 pontos', 'seu ponto') };
  }
  if (R.onde && !S.tem[R.onde]) return rumoA(R.onde, meta);
  for (const [r, c] of Object.entries(R.c)) {
    const f = c * n - S.inv[r];
    if (f <= 0) continue;
    if (r === 'moeda') return { txt: `Te dar ${qtd('moeda', f)}`, ordem: { t: 'dinheiro', n: f }, porque: pra, fala: `você me dar ${qtd('moeda', f)}` };
    if (r === 'barra') return rumoA('barra', meta, f);
    if (r === 'minerio' && !melhor('picareta')) return rumoA('picareta', meta);
    return irPegar(r, f, pra);
  }
  return { txt: `Fazer ${n > 1 ? qtd(k, n) : `${RECEITAS[k].art} ${RECEITAS[k].n}`}`, ordem: { t: 'fazer', k, n }, porque: meta === k ? 'já tem tudo que precisa' : pra };
}

// O que falta somando todas as construções que ainda não foram feitas.
function materiaisQueFaltam() {
  const soma = {};
  for (const [k, R] of Object.entries(RECEITAS)) if (!R.repete && !S.tem[k]) for (const [r, c] of Object.entries(R.c)) {
    if (r === 'barra') { soma.minerio = (soma.minerio || 0) + c * 2; soma.madeira = (soma.madeira || 0) + c; } else if (r !== 'moeda') soma[r] = (soma[r] || 0) + c;
  }
  return Object.entries(soma).map(([r, n]) => [r, n - S.inv[r]]).filter(([r, f]) => f > 0 && (r !== 'minerio' || melhor('picareta')));
}
// Pra subir de nível, prefere o que já adianta as próximas construções.
function ganharExperiencia(porque) {
  const falta = materiaisQueFaltam();
  if (falta.length) return irPegar(falta[0][0], Math.min(8, falta[0][1]), porque);
  const e = irExplorar();
  return e ? { ...e, porque } : irPegar('madeira', 8, porque);
}

function calculaSugestao() {
  if (S.fome < 30) return S.inv.fruta || S.inv.assado ? { txt: 'Comer', ordem: { t: 'comer' }, porque: 'a barriga está vazia' } : irPegar('fruta', 5, 'a comida acabou');
  if (S.energia < 20) return { txt: 'Dormir', ordem: { t: 'dormir' }, porque: 'a energia está no fim' };
  if (S.feliz < 25) return { txt: 'Dançar um pouco', ordem: { t: 'dancar', d: outraDanca() }, porque: 'está triste e trabalha devagar' };
  if (S.tem.horta && S.horta.t >= 40) return { txt: 'Colher a horta', ordem: { t: 'horta' }, porque: 'já está madura' };
  for (const o of OBJETIVOS) { if (S.feitas[o.id] || o.ok()) continue; const p = o.passo(); if (p) return p; }
  if (S.tem.horta && S.horta.t < 0 && S.inv.fruta) return { txt: 'Plantar na horta', ordem: { t: 'horta' }, porque: 'pra nunca faltar comida' };
  return irPegar(S.inv.fruta < 10 ? 'fruta' : S.inv.madeira <= S.inv.pedra ? 'madeira' : 'pedra', 5, 'pra deixar em estoque');
}
// Com tarefa na fila, calcula como se ela já tivesse terminado: a sugestão é sempre a PRÓXIMA.
const outraDanca = () => { const l = Object.keys(DANCAS); return l[(l.indexOf(S.ultimaDanca) + 1) % l.length]; };
const sugestao = () => sugestoes()[0];
// As 3 mais úteis agora: a principal e depois os próximos objetivos que já dá pra adiantar.
function tresMelhores() {
  const l = [calculaSugestao()], poe = p => { if (p && l.length < 3 && !l.some(x => x.txt === p.txt || (x.ordem.r && x.ordem.r === p.ordem.r))) l.push(p); };
  if (S.fome < 55 && S.inv.fruta + S.inv.assado) poe({ txt: 'Comer', ordem: { t: 'comer' }, porque: 'já está com fome' });
  if (S.energia < 45) poe({ txt: 'Dormir', ordem: { t: 'dormir' }, porque: 'está ficando cansado' });
  if (S.feliz < 45) poe({ txt: 'Dançar um pouco', ordem: { t: 'dancar', d: outraDanca() }, porque: 'pra se animar' });
  for (const o of OBJETIVOS) if (!S.feitas[o.id] && !o.ok()) poe(o.passo());
  materiaisQueFaltam().forEach(([r, f]) => poe(irPegar(r, Math.min(10, f), 'pras próximas construções')));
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
    else if (f.t === 'fazer') { const R = RECEITAS[f.k], n = f.resta ?? f.n; for (const [r, c] of Object.entries(R.c)) S.inv[r] = Math.max(0, S.inv[r] - c * n); if (R.repete) S.inv[f.k] += n; else S.tem[f.k] = true; }
    else if (f.t === 'horta') { if (S.horta.t >= 40) { S.horta.t = -1; S.colheitas++; S.inv.fruta += 8; } else if (S.horta.t < 0) S.horta.t = 0; else S.horta.regada = true; }
    else if (f.t === 'explorar') { const i = ACHADOS.findIndex((a, i) => !S.achados.includes(i)); if (i >= 0) S.achados.push(i); }
    else if (f.t === 'comer') S.fome = 90;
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
    if (c) pinta(im.data, i, c);
    es.forEach((e, f) => { const b = -.012 - f * .012; if (v > b - .008 && v < b + .003) pinta(e.data, i, C.espuma, 215 - f * 55); });
  }
  chao.getContext('2d').putImageData(im, 0, 0);
  es.forEach((e, f) => espumas[f].getContext('2d').putImageData(e, 0, 0));
})();

const nos = [];
// Faixa de altura do terreno e distância mínima dos vizinhos, por tipo.
const TERRENO = { arvore: [.3, 2, 34], palmeira: [.08, .22, 40], pedra: [.1, 2, 30], ferro: [.3, 2, 30], capim: [.26, 2, 18] };
const existe = n => n.q > 0 || n.tipo === 'arbusto';
// O que foi cortado some e abre espaço. Um novo nasce longe da base e dele, pra ilha nunca ficar sem recurso.
function renasce(n) {
  const [min, max, d] = TERRENO[n.tipo];
  for (let t = 0; t < 60; t++) {
    const x = Math.round(30 + Math.random() * (L - 60)), y = Math.round(NEBLINA + 26 + Math.random() * (A - NEBLINA - 46)), v = altura(x, y);
    if (v < min || v > max || ((x - BASE.x - 14) / 215) ** 2 + ((y - BASE.y - 8) / 115) ** 2 < 1 || Math.hypot(x - S.x, y - S.y) < 110) continue;
    if (nos.some(o => o !== n && existe(o) && Math.hypot(o.x - x, (o.y - y) * 1.3) < d) || pontosExplorar.some(p => Math.abs(x - p.x) < 40 && y - p.y > -16 && y - p.y < 58)) continue;
    n.x = x; n.y = y; n.q = NOS[n.tipo].max; return;
  }
  n.volta = 3;
}
(function plantaMapa() {
  const livre = (x, y, d) => {
    const nb = ((x - BASE.x - 14) / 145) ** 2 + ((y - BASE.y - 8) / 74) ** 2;
    const obra = Object.entries(LUGAR).some(([k, l]) => { const im = [].concat(OBJ[k])[0]; return Math.abs(x - l.x) < im.width / 2 + 18 && y > l.y - im.height - 6 && y < l.y + 20; });
    return nb > 1 && !obra && Math.hypot(x - 384, y - 404) > 24 && nos.every(n => Math.hypot(n.x - x, (n.y - y) * 1.3) > d);
  };
  const poe = (tipo, total, min, max, d) => {
    for (let k = 0, t = 0; k < total && t < 4000; t++) {
      const x = 30 + rnd() * (L - 60), y = NEBLINA + 26 + rnd() * (A - NEBLINA - 46), v = altura(x, y);
      if (v < min || v > max || !livre(x, y, d)) continue;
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
let audio = null, vozLigada = true, vozPt = null;
function bip(...notas) {
  if (!audio || !vozLigada) return;
  notas.forEach(([f, t = 0, d = .08, tipo = 'square', v = .04]) => {
    const o = audio.createOscillator(), g = audio.createGain(), q = audio.currentTime + t;
    o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(v, q); g.gain.exponentialRampToValueAtTime(.0001, q + d);
    o.connect(g).connect(audio.destination); o.start(q); o.stop(q + d);
  });
}
const SOM = {
  pega: () => bip([520], [780, .05]), bate: () => bip([130, 0, .07, 'triangle', .12]), moeda: () => bip([990], [1320, .08, .18]),
  pronto: () => bip([523], [659, .09], [784, .18, .2]), nivel: () => bip([523], [659, .08], [784, .16], [1047, .24, .35]), ouve: () => bip([660, 0, .12, 'sine', .06]),
};
function achaVoz() {
  const v = window.speechSynthesis ? speechSynthesis.getVoices().filter(x => /^pt[-_]BR/i.test(x.lang)) : [];
  vozPt = v.find(x => /antonio|daniel|felipe/i.test(x.name)) || v[0] || null;
}
if (window.speechSynthesis) { achaVoz(); speechSynthesis.onvoiceschanged = achaVoz; }

let quemFala = null, poseConversa = null, conversando = false, pulaFala = null;

// Mostra a fala e só termina quando a voz acaba (ou quando dá o tempo de ler).
function fala(quem, texto, pose) {
  if (pulaFala) pulaFala();
  quemFala = quem;
  poseConversa = pose || (quem === 'heroi' ? 'falar' : 'olhar');
  const caixa = $(quem === 'heroi' ? 'balao' : 'vozceu');
  caixa.querySelector('p').textContent = texto;
  caixa.hidden = false;
  return new Promise(ok => {
    let fim = false;
    const acaba = () => {
      if (fim) return;
      fim = true; clearTimeout(relogio); pulaFala = null; quemFala = null; caixa.hidden = true;
      ok();
    };
    let relogio;
    pulaFala = () => { if (window.speechSynthesis) speechSynthesis.cancel(); acaba(); };
    if (vozLigada && vozPt) {
      const u = new SpeechSynthesisUtterance(texto);
      u.voice = vozPt; u.lang = 'pt-BR'; u.rate = 1.12; u.pitch = quem === 'heroi' ? 1.15 : .8;
      u.onend = u.onerror = () => setTimeout(acaba, 200);
      speechSynthesis.speak(u);
      relogio = setTimeout(acaba, 3000 + texto.length * 110);
    } else relogio = setTimeout(acaba, 1100 + texto.length * 45);
  });
}

/* ================= MENU DE AÇÕES ================= */
const PEDE = { bancada: 'Montar', horta: 'Montar', fogueira: 'Acender', cabana: 'Construir', fornalha: 'Construir' };
let menuAtual = 'raiz', opcoes = [], pintado = '', quanto = 5, aberto = true, mais = false;
const custo = k => Object.entries(RECEITAS[k].c).map(([r, n]) => ({ r, n, falta: Math.max(0, n - (S.inv[r] || 0)) }));
const abrir = (m, txt, ic, sub) => ({ txt, icone: ic, sub, menu: m, categoria: true });

function opcaoReceita(k) {
  const R = RECEITAS[k], alvo = R.vem || k, o = { txt: `${PEDE[k] || 'Fazer'} ${R.n}`, ordem: { t: 'fazer', k, n: 1 } };
  if (!R.repete && S.tem[k]) return { ...o, sub: 'pronto', feito: true };
  if (!sabe(k)) return { ...o, sub: S.nivel < RECEITAS[alvo].nv ? `aprende no nível ${RECEITAS[alvo].nv}` : 'falta aprender', trancado: true };
  return { ...o, custo: custo(k) };
}
const MENUS = {
  raiz: { pergunta: 'O que você quer que eu faça?', itens: () => [
    ...sugestoes().map((s, i) => ({ ...s, sub: s.porque, sugerida: true, principal: !i })),
    { txt: mais ? 'Mostrar menos' : 'Mostrar mais', icone: mais ? 'menos' : 'mais', semNumero: true, acao: () => { mais = !mais; pintaMenu(); } },
    ...(mais ? [abrir('coletar', 'Coletar e plantar', 'madeira'), abrir('construir', 'Construir', 'cabana'), abrir('craftar', 'Craftar', 'machado'),
    abrir('aprender', 'Aprender', 'livro', S.pontos ? (S.pontos === 1 ? '1 ponto' : `${S.pontos} pontos`) : ''), abrir('explorar', 'Explorar', 'lupa', `${S.achados.length} de ${ACHADOS.length} pistas`), abrir('cuidar', 'Cuidar e conversar', 'coracao'),
    { ...abrir('ajustes', 'Ajustes', 'engrenagem'), semNumero: true }] : []),
  ] },
  coletar: { pergunta: 'O que eu coleto?', itens: () => [
    ...['fruta', 'madeira', 'pedra', 'fibra', 'minerio'].map(r => ({
      txt: quanto === 'sempre' ? `Farmar ${NOMES[r][1]}` : `Pegar ${qtd(r, quanto)}`, icone: r, ordem: quanto === 'sempre' ? { t: 'pegar', r, n: Infinity, sempre: true } : { t: 'pegar', r, n: quanto },
      sub: r === 'minerio' && !melhor('picareta') ? 'precisa de picareta' : `tem ${S.inv[r]}`, trancado: r === 'minerio' && !melhor('picareta'),
    })),
    ...[['Plantar na horta', S.horta.t < 0], ['Regar a horta', S.horta.t >= 0 && S.horta.t < 40 && !S.horta.regada], ['Colher a horta', S.horta.t >= 40]]
      .map(([txt, da]) => ({ txt, ordem: { t: 'horta' }, sub: !S.tem.horta ? 'ainda não tem horta' : da ? 'dá pra fazer agora' : estadoHorta(), trancado: !S.tem.horta, feito: !!S.tem.horta && !da })),
  ] },
  construir: { pergunta: 'O que eu construo?', itens: () => Object.keys(PEDE).map(opcaoReceita) },
  craftar: { pergunta: 'O que eu crafto?', itens: () => Object.keys(RECEITAS).filter(k => !PEDE[k]).map(opcaoReceita) },
  aprender: { pergunta: 'Qual receita eu aprendo?', itens: () => Object.keys(RECEITAS).filter(k => !RECEITAS[k].vem && RECEITAS[k].nv > 1).map(k => {
    const R = RECEITAS[k];
    return { txt: 'Aprender ' + R.n, ordem: { t: 'aprender', k }, sub: sabe(k) ? 'já sabe' : S.nivel < R.nv ? `nível ${R.nv}` : R.dica, feito: sabe(k), trancado: S.nivel < R.nv || !S.pontos };
  }) },
  explorar: { pergunta: 'Pra onde eu vou?', itens: () => [
    { txt: 'Procurar uma pista', ordem: { t: 'explorar' }, sub: `${S.achados.length} de ${ACHADOS.length}`, feito: S.achados.length >= ACHADOS.length },
    { txt: 'Passear pela região', ordem: { t: 'passear' }, sub: 'pode achar coisas' },
    { txt: 'Ir até a neblina', ordem: { t: 'ir', lugar: 'neblina' } }, { txt: 'Ir pra praia', ordem: { t: 'ir', lugar: 'praia' } }, { txt: 'Voltar pra base', ordem: { t: 'ir', lugar: 'base' } },
    { txt: 'Abrir o diário de pistas', acao: abreDiario, icone: 'livro', sub: 'o mistério até agora' },
  ] },
  cuidar: { pergunta: 'Do que eu preciso?', itens: () => [
    { txt: 'Comer frutinhas', icone: 'fruta', ordem: { t: 'comer', r: 'fruta' }, sub: `tem ${S.inv.fruta}` },
    { txt: 'Comer espetinho', icone: 'assado', ordem: { t: 'comer', r: 'assado' }, sub: `tem ${S.inv.assado}`, trancado: !S.inv.assado },
    { txt: 'Dormir', ordem: { t: 'dormir' }, sub: `energia ${Math.round(S.energia)}%` },
    { txt: 'Tomar banho de mar', ordem: { t: 'banho' }, sub: 'dá um gás' }, { ...abrir('dancar', 'Dançar', 'nota', `alegria ${Math.round(S.feliz)}%`), categoria: false },
    { txt: 'Te dar 10 moedas', icone: 'moeda', ordem: { t: 'dinheiro', n: 10 }, sub: `sua carteira: ${S.carteira}`, trancado: !S.carteira },
    { ...abrir('conversar', 'Conversar', 'balao'), categoria: false }, { ...abrir('nome', 'Trocar meu nome', 'rosto'), categoria: false },
  ] },
  dancar: { pai: 'cuidar', pergunta: 'Qual dancinha eu faço?', itens: () => Object.entries(DANCAS).map(([d, x]) => ({ txt: x.nome, ordem: { t: 'dancar', d }, sub: S.ultimaDanca === d ? 'acabou de dançar essa' : 'anima bastante' })) },
  ajustes: { itens: () => [
    { txt: vozLigada ? 'Desligar o som' : 'Ligar o som', icone: 'som', acao: trocaSom }, { txt: 'Ver os sprites', icone: 'rosto', acao: abreGaleria }, { txt: 'Diário de pistas', icone: 'livro', acao: abreDiario },
  ] },
  conversar: { pai: 'cuidar', pergunta: 'O que você quer me perguntar?', itens: () => [
    ['Como você está?', 'estado'], ['O que você tem?', 'inventario'], ['Do que você se lembra?', 'lembra'], ['O que você acha deste lugar?', 'lugar'], ['Qual é o plano?', 'missao'],
  ].map(([txt, k]) => ({ txt, ordem: { t: k } })) },
  nome: { pai: 'cuidar', pergunta: 'Como eu vou me chamar?', itens: () => ['Tico', 'Zeca', 'Beto', 'Nando', 'Juca', 'Léo'].map(n => ({ txt: n, ordem: { t: 'batizar', nome: n }, feito: S.nome === n })) },
};

function abreMenu(m, pergunta) {
  if (Array.isArray(m)) aberto = true;
  menuAtual = Array.isArray(m) ? { pergunta: pergunta || 'E agora?', itens: () => m.map((o, i) => ({ ...o, sugerida: !i, principal: !i })) } : MENUS[m];
  mais = false;
  $('opcoes').scrollTop = 0;
  pintaMenu();
}
const ICONE_DA_ORDEM = { aprender: 'livro', dinheiro: 'moeda', horta: 'broto', explorar: 'lupa', passear: 'pe', dormir: 'lua', banho: 'onda', dancar: 'nota', batizar: 'rosto' };
const iconeDe = o => {
  if (o.icone) return o.icone;
  const d = o.ordem || o.ordens[o.ordens.length - 1];
  return d.t === 'pegar' ? d.r : d.t === 'fazer' ? d.k : d.t === 'comer' ? d.r || 'fruta' : d.t === 'ir' ? { neblina: 'nuvem', praia: 'palmeira', base: 'cabana' }[d.lugar] : ICONE_DA_ORDEM[d.t] || 'balao';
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
  $('fazendo').hidden = !f;
  if (f) $('fazendoTxt').textContent = agora(f) + (fila.length > 1 ? `, depois mais ${fila.length - 1}` : '');
  $('quanto').hidden = !aberto || menuAtual !== MENUS.coletar;
  // Recolhido, sobra só a bolinha da sugestão principal, sem o nome.
  const visiveis = aberto ? opcoes : raiz ? opcoes.slice(0, 1) : [];
  const chave = JSON.stringify([visiveis, quanto, aberto]);
  if (chave === pintado) return;
  pintado = chave;
  $('painel').classList.toggle('recolhido', !aberto);
  $('recolhe').setAttribute('aria-expanded', aberto); $('recolhe').setAttribute('aria-label', aberto ? 'Esconder as ações' : 'Mostrar as ações');
  $('recolhe').replaceChildren(icone(aberto ? 'fechar' : 'menu'));
  let n = 0;
  $('opcoes').replaceChildren(...visiveis.map(o => {
    const b = document.createElement('button'), t = document.createElement('span'), c = document.createElement('span');
    b.className = ['opcao', o.sugerida && 'sugerida', o.principal && 'principal', o.trancado && 'trancado', o.feito && 'feito', o.semNumero && 'extra'].filter(Boolean).join(' ');
    b.disabled = !!o.feito; b.setAttribute('aria-label', o.txt);
    t.className = 'rotulo'; t.textContent = o.txt; c.className = 'bolinha'; c.append(icone(iconeDe(o)));
    if (o.custo || o.sub) {
      const s = document.createElement('small');
      if (o.custo) o.custo.forEach(c => { const e = document.createElement('i'); e.append(icone(c.r), `${Math.min(S.inv[c.r], c.n)}/${c.n}`); if (c.falta) e.className = 'falta'; e.title = NOMES[c.r][1]; s.append(e); });
      else s.textContent = o.sub;
      t.append(s);
    }
    if (!o.semNumero) { const e = document.createElement('b'); e.textContent = ++n; c.append(e); }
    b.append(t, c);
    b.onclick = () => escolhe(o);
    return b;
  }));
}
// Degradê embaixo avisa que ainda tem opção pra rolar.
function marcaRolagem() { const o = $('opcoes'); o.classList.toggle('mais', o.scrollHeight - o.scrollTop - o.clientHeight > 12); }
$('opcoes').onscroll = marcaRolagem;
const FAZENDO = { fazer: f => `fazendo ${RECEITAS[f.k].n}`, horta: () => 'cuidando da horta', explorar: () => 'procurando pista', passear: () => 'passeando', ir: () => 'andando', comer: () => 'comendo', dormir: () => 'dormindo', banho: () => 'tomando banho de mar', dancar: f => `dançando ${DANCAS[f.d].nome.toLowerCase()}` };
const agora = f => { const x = f.t === 'pegar' ? `pegando ${NOMES[f.r][1]}: ${f.sempre ? f.feito : `${Math.min(f.feito, f.n)} de ${f.n}`}` : FAZENDO[f.t](f); return x[0].toUpperCase() + x.slice(1); };
const urls = {};
function icone(k) { const i = new Image(); i.src = urls[k] || (urls[k] = (ICONES[k] || [].concat(OBJ[k]).pop()).toDataURL()); i.alt = ''; return i; }

/* ================= FICHA: O QUE PRECISA PRA FAZER ================= */
const verbo = k => PEDE[k] || 'Fazer';
const nomeAlvo = (k, n) => n > 1 ? qtd(k, n) : `${RECEITAS[k].art} ${RECEITAS[k].n}`;
const vindo = r => fila.filter(f => f.t === 'pegar' && f.r === r && !f.sempre && !f.auto).reduce((a, f) => a + Math.max(0, f.n - f.feito), 0);
// Cada linha da ficha: o que é, se já está ok e, se não, o botão que resolve.
function requisitos(k, n) {
  const R = RECEITAS[k], alvo = R.vem || k, l = [];
  if (!sabe(k)) {
    const baixo = S.nivel < RECEITAS[alvo].nv, treino = ganharExperiencia('').ordem, treinando = fila.some(f => !f.auto);
    l.push({ ic: 'livro', nome: `Aprender ${RECEITAS[alvo].n}`, nota: baixo ? `precisa do nível ${RECEITAS[alvo].nv}, está no ${S.nivel}` : S.pontos ? 'gasta 1 ponto de receita' : 'falta 1 ponto, ganha no próximo nível',
      botao: baixo || !S.pontos ? { txt: treinando ? 'Ganhando' : 'Ganhar experiência', ordens: [treino], indo: treinando } : { txt: 'Aprender', ordens: [{ t: 'aprender', k: alvo }] } });
  }
  if (R.onde) l.push({ ic: R.onde, nome: RECEITAS[R.onde].n, ok: !!S.tem[R.onde], nota: S.tem[R.onde] ? 'pronta' : 'ainda não tem', botao: { txt: 'Fazer antes', ficha: { k: R.onde, n: 1 } } });
  for (const [r, c] of Object.entries(R.c)) {
    const precisa = c * n, falta = precisa - S.inv[r], x = { ic: r, nome: NOMES[r][1], nota: `${Math.min(S.inv[r], precisa)} de ${precisa}`, ok: falta <= 0 };
    if (r === 'moeda') x.botao = S.carteira ? { txt: `Dar ${Math.min(falta, S.carteira)}`, ordens: [{ t: 'dinheiro', n: falta }] } : { txt: 'Procurar', ordens: [{ t: 'passear' }] };
    else if (r === 'barra') x.botao = { txt: `Fazer ${falta}`, ficha: { k: 'barra', n: falta } };
    else if (r === 'minerio' && !melhor('picareta')) x.botao = { txt: 'Fazer picareta', ficha: { k: 'picareta', n: 1 } };
    else { const mais = falta - vindo(r); x.botao = mais > 0 ? { txt: `Buscar ${mais}`, ordens: [{ t: 'pegar', r, n: mais }], busca: true } : { txt: 'Buscando', indo: true }; }
    l.push(x);
  }
  return l;
}
const alvoPronto = () => !!S.alvo && requisitos(S.alvo.k, S.alvo.n).every(x => x.ok) && !fila.some(f => f.t === 'fazer' && f.k === S.alvo.k);
// O que ele pergunta quando você escolhe um objeto.
function pergunta(k, n = 1) {
  const p = impede(k, n), l = requisitos(k, n);
  if (!p) return `Já tenho tudo pra ${verbo(k).toLowerCase()} ${nomeAlvo(k, n)}. Posso fazer?`;
  return p.diz + (sabe(k) && l.every(x => x.ok || !x.botao.ficha) ? l.some(x => !x.ok && x.botao.busca) ? ' Posso buscar?' : l.some(x => !x.ok && x.ic === 'moeda') ? ' Você me ajuda?' : '' : '');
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
  conversa(async () => { const f = fala('heroi', pergunta(k, n)); if (fila.length) poseConversa = null; else await f; });
}
function fechaFicha() { S.alvo = S.alvo && S.alvo.pai || null; if (!S.alvo) aberto = true; pintaMenu(); }
let fichaPintada = '';
function pintaFicha() {
  if (S.alvo && !RECEITAS[S.alvo.k].repete && S.tem[S.alvo.k]) { S.alvo = S.alvo.pai || null; if (!S.alvo) aberto = true; }
  const a = S.alvo;
  $('ficha').hidden = !a;
  if (!a) { fichaPintada = ''; return; }
  const l = requisitos(a.k, a.n), fazendo = fila.some(f => f.t === 'fazer' && f.k === a.k), chave = JSON.stringify([a, l, fazendo]);
  if (chave === fichaPintada) return;
  fichaPintada = chave;
  const R = RECEITAS[a.k], titulo = a.n > 1 ? qtd(a.k, a.n) : R.n, pronto = l.every(x => x.ok);
  $('fichaIcone').replaceChildren(icone(a.k)); $('fichaNome').textContent = `${verbo(a.k)} ${titulo}`;
  $('fichaDica').textContent = pronto ? 'Já tem tudo!' : `Pra ${verbo(a.k).toLowerCase()} você vai precisar de:`;
  $('fichaLista').replaceChildren(...l.map(x => {
    const e = document.createElement('li'), d = document.createElement('div'), b = document.createElement('strong'), m = document.createElement('small');
    b.textContent = x.nome[0].toUpperCase() + x.nome.slice(1); m.textContent = x.nota; d.append(b, m); e.append(icone(x.ic), d);
    if (x.ok) { const c = document.createElement('span'); c.className = 'certo'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'ok'); c.textContent = '✓'; e.className = 'ok'; e.append(c); }
    else {
      const c = document.createElement('button'); c.textContent = x.botao.txt; c.disabled = !!x.botao.indo; c.setAttribute('aria-label', `${x.botao.txt}: ${x.nome}`);
      c.onclick = () => x.botao.ficha ? abreFicha(x.botao.ficha.k, x.botao.ficha.n, S.alvo) : escolhe({ txt: `${x.botao.txt}${x.botao.busca ? ' ' + x.nome : x.ic === 'moeda' ? ' moedas' : ''}`, ordens: x.botao.ordens, direto: true });
      e.append(c);
    }
    return e;
  }));
  const busca = l.filter(x => !x.ok && x.botao.busca), vai = $('fichaVai'), indo = l.some(x => !x.ok && x.botao.indo);
  vai.hidden = !(fazendo || pronto || busca.length || indo); vai.disabled = fazendo || !pronto && !busca.length; vai.classList.toggle('pronto', pronto && !fazendo);
  vai.textContent = fazendo ? 'Fazendo...' : pronto ? verbo(a.k) : busca.length ? 'Buscar tudo' : 'Buscando...';
  vai.onclick = () => escolhe(pronto ? { txt: `${verbo(a.k)} ${titulo}`, ordens: [{ t: 'fazer', k: a.k, n: a.n }], direto: true } : { txt: 'Buscar tudo', ordens: busca.flatMap(x => x.botao.ordens), direto: true });
}
$('fichaFecha').onclick = fechaFicha;

/* ================= CONVERSA E ORDENS ================= */
const fila = [];
let corrente = Promise.resolve(), emIntro = true, pendente = false;
// Uma conversa de cada vez: a próxima só começa quando a anterior acaba.
const conversa = fn => corrente = corrente.then(async () => {
  conversando = true;
  await fn();
  conversando = false; poseConversa = null;
});

function escolhe(o) {
  if (emIntro || o.feito || pendente) return;
  if (o.menu) { SOM.pega(); return abreMenu(o.menu); }
  if (o.acao) return o.acao();
  if (!o.direto && o.ordem && o.ordem.t === 'fazer') return abreFicha(o.ordem.k, o.ordem.n || 1);
  if (pulaFala) pulaFala();
  pendente = true;
  conversa(async () => {
    quemFala = 'voce'; poseConversa = 'olhar'; SOM.ouve();
    $('vozceu').querySelector('p').textContent = o.txt;
    $('vozceu').hidden = false;
    await espera(420);
    quemFala = null; poseConversa = 'pensar';
    await espera(320);
    $('vozceu').hidden = true;
    pendente = false;
    await cumpre(o.ordens || [o.ordem]);
  });
}
function mandaParar() {
  if (pulaFala) pulaFala();
  conversa(async () => { fila.length = 0; salva(); abreMenu('raiz'); await fala('heroi', 'Parei. E agora?'); });
}

async function cumpre(ordens) {
  const vou = [];
  for (const o of ordens) {
    const r = responde(o, vou.length > 0 || fila.some(f => !f.sempre && !f.auto));
    if (r.tarefa) {
      // Farmar sem parar nunca termina, então qualquer ordem nova entra no lugar.
      if (!vou.length) for (let i = fila.length; i--;) if (fila[i].sempre || fila[i].auto) fila.splice(i, 1);
      fila.push(r.tarefa); vou.push(r.diz); if (vou.length === 1) abreMenu('raiz');
    } else {
      if (r.ficha) mostraFicha(r.ficha.k, r.ficha.n, r.ficha.pai); else if (r.menu) abreMenu(r.menu, r.pergunta);
      await fala('heroi', r.diz, r.pose);
    }
  }
  // Não espera a fala acabar: ele já sai andando enquanto responde.
  if (vou.length) { fala('heroi', `${sorteia(['Deixa comigo!', 'Beleza!', 'Pode deixar!'])} ${fila.length > vou.length ? 'Depois disso eu vou' : 'Vou'} ${lista(vou)}.`); poseConversa = null; }
}

const achou = i => S.achados.includes(i);
function responde(o, temFila) {
  switch (o.t) {
    case 'missao': return { diz: objetivoAtual() ? `Primeiro, ${objetivoAtual().txt.toLowerCase()}. E no fim, descobrir por que eu vim parar aqui.` : 'Sobreviver a gente já sabe. Agora falta entender essas pistas.' };
    case 'batizar': S.nome = o.nome; salva(); return { diz: `${o.nome}? Gostei! Agora eu sou ${o.nome}.`, menu: 'raiz' };
    case 'lembra': return { diz: S.achados.length < 3 ? 'Eu lembro do meu nome... e mais nada.' : 'Nada ainda. Mas quando vi aquelas pistas, me deu um arrepio, como se eu já conhecesse este lugar.' };
    case 'lugar': return { diz: S.achados.length >= ACHADOS.length ? 'Alguém esteve aqui antes de mim. E acho que ainda está.' : achou(1) ? 'A terra continua dentro da neblina. Pode ser ilha, pode ser a ponta de um continente.' : 'Vejo mar pra três lados. No norte tem uma neblina que não sai do lugar.' };
    case 'inventario': {
      const t = Object.entries(S.inv).filter(([, n]) => n).map(([r, n]) => qtd(r, n));
      return { diz: t.length ? `Eu tenho ${lista(t)}.` : 'Não tenho nada. Só a tanguinha.', pose: t.length ? null : 'vergonha' };
    }
    case 'estado': return { diz: S.fome < 30 ? 'Tô morrendo de fome!' : S.energia < 30 ? 'Tô um caco. Preciso dormir.' : S.feliz < 30 ? 'Tô meio triste. Queria me distrair.' : S.feliz > 75 ? 'Tô feliz da vida! Nem parece que estou perdido.' : 'Tô bem! Um pouco perdido, mas bem.' };
    case 'dinheiro': {
      const n = Math.min(o.n || 50, S.carteira);
      if (!n) return { diz: 'Sua carteira está vazia. Passeando eu acho umas moedas.' };
      S.carteira -= n; S.inv.moeda += n; SOM.moeda(); solta(`+${n}`, 'moeda');
      confereMissao();
      return { diz: `Caiu dinheiro do céu! Agora tenho ${qtd('moeda', S.inv.moeda)}.${S.alvo ? ' ' + pergunta(S.alvo.k, S.alvo.n) : ''}`, menu: 'raiz' };
    }
    case 'aprender': {
      const alvo = RECEITAS[o.k].vem || o.k, R = RECEITAS[alvo];
      if (sabe(alvo)) return { diz: `Eu já sei fazer ${R.n}.` };
      if (S.nivel < R.nv) return { diz: `Pra isso preciso chegar no nível ${R.nv}. Estou no ${S.nivel}.` };
      if (!S.pontos) return { diz: 'Preciso de um ponto de receita. Ganho dois quando subo de nível.' };
      S.pontos--; S.sabe[alvo] = true; SOM.pronto(); confereMissao(); salva();
      const a = S.alvo && (RECEITAS[S.alvo.k].vem || S.alvo.k) === alvo ? S.alvo : { k: alvo, n: 1, pai: S.alvo };
      return { diz: `Aprendi a fazer ${R.n}! ${pergunta(a.k, a.n)}`, ficha: a };
    }
    case 'fazer': {
      const p = temFila ? null : impede(o.k, o.n || 1);
      return p || { tarefa: { ...o, n: RECEITAS[o.k].repete ? o.n || 1 : 1 }, diz: `fazer ${RECEITAS[o.k].repete && o.n > 1 ? qtd(o.k, o.n) : `${RECEITAS[o.k].art} ${RECEITAS[o.k].n}`}` };
    }
    case 'pegar':
      if (o.r === 'minerio' && !temFila && !melhor('picareta')) return { diz: `Minério é duro demais pra mão. ${pergunta('picareta')}`, ficha: { k: 'picareta', n: 1, pai: S.alvo } };
      return { tarefa: { ...o, feito: 0 }, diz: o.sempre ? `farmar ${NOMES[o.r][1]} até você mandar parar` : `pegar ${qtd(o.r, o.n)}` };
    case 'horta': {
      if (!S.tem.horta && !temFila) return { diz: `Ainda não temos horta. ${pergunta('horta')}`, ficha: { k: 'horta', n: 1 } };
      return { tarefa: { t: 'horta' }, diz: 'cuidar da horta' };
    }
    case 'explorar': return S.achados.length >= ACHADOS.length ? { diz: 'Não vejo mais nenhuma pista por aqui.' } : { tarefa: { t: 'explorar' }, diz: 'procurar uma pista' };
    case 'passear': return { tarefa: { t: 'passear' }, diz: 'dar uma volta' };
    case 'ir': return { tarefa: { ...o }, diz: { neblina: 'até a neblina', praia: 'pra praia', base: 'voltar pra base' }[o.lugar] };
    case 'comer': return !(o.r ? S.inv[o.r] : S.inv.fruta + S.inv.assado) && !temFila
      ? o.r === 'assado' ? { diz: 'Não tenho espetinho. Dá pra assar na fogueira.' } : { diz: 'Não tenho frutinha. Quer que eu colha?', menu: [{ txt: 'Colher 5 frutinhas', ordem: { t: 'pegar', r: 'fruta', n: 5 } }], pergunta: 'Colho comida?' }
      : { tarefa: { ...o }, diz: 'comer' };
    case 'dormir': return { tarefa: { t: 'dormir' }, diz: 'dormir um pouco' };
    case 'banho': return { tarefa: { t: 'banho' }, diz: 'tomar um banho de mar' };
    case 'dancar': return { tarefa: { ...o }, diz: `dançar ${DANCAS[o.d].nome.toLowerCase()}` };
  }
}

// Diz por que não dá pra fazer agora e qual ficha mostra o que falta. Devolve null quando dá.
function impede(k, n) {
  const R = RECEITAS[k], alvo = R.vem || k, ficha = S.alvo && S.alvo.k === k ? S.alvo : { k, n, pai: S.alvo };
  if (!R.repete && S.tem[k]) return { diz: `Isso eu já fiz: ${R.n}.` };
  if (!sabe(k)) return { ficha, diz: S.nivel < RECEITAS[alvo].nv ? `Ainda não sei fazer ${R.n}. Aprendo no nível ${RECEITAS[alvo].nv}, e estou no ${S.nivel}. Coletar e craftar me dá experiência.`
    : !S.pontos ? `Ainda não sei fazer ${R.n}, e estou sem ponto de receita. Ganho dois no próximo nível.` : `Ainda não sei fazer ${R.n}. Quer gastar um ponto pra eu aprender?` };
  if (R.onde && !S.tem[R.onde]) return { ficha, diz: `Pra fazer ${nomeAlvo(k, n)} eu preciso antes de uma ${RECEITAS[R.onde].n}.` };
  const falta = Object.entries(R.c).map(([r, c]) => [r, c * n - S.inv[r]]).filter(([, f]) => f > 0);
  if (!falta.length) return null;
  return { ficha, diz: `Pra ${verbo(k).toLowerCase()} ${nomeAlvo(k, n)} ${falta.length > 1 || falta[0][1] > 1 ? 'faltam' : 'falta'} ${lista(falta.map(([r, f]) => qtd(r, f)))}.` };
}

function ganhaXp(n) {
  S.xp += n;
  while (S.xp >= xpDoNivel(S.nivel)) {
    S.xp -= xpDoNivel(S.nivel); S.nivel++; S.pontos += 2; SOM.nivel();
    const nv = S.nivel;
    conversa(() => fala('heroi', `Subi pro nível ${nv}! Ganhei 2 pontos pra aprender receitas.`, 'feliz'));
  }
}
function confereMissao() {
  const novas = OBJETIVOS.filter(o => !S.feitas[o.id] && o.ok());
  if (!novas.length) return false;
  novas.forEach(o => { S.feitas[o.id] = true; ganhaXp(6); alegra(6); });
  SOM.pronto(); pintaPainel(); salva();
  return true;
}
const falaMissao = () => objetivoAtual() ? `Objetivo cumprido! Agora eu sugiro ${diz(sugestao())}. Pode ser?` : 'A gente já sabe sobreviver. Mas essas pistas não me saem da cabeça. O que será que aconteceu comigo?';
const diz = s => s.fala || s.txt[0].toLowerCase() + s.txt.slice(1);
function salva() { S.mapa = nos.map(n => [n.tipo, n.x, n.y, n.q, Math.round(n.volta)]); localStorage.setItem('ilha', JSON.stringify(S)); }

/* ================= TAREFAS ================= */
const heroi = { dir: 'baixo', pose: 'parado', t: 0, ferramenta: null };
const particulas = [], letreiros = [];
let progresso = null;
const solta = (txt, ic) => letreiros.push({ txt, ic, x: S.x, y: S.y - 42, v: 1.3 });
const estadoHorta = () => S.horta.t < 0 ? 'pronta pra plantar' : S.horta.t >= 40 ? 'pronta pra colher' : S.horta.regada ? 'crescendo' : 'precisa regar';
const estagioHorta = () => S.horta.t < 0 ? 0 : S.horta.t >= 40 ? 3 : S.horta.t > 16 ? 2 : 1;

const SOLIDO = { bancada: 25, fornalha: 18, fogueira: 13, cabana: 36 };
function vira(dx, dy) { heroi.dir = Math.abs(dx) > Math.abs(dy) * .8 ? (dx > 0 ? 'dir' : 'esq') : dy > 0 ? 'baixo' : 'cima'; }
function andaAte(tf, x, y, dt) {
  const dx = x - S.x, dy = y - S.y, d = Math.hypot(dx, dy);
  if (d < 2) { tf.andando = 0; return true; }
  tf.andando = (tf.andando || 0) + dt;
  const v = (S.fome < 8 || S.energia < 8 ? 34 : 64) * dt, p = Math.min(1, v / d);
  S.x += dx * p; S.y += dy * p;
  heroi.pose = 'andar'; vira(dx, dy);
  // Desvia de tronco e pedra; se enroscar por muito tempo, passa direto.
  if (tf.andando < 8) for (const n of [...nos.filter(existe), ...Object.keys(SOLIDO).filter(k => S.tem[k]).map(k => ({ ...LUGAR[k], tipo: k }))]) {
    if (n === tf.no || n.tipo === 'capim' || n.tipo === tf.alvo) continue;
    const ax = S.x - n.x, ay = (S.y - n.y) * 1.6, r = SOLIDO[n.tipo] || NOS[n.tipo].raio, q = Math.hypot(ax, ay) || 1;
    if (q < r) { const lado = ax * dy - ay * dx > 0 ? 1 : -1; S.x = n.x + ax / q * r - ay / q * lado * v * .9; S.y = n.y + ay / q * r / 1.6 + ax / q * lado * v * .6; }
  }
  return false;
}
function trabalha(tf, dt, dura, pose, ferramenta) {
  heroi.pose = pose; heroi.ferramenta = ferramenta;
  tf.trab = (tf.trab || 0) + dt * ritmo(); progresso = tf.trab / dura;
  if (tf.trab < dura) return false;
  tf.trab = 0; progresso = null;
  return true;
}
function lascas(x, y, cores, n = 6) { for (let i = 0; i < n; i++) particulas.push({ x, y, vx: (Math.random() - .5) * 60, vy: -30 - Math.random() * 40, v: .5, cor: sorteia(cores) }); }

const melhor = f => S.tem[f + 'F'] ? f + 'F' : S.tem[f] ? f : null;
const FAZ = {
  pegar(tf, dt) {
    // Farmando sem parar, ele se cuida sozinho e volta pro trabalho.
    if (tf.sempre && S.feliz < 15) { fila.unshift({ t: 'dancar', d: outraDanca(), auto: true }); return false; }
    if (tf.sempre && S.energia < 10) { fila.unshift({ t: 'dormir', auto: true }); return false; }
    if (tf.sempre && S.fome < 15) { fila.unshift(S.inv.fruta + S.inv.assado ? { t: 'comer', auto: true } : { t: 'pegar', r: 'fruta', n: 5, feito: 0, auto: true }); return false; }
    if (!tf.no || !tf.no.q) {
      tf.no = nos.filter(n => NOS[n.tipo].r === tf.r && n.q).sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0];
      if (!tf.no) { heroi.pose = 'parado'; return false; }
      tf.lado = S.x < tf.no.x ? -1 : 1;
    }
    const n = tf.no, T = NOS[n.tipo];
    if (!andaAte(tf, n.x + tf.lado * (T.raio + 7), n.y + 1, dt)) return false;
    heroi.dir = tf.lado < 0 ? 'dir' : 'esq';
    const f = tf.r === 'madeira' ? melhor('machado') : tf.r === 'pedra' || tf.r === 'minerio' ? melhor('picareta') : null;
    if (tf.r === 'minerio' && !f) return responde({ t: 'pegar', r: 'minerio', n: 5 });
    const pose = f ? (tf.r === 'madeira' ? 'cortar' : 'minerar') : 'pegar';
    tf.bate = (tf.bate || 0) + dt;
    if (tf.bate > .42) { tf.bate = 0; n.treme = .2; SOM.bate(); if (f) lascas(n.x, n.y - 10, tf.r === 'madeira' ? ['#a06f45', '#dba869'] : ['#8f9c9f', '#c3cbc9'], 4); }
    if (!trabalha(tf, dt, tf.r === 'fruta' || tf.r === 'fibra' ? .8 : 1.25, pose, f)) return false;
    const ganho = f ? (f.endsWith('F') ? 3 : tf.r === 'minerio' ? 1 : 2) : 1;
    n.q--; if (!n.q) { n.volta = T.volta; if (n.tipo !== 'arbusto') lascas(n.x, n.y - 8, ['#dba869', '#8cc152', '#c3cbc9'], 16); }
    S.inv[tf.r] += ganho; S.colhido[tf.r] = (S.colhido[tf.r] || 0) + ganho; tf.feito += ganho;
    S.energia = Math.max(0, S.energia - .7); alegra(-.35);
    SOM.pega(); solta(`+${ganho}`, tf.r); ganhaXp(1);
    if (tf.sempre && confereMissao()) conversa(() => fala('heroi', falaMissao(), 'feliz'));
    return tf.feito >= tf.n && { diz: `Peguei ${qtd(tf.r, tf.feito)}!` };
  },
  fazer(tf, dt) {
    const R = RECEITAS[tf.k];
    if (!tf.pago) { const p = impede(tf.k, tf.n); if (p) return p; tf.pago = true; tf.resta = tf.n; }
    const alvo = R.onde || (LUGAR[tf.k] ? tf.k : null), l = LUGAR[alvo];
    tf.alvo = alvo;
    if (!andaAte(tf, l.x - (alvo === 'cabana' || alvo === 'horta' ? 40 : 30), l.y + 2, dt)) return false;
    heroi.dir = 'dir';
    tf.bate = (tf.bate || 0) + dt;
    if (tf.bate > .38) { tf.bate = 0; SOM.bate(); lascas(l.x - 8, l.y - 14, ['#ffd45c', '#dba869'], 3); }
    if (!trabalha(tf, dt, R.repete ? 1.8 : LUGAR[tf.k] ? 3.4 : 2.6, 'martelar', 'martelo')) return false;
    // Só gasta o material quando termina: se mandar parar no meio, não perde nada.
    if (Object.entries(R.c).some(([r, c]) => S.inv[r] < c)) return impede(tf.k, 1);
    for (const [r, c] of Object.entries(R.c)) S.inv[r] -= c;
    if (R.repete) { S.inv[tf.k]++; solta('+1', tf.k); } else S.tem[tf.k] = true;
    ganhaXp(R.repete ? 3 : 8); SOM.pronto(); lascas(l.x, l.y - 16, ['#ffd45c', '#fff', '#ff9b3d'], 14);
    if (--tf.resta > 0) return false;
    if (S.alvo && S.alvo.k === tf.k) { S.alvo = S.alvo.pai || null; if (!S.alvo) aberto = true; }
    return { diz: tf.k === 'roupa' ? 'Finalmente vestido! Adeus, tanguinha.' : `Pronto! Fiz ${tf.n > 1 ? qtd(tf.k, tf.n) : `${R.art} ${R.n}`}.`, pose: 'feliz' };
  },
  horta(tf, dt) {
    if (!S.tem.horta) return responde({ t: 'horta' });
    if (!andaAte(tf, LUGAR.horta.x + 38, LUGAR.horta.y - 8, dt)) return false;
    heroi.dir = 'esq';
    const H = S.horta;
    if (H.t >= 40) {
      if (!trabalha(tf, dt, 2, 'pegar')) return false;
      H.t = -1; H.regada = false; S.inv.fruta += 8; S.colheitas++; ganhaXp(6); solta('+8', 'fruta'); SOM.pega();
      return { diz: 'Colhi 8 frutinhas da horta! Já dá pra plantar de novo.', pose: 'feliz' };
    }
    if (H.t < 0) {
      if (!S.inv.fruta) return { diz: 'Preciso de uma frutinha pra usar de semente.', menu: [{ txt: 'Buscar frutinha e plantar', ordens: [{ t: 'pegar', r: 'fruta', n: 1 }, { t: 'horta' }] }], pergunta: 'Busco a semente?' };
      if (!trabalha(tf, dt, 2.2, 'pegar')) return false;
      S.inv.fruta--; H.t = 0; H.regada = false; ganhaXp(3);
      return { diz: 'Plantei! Se eu regar, cresce no dobro da velocidade.' };
    }
    if (!H.regada) {
      if (Math.random() < dt * 14) particulas.push({ x: LUGAR.horta.x + (Math.random() - .5) * 50, y: LUGAR.horta.y - 34, vx: 0, vy: 10, v: .5, cor: '#9fe0f0' });
      if (!trabalha(tf, dt, 2, 'pegar')) return false;
      H.regada = true; ganhaXp(2);
      return { diz: 'Reguei tudinho!' };
    }
    return { diz: `A horta está crescendo. Faltam uns ${Math.ceil(40 - H.t)} segundos.` };
  },
  explorar(tf, dt) {
    if (tf.i === undefined) tf.i = pontosExplorar.map((p, i) => i).filter(i => !S.achados.includes(i)).sort((a, b) => Math.hypot(pontosExplorar[a].x - S.x, pontosExplorar[a].y - S.y) - Math.hypot(pontosExplorar[b].x - S.x, pontosExplorar[b].y - S.y))[0];
    if (tf.i === undefined) return { diz: 'Não vejo mais nenhuma pista por aqui.' };
    const p = pontosExplorar[tf.i];
    if (!andaAte(tf, p.x - 18, p.y + 1, dt)) return false;
    heroi.dir = 'dir';
    if (!trabalha(tf, dt, 1.4, 'pegar')) return false;
    S.achados.push(tf.i);
    const a = ACHADOS[tf.i];
    for (const [r, n] of Object.entries(a.da)) { S.inv[r] += n; solta(`+${n}`, r); }
    SOM.moeda(); ganhaXp(8); alegra(4); lascas(p.x, p.y - 10, ['#ffd45c', '#fff'], 12);
    return { diz: a.txt, pose: 'susto' };
  },
  comer(tf, dt) {
    const r = tf.r || (S.inv.assado ? 'assado' : 'fruta');
    if (!S.inv[r]) return responde({ t: 'comer', r: tf.r });
    if (!trabalha(tf, dt, 1.1, 'comer')) return false;
    S.inv[r]--; S.fome = Math.min(100, S.fome + (r === 'assado' ? 45 : 12)); alegra(r === 'assado' ? 10 : 1); SOM.pega();
    return (S.fome > 85 || !S.inv[r]) && { diz: S.fome > 85 ? 'Que delícia. Barriga cheia!' : 'Comi tudo que tinha.' };
  },
  dormir(tf, dt) {
    tf.alvo = 'cabana';
    if (S.tem.cabana && !andaAte(tf, LUGAR.cabana.x, LUGAR.cabana.y + 24, dt)) return false;
    heroi.pose = 'dormir'; S.energia = Math.min(100, S.energia + dt * (S.tem.cabana ? 16 : 8)); progresso = S.energia / 100;
    return S.energia >= 100 && { diz: 'Aah, dormi que nem uma pedra!' };
  },
  dancar(tf, dt) {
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
  passear(tf, dt) {
    while (!tf.x) { const x = 60 + Math.random() * (L - 120), y = NEBLINA + 30 + Math.random() * (A - NEBLINA - 60); if (altura(x, y) > .08) { tf.x = x; tf.y = y; } }
    if (!andaAte(tf, tf.x, tf.y, dt)) return false;
    if (!trabalha(tf, dt, 1.2, 'pegar')) return false;
    ganhaXp(2);
    if (Math.random() < .3) return { diz: 'Não achei nada, mas a vista é bonita.' };
    const r = sorteia(['fruta', 'madeira', 'pedra', 'fibra', 'moeda']), n = 2 + Math.floor(Math.random() * 3);
    S.inv[r] += n; solta(`+${n}`, r); SOM.moeda();
    return { diz: `Olha! Achei ${qtd(r, n)} pelo caminho.` };
  },
  ir(tf, dt) {
    const p = { base: [BASE.x - 10, BASE.y + 26], neblina: [400, NEBLINA + 12], praia: [384, 412] }[tf.lugar];
    return andaAte(tf, p[0], p[1], dt) && { diz: { base: 'Lar, doce lar.', neblina: 'Não enxergo nada lá dentro. E parece que alguém está respirando...', praia: 'Foi aqui que eu acordei.' }[tf.lugar] };
  },
  banho(tf, dt) {
    if (!tf.y) { tf.y = 404; while (altura(384, tf.y) > .012) tf.y++; }
    if (!andaAte(tf, 384, tf.y, dt)) return false;
    if (Math.random() < dt * 16) lascas(S.x + (Math.random() - .5) * 20, S.y - 6, ['#e8fbf4', '#7fd6d0'], 2);
    if (!trabalha(tf, dt, 3, 'feliz')) return false;
    S.energia = Math.min(100, S.energia + 12); alegra(12);
    return { diz: 'Que água boa! Me deu um gás.' };
  },
};

function atualiza(dt) {
  heroi.t += dt; relogio += dt;
  for (const n of nos) { n.treme = Math.max(0, n.treme - dt); if (!n.q && (n.volta -= dt) <= 0) { if (n.tipo === 'arbusto') n.q = NOS.arbusto.max; else renasce(n); } }
  for (const p of particulas) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; p.v -= dt; }
  for (const l of letreiros) { l.y -= 16 * dt; l.v -= dt; }
  [particulas, letreiros].forEach(l => { for (let i = l.length; i--;) if (l[i].v <= 0) l.splice(i, 1); });
  if (emIntro) return;
  if (S.horta.t >= 0) S.horta.t += S.horta.regada ? dt : dt / 2;
  S.fome = Math.max(0, S.fome - dt * .12); alegra(-dt * (S.fome < 20 ? .2 : .06));
  if (conversando) return;
  progresso = null; heroi.ferramenta = null;
  if (!fila.length) { heroi.pose = 'parado'; if (heroi.dir === 'cima') heroi.dir = 'baixo'; return; }
  const fim = FAZ[fila[0].t](fila[0], dt);
  if (!fim) return;
  if (fila.shift().auto) return;
  const missao = confereMissao();
  const pronto = alvoPronto();
  if (fim.ficha) { fila.length = 0; mostraFicha(fim.ficha.k, fim.ficha.n, fim.ficha.pai); conversa(() => fala('heroi', fim.diz)); }
  else if (fim.menu) { fila.length = 0; abreMenu(fim.menu, fim.pergunta); conversa(() => fala('heroi', fim.diz)); }
  else if (!fila.length || missao || fim.pose || pronto) {
    if (!fila.length) abreMenu('raiz');
    conversa(async () => {
      await fala('heroi', fim.diz + (pronto ? ' ' + pergunta(S.alvo.k, S.alvo.n) : ''), fim.pose);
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
// O herói fica na área livre entre o topo e o painel, um pouco abaixo do meio pra sobrar espaço pro balão.
const area = { alto: 0, livre: 0, meio: 0, esq: 0 };
function medeArea() {
  const p = $('painel').getBoundingClientRect(), tem = !$('painel').hidden, H = innerHeight;
  area.alto = $('hud').hidden ? 0 : innerWidth <= 640 || H <= 520 ? $('hud').getBoundingClientRect().bottom : 90;
  // Celular deitado: a ficha fica à esquerda e ele vai pro espaço ao lado dela.
  area.esq = H <= 520 && !$('ficha').hidden ? $('ficha').getBoundingClientRect().right : 0;
  const largo = tem && p.left > 420;
  area.livre = largo ? p.left : innerWidth;
  // Tela estreita: ele fica no meio, embaixo das bolinhas; se a lista descer até ele, vai pro lado.
  area.meio = area.esq ? (area.esq + area.livre) / 2 : largo ? p.left / 2 : tem && aberto && p.bottom > centroLivre() - 30 * esc ? Math.max(70, p.left / 2) : innerWidth / 2;
}
function centroLivre() {
  const ficha = $('ficha').hidden || area.esq ? 0 : $('ficha').offsetHeight + 8, h = innerHeight - area.alto - ficha;
  if (!$('inicio').hidden) return innerHeight * .3;
  return $('hud').hidden ? innerHeight * .55 : area.alto + h * (ficha ? .72 : innerWidth <= 640 && h > 380 ? .76 : .6);
}
// Balão sempre logo acima da cabeça, sem subir em cima do topo da tela nem sair pelos lados.
function poeBalao(el, x, cabeca) {
  if (el.hidden) return;
  const w = el.offsetWidth, h = el.offsetHeight, bx = Math.max(area.esq + 8, Math.min(area.livre - w - 8, x - w / 2));
  el.style.transform = `translate(${bx}px, ${Math.max(area.alto + 4, cabeca - h - 10)}px)`;
  el.style.setProperty('--ponta', `${x - bx}px`);
}

function pinta() {
  if (!$('hud').hidden) $('painel').style.setProperty('--topo', Math.round($('estado').getBoundingClientRect().bottom + 10) + 'px');
  $('painel').style.setProperty('--pe', Math.round(10 + $('rodape').offsetHeight) + 'px');
  medeArea(); marcaRolagem();
  const alvoY = S.y - 18 - (centroLivre() / esc - vh / 2), alvoX = S.x + (innerWidth / 2 - area.meio) / esc;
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
  const cena = [];
  const poe = (img, x, y, w, base = 3) => cena.push({ y, f: () => { if (w) sombra(x, y, w); ctx.drawImage(img, Math.round(x - img.width / 2) + ox, Math.round(y - img.height + base) + oy); } });
  for (const n of nos) {
    if (!existe(n)) continue;
    const x = n.x + (n.treme ? Math.round(Math.sin(n.treme * 60)) : 0), cheio = n.q > 0;
    if (n.tipo === 'arbusto') poe(OBJ.arbusto[n.q], x, n.y, 24);
    else if (n.tipo === 'arvore' || n.tipo === 'palmeira') {
      // Árvore na frente do personagem fica transparente, pra ele nunca sumir.
      const tapa = cheio && !(fila[0] && fila[0].no === n && !fila[0].andando) && n.y > S.y && n.y - S.y < 58 && Math.abs(n.x - S.x) < 32;
      const img = cheio ? OBJ[n.tipo] : OBJ.toco, w = !cheio || n.tipo === 'palmeira' ? 14 : 26;
      cena.push({ y: n.y, f: () => { sombra(x, n.y, w); if (tapa) ctx.globalAlpha = .4; ctx.drawImage(img, Math.round(x - img.width / 2) + ox, Math.round(n.y - img.height + 3) + oy); ctx.globalAlpha = 1; } });
    }
    else if (n.tipo === 'capim') poe(cheio ? OBJ.capim : OBJ.capimCortado, x, n.y, 0);
    else poe(cheio ? OBJ[n.tipo] : OBJ.pedrinha, x, n.y, cheio ? 24 : 0);
  }
  const Q = f => Math.floor(relogio * 7) % f;
  if (S.tem.bancada) poe(OBJ.bancada, LUGAR.bancada.x, LUGAR.bancada.y, 40);
  if (S.tem.fornalha) poe(OBJ.fornalha[Q(2)], LUGAR.fornalha.x, LUGAR.fornalha.y, 32);
  if (S.tem.fogueira) poe(OBJ.fogueira[Q(3)], LUGAR.fogueira.x, LUGAR.fogueira.y, 24);
  if (S.tem.cabana) poe(OBJ.cabana, LUGAR.cabana.x, LUGAR.cabana.y, 54);
  if (S.tem.horta) { const o = OBJ.horta[estagioHorta()], l = LUGAR.horta; cena.push({ y: l.y - 30, f: () => ctx.drawImage(o, l.x - 31 + ox, l.y - 32 + oy) }); }
  pontosExplorar.forEach((p, i) => {
    const im = ACHADOS[i].img;
    poe(OBJ[im === 'bau' && achou(i) ? 'bauAberto' : im], p.x, p.y, im === 'pegadas' ? 0 : 20);
    if (!achou(i)) cena.push({ y: 9999, f: () => { const y = p.y - OBJ[im].height - 6 + Math.round(Math.sin(relogio * 4)) + oy, x = p.x + ox; ctx.fillStyle = CONTORNO_CSS; ctx.fillRect(x - 3, y - 7, 6, 13); ctx.fillStyle = '#ffd45c'; ctx.fillRect(x - 1, y - 5, 2, 6); ctx.fillRect(x - 1, y + 2, 2, 2); } });
  });

  const pose = poseConversa || heroi.pose, P = POSES[pose];
  const q = quadroHeroi(pose, Math.floor(heroi.t * P.v) % P.q, heroi.dir, !!S.tem.roupa, heroi.ferramenta);
  cena.push({ y: S.y + .1, f: () => { sombra(S.x, S.y, pose === 'dormir' ? 34 : 16); ctx.drawImage(q, Math.round(S.x - q.width / 2) + ox, Math.round(S.y - (pose === 'dormir' ? 35 : 48)) + oy); } });
  cena.sort((a, b) => a.y - b.y).forEach(o => o.f());

  // Neblina do norte: quanto mais pra cima, mais fechada.
  for (let y = 0; y < Math.min(vh, NEBLINA + 14 + oy); y += 2) for (let x = 0; x < vw; x += 6) {
    const mx = x - ox, my = y - oy, a = (NEBLINA - my + Math.sin(mx / 23 + relogio * .5) * 7 + Math.sin(mx / 9 - relogio * .3) * 3) / 46;
    if (a > .06) { ctx.fillStyle = `rgba(226,238,236,${Math.min(.97, Math.round(a * 9) / 9)})`; ctx.fillRect(x, y, 6, 2); }
  }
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

  poeBalao($('balao'), hx * esc, (hy - 36) * esc);
  poeBalao($('vozceu'), hx * esc, (hy - 36) * esc);
  ctx.font = 'bold 9px Verdana, sans-serif';
  for (const l of letreiros) {
    const x = Math.round(l.x) + ox, y = Math.round(l.y) + oy;
    if (l.ic) ctx.drawImage(ICONES[l.ic], x - 14, y - 11); ctx.fillStyle = CONTORNO_CSS;
    [[-1, 0], [1, 0], [0, 1], [0, -1]].forEach(([a, b]) => ctx.fillText(l.txt, x + 2 + a, y + b)); ctx.fillStyle = '#fff'; ctx.fillText(l.txt, x + 2, y);
  }
}
const CONTORNO_CSS = `rgb(${CONTORNO})`;

let invPintado = '';
function pintaPainel() {
  // Se o objetivo está só esperando (horta crescendo), mostra o que dá pra tocar enquanto isso.
  const m = OBJETIVOS.find(o => !S.feitas[o.id] && o.passo()) || objetivoAtual(), p = m && m.prog && m.prog();
  $('missao').textContent = m ? m.txt + (p ? ` (${Math.min(p[0], p[1])}/${p[1]})` : '') : 'Tudo cumprido!';
  $('nivel').textContent = S.nivel;
  $('bXp').style.width = S.xp / xpDoNivel(S.nivel) * 100 + '%'; $('bFome').style.width = S.fome + '%'; $('bEnergia').style.width = S.energia + '%'; $('bFeliz').style.width = S.feliz + '%'; $('bFeliz').parentNode.classList.toggle('baixa', S.feliz < 25);
  $('bFome').parentNode.classList.toggle('baixa', S.fome < 25); $('bEnergia').parentNode.classList.toggle('baixa', S.energia < 25);
  const chave = JSON.stringify([S.inv, S.tem]);
  if (chave !== invPintado) {
    invPintado = chave;
    const itens = Object.entries(S.inv).filter(([r, n]) => n || ['fruta', 'madeira', 'pedra'].includes(r)).map(([r, n]) => {
      const e = document.createElement('li'); e.title = NOMES[r][1]; e.append(icone(r), String(n)); return e;
    });
    ['machado', 'picareta'].map(melhor).filter(Boolean).forEach(f => { const e = document.createElement('li'); e.title = RECEITAS[f].n; e.className = 'ferramenta'; e.append(icone(f)); itens.push(e); });
    $('mochila').replaceChildren(...itens);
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
    itens.push([cartao(P.nome + (k === 'andar' ? { baixo: ' de frente', dir: ' de lado', cima: ' de costas' }[dir] : ''), 56, 56), t => quadroHeroi(k, Math.floor(t * P.v) % P.q, dir, roupa, { cortar: 'machado', minerar: 'picareta', martelar: 'martelo' }[k] || null)]);
  const nomes = { arvore: 'Árvore', toco: 'Toco', palmeira: 'Palmeira', pedra: 'Pedra', ferro: 'Minério de ferro', pedrinha: 'Pedra quebrada', capim: 'Capim', capimCortado: 'Capim cortado', bancada: 'Estação de trabalho', cabana: 'Cabana', bau: 'Baú', bauAberto: 'Baú aberto', barco: 'Barco quebrado', placa: 'Placa', pegadas: 'Pegadas', acampamento: 'Acampamento', arbusto: 'Arbusto', fogueira: 'Fogueira', fornalha: 'Fornalha', horta: 'Horta' };
  for (const [k, o] of Object.entries(OBJ)) itens.push([cartao(nomes[k], 74, 66), t => Array.isArray(o) ? o[Math.floor(t * (k === 'fogueira' || k === 'fornalha' ? 7 : 1)) % o.length] : o]);
  cancelAnimationFrame(galeria);
  const roda = ms => { for (const [g, q] of itens) { const i = q(ms / 1000), c = g.canvas; g.clearRect(0, 0, c.width, c.height); g.drawImage(i, (c.width - i.width) >> 1, c.height - i.height); } galeria = requestAnimationFrame(roda); };
  roda(0);
  if (!d.open) d.showModal();
}

/* ================= ABERTURA ================= */
let pulou = false;
function pulaIntro() { pulou = true; if (pulaFala) pulaFala(); }
async function intro() {
  $('pular').hidden = false;
  heroi.pose = 'dormir';
  await espera(1400);
  const cenas = [
    ['heroi', 'Oh, meu Deus... onde eu estou?', 'susto'], ['heroi', 'O que aconteceu?', 'falar'], ['heroi', 'Cadê minhas roupas?!', 'vergonha'],
    ['voce', 'Não se preocupe! Você foi transportado para um jogo de sobrevivência.', 'olhar'],
    ['heroi', 'Um jogo?! E quem está falando? Essa voz vem do céu?', 'falar'],
    ['voce', 'Vem! Eu vou te ajudar a fazer todas as coisas.', 'olhar'],
    ['voce', 'Primeiro você vai precisar de ferramentas e comida.', 'olhar'],
    ['heroi', 'Tá bom, voz do céu. É só mandar que eu faço!', 'falar'],
  ];
  for (const [q, t, p] of cenas) { if (pulou) break; await fala(q, t, p); if (!pulou) await espera(250); }
  $('pular').hidden = true;
  comecaJogo('O que você quer que eu faça primeiro?');
}
function comecaJogo(texto) {
  emIntro = false; heroi.pose = 'parado'; $('painel').hidden = false; $('hud').hidden = false;
  abreMenu('raiz'); pintaPainel(); salva();
  conversa(() => fala('heroi', texto));
}
function inicia(continuar) {
  audio = new (window.AudioContext || window.webkitAudioContext)();
  $('inicio').hidden = true;
  if (continuar) { S = Object.assign(novoEstado(), JSON.parse(localStorage.getItem('ilha'))); if (S.mapa) nos.splice(0, nos.length, ...S.mapa.map(([tipo, x, y, q, volta]) => ({ tipo, x, y, q, volta, treme: 0 }))); cam = { x: S.x, y: S.y }; comecaJogo('Voz do céu! Você voltou! O que eu faço?'); }
  else intro();
}

$('novo').onclick = () => inicia(false);
$('continuar').onclick = () => inicia(true);
$('continuar').hidden = !localStorage.getItem('ilha');
$('pular').onclick = pulaIntro;
$('recolhe').onclick = () => { aberto = !aberto; if (!aberto) menuAtual = MENUS.raiz; pintaMenu(); };
$('parar').onclick = mandaParar;
document.querySelectorAll('#quanto button').forEach(b => b.onclick = () => {
  quanto = b.value === 'sempre' ? 'sempre' : +b.value;
  document.querySelectorAll('#quanto button').forEach(x => x.setAttribute('aria-pressed', x === b));
  pintaMenu();
});
function abreDiario() {
  const li = (l, el) => el.replaceChildren(...l.map(([a, b]) => { const e = document.createElement('li'); if (b) { const s = document.createElement('strong'); s.textContent = a; e.append(s, b); } else e.textContent = a; return e; }));
  li(S.achados.length ? S.achados.map(i => [ACHADOS[i].n, ACHADOS[i].txt]) : [['Nenhuma pista ainda. Mande procurar uma!']], $('pistas'));
  li([['O que aconteceu com ele?'], ['Por que ele veio parar aqui?'], ...PERGUNTAS_ABERTAS.filter(([, i]) => achou(i))].map(([a]) => [a]), $('perguntas'));
  $('diario').showModal();
}
$('fechaDiario').onclick = () => $('diario').close();
function trocaSom() { vozLigada = !vozLigada; if (!vozLigada && window.speechSynthesis) speechSynthesis.cancel(); pintaMenu(); }
$('verSprites2').onclick = abreGaleria;
$('comRoupa').onchange = abreGaleria;
$('fechaGaleria').onclick = () => $('galeria').close();
$('galeria').onclose = () => cancelAnimationFrame(galeria);
tela.onclick = () => { if (pulaFala) pulaFala(); };
addEventListener('keydown', e => {
  if ($('galeria').open || $('diario').open || $('painel').hidden || e.ctrlKey || e.altKey || e.metaKey) return;
  const o = e.key === '0' ? opcoes.find(x => x.volta) : /^[1-9]$/.test(e.key) && opcoes.filter(x => !x.semNumero)[e.key - 1];
  if (o) escolhe(o);
});
addEventListener('resize', mede);
mede();

document.addEventListener('visibilitychange', () => { if (document.hidden && !emIntro) salva(); });
let antes = performance.now(), contaPainel = 0, contaSalva = 0;
requestAnimationFrame(function quadro(agora) {
  const dt = Math.min(.05, (agora - antes) / 1000); antes = agora;
  atualiza(dt); pinta();
  if ((contaSalva += dt) > 3 && !emIntro) { contaSalva = 0; salva(); }
  if ((contaPainel += dt) > .25 && !emIntro) { contaPainel = 0; pintaPainel(); }
  requestAnimationFrame(quadro);
});
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
