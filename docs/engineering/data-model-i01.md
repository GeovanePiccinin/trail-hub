# Trekking Hub — Modelo lógico I01 (v0.2)

Status: proposta técnica para ratificação. Atualiza e substitui a v0.1 do modelo I01. A decisão de produto de 02/12/2026 inclui administração pelo organizador desde o início; o PRD foi sincronizado na versão 0.2. Preserva roteiro obrigatório, cadastro manual e retirada do Tenant. Não substitui o PRD completo.

**Atualização de decisão (02/12/2026):** o organizador envia o passeio para
revisão; a publicação exige aprovação prévia do ADMIN. Publicação direta sem
aprovação descrita na versão recebida foi descartada. Após desbloqueio, uma
oferta já aprovada volta a ser elegível somente se cumprir todas as demais
condições. Datas civis `DATE`, valores decimais, preço desconhecido `null` e
rascunho inicial são direcionamentos aceitos; detalhes de precisão e do
armazenamento de aprovação foram utilizados na primeira fatia aprovada. A
migration incremental foi aplicada nos bancos locais de teste e desenvolvimento.
A F01 implementa atividade e revogação de sessões de organizações; regras de
aprovação de ofertas e propriedade ainda não estão implementadas na aplicação.

## ER

```mermaid
erDiagram
    ORGANIZER o|--o{ USER : vincula
    ORGANIZER ||--o{ ITINERARY : oferece
    ITINERARY ||--o{ TRIP : realiza
    USER {
        string id PK
        string email UK
        enum role
        string organizerId FK "opcional para ADMIN; obrigatório para ORGANIZER"
        boolean isActive
    }
    ORGANIZER {
        string id PK
        string name
        boolean isActive
        string slug UK
        string description
        string whatsapp
        string instagramUrl
        string websiteUrl
        datetime createdAt
        datetime updatedAt
    }
    ITINERARY {
        string id PK
        string organizerId FK
        string title
        string description
        string mainDestination
        string additionalDestinations
        string activityType
        enum difficulty
        string difficultyOriginal
        decimal distanceKm
        int elevationGainM
        datetime createdAt
        datetime updatedAt
    }
    TRIP {
        string id PK
        string itineraryId FK
        boolean isActive
        string slug UK
        date startDate
        date endDate
        datetime departureAt
        datetime returnAt
        enum format
        decimal basePrice
        string priceDetails
        string paymentConditions
        string includedItems
        string excludedItems
        string logisticsDetails
        string sourceReference
        string sourceUrl
        datetime lastVerifiedAt
        enum publicationStatus
        enum occurrenceStatus
        enum availabilityStatus
        int remainingSpots
        datetime availabilityUpdatedAt
        datetime createdAt
        datetime updatedAt
    }
```

## Dicionário lógico

Convenções: R = obrigatório no registro; O = opcional; P = obrigatório para publicação, podendo ser ausente no rascunho. IDs seguem o padrão existente do starter. Datas civis não representam instantes; horários logísticos e de auditoria representam instantes. Nomes e tipos físicos devem ser reconciliados com o schema atual.

