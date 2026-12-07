# Contrato de API e RBAC — Lumina (Reconstrução)

## 1. Autenticação e Perfis (RBAC)

Dois perfis separados desde a primeira entrega:

- `tesoureira`: registra e edita lançamentos (individuais e coletivos), cadastra/edita membros, envia e vincula comprovantes, consulta dashboard e relatórios. **Não** altera conferência/transferência para o PROMESSA MAIS nem conclui o fechamento mensal.
- `fechamento`: consulta todas as telas e relatórios, marca/desmarca lançamentos como `transferido` para o PROMESSA MAIS, informa o total externo do sistema oficial e conclui o fechamento mensal. **Não** cria/edita lançamentos ou membros.

Todas as rotas `/api/*` (exceto `/api/health`, `/api/auth/login` e `/api/auth/demo-login`) exigem header `Authorization: Bearer <token>`.

### Endpoints de Auth
- `POST /api/auth/login` — `{ email, senha }` → `{ token, user: { id, nome, email, role } }`
- `POST /api/auth/demo-login` — `{ role: "tesoureira" | "fechamento" }` (habilitado apenas em modo sintético/teste) → `{ token, user }`
- `GET /api/auth/me` — `{ user }`

## 2. Endpoints de Negócio

- `GET /api/health` → `{ ok: true, storage: "memory" | "postgres" }`
- `GET /api/dashboard?month=YYYY-MM` → `{ month, summary, previousSummary, sixMonths, categories, recent }`
- `GET /api/members?q=&status=todos|ativos|inativos` → `{ total, activeCount, members }`
- `POST /api/members` (`tesoureira`) → `{ nome, telefone, ativo, obs }`
- `PATCH /api/members/:id` (`tesoureira`) → atualiza membro
- `GET /api/transactions?month=YYYY-MM&q=&tipo=&formaPagamento=&transferido=&start=&end=` → `{ totals, transactions }`
- `POST /api/transactions` (`tesoureira`) → cria lançamento com validação de valor, data, membro/coletivo e detecção de duplicidade (`409` com `code: "POSSIBLE_DUPLICATE"` quando `confirmDuplicate` não for `true`)
- `PATCH /api/transactions/:id` (`tesoureira`) → edita lançamento e grava trilha de auditoria
- `PATCH /api/transactions/:id/transfer` (`fechamento`) → `{ transferido: boolean }`
- `GET /api/receipts?q=&linked=todos|vinculados|sem-vinculo` → `{ receipts }`
- `POST /api/receipts` (`tesoureira`) → `{ nome, data, tipoArquivo, tamanho, contentBase64, lancamentoId }`
- `PATCH /api/receipts/:id/link` (`tesoureira`) → `{ lancamentoId }`
- `GET /api/reports?start=YYYY-MM-DD&end=YYYY-MM-DD` → `{ start, end, totals, byCategory, transactions }` (somente prestação de contas/PDF; sem exportação CSV)
- `GET /api/reconciliation?month=YYYY-MM` → `{ month, luminaReceitas, luminaDespesas, externalSystemTotal, difference, pendingTransfer, missingReceipts, unlinkedReceiptsCount, closed, closedAt, closedBy, byPaymentMethod, auditLogs }`
- `POST /api/reconciliation/close` (`fechamento`) → `{ month, externalSystemTotal, note, confirmWithDivergence }`
