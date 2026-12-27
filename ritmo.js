// O relógio manda no serviço: pesado com sol, leve perto do fogo no fim da tarde, cama à noite.
const TARDE = 16.5, SOSSEGO = 18, CAMA = 19, FIM_DO_DIA = 19.5;
const PESADO = new Set(['pegar', 'pescar', 'cacar', 'limpar', 'explorar', 'expedicao', 'preparar', 'passear']);
const DE_NOITE = new Set(['lerdeza_noite', 'amigo_noite', 'amigo_onde', 'lerdeza_ataque', 'sinal_flauta', 'couro_noite']);
let adiadas = [], retoma = false, acordouEm = -99;
const ehNoite = () => hora() >= CAMA || hora() < 4.5;
// Quem acabou de chegar, ainda de madrugada, não vai pra cama inteiro de energia.
const horaDaCama = () => horaDeDormir() && S.energia < (hora() < 4.5 ? 60 : 97);
// Sem fogo e sem teto não tem descanso: o primeiro dia vai até onde precisar.
const temPouso = () => S.tem.fogueira && !quebrou('fogueira') && (S.tem.abrigo || S.tem.cabana);
const tardeAgora = () => temPouso() && !S.virose && (hora() >= TARDE || hora() < 4.5);
// Barriga vazia e doença não esperam o sol nascer.
const urgente = o => S.virose || S.fome < 30 && ['fruta', 'peixe', 'carne'].includes(o.r || { pescar: 'peixe', cacar: 'carne' }[o.t]);
const pesada = p => (p.ordens || [p.ordem]).some(o => PESADO.has(o.t) && !urgente(o));

const marcaTarde = t => { if (S.tardinha !== dia()) { S.tardinha = dia(); S.fizTarde = {}; } S.fizTarde[t] = 1; };
function servicoLeve() {
  const h = hora(), dormir = { txt: 'Dormir', ordem: { t: 'dormir' }, porque: 'o dia acabou' };
  if (h >= FIM_DO_DIA || h < 4.5) return dormir;
  const livre = t => !(S.tardinha === dia() && S.fizTarde[t]) && !fila.some(f => f.t === t);
  if (h < SOSSEGO) {
    const gasto = S.tem.bancada && !quebrou('bancada') && emUso().find(k => estadoUso(k) < 20), conserto = gasto && irReparar(gasto);
    if (conserto && !pesada(conserto)) return conserto;
    if (S.tem.horta && S.horta.t >= 40) return { txt: 'Colher a horta', ordem: { t: 'horta' }, porque: 'já está madura' };
    for (const o of OBJETIVOS) { if (S.feitas[o.id] || !vale(o) || o.ok()) continue; const p = o.passo(); if (p && !pesada(p) && !['dormir', 'beber'].includes((p.ordem || {}).t)) return p; }
    if (S.inv.carne + S.inv.peixe) { const p = S.inv.carne ? rumoA('carneA', 'carneA', S.inv.carne) : rumoA('peixeA', 'peixeA', S.inv.peixe); if (!pesada(p)) return p; }
  }
  // O sossego: jantar, arrumar as coisas, um pouco de fogo e de música.
  if (S.fome < 80 && comida() && !(melhorPrato() === 'fruta' && S.fome >= 59) && livre('comer')) return { txt: 'Jantar', ordem: { t: 'comer' }, porque: 'dormir de barriga cheia' };
  if (S.sede < 60 && S.tem.filtro && livre('beber')) return { txt: 'Beber água', ordem: { t: 'beber' }, porque: 'antes de deitar' };
  if (S.tem.bau && carga() > 25 && livre('guardar')) return { txt: 'Guardar no baú', ordem: { t: 'guardar' }, porque: 'pra amanhã começar leve' };
  if (livre('fogo')) return { txt: 'Ficar perto do fogo', ordem: { t: 'fogo' }, porque: 'o serviço pesado fica pra amanhã' };
  if (h < 19.2 && livre('tocar') && livre('dancar')) return S.tem.flauta ? { txt: 'Tocar flauta', ordem: { t: 'tocar' }, porque: 'pra fechar o dia bem' } : { txt: 'Dançar um pouco', ordem: { t: 'dancar', d: outraDanca() }, porque: 'pra fechar o dia bem' };
  return h >= CAMA ? dormir : { txt: 'Ficar perto do fogo', ordem: { t: 'fogo' }, porque: 'o serviço pesado fica pra amanhã' };
}

