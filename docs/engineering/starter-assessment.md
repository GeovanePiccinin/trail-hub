# Diagnóstico técnico do Admin Starter para o Trekking Hub

**Data da análise inicial:** 2026-12-02  
**Atualização documental:** contexto Trekking Hub incorporado após a análise inicial.  
**Escopo:** diagnóstico estático inicial e atualização documental; em seguida, os nomes dos bancos locais foram alinhados ao Trekking Hub e dois bancos vazios foram criados. Nenhuma dependência foi instalada nem migration/seed foi executada.  
**Limite de produto:** foram incorporados um Project Charter e um PRD de MVP, ambos ainda propostos/não validados. A amostra `dados.csv`, os documentos de aprendizagem e o protótipo não foram incorporados; não se presume aprovação de requisitos ou decisões técnicas.

> **Nota de atualização:** as seções de diagnóstico preservam o snapshot anterior à remoção de tenancy. A seção 12 registra o estado atual e prevalece quando houver divergência. Migrations legadas e documentos arquivados são referências históricas, não parte da implementação ativa.

## 1. Resumo executivo

### Conclusão

**[Fato verificado no snapshot inicial]** O repositório é um starter full-stack Next.js, não uma aplicação de trekking já iniciada. Naquele snapshot, a base incluía autenticação administrativa, isolamento por tenant, PostgreSQL/Prisma, uma feature CRUD demonstrativa (`ExampleItem`), componentes de UI compartilhados, proteções de ambiente, observabilidade e CI de qualidade. O domínio ativo do schema era deliberadamente pequeno: `Tenant`, `User`, `ExampleItem`, `AuditLog` e `RateLimitBucket`.

**[Fato verificado após a atualização]** A implementação ativa foi alterada para remover tenancy; consulte a seção 12 para os componentes afetados e as verificações ainda necessárias.

**[Fato verificado]** Na análise inicial, `docs/product/` descrevia uma Plataforma do Clube do Livro e `architecture.md`/`specs/` descreviam um sistema de agendamento. Após a incorporação, `docs/product/01-project-charter.md`, `docs/product/04-mvp-catalogo.md` e `docs/engineering/technical-foundations.md` registram o contexto Trekking Hub; o código ativo continua contendo somente a feature genérica de exemplo.

**[Fato verificado]** O Charter v0.1 é uma proposta para aprovação; o PRD v0.1 declara hipóteses e metas ainda não validadas. O PRD descreve um catálogo público, curadoria administrativa e contato externo; exclui do MVP contas de caminhantes, portal autônomo de organizadores, reservas e pagamentos. Esses documentos informam a avaliação, mas não substituem validação nem aprovação humana.

**[Inferência do snapshot inicial]** A base oferece mecanismos que podem reduzir o trabalho inicial, sobretudo formulários/tabelas, validação, isolamento de banco local/teste e pipelines. O MVP proposto não demonstra necessidade de multi-tenancy SaaS.

**[Recomendação]** Usar o starter como fonte seletiva de padrões, e os artefatos de produto como baseline proposta. Ratificar escopo, autenticação, backend e operação antes de implementar. A remoção de tenancy foi solicitada; não reintroduzi-la sem nova decisão explícita. Os documentos de Clube do Livro e agendamento foram preservados em `docs/archive/previous-projects/`; não aplicar `prisma/migrations-legacy/` nem reutilizar modelos de agendamento.

### Estado das verificações

**[Fato verificado na análise inicial]** A árvore de trabalho estava limpa antes da análise. Naquele momento não havia `node_modules`, arquivos `.env` locais ou build `.next`; os arquivos de ambiente encontrados eram exemplos versionados. O ambiente tinha Node.js `v24.19.0` e pnpm `10.33.0`, enquanto README e CI especificam Node.js 22.

**[Fato verificado]** Lint, formatação, testes, build e validação Prisma não puderam ser concluídos porque as dependências locais não estavam instaladas. A primeira tentativa com `pnpm` foi bloqueada pela política de execução do PowerShell; a repetição por `pnpm.cmd` alcançou os scripts, que então falharam por ausência das ferramentas locais. `typecheck` executou um compilador disponível fora das dependências do projeto, mas produziu 626 diagnósticos, predominantemente por módulos e tipos ausentes. Isso **não** constitui uma avaliação válida do estado de tipos com as dependências corretas.

## 2. Inventário tecnológico

As versões abaixo vêm de [`package.json`](../../package.json) e das resoluções registradas em [`pnpm-lock.yaml`](../../pnpm-lock.yaml); as versões resolvidas não significam que os pacotes estivessem instalados no ambiente da análise.

| Área                       | Tecnologia e versão declarada/resolvida                                           | Observação                                                                               |
| -------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Runtime / gerenciador      | Node.js 22 requerido na documentação e CI; pnpm 10.33.0                           | Runtime local observado: Node.js 24.19.0. `package.json` não declara `engines.node`.     |
| Aplicação web              | Next.js 16.3.1; React e React DOM 19.2.8                                          | App Router; configurações Next e Sentry.                                                 |
| Linguagem                  | TypeScript `^5`, resolvido 5.9.3                                                  | `strict: true`, alias `@/*` para `src/*`.                                                |
| Autenticação               | NextAuth 5.0.0-beta.32; Argon2 0.45.1                                             | Credentials provider, sessão JWT. NextAuth ainda está em versão beta.                    |
| Persistência               | Prisma 7.9.1; `@prisma/client` 7.9.1; `@prisma/adapter-pg` 7.9.1; `pg` 8.23.0     | PostgreSQL 16 no Compose e no serviço da CI.                                             |
| Validação / formulários    | Zod 4.4.3; React Hook Form 7.85.0; resolvers 5.9.1                                | Schemas Zod no limite da feature.                                                        |
| Dados no cliente           | TanStack Query 5.101.4; TanStack Table 9.1.2                                      | Usados no CRUD demonstrativo.                                                            |
| UI / CSS                   | Tailwind CSS 4.3.3; shadcn 4.18.0; Base UI 1.7.0; Radix Slot 1.3.3; Lucide 1.33.0 | Componentes próprios em `src/components/ui/`.                                            |
| Observabilidade            | Pino 10.3.1; Sentry Next.js 11.10.0                                               | Sentry opcional, coleta filtrada; tracing desligado pela configuração atual.             |
| Testes / qualidade         | Vitest 4.1.11; Testing Library; ESLint 9.39.5; Prettier 3.10.1                    | Comandos declarados no `package.json`; execução não validada por falta das dependências. |
| Scaffolding / hooks        | Plop 4.0.5; Husky 9.1.7; lint-staged 17.6.0; Commitlint 21.2.4                    | Gerador restringido por política a `ExampleItem`.                                        |
| Dependências de calendário | FullCalendar 6.1.22                                                               | Presentes no manifesto; não foi identificada feature de agenda no código ativo.          |

