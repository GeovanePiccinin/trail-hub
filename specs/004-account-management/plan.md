# Plano — F02 Gerenciamento de contas de organizadores

**Branch:** `feature/f02-account-management` | **Data:** 2026-12-03  
**Status:** aprovado para implementação | **Entrada:** [spec.md](spec.md)

## Contexto técnico e verificações da constituição

- Next.js, TypeScript, PostgreSQL, Prisma, Zod, NextAuth com JWT e Argon2;
  testes com Vitest e componentes de interface existentes.
- Preservar `Interface → Action → Service → Repository → Prisma`, com regras e
  autorização no Service sem importação de Next.js; sem API REST ou tenancy.
- Validar autorização no servidor; reutilizar os componentes da F01, auditoria,
  observabilidade e controle de frequência existentes quando adequados.
- Nenhum código, schema, dependência ou banco é alterado durante o planejamento.
  Migration nova exige revisão e autorização específica para cada ambiente.
- Este plano é proposto, não uma afirmação de implementação. F01 ainda depende
  de validação manual e de acessibilidade.

## Código existente

- `User` já possui nome, e-mail único sensível a caixa, senha obrigatória,
  papel, situação e vínculo opcional; não possui versão de sessão individual
  nem estrutura de links. `Organizer.sessionVersion` revoga sessões pela
  organização, mas a reativação individual pode restaurar JWTs antigos.
- `src/auth.ts` usa Argon2 e consulta o banco; `session-policy.ts` e
  `get-authenticated-user.ts` conferem estados e versão da organização. O
  login atual espera senha não nula. Usuários ADMIN existentes devem continuar
  funcionando; a implantação precisa invalidar com segurança sessões ORGANIZER
  anteriores sem exigir claims novas de ADMIN.
- `src/features/organizer/` oferece referência de contratos, validação,
  autorização, transações, testes e interface; `writeAuditLog` aceita transação.
  Limites para novas actions e pontos públicos devem ser verificados
  explicitamente: o rate limit atual não cobre automaticamente o uso de links.

## Fluxo e contratos propostos

- `src/features/organizer-account/` concentra schema, consultas, actions,
  service, repository, interface e testes. ADMIN acessa rota administrativa;
  uma rota pública específica recebe o link e permite definir a senha.
- Entrada administrativa: nome, e-mail e ID da organização no cadastro; edição
  aceita ID, nome e e-mail, sem papel, vínculo ou situação. Mudança de estado e
  emissão de link são operações próprias, autorizadas e auditadas. Respostas de
  listagem/detalhe não expõem senha, token ou versões de sessão.
- Emissão gera segredo criptograficamente aleatório, usa URL de origem confiável
  configurada no servidor e apresenta o link completo uma única vez ao ADMIN.
  Uma nova emissão invalida todos os links anteriores da conta, inclusive de
  outro propósito. O sistema não envia e-mails e não registra o link.
- O formulário público recebe link e senha; não autentica automaticamente.
  Verificar senha com mínimo de 12 caracteres e recusar links inválidos,
  vencidos, usados ou de conta inativa. Uma organização inativa não impede
  definição de senha, mas impede login e operações protegidas.
- Mudança efetiva do e-mail invalida links, limpa a credencial e incrementa a
  versão individual; o ADMIN emite novo link. Inativação invalida links e
  incrementa a versão somente na transição ativa → inativa. Redefinição de
  senha também incrementa a versão. As mudanças e auditoria são atômicas.
  A invalidação dos links na inativação foi aprovada.

## Dados, sessão e concorrência

- Propor `User.passwordHash` anulável, `User.sessionVersion` com default 0 e
  tabela de links com conta, hash único, propósito, expiração e consumo ou
  invalidação. Gerar token com entropia suficiente e guardar apenas hash;
  nenhuma senha ou token real em auditoria, erro, telemetria, URL de terceiros
  ou arquivos de teste. A definição detalhada da migration será revisada antes de
  qualquer aplicação, inclusive alterações de nulabilidade e índices.
- Transações e locks ou condições equivalentes devem serializar emissão,
  consumo, mudança de e-mail e inativação da mesma conta. Em consumo, conferir
  e marcar o link válido uma vez, atualizar senha e versão e registrar
  auditoria na mesma transação. Falha de auditoria reverte tudo.
- Login, callback JWT, endpoint de sessão e consulta do ator validam atividade,
  vínculo, versão da organização e versão individual. Sessão ORGANIZER antiga
  sem versão individual é recusada; ADMIN existente continua funcionando.
  Login vincula a versão à mesma leitura da credencial verificada, para que
  senha anterior não produza sessão válida após redefinição concorrente. Testar
  corridas entre login, bloqueio, alteração e consumo do link.
- **Proposta para e-mail:** normalizar espaços externos e caixa para novas
  entradas; garantir unicidade equivalente no banco, inclusive concorrência,
  e alinhar o login. Antes de qualquer migration, verificar duplicatas
  equivalentes e impacto em usuários existentes. Em caso de conflito, parar e
  solicitar decisão humana, sem alterar dados silenciosamente.
- Não confiar em origem fornecida pelo cliente ou cabeçalhos não confiáveis.
  Revisar rate limit para emissão e endpoint público, sem usar o token bruto
  como chave de observabilidade; evitar cache e envio de `Referer` a terceiros.
  Definir e testar limites e infraestrutura de proxy antes da implementação.

## Testes e arquivos previstos

- Schemas, service e actions: entradas inválidas, e-mail duplicado e
  normalizado, papel ou vínculo forjados, autorização direta e falhas.
- Integração: consistência transacional e rollback, emissão substitutiva,
  expiração, uso único concorrente, bloqueio e alteração de e-mail concorrentes,
  ausência de credenciais em auditoria e preservação de dados existentes.
- Autenticação real: primeiro acesso, recuperação, troca de e-mail, bloqueio e
  reativação; organização inativa; ADMIN preservado; sessão ORGANIZER legada,
  endpoint de sessão e corridas de login. Usar banco local de teste validado e
  dados sintéticos; nunca seed, reset ou produção sem autorização.
- UI: listagem, formulário, cópia, confirmação, erro e vazio; revisão manual de
  teclado e acessibilidade. Executar `pnpm lint`, `pnpm format:check`,
  `pnpm typecheck`, testes pertinentes e `pnpm build`, registrando falhas reais.
- Arquivos previstos: `src/features/organizer-account/`, rota administrativa
  em `src/app/(dashboard)/`, rota pública em `src/app/`, navegação,
  `src/auth.ts`, `src/lib/auth/`, `src/types/next-auth.d.ts`,
  `src/lib/rate-limit/`, `prisma/schema.prisma`, migration nova e testes.

## Decisões e implantação

As regras, o plano e a invalidação de links no bloqueio foram aprovados.
A normalização e a estratégia de implantação de e-mails foram aprovadas,
condicionadas à verificação de conflitos. A migration foi autorizada para os
bancos locais de teste e desenvolvimento, não para outros destinos. O workflow
usa os templates de forma enxuta; pesquisa, contratos e modelo separados não
são necessários para este incremento.
