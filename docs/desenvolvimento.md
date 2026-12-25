# Desenvolvimento

Este guia descreve como preparar o ambiente local, executar a aplicação e validar alterações no Lumina.

## Requisitos

- Node.js instalado.
- npm (incluído na instalação do Node.js).
- PostgreSQL apenas quando for necessário testar a persistência fora do modo em memória.

O repositório não fixa uma versão mínima de Node.js em `package.json`. Use uma versão LTS compatível com Vite 5 e as dependências do projeto.

## Preparar o ambiente

Clone o repositório e instale as dependências:

```bash
git clone https://github.com/felpsoares-19/lumina.git
cd lumina
npm ci
```

Copie `.env.example` para `.env.local` e ajuste as variáveis conforme o ambiente. O arquivo de exemplo usa armazenamento em memória, adequado para desenvolvimento sem banco externo.

| Variável | Finalidade | Valor local de referência |
|---|---|---|
| `LUMINA_STORAGE` | Seleciona o backend de persistência. | `memory` |
| `DATABASE_URL` | String de conexão PostgreSQL. Obrigatória quando `LUMINA_STORAGE=postgres`. | URL do banco de desenvolvimento |
| `JWT_SECRET` | Segredo usado para assinar tokens de sessão. Obrigatório em produção. | Segredo aleatório, fora do controle de versão |

Não versione arquivos de ambiente com credenciais reais. Não reutilize valores de exemplo em produção.

## Executar

Inicie a API e o frontend em conjunto:

```bash
npm run dev
```

O script inicia:

- API Express em `http://localhost:3001`;
- servidor Vite em `http://localhost:5173`.

O Vite encaminha as requisições de `/api` para a API local. Para executar os processos separadamente, use dois terminais:

```bash
npm run dev:api
npm run dev:web
```

## Testes e build

```bash
npm test
npm run build
```

A suíte atual usa Vitest e Supertest. Os testes da API criam um armazenamento em memória; eles não substituem testes de integração com PostgreSQL nem validação do ambiente publicado.

## Estrutura do repositório

| Caminho | Responsabilidade |
|---|---|
| `src/` | Aplicação React e interface do usuário. |
| `api/` | API Express, autenticação, regras financeiras e persistência. |
| `tests/` | Testes automatizados da API e das regras de negócio. |
| `scripts/dev.mjs` | Inicialização conjunta dos servidores de desenvolvimento. |
| `docs/` | Visão geral, referência da API, decisões de escopo e guias do projeto. |
| `vite.config.js` | Configuração do Vite, proxy da API e ambiente de testes. |
| `vercel.json` | Build, rewrites e cabeçalhos do deployment na Vercel. |

## Modelo de execução e persistência

Por padrão, `LUMINA_STORAGE` diferente de `postgres` seleciona o armazenamento em memória. Esse modo carrega dados sintéticos e perde alterações quando o processo é reiniciado.

Com `LUMINA_STORAGE=postgres` e `DATABASE_URL` configurados, contas, espaços de igreja, vínculos e o estado financeiro são persistidos no PostgreSQL. O estado financeiro é armazenado por espaço de igreja em `lumina_state`; contas, igrejas e vínculos usam tabelas próprias.

O ambiente de testes força `LUMINA_STORAGE=memory`. Não use dados reais de membros, transações ou comprovantes durante o desenvolvimento.

## Autenticação e autorização

A API emite JWTs com validade de oito horas. As rotas protegidas recebem o token no cabeçalho:

```http
Authorization: Bearer <token>
```

O cadastro cria uma conta, mas não concede acesso aos dados financeiros. O usuário precisa criar um espaço de igreja ou ingressar em um existente por meio do código de acesso. As permissões de cada operação são verificadas no backend de acordo com o perfil associado ao vínculo.

Consulte a [referência da API](api-contract.md) para a relação de rotas e permissões.

## Antes de abrir uma alteração

- Execute `npm test` e `npm run build`.
- Atualize a documentação quando mudar comportamento, configuração, rotas ou permissões.
- Não inclua segredos, credenciais, comprovantes ou dados pessoais reais em commits.
- Ao alterar persistência, autenticação ou autorização, inclua testes para os cenários afetados.
- Trate o modo em memória como ambiente de desenvolvimento; valide mudanças de persistência com um banco de teste isolado.

## Limitações conhecidas

- Não há limite de tentativas de login implementado.
- Não há fluxo administrativo completo para desativar contas ou redefinir senhas.
- Os testes automatizados não cobrem a integração real com PostgreSQL.
- O armazenamento de comprovantes ainda usa conteúdo Base64 no estado financeiro; não há serviço de arquivos dedicado.
- O projeto ainda precisa de validação de usabilidade e de um procedimento testado de backup e restauração.
