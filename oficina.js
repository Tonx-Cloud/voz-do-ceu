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
  const BRUTO = { madeira: [138, 90, 54], pedra: [142, 150, 156], fibra: [150, 176, 80], barra: [96, 140, 172], minerio: [150, 96, 78], fruta: [206, 70, 70], peixe: [127, 169, 189], carne: [207, 74, 85], argila: [170, 100, 70] };
  const MODO = { roupa: 'tranca', cabaca: 'tranca', armadilha: 'tranca', filtro: 'tranca', arco: 'tranca', soro: 'mexe', elixir: 'mexe', barra: 'mexe' }, CHAO = new Set(['cabana', 'fogueira', 'horta', 'bau', 'fornalha', 'bancada', 'armadilha', 'filtro']);
  const modo = k => ['fogueira', 'fornalha'].includes(RECEITAS[k].onde) && !MODO[k] ? 'fogo' : MODO[k] || 'martelo', quente = m => m === 'fogo' || m === 'mexe';
  const golpes = k => RECEITAS[k].repete ? 5 : 9;
  const ruido = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

  // Peça em cada fase: f vai de 0 (material bruto) a 1 (pronta).
  let guarda = {};
  function peca(k, f) {
    const chave = k + Math.round(f * 100);
    if (guarda[chave]) return guarda[chave];
    if (guarda.k !== k) guarda = { k };
    const B = 5, { p, w, h } = grande(arte(k), 84), W = w + B * 2, H = h + B * 2, c = criaTela(W, H), g = c.getContext('2d'), d = g.createImageData(W, H), out = new Uint32Array(d.data.buffer);
    const cheio = (x, y) => x >= 0 && y >= 0 && x < w && y < h && p[y * w + x] >>> 24 > 100;
    const mat = BRUTO[Object.keys(RECEITAS[k].c).filter(r => BRUTO[r]).sort((a, b) => RECEITAS[k].c[b] - RECEITAS[k].c[a])[0]] || BRUTO.madeira, assa = quente(modo(k));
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
  let farpas = [], tremor = 0, ultimo = -1, clarao = 0;
  function bate(m, cx, cy, k) {
    const cor = `rgb(${BRUTO[Object.keys(RECEITAS[k].c).find(r => BRUTO[r])] || BRUTO.madeira})`;
    if (m === 'martelo') { SOM.bate(); if (!calmo.matches) tremor = .12; }
    else bip(quente(m) ? [140 + Math.random() * 60, 0, .1, 'sawtooth', .025] : [520 + Math.random() * 160, 0, .05, 'sine', .04]);
    if (calmo.matches) return;
    for (let i = 0; i < (m === 'martelo' ? 12 : 5); i++) farpas.push({ x: cx + (Math.random() - .5) * 24, y: cy + (Math.random() - .5) * 14, vx: (Math.random() - .5) * 130, vy: -40 - Math.random() * 70, v: .6, cor: i % 3 ? cor : '#ffd45c' });
  }

  function fundo(m, k, w, h, cy, t) {
    const r = (x, y, a, b, cor) => { ctx.fillStyle = cor; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(a), Math.ceil(b)); };
    if (quente(m)) {
      r(0, 0, w, h, '#2b1a22');
      for (let i = 0; i < w; i += 4) { const a = 34 + Math.sin(t * 7 + i * .5) * 9 + Math.sin(t * 11 + i * .23) * 10 - Math.abs(i - w / 2) * .28; [['#a8321f', 1.25], ['#e8622a', 1], ['#ffb03a', .66], ['#ffe58a', .32]].forEach(([c, q]) => a > 0 && r(i, cy + 58 - a * q, 4, a * q, c)); }
      if (m === 'fogo') { const b = giro(t); for (let i = -76; i < 76; i++) { r(w / 2 + i, cy + 2 - b * i / 74, 1, 5, '#8a5a33'); r(w / 2 + i, cy + 2 - b * i / 74, 1, 1, '#c98a4a'); } }
      else { r(w / 2 - 44, cy + 34, 88, 9, '#647178'); r(w / 2 - 44, cy + 34, 88, 3, '#aab6bd'); }
      for (let i = -3; i < 4; i++) { r(w / 2 + i * 22 - 14, cy + 56 + (i & 1) * 3, 28, 8, '#5a3325'); r(w / 2 + i * 22 - 14, cy + 56 + (i & 1) * 3, 28, 2, '#8a5a33'); }
      for (let y = cy + 66; y < h; y += 6) for (let x = 0; x < w; x += 6) r(x, y, 6, 6, ruido(x, y) > .5 ? '#3a2430' : '#33202a');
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
    if (m === 'martelo') {
      const e = Math.sin(t * 2) * 1;
      braco(cx - 74, cx - 45, cy + 32 + e); mao(cx - 45, cy + 30 + e, 1);
      // Sobe devagar e desce de uma vez: a pancada cai no fim da fase.
      const alto = calmo.matches ? .5 : fase < .7 ? Math.sin(fase / .7 * Math.PI / 2) : 1 - ((fase - .7) / .3) ** 2;
      const mx = cx + 48 + alto * 12, my = cy + 34 - alto * 30, ang = -2.62 + alto * 1.15, fx = mx + Math.cos(ang) * 46, fy = my + Math.sin(ang) * 46;
      braco(cx + 82, mx, my);
      linha(mx - Math.cos(ang) * 16, my - Math.sin(ang) * 16, fx, fy, 6, '#8a5a33'); linha(mx, my - 1, fx, fy - 1, 2, '#c98a4a');
      const px = -Math.sin(ang), py = Math.cos(ang); linha(fx - px * 12, fy - py * 12, fx + px * 12, fy + py * 12, 13, '#7d8890'); linha(fx - px * 11, fy - py * 11 - 3, fx + px * 9, fy + py * 9 - 3, 4, '#c3cbc9'); linha(fx - 3, fy - 5, fx + 3, fy + 5, 3, '#c3cf5d');
      mao(mx, my, -1);
    } else if (m === 'tranca') {
      const a = calmo.matches ? 0 : Math.sin(fase * Math.PI * 2), x1 = cx - 42 + a * 9, x2 = cx + 42 + a * 9, y1 = cy + 24 - a * 9, y2 = cy + 24 + a * 9;
      for (let i = 0; i < 3; i++) { linha(x1, y1 - 8, cx - 12 + i * 5, cy - 6 + i * 5, 2, i % 2 ? '#c3cf5d' : '#8faf45'); linha(x2, y2 - 8, cx + 12 - i * 5, cy - 6 + i * 5, 2, i % 2 ? '#a5c464' : '#c3cf5d'); }
      braco(cx - 78, x1, y1); mao(x1, y1, 1); braco(cx + 78, x2, y2); mao(x2, y2, -1);
    } else if (m === 'fogo') {
      const b = giro(t);
      braco(cx - 92, cx - 66, cy + 8 + b); mao(cx - 66, cy + 5 + b, 1); braco(cx + 92, cx + 66, cy + 8 - b); mao(cx + 66, cy + 5 - b, -1);
    } else {
      // Uma mão segura firme, a outra mexe com a vareta.
      const a = calmo.matches ? 0 : fase * Math.PI * 2, x = cx + 34 + Math.cos(a) * 9, y = cy - 8 + Math.sin(a) * 4;
      braco(cx - 86, cx - 50, cy + 24); mao(cx - 50, cy + 21, 1);
      linha(x, y, cx + Math.cos(a) * 9, cy - 20 + Math.sin(a) * 3, 4, '#8a5a33'); braco(cx + 86, x, y); mao(x, y, -1);
    }
    s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, w, h); s.drawImage(maos, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = CONTORNO_CSS; s.fillRect(0, 0, w, h);
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ctx.drawImage(sombra, x, y);
    ctx.drawImage(maos, 0, 0);
  }

  let mostra = 0, atual = null;
  return {
    dura: (k, repetida) => RECEITAS[k].repete ? (repetida ? 2 : 3.4) : 6, modo,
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
      if (feitos !== ultimo) { if (ultimo >= 0 && feitos > ultimo) bate(m, cx, cy, atual.k); ultimo = feitos; }
      tremor = Math.max(0, tremor - dt);
      ctx.save(); ctx.globalAlpha = a; if (tremor) ctx.translate(Math.round((Math.random() - .5) * 3), Math.round(tremor * 16));
      fundo(m, atual.k, w, h, cy, t);
      // O material que ainda falta usar vai sumindo do lado.
      const mats = Object.keys(RECEITAS[atual.k].c).filter(r => ICONES[r] && r !== 'moeda');
      mats.forEach((r, i) => { for (let j = 0; j < Math.min(3, RECEITAS[atual.k].c[r]); j++) if (feitos / G < (3 - j) / 3) ctx.drawImage(ICONES[r], Math.round(cx - 66 + i * 34 + (j % 2) * 9), Math.round(cy - 56 + (j >> 1) * -7 + (j % 2) * 4)); });
      const q = peca(atual.k, feitos / G), pronto = feitos >= G, pula = pronto && !calmo.matches ? Math.round(Math.abs(Math.sin((atual.p - .84) / .16 * Math.PI)) * 7) : 0;
      if (!quente(m)) { ctx.fillStyle = 'rgba(40,20,20,.28)'; ctx.beginPath(); ctx.ellipse(cx, cy + q.height / 2 - 5, q.width * .46, 7, 0, 0, 7); ctx.fill(); }
      if (pronto) { ctx.fillStyle = '#ffe58a'; for (let i = 0; i < 12; i++) { const g = i * Math.PI / 6 + (calmo.matches ? 0 : t); for (let d = 52; d < 66; d += 4) ctx.fillRect(Math.round(cx + Math.cos(g) * d), Math.round(cy - pula + Math.sin(g) * d), 2, 2); } }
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
