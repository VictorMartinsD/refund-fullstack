<div align="center">

# refund-fullstack

[![Acessar Deploy](https://img.shields.io/badge/Acessar%20Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://refund-fullstack-ebon.vercel.app/)
[![Figma Design](https://img.shields.io/badge/Figma%20Design-UI%2FUX-FC4A1A?style=for-the-badge&logo=figma&logoColor=white)](https://www.figma.com/design/tRjNC8V86Xe1YT9Yv0U7Vg/Sistema-de-reembolso-2.0--Community-?node-id=3-376&p=f&t=4OtWF1n7SSFEb4Eo-0)
[![Especificação de Produto](https://img.shields.io/badge/Especifica%C3%A7%C3%A3o%20de%20Produto-Documenta%C3%A7%C3%A3o-64748b?style=for-the-badge&logo=jira&logoColor=white)](./docs/product-spec.md)
[![Notas de Estudo](https://img.shields.io/badge/Notas%20de%20Estudo-Documenta%C3%A7%C3%A3o-7c3aed?style=for-the-badge&logo=bookstack&logoColor=white)](./docs/study-notes.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](./LICENSE)

</div>

<div align="center">

## Sumário | Summary

| Português                                                                                                                                                                                                                                                                                                                                                                                                                                          | English                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Sobre o Projeto](#sobre-o-projeto)<br>[Preview](#preview)<br>[Visão de Produto](#visao-de-produto)<br>[Casos de Uso](#casos-de-uso)<br>[Funcionalidades](#funcionalidades)<br>[Tecnologias e Ferramentas](#tecnologias-e-ferramentas)<br>[Arquitetura e Decisões Técnicas](#arquitetura-e-decisoes-tecnicas)<br>[Como Rodar Localmente](#como-rodar-localmente)<br>[Limitações Conhecidas](#limitacoes-conhecidas)<br>[Aprendizado](#aprendizado) | [About the Project](#about-the-project)<br>[Preview](#preview-english)<br>[Product Overview](#product-overview)<br>[Use Cases](#use-cases)<br>[Features](#features)<br>[Technologies and Tools](#technologies-and-tools)<br>[Architecture and Technical Decisions](#architecture-and-technical-decisions)<br>[Run Locally](#run-locally)<br>[Known Limitations](#known-limitations)<br>[Learnings](#learnings) |

</div>

<a name="sobre-o-projeto"></a>

## 📌 Sobre o Projeto

**refund-fullstack** é uma aplicação full-stack para registrar despesas corporativas que aguardam reembolso. O projeto separa uma API Express de uma interface React: a API valida os dados, controla os perfis de acesso, persiste os registros no SQLite por meio do Prisma e publica os comprovantes enviados; a interface permite que funcionários enviem solicitações e que gerentes pesquisem e consultem os registros.

O problema central é reunir em um único fluxo os dados da despesa, o perfil do funcionário e o comprovante associado. A aplicação utiliza autenticação JWT, autorização por papel e validação nas fronteiras HTTP e nos formulários para manter esse fluxo centralizado e separado por responsabilidades.

<a name="preview"></a>

## 🖼️ Preview

<div align="center">
<img src="./web/public/refund-fullstack-preview.gif" alt="Preview da aplicação refund-fullstack em desktop" width="900">
</div>

<details>
<summary>📱 Clique aqui para ver a versão Mobile</summary>

<div align="center">
<img src="./web/public/mobile-preview.jpeg" alt="Preview da aplicação refund-fullstack em dispositivo mobile" width="390">
</div>

</details>

<a name="visao-de-produto"></a>

## 🎯 Visão de Produto

O produto resolve a dispersão entre dados da despesa e comprovante por meio de um registro único associado ao funcionário. Funcionários conseguem enviar uma solicitação completa e gerentes conseguem localizar registros pelo nome do funcionário, navegar pelas páginas e abrir os detalhes e a evidência de cada despesa.

Para detalhes sobre as regras de negócio e requisitos, acesse a [Especificação do Produto](https://github.com/VictorMartinsD/refund-fullstack/blob/main/docs/product-spec.md).

<a name="casos-de-uso"></a>

## 🧩 Casos de Uso

- Um funcionário cadastra uma conta e envia uma despesa com categoria, valor e comprovante.
- Um gerente acessa a dashboard para pesquisar solicitações pelo nome do funcionário.
- Um gerente abre uma solicitação para conferir os dados e o comprovante.
- Um usuário atualiza nome ou e-mail do próprio perfil dentro da área autenticada.
- Um usuário encerra a sessão antes de acessar novamente o sistema.

<a name="funcionalidades"></a>

## ✨ Funcionalidades

- Cadastro de funcionário com nome, e-mail, senha e confirmação.
- Autenticação por e-mail e senha com JWT e persistência da sessão no `localStorage`.
- Atualização do nome e do e-mail do usuário autenticado.
- Registro de reembolso com nome, categoria, valor positivo e comprovante.
- Upload multipart com aceite limitado a JPEG, JPG e PNG até 3 MB.
- Listagem gerencial paginada, com cinco registros por página e busca pelo nome do funcionário.
- Detalhes da solicitação e acesso ao comprovante por link.
- Rotas separadas para os papéis `employee` e `manager`.
- Skeletons na carga inicial da dashboard e estados de carregamento em operações assíncronas.

<a name="tecnologias-e-ferramentas"></a>

## 🛠️ Tecnologias e Ferramentas

### Core do frontend

| Tecnologia                                          | Versão    | Função e impacto na arquitetura                                                                      |
| --------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------- |
| [React](https://react.dev/)                         | `^19.3.1` | Renderiza as páginas, formulários, componentes e estados da aplicação em `web/src`.                  |
| [React DOM](https://react.dev/)                     | `^19.3.1` | Monta a aplicação React no elemento configurado em `web/src/main.tsx`.                               |
| [React Router](https://reactrouter.com/)            | `^7.18.5` | Define rotas públicas e privadas separadas pelos papéis em `web/src/routes`.                         |
| [TypeScript](https://www.typescriptlang.org/)       | `~7.0.2`  | Tipagem estática das páginas, DTOs, contexto de autenticação e serviços.                             |
| [Vite](https://vite.dev/)                           | `^8.3.6`  | Servidor de desenvolvimento e build de produção executados pelos scripts `dev`, `build` e `preview`. |
| [HTML](https://developer.mozilla.org/docs/Web/HTML) | `Nativo`  | Estrutura os elementos JSX renderizados pelo React.                                                  |
| [CSS](https://developer.mozilla.org/docs/Web/CSS)   | `Nativo`  | Temas e ajustes visuais complementam os utilitários de Tailwind em `web/src/index.css`.              |

### API e dados

| Tecnologia                                                                  | Versão    | Função e impacto na arquitetura                                                                           |
| --------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------- |
| [Node.js](https://nodejs.org/)                                              | `Nativo`  | Ambiente de execução da API Express e dos utilitários Node usados em uploads e servidor.                  |
| [Express](https://expressjs.com/)                                           | `^4.19.2` | Registra middleware, rotas públicas e privadas e servidor HTTP em `api/src/app.ts` e `api/src/server.ts`. |
| [TypeScript](https://www.typescriptlang.org/)                               | `^5.7.3`  | Compila a API com tipagem estrita e alias `@/*` configurado em `api/tsconfig.json`.                       |
| [@prisma/client](https://www.npmjs.com/package/@prisma/client)              | `^6.2.1`  | Disponibiliza o cliente gerado pelos modelos Prisma para os controllers em `api/src/controllers`.         |
| [Prisma ORM](https://www.prisma.io/)                                        | `^6.2.1`  | Gera o cliente, executa migrations e acessa os modelos `User` e `Refunds` no SQLite.                      |
| [SQLite](https://www.sqlite.org/)                                           | `Nativo`  | Banco relacional local definido pelo datasource Prisma em `api/prisma/schema.prisma`.                     |
| [express-async-errors](https://github.com/davidbanham/express-async-errors) | `^3.1.1`  | Encaminha exceções assíncronas dos controllers para o middleware central de erros.                        |
| [CORS](https://github.com/expressjs/cors)                                   | `^2.8.5`  | Libera o acesso HTTP entre o frontend e a API.                                                            |
| [dotenv](https://github.com/motdotla/dotenv)                                | `^16.4.7` | Carrega `JWT_SECRET` e demais variáveis configuradas em `api/.env`.                                       |

### Autenticação, validação e uploads

| Tecnologia                                                   | Versão                       | Função e impacto na arquitetura                                                            |
| ------------------------------------------------------------ | ---------------------------- | ------------------------------------------------------------------------------------------ |
| [JSON Web Token](https://github.com/auth0/node-jsonwebtoken) | `^9.0.2`                     | Assina sessões de um dia e identifica o usuário autenticado nas requisições privadas.      |
| [bcrypt](https://github.com/kelektiv/node.bcrypt.js)         | `^5.1.1`                     | Gera hashes das senhas antes da persistência e compara credenciais no login.               |
| [Zod](https://zod.dev/)                                      | API `^3.24.1` / Web `^4.6.7` | Valida corpos, queries e params da API e os campos do formulário de reembolso no frontend. |
| [Multer](https://github.com/expressjs/multer)                | `^1.4.5-lts.1`               | Recebe o comprovante como multipart e grava temporariamente em `api/tmp`.                  |

### Integração e interface

| Tecnologia                                                                | Versão    | Função e impacto na arquitetura                                                    |
| ------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------- |
| [Axios](https://axios-http.com/)                                          | `^1.21.1` | Centraliza `baseURL` e o cabeçalho `Authorization` em `web/src/services/api.ts`.   |
| [Tailwind CSS](https://tailwindcss.com/)                                  | `^4.3.5`  | Fornece utilitários usados nos componentes e páginas React.                        |
| [@tailwindcss/vite](https://tailwindcss.com/docs/installation/using-vite) | `^4.3.5`  | Integra o Tailwind ao pipeline Vite em `web/vite.config.ts`.                       |
| [clsx](https://github.com/lukeed/clsx)                                    | `^2.1.1`  | Monta listas condicionais de classes usadas pela composição visual.                |
| [tailwind-merge](https://github.com/dcastil/tailwind-merge)               | `^3.7.0`  | Resolve classes Tailwind conflitantes no utilitário `web/src/utils/classMerge.ts`. |

### Qualidade e ferramentas de desenvolvimento

| Tecnologia                                                                         | Versão     | Função e impacto na arquitetura                                                                                                  |
| ---------------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------- |
| [oxlint](https://oxc.rs/docs/guide/usage/linter.html)                              | `^1.90.0`  | Executa a análise estática do frontend pelo script `npm run lint`.                                                               |
| [tsx](https://github.com/privatenumber/tsx)                                        | `^4.19.2`  | Executa o TypeScript da API em modo `dev` e `start`.                                                                             |
| [ts-node](https://typestrong.org/ts-node/)                                         | `^10.9.2`  | Ferramenta declarada no ambiente de desenvolvimento da API para execução TypeScript; os scripts atuais não a chamam diretamente. |
| [Prisma CLI](https://www.prisma.io/docs/reference/api-reference/command-reference) | `^6.2.1`   | Gera o cliente, aplica migrations em desenvolvimento e executa migrations de deploy.                                             |
| [@types/bcrypt](https://www.npmjs.com/package/@types/bcrypt)                       | `^5.0.2`   | Fornece tipos TypeScript para o uso de bcrypt na API.                                                                            |
| [@types/cors](https://www.npmjs.com/package/@types/cors)                           | `^2.8.17`  | Fornece tipos TypeScript para o middleware CORS da API.                                                                          |
| [@types/express](https://www.npmjs.com/package/@types/express)                     | `^5.0.0`   | Fornece tipos para Express, requests, responses e middlewares da API.                                                            |
| [@types/jsonwebtoken](https://www.npmjs.com/package/@types/jsonwebtoken)           | `^9.0.7`   | Fornece tipos para assinatura e verificação de JWT na API.                                                                       |
| [@types/multer](https://www.npmjs.com/package/@types/multer)                       | `^1.4.12`  | Tipa o objeto `request.file` usado no fluxo multipart de upload.                                                                 |
| [@types/node](https://www.npmjs.com/package/@types/node)                           | `^24.19.2` | Tipa módulos nativos Node usados pela configuração e pelos scripts de upload no frontend e na API.                               |
| [@types/react](https://www.npmjs.com/package/@types/react)                         | `^19.3.0`  | Fornece tipos para componentes, props e eventos React no frontend.                                                               |
| [@types/react-dom](https://www.npmjs.com/package/@types/react-dom)                 | `^19.3.0`  | Tipa a montagem da aplicação React no navegador.                                                                                 |
| [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react)                | `^6.1.2`   | Dependência declarada para integração React com Vite; não está registrada em `web/vite.config.ts` no estado atual.               |

Não há no projeto atual testes automatizados, pipeline de CI/CD versionado, container Docker ou API externa utilizada pelo backend.

<a name="arquitetura-e-decisoes-tecnicas"></a>

## 🏗️ Arquitetura e Decisões Técnicas

### Estrutura do projeto

```text
refund-fullstack/
├── README.md
├── LICENSE
├── docs/
│   ├── product-spec.md
│   ├── study-notes.md
│   └── debug-relatorio-flashes-de-carregamento.md
├── api/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── dev.db
│   │   └── migrations/
│   ├── tmp/
│   │   └── uploads/
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── configs/
│       ├── controllers/
│       ├── database/
│       ├── middlewares/
│       ├── providers/
│       ├── routes/
│       ├── types/
│       └── utils/
└── web/
    ├── package.json
    ├── vite.config.ts
    ├── .env.example
    ├── public/
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── index.css
        ├── components/
        ├── contexts/
        ├── dtos/
        ├── hooks/
        ├── pages/
        ├── routes/
        ├── services/
        └── utils/
```

A API separa entrada HTTP, validação, autorização, persistência e armazenamento de arquivos. `routes` organiza os endpoints, `controllers` validam entradas com Zod e executam Prisma, `middlewares` aplicam autenticação e papel e `DiskStorage` move arquivos da pasta temporária para a pasta publicada em `/uploads`.

No frontend, `AuthProvider` restaura a sessão do `localStorage`, o Axios reutiliza o JWT e o conjunto de rotas muda conforme `employee` ou `manager`. O fluxo de criação envia primeiro o arquivo para `/uploads` e, em seguida, envia os dados do reembolso para `/refunds`.

Decisões relevantes incluem validação nas fronteiras da aplicação, autorização também aplicada pelo backend, `params.id` como indicador da tela de detalhe e skeletons que diferenciam carga inicial de uma lista já existente.

<a name="como-rodar-localmente"></a>

## ▶️ Como Rodar Localmente

Pré-requisitos: Node.js e npm.

### 1. Clone o repositório

```bash
git clone https://github.com/VictorMartinsD/refund-fullstack.git
```

### 2. Entre no diretório do projeto

```bash
cd refund-fullstack
```

### 3. Configure e inicie a API

```bash
cd api
```

Copie o arquivo de exemplo:

```bash
copy .env.example .env
```

Defina `JWT_SECRET` no arquivo `.env`.

```bash
npm install
```

```bash
npx prisma generate
```

```bash
npx prisma migrate dev
```

```bash
npm run dev
```

A API usa a porta `3333` por padrão e publica os comprovantes em `/uploads`.

### 4. Configure e inicie o frontend

Em outro terminal:

```bash
cd web
```

```bash
npm install
```

Em desenvolvimento, `VITE_API_URL` pode ficar vazio porque o cliente usa `http://localhost:3333`. Para produção, copie o exemplo e configure a URL pública da API:

```bash
copy .env.example .env
```

```bash
npm run dev
```

O Vite mostrará o endereço local disponível, normalmente `http://localhost:5173`.

### Scripts disponíveis

**API**

| Script          | Comando executado                            | Função                                                 |
| --------------- | -------------------------------------------- | ------------------------------------------------------ |
| `npm run dev`   | `tsx watch src/server.ts`                    | Inicia a API com atualização automática na porta 3333. |
| `npm run build` | `prisma generate`                            | Gera o cliente Prisma.                                 |
| `npm run start` | `prisma migrate deploy && tsx src/server.ts` | Aplica migrations e inicia o servidor.                 |

**Web**

| Script            | Comando executado      | Função                                         |
| ----------------- | ---------------------- | ---------------------------------------------- |
| `npm run dev`     | `vite`                 | Inicia o servidor de desenvolvimento.          |
| `npm run build`   | `tsc -b && vite build` | Executa type-check e gera a build de produção. |
| `npm run lint`    | `oxlint`               | Analisa o código do frontend.                  |
| `npm run preview` | `vite preview`         | Serve localmente a build de produção.          |

<a name="limitacoes-conhecidas"></a>

## ⚠️ Limitações Conhecidas

- Não existem estados de solicitação como aprovado, rejeitado ou pendente no banco ou na interface.
- Gerentes podem consultar dados e comprovantes, mas não aprovam ou rejeitam registros.
- Funcionários não possuem tela de histórico ou acompanhamento das próprias solicitações.
- Não há filtros por categoria, valor, data ou estado; a busca gerencial considera apenas o nome do usuário.
- O cadastro público cria somente contas de funcionário.
- Não há testes automatizados nem pipeline de CI/CD versionado no repositório atual.
- Os arquivos ficam em `api/tmp/uploads`, portanto o ambiente precisa manter esse armazenamento disponível de forma persistente.

<a name="aprendizado"></a>

## 📚 Aprendizado

O projeto consolida uma arquitetura full-stack baseada em responsabilidades separadas: Express, Prisma e armazenamento local compõem a API; React, contexto de autenticação e serviços Axios compõem o cliente. A integração mostra como validação, JWT, autorização por papel, multipart e persistência relacional precisam trabalhar como partes de um mesmo fluxo.

O diagnóstico de carregamentos, navegação interna e modos de formulário também mostrou que dados assíncronos não devem decidir sozinhos qual experiência deve aparecer. Para aprofundar a implementação e as decisões técnicas, consulte as [Notas de Estudo](./docs/study-notes.md).

---

Desenvolvido por [Victor Martins](https://github.com/VictorMartinsD). Front-End Developer focado em aplicações web modernas e performance.

---

<div align="center">

## English Version

# refund-fullstack

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://refund-fullstack-ebon.vercel.app/)
[![Figma Design](https://img.shields.io/badge/Figma%20Design-UI%2FUX-FC4A1A?style=for-the-badge&logo=figma&logoColor=white)](https://www.figma.com/design/tRjNC8V86Xe1YT9Yv0U7Vg/Sistema-de-reembolso-2.0--Community-?node-id=3-376&p=f&t=4OtWF1n7SSFEb4Eo-0)
[![Product Spec](https://img.shields.io/badge/Product%20Spec-Documentation-64748b?style=for-the-badge&logo=jira&logoColor=white)](./docs/product-spec.md)
[![Study Notes](https://img.shields.io/badge/Study%20Notes-Documentation-7c3aed?style=for-the-badge&logo=bookstack&logoColor=white)](./docs/study-notes.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](./LICENSE)

</div>

<a name="about-the-project"></a>

## 📌 About the Project

**refund-fullstack** is a full-stack application for registering corporate expenses awaiting reimbursement. The project separates an Express API from a React interface: the API validates data, controls role-based access, persists records in SQLite through Prisma, and serves uploaded receipts; the interface allows employees to submit requests and managers to search and review records.

The core problem is bringing expense details and their receipts into one record associated with the employee. The application uses JWT authentication, role-based authorization, and validation at HTTP and form boundaries to keep the flow centralized and divided by responsibility.

<a name="preview-english"></a>

## 🖼️ Preview

<div align="center">
<img src="./web/public/refund-fullstack-preview.gif" alt="Desktop preview of the refund-fullstack application" width="900">
</div>

<details>
<summary>📱 View the Mobile Version</summary>

<div align="center">
<img src="./web/public/mobile-preview.jpeg" alt="Mobile preview of the refund-fullstack application" width="390">
</div>

</details>

<a name="product-overview"></a>

## 🎯 Product Overview

The product solves the separation between expense details and receipts by creating a single record associated with the employee. Employees can submit a complete request, while managers can locate records by employee name, browse pages, and open expense details and evidence.

For details on business rules and requirements, access the [Product Specification](https://github.com/VictorMartinsD/refund-fullstack/blob/main/docs/product-spec.md).

<a name="use-cases"></a>

## 🧩 Use Cases

- An employee creates an account and submits an expense with category, amount, and receipt.
- A manager uses the dashboard to search requests by employee name.
- A manager opens a request to review its data and receipt.
- An authenticated user updates the name or email in their profile.
- A user ends the session before accessing the system again.

<a name="features"></a>

## ✨ Features

- Employee sign-up with name, email, password, and password confirmation.
- Email-and-password authentication with JWT and session persistence in `localStorage`.
- Name and email updates for the authenticated user.
- Refund registration with name, category, positive amount, and receipt.
- Multipart upload limited to JPEG, JPG, and PNG files up to 3 MB.
- Paginated manager listing with five records per page and employee-name search.
- Request details and direct access to the receipt.
- Separate routes for `employee` and `manager` roles.
- Dashboard skeleton rows and loading states for asynchronous operations.

<a name="technologies-and-tools"></a>

## 🛠️ Technologies and Tools

### Frontend core

| Technology                                          | Version   | Function and architectural impact                                                                   |
| --------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------- |
| [React](https://react.dev/)                         | `^19.3.1` | Renders pages, forms, components, and application state under `web/src`.                            |
| [React DOM](https://react.dev/)                     | `^19.3.1` | Mounts the React application in the element configured by `web/src/main.tsx`.                       |
| [React Router](https://reactrouter.com/)            | `^7.18.5` | Defines public and role-specific private routes under `web/src/routes`.                             |
| [TypeScript](https://www.typescriptlang.org/)       | `~7.0.2`  | Provides static typing for pages, DTOs, authentication context, and services.                       |
| [Vite](https://vite.dev/)                           | `^8.3.6`  | Runs the development server and production build through the `dev`, `build`, and `preview` scripts. |
| [HTML](https://developer.mozilla.org/docs/Web/HTML) | `Native`  | Structures the elements rendered from JSX by React.                                                 |
| [CSS](https://developer.mozilla.org/docs/Web/CSS)   | `Native`  | Provides theme and visual adjustments alongside Tailwind utilities in `web/src/index.css`.          |

### API and data

| Technology                                                                  | Version   | Function and architectural impact                                                                                 |
| --------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------- |
| [Node.js](https://nodejs.org/)                                              | `Native`  | Runtime for the Express API and Node utilities used for uploads and server startup.                               |
| [Express](https://expressjs.com/)                                           | `^4.19.2` | Registers middleware, public and private routes, and the HTTP server in `api/src/app.ts` and `api/src/server.ts`. |
| [TypeScript](https://www.typescriptlang.org/)                               | `^5.7.3`  | Compiles the API with strict typing and the `@/*` alias configured in `api/tsconfig.json`.                        |
| [@prisma/client](https://www.npmjs.com/package/@prisma/client)              | `^6.2.1`  | Provides the generated Prisma client for controllers under `api/src/controllers`.                                 |
| [Prisma ORM](https://www.prisma.io/)                                        | `^6.2.1`  | Generates the client, runs migrations, and accesses the `User` and `Refunds` models in SQLite.                    |
| [SQLite](https://www.sqlite.org/)                                           | `Native`  | Local relational database defined by the Prisma datasource in `api/prisma/schema.prisma`.                         |
| [express-async-errors](https://github.com/davidbanham/express-async-errors) | `^3.1.1`  | Routes asynchronous controller exceptions to centralized error middleware.                                        |
| [CORS](https://github.com/expressjs/cors)                                   | `^2.8.5`  | Enables HTTP access between the frontend and API.                                                                 |
| [dotenv](https://github.com/motdotla/dotenv)                                | `^16.4.7` | Loads `JWT_SECRET` and environment variables configured in `api/.env`.                                            |

### Authentication, validation, and uploads

| Technology                                                   | Version                      | Function and architectural impact                                                  |
| ------------------------------------------------------------ | ---------------------------- | ---------------------------------------------------------------------------------- |
| [JSON Web Token](https://github.com/auth0/node-jsonwebtoken) | `^9.0.2`                     | Signs one-day sessions and identifies the authenticated user on private requests.  |
| [bcrypt](https://github.com/kelektiv/node.bcrypt.js)         | `^5.1.1`                     | Hashes passwords before persistence and verifies login credentials.                |
| [Zod](https://zod.dev/)                                      | API `^3.24.1` / Web `^4.6.7` | Validates API bodies, queries, and params plus refund form fields in the frontend. |
| [Multer](https://github.com/expressjs/multer)                | `^1.4.5-lts.1`               | Receives multipart receipts and writes them temporarily under `api/tmp`.           |

### Integration and interface

| Technology                                                                | Version   | Function and architectural impact                                                  |
| ------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------- |
| [Axios](https://axios-http.com/)                                          | `^1.21.1` | Centralizes `baseURL` and the `Authorization` header in `web/src/services/api.ts`. |
| [Tailwind CSS](https://tailwindcss.com/)                                  | `^4.3.5`  | Supplies utility classes used throughout React components and pages.               |
| [@tailwindcss/vite](https://tailwindcss.com/docs/installation/using-vite) | `^4.3.5`  | Integrates Tailwind into the Vite pipeline in `web/vite.config.ts`.                |
| [clsx](https://github.com/lukeed/clsx)                                    | `^2.1.1`  | Builds conditional class lists used for visual composition.                        |
| [tailwind-merge](https://github.com/dcastil/tailwind-merge)               | `^3.7.0`  | Resolves conflicting Tailwind classes in `web/src/utils/classMerge.ts`.            |

### Quality and development tools

| Technology                                                                         | Version    | Function and architectural impact                                                                                       |
| ---------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| [oxlint](https://oxc.rs/docs/guide/usage/linter.html)                              | `^1.90.0`  | Runs frontend static analysis through the `npm run lint` script.                                                        |
| [tsx](https://github.com/privatenumber/tsx)                                        | `^4.19.2`  | Runs API TypeScript in the `dev` and `start` scripts.                                                                   |
| [ts-node](https://typestrong.org/ts-node/)                                         | `^10.9.2`  | Declared in the API development environment for TypeScript execution; current scripts do not call it directly.          |
| [Prisma CLI](https://www.prisma.io/docs/reference/api-reference/command-reference) | `^6.2.1`   | Generates the client, applies development migrations, and runs deployment migrations.                                   |
| [@types/bcrypt](https://www.npmjs.com/package/@types/bcrypt)                       | `^5.0.2`   | Supplies TypeScript types for bcrypt usage in the API.                                                                  |
| [@types/cors](https://www.npmjs.com/package/@types/cors)                           | `^2.8.17`  | Supplies TypeScript types for the API CORS middleware.                                                                  |
| [@types/express](https://www.npmjs.com/package/@types/express)                     | `^5.0.0`   | Supplies types for Express requests, responses, and API middleware.                                                     |
| [@types/jsonwebtoken](https://www.npmjs.com/package/@types/jsonwebtoken)           | `^9.0.7`   | Supplies types for JWT signing and verification in the API.                                                             |
| [@types/multer](https://www.npmjs.com/package/@types/multer)                       | `^1.4.12`  | Types the `request.file` object used by the multipart upload flow.                                                      |
| [@types/node](https://www.npmjs.com/package/@types/node)                           | `^24.19.2` | Types native Node modules used by configuration and upload scripts.                                                     |
| [@types/react](https://www.npmjs.com/package/@types/react)                         | `^19.3.0`  | Supplies types for React components, props, and events in the frontend.                                                 |
| [@types/react-dom](https://www.npmjs.com/package/@types/react-dom)                 | `^19.3.0`  | Types React application mounting in the browser.                                                                        |
| [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react)                | `^6.1.2`   | Declared dependency for React integration with Vite; it is not registered in `web/vite.config.ts` in the current state. |

There are no automated tests, versioned CI/CD pipeline, Docker container, or external API used by the backend in the current project.

<a name="architecture-and-technical-decisions"></a>

## 🏗️ Architecture and Technical Decisions

### Project structure

```text
refund-fullstack/
├── README.md
├── LICENSE
├── docs/
│   ├── product-spec.md
│   ├── study-notes.md
│   └── debug-relatorio-flashes-de-carregamento.md
├── api/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── dev.db
│   │   └── migrations/
│   ├── tmp/
│   │   └── uploads/
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── configs/
│       ├── controllers/
│       ├── database/
│       ├── middlewares/
│       ├── providers/
│       ├── routes/
│       ├── types/
│       └── utils/
└── web/
    ├── package.json
    ├── vite.config.ts
    ├── .env.example
    ├── public/
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── index.css
        ├── components/
        ├── contexts/
        ├── dtos/
        ├── hooks/
        ├── pages/
        ├── routes/
        ├── services/
        └── utils/
```

The API separates HTTP input, validation, authorization, persistence, and file storage. `routes` organizes endpoints, `controllers` validate input with Zod and execute Prisma operations, `middlewares` enforce authentication and role rules, and `DiskStorage` moves files from the temporary folder to the directory published at `/uploads`.

On the frontend, `AuthProvider` restores the session from `localStorage`, Axios reuses the JWT, and the route set changes according to the `employee` or `manager` role. The creation flow first sends the file to `/uploads`, then sends reimbursement data to `/refunds`.

Key decisions include validation at application boundaries, backend-enforced authorization, `params.id` as the detail-view indicator, and skeleton rows that distinguish the initial load from an existing list.

<a name="run-locally"></a>

## ▶️ Run Locally

Prerequisites: Node.js and npm.

### 1. Clone the repository

```bash
git clone https://github.com/VictorMartinsD/refund-fullstack.git
```

### 2. Enter the project directory

```bash
cd refund-fullstack
```

### 3. Configure and start the API

```bash
cd api
```

Copy the example file:

```bash
copy .env.example .env
```

Set `JWT_SECRET` in `.env`.

```bash
npm install
```

```bash
npx prisma generate
```

```bash
npx prisma migrate dev
```

```bash
npm run dev
```

The API uses port `3333` by default and publishes receipts at `/uploads`.

### 4. Configure and start the frontend

In another terminal:

```bash
cd web
```

```bash
npm install
```

During development, `VITE_API_URL` can remain empty because the client uses `http://localhost:3333`. For production, copy the example and configure the public API URL:

```bash
copy .env.example .env
```

```bash
npm run dev
```

Vite displays the available local address, normally `http://localhost:5173`.

### Available scripts

**API**

| Script          | Executed command                             | Purpose                                            |
| --------------- | -------------------------------------------- | -------------------------------------------------- |
| `npm run dev`   | `tsx watch src/server.ts`                    | Starts the API with automatic reload on port 3333. |
| `npm run build` | `prisma generate`                            | Generates the Prisma client.                       |
| `npm run start` | `prisma migrate deploy && tsx src/server.ts` | Applies migrations and starts the server.          |

**Web**

| Script            | Executed command       | Purpose                                                |
| ----------------- | ---------------------- | ------------------------------------------------------ |
| `npm run dev`     | `vite`                 | Starts the development server.                         |
| `npm run build`   | `tsc -b && vite build` | Runs type-checking and generates the production build. |
| `npm run lint`    | `oxlint`               | Analyzes frontend code.                                |
| `npm run preview` | `vite preview`         | Locally serves the production build.                   |

<a name="known-limitations"></a>

## ⚠️ Known Limitations

- Request states such as approved, rejected, or pending do not exist in the database or interface.
- Managers can review data and receipts but cannot approve or reject requests.
- Employees do not have a history or status-tracking screen for their requests.
- There are no category, amount, date, or status filters; manager search considers only the employee name.
- Public sign-up creates employee accounts only.
- The repository has no automated tests or versioned CI/CD pipeline.
- Files remain under `api/tmp/uploads`, so the runtime environment must provide persistent storage.

<a name="learnings"></a>

## 📚 Learnings

The project establishes a full-stack architecture with separated responsibilities: Express, Prisma, and local storage form the API, while React, authentication context, and Axios services form the client. The integration demonstrates how validation, JWT, role authorization, multipart uploads, and relational persistence must work as parts of a single flow.

The investigation of loading states, internal navigation, and form modes also showed that asynchronous data alone should not decide which experience appears. For implementation details and technical decisions, consult the [Study Notes](./docs/study-notes.md).

---

Developed by [Victor Martins](https://github.com/VictorMartinsD). Front-End Developer focused on modern web applications and performance.
