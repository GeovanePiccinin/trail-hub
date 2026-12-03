# Plano proposto — I01 e evolução do schema

**Status:** proposta de schema aprovada; primeira fatia implementada no código.
A baseline e a migration incremental foram aplicadas nos bancos locais de teste
e desenvolvimento, após autorização expressa. As demais fatias não estão concluídas.

> **Atenção:** a F01 acrescenta gestão administrativa de organizações e
> verificação de atividade/sessão. Autorização por propriedade, contas,
> aprovação e catálogo permanecem pendentes. Não habilitar ORGANIZER como
> produto operacional antes das próximas fatias.

## Decisões e pendências

**Decidido pelo usuário:** ORGANIZER gerencia os próprios passeios desde I01;
ADMIN aprova antes da publicação; bloqueio e desbloqueio são administrativos;
após desbloqueio, só ofertas previamente aprovadas e ainda elegíveis retornam.
Usuário e organização devem estar ativos para operações protegidas. Datas
civis usam `DATE`, valores monetários `Decimal`, preço desconhecido `null` e
passeios começam em rascunho. Não reintroduzir Tenant.

**Propostas a ratificar:** vínculo único por ORGANIZER e ADMIN sem vínculo;
convite seguro, default de atividade, revogação/reativação de sessão, formato
de aprovação, edição após aprovação, recusa/motivo e trilha de revisão. Também
restam política de URLs históricas, canal de atendimento válido, fronteiras
de horário desconhecido, precisão e índices finais mediante consulta real.
Não presumir que ADMIN deve aprovar automaticamente a própria criação.

## Diagnóstico do estado atual

- `prisma/schema.prisma`: `User` com `id` CUID, email único, hash Argon2,
  `Role` apenas `ADMIN` e default `ADMIN`; `ExampleItem`, `AuditLog` e
  `RateLimitBucket`. Não há `Tenant`, organização, roteiro, passeio, atividade
  de usuário nem aprovação. A baseline ativa é `prisma/migrations/0_init/`.
- `src/auth.ts`: NextAuth Credentials/JWT; o login verifica senha e grava
  auditoria. `src/lib/auth/get-authenticated-user.ts` busca o usuário por ID e
  aplica rate limit durante ações, mas não confere atividade nem organização.
- `ExampleItem` tem actions com `requireRole(..., "ADMIN")` e repositories
  Prisma; não existe verificação de propriedade de domínio. Navegação e seed
  ainda são demonstrativos.
- `AuditLog` guarda ator opcional, ação, entidade, ID e payload opcional;
  o helper ativo não escreve payload e `AuditAction` é uma união restrita. Não
  há contrato pronto de motivo/resultado ou registro de aprovação. O rate limit
  usa buckets PostgreSQL e chave por ator/operação.
- O teste atual de actions cobre ausência de sessão, não autorização cruzada;
  seu mock de `findFirst` está desatualizado em relação ao `findUnique` atual,
  embora o cenário sem sessão não execute a consulta. Acrescentar testes
  autenticados quando implementar a nova identidade.
- `docs/learning/02-matriz-de-conhecimentos.md`, `docs/learning/03-guia-mestre-execucao-aprendizagem.md`,
  constituição ativa e arquitetura Trekking formal não foram encontrados.
  Não recriar o conteúdo do projeto antigo. ADR 0002 é uma proposta nova, sem
  ADR anterior de retirada de Tenant localizado.

## Diff de schema proposto — não aplicado

Preservar nomes de autenticação, IDs existentes, unicidade de email,
`AuditLog`, `RateLimitBucket` e `ExampleItem`; não presumir um banco vazio
fora dos ambientes locais explicitamente verificados. Não criar entidades de
importação I03. Campos novos de data/hora de instante propostos como
`DateTime @db.Timestamptz(3)`; datas civis `DateTime? @db.Date`. Os timestamps
existentes do starter permanecem como estão nesta etapa de desenho.

