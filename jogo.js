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
// A história volta em sonhos, um por noite, nesta ordem. Cada um espera ele chegar a um ponto do jogo.
// Verdade (não contar antes da hora): morreu de um vírus numa pandemia e renasceu no Brasil de 10 mil anos atrás.
const SONHOS = [
  { n: 'O barulho', ok: () => S.tem.bancada, txt: 'Sonhei com um barulho: bip... bip... bip... De onde eu conheço isso?' },
  { n: 'A rua vazia', ok: () => S.tem.roupa, txt: 'Sonhei com uma rua cheia de prédios e sem ninguém. As portas todas fechadas. Todo mundo com medo de sair.' },
  { n: 'Os rostos cobertos', ok: () => S.tem.fogueira, txt: 'Tinha gente correndo, todos de máscara. Eu queria ver o rosto de alguém e não conseguia.' },
  { n: 'O leito 17', ok: () => S.achados.includes(2), txt: 'A pulseira 17 estava no meu braço! Era o número do meu leito. Eu estava num hospital.' },
  { n: 'O vírus', ok: () => S.tem.cabana, txt: 'Lembrei. Era um vírus, e ele deu a volta no mundo inteiro. Eu peguei.' },
  { n: 'O silêncio', ok: () => S.tem.fornalha, txt: 'O bip virou um som só, comprido. Depois, silêncio. Voz do céu... eu acho que eu morri.' },
  { n: 'A voz', ok: () => S.tem.machadoF, txt: 'Depois do silêncio não veio o além. Veio cheiro de mar, areia nas costas... e a sua voz.' },
  { n: 'O Cruzeiro do Sul', ok: () => S.tem.picaretaF, txt: 'Fiquei olhando as estrelas. Aquele ali é o Cruzeiro do Sul! Eu estou no Brasil. Mas cadê as cidades?' },
  { n: 'Outro tempo', ok: () => S.achados.length >= 5, txt: 'Nenhuma luz, nenhuma estrada, nenhum avião no céu. Não é outro lugar. É outro tempo. Uns 10 mil anos antes de eu nascer!' },
  { n: 'Eu não fui o único', ok: () => S.achados.length >= 5, txt: 'Naquele hospital tinha muita gente comigo. Se eu vim parar aqui... quem mais veio? De quem são aquelas pegadas?' },
];
const temSonho = () => S.sonhos < SONHOS.length && !!SONHOS[S.sonhos].ok() && S.ultimoSonho !== dia();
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
  fome: 60, energia: 90, feliz: 45, ultimaDanca: '', feitas: {}, achados: [], horta: { t: -1, regada: false }, colheitas: 0, x: 384, y: 404, alvo: null, tempo: 80, sonhos: 0, ultimoSonho: 0, viuPreguica: false,
});
let S = novoEstado();
const sabe = k => !!S.sabe[RECEITAS[k].vem || k];

const alegra = n => { S.feliz = Math.max(0, Math.min(100, S.feliz + n)); };
// Feliz trabalha mais rápido, triste trabalha mais devagar.
const ritmo = () => S.feliz > 75 ? 1.25 : S.feliz < 25 ? .7 : 1;

