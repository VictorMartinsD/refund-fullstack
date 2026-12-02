<h1 align="center">Notas de Estudo — refund-fullstack</h1>

<div align="center">

[![Repositório no GitHub](https://img.shields.io/badge/C%C3%B3digo%20Fonte-GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/VictorMartinsD/refund-fullstack)
[![Acessar Deploy](https://img.shields.io/badge/Acessar%20Deploy-GitHub%20Pages-blue?style=for-the-badge&logo=googlechrome&logoColor=white)](https://refund-fullstack-ebon.vercel.app/)
[![Figma Design](https://img.shields.io/badge/Figma%20Design-UI%2FUX-FC4A1A?style=for-the-badge&logo=figma&logoColor=white)](https://www.figma.com/design/tRjNC8V86Xe1YT9Yv0U7Vg/Sistema-de-reembolso-2.0--Community-?node-id=3-376&p=f&t=4OtWF1n7SSFEb4Eo-0)
[![Especificação de Produto](https://img.shields.io/badge/Especifica%C3%A7%C3%A3o%20de%20Produto-Documenta%C3%A7%C3%A3o-64748b?style=for-the-badge&logo=jira&logoColor=white)](https://github.com/VictorMartinsD/refund-fullstack/blob/main/docs/product-spec.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](https://github.com/VictorMartinsD/refund-fullstack/blob/main/LICENSE)

</div>

<a name="sumario"></a>

<div align="center">

## Sumário | Summary

| Português                                                                                                                                                                                                                                                                                                                                                                      | English                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Visão Geral Técnica](#visao-geral-tecnica)<br>[Guia de Implementação](#guia-de-implementacao)<br>[Conceitos e Tecnologias](#conceitos-e-tecnologias)<br>[Decisões Técnicas](#decisoes-tecnicas)<br>[Problemas Resolvidos](#problemas-resolvidos)<br>[Boas Práticas](#boas-praticas)<br>[Aprendizados Técnicos](#aprendizados-tecnicos)<br>[Próximos Passos](#proximos-passos) | [Technical Overview](#technical-overview)<br>[Implementation Guide](#implementation-guide)<br>[Concepts and Technologies](#concepts-and-technologies)<br>[Technical Decisions](#technical-decisions)<br>[Resolved Issues](#resolved-issues)<br>[Best Practices](#best-practices)<br>[Technical Learnings](#technical-learnings)<br>[Next Steps](#next-steps-english) |

</div>

<a name="visao-geral-tecnica"></a>

## 📌 Visão Geral Técnica

O repositório mantém dois aplicativos TypeScript independentes: uma API em `api/` e uma aplicação web em `web/`. Cada aplicação possui seu próprio `package.json`, configuração e scripts npm.

- **API:** Express organiza o processamento em rotas, controllers e middlewares. Prisma acessa um banco SQLite definido pelo schema e pelas migrations.
- **Web:** React organiza a interface em páginas, componentes reutilizáveis, rotas e um contexto de autenticação. Axios centraliza as chamadas HTTP.
- **Integração:** o frontend envia um comprovante em uma requisição multipart e depois envia os dados do reembolso em JSON. A API grava o arquivo em disco e persiste os dados relacionais no banco.
- **Autorização:** a API verifica JWT e aplica regras de acesso por papel nas rotas; o frontend seleciona conjuntos de rotas de acordo com o papel armazenado na sessão.

Esta separação permite rastrear um fluxo por camadas: rota → middleware → controller → Prisma ou armazenamento em disco; no cliente, rota → página → serviço HTTP.

<a name="guia-de-implementacao"></a>

## 🧭 Guia de Implementação

1. **Inicialização da API:** `server.ts` carrega as variáveis de ambiente e inicia o Express. `app.ts` registra CORS, parser JSON, arquivos estáticos em `/uploads`, rotas e middleware de erros.
2. **Autenticação e acesso:** `/users` e `/sessions` são públicas. As demais rotas passam por `ensureAuthenticated`; rotas específicas também aplicam `verifyUserAuthorization` para restringir ações a `employee` ou `manager`.
3. **Validação e persistência:** os controllers validam corpo, parâmetros ou query string com Zod antes de chamar Prisma. O schema declara usuários, reembolsos, papéis, categorias e relações.
4. **Upload:** Multer recebe o arquivo em uma pasta temporária. O controller valida tipo MIME e tamanho e `DiskStorage` move o arquivo para a pasta publicada pela rota estática.
5. **Sessão no frontend:** `AuthProvider` restaura usuário e token do `localStorage`, configura o cabeçalho `Authorization` do Axios e expõe o estado por contexto.
6. **Rotas e dados:** a camada de rotas escolhe `EmployeeRoutes`, `ManagerRoutes` ou `AuthRoutes`. As páginas chamam a API e componentes compartilhados encapsulam controles comuns, como botões, inputs, paginação e upload.

Para acompanhar a sequência de criação, o cliente primeiro envia o comprovante a `/uploads` e usa o nome de arquivo retornado na chamada seguinte a `/refunds`.

<a name="conceitos-e-tecnologias"></a>

## 🧠 Conceitos e Tecnologias

| Área                          | Uso no código                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------- |
| Node.js, Express e TypeScript | Servidor HTTP, rotas, controllers, middlewares e tipos da API.                   |
| Prisma e SQLite               | Modelos relacionais, acesso ao banco e evolução do schema por migrations.        |
| Zod                           | Validação de entradas da API e validação do formulário de reembolso no frontend. |
| JWT e bcrypt                  | Token de sessão assinado com `JWT_SECRET` e hash de senha para autenticação.     |
| Multer e `node:fs`            | Recepção multipart e movimentação dos arquivos entre diretórios locais.          |
| React e React Router          | Componentização da interface e navegação no cliente.                             |
| Axios                         | Cliente HTTP configurado com `VITE_API_URL` e cabeçalho de autorização.          |
| Vite e Tailwind CSS           | Servidor e build do frontend, com utilitários de estilo.                         |
| oxlint                        | Linter configurado nos scripts da aplicação web.                                 |

O modelo Prisma inclui enums para `UserRole` e `Category`; os reembolsos se relacionam a usuários por `userId`. A paginação da API informa registros e páginas totais, enquanto o cliente controla a página atual.

<a name="decisoes-tecnicas"></a>

## ⚙️ Decisões Técnicas

- **Aplicações configuradas separadamente:** API e frontend possuem dependências e scripts próprios, reduzindo o acoplamento entre os ambientes de execução.
- **Autorização em camadas:** a separação de rotas por papel no frontend organiza a navegação; a API mantém a verificação de papel no servidor, onde a regra de acesso realmente é aplicada.
- **Validação junto às fronteiras:** Zod verifica dados recebidos pela API e campos do formulário antes do envio. As migrations versionam alterações do banco.
- **Sessão compartilhada entre componentes:** o contexto guarda os dados de sessão e o Axios reutiliza o JWT no cabeçalho `Authorization`. O segredo do JWT é obrigatório; a configuração do frontend usa `VITE_API_URL` em produção e falha explicitamente se ela não estiver definida.
- **Armazenamento local de comprovantes:** arquivos recebidos são renomeados com um valor aleatório e movidos da pasta temporária para `tmp/uploads`, servida pelo Express. Essa estratégia depende de armazenamento persistente disponível no ambiente da API.
- **Paginação e busca no backend:** a rota de listagem aceita `page`, `perPage` e `name`; os valores padrão são 1 e 10. A pesquisa é aplicada ao nome do usuário associado ao reembolso. A dashboard envia cinco itens por página.
- **Carregamento assíncrono explícito na interface:** a dashboard distingue a primeira carga das buscas subsequentes e mostra skeletons enquanto os dados iniciais são obtidos.

<a name="problemas-resolvidos"></a>

## 🧩 Problemas Resolvidos

O [relatório de debug sobre flashes de carregamento](./debug-relatorio-flashes-de-carregamento.md) registra os sintomas, as causas e as correções. Os principais aprendizados desse diagnóstico foram:

1. **Loading global em operações rápidas:** a interface passou a esperar um segundo antes de substituir as rotas pelo loading; a limpeza do temporizador evita exibi-lo após o fim do carregamento.
2. **Flash de rota durante navegação:** links internos passaram de `<a href>` para `Link` do React Router, evitando recarga completa do documento e nova restauração da sessão.
3. **Lista visualmente vazia na carga inicial:** skeletons são exibidos até a primeira requisição da dashboard terminar, inclusive quando termina com erro.
4. **Upload indevido na visualização do gerente:** `params.id` define o modo de detalhe antes da chegada assíncrona de `fileURL`; o formulário de upload fica restrito ao fluxo sem identificador.
5. **Retorno imprevisível no histórico:** o detalhe navega para `/` com `replace`, destino explícito em vez de depender de `navigate(-1)`.

O relatório também ressalta que links SPA não resolvem a restauração assíncrona de sessão em um carregamento direto de rota protegida; esse cenário permanece como ponto de investigação.

Na validação registrada em 1º de dezembro de 2026, `npm run build` passou e `npm run lint` terminou com sucesso, com avisos de regras React já existentes.

<a name="boas-praticas"></a>

## 🛠️ Boas Práticas

- Manter a validação de entrada nas fronteiras HTTP e retornar erros tratados pelo middleware central.
- Aplicar autorização no backend por rota, sem depender apenas das rotas exibidas pelo frontend.
- Armazenar senha em hash e remover o campo de senha da resposta de autenticação.
- Centralizar endereço base e cabeçalho de autorização no cliente Axios.
- Distinguir estado inicial de carregamento de uma lista vazia e comunicar o estado de carregamento com `aria-busy`.
- Usar navegação do React Router para caminhos internos e links HTML para recursos externos.
- Manter categorias e papéis em enums no schema e validações explícitas nos pontos de entrada.

<a name="aprendizados-tecnicos"></a>

## 📚 Aprendizados Técnicos

- **Estado assíncrono não deve determinar o modo da tela:** um dado ainda não carregado não equivale à ausência permanente desse dado. O identificador da rota é uma condição mais estável para decidir entre criação e visualização.
- **Navegação e recarga têm efeitos diferentes:** um link HTML interno recarrega o documento; `Link` mantém a aplicação e o contexto de sessão em memória.
- **Uma operação de formulário pode abranger múltiplas requisições:** o comprovante é enviado e registrado antes da criação do reembolso, conectando multipart, armazenamento de arquivos e persistência relacional.
- **Tipo estático e validação em runtime são complementares:** TypeScript descreve estruturas durante o desenvolvimento; Zod valida valores efetivamente recebidos.
- **Loading precisa refletir a duração e a etapa da operação:** atraso para evitar flashes, skeleton durante busca inicial e estado de carregamento no detalhe resolvem situações diferentes.
- **A mesma regra pode precisar de responsabilidades distintas nas duas camadas:** o cliente direciona a experiência por papel; o servidor valida a permissão por requisição.

<a name="proximos-passos"></a>

## 🔄 Próximos Passos

- Investigar a restauração da sessão em refresh direto de uma rota protegida, evitando renderizar rotas de fallback antes de a sessão estar pronta.
- Adicionar testes direcionados para autenticação, autorização por papel, validação de entrada, paginação e fluxo de upload.
- Definir e documentar requisitos de armazenamento persistente para arquivos no ambiente de produção.
- Documentar as variáveis necessárias para executar API e frontend em ambientes distintos, incluindo `JWT_SECRET` e `VITE_API_URL`.

---

Notas de estudo técnico por [Victor Martins](https://github.com/VictorMartinsD).

---

<div align="center">

## ENGLISH VERSION

# Study Notes — refund-fullstack

[![GitHub Repository](https://img.shields.io/badge/Source%20Code-GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/VictorMartinsD/refund-fullstack)
[![Access Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-blue?style=for-the-badge&logo=googlechrome&logoColor=white)](https://refund-fullstack-ebon.vercel.app/)
[![Figma Design](https://img.shields.io/badge/Figma%20Design-UI%2FUX-FC4A1A?style=for-the-badge&logo=figma&logoColor=white)](https://www.figma.com/design/tRjNC8V86Xe1YT9Yv0U7Vg/Sistema-de-reembolso-2.0--Community-?node-id=3-376&p=f&t=4OtWF1n7SSFEb4Eo-0)
[![Product Spec](https://img.shields.io/badge/Product%20Spec-Documentation-64748b?style=for-the-badge&logo=jira&logoColor=white)](https://github.com/VictorMartinsD/refund-fullstack/blob/main/docs/product-spec.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](https://github.com/VictorMartinsD/refund-fullstack/blob/main/LICENSE)

</div>

<a name="technical-overview"></a>

## 📌 Technical Overview

The repository contains two independent TypeScript applications: an API in `api/` and a web application in `web/`. Each application has its own `package.json`, configuration, and npm scripts.

- **API:** Express organizes request processing into routes, controllers, and middleware. Prisma accesses a SQLite database defined by a schema and migrations.
- **Web:** React organizes the interface into pages, reusable components, routes, and an authentication context. Axios centralizes HTTP requests.
- **Integration:** the frontend sends a receipt in a multipart request, then submits refund data as JSON. The API writes the file to disk and persists relational data in the database.
- **Authorization:** the API verifies JWTs and enforces role-based access on routes; the frontend selects route sets according to the role stored in the session.

This separation makes it possible to trace a flow through layers: route → middleware → controller → Prisma or disk storage; on the client: route → page → HTTP service.

<a name="implementation-guide"></a>

## 🧭 Implementation Guide

1. **API startup:** `server.ts` loads environment variables and starts Express. `app.ts` registers CORS, the JSON parser, static files under `/uploads`, routes, and error middleware.
2. **Authentication and access:** `/users` and `/sessions` are public. Other routes pass through `ensureAuthenticated`; specific routes also apply `verifyUserAuthorization` to restrict actions to `employee` or `manager`.
3. **Validation and persistence:** controllers validate request bodies, parameters, or query strings with Zod before calling Prisma. The schema declares users, refunds, roles, categories, and relationships.
4. **Uploads:** Multer receives files in a temporary directory. The controller validates MIME type and size, and `DiskStorage` moves the file to the directory exposed by the static route.
5. **Frontend session:** `AuthProvider` restores the user and token from `localStorage`, configures Axios's `Authorization` header, and exposes the state through context.
6. **Routes and data:** the routing layer selects `EmployeeRoutes`, `ManagerRoutes`, or `AuthRoutes`. Pages call the API, while shared components encapsulate controls such as buttons, inputs, pagination, and uploads.

To follow the creation sequence, the client first sends the receipt to `/uploads` and uses the returned filename in the subsequent `/refunds` request.

<a name="concepts-and-technologies"></a>

## 🧠 Concepts and Technologies

| Area                             | Use in the code                                                                  |
| -------------------------------- | -------------------------------------------------------------------------------- |
| Node.js, Express, and TypeScript | HTTP server, routes, controllers, middleware, and API types.                     |
| Prisma and SQLite                | Relational models, database access, and schema evolution through migrations.     |
| Zod                              | API input validation and frontend refund form validation.                        |
| JWT and bcrypt                   | Session tokens signed with `JWT_SECRET` and password hashing for authentication. |
| Multer and `node:fs`             | Multipart file reception and file movement between local directories.            |
| React and React Router           | Component-based interface and client-side navigation.                            |
| Axios                            | HTTP client configured with `VITE_API_URL` and an authorization header.          |
| Vite and Tailwind CSS            | Frontend development server and build, with utility-based styling.               |
| oxlint                           | Linter configured in the web application's scripts.                              |

The Prisma model includes `UserRole` and `Category` enums; refunds reference users through `userId`. The API pagination response includes record and page totals, while the client controls the current page.

<a name="technical-decisions"></a>

## ⚙️ Technical Decisions

- **Separately configured applications:** the API and frontend have their own dependencies and scripts, reducing coupling between runtime environments.
- **Layered authorization:** frontend role-based routes organize navigation; the API retains server-side role checks, where access rules are enforced.
- **Validation at boundaries:** Zod checks API inputs and form fields before submission. Migrations version database changes.
- **Session state shared across components:** context stores session data and Axios reuses the JWT in the `Authorization` header. The JWT secret is required; the frontend uses `VITE_API_URL` in production and fails explicitly if it is missing.
- **Local receipt storage:** received files are renamed with a random value and moved from the temporary directory to `tmp/uploads`, which Express serves. This approach requires persistent storage to be available in the API environment.
- **Backend pagination and search:** the listing route accepts `page`, `perPage`, and `name`, defaulting to 1 and 10. Search matches the name of the user associated with a refund. The dashboard requests five items per page.
- **Explicit asynchronous loading in the UI:** the dashboard distinguishes its initial load from subsequent searches and displays skeletons while initial data is fetched.

<a name="resolved-issues"></a>

## 🧩 Resolved Issues

The [loading flashes debugging report](./debug-relatorio-flashes-de-carregamento.md) records the symptoms, causes, and fixes. Key outcomes from that investigation:

1. **Global loading UI during fast operations:** the interface now waits one second before replacing routes with the loading screen; clearing the timer prevents it from appearing after loading has finished.
2. **Route flashes during navigation:** internal links were changed from `<a href>` to React Router `Link`, avoiding a full document reload and another session restoration.
3. **Visually empty list on initial load:** skeletons remain visible until the dashboard's first request finishes, including when it fails.
4. **Upload shown incorrectly in the manager's detail view:** `params.id` determines the detail mode before asynchronous `fileURL` arrives; the upload form is restricted to the route without an ID.
5. **Unpredictable history-based return:** the detail view navigates to `/` with `replace`, an explicit destination instead of relying on `navigate(-1)`.

The report also notes that SPA links do not address asynchronous session restoration on a direct load of a protected route; that scenario remains a follow-up investigation.

The validation recorded on December 1, 2026 reports that `npm run build` passed and `npm run lint` completed successfully, with existing React-rule warnings.

<a name="best-practices"></a>

## 🛠️ Best Practices

- Keep input validation at HTTP boundaries and return handled errors through centralized middleware.
- Enforce authorization on backend routes instead of relying only on frontend route visibility.
- Store passwords as hashes and omit the password field from authentication responses.
- Centralize the API base URL and authorization header in the Axios client.
- Distinguish initial loading from an empty list and communicate loading state with `aria-busy`.
- Use React Router navigation for internal paths and regular HTML links for external resources.
- Keep categories and roles as schema enums and validate them explicitly at input boundaries.

<a name="technical-learnings"></a>

## 📚 Technical Learnings

- **Asynchronous state should not determine a screen's mode:** data that has not loaded yet is not equivalent to data that will never exist. A route identifier is a more stable condition for choosing between creation and detail views.
- **Navigation and reloads have different effects:** an internal HTML link reloads the document; `Link` keeps the application and in-memory session context active.
- **A form operation can span multiple requests:** the receipt is uploaded and registered before the refund is created, connecting multipart requests, file storage, and relational persistence.
- **Static types and runtime validation complement each other:** TypeScript describes structures during development; Zod validates actual values received by the application.
- **Loading states represent different phases:** a delay to prevent flashes, skeletons for the initial list request, and a loading state in the detail view address distinct situations.
- **The same rule can have different responsibilities across layers:** the client directs the experience by role; the server validates permission on each request.

<a name="next-steps-english"></a>

## 🔄 Next Steps

- Investigate session restoration on a direct refresh of a protected route, preventing fallback routes from rendering before the session is ready.
- Add focused tests for authentication, role authorization, input validation, pagination, and the upload flow.
- Define and document persistent file storage requirements for the production environment.
- Document the environment variables required to run the API and frontend separately, including `JWT_SECRET` and `VITE_API_URL`.

---

Technical study notes by [Victor Martins](https://github.com/VictorMartinsD).
