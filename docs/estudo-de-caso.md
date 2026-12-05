# Estudo de caso: avaliação inicial do Lumina

## Objetivo

Avaliar se o Lumina ajuda a tesouraria a registrar entradas e despesas de forma organizada e se reduz o risco de divergência no fechamento mensal e na transferência manual para o sistema oficial da denominação.

## Contexto informado

O público principal é a tesoureira da igreja, que não é especialista em tecnologia. Ela registra durante o mês recebimentos por PIX e em dinheiro (incluindo dízimos e ofertório), além de despesas. No fim do mês, outra pessoa confere e transfere manualmente os lançamentos para o PROMESSA MAIS. Foi relatada uma divergência de R$ 1.532,00 em novembro, associada a apelidos, valores incorretos e itens que não chegaram ao sistema oficial. Antes do Lumina, os registros ficavam em uma lista de WhatsApp sem datas e organização.

## Método e limites

As telas Início, Lançamento, Membros, Consulta, Comprovantes e Relatório foram percorridas no navegador. Primeiro foi feita inspeção em modo leitura; depois, como não havia membros cadastrados, foi criado um único membro chamado **TESTE IA** e salvo um lançamento autorizado de **R$ 10,00**, categoria Dízimo, forma PIX, com a data padrão exibida (**05/12/2026**). Nenhum registro existente foi editado ou excluído, nenhuma configuração foi alterada e nenhum comprovante foi anexado.

A avaliação é exploratória, feita no navegador e limitada à interface apresentada na sessão. Ela não valida código-fonte, banco de dados, controles internos da Vercel, permissões administrativas, segurança de infraestrutura, desempenho, acessibilidade formal nem comportamento sob múltiplos usuários.

## Resultados por dimensão

| Dimensão | Nota | Evidência resumida |
|---|---:|---|
| Confiabilidade dos dados | 2/5 | Membro e categoria são escolhidos no formulário, mas não há situação recebido/pendente ou fluxo de transferência visível. |
| Integridade/validação | 2/5 | Membro e categoria aparecem como obrigatórios; não foram observados alertas de valores atípicos, datas fora do mês ou duplicidade. |
| Facilidade para a tesoureira | 3/5 | Formulário direto, com PIX pré-selecionado; exige seleção de membro mesmo para entradas coletivas e não oferece um modo de ofertório sem membro individual visível. |
| Transferência/conciliação | 1/5 | Há totais mensais internos, mas não foi encontrada comparação com total externo, mapeamento ao sistema oficial ou exportação tabular observável. |
| Relatórios | 3/5 | Relatório por intervalo exibe receita, despesa, saldo e lançamentos; há botão PDF, mas a tentativa de acioná-lo expirou e não confirmou o arquivo exportado. |
| Segurança/auditoria | 1/5 | Nas telas avaliadas não apareceram perfis, histórico de alterações ou opções de backup/exportação de segurança. |

As notas descrevem apenas os elementos visíveis durante o teste; não provam ausência de recursos em outras áreas não observadas.

## Fluxo de lançamento testado

Com o membro de teste já cadastrado, o caminho do dízimo PIX foi:

1. Abrir **Lançamento**.
2. Selecionar o membro **TESTE IA**.
3. Selecionar a categoria **Dízimo**.
4. Digitar o valor `10,00`.
5. Manter a data já preenchida e PIX selecionado.
6. Acionar **Salvar Lançamento**.

Foram cinco ações de clique principais (abrir a tela; abrir e selecionar o membro; escolher categoria; salvar), além da digitação do valor. O PIX já aparecia selecionado e a data padrão já preenchida. A página confirmou “Lançamento salvo com sucesso”; o registro foi encontrado em Consulta e no relatório de dezembro. O tempo estimado para preencher o dízimo foi de aproximadamente 30–60 segundos, sem contar o cadastro inicial do membro.

Para ofertório em dinheiro, seria preciso escolher Oferta e Dinheiro. Como o campo de membro é obrigatório, esse fluxo pode induzir a atribuir uma entrada coletiva a uma pessoa, ou exigir um cadastro artificial; a interface observada não mostrou uma categoria de lançamento coletivo.

## Principais riscos e oportunidades

1. **Fechamento sem conciliação externa:** totais do Lumina não indicam a diferença perante o PROMESSA MAIS, nem os itens ainda não transferidos.
2. **Sem estado operacional:** não se vê se um valor está pendente de recebimento ou se já foi transferido ao sistema oficial.
3. **Validação limitada visível:** faltam avisos para valores incomuns, datas inesperadas e possíveis duplicidades.
4. **Comprovante possivelmente separado do lançamento:** a tela tem seleção de arquivo e busca, mas não demonstrou associação direta a um registro financeiro.
5. **Rastreabilidade não visível:** não se observou histórico de quem criou/editou ou uma ação de backup/exportação completa.

## Pontos positivos observados

- Nome do membro selecionado a partir de cadastro, reduzindo a digitação livre no lançamento.
- Receita e despesa diferenciadas no formulário.
- Forma de pagamento e categoria separadas.
- Consulta mensal com busca, filtros e totais de receitas/despesas.
- Relatório com intervalo de datas, resumo financeiro e itens identificados por membro/categoria.

## Próximos passos para validar melhor

- Repetir o teste com casos de dinheiro, despesa, ofertório coletivo e valor fora do padrão, usando ambiente descartável.
- Verificar os limites reais do formato e do intervalo de datas, além de comportamento duplicado.
- Confirmar se o botão PDF efetivamente produz arquivo e testar o conteúdo/exportação.
- Inspecionar a associação entre comprovantes e lançamentos.
- Depois de o código-fonte ser conectado ao GitHub, revisar implementação, persistência, autenticação, autorização, auditoria, backup e testes automatizados.
