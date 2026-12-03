# ADR 0002 — Identidade, propriedade e moderação

**Status:** proposta técnica; decisões de produto indicadas abaixo já foram
expressas pelo responsável, implementação e detalhes restantes pendem de aprovação.
**Data:** 2026-12-02

## Contexto

O starter contém somente ADMIN, sessão NextAuth JWT e verificação do ator no
banco. Não contém Tenant nem entidades de produto. O MVP requer organizadores
autenticados desde I01 e controle dos próprios passeios. Propriedade de domínio
não é tenancy nem implica SaaS.

## Direcionamentos decididos

- ADMIN administra globalmente organizações e contas e modera passeios.
- ORGANIZER administra somente seus recursos. Passeios derivam propriedade de
  `Trip.itinerary.organizerId`; nunca confiar no vínculo enviado pelo cliente.
- Exposição pública de uma publicação requer aprovação prévia do ADMIN. O
  organizador pode preparar, submeter, corrigir e despublicar, não aprovar.
- ADMIN pode bloquear ou desbloquear organização e passeio. O bloqueio oculta o
  conteúdo em todas as superfícies públicas e prevalece sobre publicação.
  Após desbloqueio, oferta previamente aprovada retorna apenas se ainda elegível.
- Usuário inativo, ou ORGANIZER de organização inativa, não executa operações
  protegidas, inclusive com JWT anterior. Verificar no banco na consulta já feita
  ao ator, também buscando o estado da organização.
- Caminhantes não têm conta. Não reintroduzir Tenant.

## Propostas de engenharia para ratificar

- Cada ORGANIZER pertence a exatamente uma organização; ADMIN tem vínculo nulo.
  O ADMIN provisiona contas por convite seguro, sem cadastro público ou default
  ADMIN para contas novas. Garantir último ADMIN ativo e auditar mudanças.
- Usar controles distintos de atividade para usuário, organização e passeio.
  Proibir mudança de papel, vínculo e bloqueio por ORGANIZER.
- Manter aprovação vinculada à versão revisada. Proposta conservadora: edição
  relevante ou mudança de roteiro que afete a oferta revoga a aprovação e oculta
  a versão publicada atomicamente até nova revisão; detalhes e campos que
  invalidam a aprovação precisam de ratificação. Não permitir exposição de
  conteúdo editado sob aprovação antiga.
- Para evitar que JWTs antigos revivam ao reativar uma conta, avaliar versão de
  sessão conferida no banco e incrementada na desativação ou mudança crítica.
  A migração precisa tratar sessões existentes sem conceder acesso indevido.
  Expiração, logout global, convite, primeiro acesso e recuperação de credenciais
  permanecem a especificar; não armazenar credenciais em logs.
- Fazer leitura e mutação sob autorização consistente, com condições no banco,
  transação ou bloqueio quando houver corrida com mudança de proprietário,
  atividade ou aprovação. Uso de cache exige invalidação segura e não substitui
  a fonte atual de autorização.
- Registrar aprovação, rejeição, despublicação, bloqueios e alterações de
  identidade em auditoria minimizada. Motivo e resultado demandam contrato
  explícito: o `AuditLog` atual não oferece campos dedicados para ambos.

## Alternativas e consequências

Publicação direta pelo organizador foi descartada por decisão de produto.
Validação apenas em JWT ou UI deixa acesso indevido após inativação e foi
rejeitada. A consulta atualizada de usuário/organização adiciona custo de banco,
mas permite bloqueio imediato; medir antes de adicionar cache.

É necessária uma representação persistente de aprovação ligada ao conteúdo
aprovado, além dos três estados de publicação, realização e vagas. O schema e a
migração ainda não foram alterados. Falhas e acessos cruzados exigem testes
independentes de interface e de sessão. Não há ADR anterior de retirada de
Tenant no repositório; o histórico está no
[diagnóstico](../engineering/starter-assessment.md).
