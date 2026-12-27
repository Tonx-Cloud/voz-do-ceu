// Perigos no caminho das viagens. O Felício vai junto, e nenhum bicho morre.
// O chão da viagem é medido em pontos: tf.anda * 64 é onde a câmera está, e cada um tem o seu lugar.
const MEIO = 4.5 * 64, VAO = [MEIO + 24, MEIO + 68];
let perigo = null;
function naLuta() { return !!(perigo && perigo.pedrona != null && perigo.tf === fila[0]); }
const fere = dano => { S.vida = Math.max(10, S.vida - dano); S.ferido = S.tempo + 1.5 * DIA; alegra(-10); lascas(S.x, S.y - 20, ['#e0433c'], 8); SOM.bate(); };
// A hora de decidir: quem joga tem 14 segundos, o automático pensa 5. Sem resposta, ele decide do jeito dele.
let decidindo = null;
function decide(pergunta, opcoes) {
  return new Promise(ok => {
    const bs = opcoes.map(([txt, sub], i) => { const b = document.createElement('button'), s = document.createElement('small'); b.textContent = txt; s.textContent = sub; b.append(s); b.onclick = () => decidindo && decidindo(i); return b; });
    $('decidePergunta').textContent = pergunta; $('decideOpcoes').replaceChildren(...bs); $('decide').hidden = false; $('decide').classList.toggle('auto', auto);
    const sozinho = () => { let x = Math.random(); return Math.max(0, opcoes.findIndex(o => (x -= o[2]) < 0)); }, some = depois(() => decidindo && decidindo(sozinho()), auto ? 5000 : 14000);
    decidindo = i => { decidindo = null; cancela(some); bs[i].classList.add('foi'); SOM.novo(); depois(() => { $('decide').hidden = true; ok(i); }, 900); };
  });
}
// Ninho só na metade quente do ano: a jacaré põe os ovos entre o fim da primavera e o verão.
const jacareNoCaminho = () => S.tempo / DIA % (4 * DIAS_ESTACAO) < 2 * DIAS_ESTACAO && S.viagens.barranco >= 2 && S.nivel >= 10 && viu('couro_roupa') && S.vida >= 70 && !ferido() && (!viu('jacare_caminho') || desde('jacare_caminho') > 8 * DIA);
// O alto por onde dá pra passar longe da jacaré: sobe, segue reto e desce.
const MORRO = [MEIO + 2, MEIO + 40, MEIO + 288, MEIO + 332];
const morro = w => Math.round(26 * suave(Math.max(0, Math.min(1, w < MORRO[1] ? (w - MORRO[0]) / (MORRO[1] - MORRO[0]) : (MORRO[3] - w) / (MORRO[3] - MORRO[2])))));
// O gato velho: só aparece quando eles já se prepararam, e volta uns dias depois se escapar.
const gatoNoCaminho = () => !viu('sabre_luta') && outroDia('sabre_plano') && inteira('lancaG') && S.tem.tocha && S.vida >= 70 && !ferido() && !(S.enjoo > 0) && !S.virose && (!viu('sabre_escapa') || desde('sabre_escapa') > 5 * DIA);
const qualPerigo = k => {
  if (k === 'rioAcima' && gatoNoCaminho()) return 'sabre_luta';
  if (k === 'barranco' && jacareNoCaminho()) return 'jacare_caminho';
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
// Deitado de lado, de olho fechado. Sem sangue: ele descansa.
OBJ.sabreDeitado = desenho(56, 20, ({ r, bola }) => {
  bola(33, 11, 16, 7, ['#d09a5c', '#a8713c', '#7c4e28']); bola(18, 12, 9, 6, ['#d09a5c', '#a8713c', '#7c4e28']);
  for (const x of [17, 24, 38, 45]) { r(x - 5, 15, 11, 3, '#a8713c'); r(x - 7, 15, 3, 3, '#7c4e28'); }
  bola(9, 13, 8, 6, ['#dcab6c', '#b67d45', '#7c4e28']); r(12, 5, 4, 4, '#7c4e28'); r(1, 14, 9, 4, '#e8c795'); r(1, 13, 3, 2, '#2b1a22'); r(6, 11, 4, 1, '#2b1a22'); r(4, 17, 7, 2, '#fff6e0');
  r(47, 15, 8, 3, '#a8713c'); r(53, 13, 3, 3, '#7c4e28'); for (let i = 0; i < 6; i++) r(25 + i * 3, 6 + i % 3 * 3, 2, 2, '#8f5c30');
});
OBJ.presa = desenho(16, 22, ({ r }) => { r(4, 0, 2, 5, '#8a5a33'); r(10, 0, 2, 5, '#8a5a33'); r(3, 4, 10, 3, '#a5713f'); r(5, 7, 6, 6, '#fff6e0'); r(5, 13, 5, 4, '#fff6e0'); r(4, 17, 4, 3, '#efe2c4'); r(3, 20, 3, 2, '#d8ccb0'); r(9, 7, 2, 8, '#d8ccb0'); });
ICONES.presa = OBJ.presa;
OBJ.queixada = [0, 1].map(n => desenho(26, 18, ({ r, bola }) => {
  bola(15, 8, 9, 6, ['#6b6168', '#4a4149', '#332b33']); bola(7, 9, 5, 5, ['#6b6168', '#4a4149', '#332b33']); r(1, 9, 5, 4, '#4a4149'); r(1, 9, 2, 3, '#a08a88'); r(3, 12, 7, 2, '#efe6d8'); r(6, 7, 1, 1, '#fff'); r(8, 3, 3, 3, '#332b33');
  for (let i = 0; i < 6; i++) r(9 + i * 2, 1 + i % 2, 1, 3, '#332b33'); for (const [x, d] of [[9, 0], [12, 1], [18, 1], [21, 0]]) r(x + (n + d) % 2, 12, 2, 5, '#2b242b');
}));
OBJ.jacare = [0, 1, 2].map(n => desenho(64, 22, ({ r, bola }) => {
  // 0 e 1 andam, 2 é a boca aberta. Olha pra esquerda.
  const V = ['#8a9a5a', '#66753f', '#46532c'];
  for (let i = 0; i < 9; i++) { const g = 7 - i * .7; r(38 + i * 3, 11 + i * .3, 4, g, i % 2 ? V[1] : V[2]); r(39 + i * 3, 9 + i * .3, 2, 2, V[2]); }
  bola(29, 13, 13, 6, V); r(18, 15, 22, 3, '#d8c98a'); for (let i = 0; i < 7; i++) r(18 + i * 4, 6 + (i === 0 || i === 6 ? 2 : 0), 2, 3, V[2]);
  for (const [x, d] of [[19, 0], [24, 1], [34, 1], [39, 0]]) { const s = n < 2 ? (n + d) % 2 * 3 : 0; r(x + s - 1, 16, 5, 4, V[1]); r(x + s - 3, 19, 6, 2, V[2]); }
  if (n === 2) { r(1, 3, 17, 4, V[1]); r(1, 3, 17, 1, V[0]); r(3, 7, 14, 4, '#c0565a'); r(2, 13, 17, 4, V[1]); r(2, 16, 17, 2, '#d8c98a'); for (let i = 0; i < 4; i++) { r(3 + i * 4, 7, 2, 2, '#fff6e0'); r(4 + i * 4, 11, 2, 2, '#fff6e0'); } }
  else { r(1, 10, 18, 4, V[1]); r(1, 10, 18, 1, V[0]); r(1, 14, 18, 3, '#d8c98a'); for (let i = 0; i < 4; i++) r(3 + i * 4, 13, 1, 2, '#fff6e0'); r(1, 9, 3, 2, V[2]); }
  r(16, 6 - (n === 2 ? 3 : 0), 5, 5, V[1]); r(17, 7 - (n === 2 ? 3 : 0), 2, 2, '#ffd45c'); r(17, 7 - (n === 2 ? 3 : 0), 1, 2, '#1b1420');
}));
OBJ.ninho = desenho(46, 22, ({ r, bola }) => {
  bola(23, 16, 21, 10, ['#8d7a45', '#6b5a33', '#4c3f25']);
  for (let i = 0; i < 34; i++) r(4 + i * 17 % 38, 8 + i * 7 % 12, 5, 1, ['#a89252', '#5f8a3c', '#4c3f25', '#c3ab62'][i % 4]);
  r(0, 22, 46, 2, '#4c3f25');
});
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
    { t: 2, f: p => { D.pagina = { bicho: 'sabre', quem: [['ele', 'medo'], ['outro', 'medo']], t: p * 2 }; }, fim: () => { D.pagina = null; } },
    [0, 3],
    { t: 1, f: p => { D.a = vaiDe(MEIO - 30, MEIO - 27, p); D.ap = 'susto'; D.hp = 'susto'; D.fogo = 1; D.bicho = vaiDe(MEIO + 104, MEIO + 72, p); D.bAnda = 1; }, fim: () => { D.bAnda = 0; SOM.rosna(); } },
    [3, 4],
    { t: .5, f: p => { D.h = MEIO + Math.sin(p * Math.PI) * 7; D.bicho = MEIO + 72 + p * 10; } },
    { t: 1.9, f: p => { D.foge = 1; D.bAnda = 1; D.bicho = vaiDe(MEIO + 82, MEIO + 190, p * p); }, fim: () => { D.bicho = null; D.fogo = 0; D.hp = 'parado'; D.ap = 'parado'; } },
    [4, 6]]; },
  jacare_caminho: D => {
    const nova = !viu('jacare_caminho'), J = MEIO + 104, FOCO = MEIO + (vw < 300 ? 4 : 34); Object.assign(D, { jac: null, jy: 0, ninho: J + 34, rastro: 1, xp: 12 });
    const volta = () => [
      ...(nova ? [['jacare_volta']] : []),
      { t: 5.8, f: p => { D.hp = D.ap = 'andar'; D.h = vaiDe(MEIO, J + 130, p); D.a = D.h - 32; D.hy = -morro(D.h); D.ay = -morro(D.a); D.cam = Math.max(FOCO, D.h - 20); }, fim: () => { D.hp = 'pegar'; D.ap = 'parado'; D.hf = null; } },
      ...(nova ? [{ t: .5, f: () => {} }, ['jacare_poca']] : []),
      { t: 1.8, f: () => { D.hp = 'pegar'; }, fim: () => { D.pesca = 0; ganhaCoisa('peixe', 3); SOM.gole(); } },
      { t: 2.6, f: p => { D.hp = D.ap = 'andar'; D.h = vaiDe(J + 130, J + 250, p); D.a = D.h - 32; D.hy = -morro(D.h); D.ay = -morro(D.a); D.cam = vaiDe(J + 110, J + 250, p); } }];
    const entraNoRio = { t: 1.5, f: p => { D.jv = 0; D.jAnda = 1; D.jy = Math.round(38 * suave(p)); D.jac = vaiDe(D.j0, D.j0 + 14, p); }, fim: () => { D.jac = null; SOM.gole(); lascas(S.x + 60, S.y + 34, ['#9fe0f0', '#fff'], 12); } };
    const vara = () => { const morde = Math.random() < (nova ? .5 : .3); return [
      ...(nova ? [['jacare_vara']] : []),
      { t: .8, f: p => { D.vara = 1; D.hp = 'andar'; D.h = vaiDe(MEIO, MEIO + 26, p); }, fim: () => { D.hp = 'susto'; } },
      { t: 1.6, f: (p, dt) => { D.vBate = Math.abs(Math.sin(p * Math.PI * 4)); D.jv = 1; if ((D.bate = (D.bate || 0) + dt) > .4) { D.bate = 0; SOM.bate(); poeira(26, 4); } }, fim: () => { SOM.rosna(); D.j0 = D.jac; } },
      ...(morde ? [
        { t: .35, f: p => { D.jac = vaiDe(J, MEIO + 58, p * p); D.jv = 1; }, fim: () => { D.jv = 0; D.vara = 0; D.hp = 'susto'; } },
        { t: .5, f: p => { D.choque = { im: OBJ.jacare[2], t: p * .5 }; }, fim: () => { D.choque = null; fere(12); D.pano = 0; } },
        ['jacare_bote', 0, 1],
        { t: .5, f: p => { D.h = MEIO + 26 - 4 * p; } },
        ['jacare_bote', 1, 2],
        { t: 1.1, f: p => { D.hp = D.ap = 'andar'; D.hd = D.ad = 'esq'; D.h = vaiDe(MEIO + 22, MEIO - 34, p); D.a = vaiDe(MEIO - 30, MEIO - 84, p); D.cam = vaiDe(FOCO, MEIO - 30, p); D.jac = vaiDe(MEIO + 58, MEIO + 30, Math.min(1, p * 2)); D.jAnda = 1; }, fim: () => { D.hp = D.ap = 'parado'; D.ad = 'dir'; D.hd = 'esq'; D.jAnda = 0; D.j0 = D.jac; } },
        entraNoRio, ['jacare_pano'],
        { t: 1.4, f: () => { D.ap = 'pegar'; D.a = MEIO - 54; }, fim: () => { D.pano = 1; D.ap = 'parado'; D.hd = 'dir'; } },
        { t: 3.4, f: p => { D.hp = D.ap = 'andar'; D.h = vaiDe(MEIO - 34, J + 90, p); D.a = vaiDe(MEIO - 54, J + 60, p); D.cam = vaiDe(MEIO - 30, J + 90, p); } },
      ] : [
        entraNoRio, ...(nova ? [['jacare_foi']] : []),
        { t: 2.4, f: p => { D.vara = 0; D.hp = D.ap = 'andar'; D.h = vaiDe(MEIO + 26, J + 90, p); D.a = vaiDe(MEIO - 30, J + 60, p); D.cam = vaiDe(FOCO, J + 90, p); } }])]; };
    D.pesca = 1;
    return [
      ...(nova ? [['jacare_rastro']] : []),
      { t: 1.6, f: p => { D.cam = vaiDe(MEIO, FOCO, suave(p)); D.jac = vaiDe(J + 230, J, p); D.jAnda = p < 1; }, fim: () => { D.jv = 1; SOM.rosna(); } },
      { t: nova ? 2 : .5, f: p => { if (nova) D.pagina = { bicho: 'jacare', quem: [['ele', 'medo'], ['outro', 'medo']], t: p * 2 }; }, fim: () => { D.jv = 0; D.pagina = null; } },
      [nova ? 'jacare_ninho' : 'jacare_de_novo'],
      { decide: ['A mãe jacaré não sai do ninho. E agora?', [['Dar a volta', 'Mais longe, sem susto', .7, volta], ['Bater a vara', 'Mais rápido, mas ela pode morder', .3, vara]]] }]; },
  sabre_luta: D => {
    const volta = viu('sabre_escapa'), P = MEIO + 118, fino = vw < 300; let certos = 0;
    Object.assign(D, { grande: 1.5, pedrona: MEIO - (fino ? 66 : 80), capim: P, olhos: 1, pano: ferido() ? undefined : 0, casa: 1, xp: 10 });
    const rodeia = (x0, x1) => ({ t: 1.6, f: p => { D.bAnda = 1; D.bicho = vaiDe(x0, x1, suave(p)); }, fim: () => { D.bAnda = 0; } });
    const fim = () => {
      const S0 = S.gatoFoge || 0, vence = Math.random() < [.25, .55, .8][certos] + .1 * S0, fereu = Math.random() < [.9, .7, .5][certos], dano = [45, 30, 15][certos], x0 = MEIO + 96;
      const antes = [
        { t: 2.1, f: p => { D.pagina = { bicho: 'sabre', t: p * 2.1 }; }, fim: () => { D.pagina = null; } },
        { t: .9, f: p => { D.agacha = 1; D.bicho = x0 + Math.sin(p * 40) * .8; }, fim: () => { SOM.rosna(); } },
        // O bote, e o tempo quase para no meio do pulo.
        { t: .34, f: p => { D.agacha = 0; D.pula = 1; D.lanca = 1; D.fogo = 0; D.firme = 1; D.hp = D.ap = 'pegar'; D.a = D.h - 16; D.linhas = 1; D.bicho = vaiDe(x0, D.h + 54, p); D.by = Math.round(Math.sin(p * Math.PI * .6) * 34); } },
        { t: .6, f: p => { D.bicho = D.h + 54 - 5 * p; } },
        // Quadro de impacto, como em mangá: duas cores, só silhueta, e troca uma vez.
        { t: .6, f: p => { D.impacto = p * .6 + .001; D.bicho = D.h + 44; D.by = 24; }, fim: () => { D.impacto = 0; D.breu = 1; } }];
      if (vence) return [...antes,
        { t: 1.7, f: () => {}, fim: () => { Object.assign(D, { linhas: 0, pula: 0, by: 0, lanca: 0, bicho: null, deitado: D.h + 58, lancaChao: D.h + 24, firme: 0, hp: 'olhar', ap: 'parado', calmo: 1 }); if (fereu) D.pano = 1; } },
        { t: 1.6, f: p => { D.breu = Math.max(0, 1 - p * 5); D.po = p * 1.6 / 2.4; D.poX = D.deitado; }, fim: () => { D.breu = D.po = 0; if (fereu) fere(dano); } },
        ['sabre_cai'],
        { t: 1.6, f: () => { D.hp = 'pegar'; }, fim: () => { D.hp = 'parado'; ganhaCoisa('couro', 3); S.presa = 1; D.xp = 60; } }];
      return [...antes,
        { t: .9, f: () => {}, fim: () => { Object.assign(D, { linhas: 0, pula: 0, by: 0, lanca: 0, firme: 0, partida: D.h + 26, foge: 1, bicho: D.h + 76, hp: 'susto', ap: 'susto' }); if (fereu) D.pano = 1; S.uso.lancaG = 0; S.gatoFoge = S0 + 1; } },
        { t: .5, f: p => { D.breu = 1 - p; }, fim: () => { D.breu = 0; if (fereu) fere(dano); } },
        { t: 3.2, f: p => { D.bAnda = 1; D.manca = 1; D.bicho = vaiDe(D.h + 76, D.h + 250, p); }, fim: () => { D.bicho = null; D.hp = D.ap = 'parado'; D.id = 'sabre_escapa'; } },
        ['sabre_escapa']]; };
    const pedra = () => { certos++; return [
      { t: 1.1, f: p => { D.hp = D.ap = 'andar'; D.hd = D.ad = 'esq'; D.h = vaiDe(MEIO, MEIO - 24, p); D.a = vaiDe(MEIO - 30, MEIO - 52, p); D.bAnda = 1; D.bicho = vaiDe(MEIO + 100, MEIO + 92, p); }, fim: () => { D.hp = D.ap = 'parado'; D.hd = D.ad = 'dir'; D.bAnda = 0; } },
      ['sabre_pedra'], ...(fino ? [{ t: .6, f: p => { D.cam = vaiDe(MEIO - 36, MEIO - 14, suave(p)); } }] : []), rodeia(MEIO + 92, MEIO + 112), rodeia(MEIO + 112, MEIO + 96), bote]; };
    const campo = () => [
      ...(fino ? [{ t: .6, f: p => { D.cam = vaiDe(MEIO - 36, MEIO + 6, suave(p)); } }] : []), ['sabre_campo'],
      { t: 2.6, f: p => { D.hp = D.ap = 'andar'; const g = Math.sin(p * Math.PI * 2) * 12; D.h = MEIO + g; D.a = MEIO - 30 + g; D.bAnda = 1; D.bicho = MEIO + 100 + g * 1.6; }, fim: () => { D.hp = D.ap = 'parado'; D.bAnda = 0; } },
      rodeia(MEIO + 100, MEIO + 96), bote];
    const finca = () => { certos++; return [
      { t: .6, f: () => { D.hp = 'pegar'; D.ap = 'pegar'; D.lanca = 1; D.firme = 1; D.a = D.h - 16; }, fim: () => { SOM.bate(); poeira(-4, 5); } }, ['sabre_finca'], ...fim()]; };
    const fogo = () => [
      { t: 1.1, f: p => { D.fogo = 1; D.hp = D.ap = 'susto'; D.bicho = MEIO + 96 + Math.sin(p * Math.PI) * 14; }, fim: () => SOM.rosna() }, ['sabre_fogo'], { t: 1, f: () => {} }, ...fim()];
    const bote = { decide: ['Ele vai pular. E agora?', [['Fincar a lança', 'Cabo no chão, ponta pra cima', .7, finca], ['Fogo na cara', 'Funcionou da outra vez', .3, fogo]]] };
    return [
      { t: 1.4, f: p => { D.hp = 'olhar'; D.cam = MEIO + 6 * suave(p); } },
      [volta ? 'sabre_volta' : 'sabre_chega'],
      { t: 1.5, f: p => { D.hp = D.ap = 'susto'; D.olhos = 0; D.bicho = vaiDe(P, MEIO + 100, suave(p)); D.bAnda = 1; }, fim: () => { D.bAnda = 0; SOM.rosna(); D.hp = D.ap = 'parado'; } },
      // No celular a tela é estreita: a câmera volta um pouco pra pedra aparecer antes da escolha.
      ...(fino ? [{ t: .7, f: p => { D.cam = vaiDe(MEIO + 6, MEIO - 36, suave(p)); } }] : []),
      { decide: ['Onde vocês esperam por ele?', [['Costas na pedra', 'Ele só vem pela frente', .7, pedra], ['Campo aberto', 'Dá pra ver tudo em volta', .3, campo]]] }]; },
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
  if (!p) { S.viu[D.id] = S.tempo; tf.anda = D.h / 64; tf.passouPerigo = true; perigo = null; if (D.casa) tf.corta = true; alegra(6); ganhaXp(D.xp || 8); return false; }
  if (Array.isArray(p)) {
    if (!D.fala) { D.fala = 1; conversa(() => typeof p[0] === 'string' ? cenaGente(...p) : cenaGente(D.id, ...p)).then(() => { D.fala = 2; }); }
    if (D.fala < 2) return true; D.fala = 0; D.i++; return true;
  }
  if (p.decide) {
    if (!D.fala) { D.fala = 1; const [q, l] = p.decide; conversa(() => decide(q, l).then(i => D.passos.splice(D.i + 1, 0, ...l[i][3]()))).then(() => { D.fala = 2; }); }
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
// Cada silhueta é feita uma vez e guardada junto do desenho de origem: refazer três por quadro travava o golpe em celular fraco.
const silhuetas = new WeakMap();
const silhueta = (im, cor) => {
  let m = silhuetas.get(im); if (!m) silhuetas.set(im, m = {}); if (m[cor]) return m[cor];
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, c.width, c.height); return m[cor] = c;
};
const pintaPano = (x, y, r) => { r(x + 1, y - 9, 7, 4, '#efe2c4'); r(x + 1, y - 7, 7, 1, '#d98a7a'); r(x + 7, y - 10, 2, 3, '#efe2c4'); };
function pintaPerigo(hx, hy, tf, r) {
  const D = perigo, cam = tf.anda * 64, X = w => hx + w - cam, bal = D.treme && !calmo.matches ? Math.round(Math.sin(relogio * 40)) : 0;
  const fala1 = poseConversa && !D.preso && !D.fogo && !D.firme ? poseBoca(poseConversa, 'heroi') : D.hp, fala2 = poseAmigo && poseAmigo !== 'parado' && !D.fogo && !D.firme ? poseBoca(poseAmigo, 'outro') : D.ap;
  const quadro = (pose, fn, dir, ferr) => { const P = POSES[pose]; return fn(pose, quadroBoca(pose, boca, Math.floor(relogio * P.v) % P.q), dir, ferr); };
  const eu = quadro(fala1, (p, f, d, k) => quadroHeroi(p, f, d, vesteDele(), k), D.hd || 'dir', D.hf), ele = quadro(fala2, quadroAmigo, D.ad, null);
  const por = (im, w, dy) => { if (!dy) r(X(w) - 8, hy - 2, 16, 3, 'rgba(25,45,35,.3)'); ctx.drawImage(im, Math.round(X(w) - im.width / 2), hy - 48 + dy); };
  if (D.galho) for (const w of [D.a, MEIO + 34]) { ctx.drawImage(OBJ.arvore, Math.round(X(w) - 30) + bal, hy - 76, 60, 75); r(X(w) - 17, hy - 38, 34, 4, '#6d4229'); r(X(w) - 17, hy - 38, 34, 1, '#a5713f'); }
  if (D.rastro) { const x = X(MEIO + 26); r(x - 60, hy + 8, 96, 2, '#5c5148'); for (let i = 0; i < 8; i++) { r(x - 58 + i * 12, hy + 3 + i % 2 * 9, 4, 2, '#5c5148'); r(x - 59 + i * 12, hy + 2 + i % 2 * 9, 1, 1, '#5c5148'); } }
  if (D.ninho) for (let w = MORRO[0]; w < MORRO[3]; w += 4) { const x = Math.round(X(w)), a = morro(w); if (!a || x < -4 || x > vw) continue; r(x, hy - 3 - a, 4, a, '#6a9a45'); r(x, hy - 3 - a, 4, 3, '#93c65e'); if (a > 12 && w % 12 === 0) r(x, hy - a + 5 + w % 7, 3, 2, '#5b8a3a'); }
  if (D.pedrona != null) { const o = OBJ.pedra, x = Math.round(X(D.pedrona)); r(x - 34, hy - 3, 70, 4, 'rgba(25,45,35,.3)'); ctx.drawImage(o, x - o.width * 1.3, hy - o.height * 2.7, o.width * 2.6, o.height * 2.7); }
  if (D.deitado != null) { const x = Math.round(X(D.deitado)); r(x - 40, hy - 1, 82, 4, 'rgba(25,45,35,.3)'); ctx.drawImage(OBJ.sabreDeitado, x - 42, hy - 28, 84, 30); }
  por(ele, D.a, D.ay); amigo.tela = { x: X(D.a), y: hy + D.ay };
  por(eu, D.h, D.hy + (D.preso && !calmo.matches ? Math.round(Math.sin(relogio * 6)) : 0));
  if (D.pesca !== undefined) { const x = X(MEIO + 258); r(x - 22, hy - 21, 44, 9, '#3f8fb8'); r(x - 18, hy - 23, 36, 13, '#4aa8d8'); r(x - 14, hy - 22, 20, 1, '#dff3f5'); if (D.pesca) for (let i = 0; i < 3; i++) ctx.drawImage(ICONES.peixe, Math.round(x - 16 + i * 10), hy - 25 + i % 2 * 4 - (calmo.matches ? 0 : Math.floor(relogio * 5 + i) % 2), 10, 10); }
  if (ferido() && D.pano !== 0) pintaPano(X(D.h), hy + D.hy, r);
  if (D.vara) { const x = X(D.h) + 12, k = (D.vBate || 0) * 14; for (let i = 0; i < 30; i++) r(x + i, hy - 20 - k * (i / 30) + i * .7, 2, 2, i % 9 ? '#8a5a33' : '#a5713f'); }
  if (D.ninho) { const x = Math.round(X(D.ninho)); ctx.drawImage(OBJ.ninho, x - 23, hy - 25); if (D.jac != null) { const f = D.jAnda ? Math.floor(relogio * 8) % 2 : D.jv ? 2 : 0, j = Math.round(X(D.jac)); if (D.jy < 24) r(j - 28, hy + 5 + D.jy, 56, 3, 'rgba(25,45,35,.3)'); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, vw, hy + 40); ctx.clip(); ctx.drawImage(OBJ.jacare[f], j - 32, hy - 14 + D.jy); ctx.restore(); } }
  if (D.preso) { r(X(D.h) - 14, hy - 2, 28, 6, '#6d4229'); r(X(D.h) - 14, hy - 2, 28, 2, '#a5713f'); r(X(D.h) - 9, hy - 4, 4, 6, '#d99a6c'); r(X(D.h) + 5, hy - 4, 4, 6, '#d99a6c'); }
  if (D.fogo) for (const w of [D.h + 15, D.a - 15]) { const x = X(w), g = ctx.createRadialGradient(x, hy - 40, 2, x, hy - 40, 30); g.addColorStop(0, 'rgba(255,190,80,.55)'); g.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = g; ctx.fillRect(x - 30, hy - 70, 60, 60); ctx.save(); ctx.translate(Math.round(x), hy - 35); if (w < D.h) ctx.scale(-1, 1); ctx.drawImage(ICONES.tocha, -9, -15, 20, 20); ctx.restore(); }
  const capim = () => { { const x = Math.round(X(D.capim)); for (let i = 0; i < 26; i++) { const g = 24 + hash(i, 31) * 20, s = calmo.matches ? 0 : Math.sin(relogio * 2 + i) * 2; r(x - 40 + i * 3.2 + s, hy + 4 - g, 3, g, ['#5b8a3a', '#6a9a45', '#4c7a34'][i % 3]); } if (D.olhos) for (const o of [-9, 3]) { r(x + o, hy - 21, 5, 3, '#ffd45c'); r(x + o + 1, hy - 21, 2, 3, '#1b1420'); } } };
  if (D.capim != null && !D.olhos && D.bicho < D.capim - 14) capim();
  if (D.bicho != null) { const im = OBJ.sabre[D.bAnda ? Math.floor(relogio * 7) % 2 : 0], x = Math.round(X(D.bicho)); r(x - 20, hy - 2, 42, 3, 'rgba(25,45,35,.3)'); ctx.save(); const k = D.grande || 1, sobe = (D.by || 0) + (D.bAnda ? Math.floor(relogio * 7) % 2 : 0), torto = D.manca && Math.floor(relogio * 3) % 2 ? .05 : 0; ctx.translate(x, hy + 1 - sobe); if (D.foge) ctx.scale(-1, 1); ctx.rotate(D.pula ? .22 : torto); ctx.scale(k, k * (D.agacha ? .78 : 1)); ctx.drawImage(im, -26, -32); ctx.restore(); }
  if (D.capim != null && (D.olhos || !(D.bicho < D.capim - 14))) capim();
  const vara = (x0, y0, x1, y1, ponta = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n - 1, y0 + (y1 - y0) * i / n - 1, 3, 3, ponta && i > n - 9 ? '#c3cbc9' : ponta && i > n - 13 ? '#c98a4a' : '#8a5a33'); };
  if (D.lanca) { const x = X(D.h); vara(x - 14, hy + 3, x + 34, hy - 32); }
  if (D.lancaChao != null) { const x = X(D.lancaChao); vara(x - 26, hy + 12, x + 32, hy + 10); }
  if (D.partida != null) { const x = X(D.partida); vara(x - 18, hy + 9, x + 4, hy + 11, 0); vara(x + 16, hy + 14, x + 36, hy + 8); }
  if (D.calmo) r(0, 0, vw, vh, 'rgba(240,170,90,.16)');
  if (D.linhas && !D.breu) { const cx = X(D.h) + 44, cy = hy - 34; ctx.fillStyle = 'rgba(255,250,235,.85)'; for (let i = 0; i < 34; i++) { const g = i / 34 * Math.PI * 2 + hash(i, 5) * .12, perto = 74 + hash(i + (calmo.matches ? 0 : Math.floor(relogio * 14)), 9) * 46, L = .012 + hash(i, 3) * .022; ctx.beginPath(); ctx.moveTo(cx + Math.cos(g) * perto, cy + Math.sin(g) * perto); ctx.lineTo(cx + Math.cos(g - L) * 700, cy + Math.sin(g - L) * 700); ctx.lineTo(cx + Math.cos(g + L) * 700, cy + Math.sin(g + L) * 700); ctx.fill(); } }
  if (D.po) CINE.poeira(X(D.poX), hy, D.po, 40, 70);
  if (D.impacto) { CINE.toca(D, D.impacto, [[0, 'estala']]); CINE.impacto(hy, D.impacto, X(D.h) + 26, hy - 30, a => {
    ctx.drawImage(silhueta(ele, a), Math.round(X(D.a) - ele.width / 2), hy - 48); ctx.drawImage(silhueta(eu, a), Math.round(X(D.h) - eu.width / 2), hy - 48);
    const x = X(D.h); CINE.lanca(x - 14, hy + 3, x + 34, hy - 32, '#e0433c');
    ctx.save(); ctx.translate(Math.round(X(D.bicho)), hy + 1 - D.by); ctx.rotate(.22); ctx.scale(D.grande, D.grande); ctx.drawImage(CINE.sombra(OBJ.sabre[0], a), -26, -32); ctx.restore(); }); }
  if (D.breu) r(0, 0, vw, vh, `rgba(20,14,22,${D.breu.toFixed(2)})`);
  if (D.bando != null) for (let i = 0; i < 11; i++) { const im = OBJ.queixada[Math.floor(relogio * 11 + i) % 2]; ctx.drawImage(im, Math.round(X(D.bando + i * 19)), hy - 19 + i * 5 % 13 - (Math.floor(relogio * 11 + i) % 2)); }
  if (D.choque) CINE.TOMADAS.choque(X(D.h), hy, D.choque.t, { lado: 1, vira: -1, im: D.choque.im });
  if (D.pagina) CINE.PLANOS.olhos(hy, D.pagina.t, D.pagina);
}
