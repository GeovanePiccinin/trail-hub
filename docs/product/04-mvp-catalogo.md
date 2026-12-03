# 04 — MVP Catálogo | Trekking Hub

**Versão:** 0.2 — atualização de identidade e moderação para implementação incremental  
**Data:** 2 de dezembro de 2026  
**Status:** escopo consolidado; hipóteses e metas ainda não validadas  
**Local no repositório:** `docs/product/04-mvp-catalogo.md`

## 1. Finalidade e fontes de autoridade

Este PRD (Product Requirements Document) consolida a discussão de gestão de produto do MVP. Define o problema, público, valor, escopo, requisitos, regras, dados, experimentos, backlog e sequência de entregas. É referência para especificar issues, planejar arquitetura, implementar e verificar features com auxílio de IA; não é uma especificação de arquitetura nem autorização para ações em produção.

- [01 — Project Charter](01-project-charter.md): visão, limites, hipóteses fundadoras e governança.
- `docs/learning/02-matriz-de-conhecimentos.md` — competências e evidências de aprendizagem (não fornecido; pendente).
- `docs/learning/03-guia-mestre-execucao-aprendizagem.md` — processo de engenharia, aprendizagem, uso de IA e qualidade (não fornecido; pendente).
- Protótipo `mvp-trailshub-2.html`: referência exploratória, não contrato de implementação; não foi incluído entre os arquivos incorporados ao repositório.
- Discussões de produto e duas amostras de extração: primeira tabela com oito registros e 26 campos, incluindo dados ilustrativos; segunda extração assistida por IA (`Texto colado.txt`), 14 publicações e 23 campos, provenientes de WhatsApp, sem confronto com as mensagens originais. Não incorporar contatos, mensagens ou imagens dessas amostras em código público sem autorização.

Em divergência, registrar decisão de produto; não reinterpretar silenciosamente o Charter. Este documento detalha o recorte inicial, preservando o objetivo duplo de produto e aprendizagem. Metas, limiares e detalhes operacionais introduzidos como propostas devem ser ratificados antes do piloto.

## 2. Problema, público e proposta de valor

A cronologia do WhatsApp organiza mensagens pela publicação, não pela data da atividade. A hipótese é que caminhantes que rolam apenas parte do histórico perdem ofertas ainda válidas, sobretudo anúncios antigos. Buscar e comparar datas e preços exige esforço. Organizadores precisam republicar ofertas para obter visibilidade; alguns já possuem agendas próprias, outros não.

**Objetivo principal:** validar se um catálogo regional, estruturado, persistente enquanto a oferta está ativa e atualizado, melhora a descoberta e a conexão direta entre caminhantes e organizadores.

**Recorte:** passeios com saída de Belo Horizonte e região, inclusive destinos em outros estados. Priorizar caminhantes que já acompanham grupos de trekking e organizadores independentes/empresas com agenda existente.

**JTBD (trabalho a realizar):** quando tenho disponibilidade e orçamento para um passeio, quero conhecer e comparar as opções compatíveis, inclusive aquelas anunciadas há mais tempo, para escolher e entrar em contato sem percorrer inúmeras mensagens.

| Público | Valor esperado |
|---|---|
| Caminhante | Visualizar opções por data/período e preço, comparar e contatar diretamente o responsável. |
| Organizador sem site | Ter agenda pública, limpa, compartilhável, com passeios ativos. |
| Organizador com site pouco atualizado | Canal complementar de divulgação e descoberta. |
| Organizador com site consolidado | Potencial aquisição de novos interessados, com links para seus canais próprios. |
| Curador/gestor | Consolidar oferta, reduzir duplicidade, medir qualidade e aprender sobre uso. |

Possível resistência: comparação direta com concorrentes, perda de tráfego próprio ou retrabalho de atualização. Investigar, não presumir. A plataforma complementa o WhatsApp, não o substitui; negociação e reserva permanecem com o organizador.

### Alternativa estratégica (pivot candidato)

Se a adesão multi-organizador for insuficiente, o mesmo núcleo de catálogo, busca, detalhes, contato e administração pode sustentar um site de agenda individual para organizadores. A página individual já integra o MVP, assim como a gestão dos próprios passeios, sujeita à aprovação administrativa. Personalização avançada, domínios próprios, cobrança e eventual SaaS (software como serviço) ficam fora do recorte. A possibilidade técnica de reutilização não demonstra viabilidade comercial. A referência de site de trilhas mencionada pelo usuário é ilustrativa, não benchmark verificado. Não antecipar arquitetura complexa para essa alternativa.

## 3. Escopo (MoSCoW)

| Prioridade | Entregas |
|---|---|
| Must | Catálogo público sem conta; busca, filtros, ordenação; detalhes; contato e links oficiais; páginas individuais compartilháveis de passeios e organizadores; gestão autenticada de passeios próprios; administração de contas e organizações; aprovação prévia por ADMIN; cadastro manual e importação CSV; revisão, publicação, atualização, deduplicação; métricas básicas. |
| Should | Identidade e descrição básica do organizador; identificação de atualização recente; imagens autorizadas quando disponíveis; facilidades adicionais para fila de revisão. |
| Could / futuro | Favoritos, calendário, sugestões, exportação de agenda. |
| Won't neste MVP | Cadastro de caminhantes, publicação autônoma sem aprovação administrativa, captura automatizada de WhatsApp, IA integrada, wishlist, votação, radar, repescagem, lista de espera, avaliações, checkout, reservas, pagamentos, comissões, gestão de transporte/seguros, rastreamento, apps nativos e expansão nacional. |

A agenda individual foi promovida de complementar para essencial após discussão da proposta de valor do organizador. Imagens não são condição de publicação. O piloto é gratuito; monetização não é hipótese testada nesta fase.

## 4. Atores, jornadas e operação

