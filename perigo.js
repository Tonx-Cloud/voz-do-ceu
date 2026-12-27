// Perigos no caminho das viagens. O Felício vai junto, e nenhum bicho morre.
// O chão da viagem é medido em pontos: tf.anda * 64 é onde a câmera está, e cada um tem o seu lugar.
const MEIO = 4.5 * 64, VAO = [MEIO + 24, MEIO + 68];
let perigo = null;
const qualPerigo = k => {
  if (k === 'gruta' && !viu('vao_caminho')) return 'vao_caminho';
  if (k === 'rioAcima' && !viu('sabre_caminho') && S.tem.tocha) return 'sabre_caminho';
  const n = Object.values(S.viagens).reduce((a, b) => a + b, 0);
  return S.viagens[k] && n % 3 === 2 ? 'queixada_caminho' : null;
};
OBJ.sabre = [0, 1].map(n => desenho(52, 32, ({ r, bola }) => {
  bola(31, 14, 14, 7, ['#d09a5c', '#a8713c', '#7c4e28']); bola(17, 12, 9, 7, ['#d09a5c', '#a8713c', '#7c4e28']); r(43, 8, 6, 3, '#a8713c'); r(47, 6, 3, 3, '#7c4e28');
  for (const [x, d] of [[17, 0], [22, 1], [36, 1], [41, 0]]) { const s = (n + d) % 2 * 3; r(x + s - 1, 17, 5, 11, '#a8713c'); r(x + s - 1, 17, 2, 11, '#c78c50'); r(x + s - 3, 27, 7, 3, '#7c4e28'); }
  bola(10, 11, 8, 7, ['#dcab6c', '#b67d45', '#7c4e28']); r(12, 2, 4, 4, '#7c4e28'); r(6, 3, 3, 3, '#7c4e28'); r(1, 12, 9, 5, '#e8c795'); r(1, 11, 3, 2, '#2b1a22'); r(6, 8, 3, 2, '#ffd45c'); r(6, 8, 1, 2, '#2b1a22');
  r(3, 17, 2, 9, '#fff6e0'); r(8, 17, 2, 8, '#f0e0bc'); for (let i = 0; i < 6; i++) r(24 + i * 3, 9 + i % 3 * 3, 2, 2, '#8f5c30');
}));
OBJ.queixada = [0, 1].map(n => desenho(26, 18, ({ r, bola }) => {
  bola(15, 8, 9, 6, ['#6b6168', '#4a4149', '#332b33']); bola(7, 9, 5, 5, ['#6b6168', '#4a4149', '#332b33']); r(1, 9, 5, 4, '#4a4149'); r(1, 9, 2, 3, '#a08a88'); r(3, 12, 7, 2, '#efe6d8'); r(6, 7, 1, 1, '#fff'); r(8, 3, 3, 3, '#332b33');
  for (let i = 0; i < 6; i++) r(9 + i * 2, 1 + i % 2, 1, 3, '#332b33'); for (const [x, d] of [[9, 0], [12, 1], [18, 1], [21, 0]]) r(x + (n + d) % 2, 12, 2, 5, '#2b242b');
}));
const vaiDe = (a, b, p) => a + (b - a) * p, suave = p => p * p * (3 - 2 * p), poeira = (x, n = 7) => lascas(S.x + x, S.y - 2, ['#a97c4f', '#d8b98a', '#78ad4e'], n);
// Cada passo é uma fala [de, ate] ou uma animação { t: segundos, f(p) }.
const ROTEIROS = {
  vao_caminho: D => { Object.assign(D, { arvore: 0, tronco: 0 }); return [
    [0, 2],
    { t: .8, f: p => { D.h = vaiDe(MEIO, MEIO + 2, p); D.hp = 'andar'; D.a = vaiDe(MEIO - 30, MEIO - 40, p); } },
    { t: 2.4, f: (p, dt) => { D.hp = 'cortar'; D.hf = melhor('machado') || 'machado'; D.ap = 'parado'; if ((D.bate = (D.bate || 0) + dt) > .42) { D.bate = 0; SOM.bate(); lascas(S.x + 14, S.y - 12, ['#d9a566', '#8a5a33'], 5); } } },
    { t: .9, f: p => { D.hp = 'parado'; D.hf = null; D.arvore = p * p * Math.PI / 2; D.cam = vaiDe(MEIO, MEIO + 8, suave(p)); }, fim: () => { D.tronco = 1; SOM.bate(); poeira(50, 14); } },
    { t: .7, f: () => {} },
    [2, 3],
    { t: 2.4, f: p => { D.ap = 'andar'; D.a = vaiDe(MEIO - 40, VAO[1] + 18, p); D.cam = vaiDe(MEIO + 8, MEIO + 30, suave(p)); }, fim: () => { D.ap = 'parado'; D.ad = 'esq'; } },
    { t: 1.5, f: p => { D.hp = 'andar'; D.h = vaiDe(MEIO + 2, MEIO + 44, p); } },
    { t: .5, f: p => { D.hp = 'susto'; D.racha = 1; D.hy = Math.round(p * p * 27); }, fim: () => { D.preso = 1; SOM.bate(); lascas(S.x + 16, S.y, ['#d9a566', '#8a5a33'], 9); } },
    [3, 4],
    { t: .8, f: p => { D.ap = 'andar'; D.a = vaiDe(VAO[1] + 18, MEIO + 62, p); }, fim: () => { D.ap = 'pegar'; } },
    [4, 5],
    { t: .9, f: p => { const q = suave(p); D.preso = 0; D.hy = Math.round(27 * (1 - q) - Math.sin(p * Math.PI) * 26); D.h = vaiDe(MEIO + 44, VAO[1] + 46, q); D.a = vaiDe(MEIO + 62, VAO[1] + 14, q); D.cam = vaiDe(MEIO + 30, VAO[1] + 46, q); }, fim: () => { D.hy = 0; D.hp = 'parado'; D.ap = 'parado'; D.ad = 'dir'; poeira(0, 12); SOM.bate(); } },
    { t: .6, f: () => {} },
    [5, 6]]; },
  sabre_caminho: D => { Object.assign(D, { bicho: MEIO + 150 }); return [
    { t: 1.1, f: p => { D.hp = 'parado'; D.cam = MEIO + 6 * suave(p); D.bicho = vaiDe(MEIO + 150, MEIO + 104, p); D.bAnda = 1; }, fim: () => { D.bAnda = 0; } },
    [0, 3],
    { t: 1, f: p => { D.a = vaiDe(MEIO - 30, MEIO - 27, p); D.ap = 'susto'; D.hp = 'susto'; D.fogo = 1; D.bicho = vaiDe(MEIO + 104, MEIO + 72, p); D.bAnda = 1; }, fim: () => { D.bAnda = 0; SOM.rosna(); } },
    [3, 4],
    { t: .5, f: p => { D.h = MEIO + Math.sin(p * Math.PI) * 7; D.bicho = MEIO + 72 + p * 10; } },
    { t: 1.9, f: p => { D.foge = 1; D.bAnda = 1; D.bicho = vaiDe(MEIO + 82, MEIO + 190, p * p); }, fim: () => { D.bicho = null; D.fogo = 0; D.hp = 'parado'; D.ap = 'parado'; } },
    [4, 6]]; },
  queixada_caminho: D => { Object.assign(D, { galho: 1, bando: null }); return [
    { t: .9, f: p => { D.hp = 'susto'; D.treme = 1; if (p === 1) SOM.rosna(); } },
    [0, 2],
    { t: .7, f: p => { D.ay = -Math.round(suave(p) * 36); D.ap = 'andar'; }, fim: () => { D.ap = 'parado'; } },
    [2, 3],
    { t: 1, f: p => { const q = Math.min(1, p * 2); D.hp = 'andar'; D.h = vaiDe(MEIO, MEIO + 34, q); D.hy = -Math.round(Math.max(0, p * 2 - 1) * 36); }, fim: () => { D.hp = 'susto'; } },
    { t: 3.6, f: (p, dt) => { D.bando = vaiDe(MEIO + 130, MEIO - 330, p); if ((D.bate = (D.bate || 0) + dt) > .22) { D.bate = 0; poeira(-50 + Math.random() * 100, 3); } }, fim: () => { D.bando = null; D.treme = 0; D.hp = 'parado'; } },
    [3, 6],
    { t: .8, f: p => { D.hy = -Math.round(36 * (1 - p)); D.ay = -Math.round(36 * (1 - p)); D.h = vaiDe(MEIO + 34, MEIO, p); } }]; },
};
// true enquanto o perigo está acontecendo.
function fazPerigo(tf, dt) {
  if (!tf.par || tf.passouPerigo) return false;
  if (!perigo) {
    if (tf.anda * 64 < MEIO) return false;
    const id = qualPerigo(tf.k); if (!id) { tf.passouPerigo = true; return false; }
    tf.anda = MEIO / 64; perigo = { id, tf, i: 0, t: 0, h: MEIO, hy: 0, hp: 'parado', hf: null, a: MEIO - 30, ay: 0, ap: 'parado', ad: 'dir', cam: MEIO }; perigo.passos = ROTEIROS[id](perigo);
  }
  const D = perigo, p = D.passos[D.i]; heroi.pose = 'parado'; heroi.dir = 'dir'; progresso = null;
  if (!p) { S.viu[D.id] = S.tempo; tf.anda = D.h / 64; tf.passouPerigo = true; perigo = null; alegra(6); ganhaXp(8); return false; }
  if (Array.isArray(p)) {
    if (!D.fala) { D.fala = 1; conversa(() => cenaGente(D.id, ...p)).then(() => { D.fala = 2; }); }
    if (D.fala < 2) return true; D.fala = 0; D.i++; return true;
  }
  D.t += dt; p.f(Math.min(1, D.t / p.t), dt); tf.anda = D.cam / 64;
  if (D.t >= p.t) { if (p.fim) p.fim(); D.t = 0; D.i++; }
  return true;
}
// Mato e árvore não nascem no ar, em cima do buraco.
const noVao = (x, hx, tf) => tf.k === 'gruta' && (tf.par || viu('vao_caminho')) && x > hx + VAO[0] - tf.anda * 64 - 26 && x < hx + VAO[1] - tf.anda * 64 + 26;
// O buraco fica lá pra sempre, com a ponte deles.
function pintaVao(hx, hy, tf, r) {
  if (tf.k !== 'gruta' || !tf.par && !viu('vao_caminho')) return;
  const D = perigo && perigo.id === 'vao_caminho' ? perigo : null, cam = tf.anda * 64, x0 = Math.round(hx + VAO[0] - cam), x1 = Math.round(hx + VAO[1] - cam), y = hy - 12, pronta = viu('vao_caminho') || D && D.tronco;
  if (x1 < -40 || x0 > vw + 90) return;
  r(x0, y, x1 - x0, vh, '#1b1420'); r(x0 + 6, y + 60, x1 - x0 - 12, 6, '#2f5f78'); r(x0 + 10, y + 62, 12, 1, '#7fb9d0');
  for (let j = 0; j < 130; j += 5) { const w = 5 + Math.round(3 * Math.sin(j * .7)); r(x0, y + j, w, 5, j % 10 ? '#6d5334' : '#5a4229'); r(x1 - w, y + j, w, 5, j % 10 ? '#5a4229' : '#4a3520'); }
  r(x0 - 3, y, 5, 3, '#93c65e'); r(x1 - 2, y, 5, 3, '#93c65e');
  if (pronta) { r(x0 - 16, hy - 2, x1 - x0 + 34, 9, '#6d4229'); r(x0 - 16, hy - 2, x1 - x0 + 34, 2, '#a5713f'); r(x0 - 16, hy + 5, x1 - x0 + 34, 2, '#4a2c1c'); r(x0 - 19, hy - 1, 5, 7, '#dba869'); for (let i = 0; i < 5; i++) r(x0 - 6 + i * 13, hy + 2, 6, 1, '#4a2c1c'); if (D && D.racha) for (let i = 0; i < 4; i++) r(x0 + 17 + i % 2 * 3, hy - 2 + i * 2, 3, 2, '#1b1420'); }
  else if (D) { ctx.save(); ctx.translate(x0 - 5, hy); ctx.rotate(D.arvore); ctx.drawImage(OBJ.arvore, -OBJ.arvore.width >> 1, -OBJ.arvore.height); ctx.restore(); }
}
function pintaPerigo(hx, hy, tf, r) {
  const D = perigo, cam = tf.anda * 64, X = w => hx + w - cam, bal = D.treme && !calmo.matches ? Math.round(Math.sin(relogio * 40)) : 0;
  const fala1 = poseConversa && !D.preso && !D.fogo ? poseBoca(poseConversa, 'heroi') : D.hp, fala2 = poseAmigo && poseAmigo !== 'parado' && !D.fogo ? poseBoca(poseAmigo, 'outro') : D.ap;
  const quadro = (pose, fn, dir, ferr) => { const P = POSES[pose]; return fn(pose, quadroBoca(pose, boca, Math.floor(relogio * P.v) % P.q), dir, ferr); };
  const eu = quadro(fala1, (p, f, d, k) => quadroHeroi(p, f, d, vesteDele(), k), 'dir', D.hf), ele = quadro(fala2, quadroAmigo, D.ad, null);
  const por = (im, w, dy) => { if (!dy) r(X(w) - 8, hy - 2, 16, 3, 'rgba(25,45,35,.3)'); ctx.drawImage(im, Math.round(X(w) - im.width / 2), hy - 48 + dy); };
  if (D.galho) for (const w of [D.a, MEIO + 34]) { ctx.drawImage(OBJ.arvore, Math.round(X(w) - 30) + bal, hy - 76, 60, 75); r(X(w) - 17, hy - 38, 34, 4, '#6d4229'); r(X(w) - 17, hy - 38, 34, 1, '#a5713f'); }
  por(ele, D.a, D.ay); amigo.tela = { x: X(D.a), y: hy + D.ay };
  por(eu, D.h, D.hy + (D.preso && !calmo.matches ? Math.round(Math.sin(relogio * 6)) : 0));
  if (D.preso) { r(X(D.h) - 14, hy - 2, 28, 6, '#6d4229'); r(X(D.h) - 14, hy - 2, 28, 2, '#a5713f'); r(X(D.h) - 9, hy - 4, 4, 6, '#d99a6c'); r(X(D.h) + 5, hy - 4, 4, 6, '#d99a6c'); }
  if (D.fogo) for (const w of [D.h + 15, D.a - 15]) { const x = X(w), g = ctx.createRadialGradient(x, hy - 40, 2, x, hy - 40, 30); g.addColorStop(0, 'rgba(255,190,80,.55)'); g.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = g; ctx.fillRect(x - 30, hy - 70, 60, 60); ctx.save(); ctx.translate(Math.round(x), hy - 35); if (w < D.h) ctx.scale(-1, 1); ctx.drawImage(ICONES.tocha, -9, -15, 20, 20); ctx.restore(); }
  if (D.bicho != null) { const im = OBJ.sabre[D.bAnda ? Math.floor(relogio * 7) % 2 : 0], x = Math.round(X(D.bicho)); r(x - 20, hy - 2, 42, 3, 'rgba(25,45,35,.3)'); ctx.save(); ctx.translate(x, hy - 31 - (D.bAnda ? Math.floor(relogio * 7) % 2 : 0)); if (D.foge) ctx.scale(-1, 1); ctx.drawImage(im, -26, 0); ctx.restore(); }
  if (D.bando != null) for (let i = 0; i < 11; i++) { const im = OBJ.queixada[Math.floor(relogio * 11 + i) % 2]; ctx.drawImage(im, Math.round(X(D.bando + i * 19)), hy - 19 + i * 5 % 13 - (Math.floor(relogio * 11 + i) % 2)); }
}
