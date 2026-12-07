# Lumina

O Lumina é um projeto pessoal meu: um sistema web para organizar a gestão financeira da igreja e facilitar o trabalho da tesouraria. Quero registrar entradas e despesas ao longo do mês e tornar a conferência do fechamento mais clara.

> **Estado do código:** o `main` contém uma reconstrução em React/Vite e uma API Node/Express, com telas de lançamentos, membros, comprovantes, relatórios e conciliação. Contas, igrejas e dados financeiros são persistidos em PostgreSQL; em desenvolvimento (`LUMINA_STORAGE=memory`) tudo roda em memória com dados sintéticos. Para o deploy funcionar, a Vercel precisa das variáveis `JWT_SECRET`, `LUMINA_STORAGE=postgres` e `DATABASE_URL`; sem `JWT_SECRET` a API retorna 503 de propósito.
>
> **Importante:** o acesso aos dados é por espaço de igreja com código de acesso de 8 caracteres — sem o código, ninguém acessa dados de nenhuma igreja. Ainda não há rate limit no login nem gestão de contas, e o deploy publicado precisa ser validado com as variáveis configuradas antes de uso com dados reais.

**Aplicação anteriormente publicada:** [lumina-zeta-gold.vercel.app](https://lumina-zeta-gold.vercel.app) (o estado atual do deployment precisa ser confirmado separadamente).

## Por que comecei este projeto

Antes do Lumina, os registros financeiros da igreja ficavam em uma lista de WhatsApp, sem datas ou organização. No fim do mês, alguém precisava conferir e transcrever os lançamentos para o sistema oficial da denominação, o PROMESSA MAIS. Já houve uma diferença relatada de R$ 1.532,00 entre os sistemas, associada a apelidos, valores digitados incorretamente e lançamentos que não foram transferidos.

Quero que o Lumina ajude a tesouraria a registrar dízimos, ofertas, doações e despesas de um jeito simples, organizado e fácil de conferir. Ele não substitui o sistema oficial; a transferência continua sendo manual.

## O que existe no código atual

- Dashboard com resumo mensal, gráficos e lançamentos recentes.
- Cadastro e consulta de membros.
- Criação, edição, busca e filtros de lançamentos, com validações e aviso de possível duplicidade.
- Fluxo para indicar se um lançamento foi transferido ao sistema oficial.
- Cadastro, consulta e vínculo de comprovantes a lançamentos.
- Relatórios por período, com exportação CSV no navegador e opção de impressão do navegador (o botão de impressão não é geração de PDF no servidor).
- Tela de conciliação com total externo, diferença, pendências e registro de fechamento.
- Cadastro de contas (senha com hash bcrypt) e rotas protegidas por perfil no servidor. O acesso aos dados exige entrar em um espaço de igreja com o código de acesso; o perfil define o que a pessoa faz dentro do espaço.

A presença de telas e rotas não comprova persistência, segurança de produção, funcionamento no deployment ou validação com a tesoureira. Consulte as ressalvas em [Visão geral](docs/visao-geral.md) e [Estudo de caso](docs/estudo-de-caso.md).

## Tecnologias

React 18, Vite, React Router, Tailwind CSS, Node.js, Express, JWT, bcryptjs e PostgreSQL via `pg`. O frontend e a API ficam, respectivamente, em `src/` e `api/`; os testes estão em `tests/`.

## Executar localmente

Requisitos: Node.js e npm instalados.

```bash
npm ci
npm run dev
```

O script combinado inicia a API em `http://localhost:3001` e o Vite em `http://localhost:5173`, que encaminha `/api` para a API local. Também é possível iniciar cada processo em um terminal separado:

```bash
npm run dev:api
npm run dev:web
```

Para executar os testes e gerar a build:

```bash
npm test
npm run build
```

O projeto inclui `.env.example` com as variáveis básicas. O modo padrão é `LUMINA_STORAGE=memory`, temporário e sintético, para desenvolvimento e testes. Com `LUMINA_STORAGE=postgres` e `DATABASE_URL` configurados, contas e o estado financeiro de cada igreja são gravados no PostgreSQL (tabelas `lumina_users`, `lumina_churches`, `lumina_memberships` e `lumina_state`).

## Documentação

- [Visão geral e estado técnico atual](docs/visao-geral.md)
- [Estudo de caso da interface anterior](docs/estudo-de-caso.md)
- [Contrato/resumo da API](docs/api-contract.md)
- [Roadmap atualizado](docs/roadmap.md)
- [Página de entrada preparada para a Wiki](docs/wiki-home.md) (a Wiki nativa ainda não foi inicializada).

O GitHub confirma que a Wiki está habilitada, mas ela ainda não tem páginas. Também encontrei avisos de segurança no lockfile: `npm audit` reportou 8 vulnerabilidades no total, sendo 2 em dependências de produção; não apliquei atualizações automáticas.

## Segurança e dados

Não vou colocar senhas, tokens, chaves de API, credenciais de banco, dados bancários, comprovantes reais ou bases de dados neste repositório. Use valores próprios e fortes nas variáveis de ambiente; não reutilize credenciais que apareceram em versões antigas. As senhas de conta são armazenadas com hash bcrypt, as queries usam SQL parametrizado e as sessões são tokens JWT de 8h. Não compartilhe a `DATABASE_URL` — ela dá acesso total ao banco.

## Sobre o projeto

Este é um projeto pessoal meu, não um trabalho de curso. Usei ferramentas de IA como apoio de consultoria para organizar a avaliação e a documentação; as decisões sobre o produto e o que pretendo implementar continuam sendo minhas.
