# Avaliação exploratória da interface anterior

## Objetivo

Este documento registra uma avaliação exploratória da interface que antecedeu a reconstrução atualmente mantida na branch `main`. O registro preserva o contexto que motivou o projeto e os pontos que devem ser reavaliados na interface atual.

As observações abaixo não descrevem necessariamente o comportamento da versão atual.

## Contexto de uso

A aplicação foi pensada para apoiar a tesouraria de uma igreja. O fluxo envolve o registro de dízimos, ofertas, doações e despesas, a organização dos comprovantes e a conferência dos totais no fechamento mensal.

Antes do Lumina, os registros eram mantidos em uma lista de WhatsApp sem padronização de datas e categorias. Foi relatada uma diferença de R$ 1.532,00 entre os registros locais e o PROMESSA MAIS, associada a divergências de identificação, digitação e transferência de lançamentos.

O sistema não substitui o PROMESSA MAIS. A transferência continua sendo manual.

## Escopo da avaliação

A avaliação percorreu as telas Início, Lançamento, Membros, Consulta, Comprovantes e Relatório da interface anterior. Foi realizado um único lançamento de teste, no valor de R$ 10,00, associado a um membro fictício.

Não foram alterados registros existentes, configurações ou comprovantes. A avaliação não incluiu inspeção de backend, banco de dados, controle de acesso, segurança de infraestrutura, acessibilidade formal ou desempenho.

## Resultados observados

| Dimensão | Nota | Observação |
|---|---:|---|
| Confiabilidade dos dados | 2/5 | Havia seleção de membro e categoria, mas não foi observado estado de transferência. |
| Integridade e validação | 2/5 | Não foram observados avisos para valores atípicos, datas inesperadas ou possíveis duplicidades. |
| Facilidade de uso | 3/5 | O formulário era direto, mas o membro obrigatório dificultava o registro de entradas coletivas. |
| Conciliação | 1/5 | Não foi identificada comparação com total externo nem mapeamento para o sistema oficial. |
| Relatórios | 3/5 | O relatório apresentava período, totais e lançamentos; a geração de PDF não foi confirmada. |
| Segurança e auditoria | 1/5 | As telas avaliadas não apresentaram controles de perfil ou histórico de alterações. O backend não foi auditado. |

As notas representam apenas a experiência observada naquela interface. Não constituem auditoria técnica nem avaliação da versão atual.

## Fluxo de teste registrado

O teste consistiu em selecionar um membro fictício, escolher a categoria Dízimo, informar R$ 10,00 e salvar o lançamento com a data e a forma de pagamento já preenchidas na tela.

O fluxo de lançamento levou aproximadamente 30 a 60 segundos, sem contar o cadastro do membro.

Na interface avaliada, o campo de membro obrigatório também se aplicava ao ofertório coletivo. Isso poderia induzir a associação de uma receita coletiva a uma pessoa ou exigir um cadastro artificial.

## Pontos positivos

- Seleção de membros a partir de cadastro.
- Separação entre receitas e despesas.
- Campos distintos para categoria e forma de pagamento.
- Consulta com busca, filtros e totais.
- Relatório com período e resumo financeiro.

## Verificações para a versão atual

A reconstrução atual deve ser avaliada com dados fictícios nos seguintes cenários:

- Lançamento individual via PIX.
- Oferta coletiva em dinheiro.
- Registro de despesa.
- Valor fora do padrão e possível duplicidade.
- Associação e download de comprovantes.
- Exportação e impressão de relatórios.
- Conciliação mensal e controle de permissões.
- Uso em dispositivos móveis por pessoas que executam o fluxo de tesouraria.

Os resultados dessa nova avaliação devem ser registrados separadamente, com versão, ambiente, roteiro e evidências utilizados.
