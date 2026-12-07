# Resumo da API — Lumina

Este documento descreve as rotas encontradas no código de `main`; não é uma garantia de que a API esteja implantada ou pronta para produção. A implementação de negócio usa atualmente armazenamento em memória. Consulte as ressalvas em [Visão geral](visao-geral.md).

## Autenticação e perfis

- `tesoureira`: pode gerenciar membros e lançamentos e enviar/vincular comprovantes.
- `fechamento`: pode marcar lançamentos transferidos e registrar/concluir a conciliação mensal.
- Rotas `/api/*` exigem `Authorization: Bearer <token>`, exceto health, login e cadastro.
- A implementação contém `POST /api/auth/login`, `POST /api/auth/register` e `GET /api/auth/me`. O cadastro é público e permite que a pessoa solicite `tesoureira` ou `fechamento`; como este último papel pode concluir a conciliação, a atribuição precisa ser controlada antes de expor o sistema.

## Rotas

| Método e rota | Ação |
|---|---|
| `GET /api/health` | Verifica a API e informa o modo de armazenamento. |
| `POST /api/auth/login` | Autentica usuário e retorna token e perfil. |
| `POST /api/auth/register` | Cria conta e retorna token; atualmente aceita papel informado no cadastro. |
| `GET /api/auth/me` | Retorna os dados do usuário autenticado. |
| `GET /api/dashboard?month=YYYY-MM` | Retorna resumo e dados do dashboard do mês. |
| `GET /api/members?q=&status=` | Consulta membros, com busca e filtro de situação. |
| `POST /api/members` | Cria membro (papel `tesoureira`). |
| `PATCH /api/members/:id` | Atualiza membro (papel `tesoureira`). |
| `GET /api/transactions?...` | Consulta lançamentos com filtros de período, busca, tipo, forma de pagamento e transferência. |
| `POST /api/transactions` | Cria lançamento; validações e possíveis duplicidades são tratadas pela API. |
| `PATCH /api/transactions/:id` | Atualiza lançamento. |
| `PATCH /api/transactions/:id/transfer` | Marca ou desmarca transferência (papel `fechamento`). |
| `GET /api/receipts?q=&linked=` | Consulta comprovantes e vínculos. |
| `POST /api/receipts` | Recebe metadados e conteúdo base64 de comprovante. |
| `PATCH /api/receipts/:id/link` | Altera o vínculo de um comprovante. |
| `GET /api/reports?start=YYYY-MM-DD&end=YYYY-MM-DD` | Retorna totais, agrupamento por categoria e lançamentos do período. |
| `GET /api/reconciliation?month=YYYY-MM` | Retorna resumo de conciliação, diferenças, pendências e registros de auditoria. |
| `POST /api/reconciliation/close` | Registra/conclui o fechamento (papel `fechamento`). |

## Relatório e armazenamento

Não encontrei rota de exportação CSV ou geração de PDF na API. A interface monta o CSV no navegador e abre a impressão do navegador; salvar como PDF depende dessa função do navegador.

As rotas listadas operam sobre o store em memória no código atual. Embora haja configuração para PostgreSQL, isso não significa que as entidades financeiras sejam gravadas no banco. Não use a API com dados reais até a persistência e as configurações de segurança serem implementadas e verificadas.

Para os detalhes de parâmetros, validações e formatos de resposta, consulte a implementação em `api/app.js` e os testes em `tests/`; este resumo não substitui um contrato OpenAPI versionado.
