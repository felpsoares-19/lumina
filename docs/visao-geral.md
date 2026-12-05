# Visão geral do Lumina

## Propósito

O Lumina é um aplicativo web de gestão financeira para apoiar os registros cotidianos da tesouraria de uma igreja. A meta é substituir anotações dispersas por lançamentos organizados, que possam ser consultados e conferidos no fechamento do mês.

A aplicação não substitui o sistema oficial da denominação, chamado PROMESSA MAIS no contexto deste estudo. O fluxo atual prevê que uma segunda pessoa transfira manualmente os lançamentos para esse sistema.

## Usuários e contexto

- **Tesoureira:** pessoa leiga em tecnologia que recebe comprovantes de PIX e registra valores em dinheiro, como dízimos e ofertório, além de despesas.
- **Pessoa responsável pelo fechamento:** confere os registros do mês e transfere cada lançamento para o sistema oficial.

O fluxo deve ser simples, tolerante a erros comuns e compreensível sem treinamento técnico. A qualidade dos registros é importante porque apelidos, valores digitados incorretamente e itens não transferidos já foram associados a divergências entre os sistemas.

## Fluxo de trabalho pretendido

1. Durante o mês, registrar receitas e despesas com data, categoria, valor e, quando aplicável, membro e forma de pagamento.
2. Consultar os registros e os comprovantes associados.
3. No fechamento, revisar os lançamentos, comparar os totais e transferir os dados para o PROMESSA MAIS.
4. Guardar um relatório de prestação de contas e identificar itens ainda não conferidos ou transferidos.

Os passos 3 e 4 são objetivos de produto; a avaliação inicial não encontrou conciliação com um total externo nem indicação de transferência para o sistema oficial.

## Telas observadas

| Tela | O que foi observado |
|---|---|
| Início | Totais de receitas, despesas e saldo dos últimos seis meses, gráfico de fluxo e lançamentos recentes. |
| Lançamento | Alternância entre receita e despesa; seleção de membro e categoria; valor, data, forma de pagamento e observações. |
| Membros | Cadastro por nome e busca; no ambiente de teste não havia membros antes da avaliação. |
| Consulta | Navegação por mês, busca, filtros para receitas/despesas e formas de pagamento, e totais mensais. |
| Comprovantes | Seleção de arquivo e busca por nome ou data; não foi possível confirmar ligação direta do comprovante com um lançamento. |
| Relatório | Intervalo de datas, totais de receitas, despesas e saldo, lista de lançamentos e botão identificado como PDF. A exportação em si não foi confirmada. |

## Dados importantes para o domínio

Os campos observados no formulário de lançamento incluem tipo (receita/despesa), membro, categoria, valor, data, forma de pagamento e observações. As formas exibidas são PIX, Dinheiro e Boleto; as categorias exibidas para receita incluem Dízimo, Oferta e Doação Especial.

A avaliação não encontrou um campo visível de situação (por exemplo, recebido/pendente) nem de transferência ao sistema oficial. Isso é uma oportunidade de melhoria, não uma descrição de funcionalidade já existente.

## Princípios de produto sugeridos

- Priorizar texto claro, poucos passos e feedback visível para uma usuária não técnica.
- Evitar depender de memória ou de apelidos digitados livremente para reconhecer membros.
- Tornar explícitos data, valor, forma de pagamento, situação e vínculo com comprovante.
- Apoiar o fechamento mensal com totais verificáveis, divergências destacadas e uma lista de pendências.
- Manter rastreabilidade suficiente para entender quem criou ou alterou um registro.
- Proteger dados financeiros e nunca incluir credenciais ou comprovantes reais em commits.

## Estado técnico

No momento em que esta documentação foi escrita, o repositório GitHub continha somente o README inicial. A aplicação estava acessível por uma implantação na Vercel, mas não havia código-fonte no clone para confirmar linguagem, framework, estrutura, armazenamento de dados, comandos ou testes. Atualizar estes detalhes depois da importação/conexão do código-fonte.
