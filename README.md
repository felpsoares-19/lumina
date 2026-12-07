# Lumina

Aplicação web de gestão financeira para uma igreja. O projeto busca ajudar a tesouraria a registrar receitas e despesas ao longo do mês e facilitar o fechamento e a conferência financeira.

> **Estado do repositório:** em 4 de dezembro de 2026, este repositório contém a documentação inicial, mas ainda não contém o código-fonte da aplicação. O site está publicado na Vercel; os comandos de instalação, execução e testes só devem ser documentados depois que o código e sua configuração forem conectados a este repositório.

**Aplicação publicada:** [lumina-zeta-gold.vercel.app](https://lumina-zeta-gold.vercel.app)

## Problema que o projeto aborda

Antes do Lumina, os registros eram feitos em uma lista de WhatsApp, sem datas ou organização. No fim do mês, uma segunda pessoa transcrevia manualmente cada lançamento para o sistema oficial da denominação, conferindo as telas uma a uma. Um dos problemas relatados foi uma diferença de R$ 1.532,00 entre os sistemas, associada a apelidos, erros de digitação e lançamentos não transferidos.

O Lumina foi concebido para apoiar a tesoureira, que não é especialista em tecnologia, no registro cotidiano de dízimos, ofertas, doações e despesas. A conferência e a transferência para o sistema oficial continuam sendo feitas manualmente.

## Funcionalidades observadas

- Visão geral de receitas, despesas, saldo e lançamentos recentes.
- Cadastro de membros.
- Registro de receitas e despesas com categoria, valor, data e forma de pagamento.
- Consulta mensal com busca e filtros por tipo de lançamento e forma de pagamento.
- Tela de comprovantes com seleção de arquivo e busca.
- Relatório por intervalo de datas, com totais e lista de lançamentos; a tela exibe uma opção de PDF.

A documentação registra apenas o comportamento observado na avaliação; não presume que a exportação, os anexos ou outros recursos tenham sido validados em produção.

## Documentação

- [Visão geral do produto](docs/visao-geral.md)
- [Estudo de caso e avaliação inicial](docs/estudo-de-caso.md)
- [Roadmap priorizado](docs/roadmap.md)

## Tecnologias e execução

A aplicação publicada está hospedada na Vercel. O código-fonte e os arquivos de configuração ainda não estão neste repositório, portanto a stack, os requisitos, os comandos para rodar localmente e os testes automatizados **ainda não foram confirmados**. Esta seção deve ser atualizada após a conexão/importação do projeto da Vercel para o GitHub.

## Segurança

Não coloque senhas, tokens, chaves de API, credenciais de demonstração, dados bancários ou comprovantes reais neste repositório. Use variáveis de ambiente para segredos e arquivos de exemplo sem valores sensíveis (por exemplo, `.env.example`) quando o código estiver disponível.

## Contexto acadêmico

Projeto desenvolvido durante o curso Técnico em Informática para Internet integrado ao Ensino Médio do SENAI. A documentação serve como base para estudos de caso e para planejar melhorias incrementais; não é uma declaração de conformidade contábil, jurídica ou de segurança.
