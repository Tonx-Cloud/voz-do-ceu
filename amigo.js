// O Felício: aparência, trabalho, a história dos dois e a caçada da preguiça-gigante.
/* ---------- DESENHOS ---------- */
const TOM_FELICIO = { [PELE]: '#8f5c3c', [PELE_S]: '#6e4229', [PELE_L]: '#ad7550', [CAB]: '#1f1a20', [CAB_L]: '#453840', [TANGA]: '#4f86a6', [TANGA_S]: '#346079', [ROUPA]: '#c9a552', [ROUPA_S]: '#94742f', [ROUPA_L]: '#e6cb80' };
const quadrosAmigo = new Map();
function quadroAmigo(pose, f, dir, ferramenta) {
  const v = S.tem.roupaC ? 'couro' : !!(S.gente.felicio && S.viu.amigo_trato), q = quadroHeroi(pose, f, dir, v, ferramenta);
  if (!quadrosAmigo.has(q)) quadrosAmigo.set(q, tinge(q, TOM_FELICIO));
  return quadrosAmigo.get(q);
}
const PELO = ['#a8835a', '#85633f', '#634728'], FOCINHO = ['#d0b184', '#b8956a', '#94744d'];
// De pé ela passa de três vezes a altura deles. É por isso que ninguém ganha dela na força.
const PREGUICA_EM_PE = desenho(48, 66, ({ r, bola }) => {
  bola(20, 42, 17, 20, PELO); bola(23, 24, 12, 14, PELO); bola(28, 10, 8, 8, PELO); bola(33, 12, 6, 5, FOCINHO); r(32, 8, 2, 2, PRETO); r(37, 11, 2, 2, PRETO); r(33, 16, 5, 1, '#5a3a26');
  r(8, 57, 10, 7, '#634728'); r(23, 57, 11, 7, '#634728'); r(30, 20, 11, 6, '#85633f'); r(38, 23, 6, 9, '#85633f'); [38, 41, 44].forEach(x => r(x, 32, 1, 5, '#fdf6e0')); r(11, 22, 6, 15, '#634728'); [11, 14].forEach(x => r(x, 37, 1, 4, '#fdf6e0'));
  for (let i = 0; i < 40; i++) r(8 + i * 11 % 26, 18 + i * 7 % 40, 1, 4, i % 2 ? '#a8835a' : '#634728');
});
const PREGUICA_DORME = desenho(64, 34, ({ r, bola }) => {
  bola(26, 17, 22, 14, PELO); bola(49, 23, 8, 7, PELO); bola(54, 25, 6, 5, FOCINHO); r(51, 22, 4, 1, PRETO); r(12, 27, 14, 5, '#634728'); r(34, 27, 12, 5, '#634728');
  for (let i = 0; i < 26; i++) r(8 + i * 11 % 34, 8 + i * 7 % 16, 1, 4, i % 2 ? '#a8835a' : '#634728');
});
OBJ.varal = [0, 1, 2].map(n => desenho(44, 34, ({ r, linha }) => {
  linha(4, 32, 6, 4, 2, '#6d4229'); linha(39, 32, 37, 4, 2, '#6d4229'); linha(4, 6, 39, 6, 2, '#a06f45');
  if (n === 1) for (let i = 0; i < 6; i++) { r(8 + i * 5, 7, 3, 12 + i % 2 * 3, i % 2 ? '#9a4a34' : '#b8584a'); r(8 + i * 5, 7, 1, 10, '#d98a70'); }
  if (n === 2) { r(8, 7, 28, 17, '#9a6030'); r(8, 7, 28, 2, '#c98a4a'); r(8, 22, 5, 4, '#6b3f1e'); r(30, 22, 6, 4, '#6b3f1e'); }
}));
OBJ.tanque = desenho(40, 22, ({ r, bola }) => { bola(19, 11, 18, 9, ['#a87a48', '#8a5f38', '#5f3f26']); bola(19, 11, 14, 6, ['#8a4a24', '#6b351a', '#4a2412']); r(12, 9, 12, 5, '#a8835a'); r(13, 9, 10, 1, '#c9a27a'); r(26, 12, 4, 1, '#b98350'); });
// Uma vara deitada em duas forquilhas, galhos encostados e folha por cima.
OBJ.abrigo = desenho(62, 42, ({ r, linha }) => {
  r(6, 30, 50, 9, '#2b1a22'); for (let i = 0; i < 9; i++) linha(9 + i * 5, 11, 4 + i * 6, 38, 2, i % 2 ? '#6d4229' : '#8a5a33');
  for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const x = 5 + i * 6 - j + j % 2 * 3, y = 8 + j * 5; r(x, y, 7, 6, ['#4f8f45', '#5d9a40', '#3a6f38'][(i + j) % 3]); r(x + 1, y, 1, 6, '#8cc152'); r(x + 4, y + 1, 1, 5, '#2f5c30'); }
  linha(4, 9, 57, 9, 2, '#a06f45'); linha(5, 39, 7, 5, 2, '#8a5a33'); linha(57, 39, 54, 5, 2, '#8a5a33'); r(9, 37, 44, 3, '#c9b85a'); r(12, 36, 38, 1, '#e6d47a');
});
// Casinha alta e estreita, sem janela: a fumaça sobe, seca o que está pendurado e sai pelas frestas da palha.
OBJ.defumador = [0, 1, 2].map(n => desenho(48, 62, ({ r, linha }) => {
  r(8, 24, 32, 35, '#6b4128'); for (let y = 25; y < 58; y += 4) { r(8, y, 32, 3, y % 8 < 4 ? '#8a5a38' : '#9a6a44'); r(8, y, 32, 1, '#b98350'); } r(8, 24, 3, 35, '#5a3420'); r(37, 24, 3, 35, '#5a3420');
  for (let i = 0; i < 9; i++) r(12 + i * 7 % 25, 27 + i * 11 % 29, 3, 2, '#a8683f'); // barro nas frestas
  r(15, 31, 18, 28, '#2b1a22'); r(17, 55, 14, 3, '#5a2a1c'); r(19, 54, 4, 2, '#ff9b3d'); r(25, 55, 3, 1, '#ffd45c');
  r(15, 34, 18, 2, '#a06f45');
  if (n === 1) for (let i = 0; i < 4; i++) { r(17 + i * 4, 35, 3, 11 + i % 2 * 3, i % 2 ? '#8a3f2c' : '#a8503e'); r(17 + i * 4, 35, 1, 10, '#cf7a5e'); }
  if (n === 2) { r(16, 35, 16, 14, '#9a6030'); r(16, 35, 16, 2, '#c98a4a'); r(16, 48, 4, 3, '#6b3f1e'); r(28, 48, 4, 3, '#6b3f1e'); }
  for (let i = 0; i < 12; i++) { const w = 6 + i * 3.4; r(24 - w / 2, 3 + i * 2, w, 3, i % 3 ? '#c9a23e' : '#dcb955'); } for (let i = 0; i < 14; i++) r(6 + i * 13 % 36, 12 + i * 5 % 14, 1, 3, '#96752a'); r(3, 26, 42, 2, '#8a6a26'); linha(24, 0, 24, 5, 2, '#6d4229');
}));
// Quadrado, pra não achatar no cartão e no "aprendeu".
ICONES.defumador = (() => { const c = document.createElement('canvas'); c.width = c.height = 62; c.getContext('2d').drawImage(OBJ.defumador[0], 7, 0); return c; })();
// Oito buracos em roda numa pedra chata. Cada cabeça tem o seu.
const BURACOS = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2 - Math.PI / 2; return [Math.round(36 + Math.cos(a) * 25), Math.round(18 + Math.sin(a) * 11)]; });
OBJ.laje = desenho(74, 40, ({ r, bola }) => {
  bola(36, 20, 35, 18, ['#9aa3a0', '#828b8b', '#626b70']); bola(36, 17, 33, 16, ['#b9c0b8', '#a4aca8', '#8d9695']);
  for (let i = 0; i < 22; i++) r(8 + i * 17 % 56, 6 + i * 7 % 22, 3 + i % 3, 1, i % 3 ? '#949d9b' : '#cdd3ca'); r(46, 24, 9, 1, '#747d80'); r(20, 9, 1, 6, '#747d80'); r(5, 23, 6, 2, '#6f9a55'); r(60, 11, 5, 2, '#6f9a55');
  BURACOS.forEach(([x, y]) => { bola(x, y, 5, 3, ['#4a5056', '#3d434a', '#30353c']); r(x - 3, y + 2, 7, 1, '#cdd3ca'); });
});
OBJ.emburrado = desenho(20, 24, ({ r, bola }) => {
  bola(9, 11, 8, 11, ['#b4b7ab', '#959a92', '#6f756f']); r(3, 13, 12, 8, '#959a92'); r(3, 20, 12, 2, '#6f756f'); r(1, 9, 2, 6, '#858b84'); r(16, 9, 2, 6, '#6f756f');
  r(3, 8, 5, 2, '#565c58'); r(11, 8, 5, 2, '#565c58'); r(7, 9, 2, 1, '#565c58'); r(10, 9, 2, 1, '#565c58'); r(4, 10, 3, 2, '#2f3436'); r(12, 10, 3, 2, '#2f3436');
  r(8, 10, 3, 5, '#b4b7ab'); r(8, 15, 3, 1, '#6f756f'); r(6, 17, 7, 1, '#3d4344'); r(5, 18, 1, 2, '#3d4344'); r(13, 18, 1, 2, '#3d4344'); r(4, 3, 4, 1, '#d2d4c8'); r(12, 5, 3, 1, '#6f9a55');
});
ICONES.emburrado = OBJ.emburrado;
// O segundo: olho apertado e a boca aberta no meio de um bocejo.
OBJ.bocejudo = desenho(20, 24, ({ r, bola }) => {
  bola(9, 11, 8, 11, ['#c0b9a6', '#a29a88', '#7a7264']); r(3, 13, 12, 8, '#a29a88'); r(3, 20, 12, 2, '#7a7264'); r(1, 8, 2, 7, '#918978'); r(16, 8, 2, 7, '#7a7264');
  r(4, 5, 4, 1, '#6a6256'); r(11, 5, 4, 1, '#6a6256'); r(3, 8, 5, 1, '#37322c'); r(11, 8, 5, 1, '#37322c'); r(4, 9, 3, 1, '#7a7264'); r(12, 9, 3, 1, '#7a7264');
  r(8, 8, 3, 3, '#c0b9a6'); bola(9, 15, 4, 5, ['#4a4038', '#352d28', '#241d1a']); r(7, 18, 5, 1, '#7d5a50'); r(5, 2, 5, 1, '#dcd6c4'); r(13, 3, 2, 1, '#6f9a55');
});
ICONES.bocejudo = OBJ.bocejudo;
OBJ.tear = desenho(40, 40, ({ r, linha }) => {
  linha(5, 38, 7, 3, 3, '#6d4229'); linha(34, 38, 32, 3, 3, '#6d4229'); linha(3, 5, 36, 5, 3, '#a06f45'); linha(5, 31, 34, 31, 3, '#8a5a33'); r(3, 4, 34, 1, '#dba869');
  for (let i = 0; i < 9; i++) r(9 + i * 2.5, 7, 1, 23, '#efe6cf'); r(8, 20, 23, 10, '#efe6cf'); for (let j = 0; j < 5; j++) r(8, 20 + j * 2, 23, 1, j % 2 ? '#cdbf9e' : '#fffaf0'); linha(6, 17, 34, 16, 2, '#c98a4a');
});
OBJ.pilao = desenho(20, 34, ({ r, linha, bola }) => { linha(13, 1, 9, 14, 3, '#dba869'); linha(14, 2, 10, 14, 1, '#a06f45'); r(3, 15, 13, 9, '#a06f45'); r(3, 15, 3, 9, '#dba869'); r(13, 15, 3, 9, '#6d4229'); bola(9, 15, 7, 2, ['#fff3cf', '#e9d9a8', '#6d4229']); r(7, 24, 6, 4, '#8a5a33'); r(4, 28, 11, 4, '#a06f45'); r(4, 31, 11, 1, '#6d4229'); });
OBJ.canoa = desenho(46, 18, ({ r }) => { r(1, 5, 5, 4, '#dba869'); r(39, 5, 5, 4, '#dba869'); r(4, 7, 38, 4, '#6d4229'); r(3, 8, 40, 5, '#a06f45'); r(3, 8, 40, 1, '#dba869'); r(6, 13, 34, 3, '#7b4f30'); for (let i = 0; i < 5; i++) r(8 + i * 7, 10, 4, 1, '#8a5a33'); });
OBJ.carroca = desenho(50, 32, ({ r, linha, bola }) => {
  linha(30, 16, 48, 12, 2, '#8a5a33'); r(4, 7, 30, 11, '#a06f45'); for (let j = 0; j < 3; j++) { r(4, 7 + j * 4, 30, 1, '#dba869'); r(4, 10 + j * 4, 30, 1, '#6d4229'); } r(4, 5, 3, 13, '#8a5a33'); r(31, 5, 3, 13, '#8a5a33');
  bola(18, 21, 9, 9, ['#c08c58', '#8a5a33', '#5a3624']); r(17, 13, 2, 17, '#5a3624'); r(10, 20, 17, 2, '#5a3624'); r(16, 19, 4, 4, '#e6b52e');
});
const BAMBU = desenho(16, 92, ({ r }) => { for (let j = 0; j < 9; j++) { r(6, 90 - j * 10 - 8, 4, 9, '#9cbf4a'); r(6, 90 - j * 10 - 8, 1, 9, '#d4e88a'); r(9, 90 - j * 10 - 8, 1, 9, '#5f8a34'); r(5, 90 - j * 10, 6, 1, '#5f8a34'); } [[1, 8], [10, 14], [0, 26], [11, 34], [2, 46]].forEach(([x, y], i) => { r(x, y, 5, 2, i % 2 ? '#5d9a40' : '#8cc152'); r(x + 1, y + 2, 3, 1, '#3a6f38'); }); });
// Do rio pra lá: água larga no começo e, do outro lado, campo aberto e bambu.
function pintaMargem(hx, hy, tf, X, r, objeto) {
  const y = hy - 3, d = tf.anda * 64, a = hx - d - 38, b = hx - d + 372;
  r(a, y - 12, b - a, vh, '#3f9cc9'); r(a, y - 12, b - a, 2, '#8fd3ea'); r(a, y + 24, b - a, vh, '#388fbb');
  for (let i = 0; i < 34; i++) { const x = a + ((hash(i, 2) * (b - a) - relogio * 16) % (b - a) + b - a) % (b - a); r(x, y - 7 + hash(i, 3) * 90, Math.min(11, b - x), 1, '#9fe0f0'); }
  [[a - 5, 5], [b, 6]].forEach(([x, w]) => r(x, y - 12, w, vh, '#8b8279'));
  for (let i = 0; i < 9; i++) { const x = b + 26 + i * 34; if (x > -20 && x < vw + 20 && Math.abs(x - X) > 34 && (i < 1 || i > 4)) objeto(BAMBU, x, y - 6 + i % 3 * 2); }
  objeto(OBJ.arvore, a - 24, y - 8); objeto(OBJ.arvore, a - 66, y - 6);
  // A família: mãe grande e dois filhotes, longe, sossegados.
  for (const [m, e, s] of [[104, .72, 1], [78, .36, 1], [130, .34, -1]]) { const im = BICHO.preguica, w = im.width * e, h = im.height * e; ctx.save(); ctx.translate(Math.round(b + m + 30), Math.round(y - 9 + (Math.floor(relogio * 1.5 + m) % 4 ? 0 : 1))); ctx.scale(s, 1); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); }
  // O pé de bambu que ele corta some aos poucos.
  for (let i = 0; i < 4; i++) if (i * 2 >= (tf.feito || 0)) objeto(BAMBU, X + 24 + i * 11, y + 5 + i % 2 * 4); else r(X + 22 + i * 11, y + i % 2 * 4, 4, 5, '#9cbf4a');
  for (let i = 0; i < 12; i++) { const x = b + 14 + i * 37; if (x < X - 40 || x > X + 90) objeto(OBJ.capim, x, y + 24 + i % 3 * 5); }
  if (tf.chao) ctx.drawImage(OBJ.bocejudo, Math.round(hx + 9), hy - 21);
}
// Os dois na viagem: sentados na canoa enquanto tem rio, a pé depois.
function pintaDupla(hx, hy, tf, q, r) {
  const agua = tf.k === 'margem' && naAgua(tf), anda = heroi.pose === 'andar', P = POSES, bal = agua && !calmo.matches ? Math.round(Math.sin(relogio * 2.2) * 1.4) : 0, esq = heroi.dir === 'esq';
  const fx = hx + (tf.buraco ? 34 : esq ? 30 : -30), pz = poseAmigo && poseAmigo !== 'parado' ? poseAmigo : agua && (anda || tf.enche) ? 'remar' : anda ? 'andar' : tf.par && !poseConversa && heroi.pose !== 'parado' ? 'pegar' : 'parado', dirF = tf.buraco ? 'esq' : heroi.dir === 'esq' ? 'esq' : 'dir';
  const f = quadroAmigo(pz, Math.floor(relogio * P[pz].v * (tf.enche ? 1.8 : 1)) % P[pz].q, dirF, null), eu = agua && !poseConversa ? quadroHeroi(anda ? 'remar' : 'parado', anda ? Math.floor(relogio * 4 + 2) % 4 : 0, heroi.dir, vesteDele(), null) : q;
  amigo.tela = { x: fx, y: hy };
  if (agua) {
    const y = hy + bal, x0 = Math.round(hx - (esq ? -15 : 15)) - 44, dentro = (im, x) => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, vw, y - 1); ctx.clip(); ctx.drawImage(im, Math.round(x - im.width / 2), y - 41); ctx.restore(); };
    r(x0 + 4, y - 6, 80, 8, '#4a2c1c'); if (tf.enche) r(x0 + 6, y - 4, 76, 5, '#9fe0f0');
    if (tf.leva) ctx.drawImage(OBJ[tf.leva], x0 + (esq ? 2 : 66), y - 23);
    dentro(f, fx); dentro(eu, hx);
    r(x0 - 3, y - 7, 8, 5, '#dba869'); r(x0 + 83, y - 7, 8, 5, '#dba869'); r(x0, y - 3, 88, 3, '#dba869'); r(x0 + 1, y, 86, 6, '#a06f45'); r(x0 + 6, y + 6, 76, 3, '#7b4f30'); for (let i = 0; i < 7; i++) r(x0 + 8 + i * 11, y + 2, 6, 1, '#8a5a33');
    // O remo passa por fora do casco: puxa a água pra trás e volta.
    [[hx, anda && !poseConversa, 0], [fx, pz === 'remar', 2.2]].forEach(([x, rema, fase]) => { if (!rema) return; const s = esq ? -1 : 1, v = Math.sin(relogio * (tf.enche ? 9 : 5) + fase); for (let i = 0; i <= 13; i++) r(x + s * (9 - i * v * .9), y - 15 + i * 2, 2, 3, i > 9 ? '#dba869' : '#6d4229'); r(x + s * (9 - 13 * v * .9) - 2, y + 9, 5, 5, '#dba869'); });
    r(x0 - 6, y + 9, 100, 2, '#dff3f5'); if (tf.enche && !calmo.matches) for (let i = 0; i < 6; i++) { const p = (relogio * 1.6 + i / 6) % 1; r(hx - 10 + i * 5 + p * 14, y - 8 - Math.sin(p * Math.PI) * 26, 2, 3, '#dff3f5'); }
    return;
  }
  const por = (im, x) => { r(x - 8, hy - 2, 16, 3, 'rgba(25,45,35,.3)'); ctx.drawImage(im, Math.round(x - im.width / 2), hy - 48); };
  if (!tf.buraco) { por(f, fx); return por(eu, hx); }
  // No buraco só aparece da cintura pra cima, e a corda vem da mão do amigo.
  r(hx - 24, hy - 6, 48, 12, '#6b5334'); r(hx - 21, hy - 5, 42, 9, '#2b1a22'); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, vw, hy + 1); ctx.clip(); ctx.drawImage(eu, Math.round(hx - eu.width / 2), hy - 32); ctx.restore(); r(hx - 21, hy + 1, 42, 4, '#4f3c26'); por(f, fx);
  if (tf.corda) for (let i = 0; i <= 24; i++) r(fx - 8 - i * .9, hy - 16 + Math.sin(i / 24 * Math.PI) * 5, 2, 2, i % 3 ? '#d3a845' : '#f0cf73');
}
OBJ.garra = desenho(12, 12, ({ r }) => { [1, 4, 7].forEach(x => { r(x, 1, 2, 6, '#fdf6e0'); r(x + 1, 6, 1, 3, '#d8ccb0'); }); r(0, 0, 10, 2, '#8a5a33'); });
Object.assign(ICONES, {
  pele: desenho(24, 24, ({ r, bola }) => { bola(11, 11, 8, 9, PELO); r(2, 3, 5, 5, '#85633f'); r(17, 3, 5, 5, '#85633f'); r(3, 17, 5, 4, '#634728'); r(16, 17, 5, 4, '#634728'); for (let i = 0; i < 12; i++) r(5 + i * 5 % 13, 4 + i * 7 % 14, 1, 3, i % 2 ? '#c9a27a' : '#634728'); }),
  couroC: desenho(24, 24, ({ r }) => { r(3, 5, 18, 14, '#9a6030'); r(3, 5, 18, 2, '#c98a4a'); r(3, 17, 18, 2, '#6b3f1e'); r(1, 7, 2, 10, '#c98a4a'); r(6, 10, 9, 1, '#b57a42'); r(9, 13, 8, 1, '#7d4c26'); }),
  sal: desenho(24, 24, ({ r, bola }) => { bola(11, 15, 10, 6, ['#a9623c', '#7f4229', '#552a1d']); bola(11, 12, 8, 4, ['#ffffff', '#e4eff4', '#b9ccd6']); r(9, 6, 5, 4, '#fff'); r(6, 8, 3, 3, '#e4eff4'); r(14, 8, 4, 3, '#e4eff4'); r(10, 6, 2, 1, '#cfe0ea'); }),
  carneD: desenho(24, 24, ({ r, linha }) => { linha(1, 4, 22, 4, 2, '#8a5a33'); [[3, 13], [9, 16], [15, 12]].forEach(([x, h]) => { r(x, 5, 5, h, '#7a3626'); r(x, 5, 2, h, '#b05a40'); r(x + 3, 8, 1, 2, '#f0e4d8'); r(x + 1, 12, 1, 1, '#f0e4d8'); r(x, 5 + h, 4, 1, '#55241a'); }); }),
  lancaG: desenho(24, 24, ({ r, linha }) => { linha(2, 21, 16, 7, 3, '#8a5a33'); linha(2, 20, 15, 7, 1, '#dba869'); r(13, 7, 5, 5, '#c98a4a'); linha(16, 7, 21, 2, 5, '#a4b0b2'); linha(17, 5, 21, 1, 2, '#dfe5e3'); }),
  roupaC: desenho(24, 24, ({ r, bola }) => { r(6, 6, 12, 14, '#9a6030'); r(6, 6, 3, 14, '#c98a4a'); r(16, 6, 2, 14, '#6b3f1e'); bola(5, 6, 4, 3, PELO); bola(17, 6, 4, 3, PELO); r(6, 15, 12, 2, '#5a3a26'); r(9, 4, 6, 3, '#6b3f1e'); r(8, 20, 3, 2, '#6b3f1e'); r(13, 20, 3, 2, '#6b3f1e'); }),
});

