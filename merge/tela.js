// Tela do minigame de juntar. Precisa de sprites.js, arvore/dados.js, arvore/artes.js e regras.js.
// abreMerge(elemento, estado, opções) devolve { estado, fecha, sozinho, nivel }. Ver LEIA.md.
const abreMerge = (() => {
  const M = MERGE, CORES = ['#ffd45c', '#58e0e8', '#a5d86a'];
  const ESTILO = `
.mg{position:relative;width:100%;height:100%;overflow:hidden;background:#14323c;color:#fdf6e0;font:16px/1.2 Verdana,"DejaVu Sans",Geneva,sans-serif;display:grid;gap:6px;padding:6px;grid-template:auto auto minmax(0,1fr) auto auto/minmax(0,1fr);grid-template-areas:"topo" "pedidos" "mesa" "geradores" "ele";user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.mg *{box-sizing:border-box;margin:0}.mg [hidden]{display:none!important}
.mg button{font:inherit;color:inherit;border:0;padding:0;cursor:pointer;touch-action:manipulation}
.mg img{image-rendering:pixelated;display:block;pointer-events:none;width:auto;height:auto;object-fit:contain}
.mg .px{clip-path:polygon(0 4px,4px 4px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 4px) calc(100% - 4px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 4px),0 calc(100% - 4px))}
.mg button:focus-visible{outline:3px solid #ffd45c;outline-offset:-5px}
.mg-topo{grid-area:topo;display:flex;align-items:center;gap:6px}
.mg-folego{flex:1;display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center;font-weight:bold}.mg-barra{height:14px;background:#0b2129}.mg-barra i{display:block;height:100%;background:#8cc152;transition:width .25s}.mg-pouco .mg-barra i{background:#ff6b4a}
.mg-topo button{width:46px;height:44px;background:#1f4955;display:grid;place-items:center;flex:none}.mg-topo img{width:28px;height:28px}.mg-mudo img{opacity:.35}
.mg-pedidos{grid-area:pedidos;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;min-height:62px}
.mg-pedido{background:#fdf6e0;height:62px;display:flex;align-items:center;justify-content:center;gap:6px;position:relative;border-bottom:6px solid var(--cor)!important}
.mg-pedido>img:first-child{width:48px;height:48px}.mg-pedido .mg-premio{width:28px;height:28px}.mg-pedido.mg-pronto{background:#ffd45c;animation:mgChama .7s infinite alternate}
@keyframes mgChama{to{background:#fff3b8}}
.mg-meio{grid-area:mesa;display:grid;place-items:center;min-height:0;min-width:0}
.mg-mesa{display:grid;gap:3px;grid-template-columns:repeat(var(--col),var(--casa));grid-auto-rows:var(--casa);touch-action:none}
.mg-casa{background:#1f4955;display:grid;place-items:center;width:100%;height:100%;touch-action:none!important}
.mg-casa.mg-tem{background:#fdf6e0;box-shadow:inset 0 -4px 0 var(--cor)}.mg-casa.mg-sel{background:#ffd45c}.mg-casa.mg-par{box-shadow:inset 0 0 0 4px #ffd45c}.mg-casa.mg-alvo{background:#8cc152}
.mg-casa.mg-indo img{opacity:.25}
.mg-geradores{grid-area:geradores;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px}
.mg-gera{height:58px;background:#1f4955!important;border-bottom:6px solid var(--cor)!important;display:flex;align-items:center;justify-content:center;gap:8px;font-size:26px!important;font-weight:bold!important}.mg-gera img{width:42px;height:42px}.mg-gera:active{filter:brightness(1.3)}.mg-gera:disabled{opacity:.4;cursor:default}
.mg-ele{grid-area:ele;display:flex;align-items:center;gap:8px;min-height:56px}.mg-ele canvas{width:56px;height:56px;image-rendering:pixelated;flex:none;background:#86b957}
.mg-fala{flex:1;min-width:0;overflow-wrap:anywhere}.mg-auto{min-height:52px;width:112px;flex:none;background:#fdf6e0!important;color:#261820!important;font-weight:bold!important}.mg-auto[aria-pressed=true]{background:#ff6b4a!important}
.mg-solto{position:absolute;left:0;top:0;pointer-events:none;z-index:3}.mg-mao{position:absolute;left:0;top:0;width:36px;height:36px;z-index:4;pointer-events:none}
.mg-cisco{position:absolute;left:0;top:0;width:8px;height:8px;z-index:3;pointer-events:none}
.mg-painel{position:absolute;inset:0;z-index:5;background:rgba(10,25,30,.82);display:grid;place-items:center;padding:12px}
.mg-cartao{width:min(400px,100%);max-height:100%;display:flex;flex-direction:column;gap:10px;background:#fdf6e0;color:#261820;padding:16px}
.mg-cartao h2{font-size:24px;line-height:1.1;text-align:center}.mg-cartao ul{list-style:none;padding:0;display:grid;gap:6px;overflow-y:auto;min-height:0}
.mg-cartao li{display:flex;align-items:center;gap:10px;background:#dcebc0;padding:6px 10px;min-height:48px;font-weight:bold}.mg-cartao li span:first-child{display:flex;flex-wrap:wrap;gap:4px;flex:none;max-width:170px}.mg-cartao li img{width:36px;height:36px}
.mg-ok{min-height:52px;flex:none;background:#ffd45c!important;font-weight:bold!important}
.mg-fichas{display:grid;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));gap:6px;overflow-y:auto;min-height:60px}.mg-fichas button{height:56px;background:#dcebc0;display:grid;place-items:center}.mg-fichas button[aria-pressed=true]{background:#ffd45c}.mg-fichas img{width:48px;height:48px}
.mg.mg-deitado{grid-template:auto auto auto minmax(0,1fr)/auto minmax(0,1fr);grid-template-areas:"mesa topo" "mesa pedidos" "mesa geradores" "mesa ele";gap:8px 12px}
.mg-deitado .mg-cartao{width:min(620px,100%)}.mg-deitado .mg-premios{grid-template-columns:1fr 1fr}
.mg-parado .mg-pedido.mg-pronto{animation:none}.mg-parado .mg-barra i{transition:none}`;

  const cria = (t, c, ...f) => { const e = document.createElement(t); if (c) e.className = c; if (t === 'button') e.type = 'button'; e.append(...f); return e; };
  const urls = {};
  const foto = (c, chave) => { const i = new Image(); i.src = urls[chave] || (urls[chave] = c.toDataURL()); i.alt = ''; i.draggable = false; i.dataset.w = c.width; return i; };
  const fotoItem = k => foto(ARTES[k], 'a-' + k), icone = k => foto(ICONES[k], 'i-' + k);
  const PREMIO = { material: 'madeira', animo: 'coracao', desconto: 'madeira', dura: 'machado', ficha: 'livro' };
  const DIZ_PREMIO = { material: 'um punhado de material', animo: 'ânimo', desconto: 'desconto na próxima receita', dura: 'ferramenta que dura mais', ficha: 'ficha nova' };
  const maiusc = x => x[0].toUpperCase() + x.slice(1);

  return function abreMerge(elemento, estado, op = {}) {
    const calmo = matchMedia('(prefers-reduced-motion:reduce)');
    if (!document.getElementById('mgEstilo')) { const s = cria('style'); s.id = 'mgEstilo'; s.textContent = ESTILO; document.head.append(s); }
    let e, sel = -1, auto = false, relogio = 0, arrasto = null, pose = 'parado', quadro = 0, poseAte = 0, som = op.som !== false, audio = op.audio || null, vivo = true;
    const guardado = estado && estado.progresso;
    const opcoesNovo = p => ({ progresso: p, dia: op.dia || 0 });
    e = M.serve(estado) ? estado : M.novo(op.nivel || 1, opcoesNovo(guardado || undefined));

    const raiz = cria('div', 'mg'), topo = cria('div', 'mg-topo'), folego = cria('div', 'mg-folego'), folegoN = cria('span'), barra = cria('i');
    folego.append(folegoN, cria('div', 'mg-barra px', barra));
    const bFichas = cria('button', 'px', icone('livro')), bSom = cria('button', 'px', icone('som')), bFecha = cria('button', 'px', icone('fechar'));
    bFichas.setAttribute('aria-label', 'Minhas fichas'); bSom.setAttribute('aria-label', 'Som'); bFecha.setAttribute('aria-label', 'Fechar'); bFecha.hidden = !op.aoFechar;
    topo.append(folego, bFichas, bSom, bFecha);
    const pedidos = cria('div', 'mg-pedidos'), mesa = cria('div', 'mg-mesa'), meio = cria('div', 'mg-meio', mesa), geradores = cria('div', 'mg-geradores');
    const rosto = cria('canvas', 'px'), fala = cria('p', 'mg-fala'), bAuto = cria('button', 'mg-auto px'), ele = cria('div', 'mg-ele', rosto, fala, bAuto);
    rosto.width = rosto.height = 28; fala.setAttribute('aria-live', 'polite');
    const painel = cria('div', 'mg-painel'); painel.hidden = true;
    const casas = e.casas.map((_, i) => { const b = cria('button', 'mg-casa px'); b.dataset.i = i; mesa.append(b); return b; });
    raiz.append(topo, pedidos, meio, geradores, ele, painel); elemento.replaceChildren(raiz);

    /* Som */
    const bip = (...ns) => {
      if (!som) return;
      try { audio = audio || new AudioContext(); if (audio.state === 'suspended') audio.resume(); } catch { return; } // aparelho sem áudio joga mudo
      for (const [f, q = 0, d = .1, tipo = 'square', v = .05] of ns) {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + q;
        o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d + .02);
      }
    };
    const ESCADA = [523, 587, 659, 784, 880, 1047];
    const SONS = {
      gera: () => bip([330, 0, .05, 'triangle', .1], [440, .04, .06, 'triangle', .08]), erro: () => bip([170, 0, .09, 'triangle', .12], [130, .1, .14, 'triangle', .12]), pega: () => bip([600, 0, .04, 'sine', .06]),
      junta: n => { const f = ESCADA[Math.min(n, 5)]; bip([f / 2, 0, .07, 'triangle', .13], [f, .05, .1], [f * 1.5, .12, .16, 'sine', .09]); },
      entrega: () => bip([659, 0, .08], [784, .08, .08], [1047, .16, .22]), fim: () => bip([523], [659, .1], [784, .2], [1047, .32, .35]), cansou: () => bip([392, 0, .15, 'triangle', .1], [330, .15, .25, 'triangle', .1]),
    };

    /* Desenho */
    const corDe = k => { const l = M.linhaDe(e, k); return CORES[e.correntes.indexOf(l)] || CORES[0]; };
    const diz = (t, p, tempo = 1600) => { fala.textContent = t; if (p) { pose = p; poseAte = performance.now() + tempo; } };
    // Cada pedido fica no seu lugar: só a vaga entregue troca.
    let vagas = [];
    function arrumaVagas() {
      const v = M.visiveis(e), novas = v.filter(i => !vagas.includes(i));
      vagas = [0, 1, 2].map(n => v.includes(vagas[n]) ? vagas[n] : novas.shift()).filter(i => i !== undefined);
      return vagas;
    }
    function pinta() {
      e.casas.forEach((k, i) => {
        const b = casas[i];
        if (b.dataset.k !== (k || '')) { b.dataset.k = k || ''; b.replaceChildren(...(k ? [fotoItem(k)] : [])); if (k) tamanho(b.firstChild); }
        b.className = 'mg-casa px' + (k ? ' mg-tem' : '') + (i === sel ? ' mg-sel' : sel >= 0 && k && k === e.casas[sel] ? ' mg-par' : '');
        b.style.setProperty('--cor', k ? corDe(k) : ''); b.setAttribute('aria-label', k ? M.nome(k) : 'vazio');
      });
      pedidos.replaceChildren(...arrumaVagas().map(i => {
        const p = e.pedidos[i], b = cria('button', 'mg-pedido px' + (e.casas.includes(p.k) ? ' mg-pronto' : ''), fotoItem(p.k)), ganha = p.premio !== 'ficha' || !e.progresso.fichas.includes(p.k);
        if (ganha) { const s = icone(PREMIO[p.premio]); s.className = 'mg-premio'; b.append(s); }
        b.dataset.p = i; b.style.setProperty('--cor', corDe(p.k)); b.setAttribute('aria-label', `Pedido: ${M.nome(p.k)}${ganha ? '. Vale ' + DIZ_PREMIO[p.premio] : ''}`);
        b.onclick = () => { paraAuto(); tocaPedido(i); };
        return b;
      }));
      const cheio = !e.casas.includes(null);
      [...geradores.children].forEach(b => b.disabled = !!e.fim || cheio || e.folego <= 0);
      folegoN.textContent = `Fôlego ${e.folego}`; barra.style.width = e.folego / e.folegoMax * 100 + '%'; folego.classList.toggle('mg-pouco', e.folego < e.folegoMax * .2);
      bAuto.textContent = auto ? 'Assumir' : 'Deixa ele jogar'; bAuto.setAttribute('aria-pressed', auto); bSom.classList.toggle('mg-mudo', !som); bSom.setAttribute('aria-pressed', som);
    }
    function pintaGeradores() {
      geradores.replaceChildren(...e.correntes.map((l, i) => {
        const b = cria('button', 'mg-gera px', fotoItem(l.itens[0]), '+'); b.style.setProperty('--cor', CORES[i]); b.setAttribute('aria-label', `Pegar ${M.nome(l.itens[0])}`);
        b.onclick = () => { paraAuto(); sel = -1; age({ t: 'gera', i }); }; return b;
      }));
    }
    // Pixel inteiro: a arte cresce 1x, 2x, 3x, nunca pela metade.
    let casa = 50;
    const tamanho = i => { const w = +i.dataset.w; i.style.width = i.style.height = Math.max(1, Math.floor((casa - 6) / w)) * w + 'px'; };
    function mede() {
      const deitado = raiz.clientWidth > raiz.clientHeight, col = deitado ? 6 : 5, lin = M.CASAS / col;
      raiz.classList.toggle('mg-deitado', deitado);
      const larg = deitado ? raiz.clientWidth * .52 : raiz.clientWidth - 12, alt = deitado ? raiz.clientHeight - 12 : meio.clientHeight;
      casa = Math.max(44, Math.min(84, Math.floor(Math.min((larg - (col - 1) * 3) / col, (alt - (lin - 1) * 3) / lin))));
      mesa.style.setProperty('--col', col); mesa.style.setProperty('--casa', casa + 'px');
      mesa.querySelectorAll('img').forEach(tamanho);
    }

    /* Efeitos */
    const centro = el => { const a = el.getBoundingClientRect(), b = raiz.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2]; };
    function voa(k, de, para, ms) {
      if (calmo.matches) return;
      const i = fotoItem(k), [x, y] = centro(de), [u, v] = centro(para); i.className = 'mg-solto'; tamanho(i); raiz.append(i);
      const m = parseFloat(i.style.width) / 2;
      i.animate([{ transform: `translate(${x - m}px,${y - m}px)` }, { transform: `translate(${(x + u) / 2 - m}px,${Math.min(y, v) - 24 - m}px) scale(1.15)` }, { transform: `translate(${u - m}px,${v - m}px)` }], { duration: ms, easing: 'ease-in-out' });
      setTimeout(() => i.remove(), ms); // e não onfinish: em aba escondida a animação congela e a peça ficaria solta na tela
    }
    function ciscos(el, cor, n) {
      if (calmo.matches) return;
      const [x, y] = centro(el);
      for (let j = 0; j < n; j++) {
        const c = cria('i', 'mg-cisco'), a = j / n * Math.PI * 2 + Math.random() * .5, d = casa * (.55 + Math.random() * .45); c.style.background = [cor, '#fdf6e0', '#ff6b4a'][j % 3]; raiz.append(c);
        c.animate([{ transform: `translate(${x - 4}px,${y - 4}px)` }, { transform: `translate(${x - 4 + Math.cos(a) * d}px,${y - 4 + Math.sin(a) * d}px) scale(.3)` }], { duration: 420, easing: 'cubic-bezier(.1,.8,.4,1)' }); setTimeout(() => c.remove(), 420);
      }
    }
    const mexe = (el, quadros, ms) => { if (el && !calmo.matches) el.animate(quadros, { duration: ms, easing: 'ease-out' }); };
    const treme = el => mexe(el, [0, -5, 5, -4, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), 260);

    /* Uma jogada, de quem quer que seja */
    function age(j) {
      const de = j.t === 'entrega' ? pedidos.querySelector(`[data-p="${j.i}"]`) : null;
      const r = M.faz(e, j);
      if (!r) { SONS.erro(); if (j.t === 'gera' && !e.casas.includes(null)) diz('Não cabe mais nada!', 'pensar'); return; }
      sel = -1;
      if (r.t === 'erro') { treme(casas[r.de]); treme(casas[r.para]); SONS.erro(); diz('Não colou. Era um teste.', 'vergonha'); return pinta(); }
      if (r.t === 'entrega') { voa(r.k, casas[r.casa], de, 260); ciscos(de, '#ffd45c', 10); SONS.entrega(); }
      pinta();
      if (r.t === 'gera') { voa(r.k, geradores.children[r.i], casas[r.para], 200); mexe(casas[r.para].firstChild, [{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: .55 }, { transform: 'scale(1)' }], 330); SONS.gera(); }
      if (r.t === 'junta') {
        const b = casas[r.para];
        mexe(b.firstChild || b, [{ transform: 'scale(.4,.4)' }, { transform: 'scale(1.35,1.15)', offset: .4 }, { transform: 'scale(.92,1.08)', offset: .7 }, { transform: 'scale(1)' }], 340);
        mexe(b, [{ filter: 'brightness(2)' }, { filter: 'brightness(1)' }], 260); ciscos(b, corDe(r.k), r.vira ? 8 + M.altura(e, r.vira) * 2 : 14); SONS.junta(M.altura(e, r.vira || r.k));
        diz(r.vira ? `${maiusc(M.nome(r.vira))}!` : 'Virou fôlego!', M.altura(e, r.vira || r.k) > 1 ? 'feliz' : 0, 900);
      }
      if (r.t === 'entrega') diz('Mas serve!', 'feliz', 1100);
      if (op.aoMudar) op.aoMudar(e);
      if (e.fim) { limpa(); relogio = setTimeout(mostraFim, 750); }
    }
    function tocaPedido(i) {
      const p = e.pedidos[i]; if (e.fim) return;
      if (e.casas.includes(p.k)) return age({ t: 'entrega', i });
      const l = M.linhaDe(e, p.k), antes = l.itens[l.itens.indexOf(p.k) - 1];
      diz(`${maiusc(M.nome(p.k))}: junta 2 de ${M.nome(antes)}`, 'pensar'); mexe(geradores.children[e.correntes.indexOf(l)], [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], 400);
    }
    function tocaCasa(i) {
      const k = e.casas[i]; if (e.fim) return;
      if (sel < 0 || sel === i) { sel = k && sel !== i ? i : -1; if (sel >= 0) { SONS.pega(); diz(maiusc(M.nome(k))); } return pinta(); }
      if (!k) { M.move(e, sel, i); sel = -1; SONS.pega(); if (op.aoMudar) op.aoMudar(e); return pinta(); }
      if (k === e.casas[sel]) return age({ t: 'junta', de: sel, para: i });
      sel = i; SONS.pega(); diz(maiusc(M.nome(k))); pinta();
    }

    /* Dedo e mouse: arrastar ou tocar */
    const embaixo = ev => { const a = document.elementFromPoint(ev.clientX, ev.clientY); return a && raiz.contains(a) ? a.closest('.mg-casa,.mg-pedido') : null; };
    function largaArrasto() { if (!arrasto) return; if (arrasto.fantasma) arrasto.fantasma.remove(); casas[arrasto.de].classList.remove('mg-indo'); raiz.querySelectorAll('.mg-alvo').forEach(x => x.classList.remove('mg-alvo')); arrasto = null; }
    mesa.addEventListener('pointerdown', ev => {
      const b = ev.target.closest('.mg-casa'); if (!b || arrasto || ev.button) return;
      paraAuto(); arrasto = { id: ev.pointerId, de: +b.dataset.i, x: ev.clientX, y: ev.clientY }; mesa.setPointerCapture(ev.pointerId);
    });
    mesa.addEventListener('pointermove', ev => {
      if (!arrasto || arrasto.id !== ev.pointerId || !e.casas[arrasto.de] || e.fim) return;
      if (!arrasto.fantasma) {
        if (Math.hypot(ev.clientX - arrasto.x, ev.clientY - arrasto.y) < 8) return;
        sel = arrasto.de; pinta(); arrasto.fantasma = fotoItem(e.casas[arrasto.de]); arrasto.fantasma.className = 'mg-solto'; tamanho(arrasto.fantasma); raiz.append(arrasto.fantasma); casas[arrasto.de].classList.add('mg-indo'); SONS.pega(); diz(maiusc(M.nome(e.casas[arrasto.de])));
      }
      const q = raiz.getBoundingClientRect(), m = parseFloat(arrasto.fantasma.style.width) / 2;
      arrasto.fantasma.style.transform = `translate(${ev.clientX - q.left - m}px,${ev.clientY - q.top - m}px) scale(1.2)`;
      raiz.querySelectorAll('.mg-alvo').forEach(x => x.classList.remove('mg-alvo'));
      const b = embaixo(ev); if (b && b.dataset.i && +b.dataset.i !== arrasto.de && b.dataset.k === e.casas[arrasto.de]) b.classList.add('mg-alvo');
    });
    mesa.addEventListener('pointerup', ev => {
      if (!arrasto || arrasto.id !== ev.pointerId) return;
      const { de, fantasma } = arrasto, b = fantasma && embaixo(ev); largaArrasto();
      if (!fantasma) return tocaCasa(de);
      sel = -1;
      if (b && b.dataset.p) { const i = +b.dataset.p; return M.visiveis(e).includes(i) && e.pedidos[i].k === e.casas[de] ? age({ t: 'entrega', i }) : age({ t: 'erro', de, para: de }); }
      const para = b ? +b.dataset.i : de;
      if (para === de) return pinta();
      if (!e.casas[para]) { M.move(e, de, para); if (op.aoMudar) op.aoMudar(e); return pinta(); }
      age(e.casas[para] === e.casas[de] ? { t: 'junta', de, para } : { t: 'erro', de, para });
    });
    mesa.addEventListener('pointercancel', () => { largaArrasto(); sel = -1; pinta(); });
    // Teclado: o clique sem dedo chega com detail 0.
    mesa.addEventListener('click', ev => { const b = ev.target.closest('.mg-casa'); if (b && ev.detail === 0) { paraAuto(); tocaCasa(+b.dataset.i); } });

    /* Ele joga sozinho */
    const mao = foto(desenho(14, 14, ({ r }) => { r(4, 1, 2, 8, '#f2bb8b'); r(6, 5, 6, 6, '#dd9c6c'); r(2, 7, 4, 3, '#dd9c6c'); r(4, 10, 7, 2, '#dd9c6c'); r(8, 5, 1, 3, '#b87650'); r(10, 5, 1, 3, '#b87650'); }), 'mao'); mao.className = 'mg-mao'; mao.hidden = true; raiz.append(mao);
    function limpa() { clearTimeout(relogio); mao.hidden = true; }
    function paraAuto() { if (auto) ligaAuto(false); }
    function ligaAuto(v) { limpa(); if (!v) sel = -1; auto = v; largaArrasto(); pinta(); if (op.aoTrocarAuto) op.aoTrocarAuto(auto); if (e.fim) return mostraFim(); if (auto) { diz('Deixa comigo.', 'falar'); relogio = setTimeout(passo, 700); } }
    function passo() {
      if (!vivo || !auto) return;
      const j = M.pensa(e); if (!j) return e.fim ? mostraFim() : pinta();
      const de = j.t === 'gera' ? geradores.children[j.i] : j.t === 'entrega' ? casas[e.casas.indexOf(e.pedidos[j.i].k)] : casas[j.de];
      const para = j.t === 'gera' ? de : j.t === 'entrega' ? pedidos.querySelector(`[data-p="${j.i}"]`) : casas[j.para];
      const total = M.RITMO[j.t], vai = j.t === 'gera' ? 160 : 420;
      if (j.t !== 'gera') { sel = j.t === 'entrega' ? e.casas.indexOf(e.pedidos[j.i].k) : j.de; pinta(); }
      if (!calmo.matches) {
        const [x, y] = centro(de), [u, v] = centro(j.t === 'entrega' ? pedidos.querySelector(`[data-p="${j.i}"]`) : para); mao.hidden = false; mao.style.transform = `translate(${u - 6}px,${v - 2}px)`;
        mao.animate([{ transform: `translate(${x - 6}px,${y - 2}px)` }, { transform: `translate(${u - 6}px,${v - 2}px)` }], { duration: vai, easing: 'ease-in-out' });
      }
      relogio = setTimeout(() => { age(j); if (!e.fim) relogio = setTimeout(passo, total - vai); }, vai);
    }

    /* Fim e fichas */
    function mostraFim() {
      if (!vivo || !e.fim || e.pago) return;
      const r = M.recompensas(e), li = (fs, t) => cria('li', 'px', cria('span', '', ...fs), cria('span', '', t)), lista = cria('ul', 'mg-premios'), fichas = r.filter(x => x.t === 'ficha');
      for (const x of r) {
        if (x.t === 'material') for (const k in x.itens) lista.append(li([icone(k)], `+${x.itens[k]} de ${M.nome(k)}`));
        if (x.t === 'animo') lista.append(li([icone('coracao')], 'Mais ânimo'));
        if (x.t === 'desconto') lista.append(li([icone('madeira')], 'Próxima receita mais barata'));
        if (x.t === 'dura') lista.append(li([icone('machado')], 'Próxima ferramenta dura mais'));
        if (x.t === 'enfeite') lista.append(li([fotoItem(x.k)], `Enfeite: ${M.nome(x.k)}`));
      }
      if (fichas.length) lista.append(li(fichas.slice(0, 4).map(x => fotoItem(x.k)), fichas.length > 1 ? `${fichas.length} fichas novas` : 'Ficha nova'));
      if (!r.length) lista.append(li([icone('rosto')], 'Foi treino'));
      const ok = cria('button', 'mg-ok px', r.length ? 'Pegar' : 'Tá bom');
      ok.onclick = () => {
        limpa(); const ganhos = M.recolhe(e); painel.hidden = true; SONS.pega();
        if (op.aoGanhar) op.aoGanhar(ganhos, e);
        if (op.aoMudar) op.aoMudar(e);
        if (op.denovo) comeca(M.novo(op.nivel || 1, opcoesNovo(e.progresso))); else if (op.aoFechar) { api.fecha(); op.aoFechar(e); }
      };
      painel.replaceChildren(cria('div', 'mg-cartao px', cria('h2', '', e.fim === 'tudo' ? 'Fechou a mesa!' : 'Acabou o fôlego'), lista, ok)); painel.hidden = false; ok.focus({ preventScroll: true });
      (e.fim === 'tudo' ? SONS.fim : SONS.cansou)(); diz('', e.fim === 'tudo' ? 'feliz' : 'vergonha', 5000);
      if (auto) { clearTimeout(relogio); relogio = setTimeout(() => ok.click(), 4500); }
    }
    function mostraFichas() {
      paraAuto(); if (!painel.hidden) return;
      const f = e.progresso.fichas, txt = cria('p', '', f.length ? 'Toca numa ficha.' : 'Cada pedido novo entregue vira ficha.'), g = cria('div', 'mg-fichas'), ok = cria('button', 'mg-ok px', 'Voltar');
      f.forEach(k => { const b = cria('button', 'px', fotoItem(k)); b.setAttribute('aria-label', M.nome(k)); b.onclick = () => { g.querySelectorAll('[aria-pressed]').forEach(x => x.removeAttribute('aria-pressed')); b.setAttribute('aria-pressed', true); txt.textContent = `${maiusc(M.nome(k))}. ${(ARVORE[k] || {}).como || ''}`; }; g.append(b); });
      ok.onclick = () => { painel.hidden = true; }; painel.replaceChildren(cria('div', 'mg-cartao px', cria('h2', '', f.length ? `Fichas: ${f.length}` : 'Fichas'), txt, g, ok)); painel.hidden = false;
    }

    bAuto.onclick = () => ligaAuto(!auto); bFichas.onclick = mostraFichas;
    bSom.onclick = () => { som = !som; pinta(); SONS.pega(); };
    bFecha.onclick = () => { api.fecha(); op.aoFechar(e); };
    const rostoG = rosto.getContext('2d');
    const bate = setInterval(() => {
      if (performance.now() > poseAte) pose = 'parado';
      quadro++; const q = calmo.matches ? 0 : (quadro >> (POSES[pose].v > 4 ? 0 : 2)) % POSES[pose].q;
      rostoG.clearRect(0, 0, 28, 28); rostoG.drawImage(quadroHeroi(pose, q, 'baixo', !!op.vestido, null), 14, 6, 28, 28, 0, 0, 28, 28);
    }, 140);
    const olho = new ResizeObserver(() => { largaArrasto(); mede(); }); olho.observe(raiz);
    function comeca(novo) { limpa(); e = novo; api.estado = e; sel = -1; vagas = []; painel.hidden = true; pintaGeradores(); pinta(); mede(); diz(auto ? 'Mais uma!' : 'Junta dois iguais.'); if (op.aoMudar) op.aoMudar(e); if (e.fim) mostraFim(); else if (auto) relogio = setTimeout(passo, 900); }
    const api = {
      estado: e, sozinho: ligaAuto,
      nivel(n) { op.nivel = n; comeca(M.novo(n, opcoesNovo(e.progresso))); },
      dia(d) { op.dia = d; },
      fecha() { vivo = false; limpa(); clearInterval(bate); olho.disconnect(); if (audio && !op.audio) audio.close(); raiz.remove(); },
    };
    comeca(e); if (op.sozinho) ligaAuto(true);
    return api;
  };
})();
