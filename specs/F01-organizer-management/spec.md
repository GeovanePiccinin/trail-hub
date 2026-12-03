# F01 — Gerenciamento de organizadores

**Data:** 2026-12-02  
**Status:** implementada e submetida a testes automatizados; validação manual
e revisão de acessibilidade pendentes.

## Contexto e objetivo

O ADMIN precisa manter organizações para preparar o catálogo, sem conceder
acesso automaticamente. Uma organização pode ter vários usuários, cada
ORGANIZER pertence a uma única organização, e suas contas serão tratadas na F02.

## Histórias de usuário e cenários de aceite

### US1 — Cadastrar e consultar (P1)

Como ADMIN, quero cadastrar uma organização inativa e consultar seus dados.

- Nome comercial válido cria registro inativo com slug único e estável; sem nome
  ou com contato preenchido inválido, o cadastro é recusado.
- Posso listar, pesquisar por nome e filtrar ativos ou inativos; posso visualizar
  os dados. Listagem vazia, carregamento e falha são apresentados claramente.
- Dois nomes iguais ou equivalentes não geram slugs duplicados, inclusive sob
  concorrência. Uma falha de persistência não é apresentada como sucesso.

### US2 — Editar cadastro (P2)

Como ADMIN, quero corrigir dados sem alterar o endereço público da organização.

- Nome, descrição e canais podem ser alterados; o slug permanece igual.
- Salvar uma organização ativa sem ao menos um canal preenchido e válido é
  impedido com mensagem explicativa; não ocorre inativação automática.
- Uma organização inativa pode ser salva sem canais. O salvamento pelo ADMIN
  confirma a autorização dos canais adicionados ou alterados.

### US3 — Ativar e inativar (P3)

Como ADMIN, quero controlar a atividade da organização sem apagar seu histórico.

- A ativação, após confirmação, exige pelo menos um WhatsApp, Instagram ou site
  preenchido e válido. A ação do ADMIN confirma que os canais cadastrados foram
  conferidos e autorizados para divulgação.
- A inativação, após confirmação, impede operações protegidas dos usuários
  vinculados e invalida suas sessões; após reativação, sessões anteriores
  continuam inválidas e é necessário novo login. O login é recusado enquanto a
  organização estiver inativa.
- Reativação não altera os estados individuais de usuários ou passeios.
- Qualquer tentativa sem autenticação ou sem papel ADMIN é recusada no servidor,
  inclusive por chamada direta; os dados não são alterados.
- Criação, edição, ativação e inativação bem-sucedidas são auditadas com ator,
  ação, alvo e momento, sem registrar credenciais ou contatos no log.

## Requisitos

### Funcionais e regras de negócio

- **FR-01:** permitir listagem paginada, busca por nome e filtro de situação,
  visualização individual, cadastro e edição pelo ADMIN.
- **FR-02:** exigir nome comercial não vazio; descrição, WhatsApp, Instagram e
  site são opcionais. Normalizar os canais, tratar vazios como ausentes e exigir
  formato válido para qualquer canal informado.
- **FR-03:** gerar slug único no cadastro, normalizando caracteres e removendo
  acentos; tratar resultado vazio e colisões concorrentes. Preservá-lo nas edições.
- **FR-04:** criar organizações inativas; somente ADMIN pode mudar a situação,
  em operação própria e com confirmação explícita.
- **FR-05:** ativação e edição de organização ativa exigem ao menos um canal
  válido; a confirmação administrativa não cria registro de autorização por
  canal no schema. Validade de formato não comprova existência ou titularidade.
- **FR-06:** negar acesso protegido a contas inativas e a usuários de
  organização inativa. Na transição de ativa para inativa, incrementar
  atomicamente a versão de sessão da organização; validar versão, vínculo e
  estados atuais no servidor. A reativação não restaura sessões anteriores e
  sessões ADMIN não são afetadas pela mudança de situação da organização.
- **FR-07:** não oferecer exclusão física; mudança de situação não modifica
  estados de contas ou passeios.
- **FR-08:** proteger e auditar operações administrativas no servidor. Uma
  alteração não deve ser confirmada sem sua auditoria correspondente.

### Segurança e requisitos não funcionais

- A atividade e o papel atuais devem ser verificados no servidor, sem confiar
  somente em controles visuais ou informações antigas da sessão. Erros não
  devem expor credenciais, dados internos ou detalhes sensíveis.
- Atualizações concorrentes não podem deixar uma organização ativa sem canal
  válido, duplicar slug ou fazer sessão revogada voltar a ser aceita.
- Os testes devem cobrir cenários normais, inválidos, autorização, concorrência,
  auditoria e erros; componentes devem ser acessíveis e reutilizar os padrões
  do projeto.
- O catálogo futuro deve ocultar organizações inativas em todas as superfícies;
  isso depende de implementação futura e não deve ser anunciado como funcional.

### Entidades e limites

Organização: nome, slug, situação, descrição e canais. Usuários se vinculam à
organização, mas cadastro de contas, convite, primeiro acesso e recuperação de
senha ficam fora da F01. Links seguros, temporários e de uso único serão
especificados na F02. Roteiros, passeios, catálogo e moderação de ofertas também
não fazem parte desta feature.

## Critérios de sucesso

1. Os três fluxos administrativos e todos os cenários acima são demonstráveis
   em ambiente de teste; 100% das tentativas de acesso não autorizado exercitadas
   são recusadas.
2. Nos testes de concorrência, não há slug duplicado, organização ativa sem
   contato válido nem aceitação de sessão anterior à inativação.
3. Criação, edição e mudanças de situação bem-sucedidas possuem evento de
   auditoria correspondente; uma falha de auditoria não confirma a alteração.

## Premissas e dependências

- Os formatos e o mecanismo de slug e sessões foram aprovados; detalhes e
  limites técnicos adicionais estão no [plano](plan.md). A validação dos
  canais é sintática, sem chamada externa.
- A política de edição do perfil que afeta ofertas já aprovadas ainda não foi
  ratificada. Como catálogo e ofertas não existem na F01, a definição e os
  testes de invalidação de aprovação são bloqueadores da publicação futura.
- A reavaliação de elegibilidade e remoção de ofertas de todas as superfícies
  públicas permanecem testes dependentes de funcionalidades futuras.