/* ---------- ELE NO MAPA ---------- */
const amigo = { x: 0, y: 0, dir: 'baixo', pose: 'parado', ferr: null, t: 0, some: false, tela: null };
let poseAmigo = null, cenaAtiva = false, ultimaHistoria = 0, ultimoPapo = 0;
const temAmigo = () => !!S.gente.felicio || !!(fila[0] && fila[0].id === 'amigo_grito');
const LUGAR_AMIGO = { x: 440, y: 0 }, achaPraia = () => { for (let y = 480; y > 380 && !LUGAR_AMIGO.y; y--) if (altura(440, y) > .07) LUGAR_AMIGO.y = y; };
function poeAmigo() { achaPraia(); if (S.gente.felicio) Object.assign(amigo, { x: LUGAR.fogueira.x + 36, y: LUGAR.fogueira.y + 8 }); else Object.assign(amigo, LUGAR_AMIGO); }
// Um não fica na frente do outro: se o lugar dele cai em cima do herói parado, ele trabalha um passo pro lado.
const LADO_A_LADO = 34;
function abreEspaco(x, y) {
  if (amigo.ir || heroi.pose === 'andar' || heroi.pose === 'dormir' || Math.abs(y - S.y) > 40 || Math.abs(x - S.x) >= LADO_A_LADO) return x;
  const s = Math.abs(x - S.x) > 6 ? Math.sign(x - S.x) : Math.sign(amigo.x - S.x) || 1, nx = S.x + s * LADO_A_LADO;
  return noRio(nx, y, 8) ? S.x - s * LADO_A_LADO : nx;
}
function andaAmigo(x, y, dt, v = 62) {
  x = abreEspaco(x, y);
  const dx = x - amigo.x, dy = y - amigo.y, d = Math.hypot(dx, dy);
  if (d < 3) return true;
  const p = Math.min(1, v * dt / d); amigo.x += dx * p; amigo.y += dy * p; amigo.pose = 'andar';
  amigo.dir = Math.abs(dx) > Math.abs(dy) * .8 ? dx > 0 ? 'dir' : 'esq' : dy > 0 ? 'baixo' : 'cima';
  return false;
}
// [cena, quanto traz, tipo de nó]. Peixe é no rio, não tem nó.
const TAREFAS_AMIGO = { madeira: ['dupla_madeira', 12, 'arvore'], pedra: ['dupla_pedra', 12, 'pedra'], fibra: ['dupla_fibra', 9, 'capim'], fruta: ['dupla_fruta', 8, 'arbusto'], peixe: ['dupla_pescar', 3, null] };
// Ele só usa a ferramenta que fizeram pra ele. Sem ela, vai na mão e rende metade.
const FERR_AMIGO = { madeira: ['machadoA', 'cortar'], pedra: ['picaretaA', 'minerar'], peixe: ['lancaA', 'espreitar'] };
const ajuda = () => !!S.gente.felicio && viu('amigo_comida');
function dividir(r, sozinho) {
  const [cenaDe, n] = TAREFAS_AMIGO[r], primeira = !S.pediu2[r];
  S.am = { r, n, feito: 0, sozinho }; S.pediu2[r] = (S.pediu2[r] || 0) + 1; amigo.no = null; pintaMenu();
  // A ordem inteira só na primeira vez e de vez em quando. Repetida toda hora, cansa.
  if (!sozinho || livreProPapo() && (primeira || Math.random() < .2)) { ultimoPapo = relogio; conversa(() => cenaGente(cenaDe + '_pedido')); }
}
// Anda até o recurso e trabalha. Devolve quanto saiu neste instante, quase sempre 0.
function colheAmigo(r, dt) {
  const tipo = TAREFAS_AMIGO[r][2], [ferr, pose] = FERR_AMIGO[r] || [], tem = ferr && S.tem[ferr];
  if (!tipo) { if (!andaAmigo(rioX(276) - 16, 276, dt)) return 0; amigo.dir = 'dir'; }
  else {
    if (!amigo.no || !amigo.no.q || amigo.no.tipo !== tipo && !(tipo === 'arvore' && amigo.no.tipo === 'palmeira')) amigo.no = nos.filter(k => k.q && (k.tipo === tipo || tipo === 'arvore' && k.tipo === 'palmeira') && !(fila[0] && fila[0].no === k)).map(k => [k, Math.hypot(k.x - amigo.x, k.y - amigo.y) + (Math.hypot(k.x - S.x, k.y - S.y) < 52 ? 90 : 0)]).sort((a, b) => a[1] - b[1]).map(k => k[0])[0];
    if (!amigo.no) { amigo.pose = 'pensar'; return 0; }
    const raio = NOS[amigo.no.tipo].raio + 7; if (!andaAmigo(amigo.no.x + (amigo.no.x > L / 2 ? -raio : raio), amigo.no.y + 1, dt, 74)) return 0;
    amigo.dir = amigo.x < amigo.no.x ? 'dir' : 'esq';
  }
  const dura = tipo ? (r === 'fibra' || r === 'fruta' ? 1 : 1.3) : tem ? 5 : 9; amigo.trab = (amigo.trab || 0) + dt * (S.tem.camaA ? 1.25 : 1);
  amigo.pose = tem ? !tipo && amigo.trab > dura - .7 ? 'fincar' : pose : 'pegar'; amigo.ferr = tem ? ferr : null;
  if (amigo.trab < dura) return 0;
  amigo.trab = 0;
  if (tipo) { amigo.no.treme = .2; amigo.no.q--; if (!amigo.no.q) amigo.no.volta = NOS[amigo.no.tipo].volta; }
  return tem && tipo ? 2 : 1;
}
const guardaDele = (r, n) => { S.inv[r] += n; if (S.tem.bau) S.bau[r] = (S.bau[r] || 0) + n; letreiros.push({ txt: `+${n}`, ic: r, x: amigo.x, y: amigo.y - 44, v: 1.6 }); };
// A ordem do jogador é dos dois: com dois itens na lista, cada um pega um; com um só, os dois vão nele.
function missaoDele() {
  const abertas = fila.filter(f => (f.t === 'pegar' || f.t === 'pescar') && TAREFAS_AMIGO[f.r] && (f.sempre || (f.feito || 0) < f.n));
  if (abertas.includes(amigo.tf) && (amigo.tf !== fila[0] || abertas.length === 1)) return amigo.tf;
  const nova = abertas.find(f => f !== fila[0]) || abertas[0] || null;
  if (nova && nova !== amigo.tf) { amigo.no = null; amigo.trab = 0; }
  return amigo.tf = nova;
}
function ajudaNaMissao(tf, dt) {
  const n = colheAmigo(tf.r, dt); if (!n) return;
  const g = tf.sempre ? n : Math.min(n, tf.n - (tf.feito || 0));
  tf.feito = (tf.feito || 0) + g; tf.dupla = (tf.dupla || 0) + g; guardaDele(tf.r, g); S.colhido[tf.r] = (S.colhido[tf.r] || 0) + g; ganhaXp(1);
}
// Na obra ele segura a outra ponta, e o serviço anda mais rápido.
function ajudaNaObra(f, dt) {
  const l = LUGAR[RECEITAS[f.k].onde || f.k]; if (!l || Math.hypot(l.x - amigo.x, l.y - amigo.y) > 230) return false;
  const campo = OBRA_RODA[f.k], [ax, ay] = campo ? campo[1] : [l.x + 32, l.y + 5];
  if (!andaAmigo(ax, ay, dt, 84)) return true;
  amigo.dir = campo && f.k !== 'rodaC' ? 'dir' : 'esq'; amigo.mao = true; amigo.pose = ['martelar', 'tecer', 'empilhar'].includes(heroi.pose) ? heroi.pose : heroi.pose === 'andar' ? 'parado' : 'pegar'; amigo.ferr = amigo.pose === 'martelar' ? 'martelo' : null;
  return true;
}
// Fome e sede dele. Ele não morre disso: só para o que estiver fazendo e vai cuidar.
const PRATO_DELE = r => r === 'carneD' ? 'carneA' : r;
function cuidaDele(dt) {
  const D = S.dele, f = fila[0], dorme = heroi.pose === 'dormir';
  if (!dorme) { D.sede = Math.max(0, D.sede - dt * 100 / (1.15 * DIA)); D.fome = Math.max(0, D.fome - dt * 100 / (1.6 * DIA)); }
  if (cenaAtiva || amigo.ir || longe()) return false;
  const temAgua = S.tem.talha ? S.agua >= 1 : S.achouRio;
  if (!amigo.mesa) {
    // Se o herói parou pra comer ou beber, ele aproveita e vai junto.
    if (temAgua && (D.sede < 40 || D.sede < 80 && f && f.t === 'beber')) amigo.mesa = { t: 'agua' };
    else if (comida() && (D.fome < 40 || D.fome < 80 && f && f.t === 'comer')) amigo.mesa = { t: 'comida', r: melhorPrato() };
    else return false;
    amigo.trab = 0; amigo.no = null; amigo.lida = null;
  }
  const M = amigo.mesa, rio = M.t === 'agua' && !S.tem.talha && !S.roda;
  const [x, y, lado] = M.t === 'comida' ? [LUGAR.fogueira.x + 34, LUGAR.fogueira.y + 8, 'esq'] : rio ? [rioX(S.y < 200 ? 200 : Math.min(340, S.y) + 14) - 14, S.y < 200 ? 200 : Math.min(340, S.y) + 14, 'dir'] : [LUGAR.filtro.x - 24, LUGAR.filtro.y + 4, 'dir'];
  if (M.t === 'comida' && !S.inv[M.r] || M.t === 'agua' && !temAgua) { amigo.mesa = null; return false; }
  if (M.r === 'carneD' && S.tem.defumador && !M.varal) { // passa na casinha de defumar antes
    if (!andaAmigo(LUGAR.defumador.x + 32, LUGAR.defumador.y + 6, dt, 78)) return true; // do outro lado: o herói pega pela esquerda
    amigo.dir = 'esq'; amigo.pose = 'pegar'; if ((amigo.trab += dt) < 1.4) return true;
    amigo.trab = 0; M.varal = true; return true;
  }
  if (!M.x) Object.assign(M, { x, y });
  if (!andaAmigo(M.x, M.y, dt, 78)) return true;
  amigo.dir = lado; amigo.trab += dt; const dura = M.t === 'agua' ? 2 : 3, q = Math.floor(amigo.trab / dura * 11.9) % 6;
  amigo.pose = M.t === 'agua' ? 'beber' : 'comer'; amigo.ferr = M.t === 'agua' ? rio && !S.tem.cabaca ? 'mao' : 'cuia' : `${PRATO_DELE(M.r)}:${q >= 3 ? 1 : 0}`; amigo.quadro = q;
  if (amigo.trab < dura) return true;
  if (M.t === 'agua') { if (S.tem.talha) S.agua--; D.sede = 100; SOM.gole(); }
  else { S.inv[M.r]--; if (S.bau[M.r] > S.inv[M.r]) S.bau[M.r] = S.inv[M.r]; D.fome = Math.min(100, D.fome + PRATOS[M.r] + 15); SOM.morde(); }
  amigo.trab = 0; amigo.mesa = null;
  if (livreProPapo() && Math.random() < .3) { ultimoPapo = relogio; conversa(() => M.t === 'comida' && f && f.t === 'comer' && Math.random() < .6 ? cenaGente('junto_comer') : fala('outro', varia('dele' + M.t, SATISFEITO[M.t]), 'parado')); }
  return true;
}
// O herói leva um balde e ele leva outro.
function ajudaNaAgua(dt) {
  const y = S.tem.rodaE ? 250 : 326;
  if (!amigo.balde) { if (!andaAmigo(rioX(y) - 15, y, dt, 78)) return; amigo.dir = 'dir'; amigo.pose = 'pegar'; amigo.ferr = 'cuia'; if ((amigo.trab = (amigo.trab || 0) + dt) < 1.4) return; amigo.trab = 0; amigo.balde = 1; return; }
  if (amigo.balde === 1) { if (!andaAmigo(LUGAR.fogueira.x + 34, LUGAR.fogueira.y + 5, dt, 78)) return; amigo.dir = 'esq'; amigo.pose = 'mexer'; amigo.ferr = 'agua'; if ((amigo.trab += dt) < 2.4) return; amigo.trab = 0; amigo.balde = 2; return; }
  if (!andaAmigo(LUGAR.filtro.x - 24, LUGAR.filtro.y + 4, dt, 78)) return;
  amigo.dir = 'dir'; amigo.pose = 'regar'; if ((amigo.trab += dt) < 1.4) return;
  amigo.trab = 0; amigo.balde = 0; if (S.agua < TALHA_CHEIA) despeja(6, amigo.x, amigo.y);
}
// O que ele adianta quando ninguém mandou nada: [vale a pena?, lugar, segundos, gesto, o que segura, o que acontece].
// Só mexe em sobra de material, pra nunca gastar o que o herói está juntando.
const AFAZERES = {
  covo: [() => S.tem.armadilha && S.covo.n >= 2 && precisaPeixe(), 'armadilha', 1.6, 'pegar', null, () => { guardaDele('peixe', S.covo.n); S.covo = { t: 0, n: 0 }; }],
  colhe: [() => S.tem.horta && S.horta.t >= 40, 'horta', 2.2, 'pegar', null, () => { S.horta = { t: -1, regada: false }; S.colheitas++; for (const [r, n] of Object.entries(daHorta())) guardaDele(r, n); }],
  planta: [() => S.tem.horta && S.horta.t < 0 && S.inv.fruta > 0 && S.colheitas > 0, 'horta', 2.4, 'pegar', 'semente', () => { S.inv.fruta--; S.horta = { t: 0, regada: false }; }],
  rega: [() => S.tem.horta && S.tem.cabaca && S.horta.t >= 0 && S.horta.t < 34 && !S.horta.regada, 'horta', 2, 'regar', null, () => { S.horta.regada = true; }],
  assa: [() => S.tem.fogueira && S.inv.peixe > 0 && S.inv.peixeA < 4, 'fogueira', 4, 'assar', 'peixeA', () => { S.inv.peixe--; guardaDele('peixeA', 1); }],
  corda: [() => S.tem.bancada && S.inv.fibra >= 14 && S.inv.corda < 4, 'bancada', 4, 'tecer', null, () => { S.inv.fibra -= 3; guardaDele('corda', 1); }],
  lasca: [() => S.tem.bancada && S.inv.pedra >= 14 && S.inv.lasca < 4, 'bancada', 4, 'martelar', 'martelo', () => { S.inv.pedra--; guardaDele('lasca', 1); }],
};
function fazAfazer(dt) {
  const f = fila[0], ocupado = k => f && (f.t === k || f.t === 'covo');
  if (!amigo.lida || !AFAZERES[amigo.lida][0]()) { amigo.trab = 0; amigo.lida = Object.keys(AFAZERES).find(k => AFAZERES[k][0]() && !(AFAZERES[k][1] === 'horta' ? ocupado('horta') : k === 'covo' && ocupado('covo'))); }
  if (!amigo.lida) return false;
  const [, onde, dura, pose, ferr, fim] = AFAZERES[amigo.lida], l = LUGAR[onde], lado = onde === 'armadilha' ? -20 : 32;
  if (!andaAmigo(l.x + lado, l.y + 5, dt)) return true;
  amigo.trab = (amigo.trab || 0) + dt; amigo.dir = lado < 0 ? 'dir' : 'esq'; amigo.pose = pose; amigo.ferr = pose === 'assar' ? `${ferr}:${Math.min(3, Math.floor(amigo.trab / dura * 4))}` : ferr;
  if (amigo.trab >= dura) { fim(); amigo.trab = 0; amigo.lida = null; }
  return true;
}
function trabalhaAmigo(dt) {
  const J = S.am, [cenaDe, n] = TAREFAS_AMIGO[J.r];
  if (J.feito < n) { J.feito += Math.min(colheAmigo(J.r, dt), n - J.feito); return; }
  const casa = S.tem.bau ? LUGAR.bau : LUGAR.fogueira;
  if (!andaAmigo(casa.x + 22, casa.y + 6, dt)) { amigo.leva = J.r; return; }
  guardaDele(J.r, J.feito); S.am = null; amigo.leva = null; amigo.parou = relogio; pintaMenu();
  if (livreProPapo() && Math.random() < .35) { ultimoPapo = relogio; conversa(() => cenaGente(cenaDe + '_volta')); }
}
const livreProPapo = () => !conversando && !pendente && !quemFala && !fechaCartao && !onca && !longe() && !(fila[0] && (fila[0].dentro || fila[0].t === 'encena' || fila[0].t === 'fazer')) && heroi.pose !== 'dormir' && relogio - ultimoPapo > 45;
function mexeAmigo(dt) {
  if (!amigo.x) poeAmigo();
  amigo.t += dt; amigo.some = false;
  if (!temAmigo()) return;
  if (fila[0] && (fila[0].palco || fila[0].longe && fila[0].dois)) return;
  if (cenaAtiva && conversando) { amigo.pose = 'parado'; if (Math.abs(S.x - amigo.x) > 14) amigo.dir = S.x > amigo.x ? 'dir' : 'esq'; else amigo.dir = 'baixo'; return; }
  amigo.ferr = null; amigo.mao = false; amigo.quadro = null;
  if (amigo.ir) { if (andaAmigo(amigo.ir.x, amigo.ir.y, dt, 74)) { amigo.pose = 'parado'; amigo.dir = 'baixo'; } return; }
  if (!S.gente.felicio) { amigo.pose = 'pensar'; return; }
  const h = hora();
  if (S.tem.cabana && S.viu.amigo_noite && (h >= 20.4 || h < 5.4)) { if (andaAmigo(LUGAR.cabana.x + 6, LUGAR.cabana.y + 6, dt)) amigo.some = true; return; }
  if (ajuda() && cuidaDele(dt)) return;
  if (h > 5.6 && h < 20 && viu('amigo_trato') && livreProPapo() && relogio - ultimoPapo > 130 && Math.hypot(S.x - amigo.x, S.y - amigo.y) < 130) {
    ultimoPapo = relogio; return void conversa(() => cenaGente(rabugento() ? (S.viu.fuiChato = S.tempo, Math.random() < .5 ? 'junto_ranzinza' : 'junto_rabugento') : viu('fuiChato') && S.feliz > 45 ? (delete S.viu.fuiChato, 'junto_desculpa') : Math.random() < .45 ? 'junto_admira' : fila.length ? 'junto_trabalho' : 'junto_mania'));
  }
  const f = fila[0], junto = ajuda() && !(S.am && !S.am.sozinho) && missaoDele();
  if (junto) {
    amigo.leva = amigo.lida = null;
    if (!conversando && !pendente && !fechaCartao && !onca && !viu('dupla_lista')) { S.viu.dupla_lista = S.tempo; ultimoPapo = relogio; return void conversa(() => cenaGente('dupla_lista')); }
    return ajudaNaMissao(junto, dt);
  }
  if (ajuda() && f && f.t === 'encher') return ajudaNaAgua(dt);
  amigo.balde = 0;
  if (ajuda() && f && f.t === 'fazer' && !f.andando && !(S.am && !S.am.sozinho) && ajudaNaObra(f, dt)) {
    if (amigo.mao && !f.papo) { f.papo = true; if (!conversando && !pendente && !quemFala && relogio - ultimoPapo > 90 && Math.random() < .35) { ultimoPapo = relogio; conversa(() => cenaGente('dupla_obra')); } }
    return;
  }
  if (S.am) return trabalhaAmigo(dt);
  // Sem ordem, ele fica perto do fogo. Com a pele de molho, fica perto do tanque, preocupado.
  if (ajuda() && h > 5.6 && h < 20 && fazAfazer(dt)) return;
  const l = S.tanque ? LUGAR.tanque : LUGAR.fogueira;
  if (andaAmigo(l.x + (S.tanque ? -28 : 36), l.y + 8, dt)) { amigo.pose = S.tanque && h > 7 && h < 9 ? 'mexer' : amigo.t % 14 < 4 ? 'pensar' : 'parado'; amigo.dir = S.tanque ? 'dir' : 'baixo'; }
  // Sem ordem pra dividir, no automático ele adianta o que está mais em falta. Nunca fica parado à toa.
  if (auto && ajuda() && h > 6 && h < 18 && relogio - (amigo.parou || 0) > 3) {
    const r = Object.keys(TAREFAS_AMIGO).filter(r => r !== 'peixe' || S.tem.fogueira && precisaPeixe()).sort((a, b) => S.inv[a] / TAREFAS_AMIGO[a][1] - S.inv[b] / TAREFAS_AMIGO[b][1])[0];
    if (S.inv[r] < TAREFAS_AMIGO[r][1] * 3) dividir(r, true);
  }
}
function poeNaCena(cena, sombra, ox, oy) {
  // Com a casinha pronta, a fumaça sai pela palha dela. Antes disso, era num varal aberto.
  if (S.tem.defumador) { if (S.varal === 1 || S.varal === 2 || fila[0] && fila[0].k === 'carneD') cena.push({ y: LUGAR.defumador.y + .1, f: () => { for (let i = 0; i < 7; i++) { const q = (relogio * .22 + i / 7) % 1; ctx.fillStyle = `rgba(226,230,230,${(.6 * (1 - q)).toFixed(2)})`; ctx.fillRect(Math.round(LUGAR.defumador.x - 14 + i * 5 + Math.sin(q * 7 + i) * 5) + ox, Math.round(LUGAR.defumador.y - 44 - q * 34) + oy, 5, 4); } } }); }
  else if (S.varal) cena.push({ y: LUGAR.varal.y, f: () => { const o = OBJ.varal[S.varal === 3 ? 0 : S.varal]; ctx.drawImage(o, LUGAR.varal.x - 22 + ox, LUGAR.varal.y - 32 + oy); if (S.varal < 3) for (let i = 0; i < 5; i++) { const q = (relogio * .3 + i / 5) % 1; ctx.fillStyle = `rgba(220,226,226,${(.6 * (1 - q)).toFixed(2)})`; ctx.fillRect(Math.round(LUGAR.varal.x - 12 + i * 6 + Math.sin(q * 8 + i) * 4) + ox, Math.round(LUGAR.varal.y - q * 46) + oy, 4, 4); } } });
  if (S.tanque) cena.push({ y: LUGAR.tanque.y - 8, f: () => ctx.drawImage(OBJ.tanque, LUGAR.tanque.x - 20 + ox, LUGAR.tanque.y - 14 + oy) });
  if (S.furo) cena.push({ y: LUGAR.cabana.y + .05, f: () => { const x = LUGAR.cabana.x + 10 + ox, y = LUGAR.cabana.y - 20 + oy; ctx.fillStyle = '#2b1a22'; ctx.fillRect(x, y, 15, 17); ctx.fillStyle = '#a06f45'; ctx.fillRect(x - 2, y + 3, 6, 2); ctx.fillRect(x + 11, y + 9, 7, 2); ctx.fillRect(x + 4, y + 20, 14, 3); ctx.fillRect(x + 16, y + 17, 3, 8); } });
  if (S.garra) cena.push({ y: LUGAR.cabana.y + .06, f: () => ctx.drawImage(OBJ.garra, LUGAR.cabana.x - 6 + ox, LUGAR.cabana.y - 31 + oy) });
  if (!temAmigo() || amigo.some) return;
  if (fila[0] && fila[0].dentro) return; // já está desenhado na cama, dentro da cabana
  const p = poseAmigo && cenaAtiva ? poseAmigo : amigo.pose, P = POSES[p], q = quadroAmigo(p, amigo.quadro ?? Math.floor(amigo.t * P.v) % P.q, amigo.dir, amigo.ferr);
  cena.push({ y: amigo.y, f: () => {
    sombra(amigo.x, amigo.y, 16); ctx.drawImage(q, Math.round(amigo.x - q.width / 2) + ox, Math.round(amigo.y - 48) + oy);
    if (amigo.leva) { const x = Math.round(amigo.x) + ox, y = Math.round(amigo.y) - 54 + oy; if (amigo.leva === 'tronco') { ctx.fillStyle = CONTORNO_CSS; ctx.fillRect(x - 23, y - 1, 46, 11); ctx.fillStyle = '#7b4f30'; ctx.fillRect(x - 22, y, 44, 9); ctx.fillStyle = '#a06f45'; ctx.fillRect(x - 22, y, 44, 3); ctx.fillStyle = '#dba869'; ctx.fillRect(x + 17, y + 1, 5, 7); } else ctx.drawImage(ICONES[amigo.leva], x - 7, y - 4, 14, 14); }
  } });
}

