# Roadmap do Lumina

Este roadmap é meu plano para evoluir o projeto. Os itens abaixo distinguem o que já aparece no código do que ainda precisa ser implementado, testado ou confirmado em produção. **Baixo** significa alteração pequena; **médio**, um fluxo com mais de uma parte; **alto**, uma mudança transversal ou dependente de infraestrutura.

## P0 — tornar seguro validar com dados reais

| Item | Resultado que quero | Situação no código | Esforço estimado |
|---|---|---|---|
| ~~Persistência de negócio~~ | Salvar membros, lançamentos, comprovantes, fechamentos e auditoria em PostgreSQL. | **Feito:** estado financeiro por igreja gravado como snapshot JSONB em `lumina_state` após cada operação; contas, igrejas e vínculos em tabelas próprias. Falta validar no deploy. | Concluído (validação pendente) |
| ~~Convite e isolamento por igreja~~ | Impedir que alguém acesse dados de uma igreja sem convite. | **Feito:** espaços de igreja com código de acesso de 8 caracteres; rotas de dados retornam 409 sem vínculo. | Concluído |
| Credenciais e sessões | Rate limit no login, administração de contas (desativar acesso, redefinir senha), revisão de rate limit e sessões. | Cadastro público escolhe o perfil, mas o acesso a dados exige o código do espaço. Ainda não há rate limit nem gestão de contas. | Médio |
| ~~Implantação e configuração~~ | Deploy da Vercel com segredos e banco conectados. | **Feito em código:** deploy via GitHub; sem `JWT_SECRET` a API retorna 503. Falta confirmar as variáveis no painel e testar o fluxo no ar. | Baixo (validação) |
| Dependências vulneráveis | Revisar avisos do npm, identificar versões corrigidas e atualizar/testar em mudanças controladas. | `npm audit` reportou 8 avisos no lockfile, incluindo 2 dependências de produção; não apliquei correções automáticas. | Médio |
| Testes de integração persistente | Testar criação, edição, conciliação e recuperação de dados após reinício usando banco de teste. | A suíte atual (15 testes) cobre auth, RBAC, espaço de igreja e fluxo de conciliação em memória; falta cobrir o caminho PostgreSQL com banco de teste. | Médio |

## P1 — completar os fluxos já prototipados

| Item | Resultado que quero | Situação no código | Esforço estimado |
|---|---|---|---|
| Comprovantes duráveis | Guardar arquivo em storage apropriado, validar tipo/tamanho no servidor. | Upload e vínculo existem e são persistidos (base64 no snapshot); ainda sem validação de tipo/tamanho nem storage dedicado. | Médio |
| Relatórios confiáveis | Conferir totais por período/categoria/membro, exportação CSV e impressão/PDF no navegador. | CSV client-side e impressão existem; não há endpoint CSV nem geração server-side de PDF. | Médio |
| Usabilidade com a tesoureira | Validar linguagem, quantidade de passos, ofertório coletivo e compreensão de erros em celular. | Interface implementada; avaliação de uso da reconstrução ainda pendente. | Médio |

## P2 — continuidade e governança

| Item | Resultado que quero | Situação | Esforço estimado |
|---|---|---|---|
| Perfis e administração de usuários | Definir ciclo de vida de contas e responsabilidades sem usuários fixos no código. | Dois papéis com vínculo por código de espaço; sem gestão completa de contas. | Médio |
| Backup e recuperação | Definir exportação, periodicidade, responsável e teste de restauração. | Ainda precisa ser implementado e testado com o banco persistente. | Médio |
| Auditoria consultável | Consultar alterações por usuário, entidade e período. | A trilha existe e é persistida por igreja (dentro do snapshot); não há endpoint dedicado de consulta. | Médio |
| Acessibilidade | Testar teclado, rótulos, contraste, mensagens e uso em celular com pessoas reais. | Não avaliada formalmente. | Médio |

## Critério para considerar o projeto apto a um piloto

- Lançamentos e comprovantes continuam disponíveis depois de reiniciar o serviço e em mais de uma instância (a persistência existe; falta confirmar no deploy real).
- Nenhum dado de igreja é acessível sem o código de acesso do espaço.
- Os papéis são validados no backend e as variáveis de produção estão configuradas.
- Build, testes e implantação foram executados e verificados no ambiente real.
- Tesoureira e responsável pelo fechamento conseguem completar o fluxo com dados fictícios e explicar as pendências/diferenças.

## Ordem que pretendo seguir

1. Confirmar variáveis na Vercel e validar o fluxo completo no deploy real (criar espaço, entrar com código, lançar, conciliar, reiniciar e conferir os dados).
2. Ajustar o que a validação com a tesoureira apontar.
3. Cobrir o caminho PostgreSQL com banco de teste e revisar dependências vulneráveis.
4. Rate limit e gestão de contas antes de abrir para mais igrejas.
5. Backup periódico e avaliação de acessibilidade; só então planejar um piloto controlado.
