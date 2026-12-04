<h1 align="center">Especificação de Produto — refund-fullstack</h1>

<div align="center">

[![Repositório](https://img.shields.io/badge/Reposit%C3%B3rio-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/VictorMartinsD/refund-fullstack)
[![Acessar Deploy](https://img.shields.io/badge/Acessar%20Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://refund-fullstack-ebon.vercel.app/)
[![Figma Design](https://img.shields.io/badge/Figma%20Design-UI%2FUX-FC4A1A?style=for-the-badge&logo=figma&logoColor=white)](https://www.figma.com/design/tRjNC8V86Xe1YT9Yv0U7Vg/Sistema-de-reembolso-2.0--Community-?node-id=3-376&p=f&t=4OtWF1n7SSFEb4Eo-0)
[![Notas de Estudo](https://img.shields.io/badge/Notas%20de%20Estudo-Documenta%C3%A7%C3%A3o-7c3aed?style=for-the-badge&logo=bookstack&logoColor=white)](https://github.com/VictorMartinsD/refund-fullstack/blob/main/docs/study-notes.md)
[![License: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](https://github.com/VictorMartinsD/refund-fullstack/blob/main/LICENSE)

</div>

<a id="sumario"></a>

<div align="center">

## Sumário | Summary

| Português                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | English                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Visão Geral do Produto](#visao-geral-do-produto)<br>[Problema](#problema)<br>[Objetivo do Produto](#objetivo-do-produto)<br>[Usuário-Alvo](#usuario-alvo)<br>[Funcionalidades](#funcionalidades)<br>[Regras de Negócio](#regras-de-negocio)<br>[Fluxo do Usuário](#fluxo-do-usuario)<br>[MVP](#mvp)<br>[Decisões de Produto](#decisoes-de-produto)<br>[Limitações Atuais](#limitacoes-atuais)<br>[Próximos Passos](#proximos-passos)<br>[Métricas de Sucesso](#metricas-de-sucesso) | [Product Overview](#product-overview)<br>[Problem](#problem)<br>[Product Objective](#product-objective)<br>[Target User](#target-user)<br>[Features](#features)<br>[Business Rules](#business-rules)<br>[User Flow](#user-flow)<br>[MVP](#mvp-english)<br>[Product Decisions](#product-decisions)<br>[Current Limitations](#current-limitations)<br>[Next Steps](#next-steps)<br>[Success Metrics](#success-metrics) |

</div>

<a id="visao-geral-do-produto"></a>

## 1 — Visão Geral do Produto

O refund-fullstack organiza solicitações de reembolso de despesas corporativas em um único fluxo. Funcionários podem registrar uma despesa com descrição, categoria, valor e comprovante; gerentes podem consultar as solicitações e seus comprovantes. O produto reúne as informações necessárias para encaminhar uma despesa para análise, embora ainda não inclua um processo de decisão dentro do sistema.

<a id="problema"></a>

## 2 — Problema

Sem um registro centralizado, funcionários e responsáveis pela análise precisam reunir os dados da despesa e o comprovante por meios separados. Isso dificulta identificar a que despesa cada comprovante corresponde e consultar as solicitações recebidas. O produto atende à necessidade de registrar essas informações em um formato comum e facilitar sua consulta.

<a id="objetivo-do-produto"></a>

## 3 — Objetivo do Produto

Permitir que um funcionário registre uma despesa para reembolso com as informações essenciais e que um gerente consulte as solicitações recebidas. O resultado é um registro organizado, associado ao funcionário e acompanhado de um comprovante, pronto para análise posterior.

<a id="usuario-alvo"></a>

## 4 — Usuário-Alvo

- **Funcionários:** pessoas que precisam solicitar o reembolso de despesas corporativas e anexar o comprovante correspondente. Não precisam de conhecimento técnico para utilizar o fluxo.
- **Gerentes:** responsáveis por consultar solicitações registradas e abrir seus detalhes e comprovantes.

O cadastro público disponível cria contas de funcionário. O acesso de gerente é destinado a contas com esse perfil, mas a interface não oferece um fluxo para criar ou promover gerentes.

<a id="funcionalidades"></a>

## 5 — Funcionalidades

- **Cadastro de funcionário:** a pessoa informa nome, e-mail, senha e confirmação da senha. O sistema cria a conta quando os dados são válidos e o e-mail ainda não está cadastrado.
- **Entrada e saída da conta:** o usuário informa e-mail e senha para acessar o sistema e pode encerrar a sessão pela opção de saída.
- **Registro de solicitação:** o funcionário informa um nome para a despesa, escolhe uma categoria, informa o valor e anexa um comprovante. Após o envio, recebe uma confirmação de que a solicitação foi registrada.
- **Consulta de solicitações:** o gerente visualiza uma lista com o nome do funcionário, a descrição da despesa, a categoria e o valor. A lista permite pesquisar pelo nome do funcionário e navegar entre páginas.
- **Consulta de detalhes:** ao abrir uma solicitação, o gerente vê os dados registrados e pode abrir o comprovante, quando disponível.

<a id="regras-de-negocio"></a>

## 6 — Regras de Negócio

- O cadastro exige nome com pelo menos dois caracteres, e-mail válido, senha com pelo menos seis caracteres e confirmação igual à senha.
- Um e-mail já cadastrado não pode ser usado para criar outra conta.
- O cadastro pela interface cria um perfil de funcionário.
- Uma solicitação precisa conter nome, categoria, valor positivo e comprovante.
- O nome da solicitação deve ter pelo menos três caracteres na interface.
- As categorias disponíveis são Alimentação, Outros, Serviços, Transporte e Hospedagem.
- O comprovante deve ser uma imagem JPEG, JPG ou PNG e ter no máximo 3 MB.
- A solicitação fica associada ao funcionário que a enviou.
- Gerentes podem consultar solicitações e detalhes; funcionários não têm acesso à lista de consulta de gerentes pela interface.
- A lista de gerentes pode ser filtrada pelo nome do funcionário e é apresentada em páginas de cinco solicitações, das mais recentes para as mais antigas.
- O sistema não define um valor máximo para a despesa.
- O registro da solicitação não altera seu estado para aprovada ou rejeitada; essas decisões não fazem parte do fluxo disponível.

<a id="fluxo-do-usuario"></a>

## 7 — Fluxo do Usuário

### Funcionário

1. Acessa o sistema e entra com sua conta ou cria um cadastro.
2. Informa o nome da despesa, seleciona uma categoria e informa o valor.
3. Anexa uma imagem do comprovante dentro dos formatos e do tamanho aceitos.
4. Envia a solicitação.
5. Recebe uma confirmação de envio e a orientação de aguardar a análise.

### Gerente

1. Acessa o sistema com uma conta de gerente.
2. Consulta a lista de solicitações, organizada da mais recente para a mais antiga.
3. Se necessário, pesquisa pelo nome do funcionário ou navega pelas páginas.
4. Abre uma solicitação para consultar seus dados e acessar o comprovante.

<a id="mvp"></a>

## 8 — MVP (Minimum Viable Product)

O núcleo do produto é o registro de uma despesa de funcionário com categoria, valor e comprovante, seguido pela consulta dessas informações por um gerente. Sem o envio da solicitação ou a possibilidade de consultar o registro e sua evidência, o sistema não cumpre seu propósito principal.

<a id="decisoes-de-produto"></a>

## 9 — Decisões de Produto

- **Separação entre funcionário e gerente:** cada perfil tem uma tarefa principal distinta: registrar despesas ou consultar solicitações.
- **Comprovante obrigatório:** vincular uma evidência à solicitação dá ao responsável pela análise acesso ao documento relacionado à despesa.
- **Categorias predefinidas:** opções comuns ajudam a organizar os registros de forma consistente.
- **Confirmação após o envio:** a mensagem informa que o registro foi concluído e orienta o funcionário sobre a etapa seguinte.
- **Pesquisa pelo nome do funcionário e paginação:** esses recursos ajudam o gerente a localizar solicitações em uma lista que pode crescer.

<a id="limitacoes-atuais"></a>

## 10 — Limitações Atuais

- O sistema não registra nem apresenta estados como pendente, aprovado ou rejeitado.
- Gerentes não podem aprovar, rejeitar, editar ou comentar uma solicitação.
- Funcionários não têm uma tela para consultar o histórico ou o andamento de suas solicitações.
- A confirmação orienta o funcionário a aguardar contato do setor financeiro, mas o sistema não oferece acompanhamento nem canal de comunicação.
- A pesquisa considera apenas o nome do funcionário; não há filtros por categoria, valor, data ou decisão.
- O cadastro disponível para usuários não permite criar contas de gerente.
- Não há um limite máximo de valor definido para as solicitações.

<a id="proximos-passos"></a>

## 11 — Próximos Passos

- Adicionar estados de acompanhamento e permitir que gerentes aprovem ou rejeitem solicitações com justificativa.
- Disponibilizar ao funcionário o histórico e o andamento de cada solicitação.
- Informar o funcionário quando houver uma decisão ou atualização.
- Ampliar a pesquisa e os filtros para incluir período, categoria, valor e estado.
- Definir regras configuráveis para limites de valores e categorias elegíveis.
- Oferecer uma visão consolidada do volume e dos valores solicitados e decididos.

<a id="metricas-de-sucesso"></a>

## 12 — Métricas de Sucesso

- Proporção de solicitações enviadas sem erros de preenchimento ou envio.
- Tempo necessário para concluir o registro de uma despesa.
- Proporção de solicitações com os dados e comprovantes necessários para análise.
- Tempo necessário para um gerente localizar e consultar uma solicitação.
- Proporção de solicitações que chegam a uma decisão dentro do processo de análise, após a inclusão desse fluxo.
- Frequência de solicitações devolvidas por falta de informações ou comprovantes.

Esses indicadores são sugestões para avaliar o produto; o sistema não apresenta métricas ou relatórios de desempenho atualmente.

---

Documento de produto elaborado por [Victor Martins](https://github.com/VictorMartinsD).

Este documento descreve a visão funcional e estratégica do sistema.

---

<div align="center">

## ENGLISH VERSION

# Product Specification — refund-fullstack

[![Repository](https://img.shields.io/badge/Repository-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/VictorMartinsD/refund-fullstack)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://refund-fullstack-ebon.vercel.app/)
[![Figma Design](https://img.shields.io/badge/Figma%20Design-UI%2FUX-FC4A1A?style=for-the-badge&logo=figma&logoColor=white)](https://www.figma.com/design/tRjNC8V86Xe1YT9Yv0U7Vg/Sistema-de-reembolso-2.0--Community-?node-id=3-376&p=f&t=4OtWF1n7SSFEb4Eo-0)
[![Study Notes](https://img.shields.io/badge/Study%20Notes-Documentation-7c3aed?style=for-the-badge&logo=bookstack&logoColor=white)](https://github.com/VictorMartinsD/refund-fullstack/blob/main/docs/study-notes.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](https://github.com/VictorMartinsD/refund-fullstack/blob/main/LICENSE)

</div>

<a id="product-overview"></a>

## 1 — Product Overview

refund-fullstack organizes corporate expense reimbursement requests in a single workflow. Employees can record an expense with a description, category, amount, and receipt; managers can review requests and their receipts. The product gathers the information needed to submit an expense for review, although it does not yet include an in-system decision process.

<a id="problem"></a>

## 2 — Problem

Without a centralized record, employees and reviewers need to gather expense details and receipts through separate channels. This makes it harder to identify which expense a receipt belongs to and to review incoming requests. The product addresses the need to record this information in a consistent format and make it easier to review.

<a id="product-objective"></a>

## 3 — Product Objective

Enable an employee to submit an expense for reimbursement with the essential information and allow a manager to review submitted requests. The result is an organized record associated with the employee and accompanied by a receipt, ready for further review.

<a id="target-user"></a>

## 4 — Target User

- **Employees:** people who need to request reimbursement for corporate expenses and attach the corresponding receipt. No technical expertise is required to use the workflow.
- **Managers:** people responsible for reviewing submitted requests and opening their details and receipts.

The available public sign-up creates employee accounts. Manager access is intended for accounts with that role, but the interface does not provide a workflow for creating or promoting managers.

<a id="features"></a>

## 5 — Features

- **Employee sign-up:** the user enters a name, email, password, and password confirmation. The system creates the account when the information is valid and the email is not already registered.
- **Sign-in and sign-out:** users enter their email and password to access the system and can end their session using the sign-out option.
- **Request submission:** the employee enters an expense name, selects a category, enters an amount, and attaches a receipt. After submission, the employee receives confirmation that the request was recorded.
- **Request review:** the manager sees a list showing the employee's name, expense description, category, and amount. The list can be searched by employee name and browsed page by page.
- **Request details:** when opening a request, the manager sees its recorded information and can open the receipt when it is available.

<a id="business-rules"></a>

## 6 — Business Rules

- Sign-up requires a name of at least two characters, a valid email address, a password of at least six characters, and a matching password confirmation.
- An email address that is already registered cannot be used to create another account.
- Sign-up through the interface creates an employee profile.
- A request must include a name, a category, a positive amount, and a receipt.
- The request name must contain at least three characters in the interface.
- Available categories are Food, Others, Services, Transportation, and Accommodation.
- The receipt must be a JPEG, JPG, or PNG image no larger than 3 MB.
- Each request is associated with the employee who submitted it.
- Managers can review requests and their details; employees do not have access to the manager request list through the interface.
- The manager's list can be filtered by employee name and displays five requests per page, from newest to oldest.
- The system does not define a maximum expense amount.
- Submitting a request does not change it to an approved or rejected state; those decisions are not part of the available workflow.

<a id="user-flow"></a>

## 7 — User Flow

### Employee

1. Opens the system and signs in or creates an account.
2. Enters the expense name, selects a category, and enters the amount.
3. Attaches a receipt image that meets the accepted format and size requirements.
4. Submits the request.
5. Receives a submission confirmation and instructions to wait for review.

### Manager

1. Opens the system using a manager account.
2. Reviews the request list, ordered from newest to oldest.
3. Searches by employee name or browses the pages as needed.
4. Opens a request to review its details and access its receipt.

<a id="mvp-english"></a>

## 8 — MVP (Minimum Viable Product)

The product's core is an employee's submission of an expense with its category, amount, and receipt, followed by a manager's review of that information. Without request submission or the ability to review the record and its supporting evidence, the system cannot fulfill its primary purpose.

<a id="product-decisions"></a>

## 9 — Product Decisions

- **Separate employee and manager roles:** each role has a distinct primary task: submitting expenses or reviewing requests.
- **Required receipt:** attaching evidence to a request gives the reviewer access to the document associated with the expense.
- **Predefined categories:** common options help organize records consistently.
- **Confirmation after submission:** the message confirms that the request was recorded and tells the employee what to expect next.
- **Employee-name search and pagination:** these features help managers find requests as the list grows.

<a id="current-limitations"></a>

## 10 — Current Limitations

- The system does not record or display states such as pending, approved, or rejected.
- Managers cannot approve, reject, edit, or comment on a request.
- Employees do not have a page to review their request history or progress.
- The confirmation tells employees to wait for contact from the finance department, but the system does not provide request tracking or a communication channel.
- Search only considers the employee's name; there are no filters by category, amount, date, or decision.
- The user sign-up flow does not allow manager accounts to be created.
- No maximum request amount is defined.

<a id="next-steps"></a>

## 11 — Next Steps

- Add request statuses and allow managers to approve or reject requests with a reason.
- Give employees access to their request history and status.
- Notify employees when a decision or update is made.
- Expand search and filtering to include date range, category, amount, and status.
- Define configurable rules for expense limits and eligible categories.
- Provide a consolidated view of request volumes and amounts submitted and decided.

<a id="success-metrics"></a>

## 12 — Success Metrics

- Share of requests submitted without data-entry or submission errors.
- Time required to complete an expense request.
- Share of requests containing the information and receipts needed for review.
- Time required for a manager to find and review a request.
- Share of requests that reach a decision within the review process, once that workflow is added.
- Frequency of requests returned because of missing information or receipts.

These indicators are suggestions for evaluating the product; the system does not currently provide performance metrics or reports.

---

Product document prepared by [Victor Martins](https://github.com/VictorMartinsD).

This document describes the functional and strategic vision of the system.
