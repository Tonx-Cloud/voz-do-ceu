// Regras do minigame de juntar. Sem tela: só usa ARVORE e MATERIAIS_ARVORE (arvore/dados.js).
// O estado é um objeto simples, dá pra guardar com JSON.stringify.
const MERGE = (() => {
  // Dois iguais viram o próximo da lista. Cada lista segue a ordem dos níveis da árvore.
  const CORRENTES = {
    corte: ['pedra', 'lasca', 'faca', 'machado', 'machadoP', 'machadoB', 'machadoF', 'machadoA', 'motosserra', 'laser'],
    fio: ['fibra', 'corda', 'roupa', 'tear', 'pano', 'mochila', 'armadura', 'traje'],
    fogo: ['madeira', 'acendedor', 'fogueira', 'fornoBarro', 'fornoMetal', 'fornalha', 'altoForno', 'fornoE'],
    agua: ['agua', 'cabaca', 'filtro', 'poco', 'bombaAgua'],
    cozinha: ['fruta', 'assado', 'caldo', 'ensopado', 'pao', 'carneSeca', 'geladeira'],
    barro: ['argila', 'panela', 'telha', 'tijolo', 'laboratorio', 'fabrica'],
    terra: ['cavadeira', 'pa', 'enxada', 'arado', 'semeadeira'],
    metal: ['cobre', 'cobreB', 'bronze', 'barra', 'engrenagem', 'aco', 'motor', 'computador', 'robo'],
    viagem: ['canoa', 'carroca', 'veleiro', 'trem', 'carro', 'aviao', 'carroE', 'drone'],
    recado: ['flauta', 'sino', 'prensa', 'telegrafo', 'radio', 'internet', 'celular'],
    vidro: ['areia', 'vidro', 'oculos', 'luneta', 'microscopio'],
    luz: ['tocha', 'lampiao', 'lampada', 'painel'],
  };
  const CASAS = 30, JANELA = 5, POR_MESA = 3, DESCANSO = 2; // DESCANSO = dias do jogo entre uma mesa premiada e outra
  const ABRE = { desconto: 3, dura: 6 }, ENFEITE_CADA = 5;   // mesas fechadas até abrir cada prêmio
  const RITMO = { gera: 750, junta: 1000, erro: 1300, entrega: 1300 }; // ms por jogada quando ele joga sozinho
  const item = k => ARVORE[k] || MATERIAIS_ARVORE[k], nv = k => item(k).nv;
  const nome = k => { const n = item(k).n; return Array.isArray(n) ? n[0] : n; };
  const liberados = (c, nivel) => CORRENTES[c].filter(k => nv(k) <= nivel);
  const disponiveis = nivel => Object.keys(CORRENTES).filter(c => liberados(c, nivel).length > 1);

  // O sorteio mora no estado: guardar e continuar dá a mesma mesa.
  function sorte(e) {
    e.semente = (e.semente + 0x6D2B79F5) | 0;
    let t = Math.imul(e.semente ^ e.semente >>> 15, 1 | e.semente);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  const inteiro = (e, n) => Math.floor(sorte(e) * n);
  const progressoNovo = () => ({ mesas: 0, fichas: [], enfeites: [], ultimoDia: null });

  function novo(nivel, { progresso = progressoNovo(), dia = 0, semente = Math.floor(Math.random() * 2 ** 31) } = {}) {
    nivel = Math.max(1, Math.min(100, Math.floor(nivel) || 1));
    const e = { v: 1, nivel, semente, dia, casas: Array(CASAS).fill(null), correntes: [], pedidos: [], folego: 0, folegoMax: 0, jogadas: 0, erro: 0, fim: '', pago: false, valendo: false, progresso };
    // dia menor que o último = jogo recomeçado: não pode deixar o prêmio preso.
    e.valendo = progresso.ultimoDia === null || dia < progresso.ultimoDia || dia - progresso.ultimoDia >= DESCANSO;
    // A novidade do nível tem mais chance de cair na mesa.
    const livres = disponiveis(nivel).sort((a, b) => nv(liberados(b, nivel).at(-1)) - nv(liberados(a, nivel).at(-1)));
    while (livres.length && e.correntes.length < POR_MESA) {
      const [c] = livres.splice(sorte(e) < .45 ? 0 : inteiro(e, livres.length), 1), tudo = liberados(c, nivel);
      const sobra = Math.max(0, tudo.length - JANELA), de = sorte(e) < .6 ? sobra : inteiro(e, sobra + 1);
      e.correntes.push({ c, itens: tudo.slice(de, de + JANELA) });
    }
    [1 + inteiro(e, 2), 2, 2 + inteiro(e, 2), 2, 3 + (sorte(e) < .3 ? 1 : 0)].forEach((alto, i) => {
      const x = e.correntes[i % e.correntes.length];
      e.pedidos.push({ k: x.itens[Math.min(alto, x.itens.length - 1)], feito: false, premio: premioDe(e, i) });
    });
    const peso = e.pedidos.reduce((a, p) => a + 2 ** altura(e, p.k), 0);
    e.folego = e.folegoMax = Math.ceil(peso * 1.5) + 3;
    return e;
  }
  function premioDe(e, i) {
    if (!e.valendo) return 'ficha';
    if (i === 0) return 'material';
    if (i === 2) return 'animo';
    if (i < 4) return 'ficha';
    // O último pedido reveza, e a mesa que abre um prêmio novo já dá ele.
    const m = e.progresso.mesas, r = ['material'], abertos = Object.keys(ABRE).filter(k => m >= ABRE[k]);
    abertos.forEach(k => r.unshift(k));
    return r[(m - (abertos.length ? ABRE[abertos.at(-1)] : 0)) % r.length];
  }

  const linhaDe = (e, k) => e.correntes.find(x => x.itens.includes(k));
  const altura = (e, k) => { const l = linhaDe(e, k); return l ? l.itens.indexOf(k) : -1; };
  const proximo = (e, k) => { const l = linhaDe(e, k); return l && l.itens[l.itens.indexOf(k) + 1] || null; };
  const vazia = e => e.casas.indexOf(null);
  const pares = (e, serve = () => true) => { const visto = {}, r = []; e.casas.forEach((k, i) => { if (!k || !serve(k)) return; if (visto[k] !== undefined) { r.push([visto[k], i]); delete visto[k]; } else visto[k] = i; }); return r; };
  // Com fôlego zerado, ainda dá se a soma das peças menores alcança o pedido (cada degrau vale o dobro).
  const alcanca = (e, p) => { const l = linhaDe(e, p.k), t = l.itens.indexOf(p.k); return e.casas.reduce((a, k) => { const i = k ? l.itens.indexOf(k) : -1; return a + (i >= 0 && i <= t ? 2 ** i : 0); }, 0) >= 2 ** t; };
  // Só três pedidos aparecem por vez; entregou um, entra o próximo.
  const visiveis = e => e.pedidos.flatMap((p, i) => p.feito ? [] : [i]).slice(0, 3);
  function confereFim(e) {
    if (e.pedidos.every(p => p.feito)) e.fim = 'tudo';
    else if (e.folego <= 0 && !visiveis(e).some(i => alcanca(e, e.pedidos[i]))) e.fim = 'folego';
  }

  // Cada ação devolve null quando não vale, ou o que aconteceu (a tela usa isso pra animar).
  function gera(e, i) {
    const l = e.correntes[i], para = vazia(e);
    if (e.fim || !l || para < 0 || e.folego <= 0) return null;
    const k = l.itens[l.itens.length > 2 && sorte(e) < .15 ? 1 : 0];
    e.casas[para] = k; e.folego--; e.jogadas++; confereFim(e);
    return { t: 'gera', i, para, k };
  }
  function junta(e, de, para) {
    const k = e.casas[de];
    if (e.fim || !k || de === para || e.casas[para] !== k) return null;
    const vira = proximo(e, k);
    e.casas[de] = null; e.casas[para] = vira; e.jogadas++;
    // Duas peças do topo somem e devolvem um pouco de fôlego: nunca sobra peça presa.
    if (!vira) e.folego = Math.min(e.folegoMax, e.folego + 2);
    confereFim(e);
    return { t: 'junta', de, para, k, vira };
  }
  function move(e, de, para) {
    if (e.fim || !e.casas[de] || e.casas[para] !== null) return null;
    e.casas[para] = e.casas[de]; e.casas[de] = null;
    return { t: 'move', de, para };
  }
  function entrega(e, i, casa) {
    const p = e.pedidos[i];
    if (casa === undefined && p) casa = e.casas.indexOf(p.k);
    if (e.fim || !visiveis(e).includes(i) || casa < 0 || e.casas[casa] !== p.k) return null;
    e.casas[casa] = null; p.feito = true; e.jogadas++; confereFim(e);
    return { t: 'entrega', i, casa, k: p.k };
  }

  // O que ele faria agora, sem fazer: a tela mostra a mão indo antes.
  function pensa(e) {
    if (e.fim) return null;
    const na = visiveis(e), pronto = na.find(i => e.casas.includes(e.pedidos[i].k));
    if (pronto !== undefined) return { t: 'entrega', i: pronto };
    // Burrada só de vez em quando, e só com fôlego sobrando: nunca faz ele perder a mesa.
    if (e.jogadas - e.erro > 9 && sorte(e) < .14) {
      const cheias = e.casas.flatMap((k, i) => k ? [i] : []), a = cheias[inteiro(e, cheias.length)], b = cheias.find(i => e.casas[i] !== e.casas[a]);
      if (b !== undefined) { e.erro = e.jogadas; return { t: 'erro', de: a, para: b }; }
    }
    // Uma linha por vez, somando as peças: sempre a do primeiro pedido que falta.
    const p = na.map(i => e.pedidos[i]).find(q => e.folego > 0 || alcanca(e, q)), l = p && linhaDe(e, p.k);
    if (l) {
      const [par] = pares(e, k => { const i = l.itens.indexOf(k); return i >= 0 && i < l.itens.indexOf(p.k); });
      if (par) return { t: 'junta', de: par[0], para: par[1] };
      if (e.folego > 0 && vazia(e) >= 0) return { t: 'gera', i: e.correntes.indexOf(l) };
    }
    const [par] = pares(e);
    return par ? { t: 'junta', de: par[0], para: par[1] } : null;
  }
  const faz = (e, j) => !j ? null : j.t === 'entrega' ? entrega(e, j.i) : j.t === 'gera' ? gera(e, j.i) : j.t === 'junta' ? junta(e, j.de, j.para) : j;
  const jogaSozinho = e => faz(e, pensa(e));

  /* Prêmios: nenhum dá experiência, ponto, receita nem peça de tecnologia. */
  const quantoMaterial = nivel => 5 + Math.floor(nivel / 20);
  const ANIMO = 8, ANIMO_TETO = 75;
  // Tira até 3 do material mais pedido, nunca zera.
  function descontaReceita(c) {
    const [k, n] = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
    return n < 2 ? { ...c } : { ...c, [k]: n - Math.max(1, Math.min(3, Math.round(n * .2))) };
  }
  const duraMais = golpes => golpes + Math.min(40, Math.round(golpes * .2));
  const comAnimo = feliz => Math.max(feliz, Math.min(ANIMO_TETO, feliz + ANIMO));

  function recompensas(e) {
    const r = [], mat = {};
    e.pedidos.forEach((p, i) => {
      if (!p.feito) return;
      if (p.premio === 'material') { const m = ['madeira', 'pedra', 'fibra'][(e.progresso.mesas + i) % 3]; mat[m] = (mat[m] || 0) + quantoMaterial(e.nivel); }
      if (p.premio === 'animo') r.push({ t: 'animo', n: ANIMO, teto: ANIMO_TETO });
      if (p.premio === 'desconto' || p.premio === 'dura') r.push({ t: p.premio });
    });
    if (Object.keys(mat).length) r.unshift({ t: 'material', itens: mat });
    const fichas = [...new Set(e.pedidos.filter(p => p.feito && !e.progresso.fichas.includes(p.k)).map(p => p.k))];
    fichas.forEach(k => r.push({ t: 'ficha', k }));
    if (e.valendo && e.fim === 'tudo' && (e.progresso.mesas + 1) % ENFEITE_CADA === 0) {
      const k = e.pedidos.map(p => p.k).reverse().find(x => !e.progresso.enfeites.includes(x));
      if (k) r.push({ t: 'enfeite', k });
    }
    return r;
  }
  // Fecha a mesa uma vez só: devolve os prêmios e anota o progresso.
  function recolhe(e) {
    if (!e.fim || e.pago) return [];
    const r = recompensas(e), p = e.progresso; e.pago = true;
    r.forEach(x => { if (x.t === 'ficha') p.fichas.push(x.k); if (x.t === 'enfeite') p.enfeites.push(x.k); });
    if (e.valendo && e.pedidos.some(q => q.feito)) { p.ultimoDia = e.dia; if (e.fim === 'tudo') p.mesas++; }
    return r;
  }
  // Mesa guardada de versão antiga ou estragada: quem chama começa outra.
  const serve = e => !!e && e.v === 1 && Array.isArray(e.casas) && e.casas.length === CASAS && !e.pago && Array.isArray(e.pedidos) && Array.isArray(e.correntes)
    && e.correntes.every(l => CORRENTES[l.c] && l.itens.every(k => CORRENTES[l.c].includes(k))) && e.pedidos.every(p => linhaDe(e, p.k)) && e.casas.every(k => k === null || linhaDe(e, k)) && !!e.progresso;

  return { CORRENTES, CASAS, JANELA, POR_MESA, DESCANSO, ABRE, ENFEITE_CADA, RITMO, ANIMO, ANIMO_TETO, novo, junta, move, gera, entrega, pensa, faz, jogaSozinho, recompensas, recolhe, serve, proximo, altura, linhaDe, alcanca, visiveis, pares, liberados, disponiveis, nome, nv, quantoMaterial, descontaReceita, duraMais, comAnimo, progressoNovo };
})();
