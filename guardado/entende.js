// Transforma a frase do jogador em ordens. Funciona por palavra-chave, sem internet.
const semAcento = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[!?"']/g, ' ').replace(/\s+/g, ' ').trim();

const NUMEROS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, meia: 6, sete: 7, oito: 8, nove: 9, dez: 10, doze: 12, quinze: 15, vinte: 20, trinta: 30, cinquenta: 50, cem: 100 };
const ORDINAIS = { primeir: 1, segund: 2, terceir: 3, quart: 4, quint: 5, sext: 6, setim: 7, oitav: 8 };

const RECURSOS = [
  ['fruta', /\b(frut\w*|amoras?|morangos?|comida|alimentos?)\b/],
  ['madeira', /\b(madeiras?|galhos?|lenha|troncos?|arvores?|gravetos?)\b/],
  ['minerio', /\b(minerios?|ferro)\b/],
  ['pedra', /\b(pedr\w*|rochas?)\b/],
  ['fibra', /\b(fibras?|capim|mato|folhas?|palha|cipos?)\b/],
];
const CONSTRUIVEIS = [
  ['machadoF', /\bmachad\w* (de|do) ferro\b/],
  ['picaretaF', /\bpicaret\w* (de|do) ferro\b/],
  ['bancada', /\b(bancada|estacao|mesa|oficina)\b/],
  ['machado', /\bmachad\w*\b/],
  ['picareta', /\bpicaret\w*\b/],
  ['assado', /\b(assad\w*|assar?|cozinh\w*)\b/],
  ['fogueira', /\b(fogueira|fogo)\b/],
  ['cabana', /\b(cabana|casa|abrigo)\b/],
  ['fornalha', /\b(fornalha|forno)\b/],
  ['barra', /\b(barras?|lingotes?)\b/],
  ['horta', /\bhorta\b/],
  ['roupa', /\b(roupas?|camisa|vestir|veste|vista)\b/],
];

function numeroDe(t) {
  const d = t.match(/\d+/);
  if (d) return Math.min(+d[0], 999);
  for (const p of t.replace(/\bum pouco\b/g, '').split(' ')) if (NUMEROS[p]) return NUMEROS[p];
  return null;
}

// "2", "dois", "opção 2", "a segunda", "quero o número dois" -> 2
function escolhaDe(frase) {
  const t = semAcento(frase).replace(/[.,]/g, ' ').trim()
    .replace(/^(eu )?(quero|escolho|vai|pode ser|faz|vamos)( de| com)? /, '').replace(/^(a|o) /, '').replace(/^(opcao|numero|alternativa) /, '').trim();
  if (/^(sim|pode|bora|isso|claro|faz isso|sugestao|(faz|segue) a sugestao)$/.test(t) || /^pode ser$/.test(semAcento(frase))) return 1;
  if (/^\d$/.test(t)) return +t;
  if (NUMEROS[t] && NUMEROS[t] < 10) return NUMEROS[t];
  const o = t.replace(/ (opcao|alternativa)$/, '').match(/^(\w+)[oa]$/);
  return (o && ORDINAIS[o[1]]) || null;
}

