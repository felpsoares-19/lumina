# Wiki do Lumina

O Lumina é um projeto pessoal meu para organizar a gestão financeira da igreja. Esta página serve como ponto de entrada para a documentação mantida no próprio repositório.

> **Estado atual:** contas, igrejas e dados financeiros (membros, lançamentos, comprovantes, conciliações e auditoria) são persistidos em PostgreSQL. O acesso aos dados é por espaço de igreja com código de convite. Para funcionar em produção, a Vercel precisa das variáveis `JWT_SECRET`, `LUMINA_STORAGE=postgres` e `DATABASE_URL` configuradas; sem elas a API retorna 503 de propósito.

## Comece por aqui

- [README e execução local](../README.md)
- [Visão geral e estado técnico](visao-geral.md)
- [Resumo das rotas da API](api-contract.md)
- [Roadmap](roadmap.md)
- [Estudo de caso da interface anterior](estudo-de-caso.md)

## Como entrar no sistema

1. Cada pessoa cria a própria conta (nome, e-mail, senha) e escolhe o que vai fazer: **tesoureira** (registra lançamentos) ou **fechamento** (confere e conclui o mês).
2. No primeiro acesso, quem cria o espaço da igreja recebe um **código de acesso de 8 caracteres**.
3. As demais pessoas entram com esse código e passam a ver os mesmos dados, cada uma com as permissões do seu perfil. Sem o código, ninguém acessa dados de nenhuma igreja.

## Visão rápida do código

- Interface: React e Vite, em `src/`.
- API: Node.js e Express, em `api/`.
- Testes: Vitest e Supertest, em `tests/` (15 testes, incluindo o fluxo de espaço de igreja).
- Deploy: Vercel via GitHub (`vercel.json`); variáveis de ambiente precisam estar configuradas no painel.
