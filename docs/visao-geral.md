# Visão geral do Lumina

## Meu objetivo

O Lumina é um projeto pessoal meu para ajudar na organização financeira da igreja. Quero substituir registros espalhados por lançamentos que possam ser consultados e conferidos no fechamento do mês.

O Lumina não substitui o sistema oficial da denominação, chamado PROMESSA MAIS. A transferência dos dados para esse sistema continua sendo manual.

Usei ferramentas de IA como apoio de consultoria para organizar a avaliação e esta documentação. A direção do projeto e as decisões de produto são minhas.

## Para quem estou pensando o sistema

A usuária principal é a tesoureira, que não é especialista em tecnologia. Durante o mês, ela registra comprovantes de PIX, valores recebidos em dinheiro — como dízimos e ofertório — e despesas. Outra pessoa faz o fechamento e transfere os dados ao sistema oficial.

Quero que os registros sejam simples de fazer e fáceis de conferir. Apelidos, valores digitados incorretamente e lançamentos não transferidos já foram associados a uma divergência relatada de R$ 1.532,00 entre os sistemas.

## O que o código em `main` contém

A reconstrução atual inclui:

- Interface React/Vite com dashboard, lançamentos, membros, comprovantes, relatórios e conciliação.
- API Express com cadastro público de contas, autenticação por token e verificações de papel para `tesoureira` e `fechamento`. No fluxo atual, quem se cadastra pode escolher o papel, inclusive `fechamento`; isso precisa ser corrigido antes de expor o sistema.
- Validações de lançamento, avisos para possíveis duplicidades e registro de alterações em trilha de auditoria.
- Marcação de transferência ao PROMESSA MAIS, comparação com um total externo e fechamento mensal.
- Upload em base64 e associação de comprovantes a lançamentos.
- Exportação CSV feita no navegador e uma ação de impressão do navegador para relatório.

Essas funcionalidades existem no código, mas isso não significa que estejam prontas para uso real ou presentes em uma implantação verificada. O botão de impressão delega a geração de arquivo ao navegador; não encontrei geração de PDF no servidor nem rota de exportação CSV na API.

## Estado técnico e limitações importantes

O repositório contém frontend (`src/`), API (`api/`), testes (`tests/`), configuração Vercel e scripts de desenvolvimento. A tecnologia inclui React 18, Vite, Node.js/Express, JWT, bcryptjs e o cliente `pg` para PostgreSQL.

**Persistência:** as rotas de negócio usam atualmente um store em memória com dados sintéticos. Embora exista configuração para selecionar PostgreSQL, e o cadastro de contas possa gravar usuários nesse banco, membros, lançamentos, comprovantes e conciliações continuam em memória. Alterações dessas entidades podem desaparecer ao reiniciar e não são confiáveis entre instâncias serverless. A persistência financeira não está pronta para dados reais.

**Autenticação e autorização:** o cadastro é público e aceita o papel enviado pelo cliente. Uma pessoa pode criar a própria conta como `fechamento`, que pode marcar transferências e concluir o mês. Não há aprovação administrativa ou convite descrito no fluxo atual; não exponha a aplicação publicamente até restringir a atribuição de papéis e revisar o restante da segurança.

**Deployment:** existe `vercel.json`, mas a presença dessa configuração não confirma que o deployment mais recente esteja saudável, tenha as variáveis corretas ou esteja conectado a armazenamento persistente. O estado da Vercel deve ser validado separadamente.

## Fluxo que quero apoiar

1. Registrar receitas e despesas com data, categoria, valor e, quando couber, membro e forma de pagamento.
2. Consultar os lançamentos e encontrar os comprovantes relacionados.
3. No fechamento, revisar os registros, comparar os totais e identificar o que ainda falta transferir ao PROMESSA MAIS.
4. Gerar um relatório de prestação de contas e manter claras as pendências.

A reconstrução inclui código para parte desses fluxos, mas a validação com dados persistentes e com a tesoureira ainda é necessária.

## Próximos passos de validação

- Implementar e testar persistência PostgreSQL real para todas as entidades.
- Revisar credenciais de demonstração, autenticação, autorização e variáveis seguras de produção.
- Validar instalação, testes, build e deployment da Vercel.
- Testar exportação/relatório e comprovantes com dados sintéticos; confirmar formatos e limites.
- Fazer testes de usabilidade com a tesoureira antes de considerar o fluxo pronto.

Veja também o [roadmap](roadmap.md), o [contrato/resumo da API](api-contract.md) e o [estudo da interface anterior](estudo-de-caso.md).
