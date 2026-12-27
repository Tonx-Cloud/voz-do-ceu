// A câmera das lutas e dos momentos grandes. Um plano por ação; o golpe se prepara, segura e cai; o impacto troca de cor uma vez só.
const CINE = (() => {
  const CL = x => Math.max(0, Math.min(1, x)), q = (t, a, b) => CL((t - a) / (b - a)), sai = p => 1 - (1 - p) ** 3, entra = p => p * p * p, vai = (a, b, p) => a + (b - a) * p, S1 = p => p * p * (3 - 2 * p);
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const TINTA = '#1b1420', CREME = '#fff6e0', Y = 119, PX = 86, estreito = () => vw < 260;
  // A preguiça em duas peças, pra pata poder armar e descer.
  const corpo = brava => desenho(48, 66, ({ r, bola }) => {
    bola(20, 42, 17, 20, PELO); bola(23, 24, 12, 14, PELO); bola(28, 10, 8, 8, PELO); bola(33, 12, 6, 5, FOCINHO); r(37, 11, 2, 2, PRETO);
    if (brava) { r(31, 7, 4, 1, PRETO); r(32, 8, 3, 2, '#fff'); r(33, 8, 1, 2, PRETO); r(32, 15, 7, 4, '#5a1f22'); r(33, 15, 1, 2, '#fdf6e0'); r(37, 15, 1, 2, '#fdf6e0'); } else { r(32, 8, 2, 2, PRETO); r(33, 16, 5, 1, '#5a3a26'); }
    r(8, 57, 10, 7, '#634728'); r(23, 57, 11, 7, '#634728'); r(11, 22, 6, 15, '#634728'); [11, 14].forEach(x => r(x, 37, 1, 4, '#fdf6e0'));
    for (let i = 0; i < 40; i++) r(8 + i * 11 % 26, 18 + i * 7 % 40, 1, 4, i % 2 ? '#a8835a' : '#634728');
  });
  const CALMA = corpo(0), BRAVA = corpo(1), BRACO = desenho(16, 36, ({ r, bola }) => { bola(8, 6, 6, 6, PELO); bola(8, 13, 5, 8, PELO); bola(8, 21, 6, 6, PELO); for (let i = 0; i < 12; i++) r(4 + i * 5 % 9, 3 + i * 7 % 20, 1, 3, i % 2 ? '#a8835a' : '#634728'); [3, 7, 11].forEach((x, i) => { r(x, 25, 2, 6 + (i === 1), '#fdf6e0'); r(x + 1, 30, 1, 3, '#d8ccb0'); }); });
  const sombra = (im, c) => silhueta(im, c);
  function preguica(o) {
    const p = x => o.cor ? sombra(x, o.cor) : x; ctx.save(); ctx.translate(Math.round(o.x), Math.round(o.y)); ctx.rotate(o.gira || 0); ctx.scale(2 / Math.sqrt(o.abre || 1), 2 * (o.abre || 1));
    ctx.drawImage(p(o.brava ? BRAVA : CALMA), -24, -66); ctx.translate(8, -44); ctx.rotate(o.arma ?? -.5); ctx.drawImage(p(BRACO), -8, -4); ctx.restore();
  }
  // Quem fala mexe a boca; quem ouve segura a pose do plano.
  function gente(quem, pose, dir, x, y, o = {}) {
    const falando = quem === 'ele' ? poseConversa && quemFala === 'heroi' && poseConversa : poseAmigo && quemFala === 'outro' && poseAmigo, p = !o.cor && !o.firme && falando ? poseBoca(falando, quem === 'ele' ? 'heroi' : 'outro') : pose, P = POSES[p], f = o.f ?? quadroBoca(p, quem === 'ele' ? 'heroi' : 'outro', Math.floor(relogio * P.v) % P.q);
    let im = quem === 'ele' ? quadroHeroi(p, f, dir, vesteDele(), null) : quadroAmigo(p, f, dir, null); if (o.cor) im = silhueta(im, o.cor); if (!o.cor && !o.ar) r(x - 8, y - 2, 16, 3, 'rgba(25,45,35,.3)');
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (o.gira) ctx.rotate(o.gira); ctx.drawImage(im, -im.width / 2, -48); ctx.restore();
  }
  const lanca = (x0, y0, x1, y1, cor) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n - 1, y0 + (y1 - y0) * i / n - 1, 3, 3, cor || (i > n - 9 ? '#c3cbc9' : i > n - 13 ? '#c98a4a' : '#8a5a33')); };
  let onde = null;
  // Tela baixinha: o chão desce até onde dá, e o que ainda não couber encolhe um pouco.
  const chaoDe = hy => hy + Math.max(0, Math.min(132 - (hy - topo()), vh - 16 - hy)), cabe = hy => Math.min(1, (hy - topo()) / 130), encolhe = (hy, fn) => { const k = cabe(hy); ctx.save(); ctx.translate(vw / 2, hy); ctx.scale(k, k); ctx.translate(-vw / 2, -hy); fn(); ctx.restore(); };
  const camera = (hy, fx, fy, z, tr, fn) => { const k = z === 1 ? cabe(hy) : 1, cx = Math.round(vw / 2) + tr[0], cy = Math.round(hy - 29 * k + (90 - fy) * (1 - k)) + tr[1]; z *= k; onde = (x, y) => ({ x: cx + (x - fx) * z, y: cy + (y - fy) * z }); ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-Math.round(fx * z) / z, -Math.round(fy * z) / z); fn(); ctx.restore(); };
  const treme = (t, a, dura, forca) => calmo.matches || t < a || t > a + dura ? [0, 0] : [Math.round(Math.sin(t * 95) * forca * (1 - (t - a) / dura)), Math.round(Math.cos(t * 77) * forca * (1 - (t - a) / dura))];
  const mistura = c => (a, b) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * c))})`; }, FRIO = mistura(0), QUENTE = mistura(1);
  function mundo(o = {}) {
    const mix = o.calma ? QUENTE : FRIO; r(-300, -500, 1000, 1100, mix('#8fd0e6', '#e8b98a')); if (o.calma) { r(210, 26, 26, 26, '#ffe9b8'); r(206, 30, 34, 18, '#ffe9b8'); }
    for (let i = 0; i < 8; i++) r(-140 + i * 83, 6 + i * 19 % 57 - (estreito() ? 50 : 0), 44, 7, mix('#ffffff', '#f6d9b4'));
    for (let i = -40; i <= 100; i++) { const T = 74 + Math.sin(i / 7) * 18 + Math.sin(i / 3) * 6; r(i * 6, Y - 3 - T, 6, T + 4, mix('#7fb3a0', '#a58a72')); }
    for (let i = -40; i <= 110; i++) { const T = 36 + Math.sin(i / 5) * 9 + Math.sin(i / 1.7) * 4; r(i * 5, Y - 3 - T, 5, T + 4, mix('#4f8f5a', '#5f7a4a')); }
    r(-300, Y - 12, 1000, 600, mix('#78ad4e', '#8a9a4c'));
    [-60, 42, 244, 288, 356, 408].forEach((x, i) => { const s = o.balanca && !calmo.matches ? Math.round(Math.sin(relogio * 30 + i) * 2 * o.balanca) : 0; if (o.quebra && i === 1) { ctx.save(); ctx.translate(x - 4, Y - 8); ctx.rotate(-1.15); ctx.drawImage(OBJ.arvore, -OBJ.arvore.width >> 1, -OBJ.arvore.height + 4); ctx.restore(); r(x - 3, Y - 20, 7, 13, '#7b4f30'); r(x - 3, Y - 23, 2, 4, '#dba869'); r(x + 2, Y - 22, 2, 3, '#dba869'); } else ctx.drawImage(OBJ.arvore, Math.round(x - OBJ.arvore.width / 2) + s, Y - 8 - OBJ.arvore.height); });
    r(44, Y - 11, 104, 20, '#5f4630'); r(38, Y - 7, 116, 12, '#5f4630'); r(50, Y - 8, 90, 13, '#4a3524'); for (let i = 0; i < 9; i++) r(52 + i * 41 % 88, Y - 6 + i * 5 % 10, 9, 1, '#8a6b4a');
    if (o.marca) { for (const [x, y, w] of [[150, 2, 26], [170, 7, 18], [26, 4, 20], [14, 9, 16], [150, -4, 12]]) { r(x, Y + y, w, 2, '#4a3524'); r(x + 4, Y + y + 2, w - 9, 1, '#5f4630'); } for (let i = 0; i < 12; i++) r(16 + i * 31 % 180, Y + 6 + i * 7 % 14, 3, 2, '#5f4630'); }
  }
  const capim = () => { for (let i = -3; i < 12; i++) if (hash(i + 9, 77) > .35) ctx.drawImage(OBJ.capim, Math.round(i * 40 + hash(i + 9, 78) * 20 - 8), Y + 38 - OBJ.capim.height); };
  const poeira = (x, y, p, n, raio, cor = ['#c9a87a', '#e0c9a0', '#a88a60']) => { if (p <= 0 || p >= 1) return; for (let i = 0; i < n; i++) { const g = -Math.PI * hash(i, 11), d = raio * (.35 + hash(i, 12) * .65) * sai(p), k = (4 + hash(i, 13) * 9) * (1 - p) * Math.min(1, p * 9); if (k < 1) continue; const X = x + Math.cos(g) * d * 1.5, Z = y + Math.sin(g) * d * .55 - p * 6, c = cor[i % 3]; r(X - k / 2, Z - k / 2, k, k, c); if (k > 4) { r(X - k * .75, Z - k / 4, k * 1.5, k / 2, c); r(X - k / 4, Z - k * .75, k / 2, k * 1.5, c); r(X - k * .3, Z - k * .5, k * .5, k * .25, '#efdfbf'); } } };
  const foco = (cx, cy, t, cor, n = 34, raio = 74) => { ctx.fillStyle = cor; const s = calmo.matches ? 0 : Math.floor(t * 14); for (let i = 0; i < n; i++) { const g = i / n * Math.PI * 2 + hash(i, 5) * .15, perto = raio + hash(i + s, 9) * 46, L = .012 + hash(i + s, 3) * .028; ctx.beginPath(); ctx.moveTo(cx + Math.cos(g) * perto, cy + Math.sin(g) * perto); ctx.lineTo(cx + Math.cos(g - L) * 700, cy + Math.sin(g - L) * 700); ctx.lineTo(cx + Math.cos(g + L) * 700, cy + Math.sin(g + L) * 700); ctx.fill(); } };
  const raios = (cx, cy, t, c, n = 16) => { ctx.fillStyle = c; const m = calmo.matches ? 0 : t * .08, L = Math.PI / n; for (let i = 0; i < n; i++) { const g = i * L * 2 + m; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(g) * 700, cy + Math.sin(g) * 700); ctx.lineTo(cx + Math.cos(g + L) * 700, cy + Math.sin(g + L) * 700); ctx.fill(); } };
  /* ---- Quadros de mangá ---- */
  const CINZA = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), l = v[0] * .3 + v[1] * .59 + v[2] * .11; return l > 205 ? '#ffffff' : l > 140 ? '#d8d4cc' : l > 85 ? '#8d8984' : '#1b1420'; };
  const disco = (cx, cy, a, b, c) => { for (let y = -b; y < b; y++) { const w = Math.round(a * Math.sqrt(1 - ((y + .5) / b) ** 2)); r(cx - w, cy + y, w * 2, 1, c); } };
  // [pelo, sombra, luz, contorno do olho, íris, brilho da íris, pinta]
  const BICHOS = { preguica: ['#85633f', '#634728', '#a8835a', '#4a3320', '#e89a2c', '#ffc95a'], sabre: ['#b67d45', '#7c4e28', '#dcab6c', '#5e3a1d', '#e0b02c', '#ffe27a', '#8f5c30'], jacare: ['#66753f', '#46532c', '#8a9a5a', '#2f3a1e', '#d8a72c', '#ffd45c', '#46532c'], queixada: ['#4a4149', '#332b33', '#6b6168', '#1f181f', '#8a4a2c', '#c97a4a'], mastodonte: ['#7d5c40', '#5b412c', '#a07a58', '#46301f', '#b8742c', '#e0a85a'], onca: ['#d9973c', '#b0702a', '#f0bd62', '#5e3a1d', '#a9c04a', '#e2ee8c', '#2b1a22'] };
  function closeBicho(x, y, w, h, P, t, k) {
    const [A, B, C, D, I, J, M] = BICHOS[k], cx = Math.round(x + w * .54), cy = Math.round(y + h * .5), o = calmo.matches ? 0 : Math.round(Math.sin(t * 40)), e = Math.min(1, w / 220); r(x, y, w, h, P(A));
    for (let i = 0; i < 200; i++) r(x + hash(i, 51) * w, y + hash(i, 52) * h, k === 'jacare' ? 5 : 2, k === 'jacare' ? 2 : 5 + hash(i, 53) * 9, P([B, C, A][i % 3])); if (M) for (let i = 0; i < 22; i++) { const X = x + hash(i, 54) * w, Z = y + hash(i, 55) * h; r(X, Z, 9, 6, P(M)); if (k === 'onca') r(X + 3, Z + 2, 3, 2, P(B)); }
    disco(cx, cy, 44 * e, Math.round(24 * e), P(D)); disco(cx, cy + 1, 34 * e, Math.round(18 * e), P('#2b1a22')); disco(cx, cy + 1, 28 * e, Math.round(15 * e), P(I)); disco(cx, cy + 3, 22 * e, Math.round(10 * e), P(J)); disco(cx + o, cy + 1, (['preguica', 'queixada', 'mastodonte'].includes(k) ? 8 : 4) * e, Math.round(13 * e), '#1b1420'); r(cx + 5 + o, cy - 8 * e, 6 * e, 5 * e, '#fff'); r(cx - 9 + o, cy + 6 * e, 3, 3, '#fff');
    for (let i = 0; i < 46; i++) r(cx + (-46 + i * 2) * e, cy + (-24 + Math.abs(i - 12) * .22) * e, 3, (9 + i * 5 % 6) * e, P(i % 2 ? D : B));
  }
  const PELES = { ele: ['#e2a273', '#c98658', '#5a3524'], outro: ['#8a5636', '#6f4229', '#241c28'] };
  // humor: medo (olho arregalado), firme (sobrancelha baixa) ou brilho (olhando uma coisa bonita)
  function closeGente(x, y, w, h, P, quem, humor, t, zoom) {
    const [pele, luz, cabelo] = PELES[quem], e = zoom || Math.min(1.1, w / 175), medo = humor === 'medo', bri = humor === 'brilho'; r(x, y, w, h, P(pele)); r(x, y, w, h * .2, P(cabelo)); for (let i = 0; i < 9; i++) r(x + i * w / 9, y + h * .2, w / 12, 4 + i * 5 % 9, P(cabelo)); r(x, y + h * .8, w, 3, P(luz));
    const tr = medo && !calmo.matches ? Math.round(Math.sin(t * 60)) : 0; for (const s of [-1, 1]) { const cx = x + w * .52 + s * 37 * e, cy = y + h * .54, H = (medo ? 26 : bri ? 28 : 13) * e, L = 32 * e; r(cx - L / 2 - 2, cy - H / 2 - 2, L + 4, H + 4, P('#1b1420')); r(cx - L / 2, cy - H / 2, L, H, '#fff'); const a = medo ? 5 : bri ? 20 * e : 11 * e; r(cx - a / 2 + tr - (humor === 'firme' ? 5 : 0), cy - a / 2, a, a, P('#1b1420')); if (bri) { r(cx - a * .35, cy - a * .4, a * .35, a * .35, '#fff'); r(cx + a * .15, cy + a * .15, a * .2, a * .2, '#fff'); } else if (!medo) r(cx - 3, cy - 4, 3, 3, '#fff');
      if (humor === 'firme') for (let i = 0; i < 36; i += 3) r(cx + (-18 + i) * e, cy - 17 * e + (s > 0 ? 9 - i / 4 : i / 4), 4, 5, P(cabelo)); else r(cx - 14 * e, cy - (bri ? 27 : 25) * e, 28 * e, 4, P(cabelo)); }
    if (medo) { const g = calmo.matches ? 8 : t * 26 % 22; r(x + w * .9, y + h * .38 + g, 5, 8, '#9fe0f0'); r(x + w * .9 + 1, y + h * .38 - 3 + g, 3, 4, '#9fe0f0'); r(x + w * .9 + 1, y + h * .38 + g, 1, 4, '#fff'); }
  }
  function painel(pts, desloca, fn) { ctx.save(); ctx.translate(Math.round(desloca), 0); const traca = () => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }; ctx.save(); traca(); ctx.clip(); fn(); ctx.restore(); traca(); ctx.lineWidth = 3; ctx.strokeStyle = TINTA; ctx.stroke(); ctx.restore(); }
  const topo = () => Math.ceil(($('estado').getBoundingClientRect().bottom || 0) / esc) + 3;
  // A página: o bicho em cima e quem está com ele embaixo. Começa em preto e branco e ganha cor.
  function pagina(t, { bicho, quem = [['ele', 'medo'], ['outro', 'firme']], pinta: tinge = 1.25 }) {
    const a = topo(), alto = vh - a - 4, H = Math.min(alto, vw * (estreito() ? 1.35 : 2)), y = a + (alto - H) * .3, W = vw, P = t > tinge ? c => c : CINZA, ent = (q0, de) => calmo.matches ? 0 : de * (1 - sai(q(t, q0, q0 + .22))), z = calmo.matches ? 0 : Math.round(q(t, 0, 2) * 5);
    r(0, 0, vw, vh, CREME); const h1 = H * .36, h0 = H * .28, m = W * .62, n = W * .54;
    painel([[4, y], [W - 4, y], [W - 4, y + h0], [4, y + h1]], ent(0, -W), () => closeBicho(-z, y, W + 10, h1, P, t, bicho));
    if (quem.length === 1) { if (t > .35) painel([[4, y + h1 + 5], [W - 4, y + h0 + 5], [W - 4, y + H], [4, y + H]], ent(.35, -W), () => closeGente(-z, y + h0, W + 10, H - h0, P, quem[0][0], quem[0][1], t)); }
    else {
      if (t > .35) painel([[4, y + h1 + 5], [m, y + h1 - (h1 - h0) * .62 + 5], [n, y + H], [4, y + H]], ent(.35, -W), () => closeGente(-z, y + h0, m + 8, H - h0, P, quem[0][0], quem[0][1], t));
      if (t > .7) painel([[m + 5, y + h1 - (h1 - h0) * .64 + 5], [W - 4, y + h0 + 5], [W - 4, y + H], [n + 5, y + H]], ent(.7, W), () => closeGente(n + z, y + h0, W - n, H - h0, P, quem[1][0], quem[1][1], t)); }
  }
  // Impacto: tinta no creme, creme na tinta, e segura. O que se vê é só o recorte de cada um.
  function impacto(hy, t, cx, cy, fn) { const inv = t > .08 && !calmo.matches, a = inv ? CREME : TINTA; r(0, 0, vw, vh, inv ? TINTA : CREME); foco(cx, cy, 1, a, 26, 78); ctx.save(); ctx.translate(treme(t, 0, .35, 4)[0], 0); r(-10, hy, vw + 20, 3, a); fn(a); ctx.restore(); }
  /* ---- Som ---- */
  const chiado = (d, corte, v, atraso = 0) => { if (!audio || !vozLigada) return; const n = Math.floor(audio.sampleRate * d), b = audio.createBuffer(1, n, audio.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) ** 2; const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = corte; g.gain.value = v; s.connect(f).connect(g).connect(audio.destination); s.start(audio.currentTime + atraso); };
  const som = { baque: () => { bip([72, 0, .5, 'sine', .3], [46, .04, .8, 'sine', .3], [110, 0, .09, 'triangle', .16]); chiado(.35, 420, .3); }, pagina: () => chiado(.2, 5200, .1), cor: () => bip([880, 0, .3, 'sine', .06], [1320, 0, .3, 'sine', .04]), finca: () => { bip([120, 0, .25, 'sine', .24], [130, 0, .07, 'triangle', .14]); chiado(.12, 1500, .16); }, desce: () => chiado(.32, 6000, .24), estala: () => { bip([84, 0, .7, 'sine', .34], [50, 0, 1, 'sine', .3]); chiado(.14, 7000, .34); }, vento: () => chiado(2.4, 1300, .06), brilho: () => bip([659, 0, .3, 'sine', .06], [988, .12, .4, 'sine', .06], [1319, .26, .7, 'sine', .05]) };
  // Cada som toca uma vez, na hora dele, dentro do plano que está na tela.
  let ouvido = null; const toca = (dono, t, l) => { if (!ouvido || ouvido.dono !== dono || t < ouvido.t) ouvido = { dono, t: -1 }; for (const [q0, k] of l) if (ouvido.t < q0 && t >= q0) (som[k] || SOM[k])(); ouvido.t = t; };
  const SONS_PAGINA = [[0, 'pagina'], [.35, 'pagina'], [.7, 'pagina'], [1.25, 'cor']];
  /* ---- A briga com a preguiça, plano por plano ---- */
  const PLANOS = {
    levanta(hy, t) {
      const c = t; toca('levanta', t, [[.4, 'rosna'], [1.3, 'baque']]); t = Math.min(t, 2.3); const junta = q(t, 0, .45), sobe = q(t, .45, 1.35), passou = Math.sin(q(t, 1.35, 1.9) * Math.PI * 2) * .025 * (1 - q(t, 1.35, 1.9)), respira = c > 2.3 ? Math.sin((c - 2.3) * 2.4) * .008 : 0, abre = sobe ? vai(.55, 1, sai(sobe)) + passou + respira : .62 - .07 * S1(junta);
      camera(hy, estreito() ? 134 : vai(176, 150, S1(q(t, 0, 2.3))), vai(98, 84, S1(q(t, .4, 1.6))), 1, treme(t, 1.3, .5, 4), () => {
        mundo({ balanca: t > 1.3 ? 1 - q(t, 1.3, 2.1) : 0 }); ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, 1000, 300 + Y + 3); ctx.clip(); preguica({ x: PX, y: Y + 15, abre, arma: vai(-.1, -.9, S1(sobe)) + (c > 2.3 ? Math.sin((c - 2.3) * 2.4) * .06 : 0), brava: t > 1 }); ctx.restore();
        const s = S1(q(t, .6, 1.5)) * 112; r(126, Y + 4, s, 5, 'rgba(20,14,22,.28)'); r(134, Y + 9, Math.max(0, s - 18), 4, 'rgba(20,14,22,.28)');
        lanca(174, Y + 9, 218, Y + 7); gente('ele', t < .7 ? 'olhar' : 'susto', 'esq', 160, Y); r(148, Y - 5, 24, 7, '#4a3524'); gente('outro', t < .9 ? 'parado' : 'susto', 'esq', 206, Y); amigo.tela = onde(206, Y); heroi.tela = onde(160, Y);
        poeira(PX, Y + 2, q(t, 1.3, 2.29), 26, 78); if (c > 1.3 && c < 4) for (let i = 0; i < 9; i++) { const p = c - 1.3 - i * .03; if (p > 0) { const X = 244 + i * 13 % 50 + p * (40 + i * 9), Z = 62 - i * 5 % 20 - p * (46 + i * 5), f = Math.floor(relogio * 14 + i) % 2; r(X, Z, 3, 2, TINTA); r(X - 3, Z - (f ? 2 : -1), 3, 1, TINTA); r(X + 3, Z - (f ? 2 : -1), 3, 1, TINTA); } } capim(); });
    },
    olhos(hy, t, o = { bicho: 'preguica' }) { toca('olhos', t, SONS_PAGINA); amigo.tela = { x: vw * .78, y: vh + 44 }; heroi.tela = { x: vw * .3, y: vh + 44 }; pagina(t, o); },
    corre(hy, t) {
      toca('corre', t, [[0, 'desce']]); const d = (calmo.matches ? .2 : 1) * t * 230, B = Math.min(hy + 33, vh - 10), f = Math.floor(relogio * 14) % 4, L = vw + 240, anda = (h, v) => ((h * L + d * v) % L) - 160; r(0, 0, vw, vh, '#8fd0e6'); for (let i = 0; i < 26; i++) r(anda(hash(i, 22), 2 + i % 3), B - 132 + i * 3.1, 60 + hash(i, 21) * 120, 3, i % 9 < 3 ? '#a9d9ea' : i < 13 ? '#7fb3a0' : '#4f8f5a');
      r(0, B - 54, vw, 30, '#4f8f5a'); r(0, B - 30, vw, vh, '#78ad4e'); for (let i = 0; i < 46; i++) r(anda(hash(i, 24), 3.4), B - 28 + i * 3.1, 40 + hash(i, 23) * 90, 2, i % 2 ? '#8cc152' : '#5d9a40');
      ctx.globalAlpha = .75; for (let i = 0; i < 3; i++) ctx.drawImage(OBJ.arvore, Math.round(((i * 190 + d * 3) % 570) - 130), B - 168, Math.round(OBJ.arvore.width * 2.6), 138); ctx.globalAlpha = 1;
      const cx = Math.round(vw / 2); amigo.tela = { x: cx, y: B - 45 }; ctx.save(); ctx.translate(cx + Math.round(Math.sin(relogio * 9) * 3), B); ctx.scale(2, 2); for (const [k, c] of [[3, '#5d9a40'], [2, '#a87a3a'], [1, '#d99a4a']]) { ctx.globalAlpha = .2 + .14 * (3 - k); gente('outro', 'andar', 'esq', k * 9, 0, { cor: c, gira: -.14, f: (f + 3) % 4 }); } ctx.globalAlpha = 1;
      r(-12, -1, 26, 3, 'rgba(25,45,35,.35)'); gente('outro', 'andar', 'esq', 0, Math.abs(Math.sin(relogio * 22)) * -3, { gira: -.14, ar: 1, firme: 1, f }); lanca(26, -15, -30, -22); ctx.restore();
      for (let i = 0; i < 8; i++) { const p = ((i * 37 + d * 2) % 130) / 130, k = 9 * (1 - p); if (k > 1) r(cx + 40 + p * 130, B - 6 - i * 3 % 14, k, k, i % 2 ? '#c9a87a' : '#e0c9a0'); } for (let i = 0; i < 18; i++) r(anda(hash(i, 25), 5), B - 144 + i * 12.4, 70 + i * 13 % 60, 1, 'rgba(255,250,235,.8)');
    },
    finca(hy, t) {
      toca('finca', t, [[.3, 'finca']]); const bate = t > .3, x = vai(176, 140, sai(q(t, 0, .3))); camera(hy, (estreito() ? 156 : 146) + Math.min(6, t * 4), 96, 2, treme(t, .3, .3, 3), () => { mundo(); preguica({ x: PX, y: Y + 15, arma: -1.1 + Math.sin(relogio * 3) * .05, brava: 1 });
        gente('ele', 'susto', 'esq', 176, Y); r(164, Y - 5, 24, 7, '#4a3524'); gente('outro', 'pegar', 'esq', x, Y, { firme: 1, f: bate ? 1 : 0 }); amigo.tela = onde(x, Y - 26); heroi.tela = onde(176, Y - 26); const bx = x + 15, by = bate ? Y + 3 : Y - 5; lanca(bx, by, bx - 34, by - 46); poeira(bx, Y + 1, q(t, .3, .9), 16, 26, ['#6b5334', '#8a6b4a', '#4a3524']); if (bate) r(bx - 5, Y + 2, 11, 3, '#4a3524'); });
    },
    baixo(hy, t) { toca('baixo', t, [[0, 'rosna']]); const p = S1(q(t, 0, .6)), arma = vai(-1.2, -2.75, p), m = calmo.matches || t < .6 ? 0 : Math.sin(t * 26) * .02, cx = Math.round(vw / 2); contraluz(hy, t);
      encolhe(hy + 61, () => { ctx.save(); ctx.translate(cx - 140 - Math.round(p * 5), hy + 107 + Math.round(p * 8)); ctx.scale(1.5, 1.5); preguica({ x: 78, y: 0, gira: -.07 * p, arma: arma + m, cor: '#2b1a22' }); ctx.translate(78, 0); ctx.rotate(-.07 * p); r(17, -118, 6, 4, '#ffd45c'); ctx.restore(); }); r(0, hy + 61, vw, vh, TINTA);
      const x = cx + Math.min(102, vw / 2 - 26); gente('outro', 'pegar', 'esq', x, hy + 63, { cor: TINTA, f: 0 }); amigo.tela = { x, y: hy + 63 }; lanca(x + 18, hy + 65, x - 30, hy + 15, TINTA); if (t > .6) foco(cx + 40, hy - 59, t, 'rgba(43,26,34,.5)', 22, 120); },
    cai(hy, t) {
      toca('cai', t, [[0, 'desce'], [.3, 'estala'], [1.35, 'baque'], [1.5, 'vento']]); const fx = estreito() ? 128 : 134;
      if (t < .3) { const p = entra(q(t, 0, .3)), g = vai(-.1, .5, p), arma = vai(-2.75, .1, p); camera(hy, fx, 84, 1, [0, 0], () => { mundo(); ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, 1000, 300 + Y + 4); ctx.clip(); for (const [k, c] of [[.34, '#a8835a'], [.17, '#85633f']]) { ctx.globalAlpha = .45; preguica({ x: PX + (g - k) * 26, y: Y + 15, gira: g - k, arma: arma - k * 3, cor: c }); } ctx.globalAlpha = 1; preguica({ x: PX + g * 26, y: Y + 15, gira: g, arma, brava: 1 }); ctx.restore(); gente('ele', 'susto', 'esq', 176, Y); gente('outro', 'pegar', 'esq', 146, Y, { firme: 1, f: 0 }); lanca(161, Y + 3, 124, Y - 44); }); foco(Math.round(vw / 2) + 16, hy - 41, t, 'rgba(255,250,235,.85)'); }
      else if (t < .9) { const X = Math.round(vw / 2) - fx; impacto(hy, t - .3, X + 142, hy - 47, a => encolhe(hy, () => { ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, 1000, 300 + hy); ctx.clip(); preguica({ x: X + PX + 12, y: hy + 15, gira: .46, arma: .1, cor: a }); ctx.restore(); gente('ele', 'susto', 'esq', X + 192, hy, { cor: a, f: 0 }); gente('outro', 'pegar', 'esq', X + 156, hy, { cor: a, f: 0 }); lanca(X + 171, hy + 3, X + 130, hy - 42, '#e0433c'); })); }
      else if (t < 1.35) r(0, 0, vw, vh, '#140e16'); else resto(hy, t - 1.35);
    },
  };
  const contraluz = (hy, t) => { r(0, 0, vw, vh, '#f3c67a'); raios(Math.round(vw / 2) + 30, hy - 79, t, '#fbe3ad'); };
  const veu = p => { if (p < .3) { ctx.globalAlpha = 1 - p / .3; r(0, 0, vw, vh, '#140e16'); ctx.globalAlpha = 1; } };
  const folhas = p => { for (let i = 0; i < 16; i++) { const v = p * (13 + hash(i, 31) * 12), chao = Y + 2 + i % 9 * 3, Z = Math.min(chao, 8 + hash(i, 33) * 40 + v * 1.7), X = 10 + hash(i, 32) * 300 + (Z < chao && !calmo.matches ? Math.sin(relogio * 2 + i) * 7 : 0); r(X, Z, 3, 2, ['#5d9a40', '#8cc152', '#c9a84a'][i % 3]); } };
  // O que ficou: ela assenta, a poeira baixa, a luz esquenta e a câmera anda devagar até os dois.
  function resto(hy, p) {
    const assenta = Math.abs(Math.sin(p * 7)) * 5 * Math.exp(-p * 3.4), firme = p < 2, a = estreito() ? 124 : 140, b = estreito() ? 142 : 172; camera(hy, vai(a, b, S1(q(p, .7, 4.4))), 90, 1, treme(p, 0, .7, 5), () => { mundo({ calma: 1, marca: 1, quebra: 1 });
      ctx.save(); ctx.translate(88, Y + 5 - assenta); const k = 1 - .10 * Math.exp(-p * 4) * Math.cos(p * 14); ctx.scale(2 * (2 - k), 2 * k); ctx.drawImage(PREGUICA_DORME, -32, -34); ctx.restore(); r(26, Y + 2, 126, 6, '#4a3524');
      gente('outro', firme ? 'pegar' : 'olhar', 'esq', 182, Y + (firme ? 2 : 0), { firme, f: firme ? 0 : undefined }); gente('ele', p < 1.2 ? 'susto' : 'parado', 'esq', 214, Y); amigo.tela = onde(182, Y); heroi.tela = onde(214, Y);
      lanca(160, Y + 13, 178, Y + 9, '#8a5a33'); lanca(192, Y + 16, 214, Y + 11); poeira(110, Y + 2, q(p, 0, 2.4), 60, 120, ['#c9a06a', '#e6cd9c', '#a88458']); folhas(p); capim(); }); veu(p);
  }
  /* ---- Tomadas curtas, por cima de qualquer lugar ---- */
  for (const k of ['levanta', 'corre', 'finca', 'cai']) { const f = PLANOS[k]; PLANOS[k] = (hy, t) => f(chaoDe(hy), t); }
  let tomada = null; const toma = (nome, dura, o = {}) => new Promise(ok => { tomada = { nome, dura, o, t0: relogio, ok }; });
  const TOMADAS = {
    pagina: (hx, hy, t, o) => PLANOS.olhos(hy, t, o),
    // Um golpe na base: os dois recortes, e pronto.
    choque: (hx, hy, t, o) => { toca('choque', t, [[0, 'estala']]); impacto(hy, t, hx + o.lado * 14, hy - 22, a => { gente('ele', o.pose || 'susto', o.lado > 0 ? 'dir' : 'esq', hx - o.lado * 12, hy, { cor: a, f: 0 }); const im = sombra(o.im, a); ctx.save(); ctx.translate(hx + o.lado * 36, hy + 4); ctx.scale(-o.lado * 1.4 * (o.vira || 1), 1.4); ctx.rotate(.22); ctx.drawImage(im, -im.width / 2, -im.height - 8); ctx.restore(); }); },
    // Uma coisa grande nas mãos dele: a coisa em cima, com luz, e o olho brilhando embaixo.
    revela: (hx, hy, t, o) => { toca('revela', t, [[0, 'pagina'], [.4, 'pagina'], [.9, 'brilho']]); heroi.tela = { x: vw / 2, y: vh + 44 }; const a = topo(), alto = vh - a - 4, H = Math.min(alto, vw * 1.4), y = a + (alto - H) * .3, cor = t > .9, P = cor ? c => c : CINZA, h = H * .62, k = Math.max(1, Math.floor(h * .84 / o.im.height)), z = calmo.matches ? 0 : Math.sin(t * 3) * 2; r(0, 0, vw, vh, CREME);
      painel([[4, y], [vw - 4, y], [vw - 4, y + h - H * .06], [4, y + h + H * .03]], calmo.matches ? 0 : vw * (1 - sai(q(t, 0, .25))), () => { r(0, y, vw, h + 20, P('#e89a2c')); raios(vw / 2, y + h / 2, t, P('#ffd45c')); ctx.drawImage(cor ? o.im : sombra(o.im, TINTA), Math.round(vw / 2 - o.im.width * k / 2), Math.round(y + h / 2 - o.im.height * k / 2 + z), o.im.width * k, o.im.height * k); });
      if (t > .4) painel([[4, y + h + H * .03 + 5], [vw - 4, y + h - H * .06 + 5], [vw - 4, y + H], [4, y + H]], calmo.matches ? 0 : -vw * (1 - sai(q(t, .4, .65))), () => { const n = o.dois ? vw / 2 : vw + 6; const e = Math.min(1.1, H * .3 / 40, n / 130); closeGente(0, y + h - H * .06, n, H * .5, P, 'ele', 'brilho', t, e); if (o.dois) closeGente(vw / 2, y + h - H * .06, vw / 2 + 6, H * .5, P, 'outro', 'brilho', t, e); }); },
  };
  function pintaTomada(hx, hy) { if (!tomada) return; const T = tomada, t = relogio - T.t0; if (t >= T.dura || t < 0) { tomada = null; T.ok(); return; } TOMADAS[T.nome](hx, hy, t, T.o); }
  return { PLANOS, TOMADAS, toma, pintaTomada, toca, pagina, contraluz, sombra, foco, poeira, folhas, veu, treme, impacto, gente, lanca, q, S1, sai, r, topo, som, get ativa() { return !!tomada; } };
})();
