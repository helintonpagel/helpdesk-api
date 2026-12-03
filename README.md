# HelpDesk API

API REST para gerenciamento e acompanhamento de chamados de suporte técnico interno. A aplicação organiza o ciclo completo de atendimento — desde o cadastro de solicitantes, técnicos e categorias até a abertura, atribuição, filtragem, conclusão e contabilização de chamados — garantindo integridade referencial, exclusão lógica (_soft delete_) e validação das regras de negócio.

## Tecnologias Utilizadas

- **Node.js** (v18+) e **JavaScript (ES Modules)** — ambiente de execução, linguagem base e testes nativos (`node:test`)
- **Express.js** — roteamento, middlewares e construção da API REST
- **MariaDB** — banco de dados relacional
- **mysql2 (`mysql2/promise`)** — driver assíncrono com pool de conexões e consultas parametrizadas
- **OpenAPI 3.0** e **Swagger UI (`swagger-ui-express` / `yaml`)** — especificação e documentação interativa da API
- **dotenv** — carregamento e gerenciamento de variáveis de ambiente
- **cors** e **helmet** — controle de acesso entre origens (CORS) e cabeçalhos de segurança HTTP

## Pré-requisitos

- **Node.js** (v18 ou superior)
- **MariaDB** (compatível com MySQL 8+)
- **Git**

## Configuração e Instalação

1. **Clone o repositório:**

   ```bash
   git clone https://github.com/helintonpagel/helpdesk-api.git
   cd helpdesk-api
   ```

2. **Instale as dependências:**

   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente:**

   Copie o arquivo `.env.example` para `.env` e preencha com as credenciais do seu banco de dados local:

   ```bash
   cp .env.example .env
   ```

   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=seu_usuario
   DB_PASS=sua_senha
   DB_NAME=helpdesk_db
   ```

4. **Crie o banco de dados e popule os dados iniciais (opcional):**

   ```bash
   mariadb -u seu_usuario -p < database/helpdesk.sql
   mariadb -u seu_usuario -p < database/helpdesk_seed.sql
   ```

5. **Inicie o servidor:**
   - Desenvolvimento (com recarregamento automático via `--watch`):
     ```bash
     npm run dev
     ```
   - Produção:
     ```bash
     npm start
     ```

   A API estará disponível em `http://localhost:3000` (verifique a conexão com o banco em `GET /health`).

## Documentação e Testes

- **Swagger UI (Documentação Interativa):** acesse `http://localhost:3000/docs` com o servidor em execução para explorar e testar todos os endpoints pelo navegador. A especificação OpenAPI 3.0 também está disponível em JSON em `GET /docs/openapi.json` e no arquivo `docs/openapi.yaml`.
- **Testes Automatizados:** com o banco populado pelas seeds, execute a suíte nativa do Node.js:
  ```bash
  npm test
  ```
- **Lint e Formatação:** verifique ou corrija automaticamente o padrão de código com ESLint e Prettier:
  ```bash
  npm run lint
  npm run format
  npm run format:check
  ```
- **Requisições Manuais:** os arquivos da pasta `requests/` (`categories.rest`, `requesters.rest`, `technicians.rest` e `tickets.rest`) podem ser executados diretamente com a extensão **REST Client** no VS Code.

---

## Vocabulário

- **Solicitante**: Pessoa que pode abrir chamados.
- **Técnico**: Profissional que pode ser designado para atender chamados.
- **Categoria**: Classificação que identifica a natureza dos chamados.
- **Chamado**: Registro de uma solicitação de suporte técnico.
- **Status**: Situação de um chamado em relação ao seu atendimento.
- **Prioridade**: Grau de urgência atribuído a um chamado.
- **Solução**: Descrição das medidas adotadas para resolver um chamado.
- **Registro ativo**: Registro válido no sistema que ainda não foi excluído e está disponível para novas operações e consultas.

## Fatos do Domínio

### Atributos

- Solicitante possui nome.
- Solicitante possui e-mail.
- Solicitante possui setor.
- Técnico possui nome.
- Técnico possui e-mail.
- Categoria possui nome.
- Categoria possui descrição.
- Chamado possui título.
- Chamado possui descrição.
- Chamado possui status.
- Chamado possui prioridade.
- Chamado possui solução.
- Chamado possui data de criação.

### Associações

- Chamado é aberto por solicitante.
- Chamado é atribuído a técnico.
- Chamado é classificado em categoria.

### Fatos Derivados

- Cada status de chamado possui uma quantidade de chamados.

## Regras de Negócio

### Restrições de Obrigatoriedade

- RN-01 — Cada solicitante deve possuir nome.
- RN-02 — Cada solicitante deve possuir e-mail.
- RN-03 — Cada solicitante deve possuir setor.
- RN-04 — Cada técnico deve possuir nome.
- RN-05 — Cada técnico deve possuir e-mail.
- RN-06 — Cada categoria deve possuir nome.
- RN-07 — Cada categoria deve possuir descrição.
- RN-08 — Cada chamado deve possuir título.
- RN-09 — Cada chamado deve possuir descrição.
- RN-10 — Cada chamado deve possuir status.
- RN-11 — Cada chamado deve possuir prioridade.
- RN-12 — Cada chamado deve possuir data de criação.