**[Fato verificado]** O lockfile é `pnpm-lock.yaml` versão 9.0. Os scripts disponíveis incluem `lint`, `format:check`, `typecheck`, `test`, `build`, geração do cliente Prisma, setup local e comandos separados por ambiente para migration e seed.

**[Recomendação]** Antes de certificar a base, alinhar Node da máquina, documentação e CI (Node 22 documentado/CI versus Node 24 observado) e decidir se a dependência beta do NextAuth é aceitável para a aplicação derivada.

## 3. Arquitetura atual

### 3.1 Estrutura e responsabilidades

```text
src/
├── app/                 Rotas, layouts, página de login e endpoint NextAuth
├── components/          UI reutilizável, CRUD, tabela, formulários e feedback
├── config/              Navegação
├── features/
│   └── example-item/    Schema, ações, query, repository, interface e testes
├── hooks/               Controles de listagem e debounce
├── lib/                 Auth, DB, auditoria, rate limit, erros e observabilidade
└── types/               Extensões de tipos NextAuth
prisma/
├── schema.prisma        Modelos atuais do starter
├── migrations/          Uma migration ativa: baseline 0_init
└── migrations-legacy/   Doze migrations históricas de agendamento
scripts/                 Ambiente, setup, checagem de banco, seed e build
plop/                    Gerador CRUD e testes/templates
docs/                    Guias ativos, documentação Trekking Hub e arquivo histórico
```

Referências: [`src/`](../../src/), [`prisma/`](../../prisma/), [`scripts/`](../../scripts/) e [`plop/`](../../plop/).

### 3.2 Fluxo web e persistência

**[Fato verificado]** O layout do dashboard é um Server Component assíncrono que chama `getAuthenticatedUser`; a rota `example-items` renderiza um container cliente. O container usa TanStack Query e importa diretamente as Server Actions da feature. As actions validam entradas com Zod, resolvem o ator, verificam papel e chamam funções do repository. O repository acessa Prisma diretamente e implementa paginação, busca, ordenação e filtros tenant-scoped.

```mermaid
flowchart TD
  Browser[Browser]
  Page[Next.js App Router / Server Components]
  Client[ExampleItemContainer / Client Component]
  Query[TanStack Query]
  Action[Server Actions]
  Guard[Zod + ator autenticado + papel]
  Repo[Repository da feature]
  Prisma[Prisma Client + adapter pg]
  DB[(PostgreSQL)]

  Browser --> Page
  Page --> Client
  Client --> Query
  Query --> Action
  Action --> Guard
  Guard --> Repo
  Repo --> Prisma
  Prisma --> DB
```

```mermaid
flowchart LR
  Auth[NextAuth Credentials / JWT] --> Actor[Ator consultado por userId + tenantId]
  Actor --> Action[Server Action protegida]
  Action -->|tenantId do ator| Repo[Repository tenant-scoped]
  Repo --> DB[(PostgreSQL)]
  Action --> Audit[AuditLog]
  Action --> Rate[RateLimitBucket]
  Action --> Logs[Pino / contexto de operação]
  Logs --> Sentry[Sentry opcional, exceções internas]
```

**[Fato verificado]** Não há API de domínio independente observada. O endpoint `src/app/api/auth/[...nextauth]/route.ts` é do NextAuth; os fluxos de leitura e mutação do exemplo usam Server Actions. Regras de coordenação de operações ficam nas actions; persistência fica no repository da feature. Essa divisão é por funcionalidade, mas ainda dentro do runtime e dos contratos do Next.js.

## 4. Diagnóstico por dimensão técnica

### 4.1 Interface, regras e persistência

- **[Fato verificado]** O padrão é feature-based/vertical slice: `example-item.schema.ts`, `example-item.actions.ts`, `example-item.query.ts`, `example-item.repository.ts`, container, form e testes ficam juntos em `src/features/example-item/`.
- **[Fato verificado]** Componentes compartilhados incluem `DataTable`, skeleton, `createAppColumnHelper`, formulários, diálogos, busca, estados vazios/erro, navegação e providers.
- **[Fato verificado]** A UI cliente chama Server Actions como funções tipadas através de TanStack Query; isso é integração conveniente em Next, mas cria acoplamento de transporte à framework.
- **[Inferência]** A separação atual é suficiente para um CRUD administrativo pequeno, mas não representa um backend independente nem uma camada de aplicação reutilizável fora do Next.js.
- **[Recomendação]** Reutilizar componentes e padrões após verificar se atendem fluxos reais de trekking. Não presumir que o CRUD demonstrativo ou a política de `ADMIN` cobre novos casos.

### 4.2 Server Components, Server Actions e acesso ao banco

- **[Fato verificado]** Páginas e layouts do App Router compõem a UI no servidor. O [`proxy.ts`](../../proxy.ts) aplica o wrapper `auth` ao matcher `/dashboard/:path*`; o layout ainda resolve o usuário no servidor.
- **[Fato verificado]** Actions recebem `unknown`, passam por `runServerAction`, validam dados e fazem autorização no servidor; o repository usa Prisma diretamente.
- **[Fato verificado]** O cliente Prisma usa `PrismaPg`, é guardado em `globalThis` fora de produção e exige `APP_ENV` e `DATABASE_URL` autorizados antes de inicializar.
- **[Inferência]** A fronteira de segurança é adequada para o padrão atual desde que novas actions e consultas sigam os mesmos guardas. Uma rota de página protegida não substitui autorização de cada operação.
- **[Recomendação]** Preservar a derivação server-side do ator e cobrir, por teste, cada novo caminho de leitura/escrita, incluindo operações chamadas sem passar pela UI.

### 4.3 Modelo de dados, Prisma e migrations

- **[Fato verificado]** O schema ativo contém `Tenant`, `User`, `ExampleItem`, `AuditLog` e `RateLimitBucket`; o enum de papel tem apenas `ADMIN`. `User.email` é globalmente único. `ExampleItem` e relações de auditoria carregam `tenantId`.
- **[Fato verificado]** O Prisma 7 é configurado em `prisma.config.ts`, com schema em `prisma/schema.prisma`, migration ativa em `prisma/migrations/0_init/` e cliente gerado em `src/generated/prisma/` (diretório ignorado e ausente no snapshot).
- **[Fato verificado]** `prisma/migrations-legacy/` contém 12 migrations históricas de tenant, serviços, clientes, profissionais, appointments, attendances, fichas/client records e rate limit. Elas não estão no caminho ativo declarado em `prisma.config.ts`.
- **[Fato verificado]** Os scripts protegem ambiente local/teste com nomes de bancos e loopback explícitos; produção exige URL fornecida pelo ambiente e rejeita banco com sufixo `_test`. Não foi feita conexão com banco nem executada migration.
- **[Recomendação]** Criar modelo e migration do Trekking somente após aprovação do domínio e da política de tenancy. Tratar a baseline ativa como ponto de partida limpo; manter a árvore legada como histórico, sem reaplicar ou misturar migrations.

