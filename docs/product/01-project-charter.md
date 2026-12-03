# Project Charter — Hub Trekking & Ecoturismo

> **Nome de trabalho:** Trekking Hub  
> **Versão:** 0.1 — proposta para aprovação  
> **Data:** 1 de dezembro de 2026  
> **Status:** iniciação; hipóteses de produto ainda não validadas  
> **Referência inicial:** Documento Compilado do Projeto e protótipo `mvp-trailshub-2.html`  
> **Local no repositório:** `docs/product/01-project-charter.md`

## 1. Propósito do documento

Este Project Charter (termo de abertura do projeto) estabelece por que o projeto existe, quais resultados pretende alcançar, seus limites iniciais e como será conduzido. É a referência comum para decisões de produto, engenharia e aprendizagem. Não substitui a pesquisa com usuários, a matriz de conhecimentos, o backlog nem as especificações técnicas.

O projeto possui duas finalidades complementares: investigar e desenvolver um produto digital potencialmente útil para o mercado de trekking e ecoturismo; e utilizar sua evolução como ambiente de aprendizagem aplicada de gestão de produtos e engenharia de software.

## 2. Visão do produto

Criar um hub regional de descoberta e organização de passeios de trekking, cachoeiras, travessias e expedições, conectando caminhantes e organizadores por meio de informações estruturadas, agendas comparáveis e sinais de interesse que auxiliem o planejamento de novas saídas.

A região de Belo Horizonte e Minas Gerais é o recorte inicial. A expansão para outras regiões deverá depender de evidências de adoção e da capacidade de replicar a operação, e não apenas de capacidade técnica.

**Visão de longo prazo:** tornar o hub uma referência para descobrir o próximo passeio e ajudar organizadores a decidir quais experiências oferecer, quando e para qual público.

## 3. Contexto e problema

A concepção inicial parte da observação de que a divulgação de passeios está dispersa entre grupos de WhatsApp, publicações e stories de Instagram, flyers e sites próprios. Essa dispersão pode dificultar a descoberta, a comparação e a atualização das informações.

| Público | Problema percebido | Resultado desejado |
|---|---|---|
| Caminhantes | Consultar vários canais para comparar datas, destinos, dificuldade, preços e embarque. | Encontrar experiências adequadas em menos tempo e com informação suficiente para decidir. |
| Organizadores | Publicar e atualizar agendas, responder dúvidas repetidas e divulgar vagas em canais dispersos. | Manter uma vitrine compartilhável e reduzir retrabalho. |
| Organizadores | Assumir compromissos logísticos sem conhecer suficientemente a demanda. | Obter sinais de interesse antes de confirmar novas saídas. |
| Organizadores | Dificuldade de preencher vagas liberadas por cancelamentos. | Identificar interessados que optaram por receber avisos de disponibilidade. |

Essas dores constituem hipóteses de partida, não resultados comprovados de pesquisa. A descoberta deverá verificar frequência, intensidade, alternativas existentes e disposição de adotar outra ferramenta.

## 4. Públicos e partes interessadas

| Parte interessada | Papel no produto ou projeto |
|---|---|
| Caminhante iniciante | Busca experiências compatíveis com preparo, disponibilidade e confiança. |
| Caminhante experiente | Busca variedade, travessias, expedições e comparação entre grupos. |
| Organizador | Publica passeios, mantém informações atualizadas e avalia demanda. |
| Equipe de produto | Pesquisa problemas, define hipóteses, prioridades e resultados. |
| Equipe de engenharia | Projeta, implementa, testa, opera e evolui a solução. |
| Participantes da formação | Exercitam competências por meio de entregas reais e justificadas. |
| Responsável pelo projeto | Aprova escopo, critérios de passagem e decisões relevantes. |

Os perfis de caminhante são proto-personas (perfis hipotéticos), a serem refinados com pesquisa. Pessoas responsáveis, composição do time e disponibilidade ainda serão definidas.

## 5. Proposta de valor e posicionamento

**Para caminhantes:** um ponto de consulta para descobrir, comparar e acompanhar passeios de diferentes organizadores, com acesso às informações necessárias para decidir e entrar em contato.

**Para organizadores:** uma vitrine de agenda compartilhável, associada a mecanismos que poderão apoiar a identificação de demanda e recuperação de vagas.

