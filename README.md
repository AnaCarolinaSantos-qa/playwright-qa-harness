# playwright-qa-harness

[![Static checks](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/static-checks.yml/badge.svg)](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/static-checks.yml)
[![API tests](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/api-tests.yml/badge.svg)](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/api-tests.yml)
[![UI tests](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/ui-tests.yml/badge.svg)](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/ui-tests.yml)
[![Accessibility](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/accessibility.yml/badge.svg)](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/accessibility.yml)
[![Quality dashboard](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/quality-dashboard.yml/badge.svg)](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/quality-dashboard.yml)
![Testes](https://img.shields.io/endpoint?url=https%3A%2F%2Fanacarolinasantos-qa.github.io%2Fplaywright-qa-harness%2Fbadges%2Ftests.json)
![Taxa de sucesso](https://img.shields.io/endpoint?url=https%3A%2F%2Fanacarolinasantos-qa.github.io%2Fplaywright-qa-harness%2Fbadges%2Fpass-rate.json)
![Flaky](https://img.shields.io/endpoint?url=https%3A%2F%2Fanacarolinasantos-qa.github.io%2Fplaywright-qa-harness%2Fbadges%2Fflaky.json)
![Cobertura de requisitos](https://img.shields.io/endpoint?url=https%3A%2F%2Fanacarolinasantos-qa.github.io%2Fplaywright-qa-harness%2Fbadges%2Frequirements.json)
![Cobertura de endpoints](https://img.shields.io/endpoint?url=https%3A%2F%2Fanacarolinasantos-qa.github.io%2Fplaywright-qa-harness%2Fbadges%2Fendpoints.json)

**Português** · [English](README.en.md)

Harness de automação de testes com **Playwright + TypeScript** que cobre as camadas de **API, UI e acessibilidade** de uma aplicação web real, com métricas de qualidade publicadas e atualizadas diariamente.

📊 **[Dashboard de qualidade](https://anacarolinasantos-qa.github.io/playwright-qa-harness/)**: tendência de taxa de sucesso e duração, cobertura de requisitos e de endpoints, testes instáveis, histórico de execuções e o relatório completo do Playwright da última execução. Ele é publicado no GitHub Pages pelo workflow `quality-dashboard.yml`, e os badges de métricas acima leem os dados dessa publicação.

## O que é testado

| Suíte          | Projeto Playwright          | Testes          | Cobertura                                                                                                                                                                                                    |
| -------------- | --------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| API            | `api`                       | 15              | Cadastro, e-mail duplicado, login válido e inválido, perguntas de segurança, catálogo e busca com contrato (zod), avaliações, carrinho (adicionar, alterar quantidade, remover) e bloqueio de acesso anônimo |
| UI             | `ui-chromium`, `ui-firefox` | 9 por navegador | Cadastro, login, erro de login, logout, busca com e sem resultado, adicionar e remover do carrinho, e o teste _seed_ dos agentes                                                                             |
| Acessibilidade | `a11y`                      | 3               | Páginas de login, cadastro e catálogo com axe-core (WCAG 2.1 A/AA) e baseline de problemas conhecidos                                                                                                        |

Cada rodada completa executa 36 testes. O único requisito do catálogo ainda sem teste é o checkout (`CHK-01`), que está no roadmap.

## Aplicação sob teste

[OWASP Juice Shop](https://github.com/juice-shop/juice-shop) `v20.5.0` (licença MIT), uma loja virtual com front-end Angular e API REST. Ela roda em um container Docker com versão fixada, localmente e no CI. Assim os testes não dependem de um site de terceiros, de dados de outros usuários nem de rate limit, e o resultado é reproduzível.

> O Juice Shop é intencionalmente inseguro, pois serve para treinamento em segurança. Este harness testa o **comportamento funcional** da aplicação. Encontrar as vulnerabilidades propositais está fora do escopo.

## Stack

| Camada              | Ferramentas                                                               |
| ------------------- | ------------------------------------------------------------------------- |
| Testes              | Playwright Test, TypeScript (strict)                                      |
| Contrato de API     | zod                                                                       |
| Dados de teste      | @faker-js/faker, factories                                                |
| Acessibilidade      | axe-core (`@axe-core/playwright`), WCAG 2.1 A/AA                          |
| Qualidade do código | ESLint (`typescript-eslint`, `eslint-plugin-playwright`), Prettier, `tsc` |
| CI/CD               | GitHub Actions, GitHub Pages                                              |
| Aplicação           | Docker / Docker Compose                                                   |

## Arquitetura

```mermaid
flowchart LR
  subgraph tests[Specs]
    A[tests/api]
    U[tests/ui]
    X[tests/a11y]
  end
  F[fixtures<br/>sessão via API, páginas, clientes]
  C[API clients<br/>+ schemas zod]
  P[Page objects<br/>+ componentes]
  D[Data factories]
  APP[(Juice Shop<br/>Docker)]
  A --> F
  U --> F
  X --> F
  F --> C
  F --> P
  F --> D
  C --> APP
  P --> APP
```

```
├── .claude/agents/            # agentes de teste do Playwright (planner, generator, healer)
├── .github/workflows/
│   ├── _playwright.yml        # job reutilizável: app + um projeto + blob report
│   ├── static-checks.yml      # ESLint, tsc, Prettier
│   ├── api-tests.yml          # projeto api
│   ├── ui-tests.yml           # projetos ui-chromium e ui-firefox
│   ├── accessibility.yml      # projeto a11y
│   └── quality-dashboard.yml  # todas as suítes + publicação no GitHub Pages
├── coverage/
│   ├── requirements.json      # catálogo de requisitos e riscos
│   ├── endpoints.json         # catálogo de endpoints em escopo
│   └── a11y-baseline.json     # problemas de acessibilidade já existentes no app
├── docs/
│   ├── strategy.md            # estratégia de testes (PT)
│   ├── strategy.en.md         # test strategy (EN)
│   └── adr/                   # registros de decisão de arquitetura
├── scripts/build-metrics.mjs  # gera métricas, histórico, badges e o dashboard
├── specs/                     # planos de teste em markdown para os agentes
├── src/
│   ├── a11y/                  # verificação axe com baseline
│   ├── api/clients/           # um cliente por recurso, registra endpoints chamados
│   ├── api/schemas/           # contratos de resposta (zod)
│   ├── config/                # configuração por variáveis de ambiente
│   ├── data/                  # factories e dados de referência
│   ├── fixtures/              # fixtures do Playwright e helper covers()
│   └── ui/                    # page objects (pages/) e componentes (components/)
├── tests/
│   ├── api/                   # autenticação, catálogo, carrinho, controle de acesso
│   ├── ui/                    # jornadas de usuário + seed dos agentes
│   └── a11y/                  # acessibilidade das páginas principais
├── .mcp.json                  # servidor MCP de testes do Playwright
├── CLAUDE.md                  # guia do projeto para agentes
├── docker-compose.yml         # Juice Shop v20.5.0 com healthcheck
└── playwright.config.ts       # projetos api, ui-chromium, ui-firefox e a11y
```

## Estratégia em resumo

A estratégia completa está em [docs/strategy.md](docs/strategy.md). Os pontos principais:

- **Pirâmide de testes.** A maior parte das regras é verificada pela API, que é rápida e estável. A UI fica com as jornadas que o usuário de fato percorre.
- **Setup pela API, verificação pela UI.** Usuários são criados e autenticados pela API e a sessão é injetada no navegador. O teste de UI gasta tempo só com o que está testando.
- **Isolamento de dados.** Cada teste cria o próprio usuário sintético (domínio reservado `.test`). Não existe ordem entre testes e tudo roda em paralelo.
- **Contrato, não só status.** As respostas da API são validadas com schemas zod. Uma mudança de contrato quebra o teste com a lista exata de campos divergentes.
- **Rastreabilidade.** Cada teste declara quais requisitos cobre com `covers('AUTH-01')`. O pipeline cruza isso com o catálogo e mostra o que está coberto, falhando ou descoberto.
- **Combate a flakiness.** Locators por papel acessível, nenhuma espera fixa (`waitForTimeout` é proibido pelo lint), retry apenas no CI e teste que só passa no retry aparece como _flaky_ no dashboard.

## Como executar

Pré-requisitos: Node.js 22+ e Docker.

```bash
npm ci
npx playwright install --with-deps chromium firefox
npm run app:up          # sobe o Juice Shop em http://localhost:3000
npm test                # todos os projetos: api, ui-chromium, ui-firefox, a11y
npm run app:down
```

| Script                                        | O que faz                                   |
| --------------------------------------------- | ------------------------------------------- |
| `npm run test:api`                            | só a suíte de API                           |
| `npm run test:ui`                             | UI no Chromium                              |
| `npm run test:a11y`                           | acessibilidade (axe-core)                   |
| `npm run test:smoke`                          | testes marcados com `@smoke`                |
| `npm run report`                              | abre o relatório HTML do Playwright         |
| `npm run metrics`                             | gera o dashboard local em `site/index.html` |
| `npm run lint` / `typecheck` / `format:check` | verificações estáticas                      |

Variáveis de ambiente opcionais: `BASE_URL` (padrão `http://localhost:3000`), `PW_CHROMIUM_EXECUTABLE` (Chromium já instalado) e `PW_VIDEO=off` (sem gravação de vídeo).

## Pipelines de CI

Cada responsabilidade tem o próprio workflow, e os jobs rodam em paralelo:

| Workflow                | Quando roda                     | O que faz                                                                              |
| ----------------------- | ------------------------------- | -------------------------------------------------------------------------------------- |
| `static-checks.yml`     | Pull request                    | ESLint, `tsc` e Prettier                                                               |
| `api-tests.yml`         | Pull request que muda código    | Projeto `api`, sem instalar navegador                                                  |
| `ui-tests.yml`          | Pull request que muda código    | Projetos `ui-chromium` e `ui-firefox` em paralelo (matriz)                             |
| `accessibility.yml`     | Pull request que muda código    | Projeto `a11y` (axe-core no Chromium), separado da UI funcional                        |
| `quality-dashboard.yml` | Push na `main`, diário e manual | Todas as suítes em paralelo, junta os relatórios e publica o dashboard no GitHub Pages |
| `_playwright.yml`       | Reutilizável                    | Sobe o Juice Shop como serviço, roda um projeto e envia um _blob report_               |

Otimizações: cache do npm e dos navegadores do Playwright (chave pela versão do Playwright), instalação só do navegador necessário, PRs que mudam apenas documentação não rodam testes, execuções antigas do mesmo PR são canceladas e os relatórios dos jobs paralelos são unidos com `playwright merge-reports`.

## Métricas e cobertura

O workflow **Quality dashboard** roda a cada push na `main` e **diariamente às 06:00 (horário de Brasília)**. Em cada execução, `scripts/build-metrics.mjs` lê o relatório JSON do Playwright e publica no GitHub Pages:

- **Taxa de sucesso, duração e testes flaky**, com histórico das últimas 120 execuções.
- **Cobertura de requisitos e riscos**: percentual do catálogo `coverage/requirements.json` coberto por testes que passaram, com a lista do que falta.
- **Cobertura de endpoints**: percentual do catálogo `coverage/endpoints.json` exercitado pelos clientes de API (cada cliente registra os endpoints que chama).
- **Badges** no formato do shields.io e um resumo no job summary do GitHub Actions.

Sobre o que **não** é medido: cobertura de código do Juice Shop. A aplicação é de terceiros e não é instrumentada aqui, então um número de cobertura de linhas não seria honesto. Requisitos, riscos e endpoints dizem mais sobre o que o usuário recebe.

Lacunas atuais aparecem no próprio dashboard, como o fluxo de checkout (`CHK-01`), previsto no roadmap.

Para ver o dashboard localmente sem publicar nada: rode os testes e depois `npm run metrics`, que gera `site/index.html`.

## Uso com agentes de IA

O repositório inclui os [agentes de teste oficiais do Playwright](https://playwright.dev/docs/test-agents), gerados com `npx playwright init-agents --loop=claude`:

- **planner** explora a aplicação e escreve planos de teste em `specs/`;
- **generator** transforma um plano em specs executáveis;
- **healer** executa testes que falham e propõe correções.

Eles usam o servidor MCP de testes do Playwright (`.mcp.json`) e partem de `tests/ui/seed.spec.ts`, que abre o catálogo já logado com um usuário sintético. O [CLAUDE.md](CLAUDE.md) resume comandos, estrutura e convenções do projeto para qualquer agente. Suba a aplicação com `npm run app:up` antes de usar os agentes.

## Como adicionar um teste

1. Use as fixtures de `@src/fixtures` (`session`, `authenticatedPage`, page objects e clientes).
2. Declare o que o teste cobre: `{ tag: ['@smoke'], annotation: covers('BSK-02') }`. Requisito novo entra em `coverage/requirements.json`.
3. Siga Arrange / Act / Assert, prepare dados pela API e verifique pela camada que está sob teste.
4. Antes de abrir o PR, rode `npm run lint && npm run typecheck && npm run format:check` e confirme a estabilidade com `npx playwright test <arquivo> --repeat-each=5`.

## Roadmap

- [ ] Checkout completo com endereço e pagamento (`CHK-01`)
- [ ] Testes de regressão visual
- [ ] Testes de carga com k6 nos endpoints críticos
- [ ] Execução em mais navegadores (WebKit) e viewport mobile

## Licença

[MIT](LICENSE). O OWASP Juice Shop é um projeto independente, distribuído sob sua própria licença MIT.
