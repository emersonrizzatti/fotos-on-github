# Plano de Implementação: Fotos no GitHub (v2.0)

Este plano reflete a arquitetura do **Novo Escopo**, separando a plataforma em dois módulos distintos e assíncronos: uma interface administrativa centralizada (Master) e uma interface de uso comum via autenticação do usuário.

A essência da decisão técnica central é manter o projeto **Sem Banco de Dados (Stateless)** usando as APIs do GitHub como o sistema de armazenamento da entidade Repositórios e Colaboradores.

---

## Estrutura do Monorepo

```
d:/Downloads/fotos-on-github/
├── backend/                  # API Express Node.js
│   ├── src/
│   │   ├── controllers/      # AdminController, UserController, UploadController
│   │   ├── middlewares/      # authAdmin.ts (Para PAT e Login Fixo), authUser.ts (JWE Cookie)
│   │   ├── routes/           # Rotas separadas para painéis diferentes
│   │   ├── services/         # GitHubClient.ts, GoogleClient.ts
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                 # React SPA (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/       # Interface da skill `frontend-ui-dark-ts` (GalleryView, UploadQueue)
│   │   ├── lib/              # api.ts (Axios + Exponential Backoff Interceptor)
│   │   ├── pages/            
│   │   │   ├── admin/        # Login do Admin, Dashboard de Repos, Gestão de Convites
│   │   │   └── user/         # Dashboard de Colaboração, Viewer de Álbuns
│   │   ├── App.tsx           # Roteamento segregado Restrito
│   │   └── main.tsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── tsconfig.json
```

## Proposed Changes

### 1. Funcionalidade Administrativa (Módulo Master)

#### Autenticação Integrada (SuperAdmin)
O fluxo de login é unificado na rota `/api/auth/github`. Quando o usuário finaliza o OAuth do Github, o Backend emite o cookie de sessão. Se o username detectado for idêntico ao exigido pela Variável de Ambiente `SUPER_ADMIN_USERNAME`, a sessão recebe a flag `role: admin`.

#### Operações no GitHub (`/api/admin/repos`)
Para gerir convites e repositórios sem fricção de escopos amplos no OAuth de segurança comum, o backend utilizará um Token estático do dono (`SUPER_ADMIN_PAT`) injetado via Variáveis de Ambiente.
- **Criar Repo:** Executa `POST /user/repos`. Injeta topic `fotos-on-git`.
- **Listar Repos & Colaboradores:** Executa `GET /user/repos?type=owner` (filtrado via topic). Para cada um, busca os membros com `GET /repos/{owner}/{repo}/collaborators`.
- **Convidar Usuários:** Dispara `PUT /repos/{owner}/{repo}/collaborators/{username}` fornecido pela UI.

### 2. Funcionalidade Usuário Comum (Módulo OAuth)

#### Autenticação Criptografada (`/api/auth/github`)
Ao visitar o Login, ocorre o mesmo redirecionamento OAuth. O site valida a conta e empacota o token recém-gerado num Cookie HttpOnly (JWE) daquele colaborador. Não há perda de estado e ele recebe `role: user`.

#### Painel de Convites (`/api/user/invitations` e `/api/user/repos`)
- O Backend listará os repositórios em que o oauth logado é Colaborador, filtrando por `fotos-on-git` e cujo owner seja o Admin.
- Se a conta possuir *"Convites Pendentes"* para repositórios do Admin (que ainda não foram aceitos no email do Github), a API mapeará (`GET /user/repository_invitations`) devolvendo alertas na UI do React para que o usuário aceite antes de submeter os uploads.

#### Submódulo de Envio Eficiente (`/api/upload`)
Manteremos as origens de `Drive`, `Google Photos` e o Arquivo Local `.zip`. 
A interface web implementará Lotes e a resiliência `Exponential Backoff`.
A alteração reside no destino: enviaremos as fotos não para a base dele mesmo, mas para os repositórios vinculados ao Admin nos diretórios escolhidos.

### 3. A Galeria Visual Integrada

#### O Viewer App (`/gallery/:owner/:repo/:path`)
- Renderização limpa carregando `GET /repos/{owner}/{repo}/git/trees/{branch}?recursive=1` no Backend e transferindo a estrutura para a UI de Pastas. Apenas as fotos `.png`, `.jpg` serão isoladas na view.
- Proteção natural: a API do backend só processará a árvore da Galeria se o Cookie local contiver autenticação válida que comprove leitura naquele repositório.

## Verification Plan

Esses itens serão os balizadores do código na etapa de execução:

1. **Gestor Master (Teste Sem BD)**: Iniciar os serviços locais, editar o `.env` fictício, abrir `/admin` na Web e confirmar o bloqueio de requisições de Admin se as senhas errarem. Depois, criar um Repositório Teste diretamente na Interface React que refletirá na conta GitHub verdadeira.
2. **Ciclo de Convite**: Selecionar Repositório Teste e vincular o `meunome-github`. 
3. **Visão Segmentada**: Em janela Anônima, fazer OAuth com o `meunome-github`. O painel reagirá ao convite suspenso.
4. **Envio Dirigido**: Realizar subida da pasta local `.zip` fracionada apontando para a pasta customizada `/Eventos/Aniversário`. Constatar no Repositório Remoto se os PNGs subiram no local correto.
5. **Teste Compartilhamento Privado**: Clicar na URL de compartilhamento daquela nova rota, abrir um aba nula e certificar que a API emite Erro `401 - Não Autorizado`, limitando intrusos a ver as fotos.