O hub começa como facilitador de descoberta e relacionamento, não como operador de viagens ou intermediador obrigatório de pagamentos. A continuidade do relacionamento via WhatsApp é uma hipótese de redução de atrito, não uma dependência irrevogável.

Referências iniciais para benchmarking: agendas de grupos locais, WhatsApp, Instagram, Booking e Sympla. O estudo posterior deverá identificar mecanismos úteis, concorrentes diretos e indiretos, lacunas e alternativas de diferenciação, sem pressupor equivalência entre esses serviços.

## 6. Estado atual: protótipo de exploração

O arquivo referenciado como `mvp-trailshub-2.html` materializa a proposta de experiência em uma interface navegável. Ele inclui catálogo com filtros, detalhes do passeio, vitrines de organizadores, favoritos, wishlist de destinos, votação de agenda prévia e Radar do Organizador com sinais simulados de demanda e repescagem. O protótipo não foi incluído entre os arquivos incorporados ao repositório nem inspecionado nesta etapa.

O protótipo utiliza HTML, JavaScript, Tailwind via CDN, dados de demonstração, armazenamento local no navegador e mecanismo de leitura de CSV. Não comprova a existência de uma operação multiusuário, persistência compartilhada, autenticação ou controle de acesso ao Radar. Contagens, contatos e registros simulados não constituem evidência de mercado.

**Decisão de partida:** preservar o protótipo como referência de descoberta e experiência, sem tratá-lo como arquitetura definitiva ou presumir que todas as funcionalidades nele representadas entrarão no primeiro lançamento.

## 7. Objetivos do projeto

### 7.1 Produto

- Validar se a fragmentação das informações é uma dor relevante para caminhantes e organizadores.
- Identificar um recorte regional e um conjunto inicial de organizadores capazes de manter uma agenda útil e atualizada.
- Investigar se uma experiência de busca e comparação melhora a descoberta e o contato com organizadores.
- Avaliar, de forma incremental, a utilidade de vitrines, sinais de demanda, agenda prévia e mecanismos de repescagem.
- Produzir evidências que orientem continuidade, mudança de direção ou interrupção do produto.

### 7.2 Engenharia

- Construir uma aplicação web funcional, confiável, acessível e evolutiva, com dados persistentes e regras de negócio verificáveis.
- Relacionar decisões de produto a requisitos, modelagem de domínio e de dados, arquitetura e implementação.
- Exercitar TypeScript, React, Next.js, SQL, APIs, testes e práticas profissionais de entrega e operação.
- Empregar arquitetura, princípios SOLID e padrões de projeto quando resolverem problemas concretos, documentando seus custos e benefícios.
- Utilizar IA de forma assistida e verificável, sem substituir entendimento do domínio, revisão de código, testes ou responsabilidade humana.

### 7.3 Aprendizagem

- Consolidar competências de descoberta, pesquisa, benchmarking, validação, priorização, métricas e evolução de produto.
- Consolidar competências de modelagem ER, programação, arquitetura, qualidade, segurança e engenharia de software.
- Desenvolver capacidade de explicar decisões, analisar alternativas, investigar falhas e entregar software que funcione em condições reais.

O sucesso pedagógico não depende da confirmação comercial da ideia. Uma hipótese refutada, acompanhada de evidências e de uma decisão bem fundamentada, também é uma entrega válida de aprendizagem.

## 8. Escopo e estratégia de evolução

A proposta completa é mais ampla do que o primeiro produto utilizável. Recomenda-se separar três recortes.

| Recorte | Conteúdo | Condição |
|---|---|---|
| Protótipo de descoberta | Interface existente, entrevistas, testes de usabilidade e experimentos manuais. | Pode ser usado antes de desenvolver infraestrutura de produção. |
| MVP candidato | Catálogo de passeios confirmados, informações padronizadas, busca/filtros, detalhes, identificação do organizador e encaminhamento ao contato; gestão dos próprios passeios pelo organizador, com aprovação prévia do ADMIN. | Escopo sujeito à validação; administração e autorização são requisitos desde I01. |
| Evoluções candidatas | Favoritos persistentes, wishlist, agenda prévia, Radar privado, lista de interesse e repescagem. | Implementação condicionada a evidência, prioridade e viabilidade. |