/* ---------- CONVERSA DE VERDADE ---------- */
const comNome = t => t.replace(/\{nome\}/g, S.nome || 'Tanguinha');
async function cenaGente(id, de = 0, ate = 99, aoFalar) {
  const l = CENAS_GENTE[id], v = l.length > 1 ? l[(S.vezCena[id] = ((S.vezCena[id] ?? -1) + 1) % l.length)] : l[0];
  cenaAtiva = true;
  try {
    for (const [i, [q, t, pose]] of v.slice(de, ate).entries()) {
      if (aoFalar) aoFalar(de + i);
      poseAmigo = q === 'outro' ? pose || 'falar' : 'parado';
      if (t === '...') { poseConversa = pose || 'olhar'; await espera(1600); continue; }
      await fala(q, comNome(t), q === 'outro' ? 'parado' : pose);
    }
  } finally { cenaAtiva = false; poseAmigo = null; }
}

/* ---------- A HISTÓRIA DOS DOIS ---------- */
const viu = id => S.viu[id] !== undefined, desde = id => viu(id) ? S.tempo - S.viu[id] : -1;
const outroDia = id => viu(id) && Math.floor(S.tempo / DIA) > Math.floor(S.viu[id] / DIA), claro = () => hora() > 5.6 && hora() < 17, tardinha = () => hora() >= 18.2 && hora() < 21;
const aPreguica = () => bichos.find(b => b.k === 'preguica'), conheceu = () => S.viuPreguica || S.nivel >= 7;
const vai = (x, y, ax = 26, ay = 2) => ({ vai: () => { const [a, b] = typeof x === 'function' ? x() : [x, y]; return { x: a, y: b, ax, ay }; } });
const diz = (id, de, ate, aoFalar) => ({ diz: [id, de, ate, aoFalar] }), faz = fn => ({ faz: fn });
const naFogueira = () => [LUGAR.fogueira.x - 28, LUGAR.fogueira.y + 10], naCabana = () => [LUGAR.cabana.x + 16, LUGAR.cabana.y + 36], arvorePerto = () => { const n = perto(nos.filter(n => n.q && n.tipo === 'arvore')) || S; return [n.x + 18, n.y + 2]; };
const arruma = l => { for (let i = nos.length; i--;) if (Math.abs(nos[i].x - l.x) < 36 && nos[i].y > l.y - 36 && nos[i].y < l.y + 24) nos.splice(i, 1); };
const ganhaCoisa = (r, n) => { S.inv[r] += n; if (S.tem.bau) S.bau[r] = (S.bau[r] || 0) + n; solta(`+${n}`, r); };
// A clareira fica fora do mapa, no fundo da mata: só se chega lá viajando.
const SAIDA_MATA = [214, 118];
const HISTORIA = [
  { id: 'lerdeza_arbusto', ok: () => S.nivel >= 3 && S.viuPreguica && claro() && !viu('lerdeza_horta') },
  { id: 'lerdeza_noite', ok: () => S.nivel >= 5 && conheceu() && S.tem.cabana && S.tem.fogueira && hora() >= 19.3 && hora() < 21 && !viu('lerdeza_golpe') },
  { id: 'lerdeza_horta', ok: () => S.nivel >= 7 && conheceu() && S.tem.horta && S.horta.t > 5 && claro(), passos: () => [vai(() => [LUGAR.horta.x + 40, LUGAR.horta.y + 8]), faz(() => { S.horta = { t: -1, regada: false }; }), diz('lerdeza_horta')] },
  { id: 'lerdeza_espanta', ok: () => S.nivel >= 9 && outroDia('lerdeza_horta') && S.tem.panela && S.tem.tocha && claro() && !viu('lerdeza_golpe') },
  { id: 'reliquia_1_acha', ok: () => S.nivel >= 8 && hora() > 5.8 && hora() < 13 && S.sede > 50 && S.fome > 40 && !(S.enjoo > 0), passos: () => { const sabia = S.viagens.gruta; return [
    vai(() => SAIDA_MATA, 0, 60, 6), faz(tf => { amigo.ir = null; Object.assign(tf, { k: 'altar', anda: 0 }); }), { palco: 'altar' }, { anda: .5 },
    faz(tf => { tf.chao = true; SOM.bate(); lascas(S.x + 14, S.y - 4, ['#c3cbc9', '#8cc152'], 10); }), diz('reliquia_1_acha'), faz(tf => { tf.chao = false; tf.leva = 'emburrado'; }), { anda: 1 },
    diz('reliquia_1_praia', 0, 1), { trab: [1.4, 'pegar', null, 'dir'] }, faz(tf => { tf.leva = null; S.reliquias[1] = 1; S.viu.reliquia_1_praia = S.tempo; SOM.bate(); lascas(S.x + 46, S.y + 14, ['#dfe5e3', '#ffe58a'], 14); }), diz('reliquia_1_praia', 1, sabia ? 2 : 99),
    { cartao: () => ({ selo: 'Achado!', ic: 'emburrado', nome: 'O Emburrado', txt: 'Uma cabeça de pedra que acordou com o pé esquerdo.', efeitos: ['A mochila aguenta 90 kg em vez de 60', 'Lugar novo: a Clareira das Pedras'] }) }, { anda: 0 }, { palco: null }]; } },
  // Ele chega.
  { id: 'amigo_grito', ok: () => S.nivel >= 10 && S.sonhos >= 6 && S.nome && S.tem.cabana && S.tem.fogueira && hora() > 5.6 && hora() < 14, passos: () => [
    faz(() => { S.gente.felicio = false; Object.assign(amigo, LUGAR_AMIGO, { ir: null }); }), diz('amigo_grito', 0, 3, i => i === 2 && focaEm(() => ({ x: amigo.x, y: amigo.y - 10 }), 6)), vai(LUGAR_AMIGO.x - 28, LUGAR_AMIGO.y, 28, 0), diz('amigo_grito', 3), diz('amigo_nome'), faz(() => { S.gente.felicio = true; S.viu.amigo_nome = S.tempo; }),
    { cartao: () => ({ selo: 'Chegou gente!', ic: 'rosto', nome: 'Felício', txt: 'Acha que tudo vai dar errado. Até agora, nada deu.', efeitos: ['Traz madeira, pedra, fibra, fruta e peixe', 'Peça no menu: Falar com o Felício'] }) }] },
  { id: 'amigo_comida', ok: () => viu('amigo_grito'), passos: () => [vai(naFogueira, 0, 64, -4), diz('amigo_comida'), diz('amigo_tronco', 0, 3), faz(() => { amigo.leva = 'tronco'; }), diz('amigo_tronco', 3), faz(() => { amigo.leva = null; ganhaCoisa('madeira', 6); S.viu.amigo_tronco = S.tempo; })] },
  { id: 'agua_dois', ok: () => viu('ferr_ideia') && S.tem.fornoBarro && claro(), passos: () => [vai(() => [LUGAR.filtro.x + 26, LUGAR.filtro.y + 4], 0, -52, 4), diz('agua_dois')] },
  { id: 'talha_pronta', ok: () => !!S.tem.talha, passos: () => [vai(() => [LUGAR.filtro.x + 28, LUGAR.filtro.y + 4], 0, -56, 4), diz('talha_pronta')] },
  { id: 'ferr_ideia', ok: () => viu('amigo_comida') && claro(), passos: () => [vai(() => [LUGAR.bancada.x - 30, LUGAR.bancada.y + 12], 0, 66, 0), diz('ferr_ideia')] },
  ...[['machado', 'machadoA'], ['picareta', 'picaretaA'], ['lanca', 'lancaA']].map(([c, k]) => ({ id: 'ferr_' + c, ok: () => !!S.tem[k], passos: () => [vai(() => [LUGAR.bancada.x - 30, LUGAR.bancada.y + 12], 0, 40, 0), { trab: [.8, 'pegar', null, 'dir'] }, faz(() => { SOM.pega(); lascas(amigo.x, amigo.y - 20, ['#ffd45c', '#fff'], 10); }), diz('ferr_' + c)] })),
  { id: 'amigo_noite', ok: () => viu('amigo_comida') && tardinha(), passos: () => [vai(naCabana), diz('amigo_noite')] },
  { id: 'amigo_voz', ok: () => outroDia('amigo_noite') && claro(), passos: () => [vai(arvorePerto), diz('amigo_voz'), diz('amigo_acredita'), diz('amigo_trato'), faz(() => { S.viu.amigo_acredita = S.viu.amigo_trato = S.tempo; pintaMenu(); })] },
  { id: 'cama_ideia', ok: () => outroDia('amigo_noite') && viu('ferr_ideia') && S.tem.cabana && hora() > 5.6 && hora() < 12, passos: () => [vai(naCabana), diz('cama_ideia')] },
  { id: 'cama_pronta', ok: () => !!S.tem.camaA, passos: () => [vai(naCabana), diz('cama_pronta')] },
  { id: 'amigo_onde', ok: () => viu('amigo_trato') && tardinha(), passos: () => [vai(naFogueira, 0, 64, -4), diz('amigo_onde')] },
  // A casa cai, e eles decidem.
  { id: 'lerdeza_ataque', ok: () => outroDia('amigo_onde') && tardinha() && S.tem.cabana, passos: () => [vai(() => [LUGAR.cabana.x - 34, LUGAR.cabana.y + 34], 0, 30, 6),
    faz(() => { const p = aPreguica(); Object.assign(p, { some: false, x: LUGAR.cabana.x + 58, y: LUGAR.cabana.y + 14, lado: -1, anda: false, t: 60 }); S.furo = 1; S.viuPreguica = true; S.horta = { t: -1, regada: false }; SOM.rosna(); lascas(LUGAR.cabana.x + 20, LUGAR.cabana.y - 12, ['#a06f45', '#dba869', '#6d4229'], 26); focaEm(() => ({ x: LUGAR.cabana.x + 20, y: LUGAR.cabana.y }), 5); }),
    diz('lerdeza_ataque', 0, 4, i => { if (i === 3) { S.vida = Math.max(20, S.vida - 15); lascas(S.x, S.y - 20, ['#ffd45c', '#fff'], 10); } }), diz('lerdeza_ataque', 4), faz(() => { const p = aPreguica(); p.some = true; ronda = 120; })] },
  { id: 'lerdeza_decide', ok: () => outroDia('lerdeza_ataque') && claro(), passos: () => [vai(naCabana), diz('lerdeza_decide'), faz(() => { S.furo = 0; })] },
  { id: 'lerdeza_marra', ok: () => viu('lerdeza_decide') && claro() && hora() < 15, passos: () => [faz(() => { const p = aPreguica(); if (p.some) Object.assign(p, achaPonta() || { x: p.x0, y: p.y0 }, { some: false }); p.x0 = p.x; p.y0 = p.y; }), vai(() => [aPreguica().x - 74, aPreguica().y + 6], 0, -30, 6), faz(() => { const p = aPreguica(); heroi.dir = 'dir'; tiro = { x: S.x, y: S.y - 20, tx: p.x - 10, ty: p.y - 22, t: 0, fim: () => { SOM.bate(); lascas(p.x - 14, p.y - 22, ['#a06f45', '#c3cbc9'], 12); } }; S.uso.lanca = 0; }), { espera: .8 }, diz('lerdeza_marra')] },
  { id: 'lerdeza_lanca', ok: () => viu('lerdeza_marra'), passos: () => [vai(() => [LUGAR.bancada.x - 30, LUGAR.bancada.y + 12], 0, 66, 0), diz('lerdeza_lanca'), faz(() => { aprendeu('lancaG'); })] },
  // Sal antes da caçada: quando a carne chegar, já dá pra guardar.
  { id: 'lerdeza_sal', ok: () => viu('lerdeza_lanca') && S.tem.panela && hora() > 5.6 && hora() < 16, passos: () => [
    vai(() => { achaPraia(); return [LUGAR_AMIGO.x, LUGAR_AMIGO.y + 3]; }, 0, 32, -2), diz('lerdeza_sal'), { trab: [2.4, 'pegar', 'cuia', 'baixo'] }, faz(() => { SOM.gole(); lascas(S.x, S.y + 2, ['#9fe0f0', '#fff'], 10); }),
    vai(() => [LUGAR.fogueira.x - 32, LUGAR.fogueira.y + 4], 0, 68, 2), { trab: [5, 'ferver', null, 'dir'] }, faz(() => { ganhaCoisa('sal', 6); aprendeu('sal'); }), diz('lerdeza_sal_po')] },
  { id: 'lerdeza_lanca_pronta', ok: () => S.tem.lancaG && viu('lerdeza_lanca'), passos: () => [diz('lerdeza_lanca_pronta'), diz('lerdeza_plano'), faz(() => { S.viu.lerdeza_plano = S.tempo; })] },
  { id: 'lerdeza_golpe', ok: () => outroDia('lerdeza_lanca_pronta') && viu('lerdeza_sal') && hora() > 5.8 && hora() < 13 && S.sede > 40 && S.fome > 30, passos: () => [
    vai(() => [aPreguica().x0 - 40, aPreguica().y + 10], 0, -24, 4),
    { palco: 'rastro' }, diz('lerdeza_rastro'), { palco: 'isca' }, diz('lerdeza_isca', 0, 4, i => { if (i === 2) mudaPalco('segue'); }), { palco: 'afunda' }, diz('lerdeza_isca', 4), { palco: 'susto' }, diz('lerdeza_susto'),
    { palco: 'golpe' }, diz('lerdeza_golpe', 0, 5), { palco: 'cai' }, { espera: 2.6 }, { palco: 'silencio' }, diz('lerdeza_silencio'), diz('lerdeza_respeito'), { palco: null },
    faz(() => { const p = aPreguica(); if (p) p.volta = 1e9; S.viu.lerdeza_respeito = S.viu.lerdeza_golpe = S.tempo; ganhaCoisa('pele', 4); ganhaXp(40); S.x = LUGAR.fogueira.x - 28; S.y = LUGAR.fogueira.y + 14; Object.assign(amigo, { x: S.x + 64, y: S.y }); }),
    { cartao: () => ({ selo: 'Os dois conseguiram', ic: 'lancaG', nome: 'Adeus, Dona Lerdeza', txt: 'Ele ficou na frente. E nada dela vai ser jogado fora.', efeitos: ['Carne pra muitos dias', 'Pele pra duas roupas'] }) }] },
  { id: 'lerdeza_defuma', ok: () => viu('lerdeza_golpe') && viu('lerdeza_sal') && hora() < 20, passos: () => [vai(naFogueira, 0, 64, -4), diz('lerdeza_defuma', 0, 2), { trab: [2.6, 'mexer', null, 'dir'] }, faz(() => { S.inv.sal = Math.max(0, S.inv.sal - 2); lascas(S.x + 14, S.y - 10, ['#fff', '#dcecf4'], 12); }), diz('lerdeza_defuma', 2), faz(() => aprendeu('defumador'))] },
  { id: 'lerdeza_carne', ok: () => viu('lerdeza_defuma') && S.tem.defumador && hora() < 20, passos: () => [vai(() => [LUGAR.defumador.x - 34, LUGAR.defumador.y + 6], 0, 70, 2), diz('lerdeza_carne', 0, 1), faz(() => { S.varal = 1; }), diz('lerdeza_carne', 1), faz(() => ganhaCoisa('carneD', 9))] },
  { id: 'lerdeza_osso', ok: () => outroDia('lerdeza_carne') && claro(), passos: () => [vai(naCabana), diz('lerdeza_osso', 0, 2), faz(() => { S.garra = 1; }), diz('lerdeza_osso', 2)] },
  // O couro, passo a passo.
  { id: 'couro_fede', ok: () => viu('lerdeza_osso') && claro(), passos: () => [vai(() => [rioX(LUGAR.tanque.y) - 52, LUGAR.tanque.y + 6], 0, 28, 2), diz('couro_fede')] },
  { id: 'couro_casca', ok: () => viu('couro_fede') && claro(), passos: () => [vai(arvorePerto), diz('couro_casca')] },
  { id: 'couro_molho', ok: () => viu('couro_casca') && claro(), passos: () => [vai(() => [LUGAR.tanque.x - 30, LUGAR.tanque.y + 6], 0, 60, 2), diz('couro_molho', 0, 1), faz(() => { arruma(LUGAR.tanque); S.tanque = 1; S.inv.pele = 0; S.bau.pele = 0; }), diz('couro_molho', 1)] },
  { id: 'couro_corte', ok: () => desde('couro_molho') > DIA * 3 && claro() && hora() < 14, passos: () => [vai(() => [LUGAR.tanque.x - 30, LUGAR.tanque.y + 6], 0, 60, 2), diz('couro_corte')] },
  { id: 'couro_amacia', ok: () => viu('couro_corte') && claro(), passos: () => [faz(() => { S.tanque = 0; }), diz('couro_amacia')] },
  { id: 'couro_fumaca', ok: () => viu('couro_amacia') && hora() < 19, passos: () => [vai(() => fumeiro(), 0, 64, 0), faz(() => { S.varal = 2; }), diz('couro_fumaca'), faz(() => { ganhaCoisa('couroC', 4); aprendeu('roupaC'); })] },
  { id: 'couro_roupa', ok: () => S.tem.roupaC && viu('couro_fumaca'), passos: () => [faz(() => { S.varal = 3; }), diz('couro_roupa')] },
  // Pequenas estranhezas do corpo. Uma de cada vez, com bastante espaço entre elas.
  { id: 'corpo_calo', ok: () => folga() && dia() >= 2 && claro() && !!fila[0] && fila[0].t === 'pegar' },
  { id: 'corpo_no', ok: () => folga() && dia() >= 2 && !!S.fez.corda && claro() },
  { id: 'corpo_pesca', ok: () => folga() && S.inv.peixe > 0 && Math.abs(rioX(S.y) - S.x) < 60 },
  { id: 'corpo_cantiga', ok: () => folga() && S.feliz > 60 && S.sonhos >= 3 && !!fila[0] && fila[0].t === 'pegar' },
  { id: 'corpo_reflexo', ok: () => folga() && S.sonhos >= 4 && Math.abs(rioX(S.y) - S.x) < 40 },
  { id: 'corpo_cicatriz', ok: () => folga() && dia() >= 7 && claro() },
  { id: 'amigo_corda', ok: () => S.nivel >= 14 && S.viagens.margem && !!S.fez.corda && podeSair(), passos: () => [...praMargem(), faz(tf => { tf.buraco = true; SOM.bate(); lascas(S.x, S.y - 4, ['#6b5334', '#8cc152'], 14); }),
    diz('amigo_corda', 0, 5, i => { if (i === 2) fila[0].corda = true; }), faz(tf => { tf.buraco = tf.corda = false; SOM.pega(); lascas(S.x, S.y - 2, ['#6b5334'], 8); }), diz('amigo_corda', 5), faz(() => ganhaCoisa('bambu', 4)), ...praCasa()] },
  { id: 'amigo_elogio', ok: () => outroDia('amigo_corda') && claro(), passos: () => [vai(naFogueira, 0, 64, -4), diz('amigo_elogio')] },
  { id: 'reliquia_2_acha', ok: () => S.nivel >= 15 && !!S.reliquias[1] && outroDia('amigo_corda') && viu('amigo_elogio') && podeSair(), passos: () => [...praMargem(), faz(tf => { tf.chao = true; SOM.achou(); lascas(S.x + 14, S.y - 4, ['#c3cbc9', '#8cc152'], 10); }), diz('reliquia_2_acha'), faz(tf => { tf.chao = false; tf.leva = 'bocejudo'; }), ...praCasa(),
    vai(() => SAIDA_MATA, 0, 26, 6), faz(tf => { amigo.ir = null; Object.assign(tf, { k: 'altar', anda: 0 }); }), { palco: 'viagem' }, { anda: 1 }, { trab: [1.4, 'pegar', null, 'dir'] },
    faz(tf => { tf.leva = null; S.reliquias[2] = 1; SOM.bate(); lascas(S.x + 20, S.y + 14, ['#dfe5e3', '#ffe58a'], 14); }),
    { cartao: () => ({ selo: 'Achado!', ic: 'bocejudo', nome: 'O Bocejudo', txt: 'Cabeça de pedra bocejando. Dá sono só de olhar.', efeitos: ['Dormindo, a vida volta em dobro', 'O cansaço demora mais'] }) }, { anda: 0 }, { palco: null }] },
  { id: 'reliquia_2_praia', ok: () => outroDia('reliquia_2_acha') && claro(), passos: () => [vai(naCabana), diz('reliquia_2_praia')] },
  { id: 'sinal_flauta', ok: () => S.tem.flauta && viu('amigo_elogio') && tardinha(), passos: () => [vai(naFogueira, 0, 64, -4), { trab: [3, 'tocar', null, 'baixo'] }, faz(() => { [659, 784, 880, 784].forEach((n, i) => bip([n, i * .3, .28, 'sine', .07])); }), diz('sinal_flauta', 0, 1), { espera: 1 }, faz(() => { [659, 784, 988, 880].forEach((n, i) => bip([n, i * .34, .3, 'sine', .025])); }), { espera: 1.4 }, diz('sinal_flauta', 1)] },
  { id: 'couro_noite', ok: () => viu('couro_roupa') && tardinha(), passos: () => [vai(naFogueira, 0, 64, -4), diz('couro_noite')] },
];
const folga = () => relogio - ultimaHistoria > 170, podeSair = () => hora() > 5.8 && hora() < 13 && S.sede > 50 && S.fome > 40 && !(S.enjoo > 0);
const praMargem = () => [vai(() => [EXPED.margem.x, EXPED.margem.y], 0, -26, 4), faz(tf => { amigo.ir = null; Object.assign(tf, { k: 'margem', anda: 0, dois: true, feito: 0 }); }), { palco: 'viagem' }, { anda: 1 }], praCasa = () => [{ anda: 0 }, { palco: null }, faz(() => Object.assign(amigo, { x: S.x - 26, y: S.y + 4 }))];
const fumeiro = () => { const l = S.tem.defumador ? LUGAR.defumador : LUGAR.varal; return [l.x - 34, l.y + 6]; };
const mudaPalco = f => { fila[0].palco = f; fila[0].quando = relogio; };
// A próxima cena espera um respiro: uma atrás da outra vira novela.
function passoHistoria() {
  if (emIntro || conversando || pendente || quemFala || fechaCartao || onca || longe() || S.virose || relogio - ultimaHistoria < 22 || heroi.pose === 'dormir' || $('batismo').open) return;
  const f = fila[0]; if (f && (f.dentro || ['encena', 'dormir', 'fugir', 'moita', 'fazer', 'comer', 'soro', 'curar'].includes(f.t))) return;
  const h = HISTORIA.find(h => !viu(h.id) && h.ok()); if (!h) return;
  fila.unshift({ t: 'encena', id: h.id, i: 0, auto: true });
}
function encena(tf, dt) {
  if (!tf.passos) { const h = HISTORIA.find(h => h.id === tf.id); if (!h) return { diz: '' }; tf.passos = h.passos ? h.passos() : [diz(h.id)]; }
  heroi.pose = 'parado';
  const p = tf.passos[tf.i];
  if (!p) { amigo.ir = null; S.viu[tf.id] = S.tempo; ultimaHistoria = ultimoPapo = relogio; alegra(5); salva(); return { diz: '' }; }
  if (p.vai) {
    tf.onde = tf.onde || p.vai(); const o = tf.onde; if (temAmigo() && tf.id !== 'amigo_grito') amigo.ir = { x: o.x + o.ax, y: o.y + o.ay };
    tf.anda = (tf.anda || 0) + dt; const cheguei = andaAte(tf, o.x, o.y, dt), ele = !amigo.ir || Math.hypot(amigo.x - amigo.ir.x, amigo.y - amigo.ir.y) < 5;
    if (cheguei) { heroi.pose = 'parado'; heroi.dir = 'baixo'; }
    if ((!cheguei || !ele) && tf.anda < 14) return false;
    if (!ele) Object.assign(amigo, amigo.ir); if (amigo.ir || tf.id === 'amigo_grito') heroi.dir = amigo.x > S.x ? 'dir' : 'esq'; tf.onde = null; tf.anda = 0;
  } else if (p.diz) { // a conversa começa um instante depois: sem esperar, o passo seguinte passava na frente
    if (!tf.fala) { tf.fala = 1; conversa(() => cenaGente(...p.diz)).then(() => { tf.fala = 2; }); }
    if (tf.fala < 2) return false; tf.fala = 0;
  }
  else if (p.faz) p.faz(tf);
  else if ('anda' in p) { const d = p.anda * IDA - tf.anda, k = dt * (d < 0 ? 1.3 : 1); if (Math.abs(d) > k) { heroi.pose = 'andar'; heroi.dir = d > 0 ? 'dir' : 'esq'; tf.anda += Math.sign(d) * k; return false; } tf.anda = p.anda * IDA; }
  else if (p.cartao) { SOM.novo(); conversa(() => mostraCartao(p.cartao(), '', 'feliz')); }
  else if (p.trab) { const [dura, pose, ferr, lado] = p.trab; heroi.dir = lado; if (!trabalha(tf, dt, dura, pose, ferr)) return false; }
  else if (p.espera) { if ((tf.esp = (tf.esp || 0) + dt) < p.espera) return false; tf.esp = 0; }
  else if ('palco' in p) { tf.palco = p.palco; tf.longe = !!p.palco; tf.quando = relogio; if (p.palco === 'cai') { SOM.rosna(); SOM.bate(); } }
  tf.i++;
  return false;
}

