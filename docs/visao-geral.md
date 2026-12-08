# Visão geral do Lumina

## Meu objetivo

O Lumina é um projeto pessoal meu para ajudar na organização financeira da igreja. Quero substituir registros espalhados por lançamentos que possam ser consultados e conferidos no fechamento do mês.

O Lumina não substitui o sistema oficial da denominação, chamado PROMESSA MAIS. A transferência dos dados para esse sistema continua sendo manual.

Usei ferramentas de IA como apoio de consultoria para organizar a avaliação e esta documentação. A direção do projeto e as decisões de produto são minhas.

## Para quem estou pensando o sistema

A usuária principal é a tesoureira, que não é especialista em tecnologia. Durante o mês, ela registra comprovantes de PIX, valores recebidos em dinheiro — como dízimos e ofertório — e despesas. Outra pessoa faz o fechamento e transfere os dados ao sistema oficial.

Quero que os registros sejam simples de fazer e fáceis de conferir. Apelidos, valores digitados incorretamente e lançamentos não transferidos já foram associados a uma divergência relatada de R$ 1.532,00 entre os sistemas.

## O que o código em `main` contém

- Interface React/Vite com dashboard, lançamentos, membros, comprovantes, relatórios e conciliação.
- API Express com cadastro de contas (senha com hash bcrypt), autenticação por token JWT e verificações de papel para `tesoureira` e `fechamento` no servidor.
- **Espaços de igreja com código de acesso:** ao criar o espaço, o sistema gera um código de 8 caracteres; as outras pessoas só entram no espaço com esse código. Todos os dados ficam isolados por igreja.
- **Persistência em PostgreSQL** para contas, igrejas, vínculos e o estado financeiro (membros, lançamentos, comprovantes, conciliações, trilha de auditoria), gravado após cada operação.
- Validações de lançamento, avisos para possíveis duplicidades e registro de alterações em trilha de auditoria.
- Marcação de transferência ao PROMESSA MAIS, comparação com um total externo e fechamento mensal.
- Upload em base64 e associação de comprovantes a lançamentos.
- Exportação CSV feita no navegador e uma ação de impressão do navegador para relatório.

O botão de impressão delega a geração de arquivo ao navegador; não há geração de PDF no servidor nem rota de exportação CSV na API.

## Estado técnico e limitações

O repositório contém frontend (`src/`), API (`api/`), testes (`tests/`), configuração Vercel e scripts de desenvolvimento. A tecnologia inclui React 18, Vite, Node.js/Express, JWT, bcryptjs e o cliente `pg` para PostgreSQL.

**Persistência:** contas, igrejas e o estado financeiro de cada igreja são gravados no PostgreSQL (Neon; tabelas `lumina_users`, `lumina_churches`, `lumina_memberships`, `lumina_state`). O estado é recarregado do banco a cada requisição — sem cópia desatualizada entre instâncias serverless. Em modo de desenvolvimento e testes (`LUMINA_STORAGE=memory`) tudo roda em memória com dados sintéticos. Como o estado financeiro é um snapshot JSONB por igreja, escritas simultâneas no mesmo segundo de duas pessoas podem se sobrepor — aceitável para o tamanho do nosso uso, mas é um limite que conheço. Validado no deploy real: `/api/health` responde `storage: "postgres"`.

**Autenticação e autorização:** o cadastro é público e a pessoa escolhe o perfil desejado, mas o acesso aos dados só acontece depois de entrar em um espaço de igreja com o código de convite — sem o código, nenhuma rota de dados responde. O perfil continua válido porque define o que a pessoa faz *dentro* do espaço. Ainda não há rate limit no login nem administrador para gerenciar contas.

**Deployment:** o deploy roda na Vercel via GitHub (`lumina-financeiro.vercel.app`), com as variáveis `JWT_SECRET`, `LUMINA_STORAGE=postgres` e `DATABASE_URL` configuradas; sem `JWT_SECRET` a API responde 503 com mensagem clara, em vez de subir sem segurança. O PWA (manifest + service worker) permite instalar o app na tela inicial sem barra de endereço, e o `index.html` nunca é cacheado — evita a tela branca de cache antigo entre deploys.

## Fluxo que quero apoiar

1. Registrar receitas e despesas com data, categoria, valor e, quando couber, membro e forma de pagamento.
2. Consultar os lançamentos e encontrar os comprovantes relacionados.
3. No fechamento, revisar os registros, comparar os totais e identificar o que ainda falta transferir ao PROMESSA MAIS.
4. Gerar relatório de prestação de contas e manter claras as pendências.

## Próximos passos de validação

- Validar o deploy da Vercel com as variáveis de produção configuradas e testar o fluxo completo no ar (criar espaço, entrar com código, lançar, conciliar, reiniciar e conferir que os dados continuam lá).
- Testar exportação/relatório e comprovantes com dados sintéticos; confirmar formatos e limites.
- Fazer testes de usabilidade com a tesoureira antes de considerar o fluxo pronto.
- Planejar backup periódico do banco.

Veja também o [roadmap](roadmap.md), o [contrato/resumo da API](api-contract.md) e o [estudo da interface anterior](estudo-de-caso.md).
