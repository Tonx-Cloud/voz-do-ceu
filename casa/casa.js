// Casa do nível 1 ao 100: 20 construções, uma nova a cada 5 níveis. Entre uma e outra, cada nível acrescenta um item em volta.
const COR = {
  tora: ['#a06f45', '#7b4f30', '#c08c58'], tabua: ['#b98350', '#8a5a33', '#d6a36c'], barro: ['#c4825a', '#93583a', '#dda37c'], pedra: ['#9aa6a8', '#6f7d82', '#c3cbc9'], cal: ['#efe6cf', '#cdbf9e', '#fffaf0'],
  palha: ['#d3a845', '#94702c', '#f0cf73'], telha: ['#b9503a', '#83331f', '#d9775c'], ardosia: ['#4f6b80', '#34495a', '#7793a6'], tijolo: ['#a8523c', '#7a3527', '#c97259'], concreto: ['#b9bfc0', '#8b9496', '#dde2e2'], branco: ['#f2f5f5', '#c4ced1', '#ffffff'], vidro: ['#5fa8c9', '#2f6f96', '#a9dcec'], noite: ['#22405c', '#14283c', '#3f6d92'],
};
const ERAS = {
  primitiva: { n: 'Idade da pedra', chao: ['#d2b377', '#d2b377'], itens: ['pilha de lenha', 'fogueira', 'varal de peixe', 'cerca de galhos'] },
  madeira: { n: 'Era da madeira', chao: ['#c9a468', '#b98f56'], itens: ['pilha de lenha', 'vaso de flores', 'lampião', 'cerca'] },
  pedra: { n: 'Era da pedra e do ferro', chao: ['#9aa6a8', '#7f8c90'], itens: ['tochas', 'poço', 'estandartes', 'muro'] },
  industria: { n: 'Era das máquinas', chao: ['#8d8f92', '#75787c'], itens: ['postes de luz', 'jardim', 'carro antigo', 'relógio de rua'] },
  futuro: { n: 'Hoje: alta tecnologia', chao: ['#3b444c', '#58e0e8'], itens: ['painéis solares', 'carro elétrico', 'robô ajudante', 'antena e drones'] },
};
const CASAS = [
  { n: 'Abrigo de folhas', era: 'primitiva', mat: 'galhos e folhas', L: 46, f({ r }, x, c) {
    r(x - 19, c - 14, 3, 14, '#7b4f30'); r(x + 16, c - 28, 3, 28, '#7b4f30'); r(x - 15, c - 5, 26, 4, '#d3a845'); r(x - 15, c - 5, 26, 1, '#f0cf73');
    for (let i = 0; i < 46; i++) { const y = c - 13 - i * .36; r(x - 23 + i, y, 1, 7 + (i * 5 % 4), i % 6 < 3 ? '#5d9a40' : '#8cc152'); r(x - 23 + i, y, 1, 1, '#b4dc72'); }
  } },
  { n: 'Tenda de palha', era: 'primitiva', mat: 'galhos e palha', L: 56, f({ r, linha, T }, x, c) {
    linha(x - 5, c - 54, x + 4, c - 42, 2, '#7b4f30'); linha(x + 5, c - 54, x - 4, c - 42, 2, '#7b4f30'); T(x, c - 46, 56, 46, 'palha', 5);
    for (let i = 0; i < 24; i++) r(x - i * .36, c - 24 + i, i * .72 + 1, 1, '#3b2430');
  } },
  { n: 'Oca de barro', era: 'primitiva', mat: 'barro e palha', L: 72, f({ r, P, T, bola }, x, c) {
    P(x - 28, c - 24, 56, 24, 'barro'); T(x, c - 52, 74, 30, 'palha', 6); bola(x, c - 12, 8, 8, ['#3b2430', '#3b2430', '#3b2430']); r(x - 8, c - 12, 17, 12, '#3b2430');
    for (let i = 0; i < 4; i++) [-25, 11].forEach(b => { r(x + b + i * 4, c - 14 + (i % 2) * 2, 3, 2, '#fdf6e0'); });
  } },
  { n: 'Cabana de toras', era: 'madeira', mat: 'madeira e palha', L: 76, f({ r, P, T, J, D, bola }, x, c) {
    P(x - 32, c - 28, 64, 28, 'tora'); for (let y = c - 26; y < c; y += 5) [-33, 33].forEach(b => bola(x + b, y + 2, 2, 2, ['#dba869', '#dba869', '#a06f45']));
    T(x, c - 54, 82, 28, 'palha', 18); D(x - 12, c, 'tora'); J(x + 10, c - 21);
  } },
  { n: 'Casa de palafita', era: 'madeira', mat: 'madeira e corda', L: 90, f({ r, linha, P, T, J, D }, x, c) {
    [-36, -14, 10, 33].forEach(b => r(x + b, c - 24, 4, 24, '#7b4f30')); linha(x - 34, c - 2, x - 14, c - 20, 1, '#553421'); r(x - 45, c - 27, 90, 4, '#dba869'); r(x - 45, c - 23, 90, 2, '#7b4f30');
    P(x - 32, c - 55, 62, 28, 'tabua'); T(x - 1, c - 82, 84, 28, 'palha', 30); D(x - 14, c - 27, 'tora'); J(x + 6, c - 48);
    r(x + 36, c - 38, 2, 11, '#a06f45'); r(x + 43, c - 38, 2, 11, '#a06f45'); r(x + 34, c - 39, 11, 2, '#dba869');
    r(x - 18, c - 24, 2, 24, '#dba869'); r(x - 8, c - 24, 2, 24, '#dba869'); for (let y = c - 20; y < c; y += 5) r(x - 18, y, 12, 2, '#a06f45');
  } },
  { n: 'Casa de madeira', era: 'madeira', mat: 'madeira e telha', L: 100, fumo: [-25, 68], f({ r, P, T, J, D }, x, c) {
    r(x - 30, c - 66, 10, 30, '#8f9c9f'); r(x - 31, c - 68, 12, 3, '#647178'); P(x - 44, c - 33, 88, 33, 'tabua'); T(x, c - 62, 104, 31, 'telha', 46); D(x, c, 'telha'); J(x - 32, c - 25); J(x + 22, c - 25);
  } },
  { n: 'Sobrado de madeira', era: 'madeira', mat: 'madeira, telha e pregos', L: 108, fumo: [33, 100], f({ r, P, T, J, D }, x, c) {
    r(x + 28, c - 98, 10, 34, '#8f9c9f'); r(x + 27, c - 100, 12, 3, '#647178'); P(x - 46, c - 64, 92, 64, 'tabua'); T(x, c - 94, 108, 32, 'telha', 50); [-36, -5, 26].forEach(b => J(x + b, c - 56));
    r(x - 50, c - 34, 100, 3, '#6d4229'); r(x - 50, c - 43, 100, 2, '#fdf6e0'); for (let b = -50; b < 50; b += 7) r(x + b, c - 42, 2, 9, '#fdf6e0'); [-50, -17, 14, 47].forEach(b => r(x + b, c - 31, 3, 31, '#fdf6e0')); D(x, c, 'telha'); J(x - 37, c - 24); J(x + 26, c - 24);
  } },
  { n: 'Casa com moinho', era: 'madeira', mat: 'madeira e pedra', L: 134, f({ r, linha, P, T, J, D }, x, c) {
    P(x - 66, c - 36, 84, 36, 'tabua'); T(x - 24, c - 66, 98, 32, 'telha', 40); D(x - 26, c, 'telha'); J(x - 57, c - 27); J(x - 5, c - 27);
    P(x + 24, c - 74, 38, 74, 'pedra'); T(x + 43, c - 96, 48, 24, 'telha', 5); J(x + 38, c - 36);
    [[-30, -22], [30, 22], [22, -30], [-22, 30]].forEach(([a, b]) => { linha(x + 43, c - 74, x + 43 + a, c - 74 + b, 2, '#6d4229'); linha(x + 43 + a * .35 + b * .12, c - 74 + b * .35 - a * .12, x + 43 + a + b * .12, c - 74 + b - a * .12, 5, '#fdf6e0'); }); r(x + 40, c - 77, 6, 6, '#6d4229');
  } },
  { n: 'Casa enxaimel', era: 'madeira', mat: 'madeira, pedra e cal', L: 116, fumo: [-31, 122], f({ r, linha, P, T, J, D }, x, c) {
    r(x - 36, c - 120, 10, 40, '#9aa6a8'); r(x - 37, c - 122, 12, 3, '#647178'); P(x - 48, c - 26, 96, 26, 'pedra'); P(x - 52, c - 60, 104, 34, 'cal'); T(x, c - 108, 118, 50, 'telha', 16);
    r(x - 52, c - 28, 104, 3, '#5a3a26'); r(x - 52, c - 60, 104, 3, '#5a3a26'); [-52, -27, -2, 23, 49].forEach(b => r(x + b, c - 60, 3, 34, '#5a3a26')); linha(x - 49, c - 30, x - 29, c - 56, 2, '#5a3a26'); linha(x + 48, c - 30, x + 28, c - 56, 2, '#5a3a26');
    J(x - 18, c - 50); J(x + 7, c - 50); D(x, c, 'tora'); J(x - 34, c - 20); J(x + 24, c - 20); J(x - 5, c - 82);
  } },
  { n: 'Casarão de dois telhados', era: 'madeira', mat: 'madeira, pedra e vidro', L: 158, fumo: [5, 116], f({ r, linha, P, T, J, D }, x, c) {
    r(x, c - 114, 11, 50, '#9aa6a8'); r(x - 1, c - 116, 13, 3, '#647178'); P(x - 72, c - 30, 144, 30, 'pedra'); P(x - 74, c - 66, 148, 36, 'cal'); T(x, c - 92, 156, 28, 'ardosia', 110);
    [-44, 44].forEach(b => { T(x + b, c - 112, 64, 50, 'ardosia', 4); P(x + b - 14, c - 80, 28, 16, 'cal'); J(x + b - 5, c - 78); J(x + b - 17, c - 54); J(x + b + 7, c - 54); linha(x + b - 27, c - 34, x + b - 20, c - 60, 2, '#5a3a26'); linha(x + b + 27, c - 34, x + b + 20, c - 60, 2, '#5a3a26'); });
    r(x - 74, c - 32, 148, 3, '#5a3a26'); r(x - 74, c - 66, 148, 3, '#5a3a26'); [-74, -1, 71].forEach(b => r(x + b, c - 66, 3, 36, '#5a3a26')); D(x, c, 'telha'); [-60, -34, 24, 50].forEach(b => J(x + b, c - 22));
  } },
  { n: 'Casa de pedra', era: 'pedra', mat: 'pedra e ferro', L: 148, f({ r, P, T, J, G, A }, x, c) {
    P(x - 62, c - 58, 100, 58, 'pedra'); T(x - 12, c - 92, 114, 36, 'ardosia', 46); P(x + 30, c - 98, 40, 98, 'pedra'); T(x + 50, c - 128, 52, 32, 'ardosia', 4);
    A(x - 12, c, 22, 28); [-50, -22, 8].forEach(b => J(x + b, c - 48)); J(x + 45, c - 84); J(x + 45, c - 52); G(x - 46, c - 14, 6, 10); G(x + 16, c - 14, 6, 10); [-66, 34].forEach(b => { r(x + b, c - 34, 6, 34, '#6f7d82'); r(x + b, c - 36, 6, 3, '#c3cbc9'); });
  } },
  { n: 'Forte de pedra', era: 'pedra', mat: 'pedra e ferro', L: 190, f({ r, P, A, G, M }, x, c) {
    P(x - 34, c - 92, 68, 60, 'pedra'); M(x - 38, c - 98, 76); P(x - 74, c - 52, 148, 52, 'pedra'); M(x - 74, c - 58, 148);
    [-92, 60].forEach(b => { P(x + b, c - 84, 32, 84, 'pedra'); M(x + b - 3, c - 91, 38); G(x + b + 13, c - 66, 6, 14); G(x + b + 13, c - 34, 6, 14); });
    A(x, c, 32, 36, true); [-50, 44].forEach(b => G(x + b, c - 34, 6, 14)); [-18, 12].forEach(b => G(x + b, c - 82, 6, 14));
  } },
  { n: 'Castelo', era: 'pedra', mat: 'pedra, ferro e vidro', L: 212, f({ r, P, T, A, G, M, J }, x, c) {
    P(x - 30, c - 142, 60, 142, 'pedra'); M(x - 34, c - 149, 68); [-50, 34].forEach(b => { P(x + b, c - 112, 20, 112, 'pedra'); T(x + b + 10, c - 152, 30, 42, 'telha', 2); G(x + b + 7, c - 96, 6, 14); });
    P(x - 84, c - 56, 168, 56, 'pedra'); M(x - 84, c - 63, 168); [-104, 74].forEach(b => { P(x + b, c - 92, 30, 92, 'pedra'); T(x + b + 15, c - 134, 42, 44, 'telha', 2); G(x + b + 12, c - 74, 6, 14); G(x + b + 12, c - 40, 6, 14); });
    A(x, c, 36, 40, true); [-18, 8].forEach(b => { J(x + b, c - 128); J(x + b, c - 104); }); [-62, -40, 34, 56].forEach(b => G(x + b, c - 38, 6, 14)); r(x - 1, c - 174, 2, 26, '#6d4229'); r(x + 1, c - 173, 18, 10, '#ff6b4a'); r(x + 1, c - 169, 18, 3, '#ffcf4d');
  } },
  { n: 'Mansão de tijolo', era: 'industria', mat: 'tijolo, ferro e vidro', L: 180, fumo: [-58, 126], f({ r, P, T, D, V }, x, c) {
    [-64, 52].forEach(b => { P(x + b, c - 122, 12, 50, 'tijolo'); r(x + b - 1, c - 124, 14, 3, '#efe6cf'); }); P(x - 84, c - 76, 168, 76, 'tijolo'); T(x, c - 106, 178, 28, 'ardosia', 148); [-88, -88].forEach(() => r(x - 88, c - 79, 176, 4, '#fffaf0')); r(x - 84, c - 40, 168, 3, '#efe6cf');
    [-74, -50, 38, 62].forEach(b => { V(x + b, c - 68, 12, 22); V(x + b, c - 32, 12, 22); }); P(x - 28, c - 84, 56, 84, 'cal'); T(x, c - 104, 66, 22, 'ardosia', 3); [-28, -13, 8, 23].forEach(b => { r(x + b, c - 76, 5, 76, '#fffaf0'); r(x + b + 4, c - 76, 1, 76, '#cdbf9e'); }); V(x - 6, c - 68, 12, 22); D(x, c, 'telha');
  } },
  { n: 'Casa a vapor', era: 'industria', mat: 'tijolo, ferro e carvão', L: 206, fumo: [-73, 158], f({ r, linha, P, T, D, V, bola }, x, c) {
    [-80, -54].forEach((b, i) => { P(x + b, c - 154 + i * 20, 14, 154 - i * 20, 'tijolo'); r(x + b - 2, c - 156 + i * 20, 18, 4, '#5b6468'); r(x + b, c - 120, 14, 3, '#efe6cf'); });
    P(x - 98, c - 68, 196, 68, 'tijolo'); for (let i = 0; i < 4; i++) { const b = x - 30 + i * 32; for (let k = 0; k < 24; k++) r(b, c - 92 + k, Math.round(k * 1.33) + 1, 1, k % 6 === 5 ? '#34495a' : '#4f6b80'); r(b, c - 90, 4, 22, '#a9dcec'); }
    r(x - 100, c - 70, 200, 4, '#5b6468'); [-90, -68, -46, 34, 56, 78].forEach(b => V(x + b, c - 54, 14, 30)); D(x + 10, c, 'tora'); bola(x + 10, c - 48, 12, 12, ['#f5bd3a', '#c98a1e', '#a86d14']); bola(x + 10, c - 48, 8, 8, ['#fffaf0', '#fffaf0', '#efe6cf']); r(x + 10, c - 54, 1, 7, PRETO); r(x + 10, c - 48, 5, 1, PRETO);
    r(x - 98, c - 16, 60, 3, '#c98a1e'); r(x - 40, c - 66, 3, 52, '#c98a1e');
  } },
  { n: 'Primeiro arranha-céu', era: 'industria', mat: 'concreto, aço e vidro', L: 134, f({ r, P, D }, x, c) {
    const janelas = (a, y, w, h) => { for (let j = y + 7; j < y + h - 8; j += 11) for (let i = a + 6; i < a + w - 6; i += 9) r(i, j, 5, 7, (i * 3 + j * 7) % 5 < 3 ? '#ffd97a' : '#4d7387'); };
    r(x - 1, c - 204, 3, 28, '#8b9496'); [[24, 186, 18], [44, 170, 34], [74, 138, 56], [104, 84, 60], [130, 26, 26]].forEach(([w, y, h]) => { P(x - w / 2, c - y, w, h, 'concreto'); r(x - w / 2 - 2, c - y - 2, w + 4, 3, '#dde2e2'); });
    janelas(x - 22, c - 170, 44, 36); janelas(x - 37, c - 138, 74, 56); janelas(x - 52, c - 84, 104, 58); r(x - 14, c - 22, 28, 22, '#4b3a2a'); r(x - 12, c - 20, 11, 20, '#ffd97a'); r(x + 1, c - 20, 11, 20, '#ffd97a'); r(x - 20, c - 26, 40, 4, '#c98a1e');
  } },
  { n: 'Mansão moderna', era: 'futuro', mat: 'concreto, vidro e alumínio', L: 208, f({ r, P, Q, bola }, x, c) {
    r(x - 98, c - 5, 72, 5, '#58c8e0'); r(x - 98, c - 5, 72, 1, '#d9f6fa'); P(x - 20, c - 42, 118, 42, 'branco'); Q(x - 14, c - 36, 66, 34, 'vidro', 16, 34); P(x - 92, c - 86, 142, 40, 'branco'); Q(x - 86, c - 80, 104, 28, 'vidro', 17, 28); r(x - 94, c - 90, 146, 5, '#5b6468'); r(x - 94, c - 46, 146, 4, '#5b6468');
    r(x - 88, c - 42, 4, 42, '#8b9496'); r(x - 60, c - 42, 4, 42, '#8b9496'); P(x + 28, c - 112, 52, 26, 'tabua'); Q(x + 34, c - 106, 40, 15, 'vidro', 13, 15); r(x + 24, c - 116, 60, 4, '#5b6468'); r(x + 62, c - 28, 16, 28, '#6d4229'); r(x + 74, c - 15, 2, 4, '#ffcf4d');
    for (let b = 54; b < 98; b += 9) bola(x + b, c - 46, 5, 4, ['#8cc152', '#5d9a40', '#3a6f38']);
  } },
  { n: 'Prédio de vidro', era: 'futuro', mat: 'aço, vidro e cobre', L: 164, f({ r, P, Q, bola }, x, c) {
    Q(x - 42, c - 182, 60, 154, 'vidro', 10, 11); Q(x + 18, c - 146, 38, 118, 'noite', 10, 11); r(x - 45, c - 186, 66, 5, '#dde2e2'); r(x + 16, c - 150, 44, 5, '#dde2e2'); for (let i = 0; i < 12; i++) r(x - 36 + i * 2, c - 160 + i * 9, 8, 7, '#d9f6fa');
    P(x - 80, c - 32, 160, 32, 'branco'); Q(x - 72, c - 24, 144, 24, 'vidro', 18, 24); r(x - 16, c - 28, 32, 28, '#22405c'); r(x - 13, c - 24, 12, 24, '#d9f6fa'); r(x + 1, c - 24, 12, 24, '#d9f6fa'); for (let b = -74; b < 78; b += 13) if (b < -44 || b > 58) bola(x + b, c - 35, 5, 4, ['#8cc152', '#5d9a40', '#3a6f38']); r(x + 34, c - 166, 2, 16, '#8b9496');
  } },
  { n: 'Torres inteligentes', era: 'futuro', mat: 'aço, vidro e chips', L: 186, luz: [[-46, 200], [48, 172]], f({ r, P, Q, bola }, x, c) {
    [[-46, 192, 1], [48, 164, -1]].forEach(([b, h, s]) => { for (let y = 0; y < h; y++) { const w = 40 + Math.sin(y / h * 3.1) * 16, a = x + b - w / 2 + s * Math.sin(y / h * 2.4) * 6; r(a, c - h + y, Math.round(w), 1, y % 9 === 8 ? '#14283c' : '#2f6f96'); r(a + 3, c - h + y, w * .3, 1, y % 9 === 8 ? '#22405c' : '#7cc4de'); r(a + w - 4, c - h + y, 2, 1, '#58e0e8'); } for (let y = 26; y < h - 34; y += 32) for (let i = -2; i < 3; i++) bola(x + b + i * 10, c - h + y, 5, 3, ['#8cc152', '#5d9a40', '#3a6f38']); });
    r(x - 20, c - 112, 44, 14, '#dde2e2'); Q(x - 20, c - 109, 44, 8, 'noite', 8, 8); r(x - 20, c - 98, 44, 2, '#58e0e8'); P(x - 90, c - 24, 180, 24, 'branco'); Q(x - 82, c - 18, 164, 18, 'noite', 14, 18); r(x - 90, c - 26, 180, 2, '#58e0e8'); r(x - 10, c - 20, 20, 20, '#58e0e8'); r(x - 8, c - 18, 16, 18, '#d9f6fa');
  } },
  { n: 'Complexo do futuro', era: 'futuro', mat: 'aço, chips e energia limpa', L: 220, luz: [[0, 226]], holo: 1, f({ r, P, Q, bola }, x, c) {
    r(x - 1, c - 222, 3, 30, '#dde2e2'); for (let y = 0; y < 196; y++) { const t = y / 196, w = 14 + t * t * 58 + (t < .16 ? Math.sin(t * 20) * 9 : 0), a = x - w / 2; r(a, c - 196 + y, Math.round(w), 1, y % 8 === 7 ? '#aebcc2' : '#f2f5f5'); r(a + w * .24, c - 196 + y, Math.round(w * .52), 1, y % 8 === 7 ? '#14283c' : '#2f6f96'); r(a + w * .3, c - 196 + y, Math.max(1, w * .12), 1, '#a9dcec'); r(a, c - 196 + y, 1, 1, '#58e0e8'); r(a + w - 1, c - 196 + y, 1, 1, '#58e0e8'); }
    [[150, 62], [98, 88]].forEach(([y, w]) => { r(x - w / 2, c - y, w, 6, '#f2f5f5'); r(x - w / 2, c - y + 6, w, 2, '#58e0e8'); r(x - w / 2 + 4, c - y + 2, w - 8, 2, '#22405c'); });
    [-78, 78].forEach(b => { for (let j = 0; j < 40; j++) { const v = Math.sqrt(1 - (j / 40) ** 2) * 30; r(x + b - v, c - 14 - j, v * 2, 1, j > 28 ? '#d9f6fa' : j > 14 ? '#a9dcec' : '#7cc4de'); } for (let i = -20; i <= 20; i += 10) r(x + b + i, c - 48 + Math.abs(i) * .5, 1, 34, '#f2f5f5'); r(x + b - 28, c - 34, 57, 1, '#f2f5f5'); bola(x + b - 8, c - 18, 8, 8, ['#8cc152', '#5d9a40', '#3a6f38']); bola(x + b + 9, c - 16, 7, 7, ['#8cc152', '#5d9a40', '#3a6f38']); });
    P(x - 110, c - 14, 220, 14, 'branco'); r(x - 110, c - 16, 220, 2, '#58e0e8'); r(x - 12, c - 24, 24, 24, '#14283c'); r(x - 10, c - 22, 20, 22, '#58e0e8'); r(x - 7, c - 19, 14, 19, '#d9f6fa');
  } },
];
const MARCOS = [
  [1, 'Protege da chuva'], [6, 'Cama de palha: dormir rende mais'], [11, 'Baú: guarda recursos'], [16, 'Ruas de terra'], [21, 'Poço de água'], [26, 'Chega o primeiro morador e a casinha dele'], [31, 'Banheiro comunitário'], [36, 'Moinho e horta comunitária'], [41, 'Oficina: moradores ajudam a craftar'], [46, 'Feira e 4 moradores'],
  [51, 'Ruas de pedra'], [56, 'Muro de proteção e vigia'], [61, 'Praça, escola e 10 moradores'], [66, 'Enfermaria'], [71, 'Máquinas: produção automática'], [76, 'Luz elétrica'], [81, 'Água encanada e painel solar'], [86, 'Internet e 25 moradores'], [91, 'Robôs ajudantes'], [96, 'Drones exploradores'], [100, 'Expedição de alta tecnologia pra dentro da neblina'],
];
const LC = 290, AC = 240, guardaCasa = {};
const casaDo = n => CASAS[Math.ceil(n / 5) - 1];

