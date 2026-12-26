// Prova que a árvore fecha: node arvore/confere.mjs
import fs from 'fs';
import vm from 'vm';
import { fileURLToPath } from 'url';
const ler = p => fs.readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8');
let ruins = 0;
const prova = (nome, erros, extra = '') => { console.log(`${erros.length ? 'FALHOU' : 'ok    '}  ${nome}${extra ? ' | ' + extra : ''}`); erros.slice(0, 12).forEach(e => console.log('          - ' + e)); ruins += erros.length; };

/* Canvas de mentira: só o que o ajudante "desenho" usa, pra ler os pixels sem navegador. */
const cores = {};
const corDe = c => cores[c] || (cores[c] = (() => {
  if (c[0] === '#') { const h = c.length === 4 ? [...c.slice(1)].map(x => x + x).join('') : c.slice(1); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(255); }
  const n = c.match(/[\d.]+/g).map(Number); return [n[0], n[1], n[2], Math.round((n[3] ?? 1) * 255)];
})());
const telaFalsa = () => {
  const c = { width: 0, height: 0, fora: 0 }; let d = null;
  const px = () => d || (d = new Uint8ClampedArray(c.width * c.height * 4));
  const g = { fillStyle: '#000', canvas: c, fillRect(x, y, w, h) {
    const q = corDe(g.fillStyle), p = px();
    if (x < 0 || y < 0 || x + w > c.width || y + h > c.height) c.fora++;
    for (let j = Math.max(0, y); j < Math.min(c.height, y + h); j++) for (let i = Math.max(0, x); i < Math.min(c.width, x + w); i++) p.set(q, (Math.floor(j) * c.width + Math.floor(i)) * 4);
  }, getImageData: () => ({ data: px() }), putImageData() {}, drawImage() {}, clearRect() {}, save() {}, restore() {}, translate() {}, scale() {} };
  c.getContext = () => g; c.pixels = px; return c;
};
const mundo = { document: { createElement: telaFalsa }, console, Math };
vm.createContext(mundo);
vm.runInContext(`${ler('../sprites.js')}\n${ler('dados.js')}\n${ler('artes.js')}
;globalThis.X = { ERAS_ARVORE, MATERIAIS_ARVORE, ARVORE, ARTES, PONTOS_INICIAIS, PONTOS_POR_NIVEL, NIVEL_FINAL, XP_ERA, xpHoje, xpProposto, simula, eraDoNivel, MEDIDO, PREMISSA, materiaisDaCasa, TEMPO_FAZER };`, mundo);
const { MATERIAIS_ARVORE: MAT, ARVORE, ARTES, PONTOS_INICIAIS, PONTOS_POR_NIVEL, NIVEL_FINAL, XP_ERA, xpHoje, xpProposto, simula, eraDoNivel, PREMISSA, materiaisDaCasa, ERAS_ARVORE } = mundo.X;
const itens = Object.entries(ARVORE), nvDe = k => (ARVORE[k] || MAT[k])?.nv;

