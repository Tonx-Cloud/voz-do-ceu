/* A RODA D'ÁGUA: eixo, pás e calha, construídos na margem. Depois, dentes no eixo pra mover um pilão. */
const RX = 11, RY = 31, LARG = 12; // meia largura (vista de lado), raio e grossura da roda
// Por onde a água desce: [x, y do chão, altura do bambu]. Sobe pela beira do rio, passa por trás do telheiro e da casa
// e desce do lado da horta: assim não cruza a valeta nem tampa ninguém. A altura só diminui, porque água não sobe.
const CALHA = [[594, 330, 58], [594, 262, 57], [588, 240, 56], [572, 236, 55], [494, 236, 54], [412, 236, 53], [331, 236, 52], [331, 340, 48], [366, 330, 38]];
const FORQUILHAS = [[594, 330, 58], [594, 262, 57], [572, 236, 55], [494, 236, 54], [412, 236, 53], [331, 236, 52], [331, 300, 49]];
const girando = () => !!S.roda, voltaRoda = () => girando() ? relogio * (calmo.matches ? .25 : .95) : .3;
// Quanto da etapa já está de pé: 1 quando pronta, e vai de 0 a 1 enquanto eles constroem.
const quantoTem = k => S.tem[k] ? 1 : fila[0] && fila[0].t === 'fazer' && fila[0].k === k ? Math.min(1, (fila[0].trab || 0) / DURA_CAMPO) : 0;
const DURA_CAMPO = 14, PORTE_RODA = { width: 40, height: 64 };
// Onde cada um fica na obra: [o herói, o amigo], sem um tampar o outro. Do lado de lá é rio, então os dois ficam na margem.
const NA_RODA = [[580, 368, 'dir'], [544, 371, 'dir']];
const OBRA_RODA = { rodaE: NA_RODA, rodaP: NA_RODA, rodaC: NA_RODA, rodaM: [[674, 344, 'esq'], [640, 372, 'dir']] };
// A calha é comprida: na segunda metade eles já estão do lado da horta.
const FIM_DA_CALHA = [[316, 362, 'dir'], [352, 362, 'esq']], obraDe = k => k === 'rodaC' && quantoTem(k) > .5 ? FIM_DA_CALHA : OBRA_RODA[k];
// Ninguém bebe nem pesca em cima da roda.
const beiraLivre = y => { const p = limitaY(y); return S.tem.rodaE && p > 262 ? 350 : p; }, limitaY = y => Math.max(180, Math.min(350, y));
// Árvore ou pedra não pode ficar no caminho da calha, na roda, no pilão nem na frente de quem está montando.
const zonaRoda = (x, y) => x > 312 && x < 606 && y > 218 && y < 262 || x > 316 && x < 348 && y > 218 && y < 344 || x > 572 && x < 628 && y > 218 && y < 384 || x > 612 && x < 688 && y > 300 && y < 392;
function limpaRoda() { for (let i = nos.length; i--;) { const n = nos[i]; if (!zonaRoda(n.x, n.y)) continue; if (n.tipo === 'arbusto') nos.splice(i, 1); else { n.q = 0; renasce(n); } } }
// Ela é alta: a câmera chega menos do que chega numa pessoa.
const olhoRoda = k => k === 'rodaC' && quantoTem(k) > .5 ? { x: 345, y: 306, z: 1.12 } : ({ x: LUGAR.rodaE.x - 20, y: LUGAR.rodaE.y - 8, z: 1.12 });
function obraRoda(tf) {
  if (!tf.vista) { tf.vista = true; limpaRoda(); tf.perto = true; if (!calmo.matches) focaEm(() => olhoRoda(tf.k), 24); }
  const b = Math.floor((tf.trab || 0) / .7); if (b === tf.bateu) return; tf.bateu = b;
  SOM.bate(); const l = tf.k === 'rodaC' && tf.trab > DURA_CAMPO / 2 ? { x: 338, y: 306 } : LUGAR[tf.k]; lascas(l.x - 12 + Math.random() * 16, l.y - 12 - Math.random() * 26, ['#dba869', '#fff3cf', '#a06f45'], 5);
}

