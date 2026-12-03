# Especificação proposta — I01 catálogo e gestão mínima

**Status:** proposta de implementação; decisões ratificadas e pendências
constam do [PRD](../product/04-mvp-catalogo.md) e
[ADR 0002](../adr/0002-identity-and-authorization.md). A F01 administrativa
implementa o gerenciamento de organizações e a verificação de atividade e
sessão; contas de organizadores, autorização por propriedade, revisão e
catálogo operacional continuam pendentes.

## Escopo e dependências

I01a e I01b compõem o primeiro incremento, sem substituir o MVP completo.
O [modelo lógico](data-model-i01.md) e o
[plano](i01-implementation-plan.md) especificam dados e alterações propostas.
I02 fornece agenda individual; I03, importação CSV e múltiplas origens; I04,
piloto e conclusão das métricas. Não implementar contas de caminhantes,
reservas, pagamentos, extração automatizada ou entidades de importação em I01.

### I01a — catálogo

- Modelo base de organizador, roteiro e passeio, com dados sintéticos ou
  revisados e autorizados, sempre sem expor origens privadas.
- Catálogo público sem login: busca, filtros combinados, ordenação, detalhes,
  contato externo correto e estados vazio/erro. Preço desconhecido é `null`,
  fica fora do filtro monetário estrito e não implica gratuidade.
- Mostrar apenas ofertas de organização e passeio ativos, aprovadas,
  publicadas, programadas, futuras e não esgotadas. Bloqueio prevalece em
  listagem, detalhes, URLs, metadados e cache; recurso oculto responde 404.
- Publicação exige dados essenciais, revisão e canal de atendimento válido e
  autorizado. Datas civis inclusivas usam `America/Sao_Paulo`; critérios de
  fronteira para horários desconhecidos e páginas históricas ainda pendem.
- Prever eventos US40–43 do PRD e contrato de privacidade; implementação por
  ferramenta apropriada, sem impor tabela de analytics. Contato não é reserva.

### I01b — administração mínima

- ADMIN provisiona e ativa/inativa contas e organizadores; provisionamento
  seguro, sem autorregistro ou default ADMIN. ORGANIZER acessa apenas perfil,
  roteiros e passeios próprios. Papel, vínculo e bloqueios são exclusivos do
  ADMIN; não excluir fisicamente entidades de domínio pela UI.
- ORGANIZER cria rascunho, edita, submete para revisão e pode despublicar. ADMIN
  identifica submissões pendentes, revisa e aprova previamente toda exposição.
  ORGANIZER pode editar ou despublicar um passeio bloqueado, mas não publicá-lo.
  A transição após rejeição e a
  política de edição posterior à aprovação precisam de ratificação; até lá
  nenhuma mudança de conteúdo deve ser exposta sob aprovação antiga.
- ADMIN bloqueia/desbloqueia organização ou passeio. Usuário desativado não
  modifica dados; organização desativada oculta suas ofertas e bloqueia os seus
  ORGANIZERs. Desbloqueio restaura somente oferta aprovada e ainda elegível,
  sem alterar estados comerciais ou de publicação.
- A validação do ator e de sua organização é server-side e reflete o banco; não
  confiar em claims antigas do JWT, formulário ou middleware. Proteger último
  ADMIN ativo, integridade de vínculos e corrida entre verificação e mutação.
- Auditar provisionamento, mudanças críticas, aprovação e moderação sem senhas,
  tokens ou origem privada desnecessária. Política de resultados rejeitados e
  motivo precisa de contrato explícito.

## Critérios verificáveis

1. ADMIN acessa recursos de ambos os organizadores; A não lê nem altera
   recursos privados de B por listagem, ID, slug, formulário ou chamada direta.
   Visitante não executa operações de gestão. Dados ou vínculos forjados são
   rejeitados, não ignorados como se a operação tivesse sido autorizada.
2. Organizador não consegue publicar sem aprovação, nem aprovar ou desbloquear
   uma oferta. Conteúdo não aprovado, editado sem aprovação válida, bloqueado,
   cancelado, passado, esgotado, rascunho ou despublicado não aparece como
   oferta ativa. Reativação não torna qualquer estado inelegível público.
3. Sessões antigas de usuários/organizações inativos falham; reativação e
   revogação seguem política explicitamente aprovada. Conta inativa não afeta
   por si só a elegibilidade pública de uma organização ativa.
4. Datas civis, fuso, saída/retorno, preço desconhecido, critérios de filtros e
   estados independentes são testados em limites e combinações. Nenhum dado
   privado de origem ou credencial sai na allowlist pública.
5. Eventos de I01 são instrumentados conforme contrato aprovado ou pendência
   expressa no critério de passagem; nenhum clique é contado como venda.

## Definition of Done

Verificações de schema/migration em banco isolado autorizado; testes de
integridade, autorização, sessão, corrida, publicação, cache e regressão;
lint, formatação, tipos, build e CI com resultados reais. Dados e links públicos
precisam de autorização; operação de aprovação, suporte, acessibilidade e
privacidade devem ser revisados. Nenhuma falha crítica conhecida; decisões em
aberto devem ser ratificadas antes de implementar o comportamento afetado.