function desenhaCasa(nivel) {
  if (guardaCasa[nivel]) return guardaCasa[nivel];
  const C = casaDo(nivel), d = (nivel - 1) % 5, x = LC / 2, c = AC - 8;
  return guardaCasa[nivel] = desenho(LC, AC, ({ r, linha, bola }) => {
    const P = (a, y, w, h, m) => {
      const [k, s, l] = COR[m]; r(a, y, w, h, k);
      if (m === 'pedra' || m === 'tijolo') { const bw = m === 'pedra' ? 12 : 8, bh = m === 'pedra' ? 6 : 4; for (let j = 0; j < h; j += bh) for (let i = (j / bh % 2) * bw / 2; i < w; i += bw) { r(a + i, y + j, Math.min(bw - 1, w - i), 1, l); r(a + i, y + j, 1, Math.min(bh, h - j), s); r(a + i, y + Math.min(j + bh - 1, h - 1), Math.min(bw, w - i), 1, s); } }
      else if (m === 'tora' || m === 'tabua') for (let j = 0; j < h; j += 5) { r(a, y + j, w, 1, s); r(a, y + j + 1, w, 1, l); }
      r(a, y, 2, h, l); r(a + w - 3, y, 3, h, s);
    };
    const T = (mx, y, w, h, m, topo) => { const [k, s, l] = COR[m]; for (let i = 0; i < h; i++) { const v = Math.round(topo + (w - topo) * i / (h - 1)); r(mx - v / 2, y + i, v, 1, i % 6 === 5 || i === h - 1 ? s : k); if (i % 2) for (let q = i % 5; q < v; q += 7) r(mx - v / 2 + q, y + i, 1, 1, l); } };
    const V = (a, y, w, h) => { r(a - 1, y - 1, w + 2, h + 2, '#efe6cf'); r(a, y, w, h, '#ffd97a'); r(a, y, w, 3, '#fff1bf'); for (let i = 5; i < h; i += 6) r(a, y + i, w, 1, '#5b4630'); r(a + (w >> 1), y, 1, h, '#5b4630'); };
    const J = (a, y) => { r(a - 1, y - 1, 12, 12, '#5a3a26'); r(a, y, 10, 10, '#ffd97a'); r(a, y, 10, 2, '#fff1bf'); r(a + 4, y, 2, 10, '#5a3a26'); r(a, y + 4, 10, 1, '#5a3a26'); };
    const D = (mx, y, m) => { r(mx - 8, y - 22, 16, 22, '#5a3a26'); r(mx - 6, y - 20, 12, 20, COR[m][0]); r(mx - 6, y - 20, 2, 20, COR[m][2]); r(mx + 3, y - 10, 2, 2, '#ffd45c'); };
    const G = (a, y, w, h) => { r(a - 1, y - 1, w + 2, h + 1, '#c3cbc9'); r(a, y, w, h, '#2b1a22'); };
    const A = (mx, y, w, h, grade) => { bola(mx, y - h + w / 2, w / 2 + 2, w / 2 + 2, ['#c3cbc9', '#c3cbc9', '#c3cbc9']); r(mx - w / 2 - 2, y - h + w / 2, w + 5, h - w / 2, '#c3cbc9'); bola(mx, y - h + w / 2, w / 2, w / 2, ['#4b2c22', '#4b2c22', '#4b2c22']); r(mx - w / 2, y - h + w / 2, w + 1, h - w / 2, '#4b2c22'); for (let i = -w / 2 + 4; i < w / 2; i += 6) r(mx + i, y - h + w / 2, 1, h - w / 2, grade ? '#aab6bd' : '#7b4f30'); if (grade) for (let j = y - h + w / 2; j < y; j += 7) r(mx - w / 2, j, w + 1, 1, '#aab6bd'); };
    const M = (a, y, w) => { r(a, y + 5, w, 4, '#c3cbc9'); for (let i = 0; i < w - 4; i += 12) { r(a + i, y, 7, 6, '#9aa6a8'); r(a + i, y, 7, 1, '#c3cbc9'); } };
    const Q = (a, y, w, h, m, pw, ph) => { const [k, s, l] = COR[m]; r(a, y, w, h, k); for (let j = 0; j < h; j += ph) for (let i = 0; i < w; i += pw) { r(a + i, y + j, Math.min(pw, w - i), 1, s); r(a + i, y + j, 1, Math.min(ph, h - j), s); r(a + i + 2, y + j + 2, Math.min(3, w - i - 2), Math.min(ph - 4, h - j - 2), l); if ((i / pw * 5 + j / ph * 3) % 7 === 0) r(a + i + 1, y + j + 1, Math.min(pw - 1, w - i - 1), Math.min(ph - 1, h - j - 1), '#ffe9a8'); } };
    C.f({ r, linha, bola, P, T, V, J, D, G, A, M, Q }, x, c);

    // Itens de cada nível: os dois primeiros à direita, os outros à esquerda da casa.
    const R = x + C.L / 2 + 4, E = x - C.L / 2 - 4, tem = k => d >= k, e = C.era;
    if (e === 'primitiva' || e === 'madeira') {
      if (tem(1)) [[4, 0], [11, 0], [7, -5]].forEach(([a, b]) => bola(R + a, c - 3 + b, 3, 3, ['#dba869', '#c08c58', '#7b4f30']));
      if (tem(4)) for (let a = E - 22; a < R + 24; a += 7) if (a < E - 1 || a > R - 2) { r(a, c + 1, 2, 6, '#d6a36c'); r(a, c + 3, 7, 1, '#a06f45'); }
    }
    if (e === 'primitiva') {
      if (tem(2)) { r(R + 15, c - 2, 9, 2, '#6d4229'); bola(R + 19, c - 6, 3, 4, ['#ffd45c', '#ff9b3d', '#d8442c']); }
      if (tem(3)) { r(E - 20, c - 16, 2, 16, '#7b4f30'); r(E - 3, c - 16, 2, 16, '#7b4f30'); r(E - 20, c - 16, 19, 1, '#a06f45'); [-16, -11, -7].forEach(a => { r(E + a, c - 15, 3, 6, '#9fc4cf'); r(E + a, c - 9, 3, 1, '#6fb3e0'); }); }
    }
    if (e === 'madeira') {
      if (tem(2)) { r(R + 17, c - 6, 7, 6, '#b9503a'); bola(R + 20, c - 10, 4, 4, FOLHA); r(R + 18, c - 12, 2, 2, '#f39ac0'); }
      if (tem(3)) { r(E - 9, c - 24, 2, 24, '#5a3a26'); r(E - 12, c - 30, 7, 8, '#ffd97a'); r(E - 12, c - 31, 7, 2, '#3a2a20'); }
    }
    if (e === 'pedra') {
      if (tem(1)) [E - 6, R + 4].forEach(a => { r(a, c - 18, 3, 18, '#6d4229'); bola(a + 1, c - 21, 3, 4, ['#ffd45c', '#ff9b3d', '#d8442c']); });
      if (tem(2)) { P(R + 10, c - 9, 16, 9, 'pedra'); r(R + 11, c - 22, 2, 13, '#7b4f30'); r(R + 23, c - 22, 2, 13, '#7b4f30'); T(R + 18, c - 28, 22, 7, 'telha', 6); }
      if (tem(3)) { r(E - 16, c - 40, 2, 40, '#6d4229'); r(E - 14, c - 39, 10, 18, '#ff6b4a'); r(E - 11, c - 33, 4, 5, '#ffcf4d'); }
      if (tem(4)) for (const a of [E - 26, R + 2]) { P(a, c - 6, 24, 10, 'pedra'); }
    }
    if (e === 'industria') {
      if (tem(1)) [E - 6, R + 4].forEach(a => { r(a, c - 32, 2, 32, '#34495a'); r(a - 2, c - 38, 6, 7, '#ffe9a8'); r(a - 2, c - 39, 6, 2, '#34495a'); });
      if (tem(2)) for (let a = x - C.L / 2 + 4; a < x + C.L / 2; a += 11) if (Math.abs(a - x) > 24) { bola(a, c, 5, 4, FOLHA); r(a, c - 3, 2, 2, '#f39ac0'); }
      if (tem(3)) { r(R + 9, c - 9, 20, 6, '#22303a'); r(R + 13, c - 16, 11, 7, '#22303a'); r(R + 15, c - 14, 7, 4, '#a9dcec'); [R + 13, R + 25].forEach(a => bola(a, c - 2, 3, 3, ['#cfd8dc', '#5b6468', '#3a4348'])); }
      if (tem(4)) { r(E - 17, c - 30, 3, 30, '#34495a'); bola(E - 16, c - 34, 6, 6, ['#fffaf0', '#fffaf0', '#efe6cf']); r(E - 16, c - 38, 1, 4, PRETO); r(E - 16, c - 34, 3, 1, PRETO); }
    }
    if (e === 'futuro') {
      if (tem(1)) [R + 4, R + 15].forEach(a => { r(a + 4, c - 10, 2, 10, '#8b9496'); for (let i = 0; i < 7; i++) r(a + 3 - i * .5, c - 17 + i, 8, 1, i % 3 === 2 ? '#a9dcec' : '#22405c'); });
      if (tem(2)) { r(E - 30, c - 7, 26, 5, '#f2f5f5'); r(E - 24, c - 12, 14, 5, '#2f6f96'); r(E - 30, c - 5, 26, 1, '#58e0e8'); [E - 25, E - 10].forEach(a => bola(a, c - 1, 3, 3, ['#8b9496', '#3a4348', '#22303a'])); }
      if (tem(3)) { const a = x + 26; r(a - 1, c - 13, 11, 18, PRETO); r(a, c - 2, 9, 7, '#f2f5f5'); r(a + 1, c - 9, 7, 6, '#dde2e2'); r(a + 2, c - 7, 5, 2, '#22405c'); r(a + 2, c - 7, 1, 1, '#58e0e8'); r(a + 6, c - 7, 1, 1, '#58e0e8'); r(a + 4, c - 12, 1, 3, '#8b9496'); }
      if (tem(4)) { r(E - 4, c - 46, 2, 46, '#8b9496'); bola(E - 6, c - 46, 7, 5, ['#fff', '#dde2e2', '#aebcc2']); }
    }
  });
}
const itemDo = n => { const d = (n - 1) % 5, C = casaDo(n); return d ? ERAS[C.era].itens[d - 1] : 'construção nova: ' + C.n.toLowerCase(); };
// Área da base em pixels do mapa. A ilha de hoje tem 768 por 480.
const areaBase = n => ({ w: Math.round(110 + (n - 1) * 8.2), h: Math.round(80 + (n - 1) * 5.4) });
const custoNivel = n => Math.round((6 + n * 2.2) * (1 + Math.ceil(n / 10) * .25));