| Modelo      | Proposta de campos                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Role`      | `ADMIN`, acrescentar `ORGANIZER`; remover default ADMIN para novos usuários.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `User`      | Preservar campos existentes; adicionar `organizerId String?`, `isActive Boolean @default(true)` e relação opcional com `Organizer`, `onDelete: Restrict`. Proposta de versão de sessão é opcional até decisão de revogação.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `Organizer` | `id String @id @default(cuid())`, `name String`, `slug String @unique`, `isActive Boolean @default(false)`, `description String?`, `whatsapp String?`, `instagramUrl String?`, `websiteUrl String?`, `createdAt`, `updatedAt`; relações com usuários e roteiros.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `Itinerary` | `id`, `organizerId String`, `title String`, `description String?`, `mainDestination String?`, `additionalDestinations String[] @default([])`, `activityType String?`, `difficulty Difficulty @default(UNCLASSIFIED)`, `difficultyOriginal String?`, `distanceKm Decimal? @db.Decimal(8, 2)`, `elevationGainM Int?`, timestamps; FK para Organizer `Restrict`.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `Trip`      | `id`, `itineraryId String`, `isActive Boolean @default(true)`, `slug String @unique`, `startDate DateTime? @db.Date`, `endDate DateTime? @db.Date`, `departureAt DateTime?`, `returnAt DateTime?` como instantes, `format TripFormat?`, `basePrice Decimal? @db.Decimal(12, 2)`, `priceDetails String?`, `paymentConditions String?`, `includedItems String?`, `excludedItems String?`, `logisticsDetails String?`, `sourceReference String?`, `sourceUrl String?`, `lastVerifiedAt DateTime?`, `publicationStatus PublicationStatus @default(DRAFT)`, `occurrenceStatus OccurrenceStatus @default(SCHEDULED)`, `availabilityStatus AvailabilityStatus @default(UNKNOWN)`, `remainingSpots Int?`, `availabilityUpdatedAt DateTime?`, timestamps; FK para Itinerary `Restrict`. |
| Revisão     | Proposta: `reviewStatus` independente (`NOT_SUBMITTED`, `PENDING`, `APPROVED`, `REJECTED`), `reviewedById String?` e `reviewedAt DateTime?`, com FK para User `Restrict`. Revisar representação e necessidades de histórico antes da migration; campos não garantem sozinhos validade da versão aprovada.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Enums       | `Difficulty` = `UNCLASSIFIED`, `EASY`, `MODERATE`, `HARD`; `TripFormat` = `DAY_TRIP`, `MULTI_DAY`; `PublicationStatus` = `DRAFT`, `PUBLISHED`, `UNPUBLISHED`; `OccurrenceStatus` = `SCHEDULED`, `CANCELLED`, `FINISHED`; `AvailabilityStatus` = `UNKNOWN`, `AVAILABLE`, `LAST_SPOTS`, `SOLD_OUT`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

`mainDestination`, datas e formato aceitam ausência em rascunhos, mas são
obrigatórios para publicação. `sourceReference` e `sourceUrl` são internos.
Um roteiro pode ter vários passeios; não duplicar `organizerId` no passeio,
nem impor unicidade global de título ou de roteiro + data.

### Integridade e índices

- CHECK SQL versionado para `ADMIN` sem `organizerId` e `ORGANIZER` com vínculo;
  CHECKs para preço, distância, elevação e vagas não negativos e fim não
  anterior ao início quando ambos conhecidos. Revisar política para nulos.
- Enforce também via schemas e serviço: nome/título/slug não vazios, canal
  autorizado, dados essenciais, revisão válida, cronologia com fuso e
  autorização. Uma constraint só não resolve propriedade ou concorrência.
- Índices propostos: `User.organizerId`, `Itinerary.organizerId`,
  `Trip.itineraryId`; únicos em slugs; índice de listagem de ofertas por
  estados + `startDate` e, se justificado pela consulta, `departureAt`.
  Validar planos de consulta e necessidade de índices adicionais antes de
  ampliar; busca textual pode exigir estratégia específica posteriormente.
- FKs `Restrict` e bloqueio/despublicação em vez de cascade ou exclusão pela UI.

### Aprovação e concorrência

A aprovação deve identificar o conteúdo aprovado e não pode ser reaproveitada
após edição que mude o que é público. Solução conservadora **proposta**:
ao alterar conteúdo relevante, roteiro associado ou perfil público afetado,
invalidar aprovação e ocultar passeio na mesma transação; reenviar e aprovar
novamente. Para perfil ou roteiro compartilhado por várias ofertas, definir
tratamento transacional e custo; snapshots/versionamento são alternativa se
produto exigir manter versão anterior pública. A atualização condicional deve
verificar proprietário, atividade e estado/revisão atual; locks ou controle
otimista e testes de corrida devem impedir alteração ou bloqueio concorrente.
Os detalhes, inclusive quais campos exigem nova aprovação, ainda não foram
aprovados.

## Estratégia segura de migration

1. Verificar destino local/teste por scripts do projeto e conferir histórico
   real e checksum de `0_init` em cada ambiente. Não concluir que outro banco
   está vazio pelo estado local. Não editar migration já aplicada.
2. Gerar uma migration **incremental** revisável após aprovação: acrescentar
   enum e tabelas; adicionar colunas de usuário compatíveis, manter dados,
   backfill explícito de `isActive` e preservar ADMIN existente; retirar o
   default ADMIN antes de habilitar criação de contas. Antes dos CHECKs,
   validar todos os registros existentes; não promover usuários automaticamente.
3. Projetar expansão/compatibilidade e transição de JWT já emitidos antes de
   adicionar versão de sessão; não invalidar ou preservar sessões por acidente.
   Definir como convites/hashes são provisionados sem senha pública.
4. Se a baseline local estiver pendente, aplicação inicial da baseline e da
   incremental exige autorização explícita para criar tabelas. Não fazer reset,
   alterar histórico aplicado ou aplicar `prisma/migrations-legacy/`. Ambientes
   existentes com checksum divergente exigem plano próprio e aprovação humana.
5. Testar migration e rollback operacional/restauração em ambiente de teste
   isolado autorizado, inclusive com registros sintéticos existentes; validar
   FKs, CHECKs, defaults, dados preservados e regenerar Prisma Client. Uma
   restauração deve ser planejada sem comandos destrutivos implícitos.

## Sequência proposta e arquivos prováveis

1. Ratificar pendências, esquema de aprovação e credenciais; especificar
   `prisma/schema.prisma`, migration nova em `prisma/migrations/`, testes de
   integridade e documentação. Não alterar baseline aplicada.
2. Adaptar `src/auth.ts`, `src/types/next-auth.d.ts`,
   `src/lib/auth/get-authenticated-user.ts`, auditoria e seed local; testar
   ADMIN, dois organizadores, visitante, sessões antigas e último ADMIN.
3. Criar vertical slices em `src/features/organizer/`, `itinerary/` e `trip/`
   conforme necessidade; validações Zod, actions/repositories e testes com
   ownership e condições transacionais. Preservar limites e erros.
4. Implementar I01a: consultas públicas e elegibilidade, UI, filtros, preço,
   datas, metadados e eventos necessários; rotas em `src/app/`.
5. Implementar I01b: provisionamento, edição, submissão, aprovação,
   despublicação e bloqueio; adaptar `src/config/navigation.ts`, invalidação de
   cache e auditabilidade. Não usar dados reais no seed de teste.
6. Executar testes de integração em banco de teste autorizado, testes de
   regressão e qualidade; documentar evidências por fatia. I02–I04 seguem o PRD.

## Baseline de verificações

Em 02/12/2026, Node `v24.19.0`, pnpm `10.33.0` e dependências locais presentes;
a documentação/CI indica Node 22. A árvore já estava modificada antes desta
etapa, inclusive por remoção de tenancy e arquivamento documental anteriores.

| Comando                                                                                                                                 | Resultado                                                                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm.cmd run lint`                                                                                                                     | Aprovado.                                                                                                                                                                                                           |
| `pnpm.cmd run typecheck`                                                                                                                | Aprovado.                                                                                                                                                                                                           |
| `pnpm.cmd run format:check`                                                                                                             | Falhou inicialmente por quatro documentos arquivados preexistentes e pelo modelo recém-copiado. Após formatar o modelo, nova execução falhou somente pelos quatro documentos arquivados, não alterados nesta etapa. |
| `pnpm.cmd exec tsx scripts/run-env.ts schema node_modules/prisma/build/index.js validate`                                               | Aprovado; schema atual válido.                                                                                                                                                                                      |
| `pnpm.cmd exec tsx scripts/run-env.ts test node_modules/vitest/vitest.mjs run --exclude src/features/example-item/example-item.test.ts` | Aprovado: 9 arquivos, 29 testes.                                                                                                                                                                                    |
| `pnpm.cmd exec tsx scripts/run-env.ts test node_modules/vitest/vitest.mjs run src/features/example-item/example-item.test.ts -t schema` | Aprovado: 2 testes; 2 testes de integração ignorados.                                                                                                                                                               |
| `pnpm.cmd exec tsx scripts/run-env.ts development node_modules/tsx/dist/cli.mjs scripts/prisma-command.ts migrate status`               | Alvo local validado; exit 1 porque `0_init` está pendente. Consulta sem aplicação.                                                                                                                                  |
| `pnpm.cmd exec tsx scripts/run-env.ts test node_modules/tsx/dist/cli.mjs scripts/prisma-command.ts migrate status`                      | Alvo local de teste validado; exit 1 porque `0_init` está pendente. Consulta sem aplicação.                                                                                                                         |
| `pnpm.cmd run build` com `NEXT_TELEMETRY_DISABLED=1`                                                                                    | Não concluído; interrompido após aproximadamente seis minutos na compilação otimizada, sem resultado final.                                                                                                         |