function pintaRoda(cena, sombra, ox, oy) {
  // O filtro pequeno é mais baixo que o pote grande.
  CALHA[CALHA.length - 1][2] = S.tem.talha ? 38 : 22;
  const E = quantoTem('rodaE'); if (!E) return;
  const P = quantoTem('rodaP'), C = quantoTem('rodaC'), M = quantoTem('rodaM'), l = LUGAR.rodaE, cx = l.x + ox, base = l.y + oy, cy = base - RY + 2, a0 = voltaRoda();
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const lin = (x0, y0, x1, y1, e, c) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n - (e >> 1), y0 + (y1 - y0) * i / n - (e >> 1), e, e, c); };
  const viga = (x0, y0, x1, y1, e, c = '#a06f45') => { lin(x0, y0, x1, y1, e + 2, CONTORNO_CSS); lin(x0, y0, x1, y1, e, c); lin(x0 - 1, y0, x1 - 1, y1, 1, '#c98f58'); };
  cena.push({ y: l.y + 1, f: () => {
    // Cavalete na margem de lá. Na de cá é um esteio só, porque a valeta do telheiro passa rente.
    const cavalete = x => { viga(x - 6, base + 1, x, cy, 3, '#7b4f30'); viga(x + 6, base + 1, x, cy, 3); };
    if (E > .2) cavalete(cx + 26); viga(cx - 15, base + 1, cx - 15, cy - 2, 3);
    if (E > .6) { const q = Math.min(1, (E - .6) / .3), y = cy - 1 - (1 - q) * 26; viga(cx - 18, y, cx + 29, y, 4, '#8a5a33'); r(cx - 17, y - 3, 3, 7, '#e6b52e'); r(cx + 25, y - 3, 3, 7, '#e6b52e'); }
    if (!P) return;
    const N = 10, n = Math.ceil(P * N), pt = (i, lado, k = 1) => { const a = a0 + i * Math.PI * 2 / N; return [cx + lado * LARG / 2 + Math.cos(a) * RX * k, cy + Math.sin(a) * RY * k]; };
    const aro = lado => { for (let i = 0; i < n * 4; i++) { const a = a0 + i * Math.PI / 2 / N, b = a + Math.PI / 2 / N, w = [cx + lado * LARG / 2, cy]; lin(w[0] + Math.cos(a) * RX * .86, w[1] + Math.sin(a) * RY * .86, w[0] + Math.cos(b) * RX * .86, w[1] + Math.sin(b) * RY * .86, 4, CONTORNO_CSS); } for (let i = 0; i < n * 4; i++) { const a = a0 + i * Math.PI / 2 / N, b = a + Math.PI / 2 / N, w = [cx + lado * LARG / 2, cy]; lin(w[0] + Math.cos(a) * RX * .86, w[1] + Math.sin(a) * RY * .86, w[0] + Math.cos(b) * RX * .86, w[1] + Math.sin(b) * RY * .86, 2, lado < 0 ? '#c08c58' : '#7b4f30'); } };
    const raios = lado => { for (let i = 0; i < n; i += 2) { const [x, y] = pt(i, lado, .84); lin(cx + lado * LARG / 2, cy, x, y, 2, lado < 0 ? '#a06f45' : '#6d4229'); } };
    aro(1); raios(1);
    // As pás ligam os dois aros. As do fundo vêm antes, pra ficar atrás.
    const ordem = [...Array(n).keys()].sort((i, j) => Math.cos(a0 + i * Math.PI * 2 / N) - Math.cos(a0 + j * Math.PI * 2 / N)).reverse();
    for (const i of ordem) {
      const [x0, y0] = pt(i, -1, .74), [x1, y1] = pt(i, -1, 1.04), molhada = Math.sin(a0 + i * Math.PI * 2 / N) > .55;
      const cor = molhada ? '#8f6642' : '#d3a06a';
      for (let k = 0; k <= 8; k++) { const X = x0 + (x1 - x0) * k / 8, Y = y0 + (y1 - y0) * k / 8; r(X - 1, Y - 1, LARG + 3, 3, CONTORNO_CSS); }
      for (let k = 0; k <= 8; k++) { const X = x0 + (x1 - x0) * k / 8, Y = y0 + (y1 - y0) * k / 8; r(X, Y, LARG + 1, 1, cor); }
      // O gomo de bambu na ponta, com a boca aberta.
      r(x1 - 5, y1 - 3, 6, 5, CONTORNO_CSS); r(x1 - 4, y1 - 2, 5, 3, '#9cbf4a'); r(x1 - 4, y1 - 2, 1, 3, Math.sin(a0 + i * Math.PI * 2 / N) < .2 && girando() ? '#9fe0f0' : '#5f8a34');
    }
    raios(-1); aro(-1); r(cx - LARG / 2 - 3, cy - 4, 7, 8, CONTORNO_CSS); r(cx - LARG / 2 - 2, cy - 3, 5, 6, '#8a5a33');
    // Enquanto a calha não vem, uma corda segura a roda no esteio.
    if (P >= 1 && !girando()) { lin(cx - 15, cy + 9, cx - 7, cy + 15, 2, '#d3a845'); r(cx - 18, cy + 7, 7, 4, '#d3a845'); r(cx - 11, cy + 13, 5, 5, '#d3a845'); }
    // A água do rio passa na frente das pás de baixo.
    for (let i = 0; i < 6; i++) r(cx - 14 + i * 5, base - 2 + (i * 7 + Math.floor(relogio * (girando() ? 9 : 4))) % 7, 4, 1, i % 2 ? '#9fe0f0' : '#4aa8d8');
    if (girando()) for (let i = 0; i < 7; i++) { const q = (relogio * 1.5 + i / 7) % 1; r(cx - 12 + i * 4 + Math.sin(i * 5) * 3, cy - RY * .5 + q * RY * 1.4, 1, 2, '#bfeaf4'); }
    if (girando()) for (let i = 0; i < 5; i++) { const q = (relogio * 2.2 + i / 5) % 1; r(cx - 13 - q * 6, cy - RY + 4 + q * q * 13, 2, 2, i % 2 ? '#9fe0f0' : '#e8fbf4'); }
  } });
  // A calha: meio bambu apoiado em forquilhas, cada uma um pouco mais baixa que a outra.
  // Vai em pedaços curtos, cada um com a sua profundidade: assim quem passa na frente aparece na frente.
  if (C) {
    const trechos = CALHA.slice(1).map((p, i) => [CALHA[i], p, Math.hypot(p[0] - CALHA[i][0], p[1] - CALHA[i][1])]), ate = C * trechos.reduce((a, t) => a + t[2], 0); let feito = 0;
    for (const [de, a, comp] of trechos) for (let n = Math.ceil(comp / 20), k = 0; k < n && feito < ate; k++, feito += comp / n) {
      const no = q => de.map((v, i) => v + (a[i] - v) * q), [x0, y0, h0] = no(k / n), [x1, y1, h1] = no((k + 1) / n), X0 = x0 + ox, Y0 = y0 - h0 + oy, X1 = x1 + ox, Y1 = y1 - h1 + oy, passou = feito;
      cena.push({ y: Math.max(y0, y1) + .2, f: () => {
        lin(X0, Y0, X1, Y1, 6, CONTORNO_CSS); lin(X0, Y0, X1, Y1, 4, '#7ea63f'); lin(X0, Y0 - 1, X1, Y1 - 1, 2, girando() ? '#4aa8d8' : '#d4e88a');
        if (girando()) { const L = comp / n; for (let d = ((relogio * 26 - passou) % 14 + 14) % 14; d < L; d += 14) r(X0 + (X1 - X0) * d / L - 1, Y0 + (Y1 - Y0) * d / L - 2, Math.abs(X1 - X0) > 4 ? 3 : 1, Math.abs(X1 - X0) > 4 ? 1 : 3, '#e8fbf4'); }
      } });
    }
    FORQUILHAS.forEach(([x, y, h], i) => { if (C > i / FORQUILHAS.length) cena.push({ y, f: () => { r(x - 5 + ox, y - 1 + oy, 11, 2, 'rgba(25,45,35,.24)'); viga(x + ox, y + oy, x + ox, y - h + 3 + oy, 2, '#7b4f30'); } }); });
  }
  // No fim ela pinga no filtro, e um bambu deitado leva o resto pra horta.
  if (S.tem.rodaC) cena.push({ y: 343, f: () => {
    const [x, y, h] = CALHA[CALHA.length - 1]; if (girando() && !S.tem.talha) for (let i = 0; i < 3; i++) { const q = (relogio * 2 + i / 3) % 1; r(x - 3 + ox - q * 3, y - h + 3 + q * 9 + oy, 2, 2, '#9fe0f0'); }
    lin(366 + ox, 341 + oy, 350 + ox, 345 + oy, 4, CONTORNO_CSS); lin(366 + ox, 341 + oy, 350 + ox, 345 + oy, 2, girando() ? '#6fc3e0' : '#9cbf4a');
  } });
  if (M) cena.push({ y: LUGAR.rodaM.y, f: () => pintaSoca(r, viga, LUGAR.rodaM.x + ox, LUGAR.rodaM.y + oy, cy, M, sombra) });
}
// O eixo comprido passa por cima do cocho. O dente levanta a mão do pilão devagar, e ela cai de uma vez.
const batida = () => girando() && S.tem.rodaM ? voltaRoda() / Math.PI % 1 : .2, erguida = () => { const q = batida(); return q < .8 ? q / .8 : Math.max(0, 1 - ((q - .8) / .2) ** 2 * 1.6); };
function pintaSoca(r, viga, x, y, cy, M, sombra) {
  const alto = Math.round(erguida() * 9);
  sombra(LUGAR.rodaM.x, LUGAR.rodaM.y, 22);
  if (M > .3) { viga(x - 10, y, x - 10, y - 43, 3, '#7b4f30'); viga(x + 10, y, x + 10, y - 43, 3, '#7b4f30'); viga(x - 13, y - 42, x + 13, y - 42, 3); viga(x - 14, cy, x + 3, cy, 4, '#8a5a33'); }
  if (M > .6) { viga(x, y - 12 - alto, x, y - 48 - alto, 5, '#c08c58'); r(x - 4, y - 17 - alto, 9, 7, CONTORNO_CSS); r(x - 3, y - 16 - alto, 7, 5, '#9aa5a8'); r(x + 2, y - 30 - alto, 7, 3, '#e6b52e'); }
  r(x - 10, y - 12, 21, 13, CONTORNO_CSS); r(x - 9, y - 11, 19, 11, '#a06f45'); r(x - 9, y - 11, 19, 2, '#c98f58'); r(x - 6, y - 12, 13, 2, S.inv.mandioca || S.inv.farinha ? '#fdf6e0' : '#3b2430'); r(x - 9, y - 4, 19, 1, '#7b4f30');
}