/* 1. O que muda no jogo: a lista sai da comparação, e só pode mudar o que está previsto aqui */
{
  const jogo = ler('../jogo.js'), pega = nome => vm.runInNewContext('(' + jogo.match(new RegExp(`const ${nome} = (\\{[\\s\\S]*?\\});`))[1] + ')');
  const R = pega('RECEITAS'), D = pega('RESISTE'), e = [], mudou = [], iguais = [];
  const PREVISTO = ['bancada', 'machado', 'lanca', 'picareta', 'horta', 'fogueira', 'bau', 'elixir', 'fornalha', 'barra', 'machadoF', 'picaretaF'];
  const custo = c => Object.entries(c).map(([k, n]) => `${n} ${k}`).join(' + ');
  for (const [k, r] of Object.entries(R)) {
    const a = ARVORE[k]; if (!a) { e.push(`falta ${k}`); continue; }
    const d = [], nv = r.nv ?? R[r.vem].nv;
    if (a.nv !== nv) d.push(`nível ${nv} > ${a.nv}`);
    if (custo(a.c) !== custo(r.c)) d.push(`${custo(r.c)} > ${custo(a.c)}`);
    if (a.onde !== r.onde) d.push(`feito em ${r.onde || 'chão'} > ${a.onde || 'chão'}`);
    if ((D[k] || undefined) !== a.dura) d.push(`dura ${D[k]} > ${a.dura}`);
    for (const c of ['n', 'art', 'vem', 'repete']) if (a[c] !== r[c]) d.push(`${c}: ${r[c]} > ${a[c]}`);
    if (!d.length) iguais.push(k); else { mudou.push(`${k}: ${d.join('; ')}`); if (!PREVISTO.includes(k)) e.push(`${k} mudou sem estar previsto: ${d.join('; ')}`); }
  }
  prova('só mudam no jogo as receitas previstas', e, `${iguais.length} ficam iguais, ${mudou.length} mudam`);
  mudou.forEach(m => console.log('        ' + m));
  const hoje = jogo.match(/const xpDoNivel = n => (.*?);/)[1], pt = jogo.match(/S\.pontos \+= (\d+)/)[1], casa = ler('../casa/casa.js').match(/const custoNivel = n => (.*?);/)[1], f = vm.runInNewContext(`n => ${casa}`), g = vm.runInNewContext(`n => ${hoje}`);
  const d = []; for (let n = 1; n <= 100; n++) { if (f(n) !== materiaisDaCasa(n)) d.push(`casa nível ${n}`); if (g(n) !== xpHoje(n)) d.push(`XP nível ${n}`); } if (+pt !== PONTOS_POR_NIVEL) d.push(`pontos por nível: ${pt}`);
  prova('curva de XP, pontos por nível e custo da casa iguais aos do código', d, `hoje: ${hoje}, ${pt} pontos por nível`);
}

/* 2. Tudo que um item pede já existe no nível dele */
{
  const e = [];
  for (const [k, r] of itens) {
    for (const x of [...Object.keys(r.c), ...(r.pre || []), ...(r.onde ? [r.onde] : []), ...(r.vem ? [r.vem] : [])]) if (nvDe(x) === undefined) e.push(`${k} pede ${x}, que não existe`); else if (nvDe(x) > r.nv) e.push(`${k} (nv ${r.nv}) pede ${x} (nv ${nvDe(x)})`);
    if (r.onde && ARVORE[r.onde].cat !== 'estação' && !ARVORE[r.onde].alcanca) e.push(`${k}: ${r.onde} não é estação`);
    if (!r.vem && r.nv > 1 && !r.p) e.push(`${k}: sem custo em pontos`);
    if (['ferramenta', 'arma'].includes(r.cat) && !r.dura && k !== 'canhao') e.push(`${k}: sem resistência`);
  }
  for (const [k, m] of Object.entries(MAT)) if (m.com.length && !m.com.some(f => ARVORE[f].nv <= m.nv)) e.push(`${k}: nenhuma ferramenta no nível ${m.nv}`);
  const usados = new Set(itens.flatMap(([, r]) => Object.keys(r.c)));
  for (const k of [...Object.keys(MAT), ...itens.filter(([, r]) => r.cat === 'material').map(([k]) => k)]) if (!usados.has(k)) e.push(`${k}: material sem uso`);
  prova('pré-requisito, material e estação disponíveis no nível ou antes, e todo material tem uso', e);
}

/* 3. Do zero, só fazendo o que dá, chega em tudo no nível certo. Um ciclo travaria aqui. */
const temMaterial = (k, tem, inteiro = () => true) => { const m = MAT[k]; return !m.com.length || m.com.some(f => tem.has(f) && inteiro(f)); };
{
  const tem = new Set(), e = [];
  for (let nv = 1; nv <= NIVEL_FINAL; nv++) {
    for (let mudou = true; mudou;) { mudou = false; for (const [k, r] of itens) if (!tem.has(k) && r.nv <= nv && [...Object.keys(r.c), ...(r.pre || []), ...(r.onde ? [r.onde] : [])].every(x => MAT[x] ? MAT[x].nv <= nv && temMaterial(x, tem) : tem.has(x))) { tem.add(k); mudou = true; } }
    itens.filter(([k, r]) => r.nv === nv && !tem.has(k)).forEach(([k]) => e.push(`${k} não dá pra fazer no nível ${nv}`));
  }
  prova('sem ciclo: dá pra fazer cada item no próprio nível, começando do nada', e, `${tem.size} de ${itens.length}`);
}

