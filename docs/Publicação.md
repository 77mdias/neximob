# Publicação

Como colocar o Neximob no ar em **https://neximob.wdias.tech**: o app num Worker da Cloudflare, o banco e o login no Supabase em São Paulo e os e-mails pelo Resend.

Este roteiro publica em **modo de validação**: planos gratuitos, poucos contadores e dados que podem ser perdidos. O cadastro fica aberto a quem tiver o endereço. Para fechá-lo depois dos convites, desligue os novos cadastros no painel do Supabase, em Authentication. O que falta para abrir ao público está no [fim](#antes-de-abrir-ao-público).

## O que cada peça guarda

| Valor | Onde fica | É segredo? |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `vars` do `wrangler.jsonc` | Não. O que protege os dados são as regras de acesso do banco (RLS) |
| Senha do banco | Gerenciador de senhas | **Sim** |
| `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`, da publicação automática | Ambiente `producao` do GitHub, que só a `main` pode usar | **Sim** |
| Chave do Resend para o login | Painel do Supabase, em Authentication > SMTP | **Sim** |
| Chave do Resend para as funções (boas-vindas e lembretes), segredo do Cron e segredo dos avisos | Segredos das Edge Functions | **Sim** |

Segredo nunca entra no repositório, no `wrangler.jsonc` nem no chat.

## Primeira publicação

Antes de começar: `pnpm exec wrangler login`, com a conta da Cloudflare em que está a zona `wdias.tech`.

### 1. Criar o projeto no Supabase

Crie o projeto `neximob` na região **South America (São Paulo)** e guarde a senha do banco. Anote a referência do projeto (o trecho antes de `.supabase.co`) e a chave pública (`sb_publishable_...`). As duas são públicas.

### 2. Preparar o envio de e-mails

O e-mail embutido do Supabase é só para teste. Sem este passo, quem cria conta não recebe a confirmação.

1. (Feito.) No Resend, cadastre o domínio `neximob.wdias.tech`, na região de São Paulo, e espere ficar **Verified**. É o mesmo endereço do site: os registros ficam em `send.` e `resend._domainkey.`, então um não atrapalha o outro.
2. Confira que o rastreamento de abertura e de clique está desligado nesse domínio (RNF-14).
3. Crie uma chave só do Neximob, com permissão só de envio e restrita a esse domínio.
4. No Supabase, em Authentication > SMTP, preencha: servidor `smtp.resend.com`, porta `465`, usuário `resend`, a chave como senha, remetente `neximob@neximob.wdias.tech` e nome `Neximob`.
5. Em Authentication > Rate Limits, suba o limite de e-mails para 30 por hora.

### 3. Ligar o repositório ao projeto

O endereço e a chave pública já estão em `vars` no `wrangler.jsonc`, e a referência em `[remotes.producao]` no `supabase/config.toml`. Se o projeto mudar, troque nos dois arquivos e **leve a mudança para a `main` antes de publicar**.

```bash
pnpm exec supabase login
```

```bash
pnpm exec supabase link --project-ref fykfknqrhjoooeshutos
```

O `link` guarda em `supabase/.temp` as versões do servidor de produção, e o `pnpm docker:up` pode parar de subir por causa delas. Se acontecer, apague `supabase/.temp/*-version` e `supabase/.temp/storage-migration`.

### 4. Banco e login

Confira o que será aplicado e depois aplique:

```bash
pnpm exec supabase db push --dry-run
```

```bash
pnpm exec supabase db push
```

O mesmo para a configuração do login (endereço do site, limites e e-mails em português). O `diff` precisa citar `[remotes.producao]`, com o endereço `https://neximob.wdias.tech`. Se aparecer `127.0.0.1`, pare: o bloco não foi reconhecido. O `push` mostra cada diferença e pergunta: aceite só a parte de **auth**.

```bash
pnpm exec supabase config diff
```

```bash
pnpm exec supabase config push
```

### 5. Exclusão de conta e boas-vindas

```bash
pnpm exec supabase functions deploy excluir-conta boas-vindas
```

O e-mail de boas-vindas sai pela API do Resend e precisa de dois segredos, cadastrados no painel do Supabase, em **Edge Functions > Secrets**:

- `RESEND_API_KEY`: chave do Resend só para as funções, separada da do login, com permissão só de envio e restrita a `neximob.wdias.tech`.
- `NEXIMOB_EMAIL_REMETENTE`: `neximob@neximob.wdias.tech`.

Sem eles, a pessoa entra normalmente e só o e-mail de boas-vindas não sai. Cadastrar os dois não liga os lembretes.

As outras funções são da rotina de lembretes. Elas ficam para depois que cadastro e painel estiverem conferidos: veja [Ligar os lembretes](#ligar-os-lembretes).

### 6. App

```bash
pnpm run deploy
```

Use `run`: `pnpm deploy` sozinho é outro comando do pnpm. Não pode haver `.env` nem `NEXT_PUBLIC_*` no terminal: esses valores entram no pacote e vencem os do `wrangler.jsonc`. O deploy cria o Worker, o registro de DNS e o certificado de `neximob.wdias.tech`.

### 7. Conferir

- `https://neximob.wdias.tech` mostra a landing.
- Criar conta, receber o e-mail em português, **abrir o link em outro aparelho**, tocar em **Confirmar e entrar** e cair nos primeiros passos.
- Entrar, cadastrar um cliente e ver a cobrança do mês.
- Receber o e-mail de boas-vindas logo depois de confirmar.
- Pedir nova senha, trocar e receber o aviso de senha alterada.
- Excluir a conta de teste.
- Nos logs do Worker, procurar `Exceeded CPU Limit`: o plano gratuito permite 10 ms por pedido.

## Ligar os lembretes

**A partir daqui o sistema manda e-mail de verdade para os clientes dos contadores.** Siga a [API](API.md), seção 6 (variáveis das funções, publicação, agendamento e avisos do Resend), com a chave do Resend e o remetente que as boas-vindas já usam.

## Ligar a proteção contra robôs

O Turnstile confere se quem usa o cadastro, o login e a recuperação de senha é uma pessoa. **A ordem importa:** se o Supabase exigir a verificação antes de o site mostrá-la, ninguém consegue entrar.

1. (Feito.) Na Cloudflare, em **Turnstile**, crie um widget no modo **Managed** para `neximob.wdias.tech`. Ele gera uma chave do site (pública) e uma chave secreta.
2. A chave do site fica em `vars` no `wrangler.jsonc`, como `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Leve para a `main` e espere a publicação terminar.
3. Confira que a verificação aparece em `https://neximob.wdias.tech/entrar`.
4. Só então, no Supabase, em Authentication > Attack Protection, ligue o CAPTCHA, escolha **Turnstile** e cole a chave **secreta**.
5. Entre com uma conta, para confirmar.

Se algo falhar, desligue o CAPTCHA no Supabase: o login volta na hora, sem publicar nada.

Para ver a verificação no desenvolvimento, rode `NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA pnpm dev:local`. É uma chave de teste da Cloudflare, que sempre aprova.

## Próximas publicações

**O app é publicado sozinho.** Depois do merge na `main`, com as verificações verdes, o passo **Publicar em produção** do [CI](../.github/workflows/ci.yml) gera o build e publica.

**O Supabase continua à mão**, porque uma migração errada em produção não tem volta simples. Se o merge mudou migrações, funções, e-mails do login ou o `supabase/config.toml`, o passo para com um erro e o site fica na versão anterior. Então:

1. Atualize a sua cópia, para não aplicar uma versão velha: `git switch main` e `git pull`.
2. Aplique o que mudou, nesta ordem: migrações (`supabase db push`), login (`supabase config push`) e funções (`supabase functions deploy <nome>`).
3. Confira que não sobrou nada: `supabase db push --dry-run` não pode listar migração.
4. No GitHub, em **Actions > CI > Run workflow**, rode na `main`. Rodar à mão pula essa conferência e publica o app.

Enquanto isso não for feito, os próximos merges também esperam.

### Ligar a publicação automática

Uma vez só. O ambiente `producao` do GitHub já existe, só aceita a `main` e já guarda o `CLOUDFLARE_ACCOUNT_ID`. Falta o token: sem ele, a publicação falha a cada merge.

1. Na Cloudflare, em **My Profile > API Tokens > Create Token**, use o modelo **Edit Cloudflare Workers**. Limite à sua conta e à zona `wdias.tech`.
2. Guarde o token no GitHub. O comando pede o valor sem mostrá-lo na tela:

```bash
gh secret set CLOUDFLARE_API_TOKEN --env producao --repo 77mdias/neximob
```

Para publicar do seu computador, `pnpm run deploy` continua valendo, com os cuidados do [passo 6](#6-app).

## Voltar atrás

**Se o CAPTCHA estiver ligado no Supabase, desligue-o antes:** uma versão antiga do site pode não mostrar a verificação, e ninguém entraria.

```bash
pnpm exec wrangler rollback
```

O comando volta o app para a versão anterior. Ele **não** desfaz migrações: mudança no banco se corrige com uma migração nova.

O próximo merge na `main` publica de novo. Antes dele, reverta no código o que causou o problema.

Ele também não para os lembretes. Para isso, rode no editor SQL do Supabase:

```sql
select cron.unschedule('neximob-planejar-lembretes');
select cron.unschedule('neximob-enviar-lembretes');
```

## Antes de abrir ao público

- [x] [Proteção contra robôs](#ligar-a-proteção-contra-robôs) ligada (ADR-0008).
- [ ] Cloudflare Workers pago (o gratuito limita a 10 ms de processamento por pedido) e Supabase pago (o gratuito pausa projeto parado e não faz o backup diário da RNF-12).
- [x] Domínio de envio próprio, `neximob.wdias.tech`, verificado no Resend com SPF, DKIM e DMARC (RNF-14).
- [ ] Datas do calendário fiscal conferidas por um contador.
- [ ] Projeto Supabase separado para testes. Até lá, as prévias de PR ficam sem banco.
