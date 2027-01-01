# Neximob

Sistema simples para o contador autônomo ou de escritório pequeno: cadastra o cliente uma vez e o sistema cuida da cobrança mensal dos honorários e do checklist de prazos fiscais.

> Nas fontes originais (Documentação do Produto e Briefing), o produto se chamava "Agenda Contábil".

## Documentação

| Documento | Conteúdo |
|---|---|
| [PRD](docs/PRD.md) | Problema, público, objetivos, escopo, roadmap e decisões |
| [SRS](docs/SRS.md) | Requisitos, regras de negócio, modelo de dados e questões |
| [Mapa de fluxo](docs/Mapa%20de%20fluxo.md) | Telas e caminhos do usuário |
| [Direção visual](docs/Dire%C3%A7%C3%A3o%20visual.md) | Visual do app: o que vem da referência, status, histórias de interface e prioridade |
| [Design System](docs/Design%20System.md) | Tokens claro/escuro, contraste WCAG, telas, microcopy e acessibilidade |
| [Arquitetura](docs/Arquitetura.md) | Componentes, esquema físico, segurança, ambientes e publicação |
| [Plano de Engenharia Frontend](docs/Plano%20de%20Engenharia%20Frontend.md) | Desenho de sistemas do app Next.js e tarefas atômicas (`FE-01` a `FE-10`) |
| [Publicação](docs/Publica%C3%A7%C3%A3o.md) | Como colocar no ar em neximob.wdias.tech e como voltar atrás |
| [API](docs/API.md) | O que o front chama para cada tela e ação |
| [ADRs](docs/adr/README.md) | Decisões de arquitetura, uma por arquivo |

## Backend

O backend fica em [`supabase/`](supabase) e cobre as fases F2 (base) e F3 (cobrança por e-mail):

- `supabase/migrations/`: tabelas, regras de acesso (RLS), regras de negócio, funções da tela e rotina diária;
- `supabase/functions/`: Edge Functions (envio dos lembretes, avisos do Resend, alerta da rotina, exclusão de conta);
- `supabase/tests/database/`: 175 testes pgTAP;
- `supabase/setup/agendar_rotina.sql`: agendamento da rotina, rodado uma vez por ambiente.

Para rodar os testes, com o Docker e o [Deno](https://deno.com) instalados (a CLI do Supabase vem no `pnpm install`, na mesma versão do CI):

```bash
pnpm docker:up
pnpm db:test
deno test supabase/functions/_shared
```

Os mesmos testes rodam sozinhos no GitHub Actions a cada pull request ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

O passo a passo de configuração de cada ambiente está na [API](docs/API.md), seção 6.

## Frontend (Next.js + vinext)

O app web fica em [`src/`](src) e usa Next.js 16 (App Router) empacotado com `vinext` para Cloudflare Workers, Tailwind CSS v4, fontes variáveis auto-hospedadas em [`public/fonts/`](public/fonts) e autenticação SSR com Supabase.

### Desenvolvimento local

Tudo roda na sua máquina, em containers Docker: Postgres, login (Auth), API, Edge Functions, Studio e uma caixa de e-mail local. Nada vai para servidor de desenvolvimento.

```bash
pnpm install
pnpm docker:up     # sobe o Supabase local e aplica as migrações
pnpm dev:local     # app em http://127.0.0.1:3000, já ligado ao Supabase local
```

O `dev:local` lê a URL e a chave pública do `supabase status` na hora e passa só essas duas para o app: não precisa de `.env.local`, e as chaves secretas não chegam ao app web (ADR-0004).

| O quê | Endereço |
| --- | --- |
| App | http://127.0.0.1:3000 |
| Studio (ver e editar o banco) | http://127.0.0.1:54323 |
| E-mails de login e senha | http://127.0.0.1:54324 |
| Postgres | `postgresql://postgres:postgres@127.0.0.1:54322/postgres` |

Outros comandos: `pnpm docker:status` (endereços e chaves locais), `pnpm db:reset` (apaga o banco local e reaplica migrações e `seed.sql`), `pnpm docker:down` (para os containers e mantém os dados).

Para usar outro projeto Supabase, copie `.env.example` para `.env.local`, preencha as variáveis e rode `pnpm dev`. Nunca exponha `SUPABASE_SERVICE_ROLE_KEY` no app web.

### Verificações

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Testes por camada (a máquina de dev tem 16 GB): na edição, só o afetado (`pnpm exec vitest run --changed origin/main`); antes do PR, `lint`, `typecheck` e `test`; o build e os testes de banco ficam para o CI. Build na máquina de dev, só pela fila: `pesado -- pnpm build`. No PR, dizer o que rodou e o que ficou para o CI.