| Ator | Jornada |
|---|---|
| Caminhante (público) | Acessar catálogo → buscar/filtrar → consultar detalhes → selecionar → iniciar contato externo; pode acessar diretamente agenda de organizador ou passeio. |
| ADMIN / curador (autenticado) | Provisionar contas e organizações → receber dados autorizados → cadastrar ou importar → revisar, aprovar e publicar → moderar e manter atualizado. |
| Organizador (autenticado) | Manter perfil, roteiros e passeios próprios → submeter para aprovação → corrigir ou despublicar → receber contatos e compartilhar agenda. |
| Gestor | Consultar indicadores, conduzir testes e entrevistas, decidir evolução. |

```mermaid
flowchart LR
  A[Publicações autorizadas] --> B[Extração externa manual ou IA]
  B --> C[CSV ou cadastro manual]
  C --> D[Revisão e consolidação]
  O[Organizador autenticado] --> D
  D --> E[Base de passeios]
  E --> F[Catálogo geral]
  E --> G[Agenda individual]
  F --> H[Detalhes e contato]
  G --> H
  H --> I[WhatsApp / canal externo]
```

A classificação de uma importação como novo passeio, republicação, atualização parcial ou conflito pode ser manualmente confirmada; não exigir algoritmo sofisticado. Operar apenas com fontes autorizadas, sem ler grupos automaticamente.

## 5. Requisitos funcionais e critérios de aceite

Os IDs RF01–RF30 foram preservados; RF31–RF36 explicitam identidade, propriedade, aprovação e moderação. Cada linha define uma capacidade e uma condição verificável; os cenários de uma issue deverão ser refinados antes da implementação. P0 significa essencial para o piloto completo, não necessariamente para o primeiro incremento.

| ID | Requisito | Critério de aceite mínimo |
|---|---|---|
| RF01 | Listar passeios futuros publicados | Rascunhos, cancelados, encerrados e despublicados não aparecem como opções ativas. |
| RF02 | Busca por título, destino e organizador | Termo compatível encontra registros correspondentes; termo sem correspondência retorna vazio. |
| RF03 | Filtros por período, preço, dificuldade, duração e organizador | Cada filtro restringe a oferta conforme regras do §7. |
| RF04 | Combinar filtros | Resultado satisfaz todos os filtros selecionados; limpar filtros restaura conjunto elegível. |
| RF05 | Ordenar por data ou preço | Ordem coerente com chave escolhida; preços desconhecidos ao final na ordenação por preço. |
| RF06 | Detalhes individuais | Exibe informações disponíveis, condições e ausência de dados sem inventá-los. |
| RF07 | Identificar organizador | Nome e vínculo correto com a agenda individual. |
| RF08 | Iniciar contato | Aciona canal válido do organizador associado; não confirma reserva. |
| RF09 | Disponibilidade e atualização | Exibe estado conhecido, data quando disponível e ressalva de confirmação. |
| RF10 | Estado sem resultados | Mensagem clara e possibilidade de ajustar/limpar filtros. |
| RF11 | Autenticar ADMIN e ORGANIZER | Usuário ou organização inativa perde acesso às operações protegidas, inclusive com sessão anterior; visitante não altera registros. |
| RF12 | Gerenciar organizadores | ADMIN cadastra e ativa/inativa; ORGANIZER ativo altera apenas o próprio perfil comercial, sem controles privilegiados. |
| RF13 | Cadastro manual | Permite salvar rascunho incompleto e corrigir antes de publicar. |
| RF14 | Importação em lote | Registros CSV ficam disponíveis para revisão, não publicados automaticamente. |
| RF15 | Validação | Ausência de data obrigatória ou formato inválido impede publicação e é sinalizada. |
| RF16 | Identificar duplicidades | Reimportar a mesma publicação não cria silenciosamente outra oferta. |
| RF17 | Revisar | Curador pode confirmar ou corrigir campos, vínculo e divergências. |
| RF18 | Publicar/despublicar | Publicação exige aprovação prévia do ADMIN; somente registros aprovados e elegíveis ficam ativos; despublicação remove da vitrine. |
| RF19 | Atualizar | Mudanças aprovadas refletem no catálogo e agenda; campos omitidos não são apagados. |
| RF20 | Cancelamento e indisponibilidade | Cancelado não é oferecido; esgotado não é apresentado como disponível. |
| RF21 | Rastrear origem e atualização | Publicações de origem e suas referências podem ser consultadas pelo curador. |
| RF22 | Expirar ofertas | Passeios iniciados/encerrados não são oferecidos como futuras saídas; preservar registro interno. |
| RF23 | Medir acessos | Visitas elegíveis ao catálogo são registradas conforme contrato de eventos. |
| RF24 | Medir busca/filtros | Eventos permitem avaliar utilização sem registrar texto sensível desnecessário. |
| RF25 | Medir detalhes | Visualização associada ao passeio correto. |
| RF26 | Medir contato | Acionamento associado a passeio e organizador; não contado como venda. |
| RF27 | Consultar indicadores | Gestor consegue consultar dados básicos, inclusive por ferramenta externa. |
| RF28 | Agenda individual | URL pública exibe apenas ofertas ativas do organizador correto, sem duplicar cadastro. |
| RF29 | Links compartilháveis | Passeio e agenda têm endereço próprio acessível sem login. |
| RF30 | Canais oficiais | Links de roteiro/site/perfil válidos, quando informados, e identificação clara do responsável. |
| RF31 | Provisionar contas | ADMIN provisiona contas e vínculos; sem autorregistro público ou concessão implícita de ADMIN. |
| RF32 | Proteger propriedade | ORGANIZER acessa apenas seus recursos, inclusive por ID, slug e chamada direta; ADMIN atua globalmente. |
| RF33 | Aprovar publicação | ADMIN identifica submissões pendentes, revisa e aprova antes da exposição; organizador pode submeter e corrigir, não aprovar sua própria publicação como ORGANIZER. |
| RF34 | Moderar atividade | ADMIN bloqueia/desbloqueia organização e passeio; bloqueio oculta conteúdo público e impede publicação, sem apagar estados ou histórico. |
| RF35 | Reavaliar elegibilidade | Após desbloqueio, ofertas já aprovadas retornam somente se ativas, publicadas, futuras, programadas e não esgotadas. |
| RF36 | Auditar operações críticas | Provisionamento, papéis/vínculos, moderação e aprovação/publicação são auditáveis, sem segredos ou dados privados desnecessários. |

