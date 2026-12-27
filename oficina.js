// Close da oficina: a câmera entra na bancada e o objeto toma forma nas mãos dele.
const Oficina = (() => {
  // Aumenta a arte sem deixar quadradão: cada passo dobra o tamanho arredondando os cantos.
  function dobra(p, w, h) {
    const o = new Uint32Array(w * h * 4), v = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : p[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const e = v(x, y), a = v(x, y - 1), b = v(x + 1, y), c = v(x - 1, y), d = v(x, y + 1), i = (y * 2) * w * 2 + x * 2;
      o[i] = c === a && c !== d && a !== b ? a : e; o[i + 1] = a === b && a !== c && b !== d ? b : e;
      o[i + w * 2] = d === c && d !== b && c !== a ? c : e; o[i + w * 2 + 1] = b === d && b !== a && d !== c ? d : e;
    }
    return o;
  }
  function grande(img, lado) {
    let w = img.width, h = img.height, p = new Uint32Array(img.getContext('2d').getImageData(0, 0, w, h).data.buffer);
    while (Math.max(w, h) * 2 <= lado) { p = dobra(p, w, h); w *= 2; h *= 2; }
    return { p, w, h };
  }
  const arte = k => ICONES[k] || [].concat(OBJ[k])[0];
  const BRUTO = { madeira: [138, 90, 54], pedra: [142, 150, 156], fibra: [150, 176, 80], corda: [211, 168, 69], lasca: [170, 185, 192], couro: [154, 96, 48], couroC: [154, 96, 48], sal: [220, 236, 244], cobre: [90, 160, 120], cobreB: [216, 116, 60], bronze: [230, 181, 46], minerio: [150, 96, 78], fruta: [206, 70, 70], peixe: [127, 169, 189], carne: [207, 74, 85], argila: [170, 100, 70], algodao: [214, 190, 128], pano: [230, 222, 200], bambu: [156, 191, 74], tabua: [192, 140, 88], mandioca: [150, 104, 72], farinha: [241, 231, 207] };
  const MODO = { rodaE: 'empilha', rodaC: 'tranca', farofa: 'mexe', mariscada: 'mexe', roupa: 'tranca', cabaca: 'lixa', armadilha: 'tranca', filtro: 'tranca', arco: 'tranca', lanca: 'tranca', lancaA: 'tranca', camaA: 'tranca', fogueira: 'esfrega', horta: 'cava', fornoBarro: 'empilha', fornoMetal: 'empilha', galpaoChao: 'cava', soro: 'mexe', elixir: 'mexe', caldo: 'mexe', carvao: 'mexe', cobreB: 'mexe', bronze: 'mexe', corda: 'tranca', lancaG: 'tranca', roupaC: 'tranca', tocha: 'tranca', fole: 'tranca', panela: 'molda', sal: 'mexe', carneD: 'fogo', cavadeira: 'lixa', machadoP: 'lixa', picaretaP: 'lixa', canoa: 'lixa', enxada: 'tranca', tear: 'tranca', pano: 'tranca', facaB: 'lixa', lancaB: 'tranca', espada: 'lixa', arpao: 'tranca', flauta: 'lixa', mochila: 'tranca', bota: 'tranca', tabua: 'lixa', serra: 'lixa' }, NO_FORNO = new Set(['carvao', 'cobreB', 'bronze']), CHAO = new Set(['cabana', 'defumador', 'abrigo', 'fogueira', 'horta', 'bau', 'fornoBarro', 'fornoMetal', 'bancada', 'armadilha', 'filtro', 'canoa', 'tear', 'carroca']);
  const modo = k => ['fogueira', 'fornoBarro', 'fornoMetal'].includes(RECEITAS[k].onde) && !MODO[k] ? 'fogo' : MODO[k] || 'martelo', quente = m => m === 'fogo' || m === 'mexe';
  // O gesto dele no mapa sai daqui também, pra nunca discordar do close.
  const GESTO = { martelo: 'martelar', tranca: 'tecer', mexe: 'mexer', fogo: 'assar', esfrega: 'esfregar', cava: 'cavar', empilha: 'empilhar', molda: 'tecer', lixa: 'raspar' };
  const golpes = k => OBRAS[k] ? 30 : RECEITAS[k].repete ? 5 : 9;
  const ruido = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

  // Peça em cada fase: f vai de 0 (material bruto) a 1 (pronta).
  let guarda = {};
  function peca(k, f) {
    const chave = k + Math.round(f * 100);
    if (guarda[chave]) return guarda[chave];
    if (guarda.k !== k) guarda = { k };
    const B = 5, { p, w, h } = grande(arte(k), 84), W = w + B * 2, H = h + B * 2, c = criaTela(W, H), g = c.getContext('2d'), d = g.createImageData(W, H), out = new Uint32Array(d.data.buffer);
    const cheio = (x, y) => x >= 0 && y >= 0 && x < w && y < h && p[y * w + x] >>> 24 > 100;
    const mat = BRUTO[{ arco: 'madeira', lanca: 'madeira', lancaG: 'madeira', camaA: 'madeira' }[k]] || BRUTO[Object.keys(RECEITAS[k].c).filter(r => BRUTO[r]).sort((a, b) => RECEITAS[k].c[b] - RECEITAS[k].c[a])[0]] || BRUTO.madeira, assa = quente(modo(k));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const px = x - B, py = y - B, dentro = cheio(px, py);
      // A forma aparece por pedaços, do cabo pra ponta, e não numa linha reta.
      const pronto = f >= 1 || (x / W * .4 + (1 - y / H) * .25 + ruido(x >> 2, y >> 2) * .35) < f;
      if (pronto || assa && !dentro) { if (dentro) out[y * W + x] = p[py * w + px]; continue; }
      if (!dentro) {
        let perto = 9; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (cheio(px + i, py + j)) perto = Math.min(perto, Math.hypot(i, j));
        if (perto > 2.6 + ruido(x >> 1, y >> 1) * 1.8) continue;
      }
      const s = .72 + ruido(x >> 1, y >> 1) * .34 + (y < H / 2 ? .08 : -.06), q = dentro ? p[py * w + px] : 0, m = dentro ? .72 : 1;
      const cor = [0, 8, 16].map((b, i) => Math.min(255, Math.round((mat[i] * m + (q >>> b & 255) * (1 - m)) * s)));
      out[y * W + x] = (255 << 24 | cor[2] << 16 | cor[1] << 8 | cor[0]) >>> 0;
    }
    g.putImageData(d, 0, 0);
    return guarda[chave] = c;
  }

  const giro = t => calmo.matches ? 0 : Math.sin(t * 2.4) * 3;
  const maos = criaTela(1, 1), sombra = criaTela(1, 1);
  let alvoObra = null, olho = { x: 90, y: 180 }, farpas = [], tremor = 0, ultimo = -1, clarao = 0;
  function bate(m, cx, cy, k) {
    const cor = `rgb(${BRUTO[Object.keys(RECEITAS[k].c).find(r => BRUTO[r])] || BRUTO.madeira})`;
    if (m === 'martelo' || m === 'cava') { SOM.bate(); if (!calmo.matches) tremor = .12; }
    else bip(quente(m) ? [140 + Math.random() * 60, 0, .1, 'sawtooth', .025] : [520 + Math.random() * 160, 0, .05, 'sine', .04]);
    if (calmo.matches) return;
    for (let i = 0; i < (m === 'martelo' || m === 'cava' ? 12 : 5); i++) farpas.push({ x: cx + (Math.random() - .5) * 24, y: cy + (Math.random() - .5) * 14, vx: (Math.random() - .5) * 130, vy: -40 - Math.random() * 70, v: .6, cor: i % 3 ? cor : '#ffd45c' });
  }

  function fundo(m, k, w, h, cy, t) {
    const r = (x, y, a, b, cor) => { ctx.fillStyle = cor; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(a), Math.ceil(b)); };
    if (quente(m)) {
      r(0, 0, w, h, '#2b1a22');
      for (let i = 0; i < w; i += 4) { const a = 34 + Math.sin(t * 7 + i * .5) * 9 + Math.sin(t * 11 + i * .23) * 10 - Math.abs(i - w / 2) * .28 - (m === 'fogo' ? 22 : 0); [['#a8321f', 1.25], ['#e8622a', 1], ['#ffb03a', .66], ['#ffe58a', .32]].forEach(([c, q]) => a > 0 && r(i, cy + 58 - a * q, 4, a * q, c)); }
      if (m === 'fogo') { const b = giro(t); for (let i = -76; i < 76; i++) { r(w / 2 + i, cy + 2 - b * i / 74, 1, 5, '#8a5a33'); r(w / 2 + i, cy + 2 - b * i / 74, 1, 1, '#c98a4a'); } }
      else { r(w / 2 - 44, cy + 34, 88, 9, '#647178'); r(w / 2 - 44, cy + 34, 88, 3, '#aab6bd'); }
      for (let i = -3; i < 4; i++) { r(w / 2 + i * 22 - 14, cy + 56 + (i & 1) * 3, 28, 8, '#5a3325'); r(w / 2 + i * 22 - 14, cy + 56 + (i & 1) * 3, 28, 2, '#8a5a33'); }
      for (let y = cy + 66; y < h; y += 6) for (let x = 0; x < w; x += 6) r(x, y, 6, 6, ruido(x, y) > .5 ? '#3a2430' : '#33202a');
      // Fornalha é fogo fechado: parede de pedra com a boca em arco.
      if (NO_FORNO.has(k)) for (let j = 0, y = 0; y < h; y += 14, j++) for (let x = j % 2 ? -12 : 0; x < w; x += 24) {
        const mx = x + 12 - w / 2, my = y + 7 - (cy + 14); if (my < 52 && Math.abs(mx) < 82 && (my > 0 || Math.hypot(mx / 82, my / 78) < 1)) continue;
        const n = ruido(x, y); r(x, y, 24, 14, '#3b3f49'); r(x + 1, y + 1, 22, 12, n > .5 ? '#8f9c9f' : '#7d8890'); r(x + 1, y + 1, 22, 2, '#aab6bd');
      }
      return;
    }
    if (CHAO.has(k)) {
      for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) { const n = ruido(x, y), terra = Math.hypot((x - w / 2) / 92, (y - cy - 8) / 58) + n * .16 < 1; r(x, y, 6, 6, terra ? (n > .5 ? '#a8794c' : '#9c6f45') : n > .6 ? '#7cb355' : '#72a94d'); }
      return;
    }
    r(0, 0, w, h, '#5f9a45');
    const topo = cy - 58; r(0, topo - 3, w, 3, '#4b2c22');
    for (let i = 0, y = topo; y < h; y += 21, i++) {
      r(0, y, w, 20, i % 2 ? '#b98352' : '#c28c59'); r(0, y, w, 1, '#dba869'); r(0, y + 20, w, 1, '#6d4229');
      for (let j = 0; j < 9; j++) r(ruido(j, i) * w, y + 3 + ruido(i, j) * 14, 10 + ruido(j + 5, i) * 26, 1, '#a06f45');
      r((ruido(i, 9) * .8 + .1) * w, y, 1, 20, '#6d4229');
    }
  }

  // Mãos vistas de cima do ombro dele. Contorno feito com a silhueta das próprias mãos.
  function pintaMaos(m, w, h, cx, cy, fase, t) {
    for (const c of [maos, sombra]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = maos.getContext('2d'), s = sombra.getContext('2d'); g.clearRect(0, 0, w, h);
    const r = (x, y, a, b, cor) => { g.fillStyle = cor; g.fillRect(Math.round(x), Math.round(y), a, b); };
    const linha = (x0, y0, x1, y1, e, cor) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n - e / 2, y0 + (y1 - y0) * i / n - e / 2, e, e, cor); };
    const braco = (ox, x, y) => { linha(ox, h + 12, x, y + 8, 19, PELE_S); linha(ox - 2, h + 12, x - 2, y + 7, 14, PELE); linha(ox - 6, h + 12, x - 6, y + 8, 3, PELE_L); };
    // lado: 1 = dedão pra direita (mão esquerda), -1 = mão direita
    const mao = (x, y, lado) => {
      r(x - 11, y - 9, 22, 19, PELE); r(x - 9, y - 12, 18, 4, PELE); r(x - 11, y + 7, 22, 3, PELE_S);
      for (let i = 0; i < 4; i++) { r(x - 10 + i * 5, y - 12, 4, 9, PELE_L); r(x - 6 + i * 5, y - 11, 1, 9, PELE_S); }
      r(x + lado * 12 - 4, y - 5, 8, 6, PELE); r(x + lado * 15 - 3, y - 8, 6, 6, PELE_L);
    };
    if (m === 'martelo' || m === 'cava') {
      const e = Math.sin(t * 2) * 1;
      braco(cx - 74, cx - 45, cy + 32 + e); mao(cx - 45, cy + 30 + e, 1);
      // Sobe devagar e desce de uma vez: a pancada cai no fim da fase.
      const alto = calmo.matches ? .5 : fase < .7 ? Math.sin(fase / .7 * Math.PI / 2) : 1 - ((fase - .7) / .3) ** 2;
      const mx = cx + 48 + alto * 12, my = cy + 34 - alto * 30, ang = -2.62 + alto * 1.15, fx = mx + Math.cos(ang) * 46, fy = my + Math.sin(ang) * 46;
      // Pedra na mão. Martelo de cabo não existe: ele nunca fabricou um.
      if (m === 'martelo') { const a = mx + Math.cos(ang) * 30, b = my + Math.sin(ang) * 30; braco(cx + 82, a, b); r(fx - 15, fy - 11, 30, 23, CONTORNO_CSS); r(fx - 13, fy - 9, 26, 19, '#7d8890'); r(fx - 13, fy - 9, 26, 5, '#c3cbc9'); r(fx + 7, fy - 4, 6, 14, '#647178'); mao(a, b, -1); return fecha(); }
      braco(cx + 82, mx, my);
      linha(mx - Math.cos(ang) * 34, my - Math.sin(ang) * 34, fx, fy, 6, '#8a5a33'); linha(mx, my - 1, fx, fy - 1, 2, '#c98a4a');
      for (let i = 0; i < 16; i++) linha(fx + Math.cos(ang) * i, fy + Math.sin(ang) * i, fx + Math.cos(ang) * i, fy + Math.sin(ang) * i, 11 - i * .5, i < 3 ? '#c3cf5d' : i % 5 ? '#8f9c9f' : '#c3cbc9');
      mao(mx, my, -1);
    } else if (m === 'tranca') {
      const a = calmo.matches ? 0 : Math.sin(fase * Math.PI * 2), x1 = cx - 42 + a * 9, x2 = cx + 42 + a * 9, y1 = cy + 24 - a * 9, y2 = cy + 24 + a * 9;
      for (let i = 0; i < 3; i++) { linha(x1, y1 - 8, cx - 12 + i * 5, cy - 6 + i * 5, 2, i % 2 ? '#c3cf5d' : '#8faf45'); linha(x2, y2 - 8, cx + 12 - i * 5, cy - 6 + i * 5, 2, i % 2 ? '#a5c464' : '#c3cf5d'); }
      braco(cx - 78, x1, y1); mao(x1, y1, 1); braco(cx + 78, x2, y2); mao(x2, y2, -1);
    } else if (m === 'molda') {
      // As duas mãos abraçam o barro e sobem alisando.
      const a = calmo.matches ? 0 : Math.sin(fase * Math.PI * 2), x = 36 + a * 4, y = cy + 6 - a * 14;
      braco(cx - 84, cx - x, y); mao(cx - x, y, 1); braco(cx + 84, cx + x, y); mao(cx + x, y, -1);
    } else if (m === 'lixa') {
      // Uma mão segura; a outra vai e volta com a pedra de esfregar.
      const a = calmo.matches ? 0 : Math.sin(t * 7) * 20, x = cx + 12 + a, y = cy - 6 - a * .35;
      braco(cx - 84, cx - 40, cy + 24); mao(cx - 40, cy + 21, 1);
      r(x - 12, y - 4, 24, 12, '#647178'); r(x - 11, y - 5, 21, 9, '#aab6bd'); braco(cx + 86, x + 4, y - 8); mao(x + 4, y - 8, -1);
    } else if (m === 'esfrega') {
      // Palma contra palma: a vareta roda e as mãos vão descendo por ela.
      const a = calmo.matches ? 0 : Math.sin(t * 16) * 7, y = cy - 34 + (calmo.matches ? .4 : fase) * 34;
      linha(cx, cy - 74, cx, cy + 6, 6, '#8a5a33'); linha(cx - 1 + (a > 0 ? 1 : -1), cy - 74, cx - 1 + (a > 0 ? 1 : -1), cy + 4, 2, '#c98a4a');
      braco(cx - 84, cx - 13, y + a); mao(cx - 13, y + a, 1); braco(cx + 84, cx + 13, y - a); mao(cx + 13, y - a, -1);
      for (let i = 0; i < 5; i++) { const q = (t * .7 + i / 5) % 1; r(cx - 3 + Math.sin(q * 9 + i) * 7, cy + 2 - q * 44, 5 - q * 3, 5 - q * 3, q < .2 ? '#ff9b3d' : '#dfe5e6'); }
    } else if (m === 'empilha') {
      // Traz a pedra, assenta e aperta.
      const q = calmo.matches ? .5 : fase, y = cy + 34 - Math.sin(q * Math.PI) * 40, x = cx + 30 - Math.min(1, q * 1.5) * 26;
      if (q < .75) { r(x - 15, y - 24, 32, 19, '#647178'); r(x - 13, y - 25, 28, 17, '#8f9c9f'); r(x - 12, y - 25, 24, 4, '#c3cbc9'); }
      braco(cx - 78, x - 24, y - 8); mao(x - 24, y - 8, 1); braco(cx + 82, x + 26, y - 8); mao(x + 26, y - 8, -1);
    } else if (m === 'fogo') {
      const b = giro(t);
      braco(cx - 92, cx - 66, cy + 8 + b); mao(cx - 66, cy + 5 + b, 1); braco(cx + 92, cx + 66, cy + 8 - b); mao(cx + 66, cy + 5 - b, -1);
    } else {
      // Uma mão segura firme, a outra mexe com a vareta.
      const a = calmo.matches ? 0 : fase * Math.PI * 2, x = cx + 34 + Math.cos(a) * 9, y = cy - 34 + Math.sin(a) * 4;
      braco(cx - 86, cx - 50, cy + 24); mao(cx - 50, cy + 21, 1);
      linha(x, y, cx + Math.cos(a) * 11, cy + 2 + Math.sin(a) * 4, 4, '#8a5a33'); braco(cx + 86, x, y); mao(x, y, -1);
    }
    fecha();
    function fecha() {
    s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, w, h); s.drawImage(maos, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = CONTORNO_CSS; s.fillRect(0, 0, w, h);
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ctx.drawImage(sombra, x, y);
    ctx.drawImage(maos, 0, 0);
    }
  }

  /* Obra grande: base, vigas em pé, travessas, paredes tábua por tábua e o telhado de baixo pra cima.
     Serve pra qualquer casa: lê o contorno da própria arte. telhado = quanto da altura é telhado. */
  const OBRAS = { cabana: { img: () => OBJ.cabana, telhado: .56 }, defumador: { img: () => OBJ.defumador[0], telhado: .46 }, galpao: { img: () => OBJ.galpao, telhado: .72 } };
  const obras = {};
  function planta(k) {
    if (obras[k]) return obras[k];
    const O = OBRAS[k], g = grande(O.img(), 200), c = criaTela(g.w, g.h), x = c.getContext('2d'), d = x.createImageData(g.w, g.h);
    new Uint32Array(d.data.buffer).set(g.p); x.putImageData(d, 0, 0);
    const lin = []; for (let y = 0; y < g.h; y++) { let a = -1, b = -1; for (let i = 0; i < g.w; i++) if (g.p[y * g.w + i] >>> 24 > 100) { if (a < 0) a = i; b = i; } lin.push([a, b]); }
    const topo = lin.findIndex(l => l[0] >= 0), pe = g.h - 1 - [...lin].reverse().findIndex(l => l[0] >= 0), beiral = Math.round(topo + (pe - topo) * O.telhado), m = lin[Math.min(pe, beiral + 6)];
    return obras[k] = { c, w: g.w, h: g.h, lin, topo, pe, beiral, esq: m[0] + 4, dir: m[1] - 4 };
  }
  const entre = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a))), solta1 = v => calmo.matches ? 1 : 1 - (1 - v) ** 3;
  function pintaObra(T, w, h, cx, cyLivre) {
    const A = planta(T.k), p = Math.min(1, T.p / .93), chao = Math.round(Math.min(h - 34, cyLivre + 62)), x0 = Math.round(cx - A.w / 2), y0 = chao - A.pe, t = relogio;
    const r = (x, y, a, b, cor) => { ctx.fillStyle = cor; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(a), Math.ceil(b)); };
    const viga = (x, y, x1, y1, e) => { const n = Math.max(Math.abs(x1 - x), Math.abs(y1 - y), 1); for (const [q, cor] of [[e + 2, CONTORNO_CSS], [e, '#8a5a33'], [Math.max(1, e - 3), '#b98350']]) for (let i = 0; i <= n; i++) r(x + (x1 - x) * i / n - q / 2, y + (y1 - y) * i / n - q / 2, q, q, cor); };
    // Céu do dia passando rápido: obra grande leva tempo.
    const ceu = noite() ? ['#16204a', '#24346a'] : ['#8fd0e6', '#bfe6ec'];
    r(0, 0, w, h, ceu[0]); r(0, chao - 70, w, h, ceu[1]);
    for (let i = 0; i < 4; i++) { const nx = (i * 71 + p * (190 + i * 40)) % (w + 60) - 50, ny = chao - 178 + i * 21; r(nx, ny, 42, 8, noite() ? '#35467c' : '#fff'); r(nx + 9, ny - 6, 22, 7, noite() ? '#35467c' : '#fff'); }
    for (let i = 0; i < 9; i++) { const ax = i * 27 - 12, alt = 34 + ruido(i, 3) * 26; for (let j = 0; j < alt; j += 4) r(ax + 10 - j / alt * -8, chao - 14 - j, Math.max(4, 30 - j / alt * 22), 4, j & 4 ? '#4f8f45' : '#467f3f'); }
    for (let y = chao - 12; y < h; y += 6) for (let x = 0; x < w; x += 6) { const n = ruido(x, y); r(x, y, 6, 6, Math.abs(x - cx) < A.w / 2 + 8 + n * 14 && y < chao + 14 ? (n > .5 ? '#a8794c' : '#9c6f45') : n > .6 ? '#7cb355' : '#72a94d'); }
    // 1. Base de pedras.
    const nb = 9, base = entre(p, 0, .1) * nb;
    for (let i = 0; i < nb; i++) if (i < base) { const bx = x0 + A.esq - 6 + i * (A.dir - A.esq + 4) / (nb - 1) - 6, q = solta1(Math.min(1, base - i)); r(bx, chao - 5 - (1 - q) * 26, 14, 9, CONTORNO_CSS); r(bx + 1, chao - 4 - (1 - q) * 26, 12, 7, '#9aa6a8'); r(bx + 1, chao - 4 - (1 - q) * 26, 12, 2, '#c3cbc9'); }
    // 2. Vigas: cada esteio sai do chão deitado e é erguido.
    const px = [0, .33, .67, 1].map(q => x0 + A.esq + (A.dir - A.esq) * q), topoY = y0 + A.beiral, alto = chao - topoY, meio = x0 + (A.lin[A.topo][0] + A.lin[A.topo][1]) / 2, cume = y0 + A.topo + 5;
    const parede = entre(p, .4, .68), telha = entre(p, .7, .95);
    if (p > .1) px.forEach((x, i) => { const q = solta1(entre(p, .1 + i * .04, .16 + i * .04)); if (q) { const a = q * Math.PI / 2; viga(x, chao - 3, x + Math.cos(a) * alto, chao - 3 - Math.sin(a) * alto, 5); } });
    const trav = solta1(entre(p, .27, .31)); if (trav) viga(px[0] - 4, topoY - (1 - trav) * 50, px[3] + 4, topoY - (1 - trav) * 50, 5);
    // Tesouras do telhado.
    const [ea, eb] = [x0 + A.lin[A.beiral - 3][0] + 7, x0 + A.lin[A.beiral - 3][1] - 7], cai = [solta1(entre(p, .31, .34)), solta1(entre(p, .34, .37))];
    if (cai[0]) viga(ea, topoY - 2, ea + (meio - ea) * cai[0], topoY - 2 + (cume - topoY) * cai[0], 4); if (cai[1]) viga(eb, topoY - 2, eb + (meio - eb) * cai[1], topoY - 2 + (cume - topoY) * cai[1], 4);
    const pend = solta1(entre(p, .37, .4)); if (pend) viga(meio, topoY - 2, meio, topoY - 2 + (cume - topoY) * pend, 4);
    // 3 e 4. A arte pronta entra em faixas: a da vez chega de lado (parede) ou de cima (telhado).
    const faixas = (de, ate, passo, f, lado) => {
      const n = Math.ceil((ate - de) / passo), q = f * n;
      for (let i = 0; i < n && i < q; i++) { const y = Math.max(de, ate - (i + 1) * passo), alt = ate - i * passo - y, v = 1 - solta1(Math.min(1, (q - i) * 1.4)); ctx.drawImage(A.c, 0, y, A.w, alt, x0 + Math.round(lado ? v * (i % 2 ? 1 : -1) * 70 : 0), y0 + y - Math.round(lado ? 0 : v * 44), A.w, alt); }
      return q;
    };
    const passo = 10, linhaP = faixas(A.beiral, A.pe + 1, passo, parede, true); faixas(A.topo, A.beiral, 8, telha, false);
    if (p >= .95) ctx.drawImage(A.c, x0, y0);
    // Onde ele está trabalhando agora.
    let tx, ty, escada = false, vira = 'dir';
    if (p < .1) tx = x0 + A.esq - 14 + base / nb * (A.dir - A.esq), ty = chao + 6;
    else if (p < .27) tx = px[Math.min(3, Math.floor((p - .1) / .0425))] - 20, ty = chao + 6;
    else if (p < .4 || p >= .7 && p < .95) { escada = true; tx = eb + 6; ty = p < .4 ? topoY + 26 : topoY + 26 - telha * (topoY - cume) * .7; vira = 'esq'; }
    else if (p < .95) { const v = Math.floor(linhaP) % 2; tx = v ? px[3] + 16 : px[0] - 16; ty = chao + 6; vira = v ? 'esq' : 'dir'; }
    else tx = x0 + A.esq - 26, ty = chao + 10;
    tx = Math.max(16, Math.min(w - 16, tx));
    if (escada) { for (const b of [-7, 6]) { r(tx + b - 1, topoY - 34, 4, chao + 6 - topoY + 34, CONTORNO_CSS); r(tx + b, topoY - 33, 2, chao + 5 - topoY + 33, '#c08c58'); } for (let y = chao; y > topoY - 32; y -= 9) r(tx - 6, y, 13, 2, '#a06f45'); }
    const feliz = p >= .95, pose = feliz ? 'feliz' : 'martelar', P = POSES[pose], q = quadroHeroi(pose, Math.floor(t * P.v) % P.q, feliz ? 'baixo' : vira, vesteDele(), feliz ? null : 'martelo');
    ctx.drawImage(q, Math.round(tx - q.width / 2), Math.round(ty - q.height + 2));
    if (feliz) { ctx.fillStyle = '#ffe58a'; for (let i = 0; i < 16; i++) { const g = i * Math.PI / 8 + (calmo.matches ? 0 : t * .6); for (let d = 88; d < 104; d += 5) ctx.fillRect(Math.round(cx + Math.cos(g) * d), Math.round(chao - A.pe / 2 + Math.sin(g) * d * .8), 2, 2); } }
    return { x: tx + (vira === 'dir' ? 14 : -14), y: ty - 22, chao, alto: A.pe };
  }

  let mostra = 0, atual = null;
  return {
    OBRAS,
    dura: (k, repetida) => OBRAS[k] ? 17 : RECEITAS[k].repete ? (repetida ? 2 : 3.4) : POLIDAS.has(k) && viu('areia_riacho') ? 3.6 : 6, modo, gesto: k => GESTO[modo(k)],
    get aberto() { return mostra; },
    // tf = tarefa em andamento (ou nada, e a câmera volta). Devolve quanto da tela o close ocupa.
    pinta(dt, trabalho, w, h, hx, hy, cyLivre) {
      if (trabalho) { if (!atual || atual.k !== trabalho.k) { ultimo = -1; farpas = []; } atual = trabalho; }
      mostra = Math.max(0, Math.min(1, mostra + dt * (trabalho ? 1.9 : -2.6)));
      if (!mostra) { atual = null; ultimo = -1; return 0; }
      if (!atual) return 0;
      const m = modo(atual.k), G = golpes(atual.k), z = calmo.matches ? 1 : 1 + mostra * mostra * 1.8;
      // Primeira metade: a câmera chega perto. Segunda metade: a cena da bancada aparece.
      if (z > 1) { const lw = w / z, lh = h / z, sx = Math.max(0, Math.min(w - lw, hx - lw * hx / w)), sy = Math.max(0, Math.min(h - lh, hy - 10 - lh * hy / h)); const c = sombra; c.width = w; c.height = h; c.getContext('2d').drawImage(ctx.canvas, 0, 0); ctx.drawImage(c, sx, sy, lw, lh, 0, 0, w, h); }
      const a = Math.max(0, mostra * 2 - 1); if (!a) return mostra;
      const cx = Math.round(w / 2 + (hx - w / 2) * .6), cy = Math.round(cyLivre), n = Math.min(1, atual.p / .84) * G, feitos = Math.floor(n + 1e-6), t = relogio;
      if (feitos !== ultimo) { if (ultimo >= 0 && feitos > ultimo) bate(m, alvoObra && OBRAS[atual.k] ? alvoObra.x : cx, alvoObra && OBRAS[atual.k] ? alvoObra.y : cy, atual.k); ultimo = feitos; }
      tremor = Math.max(0, tremor - dt);
      if (OBRAS[atual.k]) {
        ctx.save(); ctx.globalAlpha = a;
        alvoObra = pintaObra(atual, w, h, Math.round(hx), cy);
        for (const f of farpas = farpas.filter(f => (f.v -= dt) > 0)) { f.vy += 260 * dt; f.x += f.vx * dt; f.y += f.vy * dt; ctx.fillStyle = f.cor; ctx.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }
        // A câmera trabalha junto: fica perto de onde ele está e abre no fim pra mostrar a casa inteira.
        const q = calmo.matches ? 0 : Math.min(1, atual.p / .05) * (1 - entre(atual.p, .84, .93)), z2 = 1 + q * .55;
        olho.x += (alvoObra.x - olho.x) * .06; olho.y += (alvoObra.y - 6 - olho.y) * .06;
        if (z2 > 1.01) aproxima(z2, Math.max(0, Math.min(w, olho.x)), Math.max(0, Math.min(h, olho.y)));
        ctx.fillStyle = CONTORNO_CSS; ctx.fillRect(Math.round(hx) - 31, alvoObra.chao + 20, 62, 7); ctx.fillStyle = '#ffd45c'; ctx.fillRect(Math.round(hx) - 30, alvoObra.chao + 21, Math.round(60 * Math.min(1, atual.p / .93)), 5);
        ctx.restore();
        return mostra;
      }
      ctx.save(); ctx.globalAlpha = a; if (tremor) ctx.translate(Math.round((Math.random() - .5) * 3), Math.round(tremor * 16));
      fundo(m, atual.k, w, h, cy, t);
      // O material que ainda falta usar vai sumindo do lado.
      const mats = Object.keys(RECEITAS[atual.k].c).filter(r => ICONES[r]);
      mats.forEach((r, i) => { for (let j = 0; j < Math.min(3, RECEITAS[atual.k].c[r]); j++) if (feitos / G < (3 - j) / 3) ctx.drawImage(ICONES[r], Math.round(cx - 66 + i * 34 + (j % 2) * 9), Math.round(cy - 56 + (j >> 1) * -7 + (j % 2) * 4)); });
      const q = peca(atual.k, atual.conserto ? .6 + .4 * feitos / G : feitos / G), pronto = feitos >= G, pula = pronto && !calmo.matches ? Math.round(Math.abs(Math.sin((atual.p - .84) / .16 * Math.PI)) * 7) : 0;
      if (!quente(m)) { ctx.fillStyle = 'rgba(40,20,20,.28)'; ctx.beginPath(); ctx.ellipse(cx, cy + q.height / 2 - 5, q.width * .46, 7, 0, 0, 7); ctx.fill(); }
      if (pronto) { ctx.fillStyle = '#ffe58a'; for (let i = 0; i < 12; i++) { const g = i * Math.PI / 6 + (calmo.matches ? 0 : t); for (let d = 52; d < 66; d += 4) ctx.fillRect(Math.round(cx + Math.cos(g) * d), Math.round(cy - pula + Math.sin(g) * d), 2, 2); } }
      // Fogo só existe depois da faísca: até lá é tábua, palha e uma brasa crescendo.
      if (m === 'mexe' && !NO_FORNO.has(atual.k) && !pronto) {
        // A panela de barro está lá desde o começo; o que muda é o caldo: água clara, fruta desmanchando, cor de pronto.
        const E = (x, y, a, b, cor) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), a, b, 0, 0, 7); ctx.fill(); }, q = feitos / G, fim = atual.k === 'soro' ? [240, 180, 120] : atual.k === 'caldo' ? [226, 176, 96] : [224, 69, 106], de = [159, 224, 240];
        E(cx, cy + 14, 47, 31, CONTORNO_CSS); E(cx, cy + 13, 46, 30, '#b8683f'); E(cx, cy + 3, 46, 17, '#e0976a'); E(cx, cy + 4, 41, 13, `rgb(${de.map((c, i) => Math.round(c + (fim[i] - c) * q))})`);
        for (let i = 0; i < 6; i++) if (i / 6 >= q - .15) { const g = i * 1.05 + (calmo.matches ? 0 : t * 1.4); ctx.fillStyle = atual.k === 'caldo' ? '#7fa9bd' : '#d8344a'; ctx.fillRect(Math.round(cx + Math.cos(g) * 26) - 3, Math.round(cy + 3 + Math.sin(g) * 7) - 2, 6, 5); }
        for (let i = 0; i < 6; i++) { const g = (t * .6 + i / 6) % 1; ctx.fillStyle = `rgba(255,255,255,${(.7 * (1 - g)).toFixed(2)})`; ctx.fillRect(Math.round(cx - 26 + i * 10 + Math.sin(g * 7 + i) * 4), Math.round(cy - 4 - g * 46), 4, 4); }
      } else if (m === 'esfrega' && !pronto) {
        const R = (x, y, a, b, cor) => { ctx.fillStyle = cor; ctx.fillRect(Math.round(x), Math.round(y), a, b); }, br = 2 + Math.round(feitos / G * 9);
        R(cx - 46, cy + 2, 92, 16, CONTORNO_CSS); R(cx - 45, cy + 3, 90, 14, '#8a5a33'); R(cx - 45, cy + 3, 90, 3, '#c98a4a');
        for (let i = 0; i < 16; i++) R(cx - 30 + i * 4, cy - 4 + (i * 7) % 6, 3, 9, i % 2 ? '#c3cf5d' : '#dba869');
        R(cx - br, cy + 2, br * 2, 6, '#e8622a'); R(cx - br / 2, cy + 3, br, 3, '#ffe58a');
      } else
      ctx.drawImage(q, Math.round(cx - q.width / 2), Math.round(cy - q.height / 2 - pula));
      farpas = farpas.filter(f => (f.v -= dt) > 0); for (const f of farpas) { f.vy += 260 * dt; f.x += f.vx * dt; f.y += f.vy * dt; ctx.fillStyle = f.cor; ctx.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }
      if (!pronto) pintaMaos(m, w, h, cx, cy, n % 1, t);
      if (noite() && !quente(m)) { ctx.fillStyle = 'rgba(12,20,56,.3)'; ctx.fillRect(0, 0, w, h); }
      ctx.fillStyle = CONTORNO_CSS; ctx.fillRect(cx - 31, cy + 64, 62, 7); ctx.fillStyle = '#ffd45c'; ctx.fillRect(cx - 30, cy + 65, Math.round(60 * Math.min(1, atual.p / .84)), 5);
      ctx.restore();
      return mostra;
    },
  };
})();