/* O que ela faz sozinha, o dia inteiro. */
const ENCHE = 9, REGA = 4, MOI = 24; // segundos por cuia na talha, pra regar e pra virar farinha
let aguou = 0, moeu = 0, tocou = 0;
function mexeRoda(dt) {
  if (!girando()) return;
  if (S.tem.talha && S.agua < TALHA_CHEIA) S.agua = Math.min(TALHA_CHEIA, S.agua + dt / ENCHE);
  if (S.tem.horta && S.horta.t >= 0 && S.horta.t < 40 && !S.horta.regada && !quebrou('horta')) { if ((aguou += dt) > REGA) { aguou = 0; S.horta.regada = true; if (!longe()) lascas(LUGAR.horta.x + 12, LUGAR.horta.y - 14, ['#9fe0f0', '#e8fbf4'], 10); } } else aguou = 0;
  if (!S.tem.rodaM) return;
  const q = Math.floor(voltaRoda() / Math.PI + .1); if (q !== tocou) { tocou = q; const d = Math.hypot(S.x - LUGAR.rodaM.x, S.y - LUGAR.rodaM.y); if (d < 150 && !longe() && !quemFala && !(fila[0] && fila[0].dentro)) bip([92, 0, .07, 'triangle', .07 * (1 - d / 170)], [64, .03, .09, 'sine', .07 * (1 - d / 170)]); }
  if (S.inv.mandioca > 0 && S.fez.pao && S.inv.farinha < 12 && (moeu += dt) > MOI) {
    moeu = 0; S.inv.mandioca--; S.inv.farinha += 2; if (S.tem.bau) S.bau.farinha = (S.bau.farinha || 0) + 2;
    if (!longe()) letreiros.push({ txt: '+2', ic: 'farinha', x: LUGAR.rodaM.x, y: LUGAR.rodaM.y - 50, v: 1.6 });
  }
}

