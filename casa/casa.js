// Casa do nível 1 ao 100: 10 fases de 10 níveis. A fase muda a construção, cada nível dentro dela acrescenta um detalhe visível.
const FASES = [
  { n: 'Abrigo de folhas', L: 46, p: 0, t: 30, mat: 'madeira e fibra' },
  { n: 'Cabana de palha', L: 62, p: 24, t: 26, parede: 'tora', teto: 'palha', mat: 'madeira e fibra' },
  { n: 'Casa de madeira', L: 80, p: 28, t: 26, parede: 'tabua', teto: 'palha', mat: 'madeira e pedra' },
  { n: 'Casa com varanda', L: 98, p: 30, t: 28, parede: 'tabua', teto: 'telha', varanda: 1, mat: 'madeira e barro' },
  { n: 'Casa de pedra', L: 108, p: 34, t: 30, parede: 'pedra', teto: 'telha', mat: 'pedra e barro' },
  { n: 'Sobrado', L: 116, p: 58, t: 30, parede: 'pedra', cima: 'tabua', teto: 'telha', andares: 2, mat: 'pedra e ferro' },
  { n: 'Casarão', L: 140, p: 62, t: 32, parede: 'cal', teto: 'telha', andares: 2, varanda: 1, mat: 'pedra, barro e ferro' },
  { n: 'Sede da vila', L: 160, p: 66, t: 34, parede: 'cal', teto: 'ardosia', andares: 2, frontao: 1, mat: 'pedra, ferro e vidro' },
  { n: 'Sede com torre', L: 184, p: 68, t: 34, parede: 'pedra', cima: 'cal', teto: 'ardosia', andares: 2, frontao: 1, torre: 1, mat: 'ferro, vidro e bronze' },
  { n: 'Palácio da civilização', L: 214, p: 74, t: 26, parede: 'cal', teto: 'ardosia', andares: 2, frontao: 1, torre: 2, cupula: 1, mat: 'bronze, vidro e ouro' },
];
const DETALHES = ['estrutura nova', 'pilha de lenha', 'janela da esquerda', 'janela da direita', 'vaso de flores', 'chaminé com fumaça', 'lampião na porta', 'canteiro na frente', 'cerca', 'bandeira da fase completa'];
const MARCOS = [
  [1, 'Protege da chuva'], [5, 'Cama: dormir rende mais'], [10, 'Baú: guarda recursos'], [15, 'Cozinha coberta'], [20, 'Ruas de terra'], [25, 'Poço de água'], [30, 'Chega o primeiro morador e a casinha dele'],
  [35, 'Banheiro comunitário'], [40, 'Horta comunitária'], [45, 'Oficina: moradores ajudam a craftar'], [50, 'Ruas de pedra e 3 moradores'], [60, 'Feira: vender o que sobra'], [70, 'Enfermaria e 6 moradores'], [80, 'Praça e escola'], [90, 'Farol e 12 moradores'], [100, 'Expedição pra dentro da neblina'],
];
const COR = { tora: ['#a06f45', '#7b4f30', '#c08c58'], tabua: ['#b98350', '#8a5a33', '#d6a36c'], pedra: ['#9aa6a8', '#6f7d82', '#c3cbc9'], cal: ['#efe6cf', '#cdbf9e', '#fffaf0'], palha: ['#d3a845', '#94702c', '#f0cf73'], telha: ['#b9503a', '#83331f', '#d9775c'], ardosia: ['#4f6b80', '#34495a', '#7793a6'] };
const guardaCasa = {};

