# Lumina

O Lumina é um projeto pessoal meu: um sistema web para organizar a gestão financeira da igreja e facilitar o trabalho da tesouraria. Minha ideia é registrar entradas e despesas ao longo do mês e deixar a conferência mensal mais clara.

> **Estado atual:** este repositório ainda contém a documentação, mas não o código-fonte da aplicação. A Vercel mantém um deployment anterior; o último build iniciado a partir do GitHub falhou porque a aplicação não estava no repositório. Estou preparando a recuperação ou reconstrução do código antes de voltar a publicar alterações.

**Aplicação publicada anteriormente:** [lumina-zeta-gold.vercel.app](https://lumina-zeta-gold.vercel.app)

## Por que comecei este projeto

Antes do Lumina, os registros financeiros da igreja ficavam em uma lista de WhatsApp, sem datas ou organização. No fim do mês, alguém precisava conferir e transcrever os lançamentos para o sistema oficial da denominação, o PROMESSA MAIS. Já houve uma diferença relatada de R$ 1.532,00 entre os sistemas, associada a apelidos, valores digitados incorretamente e lançamentos que não foram transferidos.

Quero que o Lumina ajude a tesouraria a registrar dízimos, ofertas, doações e despesas de um jeito simples, organizado e fácil de conferir. Ele não substitui o sistema oficial: a transferência ainda é manual.

## O que observei na versão anterior

- Início com receitas, despesas, saldo e lançamentos recentes.
- Cadastro de membros.
- Lançamento de receitas e despesas com categoria, valor, data e forma de pagamento.
- Consulta mensal com busca e filtros.
- Tela de comprovantes com seleção de arquivo e busca.
- Relatório por período, com totais e lista de lançamentos; a tela mostrava uma opção de PDF.

Esses pontos vêm de uma avaliação exploratória da interface. A geração efetiva de PDF e a associação dos comprovantes a lançamentos não foram confirmadas.

## Documentação

- [Visão geral do projeto](docs/visao-geral.md)
- [Estudo de caso e avaliação inicial](docs/estudo-de-caso.md)
- [Roadmap que pretendo seguir](docs/roadmap.md)

## Tecnologias e execução

A versão anterior foi publicada na Vercel e indicava React, Vite e uma API Node/Express com PostgreSQL. Ainda preciso conferir o código recuperado antes de confirmar a estrutura atual, os comandos para executar localmente e os testes.

## Segurança

Não vou colocar senhas, tokens, chaves de API, credenciais, dados bancários, comprovantes reais ou o banco de dados neste repositório. A versão anterior tinha uma credencial de banco fixa no código publicado; vou tratá-la como exposta e substituí-la por uma variável de ambiente antes de reutilizar a conexão. O banco SQLite que apareceu no deployment também não deve ser versionado sem verificar seu conteúdo.

## Sobre o projeto

Este é um projeto pessoal meu, não um trabalho de curso. Usei ferramentas de IA como apoio de consultoria para organizar a avaliação e a documentação; as decisões sobre o produto e o que vou implementar continuam sendo minhas.