**Fora do escopo inicial:** checkout, pagamentos, comissões, emissão de bilhetes, reserva garantida, gestão completa de transporte, seguros, rastreamento de trilhas, aplicativos nativos, expansão nacional e automações avançadas de WhatsApp. Não são exclusões permanentes.

A disponibilidade de um passeio deverá ser distinguida de uma reserva confirmada. Favoritar, incluir um destino na wishlist, votar e solicitar aviso de vaga são ações semanticamente distintas e não devem ser confundidas.

## 9. Hipóteses e experimentos iniciais

| ID | Hipótese | Experimento proposto | Evidência esperada |
|---|---|---|---|
| H01 | Caminhantes têm dificuldade relevante para comparar passeios. | Entrevistas e observação de uma busca real nos canais atuais. | Exemplos recorrentes de esforço, informação ausente ou oportunidades perdidas. |
| H02 | Um catálogo agregado melhora a descoberta. | Teste de tarefas equivalentes com canais atuais e protótipo, alternando a ordem quando possível. | Tempo, sucesso, erros e percepção de utilidade. |
| H03 | Organizadores valorizam uma vitrine compartilhável. | Piloto manual com agendas reais e compartilhamento pelos próprios grupos. | Uso espontâneo, atualização e interesse em continuar. |
| H04 | Wishlist e votos oferecem sinais úteis de demanda. | Coletar interesses de forma consentida e comparar com contatos ou participação posterior. | Evidências de que sinais influenciam decisões reais, sem equipará-los a reservas. |
| H05 | Avisos de vagas ajudam a preencher cancelamentos. | Piloto manual com interessados que solicitaram aviso. | Contatos efetivos e preenchimento de vagas atribuível ao processo. |

Amostras, duração, limiares e regras de decisão deverão ser definidos antes de cada experimento. Evitar perguntas que induzam aprovação da ideia e registrar evidências contrárias.

## 10. Indicadores e critérios de sucesso

### Produto

Indicador principal candidato: **conexões qualificadas entre caminhantes e organizadores por período**, inicialmente aproximadas por ações de contato originadas em passeios elegíveis. Cliques não equivalem a contatos efetivos nem a vendas; essa distinção deve ser preservada.

| Indicador | Definição inicial |
|---|---|
| Oferta ativa | Passeios futuros publicados com informação mínima completa e atualização dentro do prazo acordado. |
| Cobertura regional | Organizadores ativos e variedade de datas e destinos atendidos. |
| Sucesso de descoberta | Participantes que encontram um passeio compatível / participantes que tentam encontrá-lo. |
| Taxa de encaminhamento | Sessões elegíveis com ação de contato / sessões elegíveis. |
| Retenção de organizadores | Organizadores de uma coorte que continuam publicando ou atualizando em período subsequente. |
| Utilidade dos sinais de demanda | Decisões documentadas de organizadores apoiadas por sinais de interesse, quando houver dados suficientes. |

### Engenharia

- Fluxos críticos executáveis de ponta a ponta, com critérios de aceitação e testes proporcionais ao risco.
- Integridade dos dados, validação de entradas e permissões verificadas no servidor quando aplicáveis.
- Deploy reproduzível, recuperação planejada, observabilidade básica e tratamento adequado de falhas.
- Nenhum defeito crítico conhecido de segurança ou privacidade no recorte liberado.

### Aprendizagem

- Cada etapa gera evidência de produto, artefato técnico e registro de decisões, além de implementação quando pertinente.
- Participantes conseguem explicar o problema, a solução, os trade-offs e as verificações realizadas.
- Entregas avaliadas pela correção, clareza, qualidade e capacidade de evolução, não por volume de código.

Não há baseline ou metas quantitativas confirmadas. Elas serão definidas a partir da descoberta e do desenho de cada piloto.

## 11. Estratégia integrada de execução

A unidade de trabalho será uma etapa de evolução do produto. Gestão de produtos e engenharia não serão trilhas isoladas: cada decisão de negócio cria perguntas técnicas e cada restrição técnica informa as decisões de produto.