### 4.4 Autenticação, autorização e multi-tenancy

- **[Fato verificado]** NextAuth usa Credentials e Argon2, com sessão JWT contendo `tenantId`. O ator é novamente consultado no banco pelo par `user.id`/`tenantId`; papéis são verificados no servidor.
- **[Fato verificado]** A feature de exemplo restringe as actions a `ADMIN`, recebe o `tenantId` do ator e os repositories filtram por esse tenant em listagem, atualização e exclusão. A criação atribui o tenant do ator.
- **[Fato verificado]** A UI administrativa não oferece cadastro público; o seed demonstrativo provisiona um administrador local. Rate limiting de login e actions usa buckets no PostgreSQL.
- **[Inferência]** O modelo atual assume um painel administrativo de um tenant por usuário/sessão e um único papel. Não representa membros, guias, visitantes, equipes ou escopos de acesso próprios de uma aplicação de trekking.
- **[Recomendação]** Aprovar se Trekking Hub terá um tenant único, vários grupos/operadores ou um SaaS multitenant, e definir os papéis e o processo de convite/provisionamento antes de reutilizar o schema de usuários.

### 4.5 Reutilização funcional e componentes

**[Fato verificado]** A base inclui `DataTable`, `useListControls`, `useDebounce`, `SearchInput`, `TextFormField`, diálogos genéricos, estados de feedback, tema, sidebar, query provider e wrappers de auditoria/observabilidade. A página `/dashboard` é uma galeria demonstrativa de componentes: módulos `*-test.tsx` renderizam exemplos interativos (formulário, tabela, feedback e query), não suítes automatizadas. FullCalendar está no manifesto, mas não foi identificado módulo de agenda ativo na árvore `src/features/`.

**[Recomendação]** Considerar reaproveitamento caso as telas Trekking exijam listagens administrativas/formulários; validar acessibilidade, design e comportamento em dispositivos móveis antes de aprovar. Tratar `ExampleItem` como exemplo removível/adaptável, não como entidade de produto.

### 4.6 Testes, lint, formato e tipos

- **[Fato verificado]** Vitest está configurado com ambiente jsdom e setup do Testing Library. Há 10 arquivos nomeados `*.test.*`/`*.spec.*`: oito sob `src/` e dois sob `plop/`. Os arquivos `*-test.tsx` citados acima são componentes demonstrativos usados no dashboard, não testes automatizados.
- **[Fato verificado]** A cobertura inclui componentes compartilhados, validação, actions, isolamento de tenant, auditoria, database target, logger, rate limit e scrubber de evento Sentry. Parte dos testes de repository depende de PostgreSQL.
- **[Fato verificado]** TypeScript está em strict mode. CI declara lint, `format:check`, typecheck, migration de teste, testes e build.
- **[Limitação]** Não houve execução válida das suítes por falta de dependências locais. Ver seção 5 para os comandos e resultados.
- **[Recomendação]** Após disponibilização do ambiente e aprovação para instalação, executar setup/testes contra banco local isolado e registrar baseline real antes de iniciar mudanças de domínio.

### 4.7 Git, hooks, GitHub e CI/CD

- **[Fato verificado]** Há hooks Husky: pre-commit executa lint-staged (ESLint com `--fix` e Prettier nos arquivos staged); commit-msg executa Commitlint com tipos convencionais.
- **[Fato verificado]** `.github/workflows/ci.yml` tem um job `quality` em push/PR para `main`, serviço efêmero PostgreSQL 16, instalação frozen-lockfile, geração Prisma, lint, formato, typecheck, migrations de teste, testes e build com banco isolado.
- **[Fato verificado]** Há templates de bug, user story, tarefa técnica e PR, além de instruções Copilot. `CONTRIBUTING.md` declara explicitamente que branch protection e aprovação são configurações manuais do GitHub.
- **[Limitação]** Arquivos versionados não permitem verificar se branch protection, secrets, permissões, checks obrigatórios, publicação de artefatos ou regras de merge estão realmente habilitados no GitHub.
- **[Fato verificado]** Não foi localizado pipeline de deploy/release nem Dockerfile da aplicação.
- **[Recomendação]** Confirmar regras e ambientes diretamente no GitHub após definir propriedade do produto. Avaliar com responsáveis se CI precisa de auditoria de dependências e deploy controlado; não assumir que o workflow atual publica a aplicação.

### 4.8 Docker, ambientes, variáveis e deploy

- **[Fato verificado]** `compose.yaml` executa apenas PostgreSQL 16, publica porta em loopback, mantém volume nomeado e cria banco de teste na inicialização; Next.js roda no host via pnpm.
- **[Fato verificado]** `.env.development.example` e `.env.test.example` documentam variáveis e destinos locais separados. O setup local cria arquivos ausentes sem sobrescrever arquivos existentes. Os valores demonstrativos são locais, não credenciais de produção.
- **[Fato verificado]** Scripts filtram variáveis `PG*`, resolvem a porta local e validam host/banco/schema antes de operações. O runner de produção exige uma `DATABASE_URL` explícita.
- **[Fato verificado na análise inicial]** Nenhum `.env` local foi encontrado e nenhum serviço foi iniciado naquele diagnóstico. Na preparação posterior, `.env.development` e `.env.test` foram criados a partir dos exemplos e o Compose local foi iniciado. Infraestrutura de deploy, backup/restore, domínio, TLS, gestão de secrets e ambientes publicados não puderam ser verificados.
- **[Recomendação]** Definir provedor, estratégia de ambientes, backup/restore e procedimento de migration de produção antes de planejar um release. Não usar seed demonstrativo em ambiente real.

### 4.9 Segurança, erros e observabilidade

