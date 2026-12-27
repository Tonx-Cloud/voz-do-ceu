// Os bichos grandes da mata, vistos de lado. Cada encontro tem um aviso antes, uma escolha no meio e um jeito de dar errado.
OBJ.mastodonte = [0, 1].map(n => desenho(100, 76, ({ r, bola }) => {
  const P = ['#a07a58', '#7d5c40', '#5b412c'];
  for (const [x, d] of [[40, 1], [74, 0]]) { const s = (n + d) % 2 * 5; r(x + s, 46, 11, 26, P[2]); r(x + s - 1, 70, 13, 4, '#46301f'); }
  bola(60, 34, 34, 22, P); bola(76, 40, 18, 18, P); bola(24, 26, 16, 16, P); bola(27, 15, 10, 8, P);
  for (const [x, d] of [[31, 0], [82, 1]]) { const s = (n + d) % 2 * 5; r(x + s, 46, 12, 27, P[1]); r(x + s, 46, 3, 27, P[0]); r(x + s - 1, 71, 14, 4, '#46301f'); for (let i = 0; i < 3; i++) r(x + s + 1 + i * 4, 72, 2, 2, '#cdb08a'); }
  // Tromba, presa quase reta e a orelha pequena.
  for (let i = 0; i < 16; i++) r(10 - Math.round(Math.sin(i / 5) * 4), 28 + i * 2, 9 - Math.floor(i / 4), 3, i % 3 ? P[1] : P[2]); r(5, 58, 7, 3, P[2]);
  for (let i = 0; i < 20; i++) r(16 - i, 38 + Math.round(i * .35 - i * i * .012), 4, i < 13 ? 4 : 3, i % 6 === 5 ? '#e2cfa0' : '#fff6e0');
  bola(35, 24, 7, 10, [P[1], P[2], '#46301f']); r(18, 21, 3, 3, '#1b1420'); r(18, 21, 1, 1, '#fff'); r(16, 18, 7, 1, P[2]);
  r(94, 28, 2, 20, P[2]); r(93, 47, 4, 5, '#3a261a'); for (let i = 0; i < 60; i++) r(30 + i * 23 % 62, 16 + i * 11 % 38, 1, 4, i % 2 ? P[2] : P[0]);
}));
OBJ.toxodonte = desenho(112, 50, ({ r, bola }) => {
  // Deitado de lado: barriga clara, patas esticadas pra frente, cabeça comprida no chão.
  const P = ['#b09a7c', '#8a745a', '#5f4d3c'];
  bola(68, 26, 35, 20, P); bola(72, 36, 26, 9, ['#cbb698', '#b8a184', '#8a745a']); bola(38, 30, 14, 14, P); bola(23, 35, 15, 9, P); r(3, 33, 14, 11, P[1]); r(3, 33, 14, 2, P[0]); r(1, 34, 4, 6, P[2]); r(2, 35, 2, 2, '#1b1420');
  r(4, 43, 11, 4, '#fff6e0'); r(7, 43, 1, 4, '#b8a57c'); r(11, 43, 1, 4, '#b8a57c'); r(16, 42, 10, 2, '#3b2a20'); r(19, 31, 7, 1, '#1b1420'); r(20, 32, 5, 1, P[2]); bola(35, 21, 4, 4, [P[1], P[2], '#46382c']); r(34, 20, 2, 3, '#c49a84');
  for (const [x, y] of [[44, 41], [54, 44], [82, 42], [92, 45]]) { r(x - 6, y, 18, 5, P[1]); r(x - 6, y, 18, 1, P[0]); r(x - 11, y - 1, 6, 7, P[2]); r(x - 12, y, 2, 2, '#cbb698'); r(x - 12, y + 3, 2, 2, '#cbb698'); }
  r(101, 24, 7, 3, P[2]); for (let i = 0; i < 5; i++) r(56 + i * 7, 12 + i % 2 * 2, 2, 16, '#75624c'); for (let i = 0; i < 34; i++) r(34 + i * 19 % 64, 10 + i * 7 % 22, 3, 1, i % 2 ? P[2] : P[0]);
});
OBJ.urubu = { voa: [0, 1].map(n => desenho(26, 12, ({ r }) => { r(10, 6, 9, 3, '#2a2430'); r(18, 6, 4, 2, '#6d5a60'); r(21, 7, 2, 1, '#d8ccb0'); n ? (r(4, 3, 8, 3, '#2a2430'), r(1, 1, 6, 2, '#1b1420'), r(14, 2, 6, 4, '#3a3340')) : (r(5, 8, 7, 2, '#2a2430'), r(1, 9, 6, 2, '#1b1420'), r(13, 8, 7, 2, '#3a3340')); })), pousa: [0, 1].map(n => desenho(14, 18, ({ r, bola }) => { bola(8, 9, 5, 6, ['#3a3340', '#2a2430', '#1b1420']); const y = n ? 5 : 0; r(3, 2 + y, 4, 5, '#6d5a60'); r(1, 4 + y, 2, 2, '#d8ccb0'); r(4, 3 + y, 1, 1, '#fff'); r(6, 14, 1, 4, '#8d8984'); r(9, 14, 1, 4, '#8d8984'); })) };
OBJ.espinheiro = desenho(30, 30, ({ r, linha }) => { for (let i = 0; i < 9; i++) { const x = 3 + i * 3, y = 28, X = 2 + i * 7 % 27, Y = 3 + i * 5 % 15; linha(x, y, X, Y, 2, i % 2 ? '#7b5a34' : '#5f4426'); for (let j = 1; j < 5; j++) { const a = x + (X - x) * j / 5, b = y + (Y - y) * j / 5; r(a + 2, b - 1, 3, 1, '#d8c08a'); r(a - 2, b + 1, 2, 1, '#d8c08a'); } } r(1, 26, 28, 3, '#4c3f25'); });
OBJ.revirada = desenho(30, 12, ({ r, bola }) => { bola(14, 7, 13, 4, ['#7a5a38', '#5f4630', '#4a3524']); for (let i = 0; i < 14; i++) r(3 + i * 11 % 24, 3 + i * 5 % 7, 3, 2, i % 2 ? '#8a6b4a' : '#3b2a1c'); r(20, 1, 1, 4, '#8cc152'); r(8, 2, 5, 1, '#5d9a40'); });
OBJ.pegadaOnca = desenho(14, 12, ({ r }) => { r(4, 6, 6, 4, '#5f4630'); r(5, 10, 4, 1, '#5f4630'); for (const [x, y] of [[1, 4], [4, 1], [8, 1], [11, 4]]) r(x, y, 2, 3, '#5f4630'); });
OBJ.colarDente = desenho(12, 12, ({ r }) => { r(1, 0, 2, 3, '#8a5a33'); r(9, 0, 2, 3, '#8a5a33'); r(3, 2, 6, 2, '#8a5a33'); r(4, 4, 4, 5, '#fff6e0'); r(5, 9, 2, 2, '#d8ccb0'); });