## 6. Regras de negócio

| ID | Regra |
|---|---|
| RN01 | Um passeio pode estar associado a várias publicações de origem. |
| RN02 | Republicações não geram automaticamente novos passeios. |
| RN03 | Atualização parcial não apaga campos anteriormente conhecidos; limpeza explícita exige revisão. |
| RN04 | Conflitos são sinalizados para decisão humana; publicação mais recente não é automaticamente verdadeira. |
| RN05 | Dados ausentes não são inventados pela IA; preservar desconhecido distinto de zero, não aplicável ou nenhum. |
| RN06 | Preço desconhecido é exibido como sob consulta. |
| RN07 | Pode haver opções comerciais por hospedagem e lotes; não controlar estoque ou venda. |
| RN08 | Preservar dificuldade original; classificação canônica só quando sustentada, sem garantia de segurança. |
| RN09 | Vagas representam última informação conhecida, nunca garantia de reserva. |
| RN10 | Origem e atualização devem ser rastreáveis, com acesso restrito a conteúdo privado. |
| RN11 | Passeios passados não alimentam catálogo ativo; manter histórico interno quando necessário. |
| RN12 | Verificar organizador e canal de atendimento autorizado antes de publicar. |
| RN13 | Publicação exige campos essenciais, datas coerentes, revisão e autorização de divulgação. |
| RN14 | Identidade do passeio independe do grupo de origem; mesmo organizador, roteiro e período são indícios, não prova de duplicidade. |
| RN15 | Lotes são condições anunciadas (valor, vigência, limites quando informados); não mudar preço automaticamente sem revisão. |
| RN16 | Links fictícios/inválidos e mídias não autorizadas não são publicados. |
| RN17 | ORGANIZER gerencia apenas recursos próprios; propriedade do passeio deriva do organizador do roteiro. Não se aceita identidade ou vínculo privilegiado fornecido pelo cliente como autorização. |
| RN18 | Publicação depende de aprovação prévia do ADMIN, além de dados essenciais e autorização de divulgação; regras de invalidação da aprovação após edição precisam ser ratificadas. |
| RN19 | Bloqueios administrativos prevalecem no catálogo, agenda, detalhes, metadados e links; desbloqueio restaura apenas ofertas já aprovadas e ainda elegíveis. |
| RN20 | Desativar usuário impede suas operações, sem desativar organização ou ofertas; desativar organização impede acesso de seus organizadores e oculta suas ofertas. |
| RN21 | Não realizar exclusão física de usuários, organizações, roteiros ou passeios pela UI nesta fase; preservar histórico e proteger o último ADMIN ativo. |

### Evidências de origem e casos de teste

A segunda amostra contém 14 publicações, aproximadamente sete passeios distintos após associação provável, ainda sujeita à confirmação. WPP-003/005/007 são republicações de Réveillon Brutus; WPP-014 parece atualização parcial de duas vagas. WPP-006/008 divergem em hospedagem e café da manhã. WPP-010 tem preços de R$ 450/500/550 por acomodação. WPP-002 não identifica claramente o organizador. Há dificuldade relativa ao perfil e preços ausentes. A primeira amostra inclui partida na noite anterior às atividades e links fictícios. Não há lote explicitamente identificado nas amostras; sua inclusão decorre da discussão de produto. A existência de grupos I/II/III é contexto informado pelo usuário; a razão histórica da numeração não foi verificada.

## 7. Comportamentos de referência e pontos a ratificar

As seguintes convenções refinam ambiguidades para a futura especificação técnica. São propostas explícitas, não fatos observados ou decisões arquiteturais.

- Data de saída é a partida logística; início/fim são datas das atividades. Usar saída conhecida para elegibilidade futura; na ausência, início. Após partida/início, não oferecer como saída futura. Passeios que já começaram permanecem no histórico. Revisar com produto se houver necessidade de ofertas com entrada tardia.
- Filtro por período: por padrão, passeio inteiramente contido no período disponível do caminhante, considerando partida/retorno quando conhecidos; evitar incluir viagem que termina depois do limite. Datas inclusivas, no fuso local da operação (America/Sao_Paulo no piloto). Definir explicitamente tratamento de horário desconhecido e testar limites.
- Preço máximo: considerar menor opção anunciada cuja condição de acesso esteja conhecida e aplicável; apresentar “a partir de” quando houver alternativas. Preço desconhecido ou lote vencido sem valor vigente confirmado não satisfaz filtro monetário estrito; indicar que há ofertas sob consulta em separado ou ao retirar filtro. Não presumir que despesas extras estejam incluídas.
- Dificuldade padronizada: Leve (inclui Fácil quando equivalência clara), Moderada, Difícil, Não classificada. Descrições dependentes do perfil permanecem originais e podem ficar sem classificação. Filtro estrito não inclui desconhecidos.
- Esgotados: podem manter página individual com aviso, mas não aparecer como disponíveis no catálogo ativo; cancelados e encerrados idem sem CTA de reserva/contato comercial por aquela oferta. Rascunhos e despublicados não devem expor conteúdo público. Política de URL histórica e retenção a detalhar.
- Ordenação inicial por próxima saída, depois identificador estável; ordenação de preço desconhecido ao final. Sem promoção paga no piloto.
- CSV: definir versão de contrato de importação, codificação, cabeçalho e tratamento de campos ausentes versus vazios antes de implementar. Não assumir que colunas das duas amostras sejam idênticas.