- **[Fato verificado]** Há hash de senha Argon2; validação Zod; autorização nas actions; filtros tenant-scoped; rate limit; `AuditLog`; logs Pino e contexto por operação.
- **[Fato verificado]** `runServerAction` classifica falhas esperadas, devolve mensagens seguras para erros internos, registra `operationId` e envia exceções inesperadas ao Sentry. A configuração filtra informações sensíveis e o Sentry é opcional.
- **[Fato verificado]** A coleta de traces está em `tracesSampleRate: 0`; portanto, a integração atual é principalmente de captura de erros e não demonstra tracing de performance.
- **[Inferência]** O rate limit por endereço depende de cabeçalhos encaminhados pelo proxy/plataforma. A confiança e normalização desses cabeçalhos precisam ser verificadas para o host de produção escolhido.
- **[Limitação]** Não foi feita auditoria de segurança, revisão de dependências instaladas, verificação de runtime, teste de penetração ou inspeção de uma configuração real de deploy.
- **[Recomendação]** Rever threat model, dados pessoais/localização, retenção e limites de auditoria com o domínio e o ambiente reais. Não tratar os controles atuais como certificação de segurança do produto derivado.

### 4.10 Acoplamento ao Next.js e extração futura para NestJS

- **[Fato verificado]** Pages/layouts, middleware/proxy, auth, Server Actions e UI são Next.js. Containers cliente importam actions diretamente; actions dependem de contexto e helpers da aplicação; NextAuth fornece sessão e tipos. Não há controllers HTTP de domínio nem módulo backend executável independente.
- **[Fato verificado]** O repository Prisma da feature é relativamente local e tipado, mas não define por si só contratos de serviço independentes do Next.
- **[Inferência]** A extração é tecnicamente viável, porém representa uma migração de fronteiras e transporte, não uma simples troca de roteador. Reaproveitar componentes React não é o mesmo que reaproveitar o backend sem alterações.
- **[Recomendação]** Antes de investir em extração, decidir se NestJS é requisito próximo ou opção hipotética. Se aprovado, planejar em etapas com contratos explícitos: UI/API, autenticação e propagação do tenant, aplicação, persistência e testes. Evitar abstrações prematuras somente para antecipar a migração.

## 5. Verificações práticas

### 5.1 Resultados da análise inicial

| Verificação        | Comando executado                                           | Resultado real                                                                                                                                                                                                                 |
| ------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ESLint             | `pnpm lint` e, após bloqueio do PowerShell, `pnpm.cmd lint` | **Não concluída.** A primeira tentativa foi bloqueada por política de execução (`pnpm.ps1` não assinado); a segunda iniciou o script, mas `eslint` não foi encontrado porque `node_modules` não existe.                        |
| Formatação         | `pnpm format:check` e `pnpm.cmd format:check`               | **Não concluída.** Mesmo bloqueio inicial; repetição falhou porque `prettier` não foi encontrado localmente.                                                                                                                   |
| TypeScript         | `pnpm typecheck` e `pnpm.cmd typecheck`                     | **Falhou / inconclusiva.** Após o bloqueio inicial, um `tsc` disponível no ambiente emitiu 626 diagnósticos (incluindo módulos/tipos de dependências ausentes); não é uma verificação representativa com o lockfile instalado. |
| Testes             | `pnpm test` e `pnpm.cmd test`                               | **Não executados.** Script falhou antes do Vitest porque o executável local `tsx` não foi encontrado.                                                                                                                          |
| Build              | `pnpm build` e `pnpm.cmd build`                             | **Não executado.** Script falhou antes do Next.js porque o executável local `tsx` não foi encontrado.                                                                                                                          |
| Prisma             | `$env:APP_ENV = 'schema'; pnpm.cmd exec prisma validate`    | **Não executada.** O comando `prisma` não está disponível localmente. O modo solicitado não conecta a banco.                                                                                                                   |
| Versões            | `node --version`; `pnpm.cmd --version`                      | Node.js `v24.19.0`; pnpm `10.33.0`.                                                                                                                                                                                            |
| Estado do ambiente | `Test-Path node_modules`, `.next`, `.env*`                  | Na análise inicial, `node_modules`, `.next` e arquivos `.env` reais estavam ausentes; exemplos de ambiente presentes.                                                                                                          |

### 5.2 Segurança operacional das verificações

**[Fato verificado na análise inicial]** Não foram instaladas/atualizadas dependências, conectados bancos, iniciados containers, executadas migrations/seeds/reset ou acessados ambientes de produção. Nenhuma credencial foi exibida no relatório.

**[Limitação]** `pnpm test` não alcançou o carregamento de configuração Vitest; portanto, não confirma se `.env.test` ou PostgreSQL de teste estão disponíveis. A validação do schema Prisma também não foi executada. O build não chegou a criar `.next`.

**[Ação de limpeza inicial]** O typecheck produziu `tsconfig.tsbuildinfo`; esse artefato de validação foi removido.

### 5.3 Preparação local posterior

**[Fato verificado em 2026-12-02]** Os nomes de destino foram atualizados para `trekking_hub_dev` e `trekking_hub_test` nos validadores, exemplos de ambiente, Compose, CI e testes. O serviço local PostgreSQL 16 foi iniciado com `pnpm.cmd run db:up`; ambos os bancos passaram por `db:check:development`/`db:check:test`.

**[Fato verificado]** Consultas a `information_schema.tables` confirmaram zero tabelas de aplicação nos dois bancos. Nenhuma migration, seed ou reset foi executado. O teste direcionado `pnpm.cmd run test:run src/lib/db/database-target.test.ts` passou (13 testes). Uma tentativa anterior executou a suíte inteira e dois testes de repository falharam por indisponibilidade do banco antes de o serviço local ser iniciado; a suíte não foi repetida para preservar os bancos vazios.

## 6. Diagnóstico e recomendações para documentação

### 6.1 Inventário

**[Fato verificado]** A busca encontrou 264 arquivos Markdown, com 122 conteúdos distintos. 71 documentos de skills Prisma aparecem como cópias idênticas em `.agents/skills/`, `.claude/skills/` e `.windsurf/skills/` (213 arquivos no total). Os demais documentos se distribuem entre guias do projeto, skills Spec Kit, templates, specs e documentação de produto.

