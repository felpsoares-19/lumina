# Roadmap inicial do Lumina

Prioridades e estimativas são propostas para planejamento acadêmico. **Baixo**: pequena alteração isolada; **médio**: fluxo completo ou múltiplas telas; **alto**: mudança transversal, controles de segurança ou integração cuja infraestrutura ainda precisa ser avaliada.

## P0 — reduzir risco no fechamento

| Item | Resultado esperado | Esforço solo |
|---|---|---|
| Conciliação mensal | Permitir informar o total conferido no sistema oficial, comparar com o total do Lumina e exibir a diferença e os lançamentos que compõem o cálculo. | Médio |
| Estado do lançamento | Distinguir situações relevantes, como recebido/pendente e transferido/não transferido, com filtros e totais coerentes. | Médio |
| Validação de lançamento | Alertar para valor fora de faixa configurável, data inesperada e possível duplicidade (por exemplo, mesmo membro, valor, categoria e data); permitir confirmação consciente quando legítimo. | Médio |
| Confirmação de fechamento | Exibir resumo por categoria e forma de pagamento antes de considerar o mês conferido, preservando os itens pendentes. | Médio |

## P1 — melhorar a operação diária

| Item | Resultado esperado | Esforço solo |
|---|---|---|
| Anexo por lançamento | Associar comprovante ao registro específico, com acesso ao arquivo a partir do lançamento e busca clara. | Médio |
| Exportação para conferência | Oferecer CSV ou formato equivalente com colunas e ordem mapeáveis ao fluxo do PROMESSA MAIS; não assumir integração automática até validar API e permissões do sistema oficial. | Médio |
| Ofertório coletivo | Permitir lançamento de receita coletiva, sem inventar membro individual, mantendo categoria, forma de pagamento e observações. | Baixo |
| Prestação de contas | Confirmar geração de PDF, apresentar período, totais, categorias e detalhes por membro quando aplicável, com boa impressão e dados legíveis. | Médio |
| Feedback e consistência | Revisar contadores, mensagens de sucesso/erro e rótulos; garantir que o contador de membros reflita a lista após cadastro. | Baixo |

## P2 — continuidade e governança

| Item | Resultado esperado | Esforço solo |
|---|---|---|
| Perfis de usuário | Separar permissões de lançamento, consulta, edição e administração, segundo as responsabilidades reais da igreja. | Alto |
| Histórico de auditoria | Registrar quem criou/alterou/excluiu, quando e quais campos mudaram; definir retenção e acesso. | Alto |
| Backup e recuperação | Documentar e testar exportação/restauração dos registros, com responsável e periodicidade claros. | Médio |
| Revisão de acessibilidade | Testar navegação por teclado, rótulos, contraste, mensagens de validação e uso em celular com usuários reais. | Médio |
| Métricas do fluxo | Medir tempo de lançamento e fechamento, itens pendentes e divergências, usando dados de teste ou dados anonimizados. | Médio |

## Sequência sugerida

1. Importar/conectar o código-fonte ao GitHub e registrar stack, comandos e testes reais.
2. Definir com a tesouraria o vocabulário de estados e as regras para dízimo, oferta coletiva, comprovantes e fechamento.
3. Implementar validações e estados com testes de unidade/integração.
4. Construir conciliação e exportação em um ambiente de teste, comparando um mês fictício com uma planilha de referência.
5. Validar PDF/anexos, depois avançar em permissões, auditoria e backup.

## Critérios de aceite sugeridos para P0

- Um fechamento mostra, de forma explicável, o total do Lumina, o total externo informado e a diferença entre ambos.
- Cada lançamento pode ser identificado como pendente ou concluído na etapa de transferência, sem depender de anotação externa.
- Alertas de duplicidade/valor/data indicam o motivo e não ocultam o registro do usuário.
- O teste cobre PIX individual, dinheiro, ofertório coletivo, despesa e correção de lançamento em ambiente de teste.
