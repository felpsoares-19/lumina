# Estudo de caso: avaliação inicial da interface anterior

> **Escopo histórico:** este documento registra a avaliação exploratória da interface que antecedeu a reconstrução agora presente em `main`. As notas e o fluxo abaixo descrevem aquela avaliação, não uma verificação da interface/código atual. Para o estado atual, consulte a [visão geral](visao-geral.md).

## O que quero avaliar

Quero entender se o Lumina ajuda a registrar receitas e despesas de forma organizada e se pode reduzir erros e divergências no fechamento mensal e na transferência manual para o sistema oficial da denominação.

Usei ferramentas de IA como apoio de consultoria para organizar a avaliação e esta documentação. As conclusões são preliminares e quero validá-las novamente com a reconstrução atual.

## Contexto

A usuária principal é a tesoureira da igreja e não é especialista em tecnologia. Ela registra entradas por PIX e em dinheiro — incluindo dízimos e ofertório — além das despesas. No fim do mês, outra pessoa confere os dados e os transfere manualmente para o PROMESSA MAIS.

Antes do Lumina, os registros ficavam em uma lista de WhatsApp sem datas nem organização. Foi relatada uma diferença de R$ 1.532,00 entre os dois sistemas em novembro, associada a apelidos, erros de digitação e lançamentos que não chegaram ao sistema oficial.

## Como fiz a avaliação e quais são os limites

Percorri as telas Início, Lançamento, Membros, Consulta, Comprovantes e Relatório em modo de leitura antes de fazer um único teste. Como não havia membros cadastrados, criei um membro `TESTE IA` e salvei um lançamento de R$ 10,00, categoria Dízimo, forma PIX, usando a data padrão que apareceu (05/12/2026). Não editei nem excluí registros existentes, não alterei configurações e não anexei comprovantes.

A avaliação foi exploratória e limitada ao que aquela interface mostrou. Ela não validou código, banco, permissões administrativas, segurança da infraestrutura, acessibilidade formal, desempenho ou uso por várias pessoas. As notas não provam que recursos não observados não existiam em outras partes do sistema.

## Notas da avaliação histórica

| Dimensão | Nota | O que observei naquela interface |
|---|---:|---|
| Confiabilidade dos dados | 2/5 | Membro e categoria eram selecionáveis, mas não vi estados de recebimento ou transferência. |
| Integridade/validação | 2/5 | Membro e categoria aparentavam ser obrigatórios; não observei avisos de valores atípicos, datas inesperadas ou possíveis duplicidades. |
| Facilidade para a tesoureira | 3/5 | O formulário era direto e PIX aparecia pré-selecionado; para ofertório coletivo, o campo obrigatório de membro podia atrapalhar. |
| Transferência/conciliação | 1/5 | Vi totais internos, mas não comparação com total externo, mapeamento ao sistema oficial ou exportação tabular confirmada. |
| Relatórios | 3/5 | O relatório mostrava período, totais e lançamentos. Havia botão de PDF, mas não confirmei a geração do arquivo. |
| Segurança/auditoria | 1/5 | Não encontrei perfis, histórico de alterações ou opções de backup nas telas avaliadas. Isso não foi auditoria do backend. |

## Teste histórico de lançamento de dízimo por PIX

Com o membro de teste já cadastrado, o fluxo foi:

1. Abrir Lançamento.
2. Abrir a seleção e escolher `TESTE IA`.
3. Escolher a categoria Dízimo.
4. Digitar `10,00`.
5. Manter a data que já estava preenchida e PIX selecionado.
6. Salvar o lançamento.

Foram cinco ações principais de clique (abrir a tela, selecionar membro, escolher categoria e salvar, sendo a seleção do membro composta por abrir e selecionar), além de digitar o valor. PIX e data já estavam preenchidos. O preenchimento levou cerca de 30 a 60 segundos, sem contar o cadastro do membro.

Para lançar ofertório em dinheiro, seria preciso escolher Oferta e Dinheiro. Como o campo de membro era obrigatório, o fluxo podia levar a atribuir um valor coletivo a uma pessoa ou criar um cadastro artificial. Essa observação vale para a interface avaliada, não deve ser tomada como descrição da reconstrução atual.

## O que funcionou bem naquela avaliação

- No lançamento, o membro era escolhido de um cadastro, em vez de ser digitado livremente.
- Receita e despesa tinham tipos distintos.
- Forma de pagamento e categoria apareciam separadas.
- A consulta mensal oferecia busca, filtros e totais.
- O relatório apresentava período, resumo financeiro e itens com membro/categoria.

## Próximas verificações

Na reconstrução atual, quero repetir testes em ambiente seguro com dados fictícios: PIX individual, dinheiro, ofertório coletivo, despesa, valor fora do padrão e possível duplicidade. Também quero validar vínculo de comprovantes, exportação, conciliação, permissões e usabilidade. A persistência em banco precisa funcionar antes de qualquer uso com dados reais.