/* ---------- A HISTÓRIA DELA ---------- */
const naRoda = () => NA_RODA[0], olhaRoda = (dura = 7) => faz(() => { heroi.dir = 'dir'; amigo.dir = 'dir'; focaEm(olhoRoda, dura); });
HISTORIA.push(
  { id: 'roda_ideia', ok: () => S.nivel >= 16 && S.tem.serra && S.tem.filtro && S.tem.horta && S.viagens.margem && viu('telheiro_seco') && viu('amigo_trato') && claro(), passos: () => [
    faz(limpaRoda), vai(naRoda, 0, -36, 3), diz('roda_ideia'), faz(() => aprendeu('rodaE'))] },
  { id: 'roda_eixo', ok: () => S.tem.rodaE, passos: () => [vai(naRoda, 0, -36, 3), olhaRoda(), { trab: [1.6, 'empilhar', null, 'dir'] }, faz(() => { SOM.bate(); lascas(LUGAR.rodaE.x - 24, LUGAR.rodaE.y - 30, ['#ffd45c', '#dba869'], 12); }), diz('roda_eixo'), faz(() => aprendeu('rodaP'))] },
  { id: 'roda_pas', ok: () => S.tem.rodaP, passos: () => [vai(naRoda, 0, -36, 3), olhaRoda(), diz('roda_pas'), faz(() => aprendeu('rodaC'))] },
  { id: 'roda_gira', ok: () => S.tem.rodaC && claro(), passos: () => [vai(naRoda, 0, -36, 3), olhaRoda(20), diz('roda_gira', 0, 2),
    faz(() => { amigo.pose = 'pegar'; S.roda = 1; SOM.bate(); SOM.gole(); lascas(LUGAR.rodaE.x - 10, LUGAR.rodaE.y - 8, ['#9fe0f0', '#e8fbf4', '#4aa8d8'], 30); }), { espera: 2.4 }, diz('roda_gira', 2, 5),
    faz(() => focaEm(() => ({ x: 352, y: 306 }), 5)), { espera: 1.6 }, diz('roda_gira', 5),
    { cartao: () => ({ selo: 'Os dois conseguiram', ic: 'rodaP', nome: "Roda d'água", txt: 'O rio carrega, a casa bebe.', efeitos: ['A água chega sozinha no filtro', 'A horta fica sempre regada'] }) }] },
  { id: 'roda_dentes', ok: () => outroDia('roda_gira') && S.nivel >= 17 && S.tem.pilao && S.fez.pao && claro(), passos: () => [vai(() => [LUGAR.pilao.x - 26, LUGAR.pilao.y + 4], 0, 58, 0), diz('roda_dentes'), faz(() => aprendeu('rodaM'))] },
  { id: 'roda_farinha', ok: () => S.tem.rodaM, passos: () => [vai(() => OBRA_RODA.rodaM[0], 0, -34, 28), faz(() => focaEm(() => LUGAR.rodaM, 8)), { espera: 1.6 }, diz('roda_farinha')] },
);