function desenhaCasa(nivel) {
  if (guardaCasa[nivel]) return guardaCasa[nivel];
  const fase = Math.ceil(nivel / 10), d = (nivel - 1) % 10, F = FASES[fase - 1], extraAlto = F.torre ? 46 : F.cupula ? 40 : 14;
  const W = F.L + 56, H = F.p + F.t + extraAlto + 12, cx = W >> 1, chao = H - 6, x0 = cx - (F.L >> 1);
  return guardaCasa[nivel] = desenho(W, H, ({ r, linha, bola }) => {
    const parede = (x, y, w, h, m) => {
      const [c, s, l] = COR[m]; r(x, y, w, h, c);
      if (m === 'pedra') for (let j = 0; j < h; j += 6) for (let i = (j / 6 % 2) * 6; i < w; i += 12) { r(x + i, y + j, Math.min(11, w - i), 1, l); r(x + i, y + Math.min(j + 5, h - 1), Math.min(12, w - i), 1, s); r(x + i, y + j, 1, Math.min(6, h - j), s); }
      else if (m !== 'cal') for (let j = 0; j < h; j += 5) { r(x, y + j, w, 1, s); r(x, y + j + 1, w, 1, l); }
      r(x, y, 3, h, l); r(x + w - 3, y, 3, h, s);
    };
    const teto = (x, y, w, h, m, topo) => {
      const [c, s, l] = COR[m];
      for (let i = 0; i < h; i++) { const lar = Math.round(topo + (w - topo) * i / (h - 1)); r(x + (w - lar) / 2, y + i, lar, 1, i % 6 === 5 || i === h - 1 ? s : c); if (i % 2) for (let k = i % 5; k < lar; k += 7) r(x + (w - lar) / 2 + k, y + i, 1, 1, l); }
    };
    const janela = (x, y, acesa) => { r(x - 1, y - 1, 12, 12, '#5a3a26'); r(x, y, 10, 10, acesa ? '#ffd97a' : '#7fb9c9'); r(x, y, 10, 2, acesa ? '#fff1bf' : '#b7e2ea'); r(x + 4, y, 2, 10, '#5a3a26'); r(x, y + 4, 10, 1, '#5a3a26'); };
    const base = chao - F.p;

    if (fase === 1) {
      // Meia-água: dois paus, travessa e folhas de palmeira.
      r(x0 + 4, chao - 14, 3, 14, '#7b4f30'); r(x0 + F.L - 7, chao - 28, 3, 28, '#7b4f30'); r(x0 + 8, chao - 5, 26, 4, '#d3a845'); r(x0 + 8, chao - 5, 26, 1, '#f0cf73');
      for (let i = 0; i < F.L; i++) { const y = chao - 13 - i * .36; r(x0 + i, y, 1, 7 + (i * 5 % 4), i % 6 < 3 ? '#5d9a40' : '#8cc152'); r(x0 + i, y, 1, 1, '#b4dc72'); }
    } else {
      if (F.torre) for (const s of F.torre === 2 ? [-1, 1] : [1]) {
        const tx = cx + s * (F.L / 2 - 14) - 13; parede(tx, base - F.t - 16, 26, F.p + F.t + 16, F.parede); teto(tx - 4, base - F.t - 40, 34, 25, F.teto, 3); janela(tx + 8, base - F.t - 6, true);
      }
      if (d >= 5) { const x = x0 + F.L * .22; r(x, base - F.t - 4, 9, F.t, '#8f9c9f'); r(x, base - F.t - 4, 3, F.t, '#c3cbc9'); r(x - 1, base - F.t - 6, 11, 3, '#647178'); }
      parede(x0 + 4, base, F.L - 8, F.p, F.parede);
      if (F.andares === 2) { const m = F.p >> 1; if (F.cima) parede(x0 + 4, base, F.L - 8, m, F.cima); r(x0 + 2, base + m, F.L - 4, 3, '#6d4229'); for (let x = x0 + 14; x < x0 + F.L - 20; x += 24) if (Math.abs(x + 5 - cx) > 32 || !F.frontao) janela(x, base + 10, d >= 6); }
      if (F.cupula) { bola(cx, base - F.t - 2, 24, 22, ['#ffe58a', '#f5bd3a', '#c98a1e']); r(cx - 27, base - F.t + 4, 54, 6, '#efe6cf'); r(cx - 1, base - F.t - 34, 3, 12, '#c98a1e'); }
      teto(x0 - 4, base - F.t + 4, F.L + 8, F.t, F.teto, F.teto === 'palha' ? 6 : F.L * .45 | 0);
      if (F.frontao) { teto(cx - 24, base - 18, 48, 24, F.teto, 3); parede(cx - 14, base + 4, 28, 12, F.cima || F.parede); bola(cx, base + 4, 5, 5, ['#fffaf0', '#fffaf0', '#efe6cf']); r(cx, base + 1, 1, 4, '#23161c'); r(cx, base + 4, 3, 1, '#23161c'); }
      const ap = 22; r(cx - 8, chao - ap, 16, ap, '#5a3a26'); r(cx - 6, chao - ap + 2, 12, ap - 2, fase > 6 ? '#8a3a28' : '#7b4f30'); r(cx + 3, chao - 10, 2, 2, '#ffd45c');
      if (d >= 2) janela(cx - (F.L * .3 | 0) - 5, chao - 20, d >= 6); if (d >= 3) janela(cx + (F.L * .3 | 0) - 5, chao - 20, d >= 6);
      if (F.varanda) { const vw = F.L * .62 | 0, vx = cx - (vw >> 1); teto(vx - 3, chao - 34, vw + 6, 8, F.teto, vw - 8); for (let x = vx; x <= vx + vw - 3; x += (vw - 3) / 3) r(x, chao - 27, 3, 27, '#efe6cf'); r(vx - 2, chao - 2, vw + 4, 4, '#a06f45'); }
    }
    const lx = x0 - 18, rx = x0 + F.L + 4;
    if (d >= 1) [[0, 0], [6, 0], [3, -5]].forEach(([a, b]) => { bola(rx + 4 + a, chao - 3 + b, 3, 3, ['#dba869', '#c08c58', '#7b4f30']); });
    if (fase === 1) { if (d >= 2) r(x0 + 12, chao - 9, 9, 4, '#7fa348'); if (d >= 3) r(x0 + F.L - 16, chao - 20, 2, 20, '#7b4f30'); if (d >= 5) { bola(x0 + F.L + 16, chao - 2, 4, 2, ['#ffd45c', '#ff9b3d', '#d8442c']); } }
    if (d >= 4) { r(lx + 6, chao - 6, 7, 6, '#b9503a'); bola(lx + 9, chao - 10, 4, 4, ['#8cc152', '#5d9a40', '#3a6f38']); r(lx + 7, chao - 12, 2, 2, '#f39ac0'); r(lx + 11, chao - 10, 2, 2, '#ffd45c'); }
    if (d >= 6) { r(cx + 13, chao - 20, 5, 7, '#ffd97a'); r(cx + 13, chao - 21, 5, 1, '#3a2a20'); r(cx + 13, chao - 13, 5, 1, '#3a2a20'); }
    if (d >= 7) for (let x = x0 + 6; x < x0 + F.L - 8; x += 9) if (Math.abs(x + 2 - cx) > 13) { r(x, chao - 3, 7, 3, '#5d9a40'); r(x + 2, chao - 5, 2, 2, x % 2 ? '#f39ac0' : '#ffd45c'); }
    if (d >= 8) for (const [a, b] of [[2, x0 - 2], [x0 + F.L + 3, W - 3]]) { for (let x = a; x < b; x += 6) r(x, chao - 8, 2, 11, '#d6a36c'); r(a, chao - 5, b - a, 2, '#a06f45'); }
    if (d === 9) { const bx = fase === 1 ? x0 + F.L - 6 : x0 + F.L * .8 | 0, by = fase === 1 ? chao - 40 : base - F.t - 8; r(bx, by, 2, fase === 1 ? 14 : 14, '#6d4229'); r(bx + 2, by, 10, 6, '#ff6b4a'); r(bx + 2, by + 2, 10, 2, '#ffcf4d'); }
  });
}
// Área da base em pixels do mapa. A ilha de hoje tem 768 por 480.
const areaBase = n => ({ w: Math.round(110 + (n - 1) * 8.2), h: Math.round(80 + (n - 1) * 5.4) });
const custoNivel = n => { const f = Math.ceil(n / 10); return Math.round((6 + n * 2.2) * (1 + f * .25)); };
