// Prova do minigame de juntar: node merge/confere.mjs
import fs from 'fs';
import vm from 'vm';
import { fileURLToPath } from 'url';
const ler = p => fs.readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8');
const mundo = { console, Math }; vm.createContext(mundo);
vm.runInContext(`${ler('../arvore/dados.js')}\n${ler('regras.js')}\n;globalThis.X = { MERGE, ARVORE, MATERIAIS_ARVORE, MEDIDO };`, mundo);
const { MERGE: M, ARVORE, MATERIAIS_ARVORE: MAT, MEDIDO } = mundo.X, artes = ler('../arvore/artes.js'), sprites = ler('../sprites.js');
let ruins = 0;
const prova = (n, erros, extra = '') => { console.log(`${erros.length ? 'FALHOU' : 'ok    '}  ${n}${extra ? ' | ' + extra : ''}`); erros.slice(0, 8).forEach(e => console.log('          - ' + e)); ruins += erros.length; };
const comeco = Date.now(), NIVEIS = [1, 10, 30, 60, 90], media = a => a.reduce((x, y) => x + y, 0) / a.length, f1 = n => n.toFixed(1);
const quantil = (a, q) => [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * q)];

/* 1. Correntes */
{
  const e = [], visto = {}; let n = 0;
  for (const [c, l] of Object.entries(M.CORRENTES)) l.forEach((k, i) => {
    n++;
    if (!ARVORE[k] && !MAT[k]) return e.push(`${c}: ${k} não existe na árvore`);
    if (visto[k]) e.push(`${k} está em ${visto[k]} e ${c}`); visto[k] = c;
    if (i && M.nv(k) < M.nv(l[i - 1])) e.push(`${c}: ${k} (nv ${M.nv(k)}) vem depois de ${l[i - 1]} (nv ${M.nv(l[i - 1])})`);
    if (!new RegExp(`\\b${k}: `).test(artes + sprites)) e.push(`${k} sem arte`);
  });
  prova('toda corrente existe na árvore, em ordem de nível, com arte', e, `${Object.keys(M.CORRENTES).length} correntes, ${n} itens`);
}
/* 2. Todo nível monta mesa, e nada passa do nível */
const limite = (e, onde, erros) => { for (const k of [...e.casas.filter(Boolean), ...e.pedidos.map(p => p.k), ...e.correntes.flatMap(l => l.itens)]) if (M.nv(k) > e.nivel) erros.push(`${onde}: ${k} (nv ${M.nv(k)}) no nível ${e.nivel}`); };
{
  const e = [];
  for (let nivel = 1; nivel <= 100; nivel++) for (let s = 0; s < 40; s++) {
    const m = M.novo(nivel, { semente: s * 7919 + nivel }); limite(m, 'mesa', e);
    if (m.pedidos.length !== 5 || m.pedidos.some(p => M.altura(m, p.k) < 1)) e.push(`nível ${nivel}: pedido ruim`);
    const tipos = new Set(m.correntes.flatMap(l => l.itens)).size; if (tipos >= M.CASAS) e.push(`nível ${nivel}: ${tipos} tipos cabem sem formar par`);
  }
  prova('níveis 1 a 100: mesa montada e nada acima do nível', e, '4.000 mesas');
}
/* 3. Mil partidas automáticas por nível, guardando e lendo o JSON no meio */
const medido = {};
{
  const e = [];
  for (const nivel of NIVEIS) {
    const t = [], jog = [], erros = []; let tudo = 0;
    for (let s = 0; s < 1000; s++) {
      let m = M.novo(nivel, { semente: s * 104729 + nivel }), ms = 0, n = 0, b = 0;
      while (!m.fim && n < 2000) {
        const j = M.jogaSozinho(m); n++;
        if (!j) { e.push(`nível ${nivel}, mesa ${s}: ele travou`); break; }
        ms += M.RITMO[j.t]; if (j.t === 'erro') b++; limite(m, 'partida', e);
        if (n === 20) m = JSON.parse(JSON.stringify(m));
      }
      if (!m.fim) e.push(`nível ${nivel}, mesa ${s}: não acabou`);
      if (m.fim === 'tudo') tudo++; t.push(ms / 1000); jog.push(n); erros.push(b);
    }
    medido[nivel] = media(t);
    console.log(`        nível ${String(nivel).padStart(2)}: ${tudo}/1000 completas, ${f1(media(t))} s em média (${f1(quantil(t, .05))} a ${f1(quantil(t, .95))}), ${f1(media(jog))} jogadas, ${f1(media(erros))} burradas`);
    if (tudo < 950) e.push(`nível ${nivel}: só ${tudo} completas`);
  }
  prova('partidas automáticas terminam', e, `${NIVEIS.length * 1000} partidas`);
}
/* 4. Jogador ruim, que aperta qualquer coisa: nunca fica sem saída */
{
  const e = []; let maior = 0, cheias = 0, falhou = 0;
  for (const nivel of NIVEIS) for (let s = 0; s < 1000; s++) {
    const m = M.novo(nivel, { semente: s * 31 + nivel }); let n = 0, r = s + 1; const dado = x => (r = (r * 48271) % 2147483647) % x;
    while (!m.fim && n++ < 5000) {
      const p = M.pares(m), ops = [];
      if (m.folego > 0 && m.casas.includes(null)) m.correntes.forEach((_, i) => ops.push(() => M.gera(m, i)));
      // metade só gera, pra encher o tabuleiro de propósito
      if (!ops.length || s % 2) p.forEach(([a, b]) => ops.push(() => M.junta(m, a, b)));
      if (!ops.length || s % 3 === 0) M.visiveis(m).forEach(i => { if (m.casas.includes(m.pedidos[i].k)) ops.push(() => M.entrega(m, i)); });
      if (!m.casas.includes(null)) { cheias++; if (!p.length) e.push(`nível ${nivel}, mesa ${s}: tabuleiro cheio sem par`); }
      if (!ops.length) { e.push(`nível ${nivel}, mesa ${s}: sem jogada e sem fim`); break; }
      if (!ops[dado(ops.length)]()) e.push('jogada recusada'); limite(m, 'aleatório', e);
    }
    if (!m.fim) e.push(`nível ${nivel}, mesa ${s}: não acabou`); maior = Math.max(maior, n); if (m.fim === 'folego') falhou++;
  }
  // Tabuleiro cheio montado à força: sempre existe par, porque há menos tipos que casas.
  for (let s = 0; s < 5000; s++) { const m = M.novo(1 + s % 100, { semente: s }), tipos = m.correntes.flatMap(l => l.itens); m.casas = m.casas.map((_, i) => tipos[(i * 7 + s) % tipos.length]); if (!M.pares(m).length) e.push('cheio sem par'); }
  prova('nenhum tabuleiro sem saída', e, `5.000 partidas ao acaso (${falhou} acabaram por falta de fôlego, a mais longa com ${maior} jogadas) e 5.000 tabuleiros cheios`);
}
/* 5. Prêmios */
{
  const e = [], xs = Object.entries(ARVORE);
  const seg = (k, n) => n / MEDIDO[k] * 60;
  for (const nivel of NIVEIS) { const n = M.quantoMaterial(nivel); console.log(`        material, nível ${nivel}: ${n} por pedido = ${f1(seg('fibra', n))} a ${f1(seg('pedra', n))} s de coleta na mão; a mesa leva ${f1(medido[nivel])} s`); if (2 * seg('pedra', n) >= medido[nivel]) e.push(`nível ${nivel}: material rende mais que coletar`); }
  const corte = xs.map(([, r]) => { const a = Object.values(r.c).reduce((x, y) => x + y, 0), d = M.descontaReceita(r.c); if (Object.values(d).some(x => x < 1)) e.push('desconto zerou material'); return [a - Object.values(d).reduce((x, y) => x + y, 0), a]; });
  const T = corte.reduce((a, [x]) => a + x, 0), S = corte.reduce((a, [, x]) => a + x, 0);
  console.log(`        desconto: tira ${f1(media(corte.map(x => x[0])))} peça em média, ${f1(T / S * 100)}% do material de todas as receitas somadas; não muda ${corte.filter(x => !x[0]).length} de ${corte.length}`);
  const ferr = xs.filter(([, r]) => r.dura).map(([, r]) => [r.dura, M.duraMais(r.dura) - r.dura]);
  console.log(`        ferramenta: +${Math.min(...ferr.map(x => x[1]))} a +${Math.max(...ferr.map(x => x[1]))} golpes, ${f1(media(ferr.map(x => x[1] / x[0] * 100)))}% em média (${ferr.length} ferramentas)`);
  for (let f = 0; f <= 100; f++) if (M.comAnimo(f) < f || M.comAnimo(f) > Math.max(f, M.ANIMO_TETO)) e.push(`ânimo ruim em ${f}`);
  const jogo = ler('../jogo.js'), DIA = +jogo.match(/const DIA = (\d+)/)[1], cai = +jogo.match(/alegra\(-dt \* \((\.\d+)/)?.[1];
  console.log(`        ânimo: +${M.ANIMO}, teto ${M.ANIMO_TETO}${cai ? `; a alegria cai ${cai} por segundo no jogo, então cobre ${f1(M.ANIMO / cai)} s` : ''}`);
  // Uma hora jogando toda mesa premiada que o descanso deixa
  for (const nivel of NIVEIS) {
    let p = M.progressoNovo(), mesas = 0; const g = { material: 0, animo: 0, desconto: 0, dura: 0, ficha: 0, enfeite: 0 };
    for (let dia = 1; dia <= 3600 / DIA; dia++) {
      const m = JSON.parse(JSON.stringify(M.novo(nivel, { progresso: p, dia, semente: dia * 991 + nivel }))); if (!m.valendo) continue;
      while (!m.fim) M.jogaSozinho(m);
      for (const r of M.recolhe(m)) { if (!(r.t in g)) e.push(`prêmio desconhecido ${r.t}`); g[r.t] += r.t === 'material' ? Object.values(r.itens).reduce((a, b) => a + b, 0) : 1; }
      if (M.recolhe(m).length) e.push('pagou duas vezes'); mesas++; p = m.progresso;
    }
    const naMao = 3600 / 60 * MEDIDO.pedra;
    console.log(`        1 hora no nível ${nivel}: ${mesas} mesas, ${g.material} de material (${f1(g.material / naMao * 100)}% de uma hora coletando pedra), ${g.animo} ânimos, ${g.desconto} descontos, ${g.dura} ferramentas, ${g.ficha} fichas, ${g.enfeite} enfeites`);
    if (g.material / naMao > .1) e.push(`nível ${nivel}: material demais`);
  }
  prova('prêmios pequenos, pagos uma vez, sem experiência nem tecnologia', e, `1 dia do jogo = ${DIA} s, descanso de ${M.DESCANSO} dias`);
}
const s = (Date.now() - comeco) / 1000; prova('roda em menos de 1 minuto', s < 60 ? [] : [`${s} s`], `${f1(s)} s`);
console.log(ruins ? `\n${ruins} problema(s)` : '\nTudo certo'); process.exit(ruins ? 1 : 0);
