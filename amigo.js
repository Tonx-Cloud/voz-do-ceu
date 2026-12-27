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
  const fx = hx + (tf.buraco ? 34 : esq ? 30 : -30), pz = poseAmigo && poseAmigo !== 'parado' ? poseBoca(poseAmigo, 'outro') : agua && (anda || tf.enche) ? 'remar' : anda ? 'andar' : tf.par && !poseConversa && heroi.pose !== 'parado' ? 'pegar' : 'parado', dirF = tf.buraco ? 'esq' : heroi.dir === 'esq' ? 'esq' : 'dir';
  const f = quadroAmigo(pz, quadroBoca(pz, 'outro', Math.floor(relogio * P[pz].v * (tf.enche ? 1.8 : 1)) % P[pz].q), dirF, null), eu = agua && !poseConversa ? quadroHeroi(anda ? 'remar' : 'parado', anda ? Math.floor(relogio * 4 + 2) % 4 : 0, heroi.dir, vesteDele(), null) : q;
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
  mariscada: desenho(24, 24, ({ r, bola }) => { bola(12, 9, 9, 5, ['#fff0cc', '#e8d2a0', '#c4a870']); [[6, 5], [12, 4], [16, 8], [9, 9]].forEach(([x, y]) => { r(x, y, 4, 4, '#2c3440'); r(x + 1, y + 1, 2, 2, '#e8a05a'); }); r(4, 9, 3, 2, '#5f8a34'); r(13, 9, 3, 1, '#5f8a34'); r(2, 11, 20, 3, '#e0976a'); r(3, 14, 18, 5, '#b8683f'); r(6, 19, 12, 2, '#86452a'); }),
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
  const [ferr, pose] = FERR_AMIGO[r] || [], tem = ferr && S.tem[ferr], unha = SOLTO[r] && !tem, tipo = unha ? SOLTO[r][0] : TAREFAS_AMIGO[r][2];
  // Sem ferramenta ele também só cata do chão: acha uma peça caída perto da árvore ou da pedra grande.
  if (unha && !soltos(r).some(n => !(fila[0] && fila[0].no === n))) { const g = nos.filter(n => n.q && SOLTO[r][3].includes(n.tipo)).sort((a, b) => Math.hypot(a.x - amigo.x, a.y - amigo.y) - Math.hypot(b.x - amigo.x, b.y - amigo.y)); for (const p of g.slice(0, 4)) if (soltaPerto(r, p)) break; }
  if (!tipo) { if (!andaAmigo(rioX(276) - 16, 276, dt)) return 0; amigo.dir = 'dir'; }
  else {
    if (!amigo.no || !amigo.no.q || amigo.no.tipo !== tipo && !(tipo === 'arvore' && amigo.no.tipo === 'palmeira')) amigo.no = nos.filter(k => k.q && (k.tipo === tipo || tipo === 'arvore' && k.tipo === 'palmeira') && !(fila[0] && fila[0].no === k)).map(k => [k, Math.hypot(k.x - amigo.x, k.y - amigo.y) + (Math.hypot(k.x - S.x, k.y - S.y) < 52 ? 90 : 0)]).sort((a, b) => a[1] - b[1]).map(k => k[0])[0];
    if (!amigo.no) { amigo.pose = 'pensar'; return 0; }
    const raio = NOS[amigo.no.tipo].raio + 7; if (!andaAmigo(amigo.no.x + (amigo.no.x > L / 2 ? -raio : raio), amigo.no.y + 1, dt, 74)) return 0;
    amigo.dir = amigo.x < amigo.no.x ? 'dir' : 'esq';
  }
  const dura = tipo ? (r === 'fibra' || r === 'fruta' || unha ? 1 : 1.3) : tem ? 5 : 9; amigo.trab = (amigo.trab || 0) + dt * (S.tem.camaA ? 1.25 : 1);
  amigo.pose = tem ? !tipo && amigo.trab > dura - .7 ? 'fincar' : pose : 'pegar'; amigo.ferr = tem ? ferr : null;
  if (amigo.trab < dura) return 0;
  amigo.trab = 0; const mais = tem && tipo ? sobraFina(amigo.no, 2) : 0;
  if (unha) { nos.splice(nos.indexOf(amigo.no), 1); amigo.no.q = 0; }
  else if (tipo) { amigo.no.treme = .2; amigo.no.q--; if (!amigo.no.q) amigo.no.volta = NOS[amigo.no.tipo].volta; }
  return (tem && tipo ? 2 : 1) + mais;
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
  const l = LUGAR[f.t === 'arrumar' ? f.k : RECEITAS[f.k].onde || f.k]; if (!l || Math.hypot(l.x - amigo.x, l.y - amigo.y) > 230) return false;
  const campo = f.t === 'fazer' && obraDe(f.k), [ax, ay] = campo ? campo[1] : [l.x + 32, l.y + 5];
  if (!andaAmigo(ax, ay, dt, 84)) return true;
  amigo.dir = campo ? campo[1][2] : 'esq'; amigo.mao = true; amigo.pose = ['martelar', 'tecer', 'empilhar'].includes(heroi.pose) ? heroi.pose : heroi.pose === 'andar' ? 'parado' : 'pegar'; amigo.ferr = amigo.pose === 'martelar' ? 'martelo' : null;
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
  const y = S.tem.rodaE ? 196 : 326;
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
  assa: [() => S.tem.fogueira && !quebrou('fogueira') && S.inv.peixe > 0 && S.inv.peixeA < 4, 'fogueira', 4, 'assar', 'peixeA', () => { S.inv.peixe--; guardaDele('peixeA', 1); }],
  corda: [() => S.tem.bancada && !quebrou('bancada') && S.inv.fibra >= 14 && S.inv.corda < 4, 'bancada', 4, 'tecer', null, () => { S.inv.fibra -= 3; guardaDele('corda', 1); }],
  lasca: [() => S.tem.bancada && !quebrou('bancada') && S.inv.pedra >= 14 && S.inv.lasca < 4, 'bancada', 4, 'martelar', 'martelo', () => { S.inv.pedra--; guardaDele('lasca', rende('lasca')); }],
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
const livreProPapo = () => !conversando && !pendente && !quemFala && !fechaCartao && !onca && !longe() && !(fila[0] && (fila[0].dentro || ['encena', 'fazer', 'arrumar'].includes(fila[0].t))) && heroi.pose !== 'dormir' && relogio - ultimoPapo > 45;
function mexeAmigo(dt) {
  if (!amigo.x) poeAmigo();
  amigo.t += dt; amigo.some = false;
  if (!temAmigo()) return;
  if (fila[0] && (fila[0].palco || fila[0].longe && fila[0].dois)) return;
  const D = fila[0] && fila[0].dele; // o que ele faz com as mãos enquanto o outro fala
  if (cenaAtiva && conversando) { amigo.pose = 'parado'; amigo.ferr = null; if (D && D.pose) Object.assign(amigo, { pose: D.pose, dir: D.dir, ferr: D.ferr || null }); else if (Math.abs(S.x - amigo.x) > 14) amigo.dir = S.x > amigo.x ? 'dir' : 'esq'; else amigo.dir = 'baixo'; return; }
  amigo.ferr = null; amigo.mao = false; amigo.quadro = null;
  if (amigo.ir) { if (levando) { amigo.pose = 'andar'; amigo.dir = 'esq'; return; } if (andaAmigo(amigo.ir.x, amigo.ir.y, dt, fila[0] && fila[0].corre ? 104 : 74)) { amigo.pose = D && D.pose || 'parado'; amigo.dir = D && D.dir || 'baixo'; amigo.ferr = D && D.ferr || null; } return; }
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
  if (ajuda() && f && ['fazer', 'arrumar'].includes(f.t) && !f.andando && !(S.am && !S.am.sozinho) && ajudaNaObra(f, dt)) {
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
  // A pegada do gato, maior e mais funda, em cima da pegada deles.
  if (viu('sabre_segue') || fila[0] && fila[0].id === 'sabre_segue') if (!viu('sabre_luta')) cena.push({ y: -1e3, f: () => { const [x, y] = [SAIDA_MATA[0] + ox, SAIDA_MATA[1] + oy], c = (a, b, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(Math.round(x + a), Math.round(y + b), w, h); }; for (let i = 0; i < 5; i++) { c(-22 + i * 14, -17 + i % 2 * 6, 4, 6, '#c9a870'); c(-24 + i * 15, -16 + i % 2 * 7, 7, 5, '#8a6a45'); for (const d of [0, 3, 6]) c(-25 + i * 15 + d, -19 + i % 2 * 7, 2, 2, '#8a6a45'); } } });
  if (S.presa === 2) cena.push({ y: LUGAR.cabana.y + .07, f: () => ctx.drawImage(OBJ.presa, LUGAR.cabana.x + 12 + ox, LUGAR.cabana.y - 33 + oy, 11, 15) });
  if (S.broto && S.tempo - S.broto.t > DIA) cena.push({ y: S.broto.y, f: () => ctx.drawImage(OBJ.broto[S.tempo - S.broto.t > 3 * DIA ? 1 : 0], S.broto.x - 10 + ox, S.broto.y - 24 + oy) });
  if (fila[0] && fila[0].coisas) for (const o of Object.values(fila[0].coisas)) { if (!o) continue; if (o.mexe) o.mexe(); cena.push({ y: o.y, f: () => ctx.drawImage(o.im, Math.round(o.x - o.im.width / 2) + ox, Math.round(o.y - o.im.height + 2 - (o.alto || 0)) + oy) }); }
  if (!temAmigo() || amigo.some) return;
  if (fila[0] && fila[0].dentro) return; // já está desenhado na cama, dentro da cabana
  const D = fila[0] && fila[0].dele, p = poseBoca(poseAmigo && cenaAtiva && !(D && D.pose && (D.firme || poseAmigo === 'parado')) ? poseAmigo : amigo.pose, 'outro'), P = POSES[p], q = quadroAmigo(p, amigo.quadro ?? quadroBoca(p, 'outro', Math.floor(amigo.t * P.v) % P.q), amigo.dir, amigo.ferr);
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
// Quem fala dela tem que estar vendo ela: antes da conversa, ela entra no quadro e vai saindo no passo dela.
const arbustoDela = () => perto(nos.filter(n => n.tipo === 'arbusto' && n.q && Math.hypot(n.x - S.x, n.y - S.y) < 170 && altura(n.x - 24, n.y + 5) > .1 && lugarDaDona(n.x - 24, n.y + 5)));
function lugarDaDona(x, y) {
  for (const dy of [-34, -26, -44, 24, 34, -10, 8]) for (const l of [1, -1]) for (const d of [50, 58, 42]) {
    const a = x + l * d, b = y + dy;
    if (altura(a, b) < .1 || noRio(a, b, 30) || a < 40 || a > L - 40 || b < 130 || nos.some(n => existe(n) && !NOS[n.tipo].solto && n.y > b && n.y - b < 40 && Math.abs(n.x - a) < 26) || Object.keys(LUGAR).some(k => S.tem[k] && Math.abs(LUGAR[k].x - a) < 44 && LUGAR[k].y > b - 12 && LUGAR[k].y - b < 60)) continue;
    return { x: a, y: b, lado: l };
  }
  return null;
}
const donaPerto = () => faz(() => { const o = lugarDaDona(S.x, S.y), p = aPreguica(); if (o) { Object.assign(p, o, { x0: o.x, y0: o.y, some: false, anda: true, t: 60 }); S.viuPreguica = true; ronda = 45; fogeDela = relogio + 60; } });
const olhaDona = () => { const p = aPreguica(); heroi.dir = p.x > S.x ? 'dir' : 'esq'; };

/* ---------- MISSÕES: ELE APRENDE PORQUE PRECISOU ---------- */
// Um passo animado: f recebe de 0 a 1. Sem isto, só dava pra repetir um gesto parado.
const anima = (dura, f, fim) => ({ anima: dura, f, fim });
// Cena só dele: o Felício segue no serviço em vez de vir assistir calado.
const sozinho = (x, y) => ({ ...vai(typeof x === 'function' ? x : () => [x, y]), so: true });
// Cada batida acerta de verdade: o som e as lascas saem no quadro em que a mão desce.
const golpes = (n, bateu, pose = 'martelar', ferr = 'martelo') => (p, tf) => {
  const k = Math.min(n - .001, p * n), i = Math.floor(k), q = k % 1, vez = `${tf.i}:${i}`;
  Object.assign(heroi, { pose, dir: 'dir', ferramenta: typeof ferr === 'function' ? ferr() : ferr, quadro: q < .4 ? 0 : q < .5 ? 1 : 2 });
  if (q >= .5 && tf.golpe !== vez) { tf.golpe = vez; SOM.bate(); bateu(tf, i, n); }
};
// Voa em arco até o lugar. Anda pelo relógio do desenho, pra continuar no ar enquanto ele fala.
const arco = (o, x, y, alto, dura, fim) => { const de = { ...o }, t0 = relogio; o.mexe = () => { const p = Math.min(1, (relogio - t0) / dura); Object.assign(o, { x: de.x + (x - de.x) * p, y: de.y + (y - de.y) * p, alto: (de.alto || 0) * (1 - p) + Math.sin(p * Math.PI) * alto }); if (p === 1) { o.mexe = null; if (fim) fim(); } }; };
const CACO = ['#c3cbc9', '#8f9c9f', '#fff'], FAISCA = ['#ffd45c', '#fff', '#c3cbc9'];
OBJ.lajota = [0, 1].map(furo => desenho(30, 11, ({ r, bola }) => { bola(14, 6, 13, 4, PEDRA); r(4, 3, 20, 1, '#dfe5e3'); if (furo) { r(11, 4, 6, 2, '#4a5056'); r(12, 5, 4, 1, '#2f3436'); r(9, 3, 3, 1, '#fff'); r(18, 4, 3, 1, '#fff'); } }));
OBJ.seixoEmPe = desenho(11, 14, ({ r, bola }) => { bola(5, 6, 3, 5, PEDRA); r(4, 3, 1, 3, '#e9eeee'); });
OBJ.seixoAberto = desenho(20, 12, ({ r }) => { r(2, 3, 5, 7, '#647178'); r(4, 3, 3, 7, '#e9eeee'); r(6, 4, 1, 6, '#c3cbc9'); r(11, 3, 5, 7, '#647178'); r(11, 3, 3, 7, '#e9eeee'); r(8, 8, 2, 2, '#dfe5e3'); r(17, 8, 1, 2, '#dfe5e3'); });
OBJ.folhinha = [0, 1].map(cortada => desenho(16, 9, ({ r }) => { const d = cortada ? 2 : 0; r(3 - d, 3, 5, 3, '#5d9a40'); r(4 - d, 2, 4, 1, '#8cc152'); r(8 + d, 3, 4, 3, '#5d9a40'); r(8 + d, 2, 3, 1, '#8cc152'); r(12 + d, 4, 1, 1, '#7b4f30'); }));
// Os dois vão juntos, ele um pouco atrás. dx: a que distância o Felício para.
const sozinhos = (x, y, dx) => vai(x, y, dx, 2);
OBJ.ica = [0, 1].map(k => desenho(13, 10, ({ r }) => { r(1, 5, 5, 4, '#7a4322'); r(1, 5, 5, 1, '#b8703a'); r(6, 6, 2, 2, '#4f2a16'); r(8, 5, 3, 3, '#5f3219'); r(k ? 3 : 4, k ? 1 : 3, 5, 2, '#e8f4f4'); r(k ? 5 : 6, k ? 3 : 4, 2, 1, '#bcd6da'); }));
OBJ.olheiro = desenho(34, 13, ({ r, bola }) => { bola(16, 8, 13, 4, ['#a87a48', '#8a6238', '#6b4a2c']); r(12, 5, 8, 3, '#3b2430'); r(6, 7, 2, 1, '#6b4a2c'); r(24, 8, 3, 1, '#6b4a2c'); });
OBJ.furos = desenho(70, 16, ({ r }) => { [[4, 4], [20, 10], [38, 11], [54, 5], [62, 10]].forEach(([x, y]) => { r(x, y, 6, 3, '#a87a48'); r(x + 1, y, 4, 2, '#3b2430'); }); });
OBJ.icasNaPedra = desenho(22, 8, ({ r }) => { [[1, 3], [6, 1], [11, 3], [16, 2]].forEach(([x, y]) => { r(x, y, 4, 4, '#7a4322'); r(x, y, 4, 1, '#b8703a'); r(x + 1, y, 1, 1, '#f0b878'); }); });
ICONES.ica = desenho(14, 14, ({ r }) => { [[1, 7], [7, 7], [4, 2]].forEach(([x, y]) => { r(x, y, 5, 4, '#7a4322'); r(x, y, 5, 1, '#b8703a'); r(x + 1, y, 1, 1, '#f0b878'); }); });
// O arbusto fica pra sempre: não pode nascer onde a horta ou a casa ainda vão ser feitas.
const longeDaObra = (x, y) => !Object.values(LUGAR).some(o => Math.abs(o.x - x) < 44 && y > o.y - 46 && y < o.y + 28);
const cutiaViva = b => b.k === 'cutia' && !b.some && !b.caido && !(b.volta > 0);
OBJ.cutia = Object.fromEntries([['dir', 0, 0], ['esq', 1, 0], ['dirCheia', 0, 1], ['esqCheia', 1, 1], ['cava', 0, 2]].map(([k, vira, modo]) => [k, desenho(24, 17, ({ r: R, bola: B }) => {
  const r = (x, y, w, h, c) => R(vira ? 24 - x - w : x, y, w, h, c), b = modo === 2 ? 3 : 0;
  B(vira ? 14 : 9, 8, 7, 5, ['#c98550', '#a8622f', '#7b4320']); r(14, 4 + b, 7, 7, '#a8622f'); r(14, 4 + b, 7, 2, '#c98550'); r(15, 1 + b, 3, 3, '#7b4320'); r(18, 6 + b, 1, 2, '#1d1418'); r(20, 7 + b, 2, 2, '#5a3018');
  r(5, 12, 3, 4, '#5a3018'); r(13, 12, 3, 4, '#5a3018'); r(1, 8, 2, 2, '#7b4320'); if (modo === 1) { r(15, 8, 5, 4, '#c98550'); r(20, 8, 3, 3, '#d8344a'); r(20, 8, 1, 1, '#ff9aa6'); } if (modo === 2) r(17, 13, 4, 3, '#5a3018');
})]));
OBJ.lanche = desenho(18, 9, ({ r }) => { [[2, 3], [7, 2], [12, 3]].forEach(([x, y]) => { r(x, y, 4, 4, '#d8344a'); r(x, y, 2, 1, '#ff9aa6'); r(x + 1, y - 1, 1, 1, '#5d9a40'); }); });
OBJ.buraco = [0, 1, 2].map(k => desenho(26, 12, ({ r, bola }) => { if (k === 1) { r(3, 5, 20, 5, '#8a6238'); r(6, 6, 14, 3, '#3b2430'); } else { bola(13, 8, 9, 3, ['#a87a48', '#8a6238', '#6b4a2c']); r(8, 5, 2, 1, '#6b4a2c'); r(15, 6, 3, 1, '#6b4a2c'); if (k === 2) { r(11, 4, 5, 3, '#6d4229'); r(12, 4, 2, 1, '#a06f45'); } } }));
OBJ.broto = [0, 1].map(k => desenho(20, 26, ({ r, bola }) => { bola(10, 23, 6, 2, ['#a87a48', '#8a6238', '#6b4a2c']); if (!k) { r(9, 18, 2, 4, '#5d9a40'); r(6, 16, 3, 2, '#8cc152'); r(11, 15, 3, 2, '#8cc152'); } else { r(9, 9, 2, 13, '#7b4f30'); bola(6, 11, 4, 3, FOLHA); bola(14, 9, 4, 3, FOLHA); bola(10, 5, 4, 4, FOLHA); r(9, 3, 2, 1, '#b4dc72'); } }));
// Do vergão pra esquerda (0) até puxada no chão (7). No 3 ela está em pé, e é assim que aparece no mapa.
OBJ.vara = [-26, -16, -7, 0, 9, 19, 29, 40].map((d, i) => desenho(112, 70, ({ r, bola }) => {
  const h = [40, 46, 49, 50, 48, 43, 36, 22][i], X = q => 56 + d * q * q, Y = q => 66 - h * (q + (1 - q) * q * .35 * Math.min(1, Math.abs(d) / 20));
  for (let j = 0; j <= 60; j++) { const q = j / 60; r(X(q) - 1, Y(q), 4, 2, '#7b4f30'); r(X(q) - 1, Y(q), 1, 2, d > 15 ? '#f0c98a' : '#a06f45'); r(X(q) + 2, Y(q), 1, 2, '#553421'); }
  r(54, 65, 2, 2, '#7b4f30'); r(59, 65, 2, 2, '#553421');
  const x = X(1), y = Y(1), p = Math.max(-4, Math.min(5, d / 6)); bola(x - 5, y + 5, 6, 5, FOLHA); bola(x + 7, y + 5, 6, 5, FOLHA); bola(x + 1 + p, y - 2, 8, 8, FOLHA); r(x - 3 + p, y - 6, 3, 1, '#b4dc72'); r(x + 4 + p, y, 3, 1, '#b4dc72');
}));
OBJ.tocoFino = desenho(16, 12, ({ r }) => { r(6, 5, 4, 6, '#7b4f30'); r(6, 5, 1, 6, '#a06f45'); r(5, 4, 6, 2, '#d9a86c'); r(4, 10, 2, 1, '#7b4f30'); r(10, 10, 2, 1, '#553421'); });
OBJ.varaCaida = desenho(66, 22, ({ r, bola }) => { r(4, 14, 40, 4, '#7b4f30'); r(4, 14, 40, 1, '#a06f45'); r(2, 14, 3, 4, '#d9a86c'); bola(44, 15, 7, 5, FOLHA); bola(54, 11, 8, 8, FOLHA); bola(56, 17, 6, 3, FOLHA); r(52, 7, 3, 1, '#b4dc72'); r(43, 12, 3, 1, '#b4dc72'); });
// Só serve a que tem chão livre dos dois lados: um corta, o outro puxa, e ela cai.
const varaChao = n => [-24, 30, 60, 84].every(d => altura(n.x + d, n.y) > .08 && !noRio(n.x + d, n.y, 24)) && !Object.keys(LUGAR).some(k => S.tem[k] && LUGAR[k].y > n.y - 24 && LUGAR[k].y < n.y + 60 && LUGAR[k].x > n.x - 60 && LUGAR[k].x < n.x + 120);
const varaTampa = n => nos.filter(o => { const h = o.tipo === 'arvore' || o.tipo === 'palmeira' ? 60 : 14; return o !== n && existe(o) && o.tipo !== 'capim' && !NOS[o.tipo].solto && o.y > n.y - 8 && o.y < n.y + h && o.x > n.x - 48 && o.x < n.x + 106; });
let semVara = 0;
function varaBoa() {
  const dista = n => Math.hypot(n.x - S.x, n.y - S.y), l = nos.filter(n => fina(n) && n.q && dista(n) < 420 && varaChao(n)).map(n => [n, varaTampa(n)]).sort((a, b) => a[1].length - b[1].length || dista(a[0]) - dista(b[0]));
  if (l[0] && !l[0][1].length) return l[0][0];
  // Mata fechada: longe da vista, o que ia tampar a cena some e renasce noutro canto, como se já tivesse sido cortado.
  const c = l.find(([n, t]) => !naTela(n) && !t.some(o => naTela(o) || !TERRENO[o.tipo])); if (!c) return null;
  c[1].forEach(o => { o.q = 0; o.volta = 40; }); return c[0];
}
// O que ele poliu na areia certa sai mais depressa da bancada.
const POLIDAS = new Set(['machadoP', 'picaretaP']);
OBJ.polida = desenho(30, 15, ({ r }) => { r(3, 8, 24, 5, '#8f9c9f'); r(3, 8, 24, 1, '#c3cbc9'); r(3, 12, 24, 1, '#647178'); r(9, 3, 10, 5, '#5f6f6a'); r(9, 3, 10, 1, '#93a59c'); r(18, 4, 2, 4, '#f1f6f0'); });
const polindo = (dura, de, ate, ferr) => anima(dura, (p, tf) => { tf.coisas = null; Object.assign(heroi, { pose: 'raspar', dir: 'dir', ferramenta: ferr }); progresso = de + (ate - de) * p; if (Math.random() < .12) lascas(S.x + 14, S.y - 4, ferr === 'polirMar' ? ['#f0d9a0', '#fff8e6'] : ['#9fe0f0', '#fff'], 2); }, tf => { tf.coisas = { polida: { im: OBJ.polida, x: S.x + 21, y: S.y + 1 } }; });
// Missão que nasce no meio de um serviço: começa na hora em que ele ia fazer, e o serviço espera.
function comecaMissao(id) {
  if (!id || viu(id) || hora() < 5 || hora() > SOSSEGO || tardeAgora() || S.virose || S.enjoo > 0) return false;
  fila.unshift({ t: 'encena', id, i: 0, auto: true }); return true;
}
const MISSOES = [
  { id: 'pedra_teimosa', ok: () => false, passos: () => { const [x, y] = lugarAberto(72), L = x + 62; return [
    faz(tf => { tf.coisas = { laje: { im: OBJ.lajota[0], x: L, y: y + 1 } }; }), sozinho(x, y), { trab: [.9, 'pegar', null, 'dir'] }, faz(tf => { tf.coisas.seixo = { im: OBJ.seixo, x: x + 17, y: y + 2 }; SOM.pega('pedra'); }),
    anima(2.7, golpes(3, (tf, i) => { const o = tf.coisas.seixo; lascas(o.x, o.y - 8, FAISCA, 5); arco(o, x + 17 + (i % 2 ? 0 : 9), y + 2, 9, .35); })),
    diz('pedra_teimosa', 0, 2, i => { if (i === 1) { const c = fila[0].coisas; c.seixo.alto = 24; arco(c.seixo, L, y + 1.2, 46, 1, () => { c.seixo = { im: OBJ.seixoAberto, x: L, y: y + 1.2, alto: 4 }; SOM.bate(); lascas(L, y - 8, CACO, 14); }); } }), { espera: .3 },
    sozinho(L - 24, y), faz(() => { heroi.dir = 'dir'; }), diz('pedra_teimosa', 2, 4),
    { trab: [1, 'pegar', null, 'dir'] }, faz(tf => { tf.coisas.seixo = { im: OBJ.seixoEmPe, x: L - 5, y: y + 1.2, alto: 4 }; SOM.pega('pedra'); }),
    anima(2.7, golpes(3, (tf, i, n) => { lascas(L - 5, y - 10, CACO, i === n - 1 ? 16 : 5); if (i === n - 1) tf.coisas.seixo = { im: OBJ.seixoAberto, x: L, y: y + 1.2, alto: 4 }; })), diz('pedra_teimosa', 4)]; } },
  { id: 'pedra_buraco', ok: () => false, passos: () => { const [x, y] = lugarAberto(34), L = x + 22, poe = (tf, dx) => { tf.coisas.seixo = { im: OBJ.seixoEmPe, x: L - 5 + dx, y: y + 1.2, alto: 4 }; }; return [
    faz(tf => { tf.coisas = { laje: { im: OBJ.lajota[0], x: L, y: y + 1 } }; }), sozinho(x, y), { trab: [.8, 'pegar', null, 'dir'] }, faz(tf => poe(tf, 2)),
    anima(3.6, golpes(4, (tf, i) => { lascas(L - 3, y - 6, CACO, 4 - i); tf.coisas.laje.im = OBJ.lajota[i > 0 ? 1 : 0]; })), diz('pedra_buraco', 0, 1),
    { trab: [.9, 'pegar', null, 'dir'] }, faz(tf => poe(tf, -4)), anima(1, golpes(1, tf => { lascas(L - 8, y - 10, CACO, 18); tf.coisas.seixo = { im: OBJ.seixoAberto, x: L - 5, y: y + 1.2, alto: 4 }; })), diz('pedra_buraco', 1)]; } },
  { id: 'areia_mar', ok: () => false, passos: () => [
    sozinho(LUGAR_AMIGO.x, LUGAR_AMIGO.y + 3), { trab: [1, 'pegar', null, 'dir'] }, polindo(4.5, .02, .1, 'polirMar'), diz('areia_mar'), faz(tf => { tf.coisas = null; }),
    sozinho(() => { const y = beiraLivre(330); return [rioX(y) - 30, y]; }), { trab: [1.2, 'pegar', null, 'dir'] }, faz(() => { SOM.gole(); lascas(S.x + 14, S.y - 2, ['#9fe0f0', '#c2a070'], 10); }),
    polindo(2.2, .1, .7, 'polirRio'), diz('areia_riacho', 0, 2), polindo(1.6, .7, 1, 'polirRio'),
    faz(tf => { const o = { im: OBJ.folhinha[0], x: S.x + 4, y: S.y + 2, alto: 58 }; tf.coisas = { folha: o }; SOM.pronto(); }),
    anima(1.3, (p, tf) => { const o = tf.coisas.folha; Object.assign(heroi, { pose: 'raspar', dir: 'dir', ferramenta: 'polirRio', quadro: 2 }); o.x = S.x + 14 + Math.sin(p * 9) * 7 * (1 - p); o.alto = 58 - 47 * p; }, tf => { const o = tf.coisas.folha; o.im = OBJ.folhinha[1]; SOM.pega(); arco(o, o.x + 4, o.y + 1, 6, .5); tf.coisas.polida = { im: OBJ.polida, x: S.x + 21, y: S.y + 1 }; }),
    diz('areia_riacho', 2), faz(() => { S.viu.areia_riacho = S.tempo; })] },
  // Ele bate do lado de fora da curva; o Felício segura a copa do outro lado. Solta cedo, e ela volta com tudo.
  { id: 'vara_quica', ok: () => viu('ferr_machado') && desde('ferr_machado') > 90 && ajuda() && !ferido() && claro() && !tardeAgora() && S.sede > 40 && S.fome > 25 && S.energia > 25 && !!melhor('machado') && relogio > semVara && (!!varaBoa() || (semVara = relogio + 30, false)), passos: () => {
    const n = varaBoa() || nos.find(fina), x = n.x, y = n.y, vara = { im: OBJ.vara[3], x, y: y + 1, k: 3 }, poe = k => { vara.k = k; vara.im = OBJ.vara[Math.max(0, Math.min(7, Math.round(k)))]; }, segura = { pose: 'pegar', dir: 'esq', firme: true };
    const balanca = (forca, t0 = relogio) => { vara.mexe = () => { const t = relogio - t0, a = forca * Math.exp(-t * 1.6); poe(3 + Math.sin(t * 17) * a); if (a < .3) { vara.mexe = null; poe(3); } }; };
    const puxa = ate => { let de; return anima(.9, p => { if (de === undefined) { de = vara.k; vara.mexe = null; } poe(de + (ate - de) * p); heroi.dir = 'dir'; }); }, folhas = (a, q) => lascas(x + a, y - 34, FOLHA, q), corta = (q, bateu) => anima(q * .62, golpes(q, bateu, 'cortar', () => melhor('machado')));
    return [
      faz(tf => { tf.esconde = n; tf.coisas = { vara }; }), vai(x - 17, y + 2, 53, 2), corta(3, () => { balanca(2.6); folhas(0, 4); }), diz('vara_quica', 0, 1, () => balanca(2.6)), diz('vara_quica', 1, 2),
      faz(tf => { tf.dele = segura; }), puxa(5), diz('vara_quica', 2, 3, () => { const t0 = relogio; vara.mexe = () => { const q = Math.min(1, (relogio - t0) / .8); poe(5 + q); if (q === 1) vara.mexe = null; }; }),
      corta(2, () => lascas(x - 2, y - 7, ['#dba869', '#fdf6e0'], 5)), diz('vara_solta', 0, 2), faz(tf => { tf.dele = null; balanca(4.4); SOM.bate(); folhas(-14, 14); }), anima(.9, () => { heroi.pose = 'susto'; heroi.dir = 'baixo'; }), diz('vara_solta', 2, 4),
      faz(tf => { tf.dele = segura; }), puxa(6), corta(4, () => lascas(x - 2, y - 7, ['#dba869', '#fdf6e0'], 6)),
      faz(tf => { tf.dele = null; amigo.ir = { x: x + 78, y: y + 4 }; poe(7); SOM.rosna(); }), { espera: .35 }, faz(tf => { SOM.bate(); folhas(40, 12); lascas(x + 44, y - 4, FOLHA, 12); tf.coisas = { toco: { im: OBJ.tocoFino, x, y: y + 1 }, caida: { im: OBJ.varaCaida, x: x + 32, y: y + 2 } }; }), { espera: .5 }, faz(() => { heroi.dir = 'dir'; }),
      diz('vara_cai'), faz(tf => { const g = { B: 4, P: 3 }[melhor('machado').slice(-1)] || 2, q = Math.ceil(g * 4.5); n.q = 0; n.volta = NOS.arvore.volta; S.inv.madeira += q; S.colhido.madeira = (S.colhido.madeira || 0) + q; solta(`+${q}`, 'madeira'); SOM.pega('madeira'); S.viu.vara_solta = S.viu.vara_cai = S.tempo; })];
  } },
  // Ela enterra pra depois e esquece uma parte. Quem ganha com o esquecimento é a árvore, e ele descobre isso sozinho.
  { id: 'cutia_furto', ok: () => S.nivel >= 3 && S.tempo > DIA && S.inv.fruta >= 3 && hora() > 6 && hora() < 13 && S.fome > 30 && S.sede > 35 && bichos.some(cutiaViva), passos: () => {
    const [x, y] = lugarAberto(130, 0, .26), P = x + 22, T = x + 116, c = { im: OBJ.cutia.esq, x: x + 190, y: y + 3 }, anda = (de, ate, p) => { c.x = de + (ate - de) * p; c.alto = Math.abs(Math.sin(p * Math.abs(ate - de) / 7)) * 3; };
    const cava = p => { c.im = OBJ.cutia.cava; c.alto = Math.abs(Math.sin(p * 24)) * 2; if (Math.random() < .25) lascas(T + 6, y, ['#6b4a2c', '#8a6238'], 2); }, buraco = (tf, k) => { tf.coisas.buraco = { im: OBJ.buraco[k], x: T + 12, y: y + 1 }; };
    const abre = q => [faz(tf => { c.im = OBJ.cutia.esq; tf.coisas.fuga = null; const de = c.x; c.mexe = null; tf.foge = de; }), anima(1.1, (p, tf) => { anda(tf.foge, T + 58, p); c.im = OBJ.cutia.dir; heroi.dir = 'dir'; }, () => { c.im = OBJ.cutia.esq; c.alto = 0; }), sozinho(T - 8, y), { trab: [2.2, 'pegar', null, 'dir'] }, faz(tf => { buraco(tf, q ? 2 : 1); S.inv.fruta += q ? 3 : 6; solta(`+${q ? 3 : 6}`, 'fruta'); SOM.pega(); lascas(T + 12, y - 3, ['#6b4a2c', '#8a6238', '#d8344a'], 12); })];
    return [
      faz(tf => { tf.coisas = { laje: { im: OBJ.lajota[0], x: P, y: y + 1 } }; }), sozinho(x, y), { trab: [.8, 'pegar', null, 'dir'] }, faz(tf => { S.inv.fruta -= 3; tf.coisas.lanche = { im: OBJ.lanche, x: P, y: y + 1.1, alto: 6 }; SOM.pega(); }),
      sozinho(x - 34, y + 2), faz(tf => { bichos.filter(b => cutiaViva(b) && (naTela(b) || Math.abs(b.x - x) < 260)).forEach(b => { b.volta = 60; }); tf.coisas.cutia = c; }),
      anima(1.9, p => { Object.assign(heroi, { pose: 'pegar', dir: 'esq' }); c.im = OBJ.cutia.esq; anda(x + 190, P + 17, p); }), faz(tf => { tf.coisas.lanche = null; c.im = OBJ.cutia.esqCheia; c.alto = 0; SOM.morde(); }), anima(.5, () => { Object.assign(heroi, { pose: 'pegar', dir: 'esq' }); }),
      anima(1.2, p => { Object.assign(heroi, { pose: 'pegar', dir: 'esq' }); c.im = OBJ.cutia.dirCheia; anda(P + 17, x + 92, p); }), faz(() => { c.im = OBJ.cutia.esqCheia; c.alto = 0; }),
      sozinho(x, y), diz('cutia_furto', 0, 1), faz(() => { heroi.dir = 'dir'; }), diz('cutia_furto', 1, 2), anima(2, p => { Object.assign(heroi, { pose: 'andar', dir: 'dir' }); S.x = x + 52 * p; c.im = OBJ.cutia.dirCheia; anda(x + 92, T, Math.min(1, p * 1.7)); if (p > .6) cava(p); }),
      anima(1.8, p => { heroi.dir = 'dir'; cava(p); }), faz(tf => { buraco(tf, 0); c.im = OBJ.cutia.esq; c.alto = 0; c.x = T; }), diz('cutia_furto', 2), faz(() => focaEm(() => ({ x: x + 80, y: y + 4 }), 5)), { espera: .8 },
      { decide: 'E o cofre dela?', opcoes: [
        ['Cavar tudo', 'mais frutinha agora', .4, () => [...abre(0), diz('cutia_tudo'), faz(() => { S.viu.cutia_tudo = S.tempo; })]],
        ['Deixar metade', 'metade fica pra ela', .6, () => [...abre(1), diz('cutia_metade'), faz(() => { S.viu.cutia_metade = S.tempo; S.broto = { x: T + 12, y: y + 1, t: S.tempo }; })]]] }];
  } },
  { id: 'cutia_broto', ok: () => !!S.broto && S.tempo - S.broto.t > 3 * DIA && claro() && !tardeAgora() && S.sede > 35, passos: () => { const { x, y } = S.broto, fica = longeDaObra(x, y), [a, b] = fica ? [x, y] : lugarAberto(0, 30, .26, longeDaObra); return [sozinho(x - 30, y + 3), faz(() => { heroi.dir = 'dir'; }), diz('cutia_broto'),
    // No meio do caminho da base ele não deixa: arranca com a terra e leva pra um canto livre.
    ...(fica ? [] : [{ trab: [1.6, 'pegar', null, 'dir'] }, faz(tf => { S.broto = { x: a, y: b, t: S.tempo }; const o = { im: OBJ.broto[1], x, y }; o.mexe = () => Object.assign(o, { x: S.x, y: S.y + 1, alto: 44 }); tf.coisas = { muda: o }; SOM.pega(); }), sozinho(a - 28, b + 3), faz(tf => { Object.assign(tf.coisas.muda, { mexe: null, x: a, y: b, alto: 0 }); }), { trab: [1.4, 'pegar', null, 'dir'] }]),
    faz(tf => { tf.coisas = null; S.broto = null; nos.push({ tipo: 'arbusto', x: Math.round(a), y: Math.round(b), q: 0, volta: DIA, treme: 0 }); lascas(a, b - 14, FOLHA, 14); SOM.viva(); })]; } },
  // Uma vez por ano, e não espera: quem deixa pra depois encontra o chão vazio. Perdeu, tem de novo na outra primavera.
  { id: 'ica_sai', denovo: () => !viu('ica_come') && desde('ica_sai') > 2 * DIAS_ESTACAO * DIA, ok: () => outroDia('chuva_chega') && viu('chuva_passa') && ajuda() && estacao() === ESTACOES[0] && !temporal.alvo && hora() > 12 && hora() < 14.5 && !quebrou('fogueira') && S.sede > 45 && S.fome > 25 && S.energia > 20, passos: () => {
    const [x, y] = lugarAberto(96, 0, .2), X = x + 38, Y = y + 6, some = tf => Object.keys(tf.coisas).filter(k => k[0] === 'i'), cata = { pose: 'pegar', dir: 'esq', firme: true };
    const nasce = (tf, n) => { for (let k = some(tf).length; k < n; k++) { const voa = k % 3 === 0, o = { x: X, y: Y, a: k * 2.4, r: 10 + k * 7 % 30 }; o.mexe = () => { o.im = OBJ.ica[Math.floor(relogio * (voa ? 16 : 5) + k) % 2]; o.x = X + Math.cos(o.a + relogio * (voa ? 1.5 : .5)) * o.r; o.y = Y + Math.sin(o.a + relogio * (voa ? 1.5 : .5)) * o.r * .34; o.alto = voa ? 12 + Math.abs(Math.sin(relogio * 1.7 + k)) * 26 : 0; }; o.mexe(); tf.coisas['i' + k] = o; } };
    const tira = (tf, sobram) => { const l = some(tf); while (l.length > Math.max(0, sobram)) delete tf.coisas[l.pop()]; };
    const pega = [faz(tf => { tf.dele = cata; }), anima(5.5, (p, tf) => { Object.assign(heroi, { pose: 'pegar', dir: 'dir' }); progresso = p; const n = Math.ceil(16 * (1 - p)); if (some(tf).length > n) { tira(tf, n); SOM.pega(); lascas(X + (n % 2 ? 14 : -14), Y - 6, ['#7a4322', '#e8f4f4'], 3); } }), faz(tf => { tf.dele = null; tf.coisas = null; }),
      vai(() => [LUGAR.fogueira.x - 34, LUGAR.fogueira.y + 5], 0, 74, 0), faz(tf => { tf.coisas = { laje: { im: OBJ.lajota[0], x: LUGAR.fogueira.x - 13, y: LUGAR.fogueira.y + 9 }, torra: { im: OBJ.icasNaPedra, x: LUGAR.fogueira.x - 13, y: LUGAR.fogueira.y + 9.1, alto: 6 } }; SOM.pega(); }),
      anima(3.4, p => { Object.assign(heroi, { pose: 'pegar', dir: 'dir' }); progresso = p; if (Math.random() < .2) lascas(LUGAR.fogueira.x - 13, LUGAR.fogueira.y, ['#fff', '#dff3f5'], 1); }), faz(() => { heroi.dir = 'baixo'; }),
      diz('ica_come', 0, 1), { come: 'ica' }, faz(tf => { S.fome = Math.min(100, S.fome + PRATOS.ica); }), diz('ica_come', 1, 2), diz('ica_come', 2), faz(tf => { tf.dele = { pose: 'comer', dir: 'baixo', ferr: 'ica', firme: true }; }), { espera: 2.6 },
      faz(tf => { tf.dele = null; S.dele.fome = Math.min(100, S.dele.fome + PRATOS.ica); alegra(14); S.inv.ica += 8; solta('+8', 'ica'); SOM.viva(); S.viu.ica_come = S.tempo; })];
    const perde = [sozinhos(x - 62, y + 2, 34), faz(tf => { tf.dele = { pose: 'pegar', dir: 'dir', firme: true }; }), anima(3.2, (p, tf) => { Object.assign(heroi, { pose: 'pegar', dir: 'esq' }); progresso = p; if (p > .25) tira(tf, Math.ceil(16 * (1 - (p - .25) / .6))); }), faz(tf => { tf.dele = null; tira(tf, 0); const k = Object.keys(S.estrago)[0]; if (k) delete S.estrago[k]; SOM.pronto(); tf.coisas.furos = { im: OBJ.furos, x: X, y: Y + 4 }; }),
      vai(x, y, 80, 2), diz('ica_perdeu'), faz(() => { S.viu.ica_perdeu = S.tempo; })];
    return [vai(x, y, 80, 2), faz(tf => { tf.coisas = { olho: { im: OBJ.olheiro, x: X, y: Y } }; }), ...(S.horta.t < 40 && desde('chuva_chega') < 4 * DIA ? [diz('ica_sai', 0, 1)] : []), faz(tf => nasce(tf, 7)), { espera: .8 }, faz(tf => { nasce(tf, 16); heroi.dir = 'dir'; }), diz('ica_sai', 1),
      { decide: 'Elas tão saindo todas de uma vez!', opcoes: [['Catar agora', 'os dois juntos, no pulo', .75, () => pega], ['Arrumar a casa antes', 'depois a gente volta', .25, () => perde]] }];
  } },
];
const HISTORIA = [
  ...MISSOES,
  { id: 'lerdeza_arbusto', ok: () => S.nivel >= 3 && dia() > 1 && claro() && !viu('lerdeza_horta') && !!arbustoDela(), passos: () => { const n = arbustoDela(), nova = !S.viuPreguica; return [
    faz(() => { n.q = 0; n.volta = 60; n.chato = true; }), vai(() => [n.x - 24, n.y + 5], 0, 30, 10), donaPerto(), faz(() => { heroi.dir = 'dir'; }), diz('lerdeza_arbusto', 0, 2), faz(() => { olhaDona(); if (nova) conversa(() => fala('heroi', VIU_ELA, 'susto')); }), diz('lerdeza_arbusto', 2)]; } },
  { id: 'lerdeza_noite', ok: () => S.nivel >= 5 && conheceu() && S.tem.cabana && S.tem.fogueira && hora() >= 19.3 && hora() < 21 && !viu('lerdeza_golpe'), passos: () => [vai(naCabana), donaPerto(), faz(olhaDona), diz('lerdeza_noite')] },
  { id: 'lerdeza_horta', ok: () => S.nivel >= 7 && conheceu() && S.tem.horta && S.horta.t > 5 && claro(), passos: () => [vai(() => [LUGAR.horta.x + 40, LUGAR.horta.y + 8]), faz(() => { S.horta = { t: -1, regada: false }; }), donaPerto(), faz(olhaDona), diz('lerdeza_horta')] },
  { id: 'lerdeza_espanta', ok: () => S.nivel >= 9 && outroDia('lerdeza_horta') && S.tem.panela && S.tem.tocha && claro() && !viu('lerdeza_golpe'), passos: () => [vai(naFogueira, 0, 64, -4), donaPerto(), faz(olhaDona), diz('lerdeza_espanta')] },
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
  // O gato que o fogo espantou voltou, e agora segue os dois.
  { id: 'sabre_segue', ok: () => S.nivel >= 16 && viu('sabre_caminho') && desde('sabre_caminho') > 3 * DIA && S.tem.roupaC && S.tem.lancaG && S.tem.tocha && ajuda() && claro(), passos: () => [vai(() => [SAIDA_MATA[0] - 8, SAIDA_MATA[1] - 26], 0, 44, 2), diz('sabre_segue')] },
  { id: 'sabre_plano', ok: () => outroDia('sabre_segue') && claro() && inteira('lancaG'), passos: () => [vai(() => [LUGAR.bancada.x - 30, LUGAR.bancada.y + 12], 0, 66, 0), diz('sabre_plano'), { trab: [3, 'raspar', null, 'dir'] }, diz('sabre_arma')] },
  { id: 'sabre_fecho', ok: () => viu('sabre_luta') && S.presa && claro(), passos: () => [vai(naCabana), diz('sabre_fecho', 0, 1), { trab: [1.8, 'martelar', null, 'dir'] }, faz(() => { S.presa = 2; SOM.achou(); }), diz('sabre_fecho', 1), { cartao: () => ({ selo: 'Os dois conseguiram', ic: 'presa', nome: 'O velho da mata', txt: 'A presa fica na porta. Quem passa, pensa melhor.', efeitos: ['A alegria acaba mais devagar', 'Mais 3 couros pra costurar'] }) }] },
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
  // O temporal: acontece uma vez, e dele nasce a vontade de ter um telheiro.
  { id: 'chuva_chega', ok: () => outroDia('lerdeza_osso') && ['cabana', 'fogueira', 'bancada', 'fornoBarro', 'horta', 'bau'].every(k => S.tem[k]) && !S.furo && hora() > 12 && hora() < 14.5 && S.sede > 45 && S.fome > 35, passos: () => [
    vai(() => [LUGAR.fogueira.x - 28, LUGAR.fogueira.y + 10], 0, 64, -4), faz(() => { temporal.alvo = .12; }), diz('chuva_chega', 0, 3), faz(() => { temporal.alvo = .5; trovao(); }), diz('chuva_chega', 3),
    { corre: true }, vai(() => [LUGAR.cabana.x - 13, LUGAR.cabana.y + 5], 0, 27, 1), faz(() => { temporal.alvo = 1; trovao(); }), { espera: 1.6 },
    { estraga: 'fogueira' }, diz('chuva_forte', 0, 1), { estraga: 'bancada' }, diz('chuva_forte', 1, 3), ...['bau', 'tear'].filter(k => S.tem[k]).map(estraga => ({ estraga })), ...['fornoMetal', 'fornoBarro'].filter(k => S.tem[k]).map(estraga => ({ estraga })), diz('chuva_forte', 3, 5),
    faz(() => { S.horta = { t: -1, regada: false }; focaEm(() => ({ x: LUGAR.horta.x, y: LUGAR.horta.y - 8 }), 3); lascas(LUGAR.horta.x, LUGAR.horta.y - 10, ['#9fe0f0', '#6b5334', '#8cc152'], 20); trovao(); }), diz('chuva_forte', 5), { espera: 2 },
    faz(() => { temporal.alvo = 0; S.viu.chuva_passa = S.tempo; }), { espera: 5 }, vai(naFogueira, 0, 64, -4), diz('chuva_passa', 0, 3), { trab: [4, 'esfregar', null, 'dir'] }, faz(() => { delete S.estrago.fogueira; SOM.pronto(); lascas(LUGAR.fogueira.x, LUGAR.fogueira.y - 14, ['#ffd45c', '#ff9b3d', '#fff'], 14); }), diz('chuva_passa', 3)] },
  { id: 'telheiro_ideia', ok: () => outroDia('chuva_chega') && claro(), passos: () => [vai(() => [444, 372], 0, 40, 0), diz('telheiro_ideia', 0, 3, i => i < 2 && focaEm(() => i ? LUGAR.cabana : { x: 474, y: 330 }, 5)), faz(limpaGalpao), diz('telheiro_ideia', 3), faz(() => aprendeu('galpaoChao'))] },
  { id: 'telheiro_esteio', ok: () => S.tem.galpaoChao && viu('telheiro_ideia') && hora() > 5.6 && hora() < 20, passos: () => [vai(() => [464, 356], 0, 46, 0), diz('telheiro_esteio'), faz(() => aprendeu('galpaoEsteio'))] },
  { id: 'telheiro_palha', ok: () => S.tem.galpaoEsteio && viu('telheiro_esteio') && hora() > 5.6 && hora() < 20, passos: () => [vai(() => [464, 356], 0, 46, 0), diz('telheiro_palha'), faz(() => aprendeu('galpao'))] },
  { id: 'telheiro_pronto', ok: () => S.tem.galpao && viu('telheiro_palha') && hora() > 5.6 && hora() < 19, passos: () => [vai(() => [464, 366], 0, 50, 0), diz('telheiro_pronto'), ...['bancada', 'bau', 'tear', 'defumador', 'fornoMetal', 'fornoBarro'].map(carrega => ({ carrega })),
    faz(() => { Object.assign(LUGAR, structuredClone(NO_GALPAO)); amigo.ir = null; SOM.pronto(); })] },
  { id: 'telheiro_seco', ok: () => viu('telheiro_pronto') && !quebrados(true).length && claro(), passos: () => [vai(() => [492, 316], 0, 40, 0), diz('telheiro_seco')] },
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
  { id: 'cabaca_praia', ok: () => S.nivel >= 2 && S.idasRio >= 2 && S.tem.bancada && !S.tem.cabaca && claro() && !tardeAgora() && S.sede > 45 && S.fome > 25, passos: () => [
    faz(tf => { tf.boia = 1; }), vai(naPedra, 0, 34, 1), faz(() => { heroi.dir = 'dir'; }), diz('cabaca_praia', 0, 2), { trab: [1.6, 'pegar', null, 'dir'] }, faz(tf => { tf.boia = 0; SOM.achou(); lascas(S.x + 20, S.y - 6, ['#9fe0f0', '#d9bd72'], 10); }), diz('cabaca_praia', 2)] },
  // A comida do mar, enquanto a pele descansa no molho: ninguém está doente, e é por isso que dá certo.
  { id: 'mar_mare', ok: () => viu('couro_molho') && S.tem.panela && S.tem.fogueira && !quebrou('fogueira') && hora() > 6 && hora() < 12.5 && S.sede > 45 && S.fome > 25, passos: () => [
    faz(() => { mare = 1; }), vai(naPedra, 0, 52, 1), faz(() => { heroi.dir = 'dir'; }), diz('mar_mare'), { trab: [3, 'pegar', null, 'dir'] }, faz(cataMarisco), faz(() => { heroi.dir = 'dir'; }), diz('mar_iodo'),
    vai(() => [LUGAR.fogueira.x - 32, LUGAR.fogueira.y + 4], 0, 68, 2), { trab: [5, 'mexer', null, 'dir'] }, faz(() => { SOM.pronto(); lascas(LUGAR.fogueira.x - 14, LUGAR.fogueira.y - 12, ['#fff', '#e8a05a', '#39434f'], 12); }), diz('mar_panela', 0, 2), { trab: [4, 'mexer', null, 'dir'] }, { come: 'mariscada' },
    faz(() => { S.fome = Math.min(100, S.fome + PRATOS.mariscada); S.dele.fome = 100; bemDoMar(); S.viu.mar_iodo = S.viu.mar_panela = S.tempo; }), diz('mar_panela', 2), faz(() => aprendeu('mariscada'))] },
  { id: 'mar_morro', ok: () => outroDia('mar_mare') && hora() > 6 && hora() < 15 && S.sede > 45, passos: () => [
    vai(() => [LUGAR.sambaqui.x + 38, LUGAR.sambaqui.y + 8], 0, 30, 4), faz(() => { heroi.dir = 'esq'; }), diz('mar_morro', 0, 2), { trab: [2.6, 'pegar', null, 'esq'] },
    faz(() => { S.sambaqui = 1; SOM.achou(); lascas(LUGAR.sambaqui.x + 12, LUGAR.sambaqui.y - 18, ['#5f8a34', '#8cc152', '#fff8e6'], 18); }), diz('mar_morro', 2), diz('mar_vizinhos'), faz(() => { S.viu.mar_vizinhos = S.tempo; })] },
];
const folga = () => relogio - ultimaHistoria > 170, podeSair = () => hora() > 5.8 && hora() < 13 && S.sede > 50 && S.fome > 40 && !(S.enjoo > 0);
const praMargem = () => [vai(() => [EXPED.margem.x, EXPED.margem.y], 0, -26, 4), faz(tf => { amigo.ir = null; Object.assign(tf, { k: 'margem', anda: 0, dois: true, feito: 0 }); }), { palco: 'viagem' }, { anda: 1 }], praCasa = () => [{ anda: 0 }, { palco: null }, faz(() => Object.assign(amigo, { x: S.x - 26, y: S.y + 4 }))];
const fumeiro = () => { const l = S.tem.defumador ? LUGAR.defumador : LUGAR.varal; return [l.x - 34, l.y + 6]; };
const mudaPalco = f => { fila[0].palco = f; fila[0].quando = relogio; };
// A próxima cena espera um respiro: uma atrás da outra vira novela.
function passoHistoria() {
  if (emIntro || conversando || pendente || quemFala || fechaCartao || onca || longe() || S.virose || relogio - ultimaHistoria < 22 || heroi.pose === 'dormir' || $('batismo').open) return;
  const f = fila[0]; if (f && (f.dentro || ['encena', 'dormir', 'fugir', 'moita', 'fazer', 'arrumar', 'comer', 'soro', 'curar'].includes(f.t))) return;
  const h = HISTORIA.find(h => (!viu(h.id) || h.denovo && h.denovo()) && (!ehNoite() || DE_NOITE.has(h.id)) && h.ok()); if (!h) return;
  fila.unshift({ t: 'encena', id: h.id, i: 0, auto: true });
}
function encena(tf, dt) {
  if (!tf.passos) { const h = HISTORIA.find(h => h.id === tf.id); if (!h) return { diz: '' }; tf.passos = h.passos ? h.passos() : [diz(h.id)]; }
  heroi.pose = 'parado';
  const p = tf.passos[tf.i];
  if (!p) { amigo.ir = null; S.viu[tf.id] = S.tempo; ultimaHistoria = ultimoPapo = relogio; alegra(5); salva(); return { diz: '' }; }
  if (p.vai) {
    tf.onde = tf.onde || p.vai(); const o = tf.onde; if (temAmigo() && !p.so && tf.id !== 'amigo_grito') amigo.ir = { x: o.x + o.ax, y: o.y + o.ay };
    tf.anda = (tf.anda || 0) + dt; const cheguei = andaAte(tf, o.x, o.y, dt), ele = !amigo.ir || Math.hypot(amigo.x - amigo.ir.x, amigo.y - amigo.ir.y) < 5;
    if (cheguei) { heroi.pose = 'parado'; heroi.dir = 'baixo'; }
    if ((!cheguei || !ele) && tf.anda < 14) return false;
    if (!ele) Object.assign(amigo, amigo.ir); if (amigo.ir || tf.id === 'amigo_grito') heroi.dir = amigo.x > S.x ? 'dir' : 'esq'; tf.onde = null; tf.anda = 0;
  } else if (p.diz) { // a conversa começa um instante depois: sem esperar, o passo seguinte passava na frente
    if (!tf.fala) { tf.fala = 1; conversa(() => cenaGente(...p.diz)).then(() => { tf.fala = 2; }); }
    if (tf.fala < 2) return false; tf.fala = 0;
  }
  else if (p.decide) {
    if (!tf.fala) { tf.fala = 1; conversa(() => decide(p.decide, p.opcoes).then(i => { tf.passos.splice(tf.i + 1, 0, ...p.opcoes[i][3]()); tf.fala = 2; })); }
    if (tf.fala < 2) return false; tf.fala = 0;
  }
  else if (p.faz) p.faz(tf);
  else if (p.anima) { tf.q = (tf.q || 0) + dt; p.f(Math.min(1, tf.q / p.anima), tf, dt); if (tf.q < p.anima) return false; tf.q = 0; heroi.quadro = null; if (p.fim) p.fim(tf); }
  else if (p.corre) tf.corre = true;
  else if (p.estraga) { if (!estraga(tf, p.estraga, dt)) return false; }
  else if (p.carrega) { if (!carrega(tf, p.carrega, dt)) return false; }
  else if ('anda' in p) { const d = p.anda * IDA - tf.anda, k = dt * (d < 0 ? 1.3 : 1); if (Math.abs(d) > k) { heroi.pose = 'andar'; heroi.dir = d > 0 ? 'dir' : 'esq'; tf.anda += Math.sign(d) * k; return false; } tf.anda = p.anda * IDA; }
  else if (p.cartao) { SOM.novo(); conversa(() => mostraCartao(p.cartao(), '', 'feliz')); }
  else if (p.trab) { const [dura, pose, ferr, lado] = p.trab; heroi.dir = lado; if (!trabalha(tf, dt, dura, pose, ferr)) return false; }
  else if (p.come) { heroi.dir = 'baixo'; if (!serve(tf, dt, 3.6, 'comer', p.come, 2)) return false; tf.perto = false; heroi.quadro = null; }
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
  const pose = poseBoca(poseConversa || (f === 'susto' ? 'susto' : 'parado'), 'heroi'), P = POSES[pose], ele = (x, dir, pz, ferr) => { const p = poseBoca(poseAmigo && poseAmigo !== 'parado' ? poseAmigo : pz, 'outro'), Q = POSES[p], k = quadroAmigo(p, quadroBoca(p, 'outro', Math.floor(relogio * Q.v) % Q.q), dir, ferr); r(x - 8, hy - 2, 16, 3, 'rgba(25,45,35,.3)'); ctx.drawImage(k, Math.round(x - k.width / 2), hy - 48); amigo.tela = { x, y: hy }; };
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

/* ---------- O TEMPORAL ---------- */
const temporal = { forca: 0, alvo: 0, raio: 5, clarao: 0 };
const quebrou = k => !!(S.estrago && S.estrago[k]), FORNOS = ['fornoBarro', 'fornoMetal'];
// Barro refeito precisa secar na sombra: os fornos só voltam depois do telhado. O resto se conserta no lugar.
const quebrados = comForno => Object.keys(S.estrago || {}).filter(k => comForno || !FORNOS.includes(k));
// O barro do forno quebrado vai pro telheiro junto com a mudança: some do lugar velho e só volta quando ele levanta de novo.
const naBase = k => !(S.tem.galpao && FORNOS.includes(k) && quebrou(k)) || !!fila[0] && fila[0].t === 'arrumar' && fila[0].k === k && !fila[0].andando;
// [material, gesto, o que ele diz quando termina]
const CONSERTO = {
  fogueira: [{ madeira: 2 }, 'esfregar', 'Pegou! Fogo é igual a mim: apanha, mas volta!'],
  bancada: [{ madeira: 4, fibra: 3 }, 'martelar', 'De pé de novo! Ela manca um pouco. Eu também.'],
  bau: [{ madeira: 4, fibra: 2 }, 'martelar', 'Tampa nova! E o que molhou lá dentro, eu chamo de lavado.'],
  tear: [{ madeira: 3, fibra: 5 }, 'tecer', 'Desatei mil nós! Deu mais trabalho que fone de ouvido no bolso!'],
  fornoBarro: [{ pedra: 6, fibra: 6 }, 'empilhar', 'Amassei o barro com palha e levantei de novo. Esse agora mora no seco!'],
  fornoMetal: [{ pedra: 8, fibra: 6 }, 'empilhar', 'O forno grande voltou! Bem debaixo do chapéu, longe da palha!'],
};
const faltaConserto = k => Object.entries(CONSERTO[k][0]).map(([r, c]) => [r, c - S.inv[r]]).filter(([, f]) => f > 0);
function irArrumar(k) {
  const etapa = FORNOS.includes(k) && ['galpaoChao', 'galpaoEsteio', 'galpao'].find(e => !S.tem[e]);
  if (etapa) return S.sabe[etapa] ? rumoA(etapa, etapa) : irPegar('pedra', 8, 'a chuva levou muita coisa');
  const falta = faltaConserto(k), nome = RECEITAS[k].n, txt = `Consertar ${nome}`;
  if (!falta.length) return { txt, ordem: { t: 'arrumar', k }, porque: 'a chuva quebrou' };
  const p = pegarVarios(falta, `pra consertar ${nome}`);
  return { ...p, txt, ordens: [...(p.ordens || [p.ordem]), { t: 'arrumar', k }] };
}
function arrumar(tf, dt) {
  const k = tf.k, l = LUGAR[k]; if (!quebrou(k)) return { diz: '' };
  if (faltaConserto(k).length) return { diz: 'Pra consertar isso ainda falta material.', menu: [irArrumar(k)], pergunta: 'Busco e conserto?' };
  tf.alvo = k; if (!andaAte(tf, l.x - 30, l.y + 2, dt)) return false;
  heroi.dir = 'dir'; const [custo, gesto, diz] = CONSERTO[k];
  if ((tf.bate = (tf.bate || 0) + dt) > .5) { tf.bate = 0; if (gesto === 'martelar') SOM.bate(); lascas(l.x, l.y - 14, FORNOS.includes(k) ? ['#a8683f', '#8e969c'] : ['#a06f45', '#dba869'], 3); }
  if (!trabalha(tf, dt * (amigo.mao ? 1.7 : 1), 9, gesto, gesto === 'martelar' ? 'martelo' : null)) return false;
  for (const [r, c] of Object.entries(custo)) S.inv[r] -= c;
  delete S.estrago[k]; ganhaXp(4); alegra(3); lascas(l.x, l.y - 16, ['#ffd45c', '#fff'], 12);
  return { diz, pose: 'feliz', festa: k };
}
function trovao() { temporal.raio = 4 + Math.random() * 4; if (!calmo.matches) temporal.clarao = 1; Ambiente.trovao(); }
function mexeTemporal(dt) {
  const T = temporal; if (T.alvo && !fila.some(f => f.id === 'chuva_chega')) T.alvo = 0;
  T.forca += Math.sign(T.alvo - T.forca) * Math.min(Math.abs(T.alvo - T.forca), dt * (T.alvo > T.forca ? .45 : .22));
  T.clarao = Math.max(0, T.clarao - dt * 1.6);
  if (T.forca > .7 && (T.raio -= dt) <= 0) trovao();
}
// Primeiro o vento sacode, depois quebra, e a câmera fica um instante olhando o estrago.
let sacode = null, levando = null;
const balanca = k => sacode === k && !calmo.matches ? Math.round(Math.sin(relogio * 34) * 1.6) : 0;
const CACOS = { fogueira: ['#cfd6d6', '#5a5450', '#8a8f90'], bancada: ['#a06f45', '#dba869', '#6d4229'], bau: ['#8a5a33', '#f5bd3a'], tear: ['#efe6cf', '#a06f45'], fornoBarro: ['#a8683f', '#7f4229', '#c98550'], fornoMetal: ['#a8683f', '#8e969c', '#7f4229'] };
function estraga(tf, k, dt) {
  const l = LUGAR[k];
  if (tf.vento === undefined) { tf.vento = 0; sacode = k; focaEm(() => ({ x: l.x, y: l.y - 12 }), 3.6); }
  const antes = tf.vento; tf.vento += dt;
  if (antes < 1.1 && tf.vento >= 1.1) { sacode = null; S.estrago[k] = 1; if (k === 'bancada' || k === 'bau') trovao(); SOM.bate(); lascas(l.x, l.y - 14, CACOS[k], 26); }
  if (tf.vento < 2.8) return false;
  delete tf.vento; return true;
}
// A mudança: cada um pega de um lado e a peça vai pro lugar novo.
function carrega(tf, k, dt) {
  const l = LUGAR[k], d = NO_GALPAO[k], dx = d.x - l.x, dy = d.y - l.y, falta = Math.hypot(dx, dy);
  if (!S.tem[k] || quebrou(k) || falta < 1) { if (!S.tem[k] || quebrou(k)) Object.assign(l, d); return true; }
  tf.alvo = k;
  if (levando !== k) { amigo.ir = { x: l.x + 25, y: l.y + 3 }; const cheguei = andaAte(tf, l.x - 25, l.y + 3, dt); if (cheguei) heroi.pose = 'parado'; if (!cheguei || Math.hypot(amigo.x - amigo.ir.x, amigo.y - amigo.ir.y) > 5 && (tf.esp = (tf.esp || 0) + dt) < 5) return false; tf.esp = 0; levando = k; SOM.pega(); }
  const p = Math.min(1, 38 * dt / falta); l.x += dx * p; l.y += dy * p;
  S.x = l.x - 25; S.y = l.y + 3; Object.assign(amigo, { x: l.x + 25, y: l.y + 3 }); amigo.ir = { x: amigo.x, y: amigo.y };
  heroi.pose = 'andar'; heroi.dir = 'dir';
  if (p < 1) return false;
  levando = null; tf.andando = 0; SOM.bate(); lascas(l.x, l.y, ['#a8794c', '#d2b377'], 8); return true;
}
const deitado = (im, w, h, fn) => { const c = criaTela(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; fn(g); g.drawImage(im, -im.width / 2, -im.height / 2); return c; };
const lama = (w, h, pedra) => desenho(w, h, ({ r, bola }) => {
  bola(w / 2 | 0, h - 6, w / 2 - 2 | 0, 5, ['#8f5a38', '#7a4a2d', '#5f3822']); bola(w / 2 - 3 | 0, h - 10, w / 3 | 0, 7, ['#c07a4c', '#a8683f', '#7f4229']);
  for (let i = 0; i < 5; i++) r(8 + i * 11 % (w - 16), h - 9 + i * 3 % 7, 5, 3, i % 2 ? pedra : '#5f3822'); r(w / 2 - 6, h - 12, 9, 4, '#3a2018');
});
const QUEBRADO = {
  bancada: deitado(OBJ.bancada, 46, 38, g => { g.translate(23, 17); g.scale(1, -1); }),
  tear: deitado(OBJ.tear, 44, 40, g => { g.translate(22, 24); g.rotate(1.35); }),
  bau: desenho(36, 22, ({ r, linha }) => { r(3, 10, 20, 10, '#8a5a33'); r(4, 7, 18, 4, '#2b1a22'); r(6, 11, 2, 9, '#c98a1e'); r(18, 11, 2, 9, '#c98a1e'); linha(24, 19, 32, 8, 4, '#b0763f'); linha(26, 19, 33, 9, 1, '#6d4229'); }),
  fornoBarro: lama(46, 26, '#8e969c'), fornoMetal: lama(44, 30, '#aeb6ba'),
  fogueira: desenho(30, 18, ({ r, linha }) => { linha(6, 14, 23, 9, 3, '#3a302c'); linha(6, 9, 23, 14, 3, '#4a3d36'); r(11, 9, 7, 3, '#8a8f90'); [2, 8, 14, 20, 25].forEach((x, i) => r(x, 13 + i % 2, 4, 4, i % 2 ? '#8e969c' : '#747d80')); }),
};
// As poças ficam até o dia seguinte e vão encolhendo.
const POCAS = [[352, 330, 20], [430, 352, 26], [512, 356, 22], [548, 322, 17], [474, 300, 15], [340, 372, 24], [462, 396, 28], [404, 322, 13], [528, 384, 20], [300, 316, 16], [388, 404, 18]];
function pintaPocas(ox, oy) {
  const q = Math.max(temporal.forca, viu('chuva_passa') ? 1 - desde('chuva_passa') / DIA * .8 : 0); if (q <= .05) return;
  for (const [i, [x, y, w0]] of POCAS.entries()) {
    if (S.tem.galpaoChao && noGalpao(x, y)) continue;
    const w = Math.round(w0 * q); ctx.fillStyle = 'rgba(74,120,140,.75)'; for (let j = -5; j <= 5; j++) { const m = Math.round(w * Math.sqrt(1 - (j / 5.6) ** 2) + sorteG(x, j) * 3); ctx.fillRect(x - m + ox, y + j + oy, m * 2, 1); }
    ctx.fillStyle = 'rgba(190,226,234,.7)'; ctx.fillRect(x - (w >> 1) + ox, y - 2 + oy, w * .6 | 0, 1);
    if (temporal.forca > .3) { const v = (relogio * 1.7 + i * .37) % 1; ctx.fillStyle = `rgba(230,246,250,${(.8 * (1 - v)).toFixed(2)})`; ctx.fillRect(Math.round(x + Math.sin(i * 5 + Math.floor(relogio * 1.7 + i * .37)) * w * .5 - v * 5) + ox, y + oy, Math.round(2 + v * 10), 1); }
  }
}
function pintaTemporal(ox, oy) {
  const f = temporal.forca, para = calmo.matches, t = para ? 0 : relogio;
  ctx.fillStyle = `rgba(24,34,56,${(.46 * f).toFixed(3)})`; ctx.fillRect(0, 0, vw, vh);
  // Folha, palha e graveto voando de lado.
  if (!para) for (let i = 0; i < 16 * f; i++) { const x = (hash(i, 50) * (vw + 60) + t * (120 + hash(i, 51) * 90)) % (vw + 60) - 30, y = hash(i, 52) * vh + Math.sin(t * 5 + i) * 9, w = Math.floor(t * 9 + i) % 2; ctx.fillStyle = ['#5d9a40', '#8cc152', '#c9a23e', '#8a5a33'][i % 4]; ctx.fillRect(Math.round(x), Math.round(y), w ? 5 : 3, w ? 2 : 3); }
  // Chuva inclinada pelo vento, perto e longe.
  for (let c = 0; c < 2; c++) {
    ctx.fillStyle = c ? 'rgba(214,234,244,.62)' : 'rgba(170,200,220,.4)';
    for (let i = 0; i < (c ? 80 : 120) * f; i++) { const v = c ? 330 : 230, y = (hash(i, 60 + c) * (vh + 20) + t * v) % (vh + 20) - 12, x = (hash(i, 62 + c) * (vw + 40) + t * v * .32) % (vw + 40) - 20, n = c ? 4 : 3; for (let k = 0; k < 3; k++) ctx.fillRect(Math.round(x + k), Math.round(y + k * n), 1, n); }
  }
  ctx.fillStyle = 'rgba(230,246,250,.75)';
  for (let i = 0; i < 34 * f; i++) { const n = Math.floor(t * 5 + i * .3), x = hash(i, n) * vw, y = hash(n, i + 70) * vh; ctx.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); }
  if (temporal.clarao > 0) { ctx.fillStyle = `rgba(236,242,255,${(.4 * temporal.clarao ** 2).toFixed(3)})`; ctx.fillRect(0, 0, vw, vh); }
}

/* ---------- O TELHEIRO ---------- */
// Encostado na casa e mais alto do lado dela: a água corre pro lado do rio.
const GALPAO = { x0: 408, x1: 580, y0: 244, y1: 350 }, noGalpao = (x, y) => x > GALPAO.x0 - 4 && x < GALPAO.x1 + 4 && y > GALPAO.y0 - 4 && y < GALPAO.y1 + 3;
// Fogo no fundo, embaixo da abertura; trabalho de mão na frente; e um corredor livre no meio.
const NO_GALPAO = { defumador: { x: 442, y: 282 }, fornoBarro: { x: 495, y: 282 }, fornoMetal: { x: 546, y: 282 }, tear: { x: 432, y: 338 }, bancada: { x: 485, y: 338 }, bau: { x: 545, y: 338 } };
const peDireito = x => 68 - 20 * (x - GALPAO.x0) / (GALPAO.x1 - GALPAO.x0);
const zonaGalpao = (x, y, tipo) => x > 392 && x < 594 && y > 232 && y < (tipo === 'arvore' || tipo === 'palmeira' ? 420 : 374);
function limpaGalpao() {
  for (let i = nos.length; i--;) { const n = nos[i]; if (!zonaGalpao(n.x, n.y, n.tipo)) continue; if (n.tipo === 'arbusto') nos.splice(i, 1); else { n.q = 0; renasce(n); } }
  // Bicho que passeava por ali muda o passeio: pra trás do telheiro ou pra frente dele.
  for (const b of bichos) if (b.k !== 'preguica' && b.x0 > 340 && b.x0 < 640 && b.y > 214 && b.y < 372) b.y = b.y < 300 ? 206 : 386;
}
const telaG = (fn, borda) => { const fazTela = borda ? desenho : (w, h, f) => { const c = criaTela(w, h), g = c.getContext('2d'); f({ r: (x, y, a, b, cor) => { g.fillStyle = cor; g.fillRect(Math.round(x), Math.round(y), a, b); } }); return c; };
  // Todas as partes nascem no mesmo quadro (400,176), pra empilhar sem conta.
  return fazTela(192, 186, ({ r, linha }) => fn((x, y, a, b, c) => r(x - 400, y - 176, a, b, c), linha && ((x, y, a, b, e, c) => linha(x - 400, y - 176, a - 400, b - 176, e, c)))); };
const sorteG = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const PARTE = {
  chao: telaG(r => {
    const { x0, x1, y0, y1 } = GALPAO;
    for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) { const n = sorteG(x >> 1, y >> 1); r(x, y, 2, 2, n > .93 ? '#c39a66' : n > .5 ? '#b08352' : '#a87b4b'); }
    for (let i = 0; i < 26; i++) r(x0 + 6 + sorteG(i, 1) * 158, y0 + 6 + sorteG(i, 2) * 92, 4, 2, i % 2 ? '#96703f' : '#bf9763');
    // Beirada de pedra: o chão é mais alto que o terreno.
    for (let x = x0 - 2, i = 0; x < x1; x += 9, i++) { r(x, y1 - 1, 9, 6, '#26181f'); r(x + 1, y1, 7, 4, i % 3 ? '#9aa6a8' : '#8b969a'); r(x + 1, y1, 7, 1, '#c3cbc9'); }
    // Valeta do lado do rio.
    r(x1, y0 + 6, 6, y1 - y0 + 4, '#6b5334'); r(x1 + 1, y0 + 8, 4, y1 - y0 + 1, '#4a3524'); r(x1 + 2, y0 + 10, 2, y1 - y0 - 2, '#5fb0bd');
  }),
  fundo: telaG((r, linha) => {
    const { x0, x1, y0 } = GALPAO;
    for (let x = x0 + 5; x < x1 - 4; x += 7) linha(x, y0 + 2, x, y0 - 18, 2, x % 2 ? '#8a5a33' : '#7b4f30');
    for (let j = 0; j < 4; j++) for (let x = x0 + 4; x < x1 - 6; x += 7) r(x, y0 - 15 + j * 5 + ((x / 7 | 0) + j) % 2, 7, 2, j % 2 ? '#a06f45' : '#b98350');
    [x0 + 3, 494, x1 - 4].forEach(x => { linha(x, y0 + 2, x, y0 - peDireito(x), 4, '#8a5a33'); linha(x - 1, y0 + 1, x - 1, y0 - peDireito(x), 1, '#b98350'); });
  }, true),
  frente: telaG((r, linha) => { const { x0, x1, y1 } = GALPAO; [x0 + 3, 501, x1 - 4].forEach(x => { linha(x, y1 + 1, x, y1 - peDireito(x), 4, '#8a5a33'); linha(x - 1, y1, x - 1, y1 - peDireito(x), 1, '#dba869'); r(x - 3, y1 - peDireito(x) + 4, 7, 2, '#d3a845'); r(x - 4, y1, 8, 3, '#8e969c'); }); }, true),
  vigas: telaG((r, linha) => {
    const { x0, x1, y0, y1 } = GALPAO, v = (x, y, a, b) => { linha(x, y, a, b, 3, '#8a5a33'); linha(x, y - 1, a, b - 1, 1, '#c98a4a'); };
    v(x0, y0 - peDireito(x0), x1, y0 - peDireito(x1)); [x0 + 2, 494, x1 - 3].forEach(x => v(x, y0 - peDireito(x), x, y1 - peDireito(x))); v(x0, y1 - peDireito(x0), x1, y1 - peDireito(x1));
  }, true),
  palha: telaG(r => {
    const { x0, x1, y0, y1 } = GALPAO;
    for (let x = x0 - 5; x < x1 + 4; x++) {
      const f = (x - x0 + 5) / 13 | 0, p = (x - x0 + 5) % 13, a = y0 - 5 - peDireito(x), b = y1 + 3 - peDireito(x) + Math.floor(sorteG(x, 9) * 4);
      // Cada fileira termina em sombra em cima da próxima: dá pra ver pra onde a água corre.
      for (let y = a; y < b; y += 2) { const n = sorteG(f, Math.round(y / 2)), m = sorteG(x >> 2, Math.round(y / 2)); r(x, y, 1, 2, p > 11 ? '#6f5520' : p > 9 ? '#96752a' : y > b - 8 ? (m > .5 ? '#a8842f' : '#8a6a26') : n > .72 ? '#e6c767' : n > .34 ? '#d3ab45' : m > .8 ? '#b08a30' : '#c29b3a'); }
      r(x, a, 1, 2, '#8a6a26');
    }
    // A saída da fumaça, com o chapéu por cima.
    for (let x = 426; x < 566; x++) { const y = 270 - peDireito(x); r(x, y - 8, 1, 15, x < 428 || x > 563 ? '#6d4229' : '#2b1a22'); r(x, y + 7, 1, 2, '#6d4229'); }
    [432, 464, 496, 528, 559].forEach(x => r(x, 256 - peDireito(x), 2, 12, '#8a5a33'));
    for (let x = 422; x < 570; x++) { const y = 252 - peDireito(x); r(x, y, 1, 11, '#c29b3a'); r(x, y, 1, 2, '#e6c767'); r(x, y + 9, 1, 2, '#7a5c22'); if (x % 5 === 0) r(x, y + 2, 1, 7, '#96752a'); }
  }, true),
};
const junta = (...l) => { const c = criaTela(192, 186), g = c.getContext('2d'); l.forEach(i => g.drawImage(i, 0, 0)); return c; }, P_ = PARTE;
OBJ.galpaoChao = junta(P_.chao); OBJ.galpaoEsteio = junta(P_.chao, P_.fundo, P_.frente, P_.vigas); OBJ.galpao = junta(P_.chao, P_.fundo, P_.frente, P_.palha);
for (const k of ['galpaoChao', 'galpaoEsteio', 'galpao']) { const c = criaTela(64, 64), y = k === 'galpaoChao' ? 62 : 0; c.getContext('2d').drawImage(OBJ[k], 4, y, 186, 186 - y, 0, y / 5 | 0, 64, (186 - y) / 192 * 64); ICONES[k] = c; }
let telhado = 1, telhadoEm = 0;
function pintaChaoGalpao(ox, oy) {
  if (S.tem.galpaoChao) {
    ctx.drawImage(PARTE.chao, 400 + ox, 176 + oy);
    // O fim da valeta: vira e desce até o rio.
    const y = GALPAO.y1 + 6, fim = Math.round(rioX(y)) - 7; ctx.fillStyle = '#6b5334'; ctx.fillRect(GALPAO.x1 + ox, y - 1 + oy, fim - GALPAO.x1, 6); ctx.fillStyle = '#5fb0bd'; ctx.fillRect(GALPAO.x1 + 2 + ox, y + 1 + oy, fim - GALPAO.x1 - 2, 2);
    ctx.fillStyle = '#d5f1f2'; for (let i = 0; i < 4; i++) { const p = (relogio * .35 + i / 4) % 1; ctx.fillRect(GALPAO.x1 + 2 + ox, Math.round(GALPAO.y0 + 12 + p * 92) + oy, 1, 3); }
  }
  pintaPocas(ox, oy);
}
function poeGalpao(cena, ox, oy) {
  if (!S.tem.galpaoEsteio) return;
  const parte = (k, y, a = 1) => a > .02 && cena.push({ y, f: () => { ctx.globalAlpha = a; ctx.drawImage(PARTE[k], 400 + ox, 176 + oy); ctx.globalAlpha = 1; } });
  parte('fundo', GALPAO.y0 + 2);
  // O telhado some quando alguém entra. O relógio é o de verdade, pra não emperrar com a aba escondida.
  const agora = performance.now(), dt = Math.min(.1, (agora - telhadoEm) / 1000); telhadoEm = agora;
  const F = foco && relogio < foco.ate && foco.onde(), fora = !longe() && !(fila[0] && fila[0].dentro);
  const some = (x, y) => noGalpao(x, y) || x > 398 && x < 592 && y > 186 && y < GALPAO.y0; // dentro, ou escondido atrás dele
  const dentro = fora && some(S.x, S.y) || temAmigo() && !amigo.some && some(amigo.x, amigo.y) || F && noGalpao(F.x, F.y);
  telhado += ((dentro ? 0 : 1) - telhado) * (1 - Math.exp(-dt * 5)); if (Math.abs(telhado - (dentro ? 0 : 1)) < .01) telhado = dentro ? 0 : 1;
  parte('frente', GALPAO.y1 - .5);
  if (!S.tem.galpao) return void parte('vigas', GALPAO.y1);
  parte('vigas', GALPAO.y1, .45 * (1 - telhado)); parte('palha', GALPAO.y1 + .1, telhado);
  // A fumaça de cada fogo sai pela abertura, bem em cima dele.
  for (const k of [...FORNOS, 'defumador']) if (k === 'defumador' ? S.inv.carneD || S.varal === 1 || S.varal === 2 : S.tem[k] && !quebrou(k)) cena.push({ y: GALPAO.y1 + .2, f: () => { const sai = LUGAR[k].x; for (let i = 0; i < 6; i++) { const q = (relogio * .16 + i / 6) % 1; ctx.fillStyle = `rgba(232,236,236,${(.55 * (1 - q)).toFixed(2)})`; const w = 4 + Math.round(q * 5); ctx.fillRect(Math.round(sai - 10 + i * 17 % 20 + Math.sin(q * 6 + i) * 6 + q * 10) + ox, Math.round(262 - peDireito(sai) - q * 46) + oy, w, w); } } });
}
