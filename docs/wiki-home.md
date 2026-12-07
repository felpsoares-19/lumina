# Wiki do Lumina

O Lumina é um projeto pessoal meu para organizar a gestão financeira da igreja. Esta página serve como ponto de entrada para a documentação mantida no próprio repositório.

> **Atenção:** o código atual ainda usa armazenamento em memória para as operações financeiras. Não use com dados reais. A existência de telas e rotas de conciliação não comprova persistência, segurança ou funcionamento da implantação.

## Comece por aqui

- [README e execução local](../README.md)
- [Visão geral e estado técnico](visao-geral.md)
- [Resumo das rotas da API](api-contract.md)
- [Roadmap](roadmap.md)
- [Estudo de caso da interface anterior](estudo-de-caso.md)

## Visão rápida do código

- Interface: React e Vite, em `src/`.
- API: Node.js e Express, em `api/`.
- Testes: Vitest e Supertest, em `tests/`.
- Deploy: há configuração em `vercel.json`, mas o deployment precisa ser validado separadamente.

## Estado confirmado

A branch `main` contém uma reconstrução com dashboard, lançamentos, membros, comprovantes, relatórios, exportação CSV no navegador e uma tela de conciliação. As rotas de negócio usam um store em memória; a configuração do cliente PostgreSQL ainda não resulta em persistência financeira no banco.

A Wiki nativa do GitHub está habilitada nas configurações do repositório, mas ainda precisa ser inicializada com uma primeira página. Até isso acontecer, mantenho os documentos dentro de `docs/` para que o conteúdo permaneça versionado junto com o código.
