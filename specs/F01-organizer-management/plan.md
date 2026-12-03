# Plano — F01 Gerenciamento de organizadores

**Data:** 2026-12-02 | **Status:** decisões e limites técnicos aprovados  
**Entrada:** [spec.md](spec.md)

## Fluxo Spec Kit e referências

Spec Kit instalado: **1.2.3**, confirmado pelo comando e pelos metadados. Os
templates de especificação, plano e tarefas foram adaptados aos três arquivos
pedidos, sem gerar pesquisa, contratos ou guias separados e sem alterar a
ferramenta ou criar branch. Os scripts padrão dependem do diretório de feature
ativo e geram artefatos adicionais; para respeitar o caminho explícito e o
escopo, estes artefatos foram preparados diretamente. Não há
`.specify/extensions.yml`. A constituição 1.0.0 foi ratificada em 02/12/2026;
a constituição arquivada do projeto anterior não rege a F01. Considerar suas
regras junto às instruções dos agentes,
[fundamentos](../../docs/engineering/technical-foundations.md), [I01](../../docs/engineering/increment-01-spec.md)
e [PRD](../../docs/product/04-mvp-catalogo.md) como referências.

O ponteiro `.specify/feature.json` foi atualizado para F01.

## Código existente e inconsistências

- `src/features/example-item/` fornece schema, query, actions, repository,
  formulário, container e testes; não tem Service. O container chama Server
  Actions diretamente. Reutilizar `DataTable`, `useListControls`, diálogos,
  formulários, estados de feedback, TanStack Query e tratamento de erros.
- `Organizer` já possui nome, slug único, contatos e `isActive` com default
  `false`; não há controle de versão de sessão nem registro de autorização de
  contato. O vínculo `User.organizerId` permite vários usuários por organização.
- `src/auth.ts` verifica senha, mas não atividade; `get-authenticated-user.ts`
  busca usuário e papel, mas não atividade, organização ou versão da sessão.
  Esconder botões não resolve esse risco.
- `writeAuditLog` grava eventos separadamente e aceita ações genéricas; a F01
  exige identificar ativação/inativação e tornar escrita e auditoria atômicas.
  `runServerAction` centraliza observabilidade e erros sanitizados.
- O modelo I01 anterior diz que perfil/site não é necessariamente atendimento;
  para ativação F01 foi decidido aceitar qualquer um dos três canais válidos.
  Isso não comprova capacidade de atendimento para publicação futura.
- `CONTRIBUTING.md` ainda afirma que a baseline não foi aplicada; atualmente as
  migrations já foram aplicadas nos bancos locais. Não corrigir documentação
  fora do escopo nesta etapa.

## Arquitetura e contratos

`Interface → Server Action → Service → Repository → Prisma`.

- A action obtém o ator e chama o Service dentro de `runServerAction`; schema
  Zod valida entradas no servidor. O Service verifica ADMIN ativo, concentra
  transições e regras, recebe ator verificado e não importa Next.js. O
  repository concentra consultas, escrita e transações. Não confiar em papel,
  atividade, slug ou organização enviados pelo cliente.
- Contratos: listagem recebe busca, situação (`all`, `active`, `inactive`),
  página, tamanho e ordenação permitida; retorna itens, total e paginação.
  Detalhe recebe ID e retorna somente campos cadastrais necessários. Criação e
  edição recebem nome e campos opcionais; edição recebe ID, nunca slug ou
  situação. Ativação/inativação recebe ID em operações distintas. Respostas
  não expõem tipos Prisma, credenciais, versão de sessão ou dados de usuários.
- Valores desconhecidos ou campos privilegiados enviados ao servidor devem ser
  rejeitados, não ignorados. Não transformar erro em sucesso. Criar e atualizar
  com dados e auditoria na mesma transação; falha reverte ambos. Eventos
  distinguem `create`, `update`, `activate` e `deactivate`, sem payload de
  contatos; adaptar o mecanismo existente para receber a transação.
- A verificação de autorização do Service depende de ator resolvido no servidor.
  Onde uma desativação ou mudança de papel puder correr junto com a operação,
  garantir uma ordem consistente por bloqueio transacional ou condição
  equivalente. Não introduzir API REST ou interfaces artificiais.

### Validação e slug — decisões aprovadas

- Remover espaços externos; nome de 2 a 100 caracteres. Descrição opcional até
  500 caracteres. Normalizar contatos opcionais e armazenar vazios como `null`;
  se preenchidos, todos devem ser válidos inclusive para organizações inativas.
- WhatsApp: número internacional normalizado para `+` seguido por 8 a 15
  dígitos, primeiro dígito diferente de zero; sem consulta externa. Instagram:
  URL HTTPS de perfil em `instagram.com` ou `www.instagram.com`, sem
  credenciais; site: URL HTTP ou HTTPS absoluta sem credenciais. Cada campo
  limitado a 500 caracteres. Formato não verifica controle do canal.