A suíte completa de integração não foi executada porque exige tabelas, cuja
criação não foi autorizada. Os testes não demonstram integridade do futuro
modelo. Não foi instalada dependência, gerado cliente nem criada/aplicada
migration; Prisma validate e status são somente consultas nesta etapa.

## Primeira fatia: schema e migration

Após aprovação do usuário, `prisma/schema.prisma` recebeu as entidades, enums,
relações, índices e campos propostos. A migration incremental
`prisma/migrations/20261202170000_i01_catalog_model/migration.sql` foi criada
sem alterar `0_init`; inclui CHECKs de vínculo por papel, valores não negativos
e ordem de datas. O SQL gerado pelo Prisma foi comparado à migration antes dos
CHECKs adicionados manualmente. Os campos de revisão não garantem que uma
aprovação corresponda ao conteúdo atual: essa regra exige implementação própria.

| Comando ou verificação                                                                                       | Resultado                                                                                             |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `pnpm.cmd exec tsx scripts/run-env.ts schema node_modules/prisma/build/index.js format` e `validate`         | Aprovados, sem acesso ao banco.                                                                       |
| `pnpm.cmd run db:generate`                                                                                   | Aprovado; Prisma Client regenerado.                                                                   |
| `prisma migrate diff` entre o schema anterior e o atual, pelo ambiente `schema`                              | Aprovado; parte gerada coincide com a migration, seguida pelos CHECKs adicionais.                     |
| `pnpm.cmd run lint` e `pnpm.cmd run typecheck`                                                               | Aprovados.                                                                                            |
| `pnpm.cmd run format:check`                                                                                  | Falhou nos quatro arquivos arquivados preexistentes; arquivos alterados nesta fatia foram formatados. |
| `pnpm.cmd run build` com `NEXT_TELEMETRY_DISABLED=1`                                                         | Aprovado; compilação, TypeScript e geração de páginas concluídos.                                     |
| Testes sem integração de banco                                                                               | 29 testes aprovados; 2 testes de validação de schema de ExampleItem também aprovados.                 |
| `pnpm.cmd exec tsx scripts/run-env.ts test node_modules/vitest/vitest.mjs list src/lib/db/i01-model.test.ts` | Descoberta de 9 testes de integridade, antes da autorização para aplicar migrations em teste.         |