/* ================= CALENDÁRIO ================= */
// Um dia dura 4 minutos de jogo e cada estação, 7 dias. O tempo só anda com o jogo aberto.
const DIA = 240, DIAS_ESTACAO = 7;
const ESTACOES = [
  { n: 'Primavera', cor: null, cai: ['#f9b8d4', '#fff'], q: 12, diz: 'Olha quantas flores! Chegou a primavera.' },
  { n: 'Verão', cor: 'rgba(255,214,90,.10)', cai: [], q: 0, diz: 'Que calorão! Chegou o verão.' },
  { n: 'Outono', cor: 'rgba(226,120,34,.24)', cai: ['#d9772b', '#b9503a', '#e0a83a'], q: 20, diz: 'As folhas estão caindo. Chegou o outono.' },
  { n: 'Inverno', cor: 'rgba(226,240,252,.38)', cai: ['#fff'], q: 60, diz: 'Brrr! Está nevando. Chegou o inverno.' },
];
const dia = () => Math.floor(S.tempo / DIA) + 1, hora = () => S.tempo % DIA / DIA * 24;
const estacao = () => ESTACOES[Math.floor((dia() - 1) / DIAS_ESTACAO) % 4];
const noite = () => hora() >= 20 || hora() < 5;
// 0 é dia claro, 1 é noite fechada.
const escuro = () => { const h = hora(); return h < 5 ? 1 : h < 7 ? (7 - h) / 2 : h < 17.5 ? 0 : h < 20 ? (h - 17.5) / 2.5 : 1; };
const tempoAqui = () => dia() === 1 ? 'Cheguei hoje. Ainda nem dormi aqui.' : `Já faz ${dia() - 1} ${dia() === 2 ? 'dia' : 'dias'} que eu estou aqui. Agora é ${estacao().n.toLowerCase()}.`;
function passaTempo(dt) {
  const d = dia(), e = estacao(), h = hora();
  S.tempo += dt * (heroi.pose === 'dormir' ? 8 : 1);
  const diz = x => conversa(async () => { fala('heroi', x); });
  if (estacao() !== e) diz(estacao().diz);
  else if (h < 6 && hora() >= 6) diz(sorteia(['Bom dia, voz do céu!', 'O sol nasceu!', 'Mais um dia!']) + ' ' + tempoAqui());
  else if (h < 18 && hora() >= 18 && heroi.pose !== 'dormir') diz(S.tem.fogueira ? 'Está escurecendo. Ainda bem que tem a fogueira.' : 'Está escurecendo. Que medo desse escuro!');
}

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
  { id: 'sonhos', txt: 'Lembrar quem ele era', ok: () => S.sonhos >= SONHOS.length, prog: () => [S.sonhos, SONHOS.length], passo: () => temSonho() && (noite() || S.energia < 70) ? { txt: 'Dormir e sonhar', ordem: { t: 'dormir' }, porque: 'as lembranças voltam nos sonhos' } : null },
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
  if (noite() && S.energia < 60) return { txt: 'Dormir', ordem: { t: 'dormir' }, porque: 'já é noite' };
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
  morde: () => bip([210, 0, .05, 'sawtooth', .06], [150, .06, .05, 'sawtooth', .06]), cheia: () => bip([120, 0, .16, 'sawtooth', .07], [90, .14, .22, 'sawtooth', .06], [660, .5, .1, 'sine', .07], [990, .6, .2, 'sine', .07]),
  viva: () => bip([659, 0, .09], [784, .09, .09], [988, .18, .16]), novo: () => bip([523], [659, .1], [784, .2], [1047, .3, .16], [784, .46], [1047, .56, .4]), bate: () => bip([130, 0, .07, 'triangle', .12]), moeda: () => bip([990], [1320, .08, .18]),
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

let quemFala = null, poseConversa = null, conversando = false, pulaFala = null, ultimaFala = null;