- Gerar slug a partir do nome com acentos removidos e caracteres normalizados,
  em minúsculas, com separadores `-`;
  quando não houver caracteres aproveitáveis, usar base `organizador`. Preservar
  unicidade por constraint e, em colisão, adicionar sufixo numérico; limitar
  tentativas e informar erro se esgotadas. Tratar apenas conflito de slug,
  inclusive concorrente, sem mascarar outras falhas. Não editar o slug.
- Ativação confere contato válido no banco; edição de organização ativa confere
  o resultado completo. Atualização e mudança de atividade devem serializar
  entre si para preservar a regra sob concorrência. Os formatos, limites
  numéricos e detalhes de normalização acima foram aprovados.

## Sessão e alterações de schema planejadas

Decisão para JWT: adicionar `Organizer.sessionVersion` inteiro com
default 0 por migration **aditiva**. No login de ORGANIZER, consultar usuário e
organização ativos e incluir no JWT o ID da organização e a versão atual.
Na transição de ativa para inativa, incrementar a versão na mesma transação que
altera o estado e grava auditoria; uma operação repetida sobre uma organização
já inativa não incrementa a versão. Reativar não altera estados de usuários/passeios nem restaura a
versão. Em cada operação protegida, consultar o banco, validar atividade do
usuário e organização, vínculo atual e correspondência da versão; JWT antigo,
sem versão ou com vínculo divergente é recusado. Login de ADMIN também exige
usuário ativo; sessão ADMIN anterior continua válida apenas se o ator estiver
ativo. Não aceitar claims como fonte de papel ou atividade. O endpoint de
sessão e os demais pontos de entrada não devem apresentar uma sessão revogada
como autenticada; testar o comportamento efetivo da integração NextAuth. Um
JWT já emitido pode continuar criptograficamente válido até expirar, mas não
pode conceder sessão ou acesso após a revogação.

O token emitido em corrida com inativação não pode ser aceito após o commit:
uma versão antiga falha na consulta server-side. Operações protegidas que
modifiquem dados e concorram com bloqueio devem serializar autorização e
mutação; cobertura de mutations de organizador será concluída nas features
que as implementarem. Verificar os pontos de entrada existentes e preservar
autenticação administrativa. Não há necessidade de contador por usuário para
o bloqueio da organização; revogação individual e trocas de vínculo pertencem à
F02 e não podem reutilizar sessões antigas indevidamente.

O usuário aprovou a migration aditiva e sua aplicação nos bancos locais de
desenvolvimento e teste, após revisão do conteúdo e verificação dos destinos.
Não alterar migrations já aplicadas, schema ou banco nesta etapa. Não criar
estruturas adicionais de autorização de contatos.

## Testes, dependências e qualidade

- Testes de schemas, Service e actions: entradas inválidas, papel não
  autorizado, chamadas diretas, contatos, estados, erros e auditoria.
- Integração no banco de teste: colisão de slug inclusive concorrente;
  preservação do slug; edição/ativação concorrentes; rollback quando auditoria
  falha; inativação com múltiplos usuários; versão incrementada atomicamente.
- Autenticação: ADMIN ativo/inativo; ORGANIZER ativo/inativo; organização
  ativa/inativa; sessão antiga e sem versão; corrida de login/inativação;
  reativação exige novo login. Não inserir contas reais ou segredos nos testes.
- UI: carregamento, vazio, falha, confirmação, pesquisa, filtro, mensagens e
  interação acessível. Executar `pnpm lint`, `pnpm format:check`,
  `pnpm typecheck` e testes relevantes; usar apenas banco de teste validado.
- Catálogo, bloqueio de ofertas em URL/cache e elegibilidade após reativação,
  recuperação de senha e mutations de ORGANIZER são verificações futuras, não
  demonstradas pela F01. Edição de perfil que afete aprovação exige decisão
  antes da exposição pública.

## Arquivos previstos na implementação

- `src/features/organizer/`: `organizer.schema.ts`, `organizer.query.ts`,
  `organizer.actions.ts`, `organizer.service.ts`, `organizer.repository.ts`,
  `organizer-container.tsx`, `organizer-form.tsx` e testes correspondentes.
- `src/app/(dashboard)/organizers/page.tsx`, `src/config/navigation.ts`.
- `src/auth.ts`, `src/types/next-auth.d.ts`,
  `src/lib/auth/get-authenticated-user.ts` e testes de identidade/sessão.
- `src/lib/audit/audit-log.ts` e testes; `prisma/schema.prisma`, nova migration
  aditiva em `prisma/migrations/` e testes de integração.
- Após implementação e validação: atualizar `docs/software-starter.md` e
  `.github/copilot-instructions.md` para documentar a F01 como referência;
  não refatorar `example-item` ou outras features.