| Etapa | Frente de produto | Frente de engenharia | Entrega ou evidência principal |
|---|---|---|---|
| 0. Descoberta | Problema, públicos, alternativas, benchmarking. | Leitura crítica do protótipo e linguagem do domínio. | Mapa de problemas, atores e hipóteses. |
| 1. Validação | Entrevistas, experimentos e testes de experiência. | Prototipagem, análise de viabilidade e riscos. | Relatório de evidências e decisão de continuidade. |
| 2. Planejamento | Recorte do MVP, prioridades e backlog. | Modelagem ER, arquitetura inicial, requisitos não funcionais e ambiente. | Backlog inicial, modelo de dados e decisões de arquitetura. |
| 3. Catálogo | Descoberta e comparação de passeios. | SQL, APIs, TypeScript, React/Next.js, filtros e testes. | Primeiro incremento utilizável de catálogo. |
| 4. Vitrine | Proposta de valor e fluxo do organizador. | Autenticação, autorização por propriedade e CRUD; iniciado em I01. | Gestão de agenda com aprovação administrativa e vitrine compartilhável. |
| 5. Wishlist | Interesse latente e comportamento. | Relacionamentos, eventos e agregações. | Sinais de interesse persistentes e corretamente interpretados. |
| 6. Agenda prévia | Planejamento orientado por demanda. | Regras de negócio, estados, votação e consistência. | Experimento de agenda prévia e leitura de resultados. |
| 7. Repescagem | Recuperação de vagas e consentimento. | Concorrência, idempotência, eventos e notificações. | Fluxo de aviso de disponibilidade com controle de acesso. |
| 8. Evolução | Métricas, retenção, monetização e expansão. | Performance, observabilidade, segurança e evolução arquitetural. | Avaliação do piloto e roadmap fundamentado. |

Esta sequência é um mapa preliminar de aprendizagem, não um compromisso de entrega comercial de todas as funcionalidades. Etapas posteriores dependem das evidências e podem ser reordenadas, simplificadas ou descartadas. Segurança, testes e qualidade são transversais desde o início.

## 12. Diretrizes técnicas iniciais

- Stack candidata: TypeScript, React, Next.js e banco relacional PostgreSQL. A escolha final e as ferramentas complementares serão registradas em decisões arquiteturais (ADRs).
- Preferir arquitetura modular simples e incrementos verticais (da interface à persistência), evitando microsserviços ou abstrações prematuras.
- Modelar conceitos de domínio antes de consolidar tabelas: Organizador, Destino, RoteiroBase e PasseioAgendado são candidatos; favoritos, interesses, votos e disponibilidade exigirão modelagem própria conforme regras validadas.
- Aplicar validação no servidor, migrações versionadas, testes automatizados, revisão via pull request, integração contínua (CI) e ambientes separados quando pertinentes.
- Documentar requisitos funcionais e não funcionais, contratos, decisões e condições de falha relevantes.
- Tratar dados externos, inclusive CSV, como não confiáveis; evitar inserção insegura de conteúdo em HTML.
- Não expor dados pessoais ou indicadores privados no perfil público do organizador. Implementar autorização baseada nas relações reais entre usuários e organizações.
- Manter dados sintéticos de demonstração separados de dados reais. Não apresentar contagens simuladas como evidências.

A escolha de framework, serviço de hospedagem, ORM e arquitetura detalhada não é uma decisão encerrada por este Charter.

## 13. Governança e responsabilidades

| Papel | Responsabilidade |
|---|---|
| Responsável pelo projeto | Aprovar Charter, mudanças relevantes de escopo e continuidade. |
| Product Manager / PO | Conduzir descoberta, priorizar oportunidades e backlog, acompanhar resultados e critérios de aceitação. |
| Engenharia | Avaliar viabilidade, projetar, implementar, testar, operar e comunicar riscos. |
| UX / pesquisa | Planejar entrevistas, testes de experiência e acessibilidade. |
| Participantes / facilitadores | Executar atividades, revisar decisões e consolidar aprendizagens. |
| Organizadores parceiros | Validar processos e manter informações conforme acordo do piloto. |

Os papéis são funcionais e podem ser acumulados pela mesma pessoa. Não pressupõem contratação de uma equipe completa.

Decisões relevantes terão registro de contexto, alternativas, evidências, decisão e consequências. O backlog será a fonte de prioridades de execução; o Charter será revisto quando houver mudança significativa de propósito ou limites.

## 14. Riscos, premissas e dependências

