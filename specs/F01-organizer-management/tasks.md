# Tarefas — F01 Gerenciamento de organizadores

**Entrada:** [spec.md](spec.md) e [plan.md](plan.md). Contatos, slug, sessões e
migration aditiva foram aprovados, assim como a aplicação nos bancos locais de
desenvolvimento e teste.

## Preparação

- [X] T001 Revisar os artefatos e os limites técnicos adicionais em `specs/F01-organizer-management/plan.md`; registrar aprovação final antes de implementar.
- [X] T002 Identificar todos os pontos de autenticação e operações protegidas em `src/auth.ts` e `src/lib/auth/get-authenticated-user.ts`, incluindo sessões existentes.
- [X] T003 Criar e revisar migration aditiva de `Organizer.sessionVersion` em `prisma/schema.prisma` e `prisma/migrations/`, sem modificar migrations aplicadas; obter autorização antes de aplicar.
- [X] T004 Aplicar migration autorizada aos bancos locais validados de teste e desenvolvimento e gerar Prisma Client via scripts de `package.json`; não executar seed ou reset.
- [X] T005 Adaptar auditoria transacional e ações explícitas em `src/lib/audit/audit-log.ts`; testar rollback em `src/features/organizer/organizer.test.ts`.

## US1 — Cadastrar e consultar

**Verificação independente:** ADMIN cadastra inativo e encontra o registro;
visitante e ORGANIZER não acessam listagem nem criação.

- [X] T006 [P] [US1] Definir schemas estritos, normalização de contatos, vazios como ausentes, limites e consultas em `src/features/organizer/organizer.schema.ts` e `src/features/organizer/organizer.query.ts`.
- [X] T007 [US1] Implementar criação com slug normalizado, fallback para nome sem caracteres aproveitáveis, unicidade no banco e colisões concorrentes, além de listagem/detalhe em `src/features/organizer/organizer.repository.ts`, mantendo auditoria transacional.
- [X] T008 [US1] Implementar autorização e regras de criação e consulta em `src/features/organizer/organizer.service.ts`; integrar actions em `src/features/organizer/organizer.actions.ts`.
- [X] T009 [US1] Testar entradas, colisões simultâneas, autorização e falha de auditoria em `src/features/organizer/organizer.test.ts` e `src/features/organizer/organizer.actions.test.ts`.
- [X] T010 [US1] Criar formulário, listagem, visualização e estados de carregamento/vazio/erro em `src/features/organizer/organizer-form.tsx` e `src/features/organizer/organizer-container.tsx`.
- [X] T011 [US1] Adicionar rota e navegação em `src/app/(dashboard)/organizers/page.tsx` e `src/config/navigation.ts`; verificar pesquisa, filtro e acesso não autorizado.

## US2 — Editar

**Verificação independente:** edição preserva slug e não permite remover o
último contato válido de organização ativa.

- [X] T012 [US2] Implementar edição serializada com atividade e auditoria em `src/features/organizer/organizer.service.ts` e `src/features/organizer/organizer.repository.ts`.
- [X] T013 [US2] Integrar edição e mensagem explicativa em `src/features/organizer/organizer.actions.ts`, `src/features/organizer/organizer-form.tsx` e `src/features/organizer/organizer-container.tsx`.
- [X] T014 [US2] Testar preservação de slug, limpeza de contatos, permissão e edições concorrentes em `src/features/organizer/organizer.test.ts` e `src/features/organizer/organizer.actions.test.ts`.

## US3 — Ativar e inativar

**Verificação independente:** ativação sem contato falha; inativação revoga
sessões vinculadas e reativação exige login novo.

