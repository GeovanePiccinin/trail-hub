# 05 — Direcionadores técnicos | Trekking Hub

**Versão:** 0.1 — baseline de engenharia  
**Data:** 02/12/2026  
**Destino:** `docs/engineering/technical-foundations.md`  
**Status:** consolidação das discussões; metas quantitativas provisórias, sujeitas a validação.

## 1. Finalidade e fontes de autoridade

Orientar as decisões de arquitetura, stack, infraestrutura e qualidade do Trekking Hub, conciliando entrega de valor e aprendizagem profissional em engenharia de software assistida por IA.

Referências do projeto:

- `docs/product/01-project-charter.md` — visão e governança.
- `docs/product/04-mvp-catalogo.md` — escopo, regras, requisitos e incrementos; fonte de autoridade sobre produto.
- `docs/learning/02-matriz-de-conhecimentos.md` — competências e evidências de aprendizagem (não fornecido; pendente).
- `docs/learning/03-guia-mestre-execucao-aprendizagem.md` — processo de trabalho e aprendizagem (não fornecido; pendente).
- [Diagnóstico do starter](starter-assessment.md) — análise estática inicial da base; verificações dependentes de ferramentas instaladas permanecem pendentes.
- [admin-starter](https://github.com/GeovanePiccinin/admin-starter) — base tecnológica de origem, sujeita às decisões de adaptação registradas neste projeto.

Este documento registra direcionadores, não substitui o PRD, não fixa a arquitetura definitiva e não autoriza alterações em produção. Divergências devem ser explicitadas e resolvidas antes da implementação.

## 2. Perfil do sistema e limites

Aplicação web regional de descoberta de passeios, com catálogo público predominantemente de leitura e gestão autenticada para administradores e organizadores. Organizadores gerenciam seus próprios roteiros e passeios; publicação depende de aprovação prévia do ADMIN. Catálogo geral e agendas individuais utilizam a mesma base de informações. O contato ocorre por canais externos do organizador; não implica reserva confirmada.

O MVP não inclui contas de caminhantes, reservas, pagamentos, captura automatizada de WhatsApp, aplicativos nativos ou agentes de IA integrados. A gestão pelo organizador não implica publicação sem aprovação nem uma plataforma SaaS multi-tenant.

A implementação atual do starter não inclui tenancy. Reintroduzir isolamento por tenant depende de decisão explícita de produto e registro da decisão.

Como direção de produto, toda leitura e mutação privada deve verificar o ator
atual no servidor e a propriedade do recurso; ADMIN atua globalmente.
Bloqueios administrativos prevalecem sobre estados de publicação e não apagam
histórico. Essas capacidades ainda não estão implementadas; detalhes de
autorização e concorrência constam na proposta de ADR e na especificação I01.

O principal risco técnico esperado é a qualidade e atualização dos dados, não o volume de tráfego. Essa é uma hipótese de engenharia, a verificar durante o piloto.

## 3. Princípios de engenharia

- Arquitetura simples, engenharia profissional: evitar infraestrutura e abstrações sem necessidade demonstrada.
- Entregas em fatias verticais, com comportamento utilizável e verificável.
- Regras de negócio relevantes independentes de framework; separar interface, operações de negócio e persistência de forma pragmática.
- Fonte única de verdade para passeios e organizadores; preservar origem, identidade e histórico pertinentes.
- Segurança, qualidade, testes e documentação desde o primeiro incremento, proporcionais ao risco.
- Arquitetura evolutiva: facilitar mudanças sem implementar antecipadamente soluções futuras.
- IA supervisionada: especificar, planejar, implementar, verificar e revisar; decisões relevantes permanecem sob controle humano.
- Aprendizagem contextualizada: medir resultados e registrar trade-offs, não adotar tecnologia apenas por popularidade.

## 4. Requisitos não funcionais

Preservam-se os identificadores do PRD. Os desdobramentos abaixo orientam a implementação; critérios detalhados serão definidos nas especificações.

| ID    | Dimensão         | Direcionamento                                                                          | Verificação                                                             |
| ----- | ---------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| RNF01 | Usabilidade      | Mobile first, estados de carregamento, erro e vazio claros                              | Fluxos críticos em desktop/mobile e testes com usuários                 |
| RNF02 | Desempenho       | Carregamento rápido e consultas eficientes                                              | Medições em condições representativas                                   |
| RNF03 | Segurança        | Autorização no servidor, validação de entradas, segredos protegidos, CSV não confiável  | Testes de acesso indevido e entradas inválidas; revisão de configuração |
| RNF04 | Confiabilidade   | Integridade de dados, duplicidades e falhas tratadas                                    | Testes de restrições, atualizações e importação                         |
| RNF05 | Acessibilidade   | HTML semântico, teclado, foco, contraste, rótulos                                       | Revisão manual e verificações automatizadas pertinentes                 |
| RNF06 | Privacidade      | Minimização, autorização de divulgação, acesso restrito a fontes e política de retenção | Revisão de dados, logs e permissões                                     |
| RNF07 | Rastreabilidade  | Origem, alterações e referência temporal acessíveis ao curador                          | Verificar histórico e registros sem exposição indevida                  |
| RNF08 | Manutenibilidade | Tipagem, organização, testes, documentação e migrações versionadas                      | Revisão de código, CI e documentação atualizada                         |

### 4.1. Direcionadores complementares de engenharia

| Dimensão                      | Expectativa inicial                                                                                                   |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Disponibilidade               | Serviço continuamente acessível como objetivo operacional, sem SLA contratual inicial.                                |
| Escalabilidade                | Crescimento gradual; medir antes de distribuir componentes.                                                           |
| Observabilidade               | Logs e identificação de erros suficientes para investigação, sem segredos ou dados privados indevidos.                |
| Recuperabilidade              | Definir backups, restauração e recuperação de versões; verificar restauração antes do piloto real. RPO/RTO a definir. |
| Portabilidade                 | Evitar dependências proprietárias desnecessárias, sem abstrações especulativas.                                       |
| Custo                         | Priorizar operação econômica; monitorar consumo e revisar limites dos serviços.                                       |
| Testabilidade                 | Exercitar regras críticas independentemente da interface quando pertinente.                                           |
| Descoberta e compartilhamento | URLs individuais estáveis, metadados e indexação adequada de conteúdo público; impedir exposição de conteúdo privado. |

## 5. Cenário de referência e metas provisórias

Não são previsões de demanda, compromissos comerciais ou resultados de testes.

| Variável             | Referência proposta |
| -------------------- | ------------------: |
| Organizadores        |                  50 |
| Passeios ativos      |               1.000 |
| Visitantes mensais   |              10.000 |
| Usuários simultâneos |                 100 |
| Administradores      |                 1–5 |
| Registros históricos |              50.000 |

| Indicador                             | Meta proposta                                                                            |
| ------------------------------------- | ---------------------------------------------------------------------------------------- |
| LCP                                   | ≤ 2,5 s                                                                                  |
| INP                                   | ≤ 200 ms                                                                                 |
| CLS                                   | ≤ 0,1                                                                                    |
| Resposta de consultas do catálogo     | p95 ≤ 500 ms, sob condições de teste a definir                                           |
| Erros não tratados em fluxos críticos | Nenhum conhecido antes da entrega                                                        |
| CI                                    | Todas as verificações obrigatórias aprovadas                                             |
| Testes                                | Todos os cenários críticos identificados exercitados                                     |
| Infraestrutura                        | Buscar R$ 0–100/mês inicialmente, sujeito a preços, limites e uso permitido dos serviços |

Core Web Vitals (LCP, INP e CLS) devem ser avaliados no percentil 75 em dados reais quando disponíveis; antes disso, medições de laboratório são indicativas e não equivalem a dados de campo (INP pode exigir instrumentação de interações). O p95 de consultas é o percentil 95 da latência observada; definir fronteira de medição, dados, carga, ambiente e aquecimento antes de interpretar resultados. Não impor percentual global de cobertura sem justificativa. Definir orçamento de desempenho, disponibilidade, recuperação e custos definitivos após diagnóstico e medições.

## 6. Direcionamento de stack e arquitetura

A decisão de trabalho é utilizar o `admin-starter` em Next.js como ponto de partida. A composição efetiva de dependências, versões, licença, segurança, funcionalidades herdadas, autenticação, autorização, qualidade e condições de deploy deverá ser confirmada por inspeção do código e execução autorizada das verificações. Não presumir que tudo no starter deve ser mantido.

Começar com uma aplicação fullstack integrada. Manter dependências de Next.js nos pontos de entrada e apresentação quando possível; extrair regras relevantes para funções ou serviços testáveis, sem impor Clean Architecture ou arquitetura hexagonal completa. Contratos explícitos de entrada/saída e acesso aos dados devem facilitar eventual extração para NestJS. Não criar uma API separada, monorepo ou interfaces artificiais exclusivamente para antecipar essa possibilidade.

A migração futura não é automática: autenticação, autorização, cache, chamadas remotas, tratamento de falhas e infraestrutura exigirão revisão. O diagnóstico e os ADRs posteriores determinarão o desenho concreto.

### 6.1. Critérios para avaliar decisões tecnológicas

Pesos propostos, úteis também para decisões sobre dependências do starter:

| Critério                               | Peso |
| -------------------------------------- | ---: |
| Adequação funcional                    |  20% |
| Simplicidade de desenvolvimento        |  15% |
| Manutenibilidade e qualidade           |  15% |
| Relevância profissional e aprendizagem |  15% |
| Custo e facilidade de infraestrutura   |  10% |
| Maturidade do ecossistema              |  10% |
| Adequação ao desenvolvimento com IA    |  10% |
| Capacidade de evolução                 |   5% |

Segurança, licenciamento e aderência ao escopo são restrições, não atributos que possam ser compensados apenas por pontuação.

## 7. Prioridades do domínio

- Identidade do passeio distinta da identidade de uma publicação de origem; múltiplas fontes podem corresponder a uma ocorrência.
- Reimportação, duplicidade, conflitos e atualizações parciais devem respeitar curadoria, preservar campos não informados e evitar perda silenciosa.
- Dados ausentes não devem ser inventados; preço desconhecido não é zero.
- Separar estados de publicação, realização e disponibilidade; aplicar elegibilidade pública desde I01.
- Datas, intervalos, preços, ordenação e filtros combinados exigem testes de borda; seguir convenções ratificadas do PRD, incluindo fuso `America/Sao_Paulo`.
- Não publicar dados privados, contatos não autorizados ou links fictícios. Utilizar dados sintéticos ou revisados e autorizados conforme o ambiente.

Regras detalhadas e convenções pendentes permanecem no PRD; este documento não as altera.

A amostra `dados.csv` foi mantida fora do repositório por conter dados de contato. Antes de qualquer uso, confirmar autorização, finalidade e minimização; preferir dados sintéticos ou sanitizados em desenvolvimento e testes.

## 8. Evolução do produto e laboratório de engenharia

Manter o MVP e a evolução do produto orientados a valor. Em paralelo ou após uma baseline funcional estável, realizar experimentos isolados, com dados não sensíveis e critérios explícitos. Não introduzir componentes adicionais em produção sem decisão fundamentada.

| Experimento candidato                                   | Questão de engenharia                                               |
| ------------------------------------------------------- | ------------------------------------------------------------------- |
| NestJS                                                  | Extrair backend, preservar comportamento e definir contratos de API |
| Redis                                                   | Medir cache, latência e invalidação                                 |
| Mensageria (RabbitMQ ou BullMQ, a avaliar)              | Importações assíncronas, retries, idempotência e falhas             |
| Elasticsearch                                           | Relevância de busca, indexação e consistência eventual              |
| Mobile (tecnologia a decidir; React Native é candidato) | Reutilização de API, experiência e distribuição móvel               |
| Kubernetes                                              | Orquestração, health checks, recuperação e custos                   |
| Agentes de IA                                           | Extração estruturada, avaliação, conflitos e supervisão humana      |

Docker, OpenAPI e OpenTelemetry podem apoiar experimentos pertinentes. Nenhuma dessas tecnologias adicionais é requisito do MVP. Cada experimento deve registrar hipótese, baseline, implementação isolada, testes, métricas, trade-offs e decisão de incorporar ou descartar. O roadmap específico será elaborado posteriormente; a tabela não fixa ordem ou prazo.

## 9. Processo e rastreabilidade

Para cada incremento: selecionar histórias do PRD → especificar comportamento e critérios de aceite → analisar código e dependências → propor plano e testes → obter aprovação das decisões relevantes → implementar em branch → executar verificações → revisar diff e abrir PR → integrar e atualizar documentação/evidências.

ADRs registram decisões arquiteturais significativas: contexto, alternativas, decisão e consequências. A IA não deve inventar requisitos, contornar controles, declarar testes não executados como aprovados ou executar ações destrutivas/alterações em produção sem autorização.

Relacionar histórias, regras, requisitos não funcionais, issues, testes, PRs e evidências de aprendizagem. Testes demonstram comportamento técnico; experimentos de produto investigam valor para usuários.

I01 compreende catálogo navegável com base controlada e administração mínima por organizadores com aprovação do ADMIN; não é o MVP completo. I02 acrescenta agenda individual, I03 importação e curadoria de múltiplas origens e I04 preparação do piloto, conforme PRD. Segurança e qualidade pertinentes acompanham todas as etapas.

## 10. Próximas decisões e pendências

1. `starter-assessment.md`: concluído como análise estática inicial; verificações dependentes de dependências locais não foram concluídas, conforme o relatório.
2. `architecture.md`: registrar em `docs/engineering/architecture.md` decisões aprovadas sobre stack, limites e organização do código.
3. `data-model.md`: modelar domínio e persistência, respeitando decisões pendentes do PRD.
4. `infrastructure.md`: ambientes, deploy, segredos, custos, backups e observabilidade.
5. `quality-strategy.md`: estratégia de testes e critérios de qualidade.
6. `development-workflow.md`: fluxo com IA, branches, CI e PRs, alinhado ao Guia Mestre.
7. `engineering-lab-roadmap.md`: experimentos técnicos e evidências de aprendizagem.
8. `increment-01-spec.md`: especificação técnica da primeira fatia funcional.

**Pendências explícitas:** dimensionamento, metas, orçamento e pesos são propostas de planejamento, não resultados validados. A análise estática inicial está registrada em `starter-assessment.md`, mas a execução das verificações não foi representativa por falta das dependências locais durante aquela análise. Nenhuma arquitetura física, estratégia de autenticação, provedor de infraestrutura ou tecnologia experimental foi aprovada por este documento. Nenhum código da aplicação foi alterado.