Cenários de referência: dado o conjunto de oito registros da primeira tabela, todos elegíveis em uma data de teste controlada, quando o usuário filtra dificuldade Fácil/Leve e preço máximo R$ 250, então retorna somente Cachoeira Grande e Serra Morena (R$ 185) e Parque das Andorinhas (R$ 165). Dado o Réveillon já cadastrado, quando entra o aviso de duas vagas e o curador confirma o vínculo, então atualizar disponibilidade sem perder destino e condições. Dado o passeio de Peruaçu com partida em 14/01 e atividades iniciadas em 15/01, quando o usuário informa disponibilidade apenas a partir de 15/01, então não sugerir como compatível. Estes são cenários de teste, não anúncios verificados.

## 8. Dicionário de dados canônico

Modelo conceitual, não schema físico. Organizador oferece passeios; roteiro é experiência potencialmente recorrente; passeio é realização em período específico; anúncio é publicação que divulga/atualiza passeio. Um passeio pode ter diversas fontes, inclusive grupos distintos. A implementação pode simplificar entidades sem perder semântica. Obrigatoriedade abaixo vale para publicação ou para metadado interno, não para importação em rascunho. Tipos são semânticos, não escolhas de banco.

I01 adiciona usuários ADMIN globais e ORGANIZER vinculados a um organizador,
atividade independente de usuário, organização e passeio e registro de
aprovação administrativa. O modelo lógico proposto está em
[data-model-i01.md](../engineering/data-model-i01.md); a representação física
da aprovação e suas regras de invalidação permanecem em análise.

### Identificação e origem

| Campo | Significado / tipo conceitual | Obrigatório |
|---|---|---|
| id_passeio | Identificador estável da realização | Sim |
| id_anuncio | Identificador da publicação de origem, não do passeio | Sim para origem |
| fonte_tipo | WhatsApp, Instagram, site etc. | Sim |
| fonte_referencia | Grupo/página/referência, acesso interno quando privado | Sim |
| data_publicacao | Data da mensagem, se determinável | Se conhecida |
| data_coleta | Data da obtenção | Sim |
| data_atualizacao | Última atualização do registro | Sim |
| conteudo_original | Evidência original, restrita/minimizada | Desejável quando autorizado |

### Organizador

| Campo | Significado | Obrigatório |
|---|---|---|
| id_organizador | Identificador estável | Sim |
| organizador_nome | Nome público/comercial | Sim |
| contato_whatsapp | Canal autorizado, número validado sem inventar dígitos | Pelo menos um canal válido |
| url_instagram | Perfil oficial | Não |
| url_site | Site oficial | Não |

### Características do passeio

| Campo | Significado | Obrigatório |
|---|---|---|
| titulo | Nome do passeio | Sim |
| destino_principal | Local/região principal | Sim |
| destinos_adicionais | Outros destinos (lista) | Não |
| uf | Estado(s) visitado(s) | Desejável |
| atrativos | Pontos visitados (lista) | Não |
| modalidade | Trekking, travessia, ecoturismo etc. | Desejável |
| dificuldade_padronizada | Leve, Moderada, Difícil, Não classificada | Não |
| dificuldade_original | Texto informado pelo organizador | Não |
| distancia_km | Distância conhecida e seu contexto quando necessário | Não |
| elevacao_m | Ganho de elevação conhecido; não confundir com altitude | Não |
| observacoes_gerais | Particularidades e recomendações | Não |

### Datas e logística

| Campo | Significado | Obrigatório |
|---|---|---|
| data_inicio | Início das atividades | Sim |
| data_fim | Fim das atividades, não anterior ao início | Sim |
| data_hora_saida | Partida logística, inclusive véspera | Não |
| data_hora_retorno | Previsão de chegada | Não |
| duracao_dias | Duração informada ou calculada de modo explícito | Desejável |
| formato_passeio | Bate-volta ou vários dias | Sim |
| locais_embarque | Lista de locais e horários associados | Não |
| hospedagem_tipo | Nenhuma, hotel, pousada, camping etc.; múltiplas opções possíveis | Não |

### Informações comerciais

| Campo | Significado | Obrigatório |
|---|---|---|
| preco_base | Menor preço anunciado aplicável; valor monetário não negativo | Não |
| moeda | BRL no piloto, quando houver preço | Condicional |
| opcoes_preco | Valor e condição/modalidade/acomodação (lista) | Não |
| lotes_preco | Identificação, valor, vigência e condições informadas (lista) | Não |
| condicoes_pagamento | PIX, cartão, parcelamento e outras condições | Não |
| inclusos | Serviços incluídos, inclusive por opção se informado | Não |
| nao_inclusos_e_extras | Despesas adicionais conhecidas | Não |

### Disponibilidade e publicação

| Campo | Significado | Obrigatório |
|---|---|---|
| status_vagas | Disponível, últimas vagas, esgotado, não informado | Sim (desconhecido permitido) |
| quantidade_vagas_restantes | Inteiro não negativo informado, sem cálculo de estoque | Não |
| data_atualizacao_vagas | Referência temporal da disponibilidade | Se conhecida |
| status_passeio | Programado, cancelado, encerrado | Sim |
| status_publicacao | Rascunho, publicado, despublicado | Sim |
| url_roteiro | Link válido para descritivo | Não |
| midias | Imagens/flyers autorizados e referência de origem | Não |

### Conciliação dos formatos de entrada

`titulo_passeio` → `titulo`; `data_postagem_ou_ref` → data ou referência original (não converter “hoje” sem data de coleta verificável); `contato_reserva` → canal verificado; `nivel_dificuldade` → original + classificação revisada; `tipo_passeio` → formato/modalidade conforme significado (feriado não é modalidade); `duracao_texto` → duração quando interpretável, preservando original; `horario_saida`/`horario_retorno_previsto` → data-hora apenas se data conhecida; `tem_flyer_ou_midia` não comprova existência de arquivo autorizado; `url_flyer_ou_midia` → referência revisada. Campos não reconhecidos permanecem para revisão, não são descartados silenciosamente. Identificadores das fontes não são IDs globais de passeio.