- [X] T015 [US3] Implementar transições serializadas, validação de contato, incremento atômico de versão apenas na transição ativa → inativa e auditoria em `src/features/organizer/organizer.service.ts` e `src/features/organizer/organizer.repository.ts`.
- [X] T016 [US3] Adaptar login, sessão JWT e consulta do ator em `src/auth.ts`, `src/types/next-auth.d.ts` e `src/lib/auth/get-authenticated-user.ts`, verificando versão, vínculo e estados atuais e preservando sessões ADMIN válidas.
- [X] T017 [US3] Adicionar actions, confirmações e mensagens em `src/features/organizer/organizer.actions.ts` e `src/features/organizer/organizer-container.tsx`.
- [X] T018 [US3] Testar transições, usuários múltiplos, contas inativas, endpoint de sessão, sessões anteriores/sem versão, novo login, concorrência de login/inativação e edição/ativação, e rollback em `src/features/organizer/organizer.test.ts` e testes de autenticação em `src/lib/auth/`.
- [X] T019 [US3] Registrar testes ainda pendentes para visibilidade pública, cache e elegibilidade em `specs/F01-organizer-management/spec.md`, sem implementar catálogo ou contas.

## Validação e documentação

- [X] T020 Executar testes relevantes e `pnpm lint`, `pnpm format:check`, `pnpm typecheck` conforme `CONTRIBUTING.md`; registrar comandos, resultados e falhas preexistentes.
- [ ] T021 Revisar os três fluxos, acessibilidade, logs sem dados sensíveis e concorrência conforme `specs/F01-organizer-management/spec.md`.
- [X] T022 Após implementação validada, documentar o fluxo e a F01 como referência em `docs/software-starter.md` e `.github/copilot-instructions.md`, sem alterar outras features.
- [X] T023 Registrar evidências de aprendizagem em `specs/F01-organizer-management/tasks.md`: fluxo das camadas, autorização server-side, concorrência/atomicidade, revogação JWT e resultados dos testes; não incluir dados pessoais.

A T021 permanece pendente de revisão manual dos fluxos e acessibilidade; os
testes automatizados não substituem essa revisão.

## Evidências de aprendizagem

- Actions integram autenticação e validação; Services decidem autorização e
  regras; Repositories executam consultas e transações.
- Locks e auditoria na mesma transação preservam atividade, contatos e histórico
  sob concorrência; a unicidade no banco protege slugs.
- JWTs vinculam a versão da organização, conferida contra o banco; o teste do
  endpoint real confirmou revogação após bloqueio e reativação.

## Verificações

- `pnpm.cmd run lint`, `pnpm.cmd run typecheck` e `pnpm.cmd run build`: aprovados.
- `pnpm.cmd run format:check`: falhou em quatro arquivos preexistentes de
  `docs/archive/`; verificação direcionada dos arquivos ativos alterados passou.
- `pnpm.cmd exec tsx scripts/run-env.ts test node_modules/vitest/vitest.mjs run --maxWorkers=1 --testTimeout=30000`:
  56 testes aprovados e um ignorado. O teste de sessão ignorado na suíte foi
  executado separadamente contra servidor local isolado e passou.
- `pnpm.cmd exec tsx scripts/run-env.ts test node_modules/vitest/vitest.mjs run src/features/organizer/organizer.test.ts --maxWorkers=1 --testTimeout=30000`:
  cinco testes aprovados após os últimos ajustes de pesquisa e filtros.
- `pnpm.cmd exec tsx scripts/run-env.ts development node_modules/tsx/dist/cli.mjs scripts/prisma-command.ts migrate status`
  e a mesma verificação para `test`: migrations atualizadas nos dois bancos locais.

## Dependências e conclusão

T001 → T002/T003 → T004/T005 → US1 → US2 → US3 → T020–T023.
T006 pode ocorrer em paralelo à auditoria quando os contratos estiverem
aprovados; alterações nos mesmos arquivos entre histórias devem ser
sequenciais. O primeiro incremento demonstrável é US1, mas não se deve habilitar
usuários ORGANIZER antes da conclusão de US3. Cada história está concluída
quando seus testes e cenário independente passam; F01 só conclui após todas
as verificações e documentação. As futuras integrações de catálogo e F02
permanecem pendentes, não consideradas testes aprovados.