// A voz encerra o dia, ele responde e, de vez em quando, o Felício fecha o assunto.
function boaNoite() {
  const ficou = adiadas.length || fila.some(f => PESADO.has(f.t));
  fila.unshift({ t: 'dormir', auto: true });
  conversa(async () => {
    await fala('voce', ficou ? varia('vamanha', VOZ_RITMO.amanha) : varia('vnoite', VOZ_RITMO.noite));
    if (S.gente.felicio && viu('amigo_noite') && dia() % 3 === 0) { S.amigoNoite = dia(); await fala('heroi', varia('boanoite', RITMO.noite)); await cenaDoAmigo(varia('noiteamigo', RITMO.amigo)); }
    else fala('heroi', varia('boanoite', RITMO.noite));
  });
}
async function cenaDoAmigo(t) { cenaAtiva = true; poseAmigo = 'falar'; try { await fala('outro', t, 'parado'); } finally { cenaAtiva = false; poseAmigo = null; } }

function passoDoDia() {
  if (conversando || pendente || quemFala || fechaCartao || onca || longe() || emIntro || heroi.pose === 'dormir') return;
  const h = hora(), f = fila[0];
  if (f && ['dormir', 'fugir', 'moita', 'encena', 'soro', 'fazer', 'arrumar'].includes(f.t) && !(h > 21.5 && f.t === 'fazer')) return;
  if (retoma && relogio - acordouEm > 1) { retoma = false; if (fila.length && S.planoDia !== dia()) { S.planoDia = dia(); return void conversa(() => fala('voce', varia('vretoma', VOZ_RITMO.retoma))); } }
  const pesado = f && PESADO.has(f.t) && !urgente(f);
  if (tardeAgora() && h >= TARDE && h < SOSSEGO && S.avisoTarde !== dia() && (!pesado || h > 17.3)) {
    S.avisoTarde = dia(); if (auto) adia();
    return void conversa(() => fala('voce', varia('vtarde', VOZ_RITMO.tarde)));
  }
  if (auto && tardeAgora() && h > 17.3 && h < FIM_DO_DIA && pesado) return adia();
  // Ninguém deita com a vida escorrendo: primeiro bebe e come o que tiver.
  if (auto && horaDaCama() && !f && fraqueza() > 0) { const cura = [S.sede < FRACO && 'beber', S.fome < FRACO && comida() && 'comer'].filter(Boolean).map(t => ({ t, auto: true })); if (cura.length) return void fila.push(...cura); }
  // No automático a voz encerra o dia. Com alguém jogando, ele aguenta até o corpo pedir.
  if (horaDaCama() && !(f && ['beber', 'comer'].includes(f.t)) && (auto || (h > 20.2 || h < 4.5) && S.energia < (f ? 4 : 30)) && !(f && urgente(f) && h > 19 && h < 21)) return auto ? boaNoite() : void (fila.unshift({ t: 'dormir', auto: true }), conversa(async () => { fala('heroi', varia('capota', ['Chega. Meus olhos já foram dormir, eu só vou atrás.', 'Uaaah... Boa noite, voz. O resto fica pra amanhã.', 'Acabou a luz, acabou o Tico. Fui!']).replace('Tico', () => S.nome)); }));
}
// Serviço pesado que ficou pela metade espera a manhã, com tudo que já foi feito nele.
function adia() {
  const l = fila.filter(f => PESADO.has(f.t) && !urgente(f)); if (!l.length) return;
  adiadas.push(...l.filter(f => !f.auto)); for (const f of l) fila.splice(fila.indexOf(f), 1); abreMenu('raiz');
}