/* ---------- A CAÇADA, VISTA DE LADO ---------- */
function pintaCaca(hx, hy, tf) {
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); }, y = hy - 3, f = tf.palco, t = relogio - tf.quando, q = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), calma = f === 'silencio';
  r(0, 0, vw, vh, calma ? '#e8b98a' : '#8fd0e6'); for (let i = 0; i < 4; i++) { const x = (i * 83 + relogio * 3) % (vw + 60) - 50; r(x, y - 170 + i * 19, 40, 7, calma ? '#f6d9b4' : '#fff'); }
  for (let i = 0; i <= vw / 6; i++) { const T = 74 + Math.sin(i / 7) * 18 + Math.sin(i / 3) * 6; r(i * 6, y - T, 6, T, calma ? '#a58a72' : '#7fb3a0'); }
  for (let i = 0; i <= vw / 5; i++) { const T = 36 + Math.sin(i / 5) * 9 + Math.sin(i / 1.7) * 4; r(i * 5, y - T, 5, T, calma ? '#5f7a4a' : '#4f8f5a'); }
  r(0, y - 9, vw, vh, calma ? '#8a9a4c' : '#78ad4e');
  const obj = (o, x, b, k = 1) => ctx.drawImage(o, Math.round(x - o.width * k / 2), Math.round(b - o.height * k), o.width * k, o.height * k);
  [-118, 84, 128].forEach(x => obj(OBJ.arvore, hx + x, y - 5));
  const pose = poseConversa || (f === 'susto' ? 'susto' : 'parado'), P = POSES[pose], ele = (x, dir, pz, ferr) => { const p = poseAmigo && poseAmigo !== 'parado' ? poseAmigo : pz, Q = POSES[p], k = quadroAmigo(p, Math.floor(relogio * Q.v) % Q.q, dir, ferr); r(x - 8, hy - 2, 16, 3, 'rgba(25,45,35,.3)'); ctx.drawImage(k, Math.round(x - k.width / 2), hy - 48); amigo.tela = { x, y: hy }; };
  const lanca = (x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n - 1, y0 + (y1 - y0) * i / n - 1, 3, 3, i > n - 9 ? '#c3cbc9' : i > n - 13 ? '#c98a4a' : '#8a5a33'); };
  if (f === 'rastro') {
    // A pegada é maior que ele. A casca lisa fica nas duas árvores.
    r(hx - 62, hy + 7, 54, 17, '#5f8a3c'); r(hx - 58, hy + 5, 44, 15, '#6b5334'); r(hx - 54, hy + 8, 36, 9, '#4f3c26'); [0, 12, 24].forEach(i => r(hx - 58 + i * 1.4, hy + 1, 5, 5, '#4f3c26'));
    ele(hx + 34, 'esq', 'parado');
  } else {
    // Barro: escuro no meio, brilho por cima.
    r(hx - 116, y - 8, 104, 20, '#5f4630'); r(hx - 122, y - 4, 116, 12, '#5f4630'); r(hx - 110, y - 5, 90, 13, '#4a3524'); for (let i = 0; i < 9; i++) r(hx - 108 + i * 41 % 88, y - 3 + i * 5 % 10, 9, 1, '#8a6b4a');
    const entra = f === 'isca' ? 0 : f === 'segue' ? q(0, 5) : 1, sx = hx - 210 + 140 * entra, fundo = f === 'afunda' ? 14 * q(0, .8) : 14;
    if (f === 'isca' || f === 'segue' || f === 'afunda') {
      const passo = f === 'segue' && t < 5 ? Math.floor(relogio * 4) % 2 * 2 : 0, base = y + 6;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, vw, base); ctx.clip(); obj(BICHO.preguica, sx, base + (f === 'afunda' ? fundo : 0) - passo, 2); ctx.restore();
      const fx = f === 'isca' ? hx - 88 + 112 * q(0, 4) : hx + 30; ele(fx, f === 'isca' && t < 4 ? 'dir' : 'esq', f === 'isca' && t < 4 ? 'andar' : 'parado');
      r(fx - 9, hy - 28, 18, 6, '#5d9a40'); r(fx - 6, hy - 32, 12, 6, '#8cc152');
    } else if (f === 'susto' || f === 'golpe' || f === 'cai') {
      const sobe = f === 'susto' ? q(0, 1.4) : 1, tomba = f === 'cai' ? q(.2, 1.1) ** 2 : 0, base = y + 6;
      if (tomba < 1) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, vw, base); ctx.clip(); ctx.translate(Math.round(hx - 74 + tomba * 22), base + 12); ctx.rotate(tomba * .5); ctx.drawImage(PREGUICA_EM_PE, -48, -132 * (.62 + .38 * sobe), 96, 132 * (.62 + .38 * sobe)); ctx.restore(); }
      if (f === 'susto') { lanca(hx + 14, hy + 9, hx + 58, hy + 7); ele(hx + 40, 'esq', 'susto'); }
      else { const anda = f === 'golpe' ? q(0, 1.2) : 1, x = hx + 40 - 62 * anda; ele(x, 'esq', anda < 1 ? 'andar' : 'parado'); lanca(x + 14, hy - 1, x - 26, hy - 44); }
      r(hx - 12, hy - 5, 24, 6, '#4a3524'); // o pé dele preso
      if (f === 'cai' && !calmo.matches && t > 1 && t < 1.25) r(0, 0, vw, vh, '#fff6e0');
      if (f === 'cai' && t >= 1.25) { r(0, 0, vw, vh, `rgba(20,14,22,${(1 - q(1.6, 2.6) * .6).toFixed(2)})`); }
    } else { obj(PREGUICA_DORME, hx - 78, y + 8, 2); r(hx - 142, y + 5, 126, 6, '#4a3524'); lanca(hx + 58, hy + 2, hx + 66, hy - 42); ele(hx + 32, 'esq', 'parado'); }
  }
  if (f !== 'cai' || t < 1.25) { const k = quadroHeroi(pose, Math.floor(heroi.t * P.v) % P.q, 'esq', vesteDele(), null); r(hx - 8, hy - 2, 16, 3, 'rgba(25,45,35,.3)'); ctx.drawImage(k, Math.round(hx - k.width / 2), hy - 48); if (f === 'susto' || f === 'golpe') r(hx - 11, hy - 4, 22, 6, '#4a3524'); }
  if (f !== 'cai' || t < 1.25) for (let i = 0; i < vw / 40 + 1; i++) if (hash(i, 77) > .35) obj(OBJ.capim, i * 40 + hash(i, 78) * 20, y + 44);
}
for (const [k, d] of [['machadoA', 'machado'], ['picaretaA', 'picareta'], ['lancaA', 'lanca']]) ICONES[k] = ICONES[d];