| Entidade  | Campo                              | Tipo lógico           | Obrigatoriedade / regra                                                                                                                           |
| --------- | ---------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| User      | id, email                          | identidade existente  | R; preservar modelo de autenticação atual e unicidade de email                                                                                    |
| User      | role                               | enum                  | R; ADMIN ou ORGANIZER                                                                                                                             |
| User      | organizerId                        | identificador         | O fisicamente; obrigatório para ORGANIZER, nulo para ADMIN                                                                                        |
| User      | isActive                           | booleano              | R; preservar ou adaptar campo equivalente existente; bloqueio de acesso                                                                           |
| Organizer | isActive                           | booleano              | R; controle exclusivo do ADMIN; default false para novos registros                                                                                |
| Trip      | isActive                           | booleano              | R; default true; bloqueio exclusivo do ADMIN, independente da publicação                                                                          |
| Organizer | id                                 | identificador         | R, estável                                                                                                                                        |
| Organizer | name                               | texto                 | R, não vazio                                                                                                                                      |
| Organizer | slug                               | texto                 | R, único e estável                                                                                                                                |
| Organizer | description                        | texto                 | O                                                                                                                                                 |
| Organizer | whatsapp, instagramUrl, websiteUrl | texto                 | O individualmente; pelo menos um canal válido e autorizado de atendimento para publicação; perfil/site não é necessariamente canal de atendimento |
| Organizer | createdAt, updatedAt               | instante              | R                                                                                                                                                 |
| Itinerary | id, organizerId                    | identificador         | R; pertence a um organizador                                                                                                                      |
| Itinerary | title                              | texto                 | R                                                                                                                                                 |
| Itinerary | description                        | texto                 | O                                                                                                                                                 |
| Itinerary | mainDestination                    | texto                 | P                                                                                                                                                 |
| Itinerary | additionalDestinations             | lista de textos       | O, evitar catálogo geográfico separado                                                                                                            |
| Itinerary | activityType                       | texto                 | O; modalidade, não formato                                                                                                                        |
| Itinerary | difficulty                         | enum                  | R, default UNCLASSIFIED                                                                                                                           |
| Itinerary | difficultyOriginal                 | texto                 | O; preservar descrição original                                                                                                                   |
| Itinerary | distanceKm                         | decimal               | O, não negativo                                                                                                                                   |
| Itinerary | elevationGainM                     | inteiro               | O, não negativo, ganho de elevação e não altitude                                                                                                 |
| Itinerary | createdAt, updatedAt               | instante              | R                                                                                                                                                 |
| Trip      | id, itineraryId                    | identificador         | R; roteiro obrigatório                                                                                                                            |
| Trip      | slug                               | texto                 | R, único e estável; URL compartilhável                                                                                                            |
| Trip      | startDate, endDate                 | data civil            | P; fim >= início                                                                                                                                  |
| Trip      | departureAt, returnAt              | instante              | O; cronologia coerente com as datas civis                                                                                                         |
| Trip      | format                             | enum                  | P; DAY_TRIP ou MULTI_DAY                                                                                                                          |
| Trip      | basePrice                          | decimal monetário BRL | O; >= 0, nulo significa desconhecido, nunca substituir por zero                                                                                   |
| Trip      | priceDetails                       | texto                 | O; opções, acomodação e lotes informados; não inventar valor vigente                                                                              |
| Trip      | paymentConditions                  | texto                 | O                                                                                                                                                 |
| Trip      | includedItems, excludedItems       | texto                 | O                                                                                                                                                 |
| Trip      | logisticsDetails                   | texto                 | O; embarques, hospedagem e observações específicas                                                                                                |
| Trip      | sourceReference, sourceUrl         | texto                 | O; internos por padrão, sem publicação automática                                                                                                 |
| Trip      | lastVerifiedAt                     | instante              | O; referência à última conferência                                                                                                                |
| Trip      | publicationStatus                  | enum                  | R; DRAFT por padrão                                                                                                                               |
| Trip      | occurrenceStatus                   | enum                  | R; SCHEDULED por padrão                                                                                                                           |
| Trip      | availabilityStatus                 | enum                  | R; UNKNOWN por padrão                                                                                                                             |
| Trip      | remainingSpots                     | inteiro               | O, >= 0; informação declarada, não estoque                                                                                                        |
| Trip      | availabilityUpdatedAt              | instante              | O; instante conhecido da informação                                                                                                               |
| Trip      | createdAt, updatedAt               | instante              | R                                                                                                                                                 |

## Estados

- PublicationStatus: DRAFT, PUBLISHED, UNPUBLISHED.
- Estado e evidência de revisão/aprovação: representação física ainda a definir;
  não presumir que `PUBLISHED` sozinho prove aprovação de uma versão.
- OccurrenceStatus: SCHEDULED, CANCELLED, FINISHED.
- AvailabilityStatus: UNKNOWN, AVAILABLE, LAST_SPOTS, SOLD_OUT.
- Difficulty: UNCLASSIFIED, EASY, MODERATE, HARD.
- TripFormat: DAY_TRIP, MULTI_DAY.

Publicação não cria anúncio nem outra entidade. O catálogo e a agenda individual consultam a mesma base. Elegibilidade ativa: organizador ativo, passeio ativo, publicado, programado, partida futura (ou início quando partida desconhecida), não esgotado. Bloqueio administrativo prevalece também em páginas individuais, agendas, busca, metadados e links diretos. UNKNOWN não equivale a vagas garantidas. Rascunhos/despublicados não devem expor dados públicos. Política de páginas históricas será ratificada.

## Invariantes e decisões de aplicação