/* 4. Quebrou: o conserto não pode depender da própria ferramenta. Pior caso: todas quebradas de uma vez. */
{
  const e = [], ferr = itens.filter(([, r]) => r.dura);
  for (const [nv, alvos] of [...Array(NIVEL_FINAL)].map((_, i) => [i + 1, ferr.filter(([, r]) => r.nv <= i + 1).map(([k]) => k)])) {
    const tem = new Set(itens.filter(([, r]) => r.nv <= nv).map(([k]) => k));
    const testa = (quebradas, quais) => {
      const q = new Set(quebradas), da = (x, visto = new Set()) => {
        if (visto.has(x)) return false; const v = new Set(visto).add(x);
        if (MAT[x]) return MAT[x].nv <= nv && temMaterial(x, tem, f => !q.has(f));
        const r = ARVORE[x]; return (r.pre || []).every(p => !q.has(p)) && Object.keys(r.c).every(y => da(y, v));
      };
      for (let mudou = true; mudou;) { mudou = false; for (const k of [...q]) if (Object.keys(ARVORE[k].c).every(x => da(x))) { q.delete(k); mudou = true; } }
      quais.filter(k => q.has(k)).forEach(k => e.push(`nível ${nv}: ${k} não tem conserto`));
    };
    testa(alvos, alvos);
  }
  prova('ferramenta quebrada sempre tem conserto, mesmo com todas quebradas juntas', e, `${ferr.length} ferramentas e armas, em cada nível`);
}

/* 5. Fogo: cada receita cabe no calor da estação dela, e nenhuma estação nasce antes da anterior */
{
  const e = [], est = itens.filter(([, r]) => r.alcanca).sort((a, b) => a[1].nv - b[1].nv), semFogo = ['lampada', 'dardo', 'chip', 'bateria', 'pilha', 'vacina', 'painel', 'radio', 'filtro', 'paraRaio'];
  for (const [k, r] of itens) {
    if (!r.como || !/[.!]$/.test(r.como)) e.push(`${k}: falta dizer como se faz`);
    if (r.calor) {
      const f = ARVORE[r.onde]; if (!f?.alcanca) { e.push(`${k}: pede ${r.calor} graus fora do fogo`); continue; }
      if (r.calor > f.alcanca) e.push(`${k}: pede ${r.calor} graus e ${r.onde} chega a ${f.alcanca}`);
      const melhor = Math.max(...est.filter(([, x]) => x.nv <= r.nv).map(([, x]) => x.alcanca)); if (r.calor > melhor) e.push(`${k}: no nível ${r.nv} o mais quente é ${melhor}`);
    } else if (ARVORE[r.onde]?.alcanca && !semFogo.includes(k)) e.push(`${k}: feito em ${r.onde} sem dizer o calor`);
  }
  const ordem = ['lasca', 'acendedor', 'fogueira', 'panela', 'fornoBarro', 'carvao', 'fornoMetal', 'bronze', 'fornalha', 'altoForno', 'fornoE'];
  ordem.forEach((k, i) => { if (i && nvDe(k) < nvDe(ordem[i - 1])) e.push(`${k} chega antes de ${ordem[i - 1]}`); });
  const metal = { cobreB: 'fornoBarro', barra: 'fornoMetal', aco: 'fornalha', silicio: 'altoForno' };
  for (const [k, f] of Object.entries(metal)) if (ARVORE[k].calor <= ARVORE[f].alcanca) e.push(`${k} já sairia no ${f}: a estação nova não faria falta`);
  // Tudo que entra na cadeia do ferro tem que existir sem ferro, e a do bronze sem bronze.
  const cadeia = (k, v = new Set()) => { if (!v.has(k)) { v.add(k); const r = ARVORE[k]; if (r) [...Object.keys(r.c), ...(r.pre || []), ...(r.onde ? [r.onde] : []), ...(r.vem ? [r.vem] : [])].forEach(x => cadeia(x, v)); } return v; };
  for (const k of ['fornalha']) if (cadeia(k).has('barra')) e.push('a fornalha pede ferro pra existir');
  if (cadeia('fornoMetal').has('cobreB') || cadeia('fornoMetal').has('bronze')) e.push('o forno de metal pede metal pra existir');
  if (!cadeia('barra').has('bronze')) e.push('dá pra chegar no ferro sem passar pelo bronze');
  if (!cadeia('aco').has('barra')) e.push('dá pra chegar no aço sem passar pelo ferro');
  prova('nenhuma receita pede mais calor do que o fogo dele alcança, e todo item diz como se faz', e, `${itens.filter(([, r]) => r.calor).length} receitas de fogo, ${itens.filter(([, r]) => r.licenca).length} licenças marcadas`);
  console.log('        ' + est.map(([k, r]) => `${r.n} nv ${r.nv}: ${r.alcanca}`).join(' | '));
}