### Ciclo de vida

Três dimensões independentes: publicação (rascunho → publicado ↔ despublicado, mediante revisão), realização (programado → cancelado ou encerrado), vagas (desconhecido/disponível/últimas/esgotado, conforme informação). Não confundir despublicação com cancelamento, nem esgotamento com encerramento. Correções excepcionais exigem revisão. Não apagar histórico para retirar oferta da vitrine.

## 9. Hipóteses, métricas e plano de validação

| ID | Hipótese específica do MVP | Charter | Evidência a buscar |
|---|---|---|---|
| MVP-H01 | Publicações antigas ainda relevantes passam despercebidas. | H01 | Observação de buscas e relatos de oportunidades perdidas. |
| MVP-H02 | Filtros de data/período e preço melhoram descoberta. | H02 | Testes comparativos de tempo, sucesso e cobertura. |
| MVP-H03 | Encontrar passeio compatível leva ao contato. | H02 | Eventos de encaminhamento e confirmação qualitativa. |
| MVP-H04 | Caminhantes retornam para planejar novos passeios. | H02 | Retorno de coortes e entrevistas. |
| MVP-H05 | Organizadores valorizam uma agenda individual. | H03 | Entrevistas, cobertura de oferta e interesse em continuar. |
| MVP-H06 | Organizadores compartilham espontaneamente sua agenda. | H03 | Compartilhamento observado ou confirmado. |
| MVP-H07 | Comparação entre concorrentes não impede adesão suficiente. | H03 | Convites, adesões, recusas e motivos, segmentados por perfil. |
| MVP-H08 | Curadoria assistida por IA mantém oferta confiável e atualizada. | Suporte a H02/H03 | Auditoria de precisão, cobertura, duplicidade, tempo e esforço. |

H04/H05 do Charter (wishlist e alertas de vagas) permanecem futuras, sem renumeração. Todas as hipóteses acima estão abertas; a extração demonstra possibilidades e problemas do processo, não demanda de mercado.

**Experimento 1:** tarefas equivalentes com WhatsApp e catálogo, usando a mesma oferta conhecida, alternando ordem e evitando aprendizagem por repetição. Exemplo: encontrar todas as opções nos próximos dois fins de semana até R$ 250. Registrar tempo, sucesso, ofertas pertinentes encontradas, erros e percepção. Definir gabarito de ofertas com base em dados autorizados e verificados.

**Experimento 2:** piloto de uso espontâneo, instrumentado desde o início, sem exigir conta. Investigar retorno, filtros, detalhes e encaminhamentos; separar testes internos/bots de uso real.

**Experimento 3:** entrevistar organizadores com e sem site, apresentar agenda, observar compartilhamento e perguntar motivos de adesão/recusa sem induzir respostas. Investigar interesse em catálogo individual separadamente se houver resistência ao Hub.

**Experimento 4:** auditoria operacional de lotes importados e dados publicados, comparados à fonte original e à agenda atual confirmada pelo parceiro. Registrar correções de IA e tempo de curadoria.

### Indicadores e metas experimentais

| Dimensão / indicador | Definição | Meta proposta |
|---|---|---|
| Redução de tempo | 1 − mediana do tempo Hub / mediana do tempo WhatsApp em tarefas comparáveis; registrar também falhas | ≥ 50% |
| Sucesso de busca | Participantes que encontram opção compatível / participantes que tentam | ≥ 80% |
| Cobertura de descoberta | Opções pertinentes encontradas / total pertinente no gabarito, por tarefa | ≥ 80% |
| Encaminhamento por visitante | Visitantes elegíveis identificáveis com ao menos um acionamento / visitantes elegíveis identificáveis | ≥ 15% |
| Retorno | Visitantes de coorte identificável que retornam em até 30 dias / coorte com janela completa | ≥ 25% |
| Valor percebido pelo organizador | Parceiros entrevistados que relatam benefício concreto / entrevistados | ≥ 70% |
| Compartilhamento espontâneo | Parceiros que compartilharam sem solicitação direta / parceiros do piloto | ≥ 40% |
| Continuidade | Parceiros interessados em continuar / parceiros consultados | ≥ 70% |
| Cobertura de oferta | Passeios ativos elegíveis publicados / total confirmado pelos parceiros | ≥ 90% |
| Precisão | Campos essenciais corretos / campos essenciais auditados; registrar ausência e erros críticos separadamente | ≥ 95% |
| Duplicidade | Ofertas duplicadas publicadas confirmadas | 0 |
| Atualização | Tempo entre recebimento de mudança e aplicação revisada | Até 24h |
| Esforço | Tempo de curadoria por passeio, atualização, taxa de correções de IA e passeios por hora | Estabelecer baseline |

Metas são propostas, não benchmarks nem resultados. Registrar tamanho da amostra, denominadores e limitações; com 3–5 parceiros, mostrar também contagens absolutas. Métrica de retorno exige janela completa, que pode ultrapassar quatro semanas. Se a identificação de visitantes não puder ser feita de forma proporcional e autorizada, usar sessões como unidade, nomear claramente e recalibrar metas. Não comparar unidades diferentes como se fossem iguais. Manter também taxa por sessão prevista no Charter.

### North Star candidata

Conexões qualificadas entre caminhantes e organizadores por semana. Proxy: acionamentos únicos de contato por combinação visitante–passeio na semana, quando mensuráveis de forma adequada. Não comprova conversa, reserva ou compra. Deduplicar eventos repetidos conforme contrato de instrumentação. Usar sucesso e cobertura de descoberta como indicadores centrais complementares: um visitante pode obter valor sem clicar em contato.

