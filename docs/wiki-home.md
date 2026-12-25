# Documentação do Lumina

Esta página reúne os principais documentos do projeto e indica por onde começar de acordo com a tarefa.

## Visão do produto

- [Visão geral](visao-geral.md): objetivo, usuários, funcionalidades, arquitetura e limitações.
- [Avaliação da interface anterior](estudo-de-caso.md): registro histórico da avaliação exploratória e dos pontos a revalidar.

## Desenvolvimento

- [Guia de desenvolvimento](desenvolvimento.md): requisitos, instalação, configuração, execução, testes e estrutura do repositório.
- [Referência da API](api-contract.md): rotas, permissões, autenticação e respostas relevantes.
- [Roadmap](roadmap.md): estado das entregas e próximos passos.

## Aplicação publicada

[ lumina-financeiro.vercel.app ](https://lumina-financeiro.vercel.app)

## Organização técnica

O frontend está em `src/`; a API Express está em `api/`; os testes ficam em `tests/`. A configuração de desenvolvimento está em `vite.config.js`, e as regras de publicação na Vercel estão em `vercel.json`.

Para iniciar localmente, consulte o [guia de desenvolvimento](desenvolvimento.md).