/* 6. Pontos */
const custoAte = nv => itens.reduce((a, [, r]) => a + (r.nv <= nv ? r.p || 0 : 0), 0), ganhosAte = (nv, ini = PONTOS_INICIAIS) => ini + PONTOS_POR_NIVEL * (nv - 1);
{
  const e = [], faltaHoje = []; let menor = 1e9, maior = 0;
  for (let nv = 1; nv <= NIVEL_FINAL; nv++) { const s = ganhosAte(nv) - custoAte(nv); menor = Math.min(menor, s); maior = Math.max(maior, s); if (s < 0) e.push(`nível ${nv}: faltam ${-s}`); if (ganhosAte(nv, 0) < custoAte(nv)) faltaHoje.push(nv); }
  const folga = ganhosAte(NIVEL_FINAL) - custoAte(NIVEL_FINAL); if (folga > 12) e.push(`folga grande demais: ${folga}`);
  prova('pontos bastam pra aprender tudo em cada nível', e, `no ${NIVEL_FINAL}: ganha ${ganhosAte(NIVEL_FINAL)}, precisa ${custoAte(NIVEL_FINAL)}, sobra ${folga}; maior sobra no caminho ${maior}`);
  console.log(`        com 0 ponto inicial (regra de hoje) faltaria ponto nos níveis: ${faltaHoje.join(', ') || 'nenhum'}`);
}

/* 7. Novidade em toda faixa */
{
  const nvs = [...new Set(itens.map(([, r]) => r.nv))].sort((a, b) => a - b), e = []; let buraco = 0;
  nvs.forEach((n, i) => { if (i) { const b = n - nvs[i - 1] - 1; buraco = Math.max(buraco, b); if (b > 1) e.push(`do ${nvs[i - 1]} ao ${n} não tem nada`); } });
  if (NIVEL_FINAL < 88 || NIVEL_FINAL > 92) e.push(`última tecnologia no ${NIVEL_FINAL}`);
  prova('novidade em toda faixa até a última tecnologia', e, `no máximo ${buraco} nível seguido sem item; última no ${NIVEL_FINAL}`);
  ERAS_ARVORE.forEach(E => console.log(`        ${E.n} (${E.de} a ${E.ate}): ${itens.filter(([, r]) => r.era === E.k).length} itens`));
}

/* 8. Casa */
{
  const CASA = [[6, 'cama', 'cabana'], [11, 'argila'], [16, 'machado'], [21, 'corda', 'poco'], [26, 'telha'], [31, 'prego', 'telha', 'sabao'], [36, 'moinho'], [41, 'cal'], [46, 'vidro'], [51, 'barra', 'cal'], [56, 'guindaste'], [61, 'vidro'], [66, 'tijolo', 'vidro'], [71, 'vapor', 'carvao', 'fabrica'], [76, 'concreto', 'aco', 'lampada'], [81, 'aluminio', 'concreto', 'bombaAgua'], [82, 'painel'], [86, 'cobre', 'aco', 'internet'], [87, 'carroE'], [91, 'chip', 'robo'], [96, 'drone', 'painel', 'turbina']];
  prova('material e tecnologia chegam antes ou junto da casa que usa', CASA.flatMap(([nv, ...l]) => l.filter(k => !(nvDe(k) <= nv)).map(k => `casa do nível ${nv} usa ${k}, que é do ${nvDe(k)}`)));
}

