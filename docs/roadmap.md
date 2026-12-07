# Roadmap do Lumina

Este roadmap é meu plano para evoluir o projeto. Os itens abaixo distinguem o que já aparece no código do que ainda precisa ser implementado, testado ou confirmado em produção. **Baixo** significa alteração pequena; **médio**, um fluxo com mais de uma parte; **alto**, uma mudança transversal ou dependente de infraestrutura.

## P0 — tornar seguro validar com dados reais

| Item | Resultado que quero | Situação no código | Esforço estimado |
|---|---|---|---|
| Persistência de negócio | Salvar membros, lançamentos, comprovantes, fechamentos e auditoria em PostgreSQL, com migrações e tratamento de falhas. | O store de negócio é em memória; `pg` e verificação de conexão não bastam para persistir. | Alto |
| Credenciais e autorização | Restringir cadastro, atribuir papéis por convite/aprovação e impedir que alguém se autoatribua `fechamento`; revisar força de senha, rate limit e sessões. | O cadastro é público e aceita o papel enviado pelo cliente, inclusive `fechamento`. | Alto |
| Implantação e configuração | Validar build/deploy da Vercel, segredos, comportamento serverless e conexão de banco; documentar rollback. | Há `vercel.json`; deployment atual ainda não foi confirmado. | Médio |
| Dependências vulneráveis | Revisar avisos do npm, identificar versões corrigidas e atualizar/testar em mudanças controladas. | `npm audit` reportou 8 avisos no lockfile, incluindo 2 dependências de produção; não apliquei correções automáticas. | Médio |
| Testes de integração persistente | Testar criação, edição, conciliação e recuperação de dados após reinício usando banco de teste. | A suíte atual usa stores em memória; execução local precisa ser repetida após instalar dependências. | Médio |

## P1 — completar os fluxos já prototipados

| Item | Resultado que quero | Situação no código | Esforço estimado |
|---|---|---|---|
| Comprovantes duráveis | Guardar arquivo em storage apropriado, validar tipo/tamanho no servidor e manter o vínculo após reinício. | Upload e vínculo existem; o conteúdo fica em memória. | Alto |
| Relatórios confiáveis | Conferir totais por período/categoria/membro, exportação CSV e impressão/PDF no navegador. | CSV client-side e impressão existem; não encontrei endpoint CSV nem geração server-side de PDF. | Médio |
| Conciliação com trilha persistente | Preservar total externo, diferença, quem fechou, quando e as alterações mesmo após reinício. | Fluxo e trilha aparecem no backend, mas dependem do store volátil. | Médio |
| Usabilidade com a tesoureira | Validar linguagem, quantidade de passos, ofertório coletivo e compreensão de erros em celular. | Interface implementada; avaliação de uso da reconstrução ainda pendente. | Médio |

## P2 — continuidade e governança

| Item | Resultado que quero | Situação | Esforço estimado |
|---|---|---|---|
| Perfis e administração de usuários | Definir ciclo de vida de contas e responsabilidades sem usuários fixos no código. | Existem dois papéis, sem gestão completa de contas. | Alto |
| Backup e recuperação | Definir exportação, periodicidade, responsável e teste de restauração. | Ainda precisa ser implementado e testado com banco persistente. | Médio |
| Auditoria durável | Consultar alterações por usuário, entidade e período. | Trilha existe em memória; não há persistência ou endpoint dedicado de consulta identificado. | Médio |
| Acessibilidade | Testar teclado, rótulos, contraste, mensagens e uso em celular com pessoas reais. | Não avaliada formalmente. | Médio |

## Critério para considerar o projeto apto a um piloto

- Lançamentos e comprovantes continuam disponíveis depois de reiniciar o serviço e em mais de uma instância.
- Nenhuma credencial de demonstração ou modo sintético pode liberar acesso a dados reais.
- Os papéis são validados no backend, com contas administráveis e variáveis de produção configuradas.
- Build, testes e implantação foram executados e verificados; os testes cobrem persistência e conciliação.
- Tesoureira e responsável pelo fechamento conseguem completar o fluxo com dados fictícios e explicar as pendências/diferenças.

## Ordem que pretendo seguir

1. Corrigir persistência e autenticação antes de testar com informações reais.
2. Validar implantação e configurar banco/segredos em ambiente de teste.
3. Testar anexos, relatórios e conciliação após reinício.
4. Fazer avaliação de usabilidade, corrigir os erros encontrados e só então planejar um piloto controlado.
