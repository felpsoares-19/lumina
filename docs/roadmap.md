# Roadmap inicial do Lumina

Este é o plano que pretendo usar para evoluir o projeto. As prioridades e os esforços são estimativas iniciais para desenvolvimento solo: **baixo** significa uma alteração pequena; **médio**, um fluxo com mais de uma parte; e **alto**, uma mudança transversal que ainda depende de decisões ou infraestrutura.

## P0 — reduzir o risco no fechamento

| Item | Resultado que quero | Esforço estimado |
|---|---|---|
| Conciliação mensal | Informar o total conferido no PROMESSA MAIS, comparar com o total do Lumina e mostrar a diferença e os lançamentos considerados. | Médio |
| Situação do lançamento | Distinguir situações como recebido/pendente e transferido/não transferido, com filtros e totais coerentes. | Médio |
| Validação de lançamento | Avisar sobre valor fora de uma faixa configurável, data inesperada e possível duplicidade; explicar o motivo e permitir confirmação quando o caso for legítimo. | Médio |
| Confirmação do fechamento | Mostrar resumo por categoria e forma de pagamento antes de marcar o mês como conferido, sem esconder pendências. | Médio |

## P1 — facilitar o uso diário

| Item | Resultado que quero | Esforço estimado |
|---|---|---|
| Comprovante ligado ao lançamento | Abrir o comprovante a partir do registro correspondente e encontrá-lo com facilidade. | Médio |
| Exportação para conferência | Gerar CSV ou formato equivalente com colunas que eu possa mapear ao fluxo do PROMESSA MAIS. Não vou presumir uma integração automática sem confirmar API e permissões. | Médio |
| Ofertório coletivo | Registrar uma entrada coletiva sem inventar um membro individual. | Baixo |
| Prestação de contas | Confirmar a geração de PDF e apresentar período, totais, categorias e detalhes por membro quando couber. | Médio |
| Feedback e consistência | Revisar contadores e mensagens de sucesso/erro; fazer os números refletirem os registros atuais. | Baixo |

## P2 — continuidade e governança

| Item | Resultado que quero | Esforço estimado |
|---|---|---|
| Perfis de usuário | Separar permissões de lançamento, consulta, edição e administração conforme as responsabilidades reais. | Alto |
| Histórico de auditoria | Registrar quem criou, alterou ou excluiu um lançamento, quando e quais campos mudaram. | Alto |
| Backup e recuperação | Documentar e testar como exportar e restaurar registros, definindo responsável e periodicidade. | Médio |
| Acessibilidade | Testar teclado, rótulos, contraste, mensagens de validação e uso em celular com pessoas reais. | Médio |
| Medidas do fluxo | Acompanhar tempo de lançamento e fechamento, pendências e divergências usando dados sintéticos ou anonimizados. | Médio |

## Ordem que pretendo seguir

1. Recuperar ou reconstruir o código e conectá-lo corretamente ao GitHub; confirmar stack, comandos, testes e raiz de build da Vercel.
2. Confirmar com a tesouraria os estados, regras para dízimo, ofertório coletivo, comprovantes e fechamento.
3. Implementar as validações e estados, com testes.
4. Construir conciliação e exportação em ambiente de teste e comparar um mês fictício com uma planilha de referência.
5. Validar PDF e anexos; depois avançar em permissões, auditoria e backup.

## Critérios que vou usar para o P0

- O fechamento explica o total do Lumina, o total externo informado e a diferença entre eles.
- Cada lançamento pode ser identificado como pendente ou concluído na transferência.
- Os avisos de possível duplicidade, valor ou data explicam o motivo e não escondem o registro.
- Os testes cobrem PIX individual, dinheiro, ofertório coletivo, despesa e correção de lançamento em ambiente seguro.
