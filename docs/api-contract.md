# Resumo da API — Lumina

Este documento descreve as rotas encontradas no código de `main` (API em Express 5, que encaminha erros assíncronos ao handler de erros). As rotas de dados operam sobre o PostgreSQL quando `LUMINA_STORAGE=postgres` (padrão do deploy, validado em produção) e em memória com dados sintéticos em desenvolvimento e testes. As senhas são armazenadas com hash bcrypt e todas as queries usam SQL parametrizado.

## Autenticação, perfis e espaços

- `tesoureira`: dentro do espaço da igreja, pode gerenciar membros e lançamentos e enviar/vincular comprovantes.
- `fechamento`: dentro do espaço da igreja, pode marcar lançamentos transferidos e registrar/concluir a conciliação mensal.
- Rotas `/api/*` exigem `Authorization: Bearer <token>` (JWT de 8h), exceto health, login e cadastro.
- O cadastro (`POST /api/auth/register`) é público e a pessoa escolhe o perfil. As rotas de dados só funcionam depois de o usuário entrar em um espaço de igreja; sem vínculo, retornam `409 NO_CHURCH`. O vínculo acontece criando um espaço (gera o código de acesso) ou entrando com o código de quem criou.

## Rotas

| Método e rota | Ação |
|---|---|
| `GET /api/health` | Verifica a API e informa o modo de armazenamento. |
| `POST /api/auth/login` | Autentica usuário e retorna token e perfil. |
| `POST /api/auth/register` | Cria conta (nome, e-mail, senha de no mínimo 8 caracteres, perfil) e retorna token. |
| `GET /api/auth/me` | Retorna os dados do usuário autenticado, incluindo espaço e perfil. |
| `POST /api/church` | Cria o espaço de igreja do usuário e gera o código de acesso de 8 caracteres (uma vez por usuário; `409 ALREADY_IN_CHURCH` se já pertence a um espaço). |
| `POST /api/church/join` | Vincula o usuário a um espaço existente pelo código de acesso (`404` se o código não existir). |
| `GET /api/church` | Retorna o espaço do usuário (nome e código de acesso). |
| `GET /api/dashboard?month=YYYY-MM` | Retorna resumo e dados do dashboard do mês. |
| `GET /api/members?q=&status=` | Consulta membros, com busca e filtro de situação. |
| `POST /api/members` | Cria membro (papel `tesoureira`). |
| `PATCH /api/members/:id` | Atualiza membro (papel `tesoureira`). |
| `GET /api/transactions?...` | Consulta lançamentos com filtros de período, busca, tipo, forma de pagamento e transferência. |
| `POST /api/transactions` | Cria lançamento; validações e possíveis duplicidades são tratadas pela API. |
| `PATCH /api/transactions/:id` | Atualiza lançamento. |
| `PATCH /api/transactions/:id/transfer` | Marca ou desmarca transferência (papel `fechamento`). |
| `DELETE /api/transactions` | Exclui lançamentos em lote (`{ ids: [...] }`, papel `tesoureira`); desvincula comprovantes e registra na auditoria. |
| `GET /api/receipts?q=&linked=` | Consulta comprovantes e vínculos. |
| `POST /api/receipts` | Recebe metadados e conteúdo base64 de comprovante. |
| `PATCH /api/receipts/:id/link` | Altera o vínculo de um comprovante. |
| `GET /api/receipts/:id/download` | Baixa o arquivo do comprovante (decodificado do base64, com nome original). |
| `GET /api/reports?start=YYYY-MM-DD&end=YYYY-MM-DD` | Retorna totais, agrupamento por categoria e lançamentos do período. |
| `GET /api/reconciliation?month=YYYY-MM` | Retorna resumo de conciliação, diferenças, pendências e registros de auditoria. |
| `POST /api/reconciliation/close` | Registra/conclui o fechamento (papel `fechamento`). |

## Erros conhecidos

- `409 NO_CHURCH` — usuário autenticado sem espaço de igreja nas rotas de dados.
- `409 ALREADY_IN_CHURCH` — tentativa de criar/entrar em espaço quando já pertence a um.
- `503` — `JWT_SECRET` ausente no ambiente (a API se recusa a rodar sem segredo).
- `409 POSSIBLE_DUPLICATE`, `RECONCILIATION_DIVERGENCE` — validações de negócio descritas em `api/app.js`.

## Relatório e armazenamento

Não há rota de exportação CSV nem geração de PDF na API. A interface monta o CSV no navegador e abre a impressão do navegador; salvar como PDF depende dessa função do navegador.

Cada operação de escrita nas rotas financeiras grava o snapshot do estado da igreja no PostgreSQL. Para os detalhes de parâmetros, validações e formatos de resposta, consulte a implementação em `api/app.js` e os testes em `tests/`; este resumo não substitui um contrato OpenAPI versionado.
