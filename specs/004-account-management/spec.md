# F02 — Gerenciamento de contas de organizadores

**Branch:** `feature/f02-account-management`  
**Data:** 2026-12-03  
**Status:** implementada e submetida a testes automatizados; validação manual
dos fluxos e acessibilidade pendente.

## Contexto e objetivo

O ADMIN precisa provisionar e administrar contas ORGANIZER para que seus
responsáveis tenham acesso individual, sem autorregistro público. Esta feature
reaproveita a F01; sua validação manual e de acessibilidade ainda está pendente.

## Histórias e cenários de aceite

### US1 — Provisionar e acessar (P1)

Como ADMIN, quero cadastrar uma conta e entregar um link seguro para que seu
responsável defina a própria senha e possa acessar o sistema.

- O ADMIN cadastra nome, e-mail e uma organização existente. Cada conta possui
  um vínculo fixo; uma organização pode ter várias contas. O cadastro é
  permitido mesmo se a organização estiver inativa.
- A conta nasce ativa administrativamente, mas não permite login antes da
  definição de senha. O ADMIN obtém um link de primeiro acesso para copiar e
  entregar por canal cuja identidade do destinatário tenha sido verificada.
- O link vale 24 horas, é de uso único e permite definir senha de pelo menos
  12 caracteres. Após o uso, não pode ser reutilizado. O login só funciona
  enquanto a conta e a organização estiverem ativas.
- É permitido definir senha com organização inativa, mas não fazer login até
  sua ativação. Conta inativa não pode usar links.

### US2 — Consultar e administrar contas (P2)

Como ADMIN, quero listar, pesquisar, visualizar, editar e ativar ou inativar
contas ORGANIZER, preservando o histórico.

- Listagem oferece pesquisa, paginação e estados de carregamento, vazio e erro.
  Detalhes mostram nome, e-mail, organização e situação; não expõem senha.
- O ADMIN pode editar nome e e-mail e alterar a situação mediante confirmação.
  Não pode transferir o vínculo nesta etapa nem excluir fisicamente a conta.
- A mudança efetiva de e-mail invalida links e sessões anteriores e exige novo
  link para definir outra senha. O ADMIN deve verificar a identidade do
  destinatário antes de entregar o link.
- Inativar a conta impede acesso protegido e revoga suas sessões. Reativá-la
  não restaura sessões anteriores; não altera a organização ou suas ofertas.

### US3 — Recuperar acesso (P3)

Como ADMIN, quero fornecer um link de recuperação para que um ORGANIZER
redefina sua senha sem revelar a anterior.

- O link é disponibilizado pelo ADMIN, vale 24 horas e é de uso único. Ao
  gerar outro link para a conta, o anterior deixa de funcionar.
- Após redefinir a senha, sessões anteriores deixam de conceder acesso. O
  usuário faz novo login se sua conta e organização estiverem ativas.
- Links inválidos, expirados, usados ou associados a conta inativa são
  recusados sem alterar senha ou consumir indevidamente um link válido.

### Casos alternativos e de erro

- E-mail inválido ou já utilizado é recusado; operações concorrentes não criam
  contas com o mesmo identificador. O servidor rejeita entradas privilegiadas
  ou desconhecidas, inclusive alteração de papel e vínculo forjada.
- Dois usos simultâneos do mesmo link não podem resultar em duas redefinições;
  geração concorrente e bloqueio não podem fazer um link antigo voltar a valer.
- Visitante e ORGANIZER não gerenciam contas, inclusive por chamada direta.
  Falhas de persistência ou auditoria não são apresentadas como sucesso.
- Tokens, senhas e links completos não aparecem em logs ou auditoria; erros
  apresentados ao usuário não revelam dados internos.

## Requisitos

### Funcionais e segurança

- **FR-01:** exclusivamente ADMIN ativo gerencia contas ORGANIZER; não há gestão
  de ADMIN, autorregistro, transferência de vínculo ou exclusão física.
- **FR-02:** validar entradas no servidor; exigir e-mail único e manter o
  vínculo com uma organização existente, independentemente do estado dela.
- **FR-03:** emitir links imprevisíveis, temporários e de uso único; manter
  somente representação não reversível do segredo e não armazenar a senha em
  texto claro. O link completo é apresentado apenas ao ADMIN na emissão.
- **FR-04:** invalidar o link anterior ao emitir outro e conferir uso,
  expiração e situação da conta atomicamente na definição da senha.
- **FR-05:** inativação de conta, mudança de e-mail e definição de senha
  revogam sessões anteriores; reativação não as restaura. O estado atual da
  conta e organização é verificado no servidor em operações protegidas.
- **FR-06:** auditar operações administrativas e conclusão de alteração de
  credenciais sem senhas, links, tokens ou e-mails no payload; operação e
  auditoria devem ser consistentes, inclusive em caso de falha.
- **FR-07:** proteger emissão e uso de links contra tentativas abusivas e
  evitar vazamento do segredo por logs, URLs de terceiros ou observabilidade.
- **FR-08:** preservar acesso ADMIN e comportamento de organizações da F01.
  Sessões ORGANIZER anteriores à implantação devem ser tratadas sem permitir
  que uma sessão revogada volte a ser aceita.

### Entidades e limites

Conta: nome, e-mail, situação, vínculo fixo, credencial e estado de sessão.
Link de acesso: segredo temporário associado a uma conta, validade e uso.
Contas ADMIN, autorregistro, envio automático de e-mail, gestão de passeios e
políticas de publicação estão fora do escopo.

## Critérios de sucesso

1. Os três fluxos funcionam em ambiente de teste; 100% das tentativas de
   administração não autorizadas exercitadas são recusadas.
2. Nos testes de concorrência, um link é consumido no máximo uma vez; links e
   sessões revogados não voltam a funcionar após reativação.
3. Alterações bem-sucedidas têm auditoria correspondente; falha de auditoria
   não confirma alterações. Senhas e links não aparecem nos registros testados.
4. Cadastro, consulta, erro, recuperação e controles administrativos podem ser
   utilizados por teclado e apresentam rótulos e mensagens compreensíveis.

## Premissas e dependências

- A entrega do link é responsabilidade do ADMIN; o sistema não comprova a
  identidade do destinatário nem envia o link automaticamente.
- O tratamento de e-mails existentes, normalização e regras de transição
  durante a implantação precisam ser detalhados no plano antes da aprovação.
- Testes de propriedade de roteiros e passeios pertencem às features futuras;
  a F02 não implementa essas operações nem comprova suas regras.