| Documento / conjunto                                                                                                                                             | Classificação                              | Diagnóstico e recomendação                                                                                                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`README.md`](../../README.md)                                                                                                                                   | **Adaptar**                                | Quickstart e salvaguardas locais permanecem; agora referencia os documentos Trekking e usa descrição neutra para migrations antigas. Branding e fluxo de execução ainda dependem de decisões.                                                        |
| [`docs/software-starter.md`](../software-starter.md)                                                                                                             | **Manter / Adaptar**                       | Descreve arquitetura e setup do starter e não orienta domínio antigo; atualizar rotas, autenticação e stack conforme decisões aprovadas.                                                                                                             |
| [`docs/product/01-project-charter.md`](../product/01-project-charter.md) e [`docs/product/04-mvp-catalogo.md`](../product/04-mvp-catalogo.md)                    | **Manter / validar**                       | Documentam propósito, hipóteses, escopo candidato e requisitos do Trekking Hub. Status dos próprios documentos indica que hipóteses/metas não foram validadas e a proposta aguarda aprovação.                                                        |
| [`docs/engineering/technical-foundations.md`](technical-foundations.md)                                                                                          | **Manter / adaptar**                       | Direcionadores técnicos provisórios, coerentes com o starter assessment; não é arquitetura aprovada. Aprendizagem e protótipo referenciados não foram incorporados.                                                                                  |
| [`docs/database-environments.md`](../database-environments.md)                                                                                                   | **Manter / Adaptar**                       | Proteções e separação de ambientes são reutilizáveis; nomes de bancos/porta e procedimentos devem acompanhar a infraestrutura escolhida.                                                                                                             |
| [`docs/observability.md`](../observability.md) e [`docs/audit-and-rate-limiting.md`](../audit-and-rate-limiting.md)                                              | **Manter / Adaptar**                       | Referências técnicas atuais do starter; confirmar requisitos de dados, limites e provedores do produto.                                                                                                                                              |
| [`docs/ai-assisted-development.md`](../ai-assisted-development.md)                                                                                               | **Manter / Adaptar**                       | Princípios de revisão humana e privacidade continuam úteis; ajustar ferramentas aprovadas e links de instrução.                                                                                                                                      |
| [`CONTRIBUTING.md`](../../CONTRIBUTING.md)                                                                                                                       | **Adaptar**                                | Fluxo de contribuição e checks estão detalhados; atualizar caminhos, papéis e política de release do Trekking Hub.                                                                                                                                   |
| [`SECURITY.md`](../../SECURITY.md), [`CODE_OF_CONDUCT.md`](../../CODE_OF_CONDUCT.md)                                                                             | **Manter / Adaptar**                       | Políticas genéricas úteis; confirmar canal de reporte, mantenedores e escopo depois da transferência para o produto.                                                                                                                                 |
| [`docs/archive/previous-projects/appointment/architecture.md`](../archive/previous-projects/appointment/architecture.md)                                         | **Arquivar**                               | Arquitetura escrita para Sistema de Agendamento; não representa o código ativo nem o domínio Trekking Hub.                                                                                                                                           |
| [`docs/archive/previous-projects/bookclub/docs/product/`](../archive/previous-projects/bookclub/docs/product/)                                                   | **Arquivar**                               | Os três documentos descreviam Clube do Livro/Fábrica de Software e foram retirados da documentação ativa, preservando o histórico.                                                                                                                   |
| [`docs/archive/previous-projects/appointment/specs/`](../archive/previous-projects/appointment/specs/) — 19 arquivos                                             | **Arquivar**                               | Especificações, planos, tarefas, contratos, pesquisas, modelos e checklists de agendamento, sem autoridade para o Trekking Hub.                                                                                                                      |
| [`docs/archive/previous-projects/appointment/.specify/memory/constitution.md`](../archive/previous-projects/appointment/.specify/memory/constitution.md)         | **Arquivar**                               | Constituição do sistema anterior; não deve orientar automaticamente o novo produto. Não foi criada uma constituição substituta.                                                                                                                      |
| [`docs/archive/README.md`](../archive/README.md)                                                                                                                 | **Manter**                                 | Explicita que o conteúdo arquivado é histórico e não constitui requisito ativo.                                                                                                                                                                      |
| `docs/learning/02-matriz-de-conhecimentos.md` e `docs/learning/03-guia-mestre-execucao-aprendizagem.md`                                                          | **Pendente**                               | Referenciados nos artefatos de produto, mas não fornecidos/incorporados; não criar substitutos sem os materiais ou aprovação.                                                                                                                        |
| [`.specify/templates/`](../../.specify/templates/)                                                                                                               | **Manter / Adaptar**                       | Templates genéricos para especificação, plano, tasks, checklist e constituição; atualizar exemplos/nomenclatura se necessário.                                                                                                                       |
| [`.github/copilot-instructions.md`](../../.github/copilot-instructions.md)                                                                                       | **Adaptar**                                | Regras de segurança por tenant e operações locais são úteis; revisar ao decidir tenancy, framework, scripts e estrutura da feature Trekking.                                                                                                         |
| [`.github/PULL_REQUEST_TEMPLATE.md`](../../.github/PULL_REQUEST_TEMPLATE.md), [`.github/ISSUE_TEMPLATE/`](../../.github/ISSUE_TEMPLATE/)                         | **Manter / Adaptar**                       | Bons campos de escopo, aceite, risco e validação; atualizar checklist e fluxo para o novo produto.                                                                                                                                                   |
| [`.github/skills/`](../../.github/skills/) — 10 skills Spec Kit                                                                                                  | **Manter / Adaptar**                       | Fluxos de especificação/planejamento podem continuar úteis. `speckit-taskstoissues` declara-se deprecated e não deve ser referência operacional sem decisão explícita.                                                                               |
| [`.agents/skills/`](../../.agents/skills/), [`.claude/skills/`](../../.claude/skills/), [`.windsurf/skills/`](../../.windsurf/skills/) — 71 documentos por pasta | **Adaptar / Arquivar cópias não adotadas** | Material Prisma técnico, com conteúdo idêntico triplicado. Decidir quais ferramentas de agente o projeto suporta e manter uma fonte canônica por integração; selecionar os tópicos realmente usados, sem tratar skills como documentação de domínio. |
| [`plop/README.md`](../../plop/README.md)                                                                                                                         | **Adaptar**                                | Explica gerador limitado a `ExampleItem`; reavaliar se o produto manterá Plop e revisar política antes de gerar novas entidades.                                                                                                                     |

**[Fato verificado]** Os artefatos de produto Trekking foram incorporados e os documentos antigos foram arquivados. O arquivo `dados.csv` não foi copiado por conter dados de contato. O protótipo e os dois documentos de aprendizagem citados não integram a documentação ativa; sua disponibilidade e autorização de uso permanecem fora deste diagnóstico.

### 6.2 Organização documental proposta

```text
docs/
├── product/
│   ├── 01-project-charter.md
│   └── 04-mvp-catalogo.md
├── engineering/
│   ├── starter-assessment.md
│   └── technical-foundations.md
├── learning/                 Documentos citados, ainda não fornecidos
├── adr/                      Decisões a registrar após aprovação
└── archive/
    └── previous-projects/    Materiais históricos fora da autoridade ativa
```

