# Visão geral do Lumina

## Meu objetivo

O Lumina é um projeto pessoal meu para ajudar na organização financeira da igreja. Quero substituir registros espalhados por lançamentos que possam ser consultados e conferidos no fechamento do mês.

O Lumina não substitui o sistema oficial da denominação, chamado PROMESSA MAIS. Hoje, outra pessoa confere os lançamentos e transfere cada um manualmente para esse sistema.

Usei ferramentas de IA como apoio de consultoria para organizar a avaliação e esta documentação. A direção do projeto e as decisões de produto são minhas.

## Para quem estou pensando o sistema

A usuária principal é a tesoureira, que não é especialista em tecnologia. Durante o mês, ela registra comprovantes de PIX, valores recebidos em dinheiro — como dízimos e ofertório — e despesas. Outra pessoa faz o fechamento e transfere os dados ao sistema oficial.

Quero que os registros sejam simples de fazer e fáceis de conferir. Apelidos, valores digitados incorretamente e lançamentos não transferidos já foram associados a uma divergência de R$ 1.532,00 entre os sistemas.

## Fluxo que quero apoiar

1. Registrar receitas e despesas com data, categoria, valor e, quando se aplicar, membro e forma de pagamento.
2. Consultar os lançamentos e encontrar os comprovantes relacionados.
3. No fechamento, revisar os registros, comparar os totais e identificar o que ainda falta transferir ao PROMESSA MAIS.
4. Gerar um relatório de prestação de contas e manter claras as pendências.

A avaliação inicial encontrou consulta e totais internos, mas não encontrou conciliação com um total externo nem indicação de quais lançamentos foram transferidos. Essas são melhorias que quero considerar, não funcionalidades que estou afirmando já existirem.

## Telas que avaliei

| Tela | O que observei |
|---|---|
| Início | Totais de receitas, despesas e saldo dos últimos seis meses, gráfico de fluxo e lançamentos recentes. |
| Lançamento | Alternância entre receita e despesa; seleção de membro e categoria; valor, data, forma de pagamento e observações. |
| Membros | Cadastro e busca pelo nome; não havia membros cadastrados antes do teste. |
| Consulta | Navegação por mês, busca, filtros para receitas/despesas e formas de pagamento, e totais mensais. |
| Comprovantes | Seleção de arquivo e busca por nome ou data; não confirmei vínculo direto entre comprovante e lançamento. |
| Relatório | Intervalo de datas, totais de receitas, despesas e saldo, lista de lançamentos e botão de PDF; não confirmei que o arquivo foi gerado. |

## Dados e categorias observados

No formulário vi os campos tipo (receita/despesa), membro, categoria, valor, data, forma de pagamento e observações. As formas de pagamento exibidas eram PIX, Dinheiro e Boleto; as categorias de receita incluíam Dízimo, Oferta e Doação Especial.

Não encontrei um campo visível para situação do recebimento (por exemplo, recebido/pendente) ou para indicar transferência ao sistema oficial. Quero avaliar esses estados sem confundi-los com o que já está implementado.

## Princípios que quero seguir

- Deixar os textos claros, reduzir passos e mostrar feedback fácil de entender.
- Evitar depender de apelidos digitados livremente para identificar membros.
- Tornar explícitos data, valor, forma de pagamento, situação e vínculo com comprovantes.
- Apoiar o fechamento com totais conferíveis, diferenças destacadas e pendências visíveis.
- Manter informação suficiente para saber quem criou ou alterou um registro.
- Proteger dados financeiros e não versionar credenciais ou comprovantes reais.

## Estado técnico

O repositório GitHub `felpsoares-19/lumina` está conectado à Vercel, mas ainda não tem o código-fonte da aplicação. A listagem do deployment anterior revelou pistas de uma aplicação React/Vite com API Node/Express e PostgreSQL, mas o fonte completo não pôde ser recuperado por esta sessão. O último build iniciado pelo GitHub falhou com `vite: command not found`, pois o repositório não continha o app. Preciso confirmar a estrutura e o Root Directory da Vercel antes de publicar novamente.

O snapshot antigo também continha um arquivo SQLite e uma credencial de banco fixa no código. Não incluí esses itens no GitHub; a credencial deve ser considerada exposta e substituída antes de voltar a usar a conexão. Ainda não fiz a rotação.