| Risco | Mitigação inicial |
|---|---|
| Oferta insuficiente e baixa densidade regional. | Começar com recorte geográfico e parceiros limitados; testar utilidade antes de expandir. |
| Informações desatualizadas. | Definir responsável, data de atualização e rotina de verificação; expirar ofertas obsoletas. |
| Baixa adesão dos organizadores. | Investigar o fluxo atual e minimizar trabalho duplicado; testar publicação assistida. |
| Confundir interesse com intenção de compra. | Separar eventos e medir resultados posteriores quando possível. |
| Exposição de dados pessoais e contato indesejado. | Minimização, controle de acesso, finalidade clara, base legal adequada e opção de deixar de receber avisos. |
| Informações incorretas sobre dificuldade ou logística. | Atribuir responsabilidade pela informação, indicar origem e atualização e facilitar correção. |
| Escopo técnico excessivo para a aprendizagem. | Incrementos pequenos, revisão de prioridades e abstrações motivadas por necessidades reais. |
| Dependência de código gerado por IA sem compreensão. | Exigir revisão humana, testes e explicação das decisões críticas. |
| Dependência de serviços externos. | Avaliar limites, custos, termos e alternativas antes de integrar. |

Premissas a verificar: acesso a caminhantes e organizadores para pesquisa; disponibilidade de dados reais autorizados; disposição de parceiros para manter agendas; viabilidade de operação regional. Dependências ainda abertas: equipe, orçamento, calendário, infraestrutura e avaliação jurídica/privacidade antes de operação pública.

## 15. Critérios de passagem e definição de pronto

| Marco | Condição para avançar |
|---|---|
| Iniciação → descoberta | Charter aprovado; objetivos, limites e responsáveis pela pesquisa definidos. |
| Descoberta → planejamento do MVP | Evidências documentadas; problema priorizado; público e hipótese de valor explícitos; decisão de avançar registrada. |
| Planejamento → implementação | Recorte e backlog priorizados; dados e critérios de aceitação definidos; riscos críticos identificados. |
| Implementação → piloto | Fluxos críticos verificados; dados reais autorizados; controles de segurança e privacidade adequados; suporte e atualização definidos. |
| Piloto → evolução | Resultados comparados com critérios previamente definidos; decisão de continuar, alterar ou interromper registrada. |

Uma entrega técnica é considerada pronta quando atende aos critérios de aceitação, tem verificações pertinentes ao risco, revisão concluída, documentação necessária atualizada e nenhuma falha impeditiva conhecida. A definição será refinada pela equipe, sem reduzir os controles essenciais.

## 16. Organização proposta dos artefatos

```text
trekking-hub/
├── docs/
│   ├── product/
│   │   └── 01-project-charter.md
│   ├── engineering/
│   │   └── adr/
│   └── learning/
│       ├── 02-matriz-de-conhecimentos.md
│       └── 03-guia-mestre-execucao-aprendizagem.md
├── learning/          # materiais didáticos por etapa
├── prototype/         # referência inicial preservada
├── src/               # aplicação
├── tests/             # testes conforme estrutura adotada
└── .github/           # governança e automação
```

Os dois próximos artefatos fundadores serão a Matriz de Conhecimentos (competências, progressão, evidências de domínio) e o Guia Mestre de Execução e Aprendizagem (metodologia, atividades, entregáveis, critérios de qualidade e uso de IA). Os documentos de descoberta, backlog, modelagem e arquitetura serão produzidos nos momentos apropriados, evitando transformar hipóteses em requisitos prematuramente.

## 17. Aprovação e questões em aberto

| Decisão | Situação |
|---|---|
| Propósito duplo e integração das frentes | Direcionamento estabelecido. |
| Recorte inicial em BH/MG | Direcionamento inicial; delimitação operacional a validar. |
| MVP de catálogo e contato | Proposta para validação e aprovação. |
| Stack candidata e organização do repositório | Propostas técnicas, não decisões definitivas. |
| Público e nível dos participantes, carga horária e formato de participação | A definir na matriz e no guia mestre. |
| Parceiros, equipe, orçamento, calendário, metas e modelo de receita | A definir mediante descoberta e planejamento. |

**Aprovação do Charter:** pendente. A aprovação autoriza a iniciação e o planejamento da descoberta; não representa aprovação automática de investimento, lançamento público ou escopo integral.

---

**Princípio orientador:** aprender a decidir qual software merece ser construído e a construí-lo profissionalmente, de modo que cada incremento tenha propósito, evidência, qualidade e possibilidade de evolução.