- Toda publicação requer aprovação prévia do ADMIN, autorização de divulgação, organizador/canal verificado e dados essenciais. Não inferir informações faltantes.
- Datas civis inclusivas e interpretação no fuso America/Sao_Paulo. Proposta PRD: filtro contém integralmente o período, usando partida/retorno quando conhecidos. Ratificar limites de horário desconhecido na especificação I01.
- Preço de referência deve ser o menor valor anunciado aplicável e conhecido; preço desconhecido fica fora de filtro monetário estrito. Não presumir vigência de lote nem inclusão de extras. Ordenar desconhecidos ao final.
- Duração pode ser calculada a partir das datas civis (dias inclusivos), sem confundir com duração logística; ratificar regra na especificação.
- Roteiro é específico de um organizador; dois organizadores que oferecem a mesma travessia podem ter roteiros distintos. Não tornar título único globalmente.
- Não alterar o organizador de um roteiro com passeios associados silenciosamente. Alterações materiais em roteiros com passeios publicados/históricos devem gerar novo roteiro ou passar por revisão explícita dos passeios afetados. Proposta inicial: novo roteiro para preservar a descrição histórica; versionamento sofisticado fora de I01.
- Datas, preço, disponibilidade e condições comerciais são próprios do passeio. Se distância, dificuldade ou destino mudarem substancialmente em uma edição, cadastrar roteiro distinto inicialmente.
- Não impor unicidade por roteiro + data: podem existir saídas distintas no mesmo dia. Deduplicação manual nesta etapa.
- Evitar exclusão em cascata de registros com histórico; preferir restrição de exclusão e despublicação. Revisar integridade referencial no schema.
- Canal público e origem privada são conceitos distintos; não retornar sourceReference/sourceUrl ao público.
- Preservar User, AuditLog e RateLimitBucket se presentes no código atualizado; não reintroduzir Tenant. Caminhantes anônimos; ADMIN global e ORGANIZER restrito à organização vinculada. Cadastro administrativo de contas, sem autorregistro público. Não criar Tenant nem duplicar organizerId em Trip.

## Identidade, autorização e moderação (novo)

- Um organizador tem 0..N usuários; um ORGANIZER tem exatamente um organizador; ADMIN tem organizerId nulo. Role e vínculo só podem ser alterados por ADMIN em operações explícitas; impedir desativação/rebaixamento do último administrador ativo. Não usar default ADMIN para novas contas.
- ADMIN cadastra e ativa/inativa organizadores e usuários, provisiona credenciais por mecanismo seguro do starter (não registrar senha em logs, usar hash, exigir troca inicial ou fluxo de convite/reset seguro conforme proposta aprovada). Sem cadastro público. Preservar dados, usuários e sessões existentes conforme migration validada.
- ORGANIZER ativo com organização ativa pode ler e alterar apenas seu perfil comercial, roteiros e passeios; pode submeter passeio para aprovação, mas não publicá-lo sem aprovação prévia do ADMIN. ADMIN pode fazer essas operações globalmente.
- ORGANIZER não altera role, organizerId, isActive do organizador, isActive de usuários ou de passeios; não cria usuários. Usar schemas de entrada específicos por operação, rejeitar campos privilegiados e derivar identidade/propriedade no servidor. Proibir transferência de roteiro/passeio entre organizações e alteração de vínculo de roteiro de passeio existente nesta fase; alterações excepcionais exigem tarefa administrativa específica.
- Consultar ator e papel atuais no banco para operações protegidas; rejeitar conta inativa e ORGANIZER com organização inativa, inclusive sessão JWT emitida anteriormente. Revogação/expiração de sessão e reativação de conta devem ser explicitadas pelo agente. Nunca confiar exclusivamente em claims antigas, IDs fornecidos pelo cliente ou no middleware de páginas.
- Escopo de passeio deriva de Trip.itinerary.organizerId; consultas, updates e operações por ID/slug devem aplicar propriedade no servidor, incluindo operações diretas e listagens. ADMIN global não significa acesso público. Garantir autorização e mutação de forma consistente (condições no banco/transação quando necessário) contra concorrência e troca de IDs.
- Bloquear organizador retira todas suas ofertas e agenda pública, impede operações autenticadas de seus usuários; não altera status dos passeios nem exclui registros. Bloquear passeio oculta apenas aquele passeio, sem mudar estados de publicação/realização/vagas. ORGANIZER pode editar/despublicar um passeio bloqueado para correção, mas não desbloqueá-lo nem publicá-lo enquanto bloqueado. ADMIN desbloqueia explicitamente.
- Reativar organizador/passeio restaura elegibilidade apenas se todas as demais condições forem atendidas, incluindo aprovação válida; ofertas previamente publicadas podem voltar automaticamente. Não expor registros bloqueados por URL direta ou cache; invalidar dados públicos pertinentes, inclusive ao mudar estados ancestrais. Responder 404 genérico para recurso público oculto.
- Registrar ações de provisionamento, alteração de vínculo/papel, bloqueio/desbloqueio, publicação/despublicação e alterações relevantes via mecanismo AuditLog existente; ator, alvo, instante, resultado e motivo de moderação quando informado. Não inventar colunas antes de inspecionar schema; não registrar senhas, tokens ou conteúdo privado desnecessário.
- Política de exclusão inicial: sem exclusão física de organizadores, roteiros, passeios ou usuários pela UI; inativação/despublicação preservam histórico. Chaves estrangeiras com restrição de exclusão; não cascade destrutivo.
- Campos públicos devem ser allowlist explícita; não expor hash, email de login, IDs de sessão, origem privada ou dados administrativos. Canal de atendimento público não equivale ao email de login.
- User.isActive e Organizer.isActive são controles distintos: desativar um usuário não desativa a organização nem suas ofertas. ADMIN inativo não acessa administração. Trip.isActive não equivale a disponibilidade nem à publicação.