// Mostra a fala e só termina quando a voz acaba (ou quando dá o tempo de ler).
function fala(quem, texto, pose) {
  if (pulaFala) pulaFala();
  quemFala = quem;
  poseConversa = pose || (quem === 'heroi' ? 'falar' : 'olhar');
  const caixa = $(quem === 'heroi' ? 'balao' : 'vozceu');
  caixa.querySelector('p').textContent = texto;
  caixa.hidden = false;
  // O texto fica o tempo de ler com calma, mesmo se a voz falhar ou terminar antes.
  return ultimaFala = new Promise(ok => {
    let fim = false, calaRobo = () => {}, leu = false, falou = true;
    const acaba = () => {
      if (fim) return;
      fim = true; clearTimeout(leitura); clearTimeout(limite); pulaFala = null; quemFala = null; caixa.hidden = true; calaRobo();
      ok();
    };
    const tenta = () => { if (leu && falou) acaba(); };
    const leitura = setTimeout(() => { leu = true; tenta(); }, 2000 + texto.length * 75), limite = setTimeout(acaba, 5000 + texto.length * 150);
    pulaFala = () => { if (window.speechSynthesis) speechSynthesis.cancel(); acaba(); };
    if (!narra) return;
    if (window.speechSynthesis && !semPt) {
      const u = new SpeechSynthesisUtterance(texto);
      if (vozPt) u.voice = vozPt;
      // Tom bem grave e reto deixa a voz do aparelho com jeito de robô; a voz do céu fica mais aguda.
      u.lang = 'pt-BR'; u.rate = 1; u.pitch = quem === 'heroi' ? .3 : 1.5;
      falou = false; u.onend = u.onerror = () => { falou = true; tenta(); };
      bip([880, 0, .05, 'square', .02], [1320, .06, .05, 'square', .02]);
      speechSynthesis.speak(u);
    } else calaRobo = robo(texto);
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
    { txt: auto ? 'Parar o automático' : 'Jogar automático', icone: 'menu', sub: auto ? 'está jogando sozinho' : 'ele segue as sugestões sozinho', acao: trocaAuto },
    { txt: vozLigada ? 'Desligar o som' : 'Ligar o som', icone: 'som', acao: trocaSom }, { txt: narra ? 'Desligar a voz de robô' : 'Ligar a voz de robô', icone: 'balao', acao: trocaNarra }, { txt: 'Ver os sprites', icone: 'rosto', acao: abreGaleria }, { txt: 'Diário de pistas', icone: 'livro', acao: abreDiario },
  ] },
  conversar: { pai: 'cuidar', pergunta: 'O que você quer me perguntar?', itens: () => [
    ['Como você está?', 'estado'], ['O que você tem?', 'inventario'], ['Há quanto tempo você está aqui?', 'tempo'], ['Do que você se lembra?', 'lembra'], ['O que você acha deste lugar?', 'lugar'], ['Qual é o plano?', 'missao'],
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
  $('autoAviso').hidden = !auto;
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
  await ultimaFala; // deixa terminar de ler o que ele disse andando
  conversando = true;
  // Um erro numa fala não pode calar ele pro resto do jogo.
  try { await fn(); } catch (e) { console.error(e); }
  conversando = false; poseConversa = null;
});

function escolhe(o) {
  if (fechaCartao) fechaCartao();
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
  if (fechaCartao) fechaCartao();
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
    case 'lembra': return { diz: S.sonhos ? `O último sonho não me sai da cabeça. ${SONHOS[S.sonhos - 1].txt}` : S.achados.length < 3 ? 'Eu lembro do meu nome... e mais nada.' : 'Nada ainda. Mas quando vi aquelas pistas, me deu um arrepio, como se eu já conhecesse este lugar.' };
    case 'lugar': return { diz: S.achados.length >= ACHADOS.length ? 'Alguém esteve aqui antes de mim. E acho que ainda está.' : achou(1) ? 'A terra continua dentro da neblina. Pode ser ilha, pode ser a ponta de um continente.' : 'Vejo mar pra três lados. No norte tem uma neblina que não sai do lugar.' };
    case 'tempo': return { diz: tempoAqui() };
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
  bancada: ['Onde ele monta ferramentas e roupa.', ['Libera machado, picareta e roupa']],
  machado: ['A primeira ferramenta de verdade!', ['2 madeiras por corte, antes era 1']],
  picareta: ['Pedra nenhuma escapa.', ['2 pedras por batida, antes era 1', 'Agora dá pra tirar minério']],
  roupa: ['Feita à mão, folha por folha.', ['Adeus, tanguinha']],
  horta: ['Comida que cresce sozinha.', ['8 frutinhas por colheita', 'Regada, cresce no dobro da velocidade']],
  fogueira: ['Luz, calor e jantar.', ['Libera o espetinho assado', 'Espetinho enche 45 de comida, frutinha enche 12']],
  cabana: ['Um teto só dele.', ['Dorme na metade do tempo']],
  fornalha: ['Agora a coisa ficou quente.', ['2 minérios e 1 madeira viram 1 barra de ferro']],
  machadoF: ['Corta que é uma beleza.', ['3 madeiras por corte, antes eram 2']],
  picaretaF: ['A melhor picareta da ilha.', ['3 pedras por batida, antes eram 2', '3 minérios por batida, antes era 1']],
};
let fechaCartao = null;
function mostraCartao(c, diz, pose) {
  $('cartaoSelo').textContent = c.selo; $('cartaoIcone').replaceChildren(icone(c.ic)); $('cartaoNome').textContent = c.nome[0].toUpperCase() + c.nome.slice(1); $('cartaoTexto').textContent = c.txt;
  $('cartaoEfeitos').replaceChildren(...c.efeitos.map(x => { const e = document.createElement('li'); e.textContent = x; return e; }));
  document.body.classList.add('comCartao'); $('cartao').hidden = false;
  return new Promise(ok => {
    const some = setTimeout(() => fechaCartao && fechaCartao(), 12000);
    fechaCartao = () => { clearTimeout(some); fechaCartao = null; $('cartao').hidden = true; document.body.classList.remove('comCartao'); if (pulaFala) pulaFala(); ok(); };
    fala('heroi', diz, pose).then(() => { poseConversa = 'feliz'; });
  });
}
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

const COMENTA = {
  fruta: ['Estão madurinhas!', 'Essas parecem doces.', 'Só comi uma no caminho.'], madeira: ['Meus braços vão ficar fortes!', 'Madeira da boa!', 'Abri um espaço ali.'],
  pedra: ['Ufa, como pesa!', 'Essa aqui tem cara de sapo.', 'Dura que nem minha cabeça.'], fibra: ['Dá pra trançar um monte de coisa.', 'Coça um pouco, mas serve.'], minerio: ['Olha como brilha!', 'Isso vai virar ferro!'],
};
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
    SOM.pega(tf.r); solta(`+${ganho}`, tf.r); ganhaXp(1);
    if (tf.sempre && confereMissao()) conversa(() => fala('heroi', falaMissao(), 'feliz'));
    return tf.feito >= tf.n && { diz: `Peguei ${qtd(tf.r, tf.feito)}! ${sorteia(COMENTA[tf.r])}`, festa: tf.r, pose: 'feliz' };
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
    return { diz: tf.k === 'roupa' ? 'Finalmente vestido! Adeus, tanguinha.' : `Pronto! Fiz ${tf.n > 1 ? qtd(tf.k, tf.n) : `${R.art} ${R.n}`}.`, pose: 'feliz', festa: tf.k, cartao: CARTAO[tf.k] && { selo: 'Novo!', ic: tf.k, nome: R.n, txt: CARTAO[tf.k][0], efeitos: CARTAO[tf.k][1] } };
  },
  horta(tf, dt) {
    if (!S.tem.horta) return responde({ t: 'horta' });
    if (!andaAte(tf, LUGAR.horta.x + 38, LUGAR.horta.y - 8, dt)) return false;
    heroi.dir = 'esq';
    const H = S.horta;
    if (H.t >= 40) {
      if (!trabalha(tf, dt, 2, 'pegar')) return false;
      H.t = -1; H.regada = false; S.inv.fruta += 8; S.colheitas++; ganhaXp(6); solta('+8', 'fruta'); SOM.pega();
      return { diz: 'Colhi 8 frutinhas da horta! Já dá pra plantar de novo.', pose: 'feliz', festa: 'fruta' };
    }
    if (H.t < 0) {
      if (!S.inv.fruta) return { diz: 'Preciso de uma frutinha pra usar de semente.', menu: [{ txt: 'Buscar frutinha e plantar', ordens: [{ t: 'pegar', r: 'fruta', n: 1 }, { t: 'horta' }] }], pergunta: 'Busco a semente?' };
      if (!trabalha(tf, dt, 2.2, 'pegar')) return false;
      S.inv.fruta--; H.t = 0; H.regada = false; ganhaXp(3);
      return { diz: 'Plantei! Se eu regar, cresce no dobro da velocidade.', pose: 'feliz', festa: 'broto' };
    }
    if (!H.regada) {
      if (Math.random() < dt * 14) particulas.push({ x: LUGAR.horta.x + (Math.random() - .5) * 50, y: LUGAR.horta.y - 34, vx: 0, vy: 10, v: .5, cor: '#9fe0f0' });
      if (!trabalha(tf, dt, 2, 'pegar')) return false;
      H.regada = true; ganhaXp(2);
      return { diz: 'Reguei tudinho! Cresce, plantinha!', pose: 'feliz', festa: 'broto' };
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
    return { diz: a.txt, pose: 'susto', festa: 'lupa', cartao: { selo: `Pista ${S.achados.length} de ${ACHADOS.length}`, ic: a.img, nome: a.n, txt: a.txt, efeitos: [`Achou também ${lista(Object.entries(a.da).map(([r, n]) => qtd(r, n)))}`] } };
  },
  comer(tf, dt) {
    const r = tf.r || (S.inv.assado ? 'assado' : 'fruta');
    if (!S.inv[r]) return responde({ t: 'comer', r: tf.r });
    tf.morde = (tf.morde || 0) + dt;
    if (tf.morde > .36) { tf.morde = 0; SOM.morde(); lascas(S.x + 4, S.y - 30, ['#e0433c', '#ffb09c'], 3); }
    if (!trabalha(tf, dt, 1.1, 'comer')) return false;
    S.inv[r]--; S.fome = Math.min(100, S.fome + (r === 'assado' ? 45 : 12)); alegra(r === 'assado' ? 10 : 1); letreiros.push({ txt: 'Nhac!', x: S.x, y: S.y - 42, v: 1 });
    return (S.fome > 85 || !S.inv[r]) && (S.fome > 85 ? { diz: sorteia(['Uau! Barriga cheia!', 'Que delícia! Tô cheinho!', 'Opa, escapou um arroto. Que comida boa!']), pose: 'feliz', festa: r, som: 'cheia' } : { diz: 'Hum, comi tudo que tinha. Cabia mais um pouquinho.' });
  },
  dormir(tf, dt) {
    tf.alvo = 'cabana';
    if (S.tem.cabana && !tf.dentro) {
      if (!andaAte(tf, LUGAR.cabana.x, LUGAR.cabana.y + 6, dt)) return false;
      tf.dentro = true; bip([160, 0, .12, 'triangle', .1], [120, .1, .14, 'triangle', .1]);
    }
    tf.f = (tf.f || 0) + dt;
    if (tf.dentro && tf.f < 2.6) { heroi.pose = 'andar'; return false; }
    heroi.pose = 'dormir'; S.energia = Math.min(100, S.energia + dt * (S.tem.cabana ? 16 : 8)); progresso = S.energia / 100;
    if (S.energia < 100 || tf.f < 8.6) return false;
    if (tf.dentro) S.y = LUGAR.cabana.y + 14;
    if (!temSonho()) return { diz: 'Aah, dormi que nem uma pedra!', pose: 'feliz', festa: 'lua' };
    const m = SONHOS[S.sonhos++]; S.ultimoSonho = dia();
    return { diz: m.txt, pose: 'pensar', festa: 'lua', cartao: { selo: `Sonho ${S.sonhos} de ${SONHOS.length}`, ic: 'lua', nome: m.n, txt: m.txt, efeitos: [] } };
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
    return { diz: `Olha! Achei ${qtd(r, n)} pelo caminho.`, pose: 'feliz', festa: r };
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
    return { diz: 'Que água boa! Me deu um gás.', pose: 'feliz', festa: 'onda' };
  },
};