Eventos mínimos candidatos: `catalog_view`, `search_used`, `filters_applied`, `trip_view`, `contact_clicked`, `organizer_agenda_view`. Associar IDs de passeio/organizador quando pertinentes, timestamp, origem e identificador de sessão/visitante permitido. Não registrar conteúdo de conversas, telefones ou buscas livres sensíveis desnecessárias. Definir finalidade, retenção e controle de acesso antes do piloto. Dashboard próprio não é obrigatório.

### Piloto e decisão

Proposta: quatro semanas, BH e região, 3–5 organizadores, 20–30 passeios ativos, 50–100 caminhantes convidados, gestão por organizadores com aprovação central do ADMIN e apoio de curadoria externa por IA, gratuito. Recrutar com e sem site. Confirmar autorização e oferta atual antes de divulgar. Registrar resultados negativos, limitações e recusas. Antes de iniciar, ratificar metas, protocolo e responsáveis.

- Continuar como Hub se houver melhoria de descoberta, oferta suficientemente diversa e adesão de ambos os lados, com operação sustentável.
- Iterar se a proposta de valor parecer promissora, mas qualidade, cobertura, experiência ou operação limitarem resultados.
- Investigar catálogo individual se houver valor percebido nas agendas, mas resistência persistente à agregação; testar adoção e viabilidade comercial próprias.
- Interromper ou reformular se não houver evidência suficiente de valor em nenhum recorte. Não decidir apenas por volume de cliques ou uma amostra pequena.

## 10. Product Backlog priorizado

P0 = essencial ao MVP completo; P1 = complementar; P2 = evolução fora do piloto. As histórias anteriores mantêm seus IDs; US39 foi promovida e US48–US52 explicitam identidade e moderação. A ordem de implementação está no §11. Critérios por requisito no §5 e regras no §6–8 complementam cada história; detalhar cenários específicos na issue.

| ID | História (necessidade do ator) | Prioridade | Rastreabilidade / aceite específico |
|---|---|---|---|
| US01 | Caminhante: visualizar passeios futuros em catálogo público | P0 | RF01; somente ofertas elegíveis, sem login |
| US02 | Filtrar por data ou período | P0 | RF03; respeitar partida e retorno conhecidos |
| US03 | Filtrar por preço | P0 | RF03; desconhecido não é zero |
| US04 | Filtrar por dificuldade e duração | P0 | RF03; categorias e ausência coerentes |
| US05 | Buscar destino, título ou organizador | P0 | RF02; correspondências e vazio |
| US06 | Combinar filtros | P0 | RF04; interseção dos critérios |
| US07 | Ordenar por data ou preço | P0 | RF05; ordem estável |
| US08 | Entender ausência de resultados | P0 | RF10; mensagem e limpar filtros |
| US09 | Visualizar calendário | P2 | Futuro; sem aceite definido |
| US10 | Consultar informações do passeio | P0 | RF06; dicionário e dados ausentes |
| US11 | Ver preços, alternativas e extras | P0 | RF06, RN06/07/15; opções e condições explícitas |
| US12 | Consultar vagas e atualização | P0 | RF09; não garantir vaga |
| US13 | Identificar e contatar organizador | P0 | RF07/08; canal correto |
| US14 | Acessar roteiro ou site original | P0 | RF30; somente link válido quando existente |
| US15 | Compartilhar passeio | P0 | RF29; endereço individual público |
| US16 | Favoritar passeios | P2 | Futuro |
| US17 | Consultar agenda de um organizador | P0 | RF28; apenas suas ofertas |
| US18 | Organizador: compartilhar própria agenda | P0 | RF28/29; URL sem login |
| US19 | Caminhante: consultar canais oficiais | P0 | RF30; vínculos corretos |
| US20 | Organizador: apresentar identidade e descrição | P1 | Exibir conteúdo autorizado quando cadastrado |
| US21 | Personalizar catálogo individual | P2 | Futuro; alternativa estratégica |
| US22 | Curador: importar CSV | P0 | RF14; revisão antes de publicação |
| US23 | Identificar campos inválidos/ausentes | P0 | RF15; erro localizado |
| US24 | Identificar republicações e duplicidades | P0 | RF16; sinalizar suspeitas |
| US25 | Associar publicação a passeio existente | P0 | RF17/21, RN01/14; manter origens |
| US26 | Atualizar parcialmente sem perda de dados | P0 | RF19, RN03; campos omitidos preservados |
| US27 | Identificar conflitos | P0 | RF17, RN04; exigir decisão humana |
| US28 | Consultar origem e data | P0 | RF21; referências internas rastreáveis |
| US29 | Extrair mensagens com IA integrada | P2 | Futuro |
| US30 | Curador: acessar administração autenticada | P0 | RF11; negar acesso indevido |
| US31 | Cadastrar/editar organizadores | P0 | RF12; associação consistente |
| US32 | Cadastrar passeios manualmente | P0 | RF13; salvar rascunho |
| US33 | Revisar/editar importados | P0 | RF17; corrigir antes de publicar |
| US34 | Submeter, aprovar e publicar/despublicar | P0 | RF18/33; aprovação prévia do ADMIN e atualização da vitrine |
| US35 | Atualizar preços, vagas e condições | P0 | RF19; atualização revisada |
| US36 | Registrar cancelamento/esgotamento | P0 | RF20; não oferecer como disponível |
| US37 | Retirar automaticamente passeios passados | P0 | RF22; preservar histórico |
| US38 | Consultar fila avançada de revisão/atualização | P1 | Facilidades adicionais; identificação mínima de submissões pendentes é obrigatória em RF33 |
| US39 | Organizador: administrar próprios passeios | P0 | RF32/33; apenas recursos próprios, com aprovação administrativa |
| US40 | Gestor: medir acessos | P0 | RF23; excluir tráfego de teste quando possível |
| US41 | Medir utilização de buscas e filtros | P0 | RF24; minimização de dados |
| US42 | Medir visualizações de detalhes | P0 | RF25; ID correto |
| US43 | Medir acionamentos de contato | P0 | RF26; não equivaler a venda |
| US44 | Medir acessos às agendas | P0 | RF23/28; evento distinguível |
| US45 | Acompanhar retorno | P0 | RF23/27; unidade e coorte explícitas |
| US46 | Consultar indicadores básicos | P0 | RF27; ferramenta externa aceita |
| US47 | Fornecer indicadores por organizador | P2 | Futuro |
| US48 | ADMIN: provisionar usuários e organizações | P0 | RF31; sem autorregistro e com proteção do último ADMIN ativo |
| US49 | ORGANIZER: manter roteiros e passeios próprios | P0 | RF32; negar acesso cruzado e vínculo forjado |
| US50 | ADMIN: revisar e aprovar publicação | P0 | RF33; sem exposição antes da aprovação válida |
| US51 | ADMIN: bloquear/desbloquear organização ou passeio | P0 | RF34/35; ocultação e retorno condicionado |
| US52 | ADMIN: auditar mudanças críticas | P0 | RF36; ator, alvo e resultado sem segredos |