### Casos mínimos de teste de autorização

ADMIN acessa todos os recursos; ORGANIZER A acessa somente seus recursos; ORGANIZER B não lê área privada nem altera recursos de A por ID, slug, formulário, Server Action ou requisição direta; tentativa de forjar organizerId, role ou isActive é rejeitada; visitante não altera recursos; sessão antiga de conta/organização inativa perde acesso; organizador bloqueado não publica; bloqueio de passeio/organizador remove todas as superfícies públicas e invalida cache; desbloqueio não torna rascunho/cancelado/esgotado/passado disponível; usuário desativado não modifica dados; organização ativa com conta desativada continua elegível publicamente; testes de proteção do último ADMIN e integridade dos relacionamentos.

## Fora do schema de domínio I01

SourcePublication, Source, ImportBatch, ImportItem, PriceOption, PriceBatch, Destination, PickupPoint, ContactChannel e TripMedia como entidades próprias ficam adiadas. O modelo conceitual não exige suas tabelas agora. Importação CSV e múltiplas origens continuam no escopo do MVP completo (I03), salvo mudança formal do PRD. Métricas I01 continuam previstas; não criar tabela de eventos sem decisão sobre ferramenta e contrato.

## Instruções ao agente

1. Leia o PRD, technical-foundations, diagnóstico e schema/migrations atuais. Confirme ausência de Tenant e baseline de qualidade; não presuma que o refactoring passou nos testes.
2. Compare este modelo com o código e a especificação I01. Liste divergências e questões pendentes; proponha schema e estratégia de migration antes de aplicar. Não criar telas nem importar dados reais.
3. Preserve padrões existentes de ID, nomes, ambiente e geração Prisma quando adequados. Sugestões físicas: PostgreSQL DATE para datas civis, tipo temporal com semântica de instante para horários, Decimal com precisão explícita para moeda; índices para FK e consultas de catálogo, justificados pelo acesso previsto. Defina restrições de integridade e testes; Zod/serviço para invariantes que dependem de múltiplos campos ou entidades.
4. Não reescrever migrations aplicadas, executar reset, aplicar migrations legadas ou acessar produção. Após aprovação explícita, criar migration incremental e executar somente no banco local autorizado, verificando destino antes da operação.
5. Registrar diff, comandos e resultados de Prisma validate, geração de cliente, typecheck, lint, testes e build, incluindo verificações não executadas. Não declarar sucesso sem evidência.

## Pendências para aprovação

A inclusão de organizadores autenticados, aprovação prévia pelo ADMIN e retorno condicionado após desbloqueio são decisões do usuário. A primeira fatia do schema foi implementada; invalidação da aprovação após alterações, provisionamento por convite, política de sessão, canal de contato, histórico e instrumentação ainda exigem definição e implementação.
