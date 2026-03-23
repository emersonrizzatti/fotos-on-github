# Plano de Implementação: Fotos no GitHub

Este plano visa estruturar as bases de arquitetura e código necessárias para atender os requisitos recém-refinados da aplicação web **Fotos no GitHub**. A construção será dividida em um Frontend interativo (React) e um Backend orquestrador (Node.js).

O plano detalha a construção do alicerce do projeto que garantirá:
1. Sessões Stateless resistentes a reinícios de instâncias gratuitas na Render.
2. Segurança via controle por Allow-list de Repositório.
3. Tratamento otimizado de limite de rede e GitHub API usando lotes fracionados.
4. Interface rica usando o template `frontend-ui-dark-ts`.

---

## Estrutura do Monorepo

```
d:/Downloads/fotos-on-github/
├── backend/                  # Serviço de Orquestração / API
│   ├── src/
│   │   ├── controllers/      # Lógica de Controle
│   │   ├── middlewares/      # Interceptadores (ex: Validação JWE Cookie)
│   │   ├── routes/           # Mapeamento API
│   │   ├── services/         # Hubs de integração (Google, GitHub, JWT)
│   │   └── server.ts         # Ponto de inicialização do Express
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                 # Static Web App
│   ├── public/
│   ├── src/
│   │   ├── components/       # Interface da skill `frontend-ui-dark-ts`
│   │   ├── lib/              # Utils, clientes de API
│   │   ├── pages/            # Telas da Aplicação
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── tsconfig.json
```

## Proposed Changes

### Backend
Inicialização limpa de uma API REST usando pacotes enxutos focados nas demandas reais.

#### [NEW] `backend/package.json`
- Framework Core: `express`.
- Middlewares vitais: `cookie-parser`, `cors` e `multer` (para recebimento inicial do `.zip`).
- Dependências de Negócio: `zod` (validação de payloads), `jose` (Criação e leitura de JWE Criptografado sem depender de estados globais) e integração nativa com o Node18+ `fetch` global.
- Logs: `@sentry/node` (Para tratamento de resiliência e erros de rede - opcional para o MVP mas mapeado).

#### [NEW] `backend/src/server.ts`
- Inicialização simples atrelada a uma porta variável `PORT`.
- Configuração do CORS aceitando explicitamente a porta de origem do Vite (`http://localhost:5173`) e flag `credentials: true`.

#### [NEW] `backend/src/services/session.ts`
- Módulo `jose`:
  Criar lógicas de `encryptSession` e `decryptSession`. As chaves do usuário (access_token_github, nome, avatar) serão compactadas, assinadas com um `JWT_SECRET` local do sistema e emitidas numa string JWT (JWE). 

#### [NEW] `backend/src/routes/auth.routes.ts`
- Três controllers mínimos:
  - `GET /api/auth/github`: Redireciona o browser pro OAuth do GitHub pedindo `repo`.
  - `GET /api/auth/github/callback`: Troca o Code por Chaves. Confere API do Github pedindo `colaboradores` do `AUTH_REPO`. Se o login não estiver na lista: exibe view de erro. Se estiver: injeta o Cookie JWE e redireciona para o Front-end `/dashboard`.
  - `POST /api/auth/logout`: Endpoint para fazer clear do Cookie e matar a sessão local do navegador.

#### [NEW] `backend/src/routes/upload.routes.ts`
- `POST /api/upload/zip`: Endpoint *Multer* que recebe um pedaço ou o próprio .Zip e extrai seus arquivos usando as APIs do github (`PUT /repos/...`).
- `POST /api/upload/link`: Endpoint focado na origem Google Drive/Fotos.

### Frontend
Incorporação das fundações propostas pela skill.

#### [NEW] `frontend/package.json` & Configurações
- Vite React TSX.
- `framer-motion`, `clsx`, `tailwindcss`, `react-router-dom`, `zod`.
- Criação dos mapeamentos da skill de `globals.css` e tailwindconfig para as cores padrão da Interface Web.

#### [NEW] `frontend/src/lib/api.ts`
- Função vital: Envolver as instâncias nativas do sistema com configuração de envio de Cookie em requisições de API cruzadas (`credentials: 'include'`).
- Inserir um interceptador capaz de injetar a lógica da Extensão da Resiliência **(RF-14)**: *Exponential Backoff*. Quando o Servidor responder erros 5XX, a requisição dorme progressivamente (2s, 4s) e tenta de novo.

#### [NEW] `frontend/src/pages/Dashboard.tsx`
- Tela que permite a leitura e a interface responsiva da "Seleção da Origem" com 3 grandes botões que abrem modalidades ou inputs separados: Link Drive, Link Fotos ou Upload de Arquivo Local (.Zip).

---

## Verification Plan

Como a aplicação será gerada a partir do chão de fábrica (zero source files), teremos como meta as validações essenciais de funcionamento integrado ponta a ponta. A verificação primária unirá interações manuais guiadas no browser por humanos ou agentes e monitoramento autônomo.

### Etapa 1: Injeção Básica e Inicialização
1. Rodar Terminal 1: `cd frontend && npm install && npm run dev`
2. Rodar Terminal 2: `cd backend && npm install && npm run dev`
3. Acessar `http://localhost:5173`. A UI básica do dark-mode com os botões de seleção de origem deve carregar instantaneamente.

### Etapa 2: Validação da Allow-list de Login
1. Preencher um repositório fictício na variável `AUTH_REPO` na API rodando (`.env`).
2. Solicitar o Login no Front-end com a conta de Github em homologação.
3. Se não adicionado, a API negará o JWE Cookie.
4. Ao adicionar na origem no GitHub real, o redirecionamento com sucesso ativará as páginas logadas. 

### Etapa 3: Validação da Sessão Stateless 
1. Após um login com sucesso (Cookie Httponly no storage do painel do developer `F12`), encerrar rudemente o servidor backend com `CTRL+C`.
2. Ligar o servidor em seguida.
3. Fazer F5 na página local. Como não há bancos de dados e a Render "esqueceu" os ciclos locais, se o servidor for capaz de continuar fornecendo as APIs seguras (lendo o Cookie JWT do usuário), provaremos a super-resiliência da solução.

### Etapa 4: Exponential Backoff (Validação do Front)
1. Iniciar upload de um pequeno `Mockup.zip` com algumas imagens leves de laboratório.
2. Interromper propositalmente o servidor (`CTRL+C`) durante o fracionamento dos *Chunks*.
3. O log do console do Browser no Frontend mostrará um timer (`Timeout na Origem: Tentando novamente em 2s... 4s... 8s...`).
4. Reconectar o Servidor. O Frontend deve entregar o restante dos lotes faltantes sem abortar o formulário submetido pelo usuário.
