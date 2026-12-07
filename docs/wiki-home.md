# Wiki do Lumina

O Lumina é um projeto pessoal meu para organizar a gestão financeira da igreja. Esta página serve como ponto de entrada para a documentação mantida no próprio repositório.

> **Estado atual:** contas, igrejas e dados financeiros (membros, lançamentos, comprovantes, conciliações e auditoria) são persistidos em PostgreSQL. O acesso aos dados é por espaço de igreja com código de convite. Para funcionar em produção, a Vercel precisa das variáveis `JWT_SECRET`, `LUMINA_STORAGE=postgres` e `DATABASE_URL` configuradas; sem elas a API retorna 503 de propósito.

## Veja o sistema funcionando

A aplicação está publicada em: **[lumina-financeiro.vercel.app](https://lumina-financeiro.vercel.app)**

Para conhecer o projeto, sem baixar nada:

- [Visão geral — o que é, para quem e por quê](visao-geral.md)
- [Estudo de caso da interface anterior](estudo-de-caso.md) — o problema que motivou o Lumina
- [Roadmap](roadmap.md) — o que já está pronto e o que vem a seguir

## Para desenvolvedores

Se quiser executar ou avaliar o código:

- [README e execução local](../README.md)
- [Resumo das rotas da API](api-contract.md)
- Testes: `npm test` (15 testes de API e regras financeiras)

## Como entrar no sistema

1. Cada pessoa cria a própria conta (nome, e-mail, senha) e escolhe o que vai fazer: **tesoureira** (registra lançamentos) ou **fechamento** (confere e conclui o mês).
2. No primeiro acesso, quem cria o espaço da igreja recebe um **código de acesso de 8 caracteres**.
3. As demais pessoas entram com esse código e passam a ver os mesmos dados, cada uma com as permissões do seu perfil. Sem o código, ninguém acessa dados de nenhuma igreja.

## Visão rápida do código

- Interface: React e Vite, em `src/`.
- API: Node.js e Express, em `api/`.
- Testes: Vitest e Supertest, em `tests/` (15 testes, incluindo o fluxo de espaço de igreja).
- Deploy: Vercel via GitHub (`vercel.json`); variáveis de ambiente precisam estar configuradas no painel.
