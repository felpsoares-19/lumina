# Referência da API

Esta página resume as rotas HTTP implementadas em `api/app.js`. Os exemplos e permissões devem ser mantidos alinhados com a implementação e os testes automatizados.

## Convenções

- Base local: `http://localhost:3001`.
- Payloads e respostas usam JSON, salvo o download de comprovantes.
- Rotas protegidas exigem `Authorization: Bearer <token>`.
- Os tokens JWT expiram após oito horas.
- Rotas de dados exigem que o usuário esteja vinculado a um espaço de igreja.
- Datas usam o formato ISO `YYYY-MM-DD`; meses usam `YYYY-MM`.

## Autenticação e espaços de igreja

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/api/health` | Público | Verifica a API e informa o modo de armazenamento. |
| POST | `/api/auth/register` | Público | Cria uma conta e retorna token e usuário. |
| POST | `/api/auth/login` | Público | Autentica por e-mail e senha. |
| GET | `/api/auth/me` | Autenticado | Retorna os dados do usuário da sessão. |
| GET | `/api/church` | Autenticado e vinculado | Retorna informações do espaço atual. |
| POST | `/api/church` | Autenticado | Cria um espaço e gera seu código de acesso. |
| POST | `/api/church/join` | Autenticado | Ingressa em um espaço usando o código de acesso. |

O cadastro recebe nome, e-mail, senha (mínimo de oito caracteres) e perfil. O código de acesso é gerado na criação do espaço e permite que outras contas se vinculem a ele.

Sem vínculo com um espaço, as rotas de dados retornam `409 NO_CHURCH`.

## Dashboard e membros

| Método | Rota | Permissão | Descrição |
|---|---|---|---|
| GET | `/api/dashboard?month=YYYY-MM` | Vinculado | Retorna indicadores, categorias, fluxo de seis meses e lançamentos recentes. |
| GET | `/api/members?q=&status=` | Vinculado | Lista membros com busca e filtro de situação. |
| POST | `/api/members` | `tesoureira` | Cadastra um membro. |
| PATCH | `/api/members/:id` | `tesoureira` | Atualiza os dados de um membro. |

## Lançamentos

| Método | Rota | Permissão | Descrição |
|---|---|---|---|
| GET | `/api/transactions` | Vinculado | Lista lançamentos com filtros e totais. |
| POST | `/api/transactions` | `tesoureira` | Cria um lançamento. |
| PATCH | `/api/transactions/:id` | `tesoureira` | Atualiza um lançamento. |
| DELETE | `/api/transactions` | `tesoureira` | Exclui lançamentos em lote. |
| PATCH | `/api/transactions/:id/transfer` | `fechamento` | Atualiza o status de transferência. |

Filtros disponíveis na consulta incluem mês, intervalo de datas, texto de busca, tipo, forma de pagamento e status de transferência. A exclusão em lote recebe um array de identificadores no corpo JSON:

```json
{
  "ids": ["t101", "t102"]
}
```

A criação e a edição validam os campos financeiros e podem retornar `409 POSSIBLE_DUPLICATE` quando é detectada uma possível duplicidade. O cliente pode reenviar a operação com `confirmDuplicate: true` após revisar o aviso.

## Comprovantes

| Método | Rota | Permissão | Descrição |
|---|---|---|---|
| GET | `/api/receipts?q=&linked=` | Vinculado | Lista comprovantes e permite filtrar por vínculo. |
| POST | `/api/receipts` | `tesoureira` | Cadastra comprovante com conteúdo Base64. |
| PATCH | `/api/receipts/:id/link` | `tesoureira` | Altera o vínculo com um lançamento. |
| GET | `/api/receipts/:id/download` | Vinculado | Retorna o arquivo associado ao comprovante. |

O envio recebe metadados do arquivo e o conteúdo codificado em Base64. O armazenamento atual mantém esse conteúdo no estado financeiro da igreja; não há serviço de arquivos dedicado.

## Relatórios e conciliação

| Método | Rota | Permissão | Descrição |
|---|---|---|---|
| GET | `/api/reports?start=YYYY-MM-DD&end=YYYY-MM-DD` | Vinculado | Retorna totais, agrupamento por categoria e lançamentos do período. |
| GET | `/api/reconciliation?month=YYYY-MM` | Vinculado | Retorna valores, diferenças, pendências e eventos relacionados ao fechamento. |
| POST | `/api/reconciliation/close` | `fechamento` | Registra o fechamento mensal. |

A exportação CSV é feita no frontend. A API não possui endpoint CSV nem geração de PDF; a impressão é acionada pelo navegador.

## Códigos de resposta relevantes

| Código | Significado |
|---|---|
| `400` | Parâmetros ou dados de entrada inválidos. |
| `401` | Token ausente, inválido ou expirado. |
| `403` | Perfil sem permissão para a operação. |
| `404` | Recurso ou código de acesso não encontrado. |
| `409 NO_CHURCH` | Conta sem vínculo com um espaço de igreja. |
| `409 ALREADY_IN_CHURCH` | Conta já vinculada a um espaço. |
| `409 POSSIBLE_DUPLICATE` | Possível lançamento duplicado; requer revisão. |
| `409 RECONCILIATION_DIVERGENCE` | Fechamento bloqueado por divergência ou pendência. |
| `503` | Configuração de segredo JWT ausente em produção. |

## Implementação de referência

A implementação é a fonte definitiva para parâmetros, validações e formatos de resposta:

- Rotas e middlewares: `api/app.js`.
- Autenticação e autorização: `api/auth.js`.
- Regras financeiras: `api/finance.js`.
- Persistência: `api/store.js`.
- Testes: `tests/`.

Este documento é uma referência resumida mantida manualmente; ainda não há especificação OpenAPI versionada.