| Épico | Histórias | Hipóteses | Dependências |
|---|---|---|---|
| E01 Catálogo público | US01–09 | MVP-H01/02/04 | Dados iniciais revisados e regras de elegibilidade |
| E02 Detalhes | US10–16 | MVP-H03 | Passeio e organizador identificáveis |
| E03 Agenda individual | US17–21 | MVP-H05/06/07 | Vínculo organizador–passeio, catálogo e detalhes |
| E04 Gestão de dados | US22–29 | MVP-H08 | Contrato de importação, identidade, curadoria autenticada |
| E05 Administração | US30–39, US48–52 | MVP-H08 | Autenticação/autorização por propriedade, aprovação, validações e persistência |
| E06 Métricas | US40–47 | Todas | Eventos nas jornadas, privacidade, consulta de dados |

As histórias P2 não constituem autorização de implementação. Sugestões, exportação, wishlist, votação, radar, repescagem, reservas e pagamentos ficam também no backlog futuro sem detalhamento nesta versão.

## 11. Incrementos de implementação e critérios de passagem

Fatia vertical (vertical slice): pequena entrega que atravessa as camadas necessárias para proporcionar resultado utilizável. Não desenvolver toda a administração antes de testar a experiência pública. Segurança, qualidade, testes e instrumentação acompanham cada incremento.

| Incremento | Entrega e histórias | Dependências / condição de passagem |
|---|---|---|
| I01a Catálogo navegável | US01–08, US10–15, comportamento de US37 na leitura; eventos US40–43 conforme fluxo | Base inicial revisada/sintética; busca por data/preço, detalhes e contato funcionais; testes e ambiente navegável |
| I01b Gestão mínima | US30–32, US34–36, US39, US48–52 | ADMIN provisiona/modera e aprova; ORGANIZER gerencia apenas seus recursos; autorização e testes de acesso cruzado |
| I02 Agenda individual | US17–19, US44 | I01; agenda pública compartilhável, mesma base, atualização consistente; apresentação a parceiros |
| I03 Importação e curadoria | US22–28, US33, US37 completo | Contrato CSV, múltiplas origens, consolidação, revisão e publicação ponta a ponta |
| I04 Preparação do piloto | US45–46 e conclusão/validação de US40–44; revisão de todos P0 | Dados reais autorizados, operação definida, métricas verificadas, segurança e testes críticos aprovados |

I01a pode começar com dados sintéticos e carregamento controlado; I01b completa o mesmo primeiro incremento com gestão mínima e aprovação administrativa. Nenhuma das fatias equivale ao MVP completo. P1 pode entrar se houver capacidade e benefício claro, sem comprometer os P0. O mapeamento acima não é estimativa de sprints.

### Definition of Done (DoD) de I01

- [ ] Ambiente navegável, base inicial revisada, sem dados privados/links fictícios em ambiente público.
- [ ] Busca e filtros combinados por data e preço funcionam, incluindo limites e estados vazios.
- [ ] Detalhes e contato correto; links individuais; informação ausente tratada.
- [ ] Uso em desktop e mobile; controles identificados e navegáveis.
- [ ] Testes pertinentes, verificações de qualidade e revisão concluídos; sem falhas críticas conhecidas.
- [ ] Documentação, evidências reais de testes e decisões atualizadas.
- [ ] ADMIN provisiona e modera; ORGANIZER só gerencia seus recursos; aprovação prévia, bloqueios, sessão inativa e acesso cruzado verificados no servidor.

DoD geral: critérios de aceite satisfeitos, verificações proporcionais ao risco, revisão e CI (quando configurada) aprovadas, documentação atualizada, nenhuma falha impeditiva conhecida. O piloto exige ainda dados autorizados, suporte, processo de atualização e privacidade adequados. Não confundir pronto tecnicamente com hipótese validada.

## 12. Requisitos não funcionais

| ID | Dimensão | Expectativa e verificação |
|---|---|---|
| RNF01 | Usabilidade | Mobile first; tarefas de descoberta testadas com usuários; estados vazio/erro/carregamento claros. |
| RNF02 | Desempenho | Medir carregamento e resposta de filtros em condições representativas; orçamento técnico a definir. |
| RNF03 | Segurança | Autorização no servidor, validação de entradas, proteção de segredos, importações tratadas como não confiáveis. |
| RNF04 | Confiabilidade | Integridade dos dados e testes de duplicidade, atualização e falhas. |
| RNF05 | Acessibilidade | Semântica, teclado, foco, contraste e rótulos; revisar fluxos críticos. |
| RNF06 | Privacidade | Minimização, autorização de divulgação, retenção e acesso a fontes privadas; evitar contatos pessoais não autorizados. |
| RNF07 | Rastreabilidade | Origem, mudanças e referência temporal disponíveis ao curador; logs sem conteúdo privado indevido. |
| RNF08 | Manutenibilidade | Código compreensível, testes, documentação, migrações versionadas e decisões registradas. |