**[Recomendação]** Usar `docs/product/` como referência de produto ainda sujeita a ratificação, `docs/engineering/` para direcionadores técnicos e `docs/adr/` para decisões aprovadas. A árvore separa documentos ativos de históricos; materiais de aprendizagem devem ser adicionados somente quando fornecidos ou aprovados.

## 7. Classificação dos componentes do starter

Classificação abaixo é de adequação provável, não autorização para remover ou implementar. Sem requisitos do Trekking Hub, “manter” significa preservar como capacidade técnica candidata, sujeita à validação do produto.

| Classe                                    | Componentes                                                                                                                                                      | Justificativa                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Manter**                                | Tipagem strict, Zod, configuração de lint/format/test, isolamento e validação dos alvos de banco, migration ativa limpa, logging sanitizado e padrões de erro    | São capacidades técnicas reutilizáveis e não impõem por si só o domínio. Referências em [`tsconfig.json`](../../tsconfig.json), [`src/lib/db/database-target.ts`](../../src/lib/db/database-target.ts), [`src/lib/observability/server-action.ts`](../../src/lib/observability/server-action.ts) e [`prisma/migrations/0_init/`](../../prisma/migrations/0_init/).                     |
| **Manter**                                | Componentes UI genéricos — tabela, inputs, formulários, diálogos, skeleton, feedback e hooks                                                                     | Reutilizáveis se o design/fluxo do Trekking exigir interfaces administrativas semelhantes; revisar responsividade/acessibilidade. Ver [`src/components/`](../../src/components/) e [`src/hooks/`](../../src/hooks/).                                                                                                                                                                   |
| **Adaptar**                               | Login NextAuth/Credentials, sessão JWT, `User`, papel `ADMIN`, seed e autorização                                                                                | O MVP propõe catálogo público e curadoria administrativa, sem contas de caminhantes ou portal de organizadores; ratificar quem administra e se os papéis são suficientes. Ver [`src/auth.ts`](../../src/auth.ts), [`src/lib/auth/get-authenticated-user.ts`](../../src/lib/auth/get-authenticated-user.ts) e [`prisma/schema.prisma`](../../prisma/schema.prisma).                     |
| **Adaptar**                               | Páginas dashboard, sidebar, navegação, theme provider, query provider e identidade visual “Software Starter”                                                     | Infraestrutura de navegação é reutilizável, mas rótulos, experiência pública/administrativa e branding são do produto. Ver [`src/app/`](../../src/app/) e [`src/config/navigation.ts`](../../src/config/navigation.ts).                                                                                                                                                                |
| **Adaptar**                               | Auditoria, rate limit e Sentry                                                                                                                                   | Mecanismos existem, mas eventos, limites, retenção, configuração de DSN e requisitos operacionais devem ser validados no contexto Trekking. Ver [`src/lib/audit/`](../../src/lib/audit/), [`src/lib/rate-limit/`](../../src/lib/rate-limit/) e [`src/lib/observability/`](../../src/lib/observability/).                                                                               |
| **Adaptar**                               | Compose, scripts de ambiente e pipeline CI                                                                                                                       | Salvaguardas locais e build/test isolado são úteis; nomes, versões, ambientes e eventual deploy precisam de aprovação. Ver [`compose.yaml`](../../compose.yaml), [`scripts/`](../../scripts/) e [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml).                                                                                                                          |
| **Adaptar**                               | `plop/` e templates de CRUD                                                                                                                                      | Gerador tem política restrita e produz estrutura específica de Next/Prisma; não aplicar a novos modelos sem revisão de domínio/autorização. Ver [`plop/generators/crud-policy.ts`](../../plop/generators/crud-policy.ts).                                                                                                                                                              |
| **Remover**                               | Entidade, tela, navegação, seed e testes de `ExampleItem` da versão de produto final, após existir substituição aprovada                                         | É explicitamente demonstrativa e não representa equipamento, trilha ou outra entidade Trekking. Pode permanecer temporariamente como exemplo do starter; não remover nesta etapa. Ver [`src/features/example-item/`](../../src/features/example-item/), [`prisma/seed.ts`](../../prisma/seed.ts) e [`src/app/(dashboard)/example-items/`](<../../src/app/(dashboard)/example-items/>). |
| **Remover / substituir**                  | Galeria demo da página `/dashboard` e componentes `*-test.tsx`, caso o produto Trekking não precise de uma página de showcase                                    | A rota atualmente apresenta componentes e dados de demonstração e identifica-se como Software Starter. Reutilizar os componentes subjacentes, mas trocar a página de entrada pela experiência real aprovada. Ver [`src/app/(dashboard)/dashboard/page.tsx`](<../../src/app/(dashboard)/dashboard/page.tsx>) e [`src/components/`](../../src/components/).                              |
| **Remover / não aplicar no novo produto** | Superfícies de domínio residual de agendamento que possam ser reintroduzidas por acidente, incluindo referências visuais antigas, fixtures ou migrations legadas | Não há feature de agendamento ativa; migrations antigas permanecem preservadas fora do fluxo ativo.                                                                                                                                                                                                                                                                                    |
| **Acrescentar**                           | Validação e ratificação do Charter/PRD, decisões de produto e políticas de privacidade                                                                           | Há documentos de produto candidatos, mas hipóteses e metas não foram validadas; o protótipo e materiais de aprendizagem citados não foram incorporados.                                                                                                                                                                                                                                |
| **Acrescentar**                           | Catálogo público, páginas de passeio/organizador, busca/filtros e curadoria/importação revisada, conforme escopo aprovado                                        | Essas capacidades constam no MVP proposto e não existem como features Trekking no starter; implementação depende de ratificação e especificação incremental.                                                                                                                                                                                                                           |
| **Acrescentar**                           | Modelo de dados Trekking, testes de regras/autorização e procedimentos de operação/deploy                                                                        | Não existem no starter para o domínio Trekking; definir após decisões de produto e arquitetura.                                                                                                                                                                                                                                                                                        |
| **Acrescentar, se aprovado**              | API/contratos de backend independentes e boundary de aplicação compatível com NestJS                                                                             | Necessário somente se extração futura para NestJS for decisão concreta; não deve ser criado antecipadamente.                                                                                                                                                                                                                                                                           |

## 8. Riscos, débitos e limitações

