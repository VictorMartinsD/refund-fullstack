# Relatório de debug: flashes durante carregamento e navegação

**Data:** 2026-12-01

## Sintomas observados

- A tela global de carregamento aparecia por uma fração de segundo durante a inicialização.
- Em algumas navegações, havia um flash de 404 ou da dashboard sem os dados.
- Ao abrir rapidamente um reembolso como manager e voltar, a tela de upload de comprovante aparecia brevemente, embora seja exclusiva do fluxo de funcionário.

## Diagnóstico e correções

### 1. Loading global aparecia em carregamentos rápidos

O estado `isLoading` da autenticação começava como `true` e era encerrado depois da restauração da sessão. A rota substituía toda a interface pelo componente de loading assim que esse estado era verdadeiro, mesmo quando durava apenas alguns milissegundos.

**Correção:** em [`web/src/routes/index.tsx`](../web/src/routes/index.tsx), o loading global passou a esperar 1 segundo antes de aparecer. Enquanto o temporizador aguarda, as rotas continuam renderizadas. O `useEffect` limpa o temporizador quando `isLoading` muda, evitando que o loading apareça depois que a operação já terminou.

**Efeito colateral identificado:** renderizar as rotas durante a restauração da sessão pode selecionar temporariamente `AuthRoutes`, porque `session` ainda é `null`. Em uma navegação que recarrega o documento, uma rota de manager podia cair brevemente na tela 404 antes da sessão ser restaurada.

### 2. Navegação interna recarregava o documento

O item de reembolso da dashboard usava um `<a href>` comum. Isso fazia uma navegação completa do navegador, desmontando o app e iniciando novamente a restauração da sessão. Outros links internos também usavam `<a>`.

**Correção:** os links internos foram convertidos para `Link` do React Router, incluindo o item de reembolso e os links internos de confirmação, 404 e autenticação. Isso mantém o app e a sessão ativos durante a troca de rota. Links externos, como o comprovante e o perfil no GitHub, continuam sendo links HTML comuns.

### 3. Lista vazia durante o carregamento inicial da dashboard

A dashboard começava com `refunds` vazio e buscava os dados ao montar. Durante a resposta da API, a área da lista parecia apagada.

**Correção:** [`web/src/pages/Dashboard.tsx`](../web/src/pages/Dashboard.tsx) exibe linhas skeleton até a primeira requisição terminar. A conclusão é registrada também em caso de erro; em buscas posteriores, os dados já exibidos não são removidos enquanto a nova resposta está pendente.

### 4. Upload aparecia no detalhe de reembolso do manager

Em [`web/src/pages/Refund.tsx`](../web/src/pages/Refund.tsx), a condição anterior mostrava o comprovante apenas quando `params.id` e `fileURL` estavam preenchidos. Como `fileURL` só chega da API depois da montagem, o ramo alternativo renderizava `<Upload>` durante esse intervalo.

**Correção:** a tela agora decide primeiro pelo contexto da rota:

- Com `params.id`, mostra o link do comprovante, uma mensagem de carregamento ou uma mensagem de indisponibilidade.
- Sem `params.id`, mostra o componente de upload, que é o fluxo de criação do funcionário.

O botão “Voltar” no detalhe também passou a navegar diretamente para `/` com `replace`, em vez de executar `navigate(-1)`. Assim, cliques repetidos não percorrem várias entradas anteriores do histórico.

## Como investigar se o problema voltar

1. Identifique se ocorreu uma navegação interna ou um recarregamento completo do documento. Navegação interna do app deve usar `Link`/`navigate`; procure `<a href>` para caminhos locais.
2. Confira o estado de autenticação e a seleção de rotas em [`web/src/contexts/AuthContext.tsx`](../web/src/contexts/AuthContext.tsx) e [`web/src/routes/index.tsx`](../web/src/routes/index.tsx). Um `session` ainda nulo pode selecionar a rota de autenticação antes de a sessão persistida ser restaurada.
3. Na dashboard, confira se a lista mantém seus dados durante requisições e se o estado de carregamento inicial termina em sucesso e erro.
4. Em telas condicionais por papel ou rota, não use a ausência temporária de dados assíncronos como sinal para mostrar a interface de outro fluxo. No detalhe de reembolso, `params.id` identifica a visualização; `fileURL` só identifica se o comprovante já foi carregado.
5. Se o flash ocorrer após um refresh direto em uma rota protegida, diferencie esse caso da navegação interna: os links `Link` evitam recarga durante o uso do app, mas a restauração de sessão ainda acontece de forma assíncrona no carregamento direto. Nesse caso, investigue como evitar renderizar a rota de fallback antes da sessão estar pronta.
6. Valide o histórico do botão de retorno. Para uma ação com destino conhecido, prefira navegar para a rota explícita em vez de `navigate(-1)`.

## Validação registrada

- `npm run build`: passou.
- `npm run lint`: terminou com código de sucesso; apresentou avisos de regras React já existentes no projeto.
