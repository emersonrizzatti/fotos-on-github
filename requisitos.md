# Fotos no GitHub — Requisitos e Regras de Negócio (Novo Escopo v2.0)

> Sistema multiusuário com módulo Admin para gerenciar e hospedar fotos diretamente em repositórios categorizados no GitHub com interface de álbuns.

---

## Atores e Autenticação

| Ator | Autenticação | Descrição |
|---|---|---|
| **Administrador** | OAuth2 (GitHub) | O criador/dono da aplicação. Cujo username do GitHub está fixado na Variável de Ambiente `SUPER_ADMIN_USERNAME`. Ao efetuar o login padrão, o sistema reconhece seus privilégios e exibe o Dashboard Admin, onde ele gerencia os repositórios criados pela plataforma na sua própria conta. |
| **Usuário Comum** | OAuth2 (GitHub) | Usuário loga com a sua própria conta do GitHub. Vê os repositórios criados pelo Admin onde foi selecionado como colaborador. |

---

## Requisitos Funcionais - Módulo Admin

### RF-A01 — Gestão de Repositórios 
- O Admin tem um Dashboard listando repositórios rotulados com o tópico `fotos-on-git` da conta principal.
- Capaz de criar novos repositórios: define `Nome`, `Descrição` e visibilidade (`Público` ou `Privado`).
- O sistema comunica com a API REST do GitHub criando a estrutura e aplicando a tag na conta do Token.

### RF-A02 — Gestão de Usuários e Vínculos
- O Admin informa nomes de usuário do GitHub (`username`). 
- O sistema dispara o convite do repositório para adicionar o username como Colaborador.
- O Dashboard do Admin visualizará os repositórios ao lado de seus respectivos colaboradores ativos/pedentes (obtidos da API de colaboradores do repositório criado).

---

## Requisitos Funcionais - Módulo Usuário

### RF-U01 — Visualização Exclusiva de Vínculos
- Ao autencicar-se, o painel do `Usuário Comum` pesquisa perante o GitHub os repositórios de fotos em que ele consta como Colaborador (cujo dono é o Admin).
- Exibe em tela cards descrevendo o repositório, tipo e os próprios usuários vinculados junto dele.
- Se o usuário ignorou/esqueceu de aceitar o convite oficial no GitHub, o dashboard alerta o convite pendente encaminhando-o à liberação.

### RF-U02 — Ferramenta de Upload
- Seguindo o preceito original revisado: a origem do arquivo pode advir de 3 formas:
  - Pasta do Google Drive (URL pública com acesso prévio da Conta de Serviço).
  - Álbum do Google Fotos (URL pública com acesso prévio da Conta de Serviço).
  - Um Arquivo Zipado do computador (upload na página de UI suportando validação estrita de ~ 1GB por vez).
- A tela de destino agora deixa o usuário Comum criar `Novas Pastas` internas ao diretório selecionado, ou selecionar uma `Pasta Existente`. 
- Processo de transferência da UI deve ocorrer em Chunks fracionados para mitigar *timeout* de infraestruturas cloud (Resiliência do RF-14 em Exponential Backoff).

---

## Requisitos Funcionais Mútuos (Gallery Viewer)

### RF-G01 — Galeria Imersiva
- Ambas as interfaces disporão de um Botão *"Álbum de Fotos"* por Repositório.
- Exibirá uma tela limpa contendo subpastas visuais e a grade de renderização das Fotografias encontradas através do comando Github Tree (`git/trees`).

### RF-G02 — Download Recursivo
- Função para baixar fotografias individualmente, e função para comprimir/transferir pastas inteiras originárias do pacote do Git.

### RF-G03 — Função Compartilhar 
- O usuário gera links compartilháveis da nossa plataforma local apontando internamente para URL `/share/owner/repo/folder`.
- Condicão restritiva de Visualização: 
  - Se visualidade for **Privada**, a plataforma avisará durante o clique de compartilhar: _"Este repositório é restrito, o link só será visto adequadamente por outros usuários autenticados que o administrador também vinculou aqui."_.
  - Se for **Pública**, avisa: *"Público: qualquer pessoa com o link pode abrir este Álbum"*.

---

## Requisitos Não-Funcionais e Performance

- **RNF-01 (Sem BD):** Sistema livre de postgress/mysql persistidos visando zerar perdas de dados após reinícios e baratear custos. Os tokens logísticos da sessão se firmarão sob uma camada descentralizada criptografada de Cookie (JWT/JWE HttpOnly). 
- **RNF-02 (API Hub Github):** O Banco de Dados de Repositórios/Colaboradores é inteiramente obtido por requisições na Graph/REST API em *real-time*.
- **RNF-03 (Service Account):** Credenciais estritas da conta GCP ou PAT Master fluem exclusivas das Variáveis de Ambiente locais (`.env` ou Painel Render). 
- **RNF-04 (Stacks)**: `React.js` robusto no layout `frontend-ui-dark-ts` consumindo endpoints isolados da Arquitetura C.Express/Node encapsulada em Container Web Services.
