# Constituição Trekking Hub

## Princípios fundamentais

### I. Arquitetura por feature

Novas funcionalidades devem permanecer em `src/features/<feature>/`, com o
fluxo Interface → Action → Service → Repository → Prisma. Actions integram o
Next.js; Services concentram regras de negócio e autorização sem dependência
direta do Next.js; Repositories concentram persistência. Não criar API ou
abstrações apenas para antecipar uma possível extração de backend.

### II. Segurança no servidor

Autenticação e autorização devem ser verificadas no servidor, inclusive para
chamadas diretas. Verificar atividade e propriedade conforme o domínio; nunca
depender somente da interface ou de claims antigas. Não reintroduzir tenancy
sem decisão explícita. Não expor segredos ou dados pessoais em código e logs.

### III. Reutilização e simplicidade

Reutilizar componentes, padrões e mecanismos existentes quando adequados.
Manter contratos claros e erros explícitos; adicionar dependências e
abstrações somente quando necessárias. Evitar refatorações fora do escopo.

### IV. Qualidade verificável

Cobrir comportamento novo, regras de negócio, autorização e falhas com testes
relevantes. Antes da entrega de código, executar `pnpm lint`,
`pnpm format:check`, `pnpm typecheck` e testes pertinentes; registrar
resultados reais e impedimentos, sem ocultar falhas preexistentes. Executar
também `pnpm build` quando pertinente à alteração.

### V. Desenvolvimento incremental e SDD

Entregar incrementos pequenos e verificáveis, usando Spec Kit e seus templates
de forma pragmática. Reutilizar decisões e documentação existentes; criar apenas
artefatos necessários, economizando tokens sem reduzir segurança ou qualidade.

## Restrições técnicas

- Usar scripts locais que validem ambiente e destino do banco. Não conectar ao
  sistema original ou à produção em comandos locais.
- Não executar resets destrutivos nem aplicar migrations legadas. Não alterar
  migrations já aplicadas; revisar migrations novas e obter autorização antes
  de aplicá-las a cada ambiente.
- A extração futura para NestJS é uma possibilidade, não uma decisão de criar
  backend separado agora.

## Fluxo de desenvolvimento

- Consultar os artefatos de produto e engenharia aplicáveis e os padrões do
  projeto antes de definir ou implementar uma feature.
- Resolver ambiguidades relevantes com revisão humana; registrar decisões,
  limitações e dependências futuras sem apresentá-las como implementadas.
- Revisar código gerado e preservar observabilidade, auditoria e tratamento
  seguro de erros conforme o domínio.

## Governança

Esta constituição orienta novas alterações; não exige refatoração retroativa
fora do escopo. Mudanças de princípios exigem proposta documentada e aprovação
humana. Usar SemVer: mudanças incompatíveis incrementam MAJOR, acréscimos
incrementam MINOR e esclarecimentos sem mudança de regra incrementam PATCH.
Cada revisão de feature deve verificar conformidade e registrar exceções e
aprovações. As instruções operacionais estão em `.github/copilot-instructions.md`.

**Version**: 1.0.0 | **Ratified**: 2026-12-02 | **Last Amended**: 2026-12-02