| Prioridade | Item                                                                             | Evidência / impacto                                                                                                                     |
| ---------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Alta       | Charter e MVP ainda são propostas, com hipóteses não validadas                   | O material orienta a análise, mas não substitui aprovação de escopo, pesquisa com usuários ou decisão de produto.                       |
| Alta       | Diferença de amplitude entre Charter, protótipo citado e MVP                     | Charter e protótipo mencionam ideias além do recorte MVP; tratar itens fora de escopo como futuros, não como requisitos implícitos.     |
| Alta       | CSV de origem não incorporado                                                    | O arquivo contém dados de contato; autorização, minimização e sanitização devem preceder qualquer uso em código, testes ou repositório. |
| Alta       | Verificações de qualidade sem execução representativa                            | Sem dependências instaladas, não existe baseline confirmada de lint, testes, build ou schema.                                           |
| Alta       | Node local diferente do documentado/CI                                           | Pode produzir diferenças de comportamento; `package.json` não fixa `engines.node`.                                                      |
| Média      | Forte acoplamento ao Next.js e NextAuth beta                                     | Eleva custo de extração futura e merece decisão de arquitetura/risco de dependência.                                                    |
| Média      | Papel único `ADMIN` e CRUD demonstrativo                                         | Não representa necessariamente a operação e os papéis do Trekking Hub.                                                                  |
| Média      | Documentos de aprendizagem e protótipo citados ainda ausentes da base ativa      | Referências aparecem nos documentos de produto, mas os materiais não foram incorporados nem avaliados.                                  |
| Média      | 71 arquivos de skills Prisma copiados em três diretórios                         | 213 arquivos Markdown, 71 conteúdos únicos; manutenção e descoberta ficam redundantes.                                                  |
| Média      | Deploy, backup/restore e configuração real do GitHub não verificáveis localmente | CI de qualidade não prova deploy, branch protection, secrets ou recuperação operacional.                                                |
| A validar  | Confiança em cabeçalhos de proxy para endereço de cliente                        | O endereço alimenta rate limit de login; validar topologia antes de publicar.                                                           |
| A validar  | Calendário no manifesto sem feature correspondente                               | Remover ou manter dependências somente após confirmar necessidades de agenda.                                                           |

**Limitações do diagnóstico:** análise estática e leitura de arquivos do snapshot; verificações de código e ambiente registradas na análise inicial não foram repetidas na etapa documental. Não foram instaladas dependências, conectados serviços, executadas migrations, acessados settings privados do GitHub, avaliados protótipos ou consultados stakeholders. `dados.csv` foi mantido fora do repositório.

## 9. Viabilidade de futura migração para NestJS

**Avaliação: tecnicamente viável, com esforço moderado a alto e dependente de decisão de produto/arquitetura.**

### Fatos verificados

- A UI, páginas, layouts e navegação são Next.js App Router.
- NextAuth, session callbacks, helpers de ator, proxy e Server Actions são integrações específicas de Next.js.
- O client usa Server Actions como interface de dados; não há API HTTP de negócio documentada/observada.
- O Prisma está associado a PostgreSQL através do adapter `pg`; repositories por feature são pontos de persistência localizados.

### Inferências

- Funções de repository e schemas Zod podem ser candidatas a reaproveitamento, mas sua dependência de imports, tipos gerados e contexto de auth deve ser verificada caso a caso.
- A camada de apresentação pode continuar em Next.js enquanto NestJS assume API e aplicação, mas será preciso substituir chamadas diretas a Server Actions por transporte HTTP e tratar sessão/autorização de forma compartilhada e segura.
- Autenticação, sessão e Server Actions são limites de extração: um token/ator precisa ser validado pelo backend; o estado atual não inclui contexto de tenant.

### Recomendação

1. Decidir explicitamente se NestJS é requisito futuro aprovado ou apenas hipótese.
2. Se aprovado, registrar ADR para fronteiras, protocolo, identidade, tenancy, versionamento e implantação.
3. Definir contratos de API e testes de integração antes de migrar qualquer feature.
4. Extrair uma feature piloto de baixo risco, preservando Prisma/schema apenas se a decisão de dados for compartilhada.
5. Migrar gradualmente; manter actions antigas enquanto consumidores e autorização são verificados, com plano explícito de remoção.

**[Recomendação]** Não introduzir agora uma arquitetura de ports/adapters, repositórios genéricos ou camada de domínio somente para facilitar uma extração ainda não aprovada.

## 10. Plano recomendado de preparação do starter

Ordem proposta; nenhuma atividade abaixo foi executada neste diagnóstico.

1. **Revisar e ratificar os artefatos recebidos.** Validar Charter, MVP, atores, jornadas, regras, privacidade e hipóteses; distinguir funcionalidades do protótipo das incluídas no MVP.
2. **Resolver decisões humanas da seção 11.** Em especial fonte de verdade produto, tenancy, autenticação/papéis, stack/backend e operação.
3. **Preparar ambientes isolados de desenvolvimento/teste e CI/CD em etapa própria.** Confirmar runtime e destino, usar os scripts com validação explícita e não conectar a produção.
4. **Estabelecer baseline de qualidade após setup autorizado.** Rodar lint, formato, typecheck, testes, Prisma validate e build; corrigir apenas problemas confirmados e acordados em tarefa própria.
5. **Decidir o que é infraestrutura e o que é demonstração.** Revisar `ExampleItem`, seed, navegação, gerador Plop, calendário dependency set e componentes compartilhados; definir remoções/adaptações após especificação de features.
6. **Aprovar modelo de identidade e domínio.** Definir atores, relacionamentos, regras de acesso e dados antes de alterar schema; partir da migration ativa limpa e preparar migrations novas, sem aplicar o legado.
7. **Preparar testes de segurança e domínio.** Cobrir autorização server-side, isolamento, regras de negócio, validação, fluxos críticos e operação do banco de teste.
8. **Confirmar operação e governança.** Definir deploy, secrets, migrations, backup/restore, observabilidade, canal de vulnerabilidade, branch protection e checks requeridos.
9. **Manter a documentação sincronizada.** Charter, PRD e direcionadores técnicos estão incorporados, mas permanecem sujeitos a ratificação; materiais antigos já estão arquivados e instruções de agentes agora apontam para as fontes ativas.
10. **Só então iniciar implementação incremental.** Criar features Trekking pequenas e verificáveis; atualizar ADRs e documentação conforme decisões mudarem.

## 11. Decisões que necessitam de aprovação humana