/* 9. Artes */
{
  const e = [], chaves = [...Object.keys(ARVORE), ...Object.keys(MAT)], fig = {};
  for (const k of chaves) {
    const c = ARTES[k]; if (!c) { e.push(`${k}: sem arte`); continue; }
    const d = c.pixels(), A = new Uint8Array(576), C = new Array(576).fill(''), o = (24 - c.width) >> 1; let cheio = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (d[i + 3]) { cheio++; const p = (y + o) * 24 + x + o; A[p] = 1; C[p] = `${d[i]},${d[i + 1]},${d[i + 2]}`; } }
    if (cheio < 40) e.push(`${k}: arte quase vazia`);
    if (c.fora) e.push(`${k}: ${c.fora} traços saem da tela`);
    fig[k] = { A, C };
  }
  for (const k of Object.keys(ARTES)) if (!chaves.includes(k)) e.push(`${k}: arte sem item`);
  const ks = Object.keys(fig), perto = [];
  for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
    const a = fig[ks[i]], b = fig[ks[j]]; let junto = 0, uniao = 0, igual = 0;
    for (let p = 0; p < 576; p++) { if (a.A[p] || b.A[p]) uniao++; if (a.A[p] && b.A[p]) { junto++; if (a.C[p] === b.C[p]) igual++; } }
    const forma = junto / uniao; if (igual === uniao) e.push(`${ks[i]} e ${ks[j]}: arte igual`);
    // Mesma silhueta e quase nenhuma diferença de desenho por dentro seria só troca de cor.
    perto.push([forma, igual / uniao, ks[i], ks[j]]);
  }
  perto.sort((a, b) => b[0] - a[0]);
  perto.filter(p => p[0] > .95).forEach(p => e.push(`${p[2]} e ${p[3]}: silhueta ${Math.round(p[0] * 100)}% igual`));
  prova('toda arte existe, cabe no quadro e nenhuma repete', e, `${ks.length} artes`);
  console.log('        silhuetas mais parecidas: ' + perto.slice(0, 4).map(p => `${p[2]}/${p[3]} ${Math.round(p[0] * 100)}%`).join(', '));
}

/* 10. Segredo da história */
{
  const txt = ler('dados.js') + ler('index.html');
  prova('nada da história secreta nos textos', ['reencarn', 'renasc', 'pandemia', 'vírus', 'hospital', '10 mil anos'].filter(p => txt.toLowerCase().includes(p)));
}

/* 11. Horas */
{
  const h = (l, nv) => l.find(x => x.nv === nv).horas, rep = (s, xp) => s.reduce((a, l) => a + l.falta / (xp(eraDoNivel(l.nv).k).golpe * 37) * PREMISSA.pausa / 60, 0);
  const deHoje = () => ({ golpe: 1, refino: 3, obra: 8, missao: 9 }), deProposta = e => XP_ERA[e], A = simula(xpHoje, deHoje), B = simula(xpProposto, deProposta);
  const linha = (n, s, xp) => console.log(`        ${n}: ${h(s, NIVEL_FINAL).toFixed(1)} h até a tecnologia máxima, ${h(s, 99).toFixed(1)} h até o nível 100; ${rep(s, xp).toFixed(1)} h são só repetição pra encher a barra; nível mais longo ${Math.max(...s.map(l => l.min)).toFixed(0)} min`);
  const e = []; if (h(B, NIVEL_FINAL) > 30) e.push('passou de 30 horas até a tecnologia máxima'); if (Math.max(...B.map(l => l.min)) > 30) e.push('tem nível de mais de 30 minutos');
  prova('horas dentro da meta', e);
  linha('regra de hoje', A, deHoje); linha('proposta     ', B, deProposta);
  const guarda = PREMISSA.pausa, faixa = [1.1, 1.6].map(p => { PREMISSA.pausa = p; return simula(xpProposto, deProposta); }); PREMISSA.pausa = guarda;
  console.log(`        se as pausas pesarem de 10% a 60%: ${faixa.map(s => h(s, NIVEL_FINAL).toFixed(0)).join(' a ')} h até a tecnologia máxima, ${faixa.map(s => h(s, 99).toFixed(0)).join(' a ')} h até o 100`);
  console.log('        horas acumuladas ao SAIR do nível: ' + [15, 50, 65, 80, 90, 99].map(n => `${n}: ${h(B, n).toFixed(1)}`).join(' | '));
}
console.log(ruins ? `\n${ruins} problema(s).` : '\nTudo certo.');
process.exit(ruins ? 1 : 0);
