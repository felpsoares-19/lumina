# Lumina

O Lumina é um projeto pessoal meu: um sistema web para organizar a gestão financeira da igreja e facilitar o trabalho da tesouraria. Quero registrar entradas e despesas ao longo do mês e tornar a conferência do fechamento mais clara.

> **Estado do código:** o `main` contém uma reconstrução em React/Vite e uma API Node/Express, com telas de lançamentos, membros, comprovantes, relatórios e conciliação. Isso descreve o código neste repositório; não confirma que a implantação publicada esteja funcionando nem que os dados sejam persistidos corretamente.
>
> **Importante:** o armazenamento usado pelas rotas de negócio é em memória e vem com dados sintéticos. A conexão PostgreSQL ainda não representa persistência funcional dos lançamentos. Os dados podem se perder ao reiniciar ou variar entre instâncias. Além disso, o cadastro é público e deixa a própria pessoa escolher o perfil, inclusive `fechamento`. Não use esta versão com dados financeiros reais nem a exponha publicamente até corrigir persistência e autorização.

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
- Cadastro de contas e rotas protegidas por perfil; atualmente, porém, o cadastro aberto permite que a própria pessoa solicite o perfil `fechamento`.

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

O projeto inclui `.env.example` com as variáveis básicas. O modo padrão é `LUMINA_STORAGE=memory`; os registros desse modo são temporários e sintéticos. Definir `LUMINA_STORAGE=postgres` não deve ser interpretado como garantia de que as operações financeiras serão salvas no PostgreSQL: a persistência ainda precisa ser implementada e testada.

## Documentação

- [Visão geral e estado técnico atual](docs/visao-geral.md)
- [Estudo de caso da interface anterior](docs/estudo-de-caso.md)
- [Contrato/resumo da API](docs/api-contract.md)
- [Roadmap atualizado](docs/roadmap.md)
- [Página de entrada preparada para a Wiki](docs/wiki-home.md) (a Wiki nativa ainda não foi inicializada).

O GitHub confirma que a Wiki está habilitada, mas ela ainda não tem páginas. Também encontrei avisos de segurança no lockfile: `npm audit` reportou 8 vulnerabilidades no total, sendo 2 em dependências de produção; não apliquei atualizações automáticas.

## Segurança e dados

Não vou colocar senhas, tokens, chaves de API, credenciais de banco, dados bancários, comprovantes reais ou bases de dados neste repositório. Use valores próprios e fortes nas variáveis de ambiente; não reutilize credenciais que apareceram em versões antigas. O banco pode persistir contas de usuário, mas os registros financeiros continuam em memória. Como o cadastro público permite autoatribuir permissões de fechamento, esta versão não deve ser exposta publicamente nem receber dados reais até essa regra, a persistência e a implantação serem revisadas.

## Sobre o projeto

Este é um projeto pessoal meu, não um trabalho de curso. Usei ferramentas de IA como apoio de consultoria para organizar a avaliação e a documentação; as decisões sobre o produto e o que pretendo implementar continuam sendo minhas.
