// Som de fundo: vento, rio, mar, fogo, bichos e, de vez em quando, uma flauta ou um assovio.
// Tudo nasce de código, sem gravação de ninguém. O lugar e a hora mudam o que se ouve.
const Ambiente = (() => {
  const sorte = (a, b) => a + Math.random() * (b - a), limita = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  function chiado(c, s = 7) {
    const b = c.createBuffer(2, c.sampleRate * s, c.sampleRate);
    for (let k = 0; k < 2; k++) {
      // Ruído rosa: tira a aspereza do chiado puro. O fim emenda no começo pra não dar estalo.
      const d = b.getChannelData(k), n = d.length, e = c.sampleRate / 2 | 0; let p = 0, q = 0, r = 0;
      for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; p = .99765 * p + w * .099; q = .963 * q + w * .2965; r = .57 * r + w * 1.0527; d[i] = (p + q + r + w * .1848) * .11; }
      for (let i = 0; i < e; i++) d[i] = d[i] * (i / e) + d[n - e + i] * (1 - i / e);
    }
    return b;
  }
  function sala(c, s = 2.4) {
    const b = c.createBuffer(2, c.sampleRate * s, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; }
    return b;
  }
  function monta(c) {
    const ganho = (v, para) => { const g = c.createGain(); g.gain.value = v; g.connect(para); return g; };
    const passa = (tipo, f, q, para) => { const n = c.createBiquadFilter(); n.type = tipo; n.frequency.value = f; n.Q.value = q; n.connect(para); return n; };
    const saida = ganho(0, c.destination), cama = ganho(1, saida), bichos = ganho(1, saida), musica = ganho(1, saida);
    const eco = c.createConvolver(); eco.buffer = sala(c); eco.connect(ganho(.5, saida));
    const ruido = chiado(c), fonte = (para, vel) => { const s = c.createBufferSource(); s.buffer = ruido; s.loop = true; s.playbackRate.value = vel; s.loopEnd = 6.5; s.connect(para); s.start(0, Math.random() * 6); };
    const onda = (alvo, hz, quanto) => { const o = c.createOscillator(); o.frequency.value = hz; o.connect(ganho(quanto, alvo)); o.start(0); };
    const M = { c, saida, cama, bichos, musica, eco, ruido };
    // Vento: grave que sobe e desce sem repetir igual, e as folhas acompanhando.
    M.vento = ganho(.5, cama); { const g = ganho(.55, M.vento), f = passa('bandpass', 300, .7, g); fonte(f, .7); onda(f.frequency, .053, 130); onda(f.frequency, .031, 70); onda(g.gain, .071, .22); onda(g.gain, .043, .18); }
    { const g = ganho(.05, M.vento), f = passa('highpass', 3200, .4, g); fonte(f, .9); onda(g.gain, .071, .03); }
    // Rio: um corpo d'água e um brilho por cima.
    M.rio = ganho(0, cama); { const g = ganho(.5, M.rio); fonte(passa('bandpass', 620, .6, g), .8); onda(g.gain, .37, .06); const h = ganho(.22, M.rio); fonte(passa('bandpass', 2100, .8, h), 1.1); onda(h.gain, .83, .06); }
    // Mar: a onda chega, quebra e volta.
    M.mar = ganho(0, cama); { const g = ganho(.5, M.mar); fonte(passa('lowpass', 520, .3, g), .6); onda(g.gain, .11, .34); const h = ganho(.1, M.mar); fonte(passa('highpass', 1500, .3, h), .8); onda(h.gain, .11, .09); }
    // Chuva: chiado cheio e o estalo das gotas por cima.
    M.chuva = ganho(0, cama); { const g = ganho(1.1, M.chuva); fonte(passa('highpass', 900, .3, g), 1); const h = ganho(.7, M.chuva); fonte(passa('lowpass', 420, .4, h), .8); }
    return M;
  }
  /* ---- Um som que canta: passa pelas alturas de f, cada uma no seu tempo ---- */
  function canta(M, t, f, v, { tipo = 'sine', lado = 0, longe = .5, para = M.bichos, suave = .012 } = {}) {
    const c = M.c, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(), fim = f[f.length - 1][0];
    o.type = tipo; o.frequency.setValueAtTime(f[0][1], t); f.slice(1).forEach(([dt, hz]) => o.frequency.exponentialRampToValueAtTime(hz, t + dt));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + suave); g.gain.setValueAtTime(v, t + Math.max(suave, fim * .55)); g.gain.linearRampToValueAtTime(0, t + fim);
    p.pan.value = lado; o.connect(g).connect(p); p.connect(para); const e = c.createGain(); e.gain.value = longe; p.connect(e).connect(M.eco);
    o.start(t); o.stop(t + fim + .02);
  }
  const BICHOS = {
    bemtevi(M, t, v, o) { for (let i = 0, n = Math.random() < .5 ? 1 : 2; i < n; i++) { const z = t + i * 1.5; canta(M, z, [[0, 2300], [.09, 2900], [.16, 2700]], v, o); canta(M, z + .24, [[0, 2500], [.08, 2650], [.12, 2450]], v * .7, o); canta(M, z + .42, [[0, 2700], [.12, 3700], [.34, 2350]], v, o); } },
    sabia(M, t, v, o) { const N = [1760, 1975, 2217, 2637, 2960, 2349]; let z = t, a = sorte(0, 6) | 0; for (let i = 0; i < 9; i++) { const f = N[a], d = sorte(.13, .3); canta(M, z, [[0, f * .96], [d * .3, f], [d * .7, f * sorte(.97, 1.06)], [d, f * .95]], v * sorte(.6, 1), { ...o, suave: .03 }); z += d + sorte(.03, .14); a = (a + 1 + (sorte(0, 4) | 0)) % 6; } },
    canario(M, t, v, o) { const f = sorte(3600, 4600), n = 8 + sorte(0, 8) | 0; for (let i = 0; i < n; i++) canta(M, t + i * .085, [[0, f * 1.12], [.03, f], [.06, f * .86]], v * .55 * (1 - i / n * .5), o); },
    piu(M, t, v, o) { const f = sorte(2800, 4200); for (let i = 0; i < 1 + sorte(0, 3); i++) canta(M, t + i * .21, [[0, f], [.04, f * 1.2], [.1, f * .8]], v * .6, o); },
    rolinha(M, t, v, o) { for (let i = 0; i < 4; i++) canta(M, t + i * .62, [[0, 430], [.12, 520], [.34, 440]], v * .9, { ...o, suave: .08 }); },
    grilo(M, t, v, o) { const f = sorte(4100, 4700); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) canta(M, t + i * .42 + j * .045, [[0, f], [.032, f * 1.01]], v * .32, { ...o, longe: .15, suave: .008 }); },
    sapo(M, t, v, o) { for (let i = 0; i < 2 + sorte(0, 3); i++) for (let j = 0; j < 6; j++) canta(M, t + i * .8 + j * .034, [[0, 300], [.03, 210]], v * .55, { ...o, tipo: 'triangle', longe: .3, suave: .006 }); },
    coruja(M, t, v, o) { canta(M, t, [[0, 350], [.1, 395], [.26, 370]], v, { ...o, suave: .07 }); canta(M, t + .5, [[0, 360], [.2, 400], [.8, 345]], v, { ...o, suave: .12, longe: 1 }); },
  };
  function gota(M, t, v) { const f = sorte(380, 900); canta(M, t, [[0, f], [.05, f * sorte(1.3, 1.9)]], v, { lado: sorte(-.5, .5), longe: .1, suave: .006 }); }
  function estalo(M, t, v) {
    const c = M.c, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), d = sorte(.012, .05); s.buffer = M.ruido; f.type = 'bandpass'; f.frequency.value = sorte(900, 3400); f.Q.value = 1.4;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(M.cama); s.start(t, sorte(0, 6), d + .02);
  }
  function trovao(M, t, v) {
    const c = M.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), d = sorte(2.2, 3.6); s.buffer = M.ruido; s.playbackRate.value = .5; f.type = 'lowpass'; f.frequency.setValueAtTime(sorte(380, 700), t); f.frequency.exponentialRampToValueAtTime(70, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .05); g.gain.exponentialRampToValueAtTime(v * .35, t + d * .3); g.gain.exponentialRampToValueAtTime(v * .5, t + d * .45); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f).connect(g).connect(M.cama); s.start(t, sorte(0, 3), d);
  }
  /* ---- Flauta e assovio: melodia inventada na hora, numa escala que nunca desafina ---- */
  const ESCALA = [0, 2, 4, 7, 9, 12, 14, 16];
  function melodia() {
    const l = []; let i = 2 + sorte(0, 3) | 0;
    for (let k = 0, n = 6 + sorte(0, 4) | 0; k < n; k++) { l.push([ESCALA[i], k === n - 1 ? 1.9 : [.38, .55, .8, .55][sorte(0, 4) | 0]]); i = limita(i + [-2, -1, -1, 1, 1, 2][sorte(0, 6) | 0], 0, 7); }
    l[l.length - 1][0] = [0, 7, 12][sorte(0, 3) | 0];
    return l;
  }
  function flauta(M, t, v = .06, notas = melodia(), assovio = false) {
    const c = M.c, base = assovio ? 880 : 440, lado = sorte(-.35, .35);
    for (const [n, d] of notas) {
      const f = base * 2 ** (n / 12), g = c.createGain(), p = c.createStereoPanner(), e = c.createGain(), fim = t + d;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .09); g.gain.linearRampToValueAtTime(v * .75, t + d * .7); g.gain.linearRampToValueAtTime(0, fim + .12);
      const trem = c.createOscillator(), q = c.createGain(); trem.frequency.value = assovio ? 5.6 : 4.8; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(f * (assovio ? .012 : .006), t + d * .8); trem.connect(q); trem.start(t); trem.stop(fim + .15);
      for (const [h, a] of assovio ? [[1, 1]] : [[1, 1], [2, .22], [3, .07]]) { const o = c.createOscillator(), x = c.createGain(); x.gain.value = a; o.frequency.setValueAtTime(f * h * (assovio ? .94 : .985), t); o.frequency.exponentialRampToValueAtTime(f * h, t + .07); q.connect(o.frequency); o.connect(x).connect(g); o.start(t); o.stop(fim + .15); }
      // O sopro é o que faz parecer flauta, e não apito de computador.
      const s = c.createBufferSource(), b = c.createBiquadFilter(), x = c.createGain(); s.buffer = M.ruido; b.type = 'bandpass'; b.frequency.value = f * 2; b.Q.value = 2; x.gain.value = assovio ? .25 : .6; s.connect(b).connect(x).connect(g); s.start(t, sorte(0, 5), d + .15);
      p.pan.value = lado; e.gain.value = .9; g.connect(p); p.connect(M.musica); p.connect(e).connect(M.eco);
      t = fim + sorte(0, .06);
    }
    return t;
  }
  /* ---- Quem toca o quê, e quando ---- */
  // Recebe o lugar em números de 0 a 1 e agenda os próximos sons até "ate".
  function novaAgenda() { return { bicho: 1, gota: 0, fogo: 0, musica: 25, tarde: false }; }
  function agenda(M, A, ate, L) {
    // Mata calada é aviso: tem bicho grande por perto.
    if (L.calada) A.bicho = Math.max(A.bicho, ate + 1);
    while (A.bicho < ate) {
      const lista = L.noite ? ['grilo', 'grilo', 'grilo', 'grilo', 'sapo', 'coruja'] : L.manha ? ['sabia', 'bemtevi', 'canario', 'piu', 'sabia'] : ['piu', 'canario', 'bemtevi', 'rolinha', 'sabia', 'piu'];
      const longe = Math.random(), k = lista[sorte(0, lista.length) | 0];
      BICHOS[k](M, A.bicho, .075 * (1 - longe * .75), { lado: sorte(-.9, .9), longe: .25 + longe * .7 });
      A.bicho += L.noite ? sorte(1.6, 5) : L.manha ? sorte(1.4, 4.5) : sorte(3, 9);
    }
    // Perto da roda, a água cai das pás o tempo todo.
    while (A.gota < ate) { if (L.roda) gota(M, A.gota, .05 * L.roda); if (L.rio > .25) gota(M, A.gota, .03 * L.rio); A.gota += L.roda ? sorte(.05, .22) : sorte(.06, .5); }
    while (A.fogo < ate) { if (L.fogo > .1) estalo(M, A.fogo, .5 * L.fogo * Math.random()); A.fogo += sorte(.03, .45); }
    // Uma melodia no fim da tarde, sempre; no resto do dia, só de vez em quando.
    if (L.tarde && !A.tarde) A.musica = Math.min(A.musica, ate + 2);
    A.tarde = L.tarde;
    if (A.musica < ate) { if (L.fala || L.quieto) A.musica = ate + 6; else A.musica = flauta(M, A.musica, .038, melodia(), Math.random() < .35) + sorte(70, 150); }
  }
  let M = null, A = null, nivel = localStorage.getItem('ilhaNatureza') || 'normal';
  const VOLUME = { normal: .8, baixo: .38, desligado: 0 };
  function onde() {
    const h = hora(), dentro = !!(fila[0] && fila[0].dentro), f = LUGAR.fogueira;
    return { noite: h >= 19 || h < 4.8, manha: h >= 4.8 && h < 9, tarde: h >= 17.2 && h < 18.8, dentro, fala: !!quemFala, calada: naLuta() || !!(fila[0] && fila[0].B && fila[0].B.quieto), quieto: dentro,
      roda: S.roda ? limita(1 - Math.hypot(S.x - LUGAR.rodaE.x, S.y - LUGAR.rodaE.y) / 150) : 0,
      rio: limita(1 - Math.abs(S.x - rioX(S.y)) / 190, .06), mar: limita(1 - altura(S.x, S.y) / .5, .08), fogo: S.tem.fogueira && !quebrou('fogueira') ? limita(1 - Math.hypot(S.x - f.x, S.y - f.y) / 130) : 0 };
  }
  function passo() {
    if (!audio || audio.state !== 'running') return;
    if (!M || M.c !== audio) { M = monta(audio); A = novaAgenda(); for (const k of ['bicho', 'gota', 'fogo', 'musica']) A[k] += audio.currentTime; }
    const t = audio.currentTime, vai = (g, v, s = 1.2) => g.gain.setTargetAtTime(v, t, s), calado = document.hidden || !vozLigada || emIntro && !$('inicio').hidden, L = onde();
    vai(M.saida, calado ? 0 : VOLUME[nivel] * (L.dentro ? .4 : 1) * (L.fala ? .5 : 1), calado ? .1 : .35);
    vai(M.rio, L.rio * .5); vai(M.mar, L.mar * .42); vai(M.vento, flores ? 1 : Math.max(temporal.forca * 1.5, L.noite ? .3 : .42)); vai(M.chuva, temporal.forca * .5, .5);
    if (calado || nivel === 'desligado') { for (const k of ['bicho', 'gota', 'fogo']) A[k] = t + .5; return; }
    for (const k of ['bicho', 'gota', 'fogo', 'musica']) A[k] = Math.max(A[k], t);
    if (temporal.forca > .1) A.bicho = A.musica = t + 4; // na chuva os bichos se calam
    agenda(M, A, t + .6, L);
  }
  setInterval(passo, 250);
  return {
    trovao() { if (M && nivel !== 'desligado') trovao(M, audio.currentTime + sorte(.1, .5), 1.6); },
    nivel: () => nivel, muda() { nivel = { normal: 'baixo', baixo: 'desligado', desligado: 'normal' }[nivel]; localStorage.setItem('ilhaNatureza', nivel); passo(); },
    // Pro teste: monta a mesma mistura fora do jogo.
    ensaio(c, s, L) { const m = monta(c); m.saida.gain.value = VOLUME.normal; m.rio.gain.value = L.rio * .5; m.mar.gain.value = L.mar * .42; m.vento.gain.value = L.noite ? .3 : .42; const a = novaAgenda(); a.musica = L.musica ?? 999; for (let t = .5; t < s; t += .5) agenda(m, a, t, L); return m; },
    estado: () => M && { t: audio.currentTime, nivel, ...A },
  };
})();