/* ---------- ÍCONES ---------- */
Object.assign(ICONES, (() => {
  const roda = (g, x, y, q, pas) => { for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20; g.r(x + Math.cos(a) * q - 1, y + Math.sin(a) * q - 1, 3, 3, i % 5 ? '#a06f45' : '#c98f58'); } for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, c = Math.cos(a), s = Math.sin(a); if (i < 4) g.linha(x - c * q, y - s * q, x + c * q, y + s * q, 1, '#7b4f30'); if (pas) g.r(x + c * (q + 1) - 2, y + s * (q + 1) - 2, 4, 4, '#d3a06a'); } g.r(x - 2, y - 2, 4, 4, '#e6b52e'); };
  return {
    rodaE: desenho(24, 24, ({ r, linha }) => { linha(4, 21, 8, 10, 3, '#7b4f30'); linha(12, 21, 8, 10, 3, '#a06f45'); linha(16, 21, 19, 10, 3, '#7b4f30'); r(1, 8, 22, 5, '#a06f45'); r(1, 8, 22, 1, '#dba869'); r(6, 7, 3, 7, '#e6b52e'); r(17, 7, 3, 7, '#e6b52e'); }),
    rodaP: desenho(24, 24, g => { roda(g, 12, 12, 8, true); g.r(1, 21, 22, 2, '#4aa8d8'); g.r(4, 20, 5, 1, '#9fe0f0'); }),
    rodaC: desenho(24, 24, ({ r, linha }) => { linha(2, 6, 21, 13, 5, '#5f8a34'); linha(2, 5, 21, 12, 3, '#9cbf4a'); linha(2, 5, 21, 12, 1, '#9fe0f0'); linha(6, 22, 6, 9, 2, '#7b4f30'); linha(16, 22, 16, 13, 2, '#7b4f30'); r(21, 16, 2, 3, '#4aa8d8'); r(21, 21, 2, 2, '#4aa8d8'); }),
    rodaM: desenho(24, 24, g => { roda(g, 16, 8, 6, false); g.linha(6, 2, 6, 14, 3, '#c08c58'); g.r(4, 12, 5, 4, '#9aa5a8'); g.r(1, 16, 12, 7, '#a06f45'); g.r(2, 16, 10, 2, '#fdf6e0'); }),
    farinha: desenho(24, 24, ({ r, bola }) => { bola(12, 9, 8, 5, ['#fffdf4', '#f7efdb', '#e3d3ac']); r(3, 11, 18, 3, '#c98a4a'); r(4, 14, 16, 5, '#a06f45'); r(6, 19, 12, 2, '#7b4f30'); }),
    farofa: desenho(24, 24, ({ r, bola }) => { bola(12, 9, 8, 5, ['#ffe9a8', '#e8c060', '#c99a3a']); [[8, 7], [13, 5], [16, 9], [11, 10]].forEach(([x, y]) => r(x, y, 3, 2, '#9a4a2a')); r(10, 8, 2, 1, '#5f8a34'); r(3, 11, 18, 3, '#d88a5c'); r(4, 14, 16, 5, '#b8683f'); r(6, 19, 12, 2, '#743a22'); }),
  };
})());
