# Tarefas — F02 Gerenciamento de contas de organizadores

**Entrada:** [spec.md](spec.md) e [plan.md](plan.md). Artefatos aprovados;
migration autorizada nos bancos locais de teste e desenvolvimento.

## Preparação

- [x] T001 Confirmar aprovação dos artefatos e resolver normalização de e-mail e invalidação de links no bloqueio em `specs/004-account-management/plan.md`.
- [x] T002 Revisar pendências manuais da F01 em `specs/F01-organizer-management/tasks.md` e verificar impacto no início da F02.
- [x] T003 Inspecionar autenticação, auditoria, origem confiável e rate limit existentes em `src/auth.ts`, `src/lib/auth/`, `src/lib/audit/` e `src/lib/rate-limit/`.

## Fundamentos

- [x] T004 Propor em `prisma/schema.prisma` credencial anulável, versão individual e links com hash único, propósito, expiração e estado de uso; preparar migration nova em `prisma/migrations/`.
- [x] T005 Revisar migration e estratégia para e-mails existentes em `prisma/migrations/`; interromper em conflitos e obter autorização antes de aplicar por ambiente.
- [x] T006 Após autorização e validação de destino, aplicar migration pelos scripts seguros de `package.json` e gerar Prisma Client; não executar seed ou reset.
- [x] T007 Adaptar `src/auth.ts`, `src/lib/auth/session-policy.ts`, `src/lib/auth/get-authenticated-user.ts` e `src/types/next-auth.d.ts` para credencial ausente e versão de sessão individual, preservando ADMIN e a versão da organização.
- [x] T008 Testar sessões antigas, preservação ADMIN, credencial ausente e bloqueio em `src/lib/auth/session-policy.test.ts` e `src/lib/auth/session.e2e.test.ts`.

## US1 — Provisionar e acessar

**Verificação independente:** ADMIN cria conta ativa sem senha; um único uso do
link estabelece senha e permite login somente se a organização estiver ativa.

- [x] T009 [US1] Definir contratos estritos, senha mínima de 12 caracteres e validação de conta e consulta em `src/features/organizer-account/organizer-account.schema.ts` e `src/features/organizer-account/organizer-account.query.ts`.
- [x] T010 [US1] Implementar criação, consultas, vínculo fixo e auditoria transacional em `src/features/organizer-account/organizer-account.repository.ts`.
- [x] T011 [US1] Implementar emissão e consumo de link de primeiro acesso com validade de 24 horas, hash, controle de uso e transações em `src/features/organizer-account/organizer-account.repository.ts`.
- [x] T012 [US1] Integrar autorização ADMIN, regras, entrada pública segura e limite de frequência em `src/features/organizer-account/organizer-account.service.ts`, `src/features/organizer-account/organizer-account.actions.ts` e `src/lib/rate-limit/rate-limit.ts`.
- [x] T013 [US1] Criar listagem, formulário administrativo, emissão para cópia, rota pública de senha e navegação em `src/features/organizer-account/`, `src/app/(dashboard)/`, `src/app/` e `src/config/navigation.ts`.
- [x] T014 [US1] Testar autorização direta, duplicidade, primeiro acesso, organização inativa, expiração, uso único concorrente, segurança de logs e rollback em `src/features/organizer-account/` e `src/lib/auth/session.e2e.test.ts`.

## US2 — Consultar e administrar

**Verificação independente:** ADMIN edita e bloqueia uma conta; links e
sessões revogados não retornam após mudança de e-mail ou reativação.

- [x] T015 [US2] Implementar edição e transições auditadas e serializadas, incluindo revogação por e-mail e inativação, em `src/features/organizer-account/organizer-account.service.ts` e `src/features/organizer-account/organizer-account.repository.ts`.
- [x] T016 [US2] Integrar detalhes, edição e confirmação de situação em `src/features/organizer-account/organizer-account.actions.ts` e componentes de `src/features/organizer-account/`.
- [x] T017 [US2] Testar filtros, vínculo imutável, conta inativa, mudança de e-mail, reativação, corrida e auditoria em `src/features/organizer-account/` e `src/lib/auth/session.e2e.test.ts`.

## US3 — Recuperar acesso

**Verificação independente:** ADMIN gera link válido por 24 horas; ORGANIZER
redefine a senha uma vez e sessões anteriores deixam de funcionar.

- [x] T018 [US3] Integrar geração de link de recuperação, substituição de links anteriores e revogação de sessões em `src/features/organizer-account/organizer-account.service.ts` e `src/features/organizer-account/organizer-account.repository.ts`.
- [x] T019 [US3] Integrar fluxo de recuperação e mensagens em `src/features/organizer-account/organizer-account.actions.ts` e componentes de `src/features/organizer-account/`.
- [x] T020 [US3] Testar recuperação, repetição, expiração, tentativas inválidas, concorrência, bloqueio, falha de auditoria e login novo em `src/features/organizer-account/` e `src/lib/auth/session.e2e.test.ts`.

## Validação e documentação

- [ ] T021 Revisar rótulos, teclado, erro, carregamento, vazio e cópia de link na interface de `src/features/organizer-account/`; registrar limitações de acessibilidade.
- [x] T022 Verificar que logs, telemetria, cabeçalhos, origem e rate limit não expõem links ou credenciais em `src/lib/observability/`, `src/lib/rate-limit/` e pontos de entrada da F02.
- [x] T023 Executar testes pertinentes, `pnpm lint`, `pnpm format:check`, `pnpm typecheck` e `pnpm build`; registrar resultados reais em `specs/004-account-management/tasks.md`.
- [x] T024 Atualizar documentação diretamente relacionada e registrar evidências de arquitetura, autorização, concorrência e revogação em `specs/004-account-management/tasks.md` e `docs/software-starter.md`.

## Evidências e pendências

- Migration revisada e aplicada aos bancos locais de teste e desenvolvimento
  após validação dos destinos e ausência de conflitos de e-mail; sem seed/reset.
- Lint, verificação de formatação, typecheck e build passaram. O typecheck
  inicialmente identificou erro no teste E2E; foi corrigido e passou.
- Testes direcionados passaram: 18 testes em sete arquivos, seguidos de oito
  em quatro arquivos e seis em três arquivos, com sobreposição entre rodadas.
  Incluem teste de interface, concorrência, auditoria, rate limit e sessão real.
  Uma tentativa de teste da interface excedeu o tempo de inicialização do
  worker; passou na rodada posterior com menos processos concorrentes.
- Uma rodada adicional de cinco testes de integração passou após acrescentar
  cenários de corrida entre mudança de e-mail, bloqueio e uso de links.
- A página pública retornou HTTP 200 com `no-referrer`, `no-store` e `noindex`.
  Testes usam banco local isolado e dados sintéticos; o servidor foi encerrado.
- T021 depende de revisão manual dos fluxos, teclado e acessibilidade; a F01
  também mantém revisão pendente.
- Repositories serializam operações na conta; a sessão valida versões do usuário
  e da organização. O segredo do link não é persistido, apenas seu hash.

## Dependências e conclusão

T001–T003 precedem T004–T008; T005 e autorização precedem T006. US1 depende
dos fundamentos; US2 e US3 reutilizam seus contratos e transações. Testes e
interface podem ser preparados em paralelo quando não alterarem os mesmos
arquivos; as transações compartilhadas precisam ser integradas sequencialmente.
US1 é o menor incremento demonstrável, sem dispensar US2, US3 ou as
verificações finais da F02.