1. **Ratificação de produto:** aprovar ou revisar o Charter v0.1 e o PRD v0.1; quais hipóteses e critérios serão validados antes do piloto?
2. **Fonte de verdade e recorte:** resolver divergências de amplitude entre Charter, MVP e protótipo; quais ideias ficam explicitamente fora do MVP?
3. **Tenancy futura:** a implementação atual não usa tenancy conforme solicitado. Reintroduzir isolamento entre operadores depende de nova decisão explícita de produto e deve ser registrada antes de alterar o modelo.
4. **Identidade e autorização:** quais administradores/curadores terão acesso? A autenticação Credentials/NextAuth atual é aceitável? Confirmar que não haverá contas públicas no MVP, salvo nova decisão.
5. **Backend:** manter Next.js full-stack no horizonte previsível ou aprovar NestJS/API separada? Qual seria o gatilho e prazo da extração?
6. **Persistência:** manter PostgreSQL e Prisma 7? Definir dados e retenção para passeios, organizadores, origem e contatos autorizados.
7. **Ambientes e deploy:** qual provedor, arquitetura de execução, gestão de secrets, banco, processo de migrations e política de backup/restore?
8. **Runtime:** oficializar Node.js 22 (alinhado à CI/documentação) ou certificar Node 24 e atualizar a matriz?
9. **Segurança/privacidade:** como comprovar autorização de divulgação e tratar fontes privadas, dados de contato e conteúdo de importações?
10. **Operação e observabilidade:** quais eventos de auditoria, limites, alertas, métricas e disponibilidade são necessários?
11. **Composição do starter:** `ExampleItem`, Plop, FullCalendar e componentes atuais devem ser mantidos como exemplo temporário, adaptados ou removidos após a baseline Trekking?

## 12. Atualização: remoção de tenancy

### Estado atual

**[Fato verificado]** A implementação ativa foi alterada para não usar tenancy:

- `Tenant` e os campos/relacionamentos/índices tenant-scoped foram removidos do
  schema Prisma. `User`, `ExampleItem` e `AuditLog` não carregam `tenantId`.
- A sessão JWT e o ator autenticado usam somente o identificador do usuário;
  a consulta do ator, autorização `ADMIN` e rate limit por ator/operação foram
  preservados.
- As Server Actions e repositories de `ExampleItem`, logs, auditoria, contexto
  de observabilidade, seed e templates Plop não exigem nem filtram tenant.
- O Prisma Client gerado foi atualizado a partir do schema sem tenancy.
- A migration inicial `prisma/migrations/0_init/migration.sql` foi alinhada ao
  schema, sem ser aplicada. `prisma/migrations-legacy/` e arquivos `.legacy`
  permanecem históricos e fora do fluxo ativo.
- Documentação operacional ativa e instruções de contribuição/agente foram
  atualizadas. O diagnóstico inicial acima permanece como registro histórico;
  esta seção e o código atual são a referência para tenancy.

**[Fato verificado]** Nenhuma migration, seed, setup, reset ou comando de
criação de schema foi executado. Os bancos locais continuam sem tabelas; a
tentativa inadvertida da suíte completa falhou ao tentar acessar
`public.example_items`, que não existe, antes de gravar dados.

### Verificações desta atualização

| Comando / verificação                                                                                                                                                                                                         | Resultado                                                                                                                                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm.cmd run db:generate`                                                                                                                                                                                                    | Aprovado; Prisma Client gerado sem acessar bancos.                                                                                                                                                                                             |
| `pnpm.cmd exec tsx scripts/run-env.ts schema node_modules/prisma/build/index.js validate`                                                                                                                                     | Aprovado; schema Prisma válido.                                                                                                                                                                                                                |
| `pnpm.cmd exec tsx scripts/run-env.ts schema node_modules/prisma/build/index.js migrate diff --from-empty --to-schema prisma/schema.prisma --script`, comparado à migration inicial                                           | Aprovado; SQL correspondente, ignorando linhas em branco. Nenhuma migration foi aplicada.                                                                                                                                                      |
| `pnpm.cmd run typecheck`                                                                                                                                                                                                      | Aprovado.                                                                                                                                                                                                                                      |
| `pnpm.cmd run lint`                                                                                                                                                                                                           | Aprovado.                                                                                                                                                                                                                                      |
| `pnpm.cmd exec tsx scripts/run-env.ts test node_modules/vitest/vitest.mjs run src/lib/audit/audit-log.test.ts src/lib/rate-limit/rate-limit.test.ts src/lib/db/database-target.test.ts plop/generators/prisma-schema.test.ts` | Aprovado: 4 arquivos, 19 testes.                                                                                                                                                                                                               |
| `pnpm.cmd exec tsx scripts/run-env.ts test node_modules/vitest/vitest.mjs run src/features/example-item/example-item.test.ts -t schema`                                                                                       | Aprovado: 2 testes; 2 testes de repository ignorados por exigirem tabelas.                                                                                                                                                                     |
| `pnpm.cmd run format:check`                                                                                                                                                                                                   | Não aprovado por quatro arquivos arquivados preexistentes: três documentos de Clube do Livro e `docs/archive/README.md`. Os arquivos de código e documentação ativa alterados nesta atualização foram formatados.                              |
| `pnpm.cmd run test:run -- src/lib/audit/audit-log.test.ts src/lib/rate-limit/rate-limit.test.ts src/lib/db/database-target.test.ts plop/generators/prisma-schema.test.ts`                                                     | Encaminhamento incorreto de argumentos executou a suíte inteira; 31 testes passaram e 2 testes de integração falharam porque a tabela `public.example_items` não existe. Não foi feita nova execução completa para preservar os bancos vazios. |
| Build Next.js                                                                                                                                                                                                                 | Não executado.                                                                                                                                                                                                                                 |

**[Recomendação]** Manter as verificações de repository dependentes de banco
pendentes até uma decisão explícita para aplicar a baseline nos bancos locais.
Não reintroduzir tenancy sem nova decisão de produto registrada.

---

### Referências principais

- [Manifesto e scripts](../../package.json), [lockfile](../../pnpm-lock.yaml), [TypeScript](../../tsconfig.json)
- [Schema Prisma](../../prisma/schema.prisma), [configuração Prisma](../../prisma.config.ts), [migrations ativas](../../prisma/migrations/) e [histórico legado](../../prisma/migrations-legacy/)
- [Autenticação](../../src/auth.ts), [ator/autorização](../../src/lib/auth/get-authenticated-user.ts), [Server Actions de exemplo](../../src/features/example-item/example-item.actions.ts), [repository de exemplo](../../src/features/example-item/example-item.repository.ts)
- [Alvos de banco](../../src/lib/db/database-target.ts), [erros de Server Actions](../../src/lib/observability/server-action.ts), [CI](../../.github/workflows/ci.yml), [Compose](../../compose.yaml)
- [README](../../README.md), [guia do starter](../software-starter.md), [Project Charter](../product/01-project-charter.md), [PRD do MVP](../product/04-mvp-catalogo.md), [fundamentos técnicos](technical-foundations.md), [documentos arquivados](../archive/README.md)
