# Instruções para agentes de código

- Mantenha funcionalidades em `src/features/<feature>/`; use
  `src/features/organizer/` como referência do fluxo Interface → Action →
  Service → Repository → Prisma. Services concentram regras e autorização sem
  dependência direta de Next.js; reutilize os componentes existentes.
- Autorização deve ser verificada no servidor, não só na UI. O produto exige
  que organizadores acessem apenas seus recursos; isso não implica tenancy.
  Não reintroduza Tenant sem decisão explícita.
- Nunca conecte comandos locais ao banco do sistema original ou de produção.
  Use scripts pnpm com validação explícita de ambiente e destino.
- Não execute resets destrutivos nem aplique migrations legadas. Migrations
  ativas ficam em `prisma/migrations/`; o histórico antigo está arquivado.
- Valide alterações com `pnpm lint`, `pnpm format:check`,
  `pnpm typecheck`, testes relevantes e build quando pertinente. Revise código gerado por IA/Plop e
  nunca submeta segredos ou dados pessoais.
- Consulte [CONTRIBUTING](../CONTRIBUTING.md) e o
  [guia do starter](../docs/software-starter.md) para fluxos e convenções.
- Para trabalho de produto, consulte o [Project Charter](../docs/product/01-project-charter.md)
  e o [PRD do MVP](../docs/product/04-mvp-catalogo.md); ambos são propostas
  ainda sujeitas a validação e aprovação. Não inferir SaaS ou multi-tenancy
  apenas pelo modelo do starter; confirmar a decisão de produto. Use os
  [fundamentos técnicos](../docs/engineering/technical-foundations.md) como
  direcionadores provisórios e o
  [diagnóstico do starter](../docs/engineering/starter-assessment.md) para
  fatos verificados sobre a base.
- Consulte a [especificação I01](../docs/engineering/increment-01-spec.md)
  e o [plano proposto](../docs/engineering/i01-implementation-plan.md); o
  conteúdo proposto não significa que o schema ou o produto já foram alterados.