function entendeTrecho(t) {
  const pergunta = /\b(cade|onde|qual|quanto|quantos|quantas|quem|o que|como)\b/.test(t);
  if (/^(para|pare|parar|chega|cancela\w*|espera|calma)( (ai|tudo|com|de|agora|ja|um)\b.*)?$|^pode parar/.test(t)) return { t: 'parar' };
  if (/nao se preocup|fica tranquil|vai dar certo/.test(t)) return { fala: 'Tá bom, voz do céu. Confio em você.' };
  if (/^nao\b/.test(t) && !/nao sei/.test(t)) return { t: 'parar' };
  if (/^(volta|voltar|menu)$/.test(t)) return { t: 'menu', m: 'raiz' };

  const semMotivo = t.replace(/\b(pra|para|pro)( (voce|vc|gente|nos|eu))? (fazer|montar|construir|criar|comprar)\b.*/, '').trim();
  if (semMotivo && semMotivo !== t) { const a = entendeTrecho(semMotivo); if (a) return a; }

  if (/suger|sugest|o que falta|proxim[oa] (tarefa|passo)/.test(t)) return { t: 'sugestao' };
  if (/ajuda|comandos|opcoes|repete|nao sei|o que (eu )?(posso|devo|falo|faco)/.test(t)) return { t: 'ajuda' };
  if (/missao|objetivo/.test(t)) return { t: 'missao' };
  if (/o que (voce|vc|ce|tu) (ja )?(tem|conseguiu|pegou)|inventario|mochila|\bquant[oa]s?\b/.test(t)) return { t: 'inventario' };
  if (/quem (e|eh) voce|(seu|teu) nome$/.test(t)) return { t: 'nome' };
  if (/quem (sou|eu)|onde (voce|vc|a gente|eu)/.test(t)) return { fala: 'Só sei que estou numa ilha, de tanguinha, e que uma voz do céu fala comigo.' };
  if (/como (voce|vc|ce|que voce) (ta|esta)|tudo bem|estas? bem|(ta|esta) com (fome|sono)/.test(t)) return { t: 'estado' };

  if (/\b(dinheiro|moedas?|grana|reais|real)\b/.test(t) && !pergunta) return { t: 'dinheiro', n: numeroDe(t) };
  if (/\bexplor\w*\b|\bconhec\w* (a ilha|o mapa)/.test(t)) return { t: 'explorar' };
  const construivel = CONSTRUIVEIS.find(([, re]) => re.test(t));
  if (/\b(aprend\w*|estud\w*|desbloque\w*)\b/.test(t)) return construivel ? { t: 'aprender', k: construivel[0] } : { t: 'menu', m: 'aprender' };
  const montar = /\b(faz\w*|faca|mont\w*|constro\w*|constru\w*|cri\w*)\b/.test(t);
  if (/\b(plant\w*|reg\w+|aduba\w*)\b/.test(t) || (/\bhorta\b/.test(t) && !montar)) return { t: 'horta' };
  if (!pergunta && construivel) return { t: 'fazer', k: construivel[0], n: numeroDe(t) || 1 };
  if (/ferramentas?/.test(t) || /^(craft\w*|constru\w*|constro\w*|fabric\w*)$/.test(t)) return { t: 'menu', m: 'craftar' };
  if (/recursos?|^(coleta\w*|colhe\w*|pega\w*)$/.test(t)) return { t: 'menu', m: 'coletar' };
  if (/\b(come|comer|coma|almoca|lancha|se alimenta)\b/.test(t)) return { t: 'comer' };
  if (/\b(dorme|dormir|durma|descans\w*|cochila\w*|deita)\b/.test(t)) return { t: 'dormir' };
  if (!pergunta) for (const [r, re] of RECURSOS) if (re.test(t)) return { t: 'pegar', r, n: numeroDe(t) || 5 };

  const dir = /direita|leste/.test(t) ? [1, 0] : /esquerda|oeste/.test(t) ? [-1, 0] : /\b(cima|norte|subir?|sobe)\b/.test(t) ? [0, -1] : /\b(baixo|sul|desce|descer?)\b/.test(t) ? [0, 1] : null;
  if (/\bolha\b/.test(t)) return { fala: 'Tô olhando! Só vejo um clarão.' };
  if (dir) return { t: 'andar', dir };
  if (/\b(danca\w*|pula\w*|comemora\w*|festeja)\b/.test(t)) return { t: 'festa' };
  if (/obrigad|valeu|parabens|muito bem|mandou bem|legal/.test(t)) return { fala: 'Valeu! Sem você eu tava perdido.' };
  if (/^(oi|ola|opa|ei|bom dia|boa tarde|boa noite)\b/.test(t)) return { fala: 'Oi, voz do céu! O que você quer que eu faça?' };
  if (/roupa/.test(t)) return { fala: 'Pois é, sumiram! Com fibra e uma estação de trabalho eu faço outra.' };
  return null;
}

function entende(frase, nomeHeroi) {
  const nome = frase.match(/(?:(?:seu|teu) nome (?:agora )?(?:é|e|vai ser|será)|(?:vou )?te chamar de)\s+([\p{L}]{2,12})/iu);
  if (nome) return [{ t: 'batizar', nome: nome[1][0].toUpperCase() + nome[1].slice(1).toLowerCase() }];

  const eu = semAcento(nomeHeroi);
  const t = semAcento(frase).replace(new RegExp(`\\b${eu}\\b`, 'g'), ' ').replace(/\b(por favor|por gentileza)\b/g, ' ').replace(/\s+/g, ' ').replace(/^[\s,.;]+|[\s,.;]+$/g, '');
  const inteiro = entendeTrecho(t);
  if (inteiro && ['parar', 'ajuda', 'missao', 'sugestao', 'inventario', 'estado', 'nome'].includes(inteiro.t)) return [inteiro];
  const ordens = t.split(/[,;.]+|\b(?:e depois|e ai|e entao|depois disso|depois|entao|e)\b/).map(p => p.trim()).filter(Boolean).map(entendeTrecho).filter(Boolean);
  // "Oi, pega madeira": havendo ordem de verdade, o cumprimento não vira resposta.
  const deVerdade = ordens.filter(o => o.t);
  if (deVerdade.length) return deVerdade;
  return ordens.length ? [ordens[0]] : inteiro ? [inteiro] : [];
}
