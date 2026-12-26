# Minigame de juntar: como ligar no jogo

Testar sozinho: servidor na pasta do projeto e abrir `merge/index.html`. Provas: `node merge/confere.mjs`.

## 1. Carregar, nesta ordem

`sprites.js`, `arvore/dados.js`, `arvore/artes.js`, `merge/regras.js`, `merge/tela.js`. Pôr os quatro novos também na lista `ARQUIVOS` do `sw.js`, para funcionar sem internet, e trocar o número da `CAIXA`.

**Antes:** `arvore/artes.js` e `jogo.js` têm os dois um `pinta` global, e a página não carrega com os dois juntos. Renomear em `artes.js` para `pintaArte` resolve (conferido com `node --check` numa cópia).

## 2. Abrir

```js
const diaHoje = Math.floor(S.tempo / DIA);
const m = abreMerge(caixa, S.merge, {   // caixa: elemento com largura e altura definidas
  nivel: S.nivel, dia: diaHoje, sozinho: auto, vestido: !!S.tem.roupa, som: vozLigada, audio,
  aoMudar: e => S.merge = e,            // guardar junto com o save; é JSON puro
  aoGanhar: lista => lista.forEach(ganhaDoMerge),
  aoFechar: () => { /* esconder a caixa */ },
});
```

- `S.merge` começa vazio. Mesa pela metade continua de onde parou; mesa estragada vira uma nova.
- `m.sozinho(true)` põe ele para jogar, `m.fecha()` desmonta. `denovo: true` emenda outra mesa.
- Tocar no tabuleiro com ele jogando devolve o controle ao jogador (`aoTrocarAuto` avisa).
- Parar o tempo da ilha enquanto a caixa está aberta, ou fome e sede continuam caindo.
- Sem tela (ele joga em segundo plano): `const e = MERGE.novo(S.nivel, { progresso, dia }); while (!e.fim) MERGE.jogaSozinho(e); MERGE.recolhe(e)`.

## 3. Pagar os prêmios

```js
function ganhaDoMerge(r) {
  if (r.t === 'material') for (const k in r.itens) S.inv[k] += r.itens[k];
  if (r.t === 'animo') S.feliz = MERGE.comAnimo(S.feliz);
  if (r.t === 'desconto') S.desconto = 1;   // vale 1 vez: custo = MERGE.descontaReceita(R.c), depois zera
  if (r.t === 'dura') S.reforco = 1;        // vale 1 vez: resistência = MERGE.duraMais(RESISTE[k]) na próxima feita
}
```

`ficha` e `enfeite` já ficam anotados em `S.merge.progresso`. O enfeite é o desenho do item (`ARTES[k]`) para pôr na base. Não dar as duas vantagens acumuladas: por isso são 1, não soma.

## 4. Regras em poucas linhas

- 30 casas, até 3 linhas por mesa com no máximo 5 peças cada: são 15 tipos para 30 casas, então tabuleiro cheio sempre tem par.
- 5 pedidos por mesa, 3 na tela. Pegar peça gasta 1 de fôlego; juntar e entregar são de graça.
- Só entra item com nível até o do herói. Duas peças do topo somem e devolvem 2 de fôlego.
- Prêmio: 1 mesa a cada 2 dias do jogo (`DESCANSO`). Fora disso é treino e só dá ficha nova.
- Desconto abre com 3 mesas completas, reforço com 6, enfeite a cada 5. Tudo no alto do `regras.js`.