### Restrições de Unicidade

- RN-13 — Dois solicitantes distintos com registro ativo não podem possuir o mesmo e-mail.
- RN-14 — Dois técnicos distintos com registro ativo não podem possuir o mesmo e-mail.

### Restrições de Estado

- RN-15 — O status de cada chamado deve ser um dos seguintes valores: `OPEN`, `IN_PROGRESS`, `CLOSED`.
- RN-16 — Cada chamado deve possuir status `OPEN` ao ser criado.
- RN-17 — Cada chamado com status `IN_PROGRESS` deve possuir um técnico atribuído.
- RN-18 — Cada chamado com status `CLOSED` deve possuir uma solução.
- RN-19 — A prioridade de cada chamado deve ser um dos seguintes valores: `LOW`, `MEDIUM`, `HIGH`.

### Restrições de Integridade

- RN-20 — Cada chamado deve ser aberto por exatamente um solicitante.
- RN-21 — Cada solicitante deve ter registro ativo ao ser associado a um chamado.
- RN-22 — Cada chamado pode ser designado a no máximo um técnico.
- RN-23 — Cada técnico deve ter registro ativo ao ser designado a um chamado.
- RN-24 — Cada chamado deve ser classificado em exatamente uma categoria.
- RN-25 — Cada categoria deve ter registro ativo ao ser associada a um chamado.

### Derivações

- RN-26 — A quantidade de chamados em determinado status é igual ao número de chamados que possuem esse status.

## Requisitos Funcionais

### Solicitantes

- RF-01 — Permitir cadastrar um solicitante. `POST /requesters`
- RF-02 — Permitir listar os solicitantes com registro ativo. `GET /requesters`
- RF-03 — Permitir consultar os dados de um solicitante com registro ativo. `GET /requesters/:id`
- RF-04 — Permitir atualizar os dados de um solicitante com registro ativo. `PUT /requesters/:id`
- RF-05 — Permitir excluir um solicitante. `DELETE /requesters/:id`

### Técnicos

- RF-06 — Permitir cadastrar um técnico. `POST /technicians`
- RF-07 — Permitir listar os técnicos com registro ativo. `GET /technicians`
- RF-08 — Permitir consultar os dados de um técnico com registro ativo. `GET /technicians/:id`
- RF-09 — Permitir atualizar os dados de um técnico com registro ativo. `PUT /technicians/:id`
- RF-10 — Permitir excluir um técnico. `DELETE /technicians/:id`

### Categorias

- RF-11 — Permitir cadastrar uma categoria. `POST /categories`
- RF-12 — Permitir listar as categorias com registro ativo. `GET /categories`
- RF-13 — Permitir consultar os dados de uma categoria com registro ativo. `GET /categories/:id`
- RF-14 — Permitir atualizar os dados de uma categoria com registro ativo. `PUT /categories/:id`
- RF-15 — Permitir excluir uma categoria. `DELETE /categories/:id`

### Chamados

- RF-16 — Permitir cadastrar um chamado. `POST /tickets`
- RF-17 — Permitir listar os chamados com registro ativo. `GET /tickets`
- RF-18 — Permitir consultar os dados de um chamado com registro ativo. `GET /tickets/:id`
- RF-19 — Permitir atualizar os dados de um chamado com registro ativo, incluindo prioridade, status, solução e técnico responsável. `PUT /tickets/:id`
- RF-20 — Permitir excluir um chamado. `DELETE /tickets/:id`

### Consultas e Relatórios

- RF-21 — Permitir consultar chamados com registro ativo filtrados por categoria. `GET /tickets?category_id={category_id}`
- RF-22 — Permitir consultar chamados com registro ativo filtrados por status. `GET /tickets?status={status}`
- RF-23 — Permitir consultar chamados com registro ativo filtrados por prioridade. `GET /tickets?priority={priority}`
- RF-24 — Permitir consultar a quantidade de chamados com registro ativo por status. `GET /tickets/count-by-status`

### Requisitos Transversais

- RF-25 — Rejeitar operações que violem regras de negócio ou restrições de obrigatoriedade, retornando uma mensagem que identifique o problema.
- RF-26 — Retornar um código de status HTTP correspondente ao resultado de cada operação.
- RF-27 — Retornar o status HTTP `404 Not Found` quando uma operação solicitar um recurso individual inexistente.

## Requisitos Não Funcionais

- RNF-01 — A API deve ser desenvolvida em JavaScript utilizando Node.js e Express.js.
- RNF-02 — O sistema deve utilizar o banco de dados relacional MariaDB e a biblioteca `mysql2/promise` para gerenciar a persistência das informações.
- RNF-03 — As consultas SQL que utilizam valores provenientes de entradas externas devem ser parametrizadas para prevenir injeção de SQL.
- RNF-04 — O gerenciamento das configurações sensíveis deve ser feito por meio de variáveis de ambiente utilizando a biblioteca `dotenv`.