function atualiza(dt) {
  heroi.t += dt; relogio += dt;
  if (trofeu && (trofeu.t += dt) > trofeu.dura) trofeu = null;
  for (const n of nos) { n.treme = Math.max(0, n.treme - dt); if (!n.q && (n.volta -= dt) <= 0) { if (n.tipo === 'arbusto') n.q = NOS.arbusto.max; else renasce(n); } }
  for (const p of particulas) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; p.v -= dt; }
  for (const l of letreiros) { l.y -= 16 * dt; l.v -= dt; }
  [particulas, letreiros].forEach(l => { for (let i = l.length; i--;) if (l[i].v <= 0) l.splice(i, 1); });
  if (emIntro) return;
  passaTempo(dt); mexeBichos(dt);
  if (S.horta.t >= 0) S.horta.t += S.horta.regada ? dt : dt / 2;
  S.fome = Math.max(0, S.fome - dt * .12); alegra(-dt * (S.fome < 20 ? .2 : .06));
  if (conversando) return;
  progresso = null; heroi.ferramenta = null;
  if (!fila.length) { heroi.pose = 'parado'; if (heroi.dir === 'cima') heroi.dir = 'baixo'; return; }
  const fim = FAZ[fila[0].t](fila[0], dt);
  if (!fim) return;
  if (fila.shift().auto) return;
  const missao = confereMissao();
  const pronto = alvoPronto(), convite = pronto ? pergunta(S.alvo.k, S.alvo.n) : '', alvo = S.alvo;
  if (fim.festa) comemora(fim.festa, fim.som || (fim.cartao ? 'novo' : 'viva'));
  if (fim.ficha) { fila.length = 0; mostraFicha(fim.ficha.k, fim.ficha.n, fim.ficha.pai); conversa(() => fala('heroi', fim.diz)); }
  else if (fim.menu) { fila.length = 0; abreMenu(fim.menu, fim.pergunta); conversa(() => fala('heroi', fim.diz)); }
  else if (!fila.length || missao || fim.pose || pronto) {
    if (!fila.length) abreMenu('raiz');
    conversa(async () => {
      if (fim.cartao) { await mostraCartao(fim.cartao, fim.diz, fim.pose); if (pronto && S.alvo === alvo) await fala('heroi', convite); }
      else { const f = fala('heroi', fim.diz + (pronto && S.alvo === alvo ? ' ' + convite : ''), fim.pose); if (!fila.length || missao || pronto) await f; }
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
  $('calendario').style.top = Math.round((innerWidth <= 640 || innerHeight <= 520 ? $('hud') : $('blocoMissao')).getBoundingClientRect().bottom + 8) + 'px';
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
  for (const b of bichos) { const im = BICHO[b.k]; cena.push({ y: b.y, f: () => { sombra(b.x, b.y, im.width - 8); ctx.save(); ctx.translate(Math.round(b.x) + ox, Math.round(b.y - im.height + 3) + oy + (b.anda ? Math.floor(relogio * 5) % 2 : 0)); ctx.scale(b.lado, 1); ctx.drawImage(im, -im.width >> 1, 0); ctx.restore(); } }); }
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
  const voo = relogio % 26 * 60 - 60;
  if (!emIntro && !noite()) ctx.drawImage(BICHO.arara[Math.floor(relogio * 6) % 2], Math.round(voo + ox), Math.round(230 + Math.sin(relogio) * 12 + oy));
  pintaClima(ox, oy);
  const naCasa = fila[0] && fila[0].dentro;
  if (naCasa) pintaQuarto(Math.round(S.x) + ox, Math.round(S.y) + oy, fila[0]);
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

  heroi.sx = hx * esc; heroi.sy = hy * esc;
  if (trofeu) pintaTrofeu(hx, hy);
  poeBalao($('balao'), hx * esc, (hy - (trofeu ? 72 : 36)) * esc);
  poeBalao($('vozceu'), hx * esc, (hy - 36) * esc);
  ctx.font = 'bold 9px Verdana, sans-serif';
  for (const l of letreiros) {
    const x = Math.round(l.x) + ox, y = Math.round(l.y) + oy;
    if (l.ic) ctx.drawImage(ICONES[l.ic], x - 14, y - 11); ctx.fillStyle = CONTORNO_CSS;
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
const bichos = [{ k: 'capivara', x: 250, y: 400, v: 9 }, { k: 'capivara', x: 556, y: 330, v: 9 }, { k: 'preguica', x: 330, y: 122, v: 4 }].map(b => ({ ...b, x0: b.x, lado: 1, t: 2 }));
// A preguiça-gigante fica no ponto mais aberto perto da neblina, pra dar pra ver.
{ let melhorLivre = 0; for (let y = 145; y <= 185; y += 8) for (let x = 250; x <= 530; x += 8) { const d = Math.min(...nos.map(n => Math.hypot(n.x - x, (n.y - y - 14) * 1.2)), ...pontosExplorar.map(q => Math.hypot(q.x - x, q.y - y))); if (altura(x, y) > .24 && d > melhorLivre) { melhorLivre = d; Object.assign(bichos[2], { x, y, x0: x }); } } }
function mexeBichos(dt) {
  for (const b of bichos) {
    if ((b.t -= dt) <= 0) { b.t = 2 + Math.random() * 5; b.anda = !b.anda; if (b.anda) b.lado = Math.abs(b.x - b.x0) > 40 ? Math.sign(b.x0 - b.x) : Math.random() < .5 ? -1 : 1; }
    if (b.anda) b.x += b.lado * b.v * dt;
  }
  const p = bichos[2];
  if (!S.viuPreguica && Math.abs(p.x - S.x) > 34 && Math.abs(p.x - S.x) < 95 && Math.abs(p.y - S.y) < 60 && !conversando && !(fila[0] && fila[0].dentro)) { S.viuPreguica = true; conversa(() => fala('heroi', 'Aquilo é uma PREGUIÇA?! Do tamanho de um carro?! Isso não existe mais há muito tempo...', 'susto')); }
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
    ctx.drawImage(quadroHeroi('dormir', q, 'baixo', !!S.tem.roupa, null), x + 98, y + 39);
    ctx.fillStyle = '#b9503a'; ctx.fillRect(x + 122, y + 60, 31, 20); ctx.fillStyle = '#d9775c'; ctx.fillRect(x + 122, y + 60, 4, 20); ctx.fillStyle = '#83331f'; ctx.fillRect(x + 126, y + 77, 27, 3);
  } else ctx.drawImage(quadroHeroi('andar', q, 'dir', !!S.tem.roupa, null), Math.round(x + 25 + tf.f / 2.6 * 62 - 28), y + 88 - 48);
  // Vela acesa e o quarto escurecendo em volta.
  ctx.fillStyle = Math.floor(relogio * 6) % 2 ? '#ffcf4d' : '#ff9b3d'; ctx.fillRect(x + 84, y + 46, 2, 4);
  if (deitado) { const g = ctx.createRadialGradient(x + 85, y + 50, 8, x + 85, y + 50, 90); g.addColorStop(0, 'rgba(18,16,44,0)'); g.addColorStop(1, `rgba(18,16,44,${.25 + .3 * a})`); ctx.fillStyle = g; ctx.fillRect(x + 4, y + 4, 156, 92); }
}
const sombraNoite = criaTela(1, 1), sn = sombraNoite.getContext('2d');
function pintaClima(ox, oy) {
  const E = estacao(), a = escuro(), h = hora();
  if (E.cor) { ctx.fillStyle = E.cor; ctx.fillRect(0, 0, vw, vh); }
  if (!calmo.matches) for (let i = 0; i < E.q; i++) {
    ctx.fillStyle = E.cai[i % E.cai.length];
    ctx.fillRect(Math.round((hash(i, 1) * vw + Math.sin(relogio + i) * 8 - relogio * 6 % vw + vw) % vw), Math.round((hash(i, 2) * vh + relogio * (10 + hash(i, 3) * 12)) % vh), i % 3 ? 2 : 1, 2);
  }
  if (h > 5 && h < 7.5 || h > 16.5 && h < 20) { ctx.fillStyle = `rgba(255,120,60,${.2 * Math.sin((h < 12 ? (h - 5) / 2.5 : (h - 16.5) / 3.5) * Math.PI)})`; ctx.fillRect(0, 0, vw, vh); }
  if (!a) return;
  // Noite com buracos de luz: ele, o fogo e a casa.
  sombraNoite.width = vw; sombraNoite.height = vh;
  sn.fillStyle = `rgba(12,20,56,${.62 * a})`; sn.fillRect(0, 0, vw, vh); sn.globalCompositeOperation = 'destination-out';
  const treme = calmo.matches ? 0 : Math.sin(relogio * 9) * 2, luzes = [[S.x, S.y - 18, 46, .55]];
  if (S.tem.fogueira) luzes.push([LUGAR.fogueira.x, LUGAR.fogueira.y - 8, 84 + treme, 1]);
  if (S.tem.fornalha) luzes.push([LUGAR.fornalha.x, LUGAR.fornalha.y - 10, 50 + treme, .9]);
  if (S.tem.cabana) luzes.push([LUGAR.cabana.x, LUGAR.cabana.y - 10, 44, .7]);
  for (const [x, y, r, f] of luzes) { const g = sn.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); g.addColorStop(0, `rgba(0,0,0,${f})`); g.addColorStop(1, 'rgba(0,0,0,0)'); sn.fillStyle = g; sn.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); }
  ctx.drawImage(sombraNoite, 0, 0);
}
const CONTORNO_CSS = `rgb(${CONTORNO})`;

let invPintado = '', invAntes = {};
function pintaPainel() {
  // Se o objetivo está só esperando (horta crescendo), mostra o que dá pra tocar enquanto isso.
  const m = OBJETIVOS.find(o => !S.feitas[o.id] && o.passo()) || objetivoAtual(), p = m && m.prog && m.prog();
  $('missao').textContent = m ? m.txt + (p ? ` (${Math.min(p[0], p[1])}/${p[1]})` : '') : 'Tudo cumprido!';
  $('nivel').textContent = S.nivel;
  $('calTxt').textContent = `Dia ${dia()}, ${Math.floor(hora())}h`; $('calEstacao').textContent = estacao().n;
  const astro = noite() ? 'lua' : 'sol';
  if ($('calIcone').dataset.k !== astro) { $('calIcone').dataset.k = astro; $('calIcone').replaceChildren(icone(astro)); }
  $('bXp').style.width = S.xp / xpDoNivel(S.nivel) * 100 + '%'; $('bFome').style.width = S.fome + '%'; $('bEnergia').style.width = S.energia + '%'; $('bFeliz').style.width = S.feliz + '%'; $('bFeliz').parentNode.classList.toggle('baixa', S.feliz < 25);
  $('bFome').parentNode.classList.toggle('baixa', S.fome < 25); $('bEnergia').parentNode.classList.toggle('baixa', S.energia < 25);
  const chave = JSON.stringify([S.inv, S.tem]);
  if (chave !== invPintado) {
    invPintado = chave;
    const itens = Object.entries(S.inv).filter(([r, n]) => n || ['fruta', 'madeira', 'pedra'].includes(r)).map(([r, n]) => {
      const e = document.createElement('li'); e.title = NOMES[r][1]; e.dataset.r = r; if (n > (invAntes[r] ?? n)) e.className = 'pulo'; e.append(icone(r), String(n)); return e;
    });
    ['machado', 'picareta'].map(melhor).filter(Boolean).forEach(f => { const e = document.createElement('li'); e.title = RECEITAS[f].n; e.className = 'ferramenta'; e.append(icone(f)); itens.push(e); });
    $('mochila').replaceChildren(...itens); invAntes = { ...S.inv };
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
  emIntro = false; heroi.pose = 'parado'; $('painel').hidden = false; $('hud').hidden = false; $('calendario').hidden = false;
  abreMenu('raiz'); pintaPainel(); salva();
  conversa(() => fala('heroi', texto));
}
function inicia(continuar) {
  audio = new (window.AudioContext || window.webkitAudioContext)();
  // O celular só libera a voz se a primeira fala sair do toque no botão.
  if (narra && window.speechSynthesis) { achaVoz(); speechSynthesis.speak(new SpeechSynthesisUtterance(' ')); }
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
$('cartaoOk').onclick = () => fechaCartao && fechaCartao();
document.querySelectorAll('#quanto button').forEach(b => b.onclick = () => {
  quanto = b.value === 'sempre' ? 'sempre' : +b.value;
  document.querySelectorAll('#quanto button').forEach(x => x.setAttribute('aria-pressed', x === b));
  pintaMenu();
});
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
function trocaAuto() {
  auto = !auto; localStorage.setItem('ilhaAuto', auto ? 'sim' : 'nao'); esperaAuto = 0;
  if (auto) abreMenu('raiz'); else pintaMenu();
}
$('autoPara').onclick = trocaAuto;
// Faz o que um jogador faria: resolve a ficha aberta ou toca na primeira sugestão, com pausa pra dar tempo de ver.
function jogaSozinho(dt) {
  if (!auto || $('diario').open || $('galeria').open) return;
  if (fechaCartao) { if ((esperaAuto += dt) > 5) { esperaAuto = 0; fechaCartao(); } return; }
  if (fila.length || conversando || pendente || quemFala) { esperaAuto = 0; return; }
  if ((esperaAuto += dt) < 1.4) return;
  esperaAuto = 0;
  const b = S.alvo && [$('fichaVai'), ...$('fichaLista').querySelectorAll('button')].find(x => !x.hidden && !x.disabled);
  if (b) return b.click();
  if (S.alvo) fechaFicha();
  escolhe(sugestao());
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
  if (!emIntro) jogaSozinho(dt);
  if ((contaSalva += dt) > 3 && !emIntro) { contaSalva = 0; salva(); }
  if ((contaPainel += dt) > .25 && !emIntro) { contaPainel = 0; pintaPainel(); }
  requestAnimationFrame(quadro);
});
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
