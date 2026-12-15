# Estratégia de testes

[English](strategy.en.md)

## Objetivo

Dar feedback rápido e confiável sobre as jornadas que mais importam para quem usa a loja: criar conta, entrar, encontrar produtos e montar o carrinho. Cada falha deve apontar com clareza o que quebrou e em qual camada.

## Escopo

| Dentro                                                        | Fora                                              |
| ------------------------------------------------------------- | ------------------------------------------------- |
| Autenticação (cadastro, login, logout, credenciais inválidas) | Vulnerabilidades propositais do Juice Shop        |
| Catálogo e busca                                              | Painel administrativo e desafios do placar        |
| Carrinho (adicionar, alterar, remover)                        | Integrações externas (login com Google, passkeys) |
| Controle de acesso básico                                     | Cobertura de código da aplicação                  |
| Acessibilidade das páginas principais                         | Performance (previsto no roadmap)                 |

## Análise de risco

Os requisitos ficam em `coverage/requirements.json`, cada um com área e nível de risco. O risco define a profundidade:

- **Alto** (autenticação, catálogo, adicionar ao carrinho, controle de acesso, checkout): cobertura na API e na UI, e pelo menos um teste `@smoke`.
- **Médio**: cobertura na camada mais barata que prova o comportamento, geralmente a API.
- **Baixo**: um teste de API para o caminho principal.

## Camadas

| Camada         | O que verifica                                                            | Por quê                                        |
| -------------- | ------------------------------------------------------------------------- | ---------------------------------------------- |
| API            | Regras de negócio, contratos (zod), códigos de status, cenários negativos | Rápida, estável e precisa no diagnóstico       |
| UI             | Jornadas de ponta a ponta, integração entre front-end e API               | Prova que o usuário consegue concluir a tarefa |
| Acessibilidade | Violações WCAG 2.1 A/AA graves ou críticas                                | Barreiras de acesso também são defeitos        |

A regra prática: **cada regra é verificada uma vez na camada mais barata que a prova**. A UI não repete validações que a API já cobre, ela confirma que a jornada funciona.

## Dados de teste

- Cada teste cria o próprio usuário com `buildUser()`. E-mails usam o domínio reservado `.test` (RFC 2606) e nunca pertencem a uma pessoa real.
- Dados de referência do catálogo ficam em `src/data/catalog.ts`, num único lugar para facilitar a atualização de versão da aplicação.
- A aplicação roda em container descartável, então não há limpeza manual entre execuções.

## Prevenção de flakiness

- Locators por papel e nome acessível, que refletem o que o usuário vê.
- Asserções com espera automática do Playwright; `waitForTimeout` é proibido pelo ESLint.
- Banners e avisos de cookie são dispensados por cookie, não por clique.
- No CI há 1 retry, com trace guardado na primeira falha. Teste que só passa no retry é contado como _flaky_ e aparece no dashboard para investigação. O retry não esconde o problema.

## Acessibilidade com baseline

O Juice Shop já tem algumas violações conhecidas. Elas ficam registradas em `coverage/a11y-baseline.json`, e o teste falha apenas quando surge uma violação **nova** grave ou crítica. Assim a verificação entra no pipeline sem ficar vermelha para sempre, e a lista de dívidas fica visível no dashboard.

## Critérios de qualidade do pipeline

Um PR só está pronto quando:

1. Lint, checagem de tipos e formatação passam.
2. A suíte de API, a UI no Chromium e no Firefox e a acessibilidade passam, cada uma no seu workflow.
3. Nenhum requisito coberto passa para o estado "falhando".

## Métricas acompanhadas

| Métrica                 | Fonte                                   | Para que serve               |
| ----------------------- | --------------------------------------- | ---------------------------- |
| Taxa de sucesso         | Relatório JSON do Playwright            | Saúde geral da suíte         |
| Testes flaky            | Testes que passaram só no retry         | Confiabilidade dos testes    |
| Duração                 | Relatório JSON                          | Custo do feedback            |
| Cobertura de requisitos | Anotações `covers()` × catálogo         | Rastreabilidade e lacunas    |
| Cobertura de endpoints  | Chamadas dos clientes de API × catálogo | Superfície da API exercitada |

Tudo é publicado no dashboard do GitHub Pages com histórico, e a execução diária mantém os números atualizados mesmo sem commits.