Com autorização expressa, `pnpm.cmd run db:migrate:test` validou o destino e
aplicou `0_init` e `20261202170000_i01_catalog_model` no banco local de teste.
O `migrate status` confirmou o teste atualizado e as duas migrations pendentes
em desenvolvimento naquele momento. Posteriormente, com autorização expressa,
`pnpm.cmd run db:migrate:development` aplicou ambas em `trekking_hub_dev`, e
`migrate status` confirmou o banco atualizado. Posteriormente, com autorização,
`pnpm.cmd run db:seed:development` executou o seed demonstrativo em desenvolvimento.
Nenhum seed foi executado no teste e nenhum reset foi executado.

A primeira execução de `pnpm.cmd run test` teve 41 testes aprovados e uma falha
`P2028` por timeout ao iniciar uma transação do teste novo. Após ampliar os
timeouts desse teste, a segunda execução teve 41 aprovados e uma falha por
timeout no teste preexistente de ExampleItem. Por fim,
`pnpm.cmd exec tsx scripts/run-env.ts test node_modules/vitest/vitest.mjs run --maxWorkers=1 --testTimeout=30000`
passou com 11 arquivos e 42 testes, incluindo os nove testes de integridade.

A autorização por propriedade para usuários ORGANIZER, aprovação e moderação
de ofertas continuam pendentes. A atividade e a revogação de sessões passaram
a ser tratadas na F01. Não utilizar a modelagem como produto operacional antes
das demais etapas. Testes com dados
preexistentes para avaliar a migração de instalações já povoadas também
permanecem pendentes.
