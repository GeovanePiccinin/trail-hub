# Software Starter

Base full-stack reutilizável para iniciar aplicações web e evoluí-las de forma
incremental. Inclui autenticação, autorização administrativa,
persistência PostgreSQL, tratamento de erros, observabilidade e uma feature CRUD
de referência. Não implementa um domínio de produto específico.

## Início rápido

Requisitos: Git, Docker Desktop com Compose, Node.js 22 e pnpm.

```bash
git clone <URL-do-repositorio>
cd <pasta-do-repositorio>
pnpm install
pnpm run setup
pnpm dev
```

O setup cria os arquivos locais de ambiente sem sobrescrever arquivos já
existentes, inicia PostgreSQL 16 no Docker Compose, aplica a migration inicial
e carrega um administrador e um item de exemplo. A aplicação Next.js roda no
host via pnpm. Abra <http://localhost:3000>.

O acesso local inicial usa `admin@example.com` e `admin123`, definidos nos
arquivos de exemplo. Para personalizar, altere `DEMO_ADMIN_EMAIL`,
`DEMO_ADMIN_PASSWORD` e `AUTH_SECRET` em `.env.development` e rode
`pnpm db:seed`. Os valores do exemplo são somente para desenvolvimento local;
nunca os use em produção.

No PowerShell do Windows, use `pnpm.cmd` se a política de execução bloquear
`pnpm.ps1`.

Para executar a suíte de testes uma vez:

```bash
pnpm test
```

## Documentação

- [Guia do Software Starter](./docs/software-starter.md): propósito, autenticação,
  arquitetura, recursos não funcionais e onboarding.
- [Ambientes e banco de dados](./docs/database-environments.md): comandos,
  isolamento, migrations e CI.
- [Tratamento de erros e observabilidade](./docs/observability.md): logs,
  Sentry e privacidade.
- [Auditoria e rate limit](./docs/audit-and-rate-limiting.md): eventos e limites
  aplicados.
- [Contribuição](./CONTRIBUTING.md): branches, commits, revisão e validação.
- [Desenvolvimento com IA](./docs/ai-assisted-development.md): uso responsável
  de ferramentas de IA.
- [Project Charter do Trekking Hub](./docs/product/01-project-charter.md) e
  [PRD do MVP Catálogo](./docs/product/04-mvp-catalogo.md): contexto e escopo
  proposto do produto.
- [Fundamentos técnicos](./docs/engineering/technical-foundations.md) e
  [diagnóstico do starter](./docs/engineering/starter-assessment.md):
  direcionadores e análise da base.
- [Especificação I01](./docs/engineering/increment-01-spec.md),
  [modelo lógico](./docs/engineering/data-model-i01.md) e
  [plano de implementação](./docs/engineering/i01-implementation-plan.md):
  proposta de catálogo e gestão por organizadores; o catálogo operacional
  permanece futuro.
- [F01 — gerenciamento de organizadores](./specs/F01-organizer-management/spec.md):
  cadastro e situação das organizações pelo ADMIN.
- [F02 — contas de organizadores](./specs/004-account-management/spec.md):
  provisionamento, links de primeiro acesso e recuperação pelo ADMIN.

## Stack

Next.js, React, TypeScript, NextAuth, Prisma ORM, PostgreSQL, TanStack Query e
Table, React Hook Form, Zod, Tailwind CSS, Vitest, ESLint, Pino e Sentry
opcional. O schema já inclui o modelo I01, e a migration correspondente foi
aplicada nos bancos locais de teste e desenvolvimento; a aprovação de ofertas
ainda não está implementada.
A feature de exemplo é própria do starter; migrations de um projeto anterior
foram arquivadas e não integram o caminho ativo.
