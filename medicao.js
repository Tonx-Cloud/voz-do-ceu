// Medição de uso com o Google Analytics 4: só no link oficial, sem login e sem nada que a pessoa escreva. O mesmo arquivo está no
// site, no LabirinTON 3D e na Voz do Céu; o Fim de tarde tem o dele, com a mesma chave: desligou em um, vale para os quatro.
// O tempo de jogo e a volta em outro dia o GA4 conta sozinho. Sem internet ou com o Google bloqueado, nada muda no jogo.
(function () {
  const ID = 'G-HS8BFKZ2H7', CHAVE = 'jogos-do-ton:medicao', { jogo, caminho } = document.currentScript.dataset, q = new URLSearchParams(location.search);
  // só a página principal; fora também robô de teste, moldura, live e filmagem
  const vale = location.hostname === 'tonx-cloud.github.io' && [caminho, caminho + 'index.html'].includes(location.pathname)
    && !navigator.webdriver && window.parent === window && !['live', 'vertical', 'assistir', 'video'].some(k => q.has(k));
  let ligada = true, parada = false, comecou = false, posto = false; try { ligada = localStorage.getItem(CHAVE) !== 'nao'; } catch (e) {}
  const ja = new Set(), avisos = [];

  // o biscoito vale para os quatro, para a mesma pessoa não virar quatro visitantes; apagar precisa repetir a pasta e o domínio
  const apaga = () => { for (const c of document.cookie.split(';')) { const n = c.split('=')[0].trim(); if (n === '_ga' || n === '_ga_' + ID.slice(2)) for (const d of ['', `;domain=${location.hostname}`, `;domain=.${location.hostname}`]) document.cookie = `${n}=;max-age=0;path=/${d}`; } };
  const semBusca = u => { try { const x = new URL(u); return x.origin + x.pathname; } catch (e) { return ''; } };
  const poe = () => { if (!ligada || posto) return; posto = true; const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(s); };
  function comeca() {
    window['ga-disable-' + ID] = !ligada || parada; if (!vale) return; if (!ligada) return apaga();
    if (!comecou) {
      comecou = true; window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
      gtag('js', new Date());
      gtag('config', ID, { jogo, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_path: '/', page_location: location.origin + location.pathname, page_referrer: semBusca(document.referrer) });
      addEventListener('load', poe); // depois de o jogo abrir
    }
    if (document.readyState === 'complete') poe();
  }
  const pinta = () => { for (const [texto, botao] of avisos) { texto.textContent = ligada ? 'Medimos o uso com o Google Analytics, sem pedir seu nome. ' : 'Medição de uso desligada nos jogos do Ton. '; botao.textContent = ligada ? 'Desligar' : 'Ligar'; botao.setAttribute('aria-label', (ligada ? 'Desligar' : 'Ligar') + ' a medição de uso'); } };
  const muda = liga => { ligada = liga; comeca(); pinta(); };

  window.Medicao = {
    ligada: () => ligada,
    // cada par nome e valor vai uma vez por abertura da página
    envia(nome, dados = {}) { const k = nome + JSON.stringify(dados); if (!vale || !ligada || parada || !comecou || ja.has(k)) return; ja.add(k); gtag('event', nome, { jogo, ...dados }); },
    pausa(sim) { if (parada !== !!sim) { parada = !!sim; comeca(); } }, // o jogo está jogando sozinho: nada sai
    // aviso com o botão de desligar; fora do link oficial não há o que avisar
    aviso(lugar) {
      if (!vale || !lugar) return; const texto = document.createElement('span'), botao = document.createElement('button'); botao.type = 'button';
      botao.onclick = () => { try { if (ligada) localStorage.setItem(CHAVE, 'nao'); else localStorage.removeItem(CHAVE); } catch (e) {} muda(!ligada); };
      lugar.append(texto, botao); lugar.hidden = false; avisos.push([texto, botao]); pinta();
    },
  };
  addEventListener('storage', e => { if (e.key === CHAVE) muda(e.newValue !== 'nao'); }); // desligou em outra aba
  comeca();
})();