Métricas técnicas e arquitetura serão refinadas em ADRs (Architecture Decision Records) e issues, conforme Guia Mestre. Não pressupor framework, ORM, serviço de autenticação, infraestrutura ou desenho físico de banco. A stack candidata do Charter/Guia não equivale a decisão aprovada.

## 13. Uso deste PRD com IA no desenvolvimento incremental

O PRD é fonte de requisitos e não um prompt para construir tudo de uma vez. Para cada incremento, selecionar histórias, detalhar especificação e critérios, definir dependências, revisar arquitetura, implementar em branch, verificar, abrir PR (pull request), obter revisão e integrar. Relacionar competências da Matriz e evidências de aprendizagem em cada issue. Atualizar este documento quando uma decisão de produto mudar; ADRs registram decisões técnicas.

Exemplo de rastreabilidade: MVP-H02 → RF03/RF04 → RN05/RN06 e §7 → US02/US03/US06 → I01 → issue → testes de combinação data/preço e preço desconhecido → PR → evidência do piloto. Testes verificam comportamento; experimento verifica valor.

### Prompt-base para iniciar uma feature

```text
Projeto: Trekking Hub. Incremento I01. Histórias US02, US03 e US06.
Leia docs/product/01-project-charter.md, docs/product/04-mvp-catalogo.md,
docs/engineering/technical-foundations.md, ADRs existentes e código/testes
vigentes. Matriz e Guia Mestre estão pendentes de disponibilização.
Objetivo: encontrar passeios compatíveis com período e orçamento combinados.
Requisitos: RF03/RF04; RN05/RN06; convenções do §7; RNF01–08 pertinentes.
Não objetivos: wishlist, pagamento, conta de caminhante, importação automatizada.
Antes de editar: identifique lacunas e dependências; proponha plano pequeno,
contratos, arquivos afetados, casos limite e testes. Não invente regras de produto.
Se houver decisão em aberto, registre e obtenha aprovação antes de implementá-la.
Implemente apenas o recorte aprovado, em branch, respeitando ADRs e permissões.
Verifique estados normal, vazio, erro, limites de datas, preço ausente e regressões.
Execute verificações autorizadas; informe resultados reais e testes não executados.
Entregue resumo, diff, evidências, riscos, documentação e PR vinculado às histórias.
Não use dados privados, segredos ou produção sem autorização; não desative controles.
```

A IA não é autoridade final sobre requisitos nem única evidência de correção. Não executar ações destrutivas, mudanças de produção, migrações reais ou ampliações de permissão sem autorização. Seguir o Guia Mestre para revisão, segurança, CI e aprendizagem.

## 14. Riscos, premissas e decisões pendentes

| Risco | Mitigação / aprendizado |
|---|---|
| Oferta insuficiente ou concentração em um organizador | Recrutar parceiros, medir cobertura e diversidade; testar alternativa individual se pertinente. |
| Resistência à agregação concorrencial | Entrevistar perfis distintos, agenda compartilhável, links oficiais e exposição transparente. |
| Informações antigas, incompletas ou incorretas | Curadoria, origem, revisão, atualização e aviso de disponibilidade. |
| Extração IA incorreta ou republicações | Conferir com fonte, revisar conflitos, não inventar dados, testar importação. |
| Uso indevido de conteúdo de grupos ou mídias | Obter autorização, minimizar retenção, restringir acesso, usar dados sintéticos nos testes públicos. |
| MVP excessivamente complexo | I01 primeiro; automação sofisticada, SaaS e transações fora do escopo. |
| Métricas enganosas | Distinguir clique de contato, coortes e sessões; combinar evidência qualitativa e quantitativa. |
| Publicação indevida ou alteração após aprovação | Aprovação server-side, validação por versão e testes de concorrência; definir como edições invalidam a aprovação. |
| Acesso entre organizadores ou conta desativada com sessão antiga | Verificar ator, atividade e propriedade no servidor; testar acesso direto e invalidação após bloqueio. |
| Gargalo de aprovação administrativa | Medir tempo de revisão e dimensionar responsáveis no piloto; aprovação continua obrigatória. |

Pendências antes das respectivas entregas: ratificar convenções de filtro/expiração/preço do §7; formato CSV e política de dados brutos; aprovação de dados/organizadores reais; desenho técnico, segurança, orçamento de desempenho e contrato de eventos; limiares de decisão e recrutamento do piloto. A etapa de descoberta ainda não possui validação empírica concluída; registrar explicitamente a decisão de avançar em caráter experimental. Responsáveis, estimativas e calendário serão definidos no planejamento de execução.

## 15. Histórico e próximos passos

v0.1 — consolidação das discussões de 1–2/12/2026: escopo, requisitos, regras, dicionário, lotes, múltiplas fontes, agenda individual essencial, hipótese alternativa, métricas, backlog e quatro incrementos. RF28–30 e RN13–16 adicionados para explicitar decisões; convenções de borda e contratos a ratificar foram identificados, sem alterar IDs existentes. Nenhuma hipótese declarada validada.

v0.2 — decisão de incluir gestão autenticada dos próprios passeios desde I01,
com aprovação prévia do ADMIN e retorno de ofertas aprovadas e elegíveis após
desbloqueio. US39 promovida a P0; RF31–36, RN17–21 e US48–52 adicionados.
O modelo físico e a mecânica de revisão de alterações seguem propostas.

Próxima etapa: abrir frente de engenharia com os quatro documentos fundadores/PRD, amostra de dados sanitizada e protótipo como referência opcional; discutir domínio, arquitetura, setup e plano do I01. Manter gestão de produto neste fluxo, atualizando o PRD e backlog à luz das evidências. O PRD é vivo: versionar alterações, motivação, impacto e histórias afetadas.
