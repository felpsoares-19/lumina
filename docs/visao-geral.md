# Visão geral

## Objetivo

O Lumina organiza o registro e a conferência da movimentação financeira de uma igreja. A aplicação centraliza receitas, despesas, membros, comprovantes e informações de fechamento mensal.

O sistema apoia a preparação dos dados para o PROMESSA MAIS, utilizado pela denominação, mas não possui integração automática com ele. A transferência permanece manual.

## Usuários e permissões

O sistema trabalha com dois perfis associados ao vínculo do usuário com um espaço de igreja:

| Perfil | Responsabilidades |
|---|---|
| `tesoureira` | Gerenciar membros, registrar e editar lançamentos e administrar comprovantes. |
| `fechamento` | Atualizar o status de transferência e executar a conciliação mensal. |

O cadastro cria uma conta, mas não concede acesso aos dados financeiros. Para acessar um espaço, o usuário precisa criá-lo ou ingressar por meio do código de acesso gerado para ele. As rotas de dados exigem autenticação e vínculo ativo.

## Funcionalidades implementadas

- Dashboard com resumos, evolução mensal, categorias e lançamentos recentes.
- Cadastro, edição, pesquisa e filtro de membros.
- Registro e consulta de receitas e despesas.
- Validação dos dados de lançamento e aviso de possíveis duplicidades.
- Comprovantes com associação a lançamentos e download.
- Relatórios por intervalo de datas.
- Exportação CSV no frontend e impressão pelo navegador.
- Marcação de lançamentos transferidos para o PROMESSA MAIS.
- Conciliação mensal com comparação de totais, pendências e fechamento.
- Registro de eventos de auditoria para operações relevantes.

A impressão é delegada ao navegador. A API não gera arquivos PDF nem disponibiliza uma rota de exportação CSV.

## Arquitetura

O projeto é dividido em frontend e API:

| Diretório/arquivo | Responsabilidade |
|---|---|
| `src/` | Interface React, navegação e interação com a API. |
| `api/app.js` | Configuração do Express e definição das rotas HTTP. |
| `api/auth.js` | Cadastro, autenticação, sessão, espaços de igreja e autorização por perfil. |
| `api/finance.js` | Validação e cálculo de lançamentos, relatórios e conciliação. |
| `api/store.js` | Armazenamento em memória e acesso ao PostgreSQL. |
| `api/index.js` | Exportação da aplicação Express para o ambiente Vercel. |
| `tests/` | Testes de integração HTTP e regras de negócio. |

O frontend é servido pelo Vite durante o desenvolvimento e compilado para publicação. A configuração da Vercel encaminha as rotas `/api/*` para a função Express e as demais requisições para a aplicação web.

## Persistência

O sistema oferece dois modos:

- **Memória (`LUMINA_STORAGE=memory`):** carrega dados sintéticos para desenvolvimento e testes. As alterações são perdidas quando o processo termina.
- **PostgreSQL (`LUMINA_STORAGE=postgres`):** persiste contas, igrejas, vínculos e estado financeiro.

As tabelas de identidade e associação são `lumina_users`, `lumina_churches` e `lumina_memberships`. O estado financeiro de cada igreja é armazenado em `lumina_state`, como snapshot JSONB.

A persistência por snapshot simplifica a implementação atual, mas não oferece o mesmo controle de concorrência e granularidade de um modelo relacional para cada entidade. Escritas simultâneas no mesmo espaço podem exigir tratamento adicional.

## Autenticação e isolamento

As senhas são armazenadas com hash bcrypt. Após autenticação, a API emite um JWT com validade de oito horas. As rotas protegidas exigem o token no cabeçalho `Authorization: Bearer`.

Cada conta precisa estar vinculada a um espaço de igreja para consultar dados financeiros. O código de acesso é usado no ingresso ao espaço; as rotas verificam o vínculo e o perfil antes de executar operações.

## Estado e limitações

A implementação inclui os principais fluxos funcionais, mas ainda há pontos pendentes antes de considerar o sistema pronto para uso operacional amplo:

- Não há rate limit para tentativas de login.
- Não existe fluxo administrativo completo para desativação de contas ou redefinição de senhas.
- Os comprovantes são armazenados em Base64 no estado financeiro; falta storage dedicado e validação mais robusta de arquivos.
- A suíte automatizada utiliza armazenamento em memória; falta integração automatizada com PostgreSQL.
- Backup e restauração precisam ser definidos e testados.
- A interface atual ainda precisa de validação de usabilidade com usuários do fluxo real.

Consulte o [roadmap](roadmap.md) para acompanhar as próximas entregas e o [guia de desenvolvimento](desenvolvimento.md) para preparar o ambiente.