/* ---------- O PALCO ---------- */
// Tudo em pontos do lugar: x = 0 no meio, chão em 0. A câmera anda por B.cam; tela baixinha encolhe tudo por igual.
(() => {
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); }, fino = () => vw < 300, quadro = v => calmo.matches ? 0 : Math.floor(relogio * v) % 2;
  const CEU = { dia: ['#8fd0e6', '#ffffff', '#7fb3a0', '#4f8f5a', '#78ad4e', '#5d9a40'], tarde: ['#f0b878', '#fbe3ad', '#b08a70', '#6a7a4a', '#8a9a4c', '#6f8240'], noite: ['#161a38', '#2a3058', '#1c2a40', '#16302e', '#27452f', '#1d3626'] };
  function fundo(B) {
    const [ceu, nuvem, morro, mata, chao, risco] = CEU[B.hora]; r(-500, -600, 1000, 620, ceu);
    if (B.hora === 'noite') { for (let i = 0; i < 40; i++) r(-240 + hash(i, 61) * 480, -190 + hash(i, 62) * 110, 1, 1, '#e8ecff'); for (let y = -8; y < 8; y++) { const w = Math.round(Math.sqrt(64 - (y + .5) ** 2)), corte = Math.round(5 + Math.sqrt(Math.max(0, 49 - (y + 2) ** 2))); r(-60 - w, -130 + y, Math.max(2, Math.min(w * 2, w - 5 + 14 - corte)), 1, '#f4ecc8'); } }
    else for (let i = 0; i < 9; i++) r(-250 + i * 71 + (relogio * 2) % 40, -128 + i * 23 % 60, 42, 6, nuvem);
    for (let i = -46; i <= 46; i++) { const T = 72 + Math.sin(i / 7) * 18 + Math.sin(i / 3) * 6; r(i * 6, -3 - T, 6, T + 4, morro); }
    for (let i = -56; i <= 56; i++) { const T = 34 + Math.sin(i / 5) * 9 + Math.sin(i / 1.7) * 4; r(i * 5, -3 - T, 5, T + 4, mata); }
    r(-500, -12, 1000, 700, chao); for (let i = 0; i < 60; i++) r(-250 + hash(i, 63) * 500, -4 + hash(i, 64) * 90, 6, 1, risco);
  }
  const arv = (x, y = -7) => ctx.drawImage(OBJ.arvore, Math.round(x - OBJ.arvore.width / 2), y - OBJ.arvore.height);
  // dir -1 é o lado em que o desenho já nasce.
  const poe = (im, x, y, k = 1, dir = -1, gira = 0) => { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(-dir * k, k); if (gira) ctx.rotate(gira); ctx.drawImage(im, -im.width / 2, -im.height); ctx.restore(); };
  const chaoSombra = (x, w) => r(x - w / 2, -2, w, 4, 'rgba(25,30,35,.3)');
  const corda = (a, b, c, d) => { const n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let i = 0; i <= n; i += 2) r(a + (c - a) * i / n, b + (d - b) * i / n + Math.sin(i / n * Math.PI) * 4, 2, 2, '#c9a552'); };
  const tocha = (x, y) => { const g = ctx.createRadialGradient(x, y - 6, 2, x, y - 6, 44); g.addColorStop(0, 'rgba(255,190,80,.5)'); g.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = g; ctx.fillRect(x - 44, y - 50, 88, 88); ctx.drawImage(ICONES.tocha, Math.round(x - 9), Math.round(y - 14), 20, 20); };
  const os2 = (B, o = {}) => { CINE.gente('outro', B.ap, B.ad, B.a, B.ay, { firme: B.firme, ar: B.ay < 0, ...o }); CINE.gente('ele', B.hp, B.hd, B.h, B.hy, { firme: B.firme, ar: B.hy < 0, ...o }); if (ferido() && B.pano) { r(B.h + 1, B.hy - 9, 7, 4, '#efe2c4'); r(B.h + 1, B.hy - 7, 7, 1, '#d98a7a'); } };
  const DO_MEIO = {
    // Longe, em cima do morro, os urubus rodando devagar.
    ceu(B) {
      [-150, -104, 150].forEach(x => arv(x)); for (const i of B.ur) { const g = relogio * .6 + i * 1.26, x = 50 + Math.cos(g) * (26 + i * 3), y = -96 + Math.sin(g) * 9 - i * 3; ctx.drawImage(OBJ.urubu.voa[quadro(2.2 + i * .3)], Math.round(x - 9), Math.round(y - 4), 18, 8); } os2(B);
    },
    cercado(B) {
      [-150, 128, 170].forEach(x => arv(x)); arv(-92); const X0 = -14, X1 = 84, n = Math.round(B.feito * 9), sobe = Math.round(28 * B.porta), t = B.treme ? Math.round(Math.sin(relogio * 60) * B.treme) : 0;
      const estaca = (x, y, h) => { r(x, y - h, 6, h, '#7b4f30'); r(x, y - h, 2, h, '#a5713f'); r(x + 1, y - h - 2, 4, 2, '#dba869'); };
      for (let i = 0; i < n; i++) estaca(X0 + i * 11 + t, -9, 25); if (n > 8) { r(X0 + t, -27, X1 - X0, 3, '#8a5a33'); r(X0 + t, -17, X1 - X0, 3, '#8a5a33'); }
      if (n > 8) { for (const y of [-9, 13]) r(X1 + 7, y - 58, 4, 58, '#6d4229'); r(X1 + 1, -62 , 14, 4, '#8a5a33'); }
      for (let i = 0; i < B.fruta; i++) ctx.drawImage(ICONES.fruta, 6 + i * 9, -4 + i % 2 * 6, 10, 10);
      if (B.pegadas) for (let i = 0; i < 14; i++) { const x = 12 + i * 10, y = -2 + i % 2 * 7; r(x, y, 2, 3, '#4a3524'); r(x + 3, y, 2, 3, '#4a3524'); }
      for (const q of [...B.qs].sort((a, b) => a.y - b.y)) { r(q.x - 11 * q.k, q.y - 1, 22 * q.k, 3, 'rgba(25,45,35,.3)'); poe(OBJ.queixada[q.anda ? quadro(9 + q.k) : 0], q.x, q.y + (q.come ? Math.sin(relogio * 9 + q.x) > 0 ? 1 : 0 : 0), q.k * 1.15, q.dir); }
      if (n > 8 && !B.semPorta) { for (let i = 0; i < 3; i++) r(X1 + 7 + t, -30 - sobe + i * 9, 6, 7, i % 2 ? '#8a5a33' : '#a5713f'); r(X1 + 6 + t, -34 - sobe, 8, 40, '#8a5a33'); r(X1 + 7 + t, -34 - sobe, 2, 40, '#dba869'); }
      if (B.semPorta) { ctx.save(); ctx.translate(X1 + 34, 10); ctx.rotate(1.2); r(-4, -20, 8, 40, '#8a5a33'); r(-3, -20, 2, 40, '#dba869'); ctx.restore(); }
      for (let i = 0; i < n; i++) estaca(X0 + i * 11 + t, 15, 23); if (n > 8) { r(X0 + t, -3, X1 - X0, 3, '#a5713f'); r(X0 + t, 6, X1 - X0, 3, '#a5713f'); }
      if (B.corda) { corda(X1 + 10, -34 - sobe, X1 + 9, -60); corda(X1 + 9, -60, B.a + 8, B.ay - 22); }
      if (B.galho) { ctx.drawImage(OBJ.arvore, -98, -92, 76, 92); r(-86, -44, 60, 5, '#6d4229'); r(-86, -44, 60, 1, '#a5713f'); }
      os2(B);
    },
    carcaca(B) {
      [-170, -128, 118, 160].forEach(x => arv(x)); r(-20, -4, 124, 10, 'rgba(60,45,35,.35)'); poe(OBJ.toxodonte, 42, 8, 1.25); if (B.tirou < 1) r(-19, 2, 12, 3, '#fff6e0');
      B.ur.forEach((u, i) => { if (u.voa) ctx.drawImage(OBJ.urubu.voa[quadro(7 + i % 3)], Math.round(u.x - 13), Math.round(u.y - 12)); else ctx.drawImage(OBJ.urubu.pousa[calmo.matches ? 0 : Math.sin(relogio * 3 + i * 2) > .3 ? 1 : 0], Math.round(u.x - 7), Math.round(u.y - 18)); });
      for (let i = 0; i < 6 && !calmo.matches; i++) r(42 + Math.cos(relogio * (3 + i % 3) + i * 2) * (20 + i * 5), -30 + Math.sin(relogio * 5 + i) * 9, 1, 1, '#1b1420');
      os2(B); if (B.fogo) tocha(B.a + (B.ad === 'dir' ? 14 : -14), B.ay - 30);
      if (B.bx != null) { chaoSombra(B.bx, 44); B.onca ? poe(BICHO.onca, B.bx, 6 - (B.bAnda ? quadro(8) : 0), 1.5, B.bd) : poe(OBJ.sabre[B.bAnda ? quadro(8) : 0], B.bx, 7, 1.5, -B.bd); }
    },
    cerco(B) {
      arv(-128); arv(118); ctx.drawImage(OBJ.defumador[1], -98, 2 - OBJ.defumador[1].height); for (let i = 0; i < 5; i++) { const q = (relogio * .22 + i / 5) % 1; r(-84 + i * 5, -52 - q * 30, 5, 4, `rgba(200,206,214,${(.4 * (1 - q)).toFixed(2)})`); }
      const F = -14, k = B.fogo, chama = quadro(8), g = ctx.createRadialGradient(F, -14, 4, F, -14, 60 + 70 * k); g.addColorStop(0, `rgba(255,176,70,${.45 + .2 * k})`); g.addColorStop(1, 'rgba(255,176,70,0)'); ctx.fillStyle = g; ctx.fillRect(F - 150, -150, 300, 230);
      if (B.bx != null) { chaoSombra(B.bx, 40); poe(BICHO.onca, B.bx, 4 - B.by - (B.bAnda ? quadro(8) : 0), 1.5, -B.bd, B.by > 4 ? -.15 : 0); if (B.carne) ctx.drawImage(ICONES.carneD, Math.round(B.bx + B.bd * 24 - 7), -24, 14, 14); }
      [44, 58, 50].forEach((x, i) => ctx.drawImage(OBJ.espinheiro, x - 15, -24 + i * 7));
      // Fora da luz só se vê o olho.
      if (B.olhos && Math.sin(relogio * 1.7) > -.9) for (const x of [84, 92]) { r(x, -18, 4, 3, '#d8f08a'); r(x + 1, -18, 1, 3, '#1b1420'); }
      r(F - 12, 2, 24, 4, '#4a2c1c'); r(F - 9, 0, 20, 3, '#7b4f30'); for (let i = 0; i < 5; i++) { const h = (9 + (i === 2 ? 9 : i % 2 * 5) + (chama ^ i & 1) * 3) * (.8 + k * .9); r(F - 9 + i * 4, 1 - h, 4, h, '#ff9b3d'); r(F - 8 + i * 4, 1 - h * .55, 2, h * .55, '#ffe27a'); }
      os2(B); if (B.tocha) tocha(B.h + 15, B.hy - 32);
    },
    manada(B) {
      r(-500, -26, 1000, 15, '#4aa8d8'); for (let i = 0; i < 22; i++) r(-240 + (i * 53 + relogio * 6) % 480, -24 + i * 5 % 12, 14, 1, '#dff3f5'); r(-500, -12, 1000, 4, '#c9b27a');
      for (const m of [...B.ms].sort((a, b) => a.y - b.y)) { r(m.x - 46 * m.k, m.y - 2, 92 * m.k, 5, 'rgba(25,45,35,.3)'); poe(OBJ.mastodonte[m.anda ? quadro(2.4) : 0], m.x, m.y, m.k, m.dir); if (m.orelha) poe(OBJ.orelha, m.x - 14 * m.k, m.y - 36 * m.k, m.k); }
      const P = B.pulsa; for (const [x, y, w, c] of [[-14, 9, 28, '#5f4630'], [-22, 11, 44, '#5f4630'], [-24, 13, 48, '#5f4630'], [-20, 19, 40, '#5f4630'], [-12, 11, 24, '#4aa8d8'], [-19, 13, 38, '#4aa8d8'], [-21, 15, 42, '#4aa8d8'], [-15, 19, 30, '#3f8fb8']]) r(x, y, w, x < -20 || c[1] === '4' ? 6 : 4, c); for (const a of [0, .45]) { const q = (P + a) % 1, w = 34 * q; if (P) { r(-w / 2, 16 - 5 * q, w, 1, '#dff3f5'); r(-w / 2, 16 + 5 * q, w, 1, '#dff3f5'); } }
      if (B.bosta) { r(24, 6, 16, 6, '#5f4630'); r(27, 3, 10, 5, '#6b5334'); for (let i = 0; i < 6; i++) r(26 + i * 2, 5 + i % 3 * 2, 2, 1, '#e3c778'); }
      if (B.trilha) for (let i = 0; i < 12; i++) r(-190 + i * 32, 0 + i % 2 * 5, 15, 5, '#a97c4f');
      if (B.grossa) { r(-92, -500, 26, 506, '#6d4229'); r(-92, -500, 7, 506, '#a5713f'); for (let i = -20; i < 14; i++) r(-85 + (i + 20) * 7 % 17, -165 + i * 12, 2, 9, '#4a2c1c'); r(-97, -1, 36, 7, '#6d4229'); r(-103, 3, 12, 5, '#6d4229'); r(-66, 3, 12, 5, '#5a3520'); }
      os2(B); for (let i = 0; i < 9; i++) if (hash(i, 77) > .3) ctx.drawImage(OBJ.capim, -110 + i * 26, 34 - OBJ.capim.height);
    },
  };
  OBJ.orelha = desenho(20, 24, ({ r, bola }) => { bola(9, 11, 9, 11, ['#a07a58', '#7d5c40', '#46301f']); r(5, 6, 6, 11, '#b98a6c'); });
  CINE.PLANOS.bicho = hy => {
    const B = fila[0].B, chao = Math.min(vh - 30, hy + (B.galho ? 52 : 30)), cx = Math.round(vw / 2), t = B.treme && !calmo.matches ? Math.round(Math.sin(relogio * 70) * B.treme) : 0, z = Math.min(1, (chao - CINE.topo()) / { cercado: 98, manada: 92 }[B.lugar] || 1), onde = (x, y) => ({ x: cx + (x - B.cam) * z, y: chao + y * z - 48 * (z - 1) });
    if (B.mexe) B.mexe(); heroi.tela = onde(B.h, B.hy); amigo.tela = onde(B.a, B.ay);
    ctx.save(); ctx.translate(cx + t, chao + (t >> 1)); ctx.scale(z, z); ctx.translate(-Math.round(B.cam * z) / z, 0); fundo(B); DO_MEIO[B.lugar](B); if (B.po) CINE.poeira(B.poX, 2, B.po, 30, 70); ctx.restore();
    if (B.hora === 'noite') { const g = ctx.createRadialGradient(cx, chao - 20, 30, cx, chao - 20, Math.max(vw, vh) * .6); g.addColorStop(0, 'rgba(10,10,30,0)'); g.addColorStop(1, 'rgba(10,10,30,.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh); }
    if (B.breu) r(0, 0, vw, vh, `rgba(20,14,22,${B.breu.toFixed(2)})`);
  };

  /* ---------- AS CENAS ---------- */
  const FERA = 2 * DIA, folga = () => !S.fera || S.tempo - S.fera > FERA, bem = () => ajuda() && S.vida >= 65 && !ferido() && !S.virose && !(S.enjoo > 0) && !temporal.alvo;
  const abre = (lugar, o = {}) => [faz(tf => { amigo.ir = foco = null; tf.B = { lugar, hora: 'dia', cam: 0, h: -30, a: -58, hy: 0, ay: 0, hp: 'parado', ap: 'parado', hd: 'dir', ad: 'dir', qs: [], ur: [], ms: [], ...o }; }), { palco: 'bicho' }];
  const volta = [anima(.5, (p, tf) => { tf.B.breu = p; }), { palco: null }, faz(tf => { tf.B = null; Object.assign(amigo, { x: S.x - 26, y: S.y + 4 }); })];
  const an = (dura, f, fim) => anima(dura, (p, tf, dt) => f(p, tf.B, dt), fim && (tf => fim(tf.B))), ja = f => faz(tf => f(tf.B)), olho = (bicho, a = 'medo', b = 'medo') => ({ cine: () => ['pagina', 2, { bicho, quem: [['ele', a], ['outro', b]] }] });
  const naMata = vai(() => SAIDA_MATA, 0, 60, 6), acaba = xp => faz(() => { S.fera = S.tempo; ganhaXp(xp); }), clarao = an(.5, (p, B) => { B.breu = 1 - p; });

  /* Queixadas */
  const bicho = (x, y, k = 1) => ({ x, y, k, dir: -1, anda: 0 }), NO_GALHO = { h: -44, a: -70, hy: -44, ay: -44, galho: 1, feito: 1, corda: 1 };
  const entra = (B, i, de, ate, p) => { const q = B.qs[i]; q.anda = p < 1; q.come = p >= 1; q.x = vaiDe(de, ate, p); };
  const bate = [an(.18, (p, B) => { B.porta = 1 - p * p; }, B => { B.porta = 0; CINE.som.baque(); B.poX = 90; }), an(.7, (p, B) => { B.treme = 4 * (1 - p); B.po = p; }, B => { B.treme = B.po = 0; })];
  const desce = an(.8, (p, B) => { B.hy = B.ay = -44 * (1 - suave(p)); B.hp = B.ap = 'andar'; }, B => { B.hp = B.ap = 'parado'; });
  const levaTudo = n => { ganhaCoisa('carne', 4 * n); ganhaCoisa('couro', 2 * n); };
  const estoura = [desce, an(1, (p, B) => { B.treme = 1 + p * 4; if (Math.random() < .2) SOM.bate(); }), { cine: () => ['choque', .5, { lado: 1, vira: -1, im: OBJ.queixada[0] }] },
    ja(B => { fere(18); B.semPorta = 1; B.treme = 0; B.pano = 1; B.hp = B.ap = 'susto'; B.qs.forEach(q => { q.anda = 1; q.come = 0; }); }), diz('queixada_estoura', 0, 1),
    an(1, (p, B) => { B.ay = -44 * suave(Math.min(1, p * 2)); B.hy = -44 * suave(Math.max(0, p * 2 - 1)); B.qs.forEach(q => { q.x -= .5; }); }), an(2.4, (p, B, dt) => { B.qs.forEach((q, i) => { q.x -= dt * (100 + i * 18); }); if (Math.random() < .3) lascas(S.x + 20 - p * 60, S.y + 20, ['#a97c4f', '#d8b98a'], 3); }, B => { B.qs = []; B.hp = B.ap = 'parado'; }),
    diz('queixada_estoura', 1), faz(() => { S.cercadoRuim = 1; S.fugiram = 1; })];
  const fechaCedo = () => Math.random() < .1 ? [...bate, ...estoura] : [diz('queixada_cedo', 0, 1), ...bate, an(1.6, (p, B, dt) => { B.qs.forEach((q, i) => { if (i) { q.dir = 1; q.anda = 1; q.x += dt * 130; } }); }), diz('queixada_cedo', 1), faz(tf => { tf.pegou = 1; })];
  const enche = () => { let de; return [an(3.2, (p, B) => { de ||= B.qs.map(q => q.x); [30, 58, 46, 70, 76].forEach((x, i) => { if (i) entra(B, i, de[i], x, suave(Math.min(1, p * 1.5 - i * .1 < 0 ? 0 : p * 1.5 - i * .1))); }); }, () => {}),
    diz('queixada_cheio', 0, 1), ...bate, ...(Math.random() < .35 ? estoura : [diz('queixada_cheio', 1, 3), desce,
      an(.5, (p, B) => { B.porta = p; }), an(2, (p, B, dt) => { B.qs.slice(3).forEach(q => { q.dir = 1; q.anda = 1; q.come = 0; q.x += dt * 62; }); }), an(.2, (p, B) => { B.porta = 1 - p; }, () => SOM.bate()), diz('queixada_cheio', 3), faz(tf => { tf.pegou = 3; })])]; };
  const isca = (tem, n) => an(1.4, (p, B) => { B.hp = B.ap = 'pegar'; B.fruta = tem + Math.round(n * p); }, B => { B.hp = B.ap = 'parado'; S.inv.fruta = Math.max(0, S.inv.fruta - n); SOM.pega(); });

  /* Carcaça */
  const URUBUS = [[18, -28], [44, -42], [66, -44], [96, 10]], pousados = () => [...URUBUS.map(([x, y]) => ({ x, y })), ...[0, 1, 2].map(i => ({ voa: 1, gira: i * 2.1 }))];
  const roda = B => B.ur.forEach(u => { if (u.gira !== undefined) { u.gira += .012; u.x = 34 + Math.cos(u.gira) * 52; u.y = -100 + Math.sin(u.gira) * 14; } });
  const revoada = an(1.5, (p, B) => { roda(B); B.ur.forEach((u, i) => { if (u.gira === undefined) { u.voa = 1; u.x += 1.2 + i * .4; u.y -= 2 + i * .3; } }); }), limpa = (dura, ate) => an(dura, (p, B, dt) => { roda(B); B.hp = 'pegar'; B.ap = 'olhar'; B.ad = 'esq'; if ((B.t = (B.t || 0) + dt) > .5) { B.t = 0; SOM.bate(); } B.tirou = ate; }, B => { B.hp = B.ap = 'parado'; });
  const tudo = () => { const o = viu('sabre_luta'), dano = Math.random() < .45; return [diz('carcaca_tudo', 0, 1), limpa(2.4, 1), revoada, ja(() => CINE.som.vento()), diz('carcaca_tudo', 1), ja(B => { B.onca = o; B.bd = -1; B.bx = 190; B.fogo = 1; B.ad = 'dir'; }),
    an(1.8, (p, B) => { B.bAnda = 1; B.bx = vaiDe(190, 108, suave(p)); B.cam = vaiDe(0, fino() ? 34 : 16, suave(p)); B.hp = B.ap = 'susto'; }, B => { B.bAnda = 0; SOM.rosna(); }), olho(o ? 'onca' : 'sabre'), diz(o ? 'carcaca_onca' : 'carcaca_gato'),
    ...(dano ? [an(.3, (p, B) => { B.bx = vaiDe(108, B.h + 34, p * p); }), { cine: () => ['choque', .5, { lado: 1, vira: o ? 1 : -1, im: o ? BICHO.onca : OBJ.sabre[0] }] }, ja(B => { fere(20); B.pano = 1; B.bx = 60; })] : []),
    ja(B => { B.cam0 = B.cam; }), an(2.6, (p, B) => { B.hp = B.ap = 'andar'; B.h = B.h0 - 66 * p; B.a = B.a0 - 66 * p; B.cam = vaiDe(B.cam0, fino() ? -40 : -10, suave(p)); B.bAnda = p < .4; B.bx = Math.max(B.bx - 1, 46); }, B => { B.hp = B.ap = 'parado'; }), ...(dano ? [diz('carcaca_unhada')] : []), faz(() => ganhaCoisa('couro', 3))]; };
  const pouco = () => [diz('carcaca_pouco'), an(2, (p, B) => { roda(B); B.hp = B.ap = 'andar'; B.hd = B.ad = 'esq'; B.h = B.h0 - 90 * p; B.a = B.a0 - 90 * p; }), faz(() => ganhaCoisa('couro', 1))];

  /* Onça na base */
  const cercar = tudo => { const nova = !viu('cerco_noite'), risco = tudo ? (inteira('espada') ? .25 : .45) : .2, perde = Math.random() < risco; return [
    ...(tudo ? [ja(B => { B.tocha = 1; }), an(1, (p, B) => { B.hp = 'andar'; B.h = vaiDe(12, 26, p); }, B => { B.hp = 'parado'; }), diz('cerco_tocha')]
      : [faz(() => { S.inv.madeira = Math.max(0, S.inv.madeira - 6); S.energia = Math.max(5, S.energia - 20); }), an(2, (p, B, dt) => { B.hp = B.ap = 'pegar'; B.hd = 'esq'; B.fogo = p; if ((B.t = (B.t || 0) + dt) > .5) { B.t = 0; SOM.bate(); } }, B => { B.hp = B.ap = 'parado'; B.hd = 'dir'; }), diz('cerco_fogo')]),
    ...(perde ? [an(.8, (p, B) => { B.bx = vaiDe(84, 92, p); B.bd = -1; }), an(.4, (p, B) => { B.bx = vaiDe(92, B.h + 34, p); B.by = Math.sin(p * Math.PI) * 46; }, () => SOM.rosna()), { cine: () => ['choque', .5, { lado: 1, im: BICHO.onca }] },
      ja(B => { fere(17); B.pano = 1; B.by = 0; B.tocha = 0; B.hp = B.ap = 'susto'; S.inv.carneD = Math.max(0, S.inv.carneD - 3); B.bx = -50; B.carne = 1; B.bd = 1; }), an(1, (p, B) => { B.bAnda = 1; B.bx = vaiDe(-50, 60, p * p); B.by = Math.sin(Math.max(0, p * 2 - 1) * Math.PI) * 44; }), an(.7, (p, B) => { B.by = 0; B.bx = vaiDe(60, 190, p); }, B => { B.bx = null; B.quieto = 0; B.hp = B.ap = 'parado'; }), diz('cerco_perde')]
      : [an(1, (p, B) => { B.bx = 84 + Math.sin(p * 9) * 2; }, () => SOM.rosna()), ja(B => { B.bd = 1; }), an(1.8, (p, B) => { B.bAnda = 1; B.bx = vaiDe(84, 200, p * p); }, B => { B.bx = null; B.tocha = 0; B.quieto = 0; }), { espera: 1.6 }, diz('cerco_vence')]),
    faz(() => { S.viu.onca_primeira ??= S.tempo; calmaria = 6 * DIA; if (!perde) alegra(8); })]; };

  /* Mastodontes */
  const passada = B => { if (Math.floor(relogio * 1.6) !== B.pe) { B.pe = Math.floor(relogio * 1.6); CINE.som.baque(); B.tr = 1; } B.tr = Math.max(0, (B.tr || 0) - .04); B.treme = B.tr * 2; B.pulsa = (relogio * 1.6) % 1 || .01; };
  const embora = an(5, (p, B, dt) => { passada(B); B.ms.forEach(m => { m.anda = 1; m.orelha = 0; m.x -= dt * 62; m.dir = -1; }); B.trilha = p > .5; B.bosta = p > .6; }, B => { B.ms = []; B.treme = B.pulsa = 0; B.trilha = B.bosta = 1; });
  const quieto = () => [...(fino() ? [an(1.6, (p, B) => { B.cam = 78 * suave(p); }), { espera: 1 }, an(1.2, (p, B) => { B.cam = 78 * (1 - suave(p)); })] : [{ espera: 1 }]), embora, diz('manada_quieto'), faz(tf => { tf.nova = !S.trilha; S.trilha = 1; }), diz('manada_fecho')];
  const perto = () => { const vem = Math.random() < .6; return [diz('manada_perto', 0, 1), an(1, (p, B) => { B.hp = 'andar'; B.h = vaiDe(-34, -14, p); }, B => { B.hp = 'parado'; B.ms[0].orelha = 1; B.ms[0].dir = -1; }), diz('manada_perto', 1), ...(vem ? [olho('mastodonte'), diz('manada_carga', 0, 1),
    an(1.3, (p, B) => { B.ms[0].anda = 1; B.ms[0].x = vaiDe(B.m0, 34, p * p); if (fino()) B.cam = -26 * suave(p); B.treme = 3 * p; B.hp = 'susto'; B.a = vaiDe(-58, -100, suave(p)); B.ap = 'andar'; B.ad = 'esq'; if (Math.random() < .12) CINE.som.baque(); }, B => { B.ad = 'dir'; B.ap = 'susto'; }), diz('manada_carga', 1, 2), { cine: () => ['choque', .6, { lado: 1, vira: -1, im: OBJ.mastodonte[0] }] },
    ja(B => { fere(30); B.pano = 1; B.treme = 0; B.poX = -20; }), an(.7, (p, B) => { B.po = p; B.h = vaiDe(-14, -80, p); B.hy = -Math.sin(p * Math.PI) * 34; B.hp = 'susto'; }, B => { B.hy = B.po = 0; SOM.bate(); }), an(2.4, (p, B, dt) => { B.ms.forEach(m => { m.dir = 1; m.anda = 1; m.orelha = 0; m.x += dt * 70; }); passada(B); }, B => { B.ms = []; B.treme = 0; B.hp = B.ap = 'parado'; }), diz('manada_carga', 2), faz(() => { S.correu = 1; })]
    : [an(1.2, (p, B) => { B.hp = 'andar'; B.hd = 'dir'; B.h = vaiDe(-14, -34, p); }, B => { B.hp = 'parado'; B.ms[0].orelha = 0; }), ...quieto()])]; };

  const repete = (id, dias) => () => desde(id) > dias * DIA;
  HISTORIA.push(
    { id: 'queixada_rastro', ok: () => S.nivel >= 11 && viu('queixada_caminho') && S.tem.horta && S.horta.t > 5 && hora() > 5 && hora() < 11 && bem() && folga(), passos: () => { const { x, y } = LUGAR.horta; return [
      faz(tf => { tf.coisas = {}; [[-24, 16], [6, 22], [30, 12], [-4, 4]].forEach(([a, b], i) => { tf.coisas['r' + i] = { im: OBJ.revirada, x: x + a, y: y + b }; }); S.horta.t *= .5; }), vai(() => [x + 40, y + 14], 0, 32, 4), faz(() => { heroi.dir = 'esq'; }), diz('queixada_rastro'), { trab: [1.6, 'pegar', null, 'esq'] }, faz(tf => { tf.coisas = null; S.fera = S.tempo; })]; } },
    { id: 'queixada_plano', ok: () => viu('queixada_rastro') && desde('queixada_rastro') > 60 && claro() && !tardeAgora(), passos: () => [vai(naCabana), diz('queixada_plano')] },
    { id: 'queixada_arma', ok: () => viu('queixada_plano') && S.inv.madeira >= 14 && S.inv.corda >= 4 && S.inv.fruta >= 6 && podeSair() && ajuda() && !ferido(), passos: () => [naMata, ...abre('cercado', { feito: 0, porta: 0, h: 0, a: 74, ad: 'esq', cam: 12 }),
      faz(() => { S.inv.madeira -= 14; S.inv.corda -= 4; }), an(5.5, (p, B, dt) => { const passo = Math.floor(p * 9); B.feito = Math.floor(p * 9 + .3) / 9; B.hp = B.ap = 'martelar'; B.firme = 1; B.h = -28 + passo * 5; if ((B.t = (B.t || 0) + dt) > .42) { B.t = 0; SOM.bate(); } }, B => { B.feito = 1; B.firme = 0; B.hp = B.ap = 'parado'; }),
      an(1, (p, B) => { B.corda = 1; B.porta = suave(p); B.ap = 'pegar'; B.a = 112; }, B => { B.ap = 'parado'; }), isca(0, 6), { espera: .8 }, faz(() => { S.tem.cercado = true; SOM.pronto(); }), ...volta] },
    { id: 'queixada_ceva', ok: () => outroDia('queixada_arma') && podeSair() && ajuda() && S.inv.fruta >= 3, passos: () => [naMata, ...abre('cercado', { feito: 1, porta: 1, corda: 0, pegadas: 1, fruta: 0, h: -34, a: -62, cam: 12 }), diz('queixada_ceva'), isca(0, 3), ...volta] },
    { id: 'queixada_pega', denovo: () => desde('queixada_pega') > (S.fugiram ? 4 : 10) * DIA && S.inv.carne + S.inv.carneD < 4 && S.inv.fruta >= 6 && (!S.cercadoRuim || S.inv.madeira >= 5), ok: () => outroDia('queixada_ceva') && podeSair() && bem() && folga(), passos: () => { const nova = !viu('queixada_pega'); return [
      faz(() => { if (S.cercadoRuim) { S.inv.madeira -= 5; S.cercadoRuim = 0; } if (!nova) S.inv.fruta -= 6; S.fugiram = 0; }), naMata, ...abre('cercado', { ...NO_GALHO, porta: 1, fruta: 6, cam: 12, hora: 'dia', qs: [bicho(130, 6), bicho(170, 10), bicho(196, 2), bicho(224, 8, 1.1), bicho(244, 12, .6)] }),
      an(1.6, (p, B) => B.qs.forEach((q, i) => { q.anda = p < 1; q.x = [130, 170, 196, 224, 244][i] + 60 - 60 * suave(p); })), diz('queixada_espera', 0, 99, i => { if (i === 1) { const B = fila[0].B, t0 = relogio; B.mexe = () => entra(B, 0, 130, 30, Math.min(1, (relogio - t0) / 2.4)); } }),
      an(1.2, (p, B) => { B.mexe = null; B.x0 ??= B.qs[0].x; entra(B, 0, B.x0, 30, suave(p)); [1, 2, 3, 4].forEach(i => { const q = B.qs[i]; q.anda = p < 1; q.x = [0, 170, 196, 224, 244][i] - 52 * suave(p); }); }), olho('queixada', 'medo', 'firme'),
      { decide: 'Já tem um lá dentro. E agora?', opcoes: [['Fechar já', 'um só, mas certo', .65, fechaCedo], ['Esperar encher', 'mais carne, porta mais fraca', .35, enche]] }, ...volta, faz(tf => { if (tf.pegou) levaTudo(tf.pegou); }), acaba(18)]; } },

    { id: 'carcaca_urubu', denovo: repete('carcaca_urubu', 12), ok: () => S.nivel >= 12 && viu('sabre_caminho') && S.tem.tocha && podeSair() && hora() < 11 && bem() && folga(), passos: () => { const nova = !viu('carcaca_urubu'); return [
      vai(naCabana), ...abre('ceu', { h: -34, a: -62, ur: [0, 1, 2, 3, 4].map(i => i) }), { espera: 1.4 }, ...(nova ? [diz('carcaca_urubu')] : [{ espera: 2 }]), { palco: null }, faz(() => Object.assign(amigo, { x: S.x + 30, y: S.y + 4 })),
      naMata, ...abre('carcaca', { h: -110, a: -138, ur: pousados(), tirou: 0, fogo: 1 }), an(2.4, (p, B) => { roda(B); B.hp = B.ap = 'andar'; B.h = vaiDe(-110, -36, p); B.a = vaiDe(-138, -64, p); }, B => { B.hp = B.ap = 'parado'; B.h0 = B.h; B.a0 = B.a; }), ...(nova ? [{ cine: () => ['revela', 2.4, { im: OBJ.toxodonte, dois: 1 }] }, diz('carcaca_chega'), diz('carcaca_ensina')] : []), limpa(2.6, .5),
      { decide: 'Já tem dente na mão. E agora?', opcoes: [['Pegar pouco e sair', 'rápido e sem susto', .6, pouco], ['Pegar tudo', 'mais couro, mas demora', .4, tudo]] }, ...volta, faz(() => { S.dente = 1; }), acaba(16)]; } },
    { id: 'carcaca_colar', ok: () => !!S.dente && outroDia('carcaca_urubu') && ajuda() && hora() > 5.5 && hora() < 18.5, passos: () => [vai(naCabana), { cine: () => ['revela', 2.2, { im: OBJ.colarDente, dois: 0 }] }, faz(() => { S.colar = 1; }), diz('carcaca_colar')] },

    { id: 'cerco_rastro', ok: () => S.nivel >= 13 && S.tem.defumador && S.inv.carneD >= 3 && S.tem.tocha && hora() > 4.6 && hora() < 11 && bem() && folga(), passos: () => { const { x, y } = LUGAR.defumador; return [
      faz(tf => { tf.coisas = {}; for (let i = 0; i < 5; i++) tf.coisas['p' + i] = { im: OBJ.pegadaOnca, x: x - 46 + i * 19, y: y + 24 - i % 2 * 7 }; }), vai(() => [x - 34, y + 14], 0, 74, 4), faz(() => { heroi.dir = 'baixo'; }), diz('cerco_rastro'), faz(tf => { tf.coisas = null; S.fera = S.tempo; })]; } },
    { id: 'cerco_cerca', ok: () => viu('cerco_rastro') && !S.tem.cercaE && S.inv.madeira >= 8 && S.inv.fibra >= 6 && claro() && !tardeAgora() && ajuda(), passos: () => { const { x, y } = LUGAR.defumador; return [vai(() => [x - 34, y + 14], 0, 74, 4), diz('cerco_cerca', 0, 1), faz(() => { S.inv.madeira -= 8; S.inv.fibra -= 6; }), { trab: [2.6, 'pegar', null, 'dir'] }, faz(() => { S.tem.cercaE = true; SOM.pronto(); lascas(x, y, ['#7b5a34', '#d8c08a'], 12); }), diz('cerco_cerca', 1)]; } },
    { id: 'cerco_noite', denovo: repete('cerco_noite', 10), ok: () => !!S.tem.cercaE && viu('cerco_cerca') && S.inv.carneD >= 2 && S.tem.fogueira && !quebrou('fogueira') && hora() >= 18.2 && hora() < 20.5 && bem() && (S.tempo - S.fera > DIA * .3), passos: () => [vai(naFogueira, 0, 64, -4),
      ...abre('cerco', { hora: 'noite', h: 12, a: -42, fogo: 0, quieto: 1, by: 0, olhos: viu('cerco_noite') ? 1 : 0 }), { espera: 2.4 }, diz('cerco_noite'), ja(B => { B.olhos = 1; SOM.rosna(); }), { espera: 1.6 }, olho('onca'), an(1.4, (p, B) => { B.olhos = 0; B.bd = -1; B.bAnda = 1; B.bx = vaiDe(140, 84, suave(p)); B.hp = B.ap = 'susto'; }, B => { B.bAnda = 0; B.hp = B.ap = 'parado'; }),
      { decide: 'Ela quer a carne. E agora?', opcoes: [['Alimentar o fogo', 'gasta lenha e braço', .7, () => cercar(false)], ['Ir com a tocha', 'de frente, sem correr', .3, () => cercar(true)]] }, ...volta, acaba(20)] },

    { id: 'manada', denovo: () => desde('manada') > (S.correu ? 5 : 20) * DIA, ok: () => S.nivel >= 14 && !!S.viagens.margem && viu('amigo_corda') && podeSair() && bem() && folga(), passos: () => { const nova = !viu('manada'); return [...praMargem(), faz(tf => { tf.k = null; S.correu = 0; }),
      ...abre('manada', { h: -34, a: -58, grossa: 1, pulsa: 0, m0: 78, ms: [{ x: 250, y: 0, k: 1.15, dir: -1 }, { x: 345, y: 3, k: .5, dir: -1 }, { x: 420, y: -8, k: .95, dir: -1 }] }), an(2.4, (p, B) => { passada(B); B.hp = 'olhar'; }, B => { B.hp = 'parado'; }), ...(nova ? [ja(B => { B.pulsa = 0; }), diz('manada_sinal')] : []),
      an(4, (p, B) => { passada(B); [78, 158, 236].forEach((x, i) => { const m = B.ms[i]; m.anda = p < 1; m.x = vaiDe([250, 330, 420][i], x, suave(p)); }); }, B => { B.treme = B.pulsa = 0; }), ...(nova ? [{ cine: () => ['revela', 2.8, { im: OBJ.mastodonte[0], dois: 1 }] }, diz('manada_chega')] : []),
      { decide: 'Eles pararam pra beber. E agora?', opcoes: [['Ficar quieto', 'olhar por onde eles andam', .8, quieto], ['Chegar mais perto', 'pra ver o pequeno', .2, perto]] },
      faz(tf => { tf.k = 'margem'; }), { palco: 'viagem' }, ...praCasa(), faz(tf => { tf.B = null; }), acaba(25), { cartao: () => S.trilha ? { selo: 'Uma estrada de graça', ic: 'pe', nome: 'O caminho da manada', txt: 'Chão firme e água por perto. Eles acharam primeiro.', efeitos: ['A viagem pra Outra Margem ficou mais curta', 'A horta dá 2 frutas a mais'] } : { selo: 'Inteiro. Quase.', ic: 'pe', nome: 'A mãe da manada', txt: 'Ela tinha razão. Dá pra tentar de novo daqui a uns dias, mais longe.', efeitos: [] } }]; } },
  );
  DE_NOITE.add('cerco_noite');
  // O que juntar pra cada plano aparece na sugestão, como qualquer outra obra.
  OBJETIVOS.unshift(
    { id: 'cercado', txt: 'Fazer um cercado pros porcos do mato', quando: () => viu('queixada_plano'), ok: () => viu('queixada_arma'), passo: () => S.inv.corda < 4 ? rumoA('corda', 'corda', 4 - S.inv.corda) : S.inv.madeira < 14 ? irPegar('madeira', 14 - S.inv.madeira, 'pras toras do cercado') : S.inv.fruta < 6 ? irPegar('fruta', 6 - S.inv.fruta, 'pra deixar de isca') : null },
    { id: 'cercaE', txt: 'Cercar a casinha de defumar com espinho', quando: () => viu('cerco_rastro'), ok: () => !!S.tem.cercaE, passo: () => S.inv.madeira < 8 ? irPegar('madeira', 8 - S.inv.madeira, 'pros galhos de espinho') : S.inv.fibra < 6 ? irPegar('fibra', 6 - S.inv.fibra, 'pra amarrar os galhos') : null });
})();
