# Roadmap

O roadmap registra as entregas implementadas e o trabalho necessário antes de ampliar o uso do Lumina. Um item só deve ser marcado como concluído quando houver implementação e evidência de validação compatível com o ambiente indicado.

## P0 — segurança operacional e confiabilidade

| Item | Estado | Próxima ação |
|---|---|---|
| Persistência PostgreSQL | Implementado; validação automatizada pendente. | Adicionar testes de integração com banco isolado e validar recuperação após reinício. |
| Isolamento por espaço de igreja | Implementado no backend. | Manter testes para acesso sem vínculo e separação entre espaços. |
| Autenticação e autorização por perfil | Implementado parcialmente. | Adicionar rate limit no login e fluxo administrativo para contas e credenciais. |
| Deployment na Vercel | Configuração presente no repositório. | Verificar variáveis e executar roteiro de validação no ambiente publicado. |
| Dependências | Há avisos de vulnerabilidade registrados em auditoria anterior. | Executar auditoria atualizada, avaliar correções e rodar a suíte após atualizações. |
| Testes de persistência | Testes atuais usam armazenamento em memória. | Cobrir criação, edição, conciliação e recuperação usando PostgreSQL de teste. |

## P1 — fluxos funcionais

| Item | Estado | Próxima ação |
|---|---|---|
| Comprovantes | Upload, vínculo e download implementados com conteúdo Base64. | Validar tipo e tamanho no servidor e avaliar armazenamento de arquivos dedicado. |
| Relatórios | Consulta por período e exportação CSV no cliente implementadas. | Validar os totais e a impressão com dados de teste; documentar formatos. |
| Conciliação | Comparação, pendências e fechamento implementados. | Validar o fluxo com responsáveis pelo fechamento e cenários de divergência. |
| Usabilidade | Interface implementada; avaliação da versão atual pendente. | Testar em celular e observar o fluxo com a tesouraria. |

## P2 — operação e manutenção

| Item | Estado | Próxima ação |
|---|---|---|
| Administração de contas | Não implementada integralmente. | Definir responsáveis, desativação de acesso e redefinição de senha. |
| Backup e restauração | Procedimento ainda não validado. | Definir periodicidade, retenção, responsável e teste de restauração. |
| Auditoria | Eventos são registrados e persistidos no estado da igreja. | Criar consulta por período, usuário e entidade, com autorização adequada. |
| Acessibilidade | Não avaliada formalmente. | Testar navegação por teclado, rótulos, contraste e mensagens de erro. |
| Concorrência de gravação | Estado financeiro é persistido como snapshot JSONB por igreja. | Avaliar estratégia transacional para evitar sobrescrita em gravações simultâneas. |

## Critérios para um piloto controlado

- O ambiente publicado utiliza PostgreSQL e segredo JWT configurados.
- O fluxo de criação e ingresso em um espaço foi validado com contas distintas.
- As permissões são verificadas no backend.
- Lançamentos, comprovantes e conciliações permanecem disponíveis após reinício.
- Há procedimento de backup e restauração testado.
- Tesouraria e fechamento concluem os fluxos com dados fictícios.
- Build, testes e verificações de segurança foram executados e registrados.

## Próxima sequência de trabalho

1. Validar o ambiente publicado com dados fictícios.
2. Implementar testes de integração com PostgreSQL.
3. Corrigir e revisar avisos de dependências.
4. Adicionar limitação de tentativas de autenticação e gestão de contas.
5. Definir backup, restauração e política de armazenamento de comprovantes.
6. Realizar avaliação de usabilidade e acessibilidade antes do piloto.
