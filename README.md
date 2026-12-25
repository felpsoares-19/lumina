# Lumina

Aplicação web para registro e acompanhamento da movimentação financeira de uma igreja. O sistema organiza receitas, despesas, comprovantes e conciliação mensal em um único espaço de trabalho.

O Lumina não substitui o sistema oficial da denominação (PROMESSA MAIS). A transferência dos lançamentos para esse sistema permanece manual.

**Aplicação:** [lumina-financeiro.vercel.app](https://lumina-financeiro.vercel.app)

## Funcionalidades

- Dashboard com indicadores mensais, evolução e lançamentos recentes.
- Cadastro e consulta de membros.
- Registro, edição, pesquisa e filtragem de receitas e despesas.
- Validação de dados e detecção de possíveis lançamentos duplicados.
- Associação de comprovantes aos lançamentos.
- Relatórios por período, com exportação CSV no cliente e impressão pelo navegador.
- Controle de transferência para o PROMESSA MAIS.
- Conciliação mensal, identificação de pendências e registro do fechamento.
- Contas de usuário, espaços de igreja e permissões por perfil.

## Stack

| Camada | Tecnologias |
|---|---|
| Frontend | React 18, Vite, React Router, Tailwind CSS |
| Backend | Node.js, Express 5 |
| Autenticação | JWT, bcryptjs |
| Persistência | PostgreSQL, driver `pg` |
| Testes | Vitest, Supertest |
| Hospedagem | Vercel |

## Requisitos

- Node.js compatível com Vite 5.
- npm.
- PostgreSQL para executar com persistência.

## Instalação e execução

```bash
git clone https://github.com/felpsoares-19/lumina.git
cd lumina
npm ci
npm run dev
```

O comando `npm run dev` inicia a API em `http://localhost:3001` e o Vite em `http://localhost:5173`. O servidor Vite encaminha as requisições `/api` para a API local.

Para iniciar os processos separadamente:

```bash
npm run dev:api
npm run dev:web
```

## Configuração

Copie `.env.example` para `.env.local`. As principais variáveis são:

| Variável | Descrição |
|---|---|
| `LUMINA_STORAGE` | Define o armazenamento. Use `memory` no desenvolvimento sem banco ou `postgres` para persistência. |
| `DATABASE_URL` | String de conexão PostgreSQL; obrigatória no modo `postgres`. |
| `JWT_SECRET` | Segredo de assinatura dos tokens; obrigatório em produção. |

O modo `memory` utiliza dados sintéticos e descarta alterações ao encerrar o processo. Não é adequado para armazenar dados reais. Para produção, configure PostgreSQL e um segredo JWT forte nas variáveis protegidas do ambiente de hospedagem.

## Testes e build

```bash
npm test
npm run build
```

Os testes atuais exercitam a API com armazenamento em memória. A integração com PostgreSQL e o ambiente publicado exigem validação adicional.

## Estrutura

```text
api/       API, autenticação, regras financeiras e persistência
src/       Aplicação React
tests/     Testes automatizados
scripts/   Scripts de desenvolvimento
docs/      Documentação técnica e funcional
```

## Documentação

- [Guia de desenvolvimento](docs/desenvolvimento.md)
- [Visão geral e arquitetura funcional](docs/visao-geral.md)
- [Referência da API](docs/api-contract.md)
- [Roadmap](docs/roadmap.md)
- [Avaliação da interface anterior](docs/estudo-de-caso.md)

## Segurança e limitações

- O acesso aos dados financeiros exige autenticação e vínculo a um espaço de igreja.
- As permissões são verificadas no backend.
- As senhas são armazenadas com hash bcrypt e as consultas SQL usam parâmetros.
- Ainda não há limitação de tentativas de login nem administração completa de contas.
- Os comprovantes são armazenados como conteúdo Base64 no estado financeiro; não há storage de arquivos dedicado.
- A suíte automatizada não cobre integração com PostgreSQL.
- Backup e restauração ainda precisam de procedimento implementado e testado.

Não inclua credenciais, tokens, comprovantes ou dados pessoais reais no repositório. Consulte o [guia de desenvolvimento](docs/desenvolvimento.md) antes de configurar ambientes ou contribuir.
