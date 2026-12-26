# Publicação

Como colocar o Neximob no ar em **https://neximob.wdias.tech**: o app num Worker da Cloudflare, o banco e o login no Supabase em São Paulo e os e-mails pelo Resend.

Este roteiro publica em **modo de validação**: planos gratuitos, poucos contadores e dados que podem ser perdidos. O cadastro fica aberto a quem tiver o endereço. Para fechá-lo depois dos convites, desligue os novos cadastros no painel do Supabase, em Authentication. O que falta para abrir ao público está no [fim](#antes-de-abrir-ao-público).

## O que cada peça guarda

| Valor | Onde fica | É segredo? |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `vars` do `wrangler.jsonc` | Não. O que protege os dados são as regras de acesso do banco (RLS) |
| Senha do banco | Gerenciador de senhas | **Sim** |
| Chave do Resend para o login | Painel do Supabase, em Authentication > SMTP | **Sim** |
| Chave do Resend para os lembretes, segredo do Cron e segredo dos avisos | Segredos das Edge Functions | **Sim** |

Segredo nunca entra no repositório, no `wrangler.jsonc` nem no chat.

## Primeira publicação

Antes de começar: `pnpm exec wrangler login`, com a conta da Cloudflare em que está a zona `wdias.tech`.

### 1. Criar o projeto no Supabase

Crie o projeto `neximob` na região **South America (São Paulo)** e guarde a senha do banco. Anote a referência do projeto (o trecho antes de `.supabase.co`) e a chave pública (`sb_publishable_...`). As duas são públicas.

### 2. Preparar o envio de e-mails

O e-mail embutido do Supabase é só para teste. Sem este passo, quem cria conta não recebe a confirmação.

1. No Resend, adicione o domínio `mail.neximob.wdias.tech` e crie na Cloudflare os registros que ele pedir (SPF, DKIM e DMARC).
2. Desligue o rastreamento de abertura e de clique (RNF-14).
3. Crie uma chave só de envio, restrita a esse domínio.
4. No Supabase, em Authentication > SMTP, preencha: servidor `smtp.resend.com`, porta `465`, usuário `resend`, a chave como senha e o remetente `Neximob <conta@mail.neximob.wdias.tech>`.
5. Em Authentication > Rate Limits, suba o limite de e-mails para 30 por hora.

### 3. Ligar o repositório ao projeto

1. Em `wrangler.jsonc`, acrescente a `vars` o endereço (`https://<referência>.supabase.co`) e a chave pública.
2. No fim de `supabase/config.toml`, tire o comentário do bloco `[remotes.producao]` e coloque a referência.
3. **Leve as duas mudanças para a `main` antes de continuar.** Se ficarem só na sua máquina, o próximo deploy sai sem o endereço do Supabase e derruba o login.
4. Entre na CLI e ligue o projeto:

```bash
pnpm exec supabase login
```

```bash
pnpm exec supabase link --project-ref <referência>
```

### 4. Banco e login

Confira o que será aplicado e depois aplique:

```bash
pnpm exec supabase db push --dry-run
```

```bash
pnpm exec supabase db push
```

O mesmo para a configuração do login (endereço do site, limites e e-mails em português). O `diff` precisa citar `[remotes.producao]`, com o endereço `https://neximob.wdias.tech`. Se aparecer `127.0.0.1`, pare: o bloco do passo 3 não foi reconhecido. O `push` mostra cada diferença e pergunta: aceite só a parte de **auth**.

```bash
pnpm exec supabase config diff
```

```bash
pnpm exec supabase config push
```

### 5. Exclusão de conta

```bash
pnpm exec supabase functions deploy excluir-conta
```

As outras três funções são da rotina de lembretes. Elas ficam para depois que cadastro e painel estiverem conferidos: veja [Ligar os lembretes](#ligar-os-lembretes).

### 6. App

```bash
pnpm run deploy
```

Use `run`: `pnpm deploy` sozinho é outro comando do pnpm. Não pode haver `.env` nem `NEXT_PUBLIC_*` no terminal: esses valores entram no pacote e vencem os do `wrangler.jsonc`. O deploy cria o Worker, o registro de DNS e o certificado de `neximob.wdias.tech`.

### 7. Conferir

- `https://neximob.wdias.tech` mostra a landing.
- Criar conta, receber o e-mail em português, **abrir o link em outro aparelho** e cair nos primeiros passos.
- Entrar, cadastrar um cliente e ver a cobrança do mês.
- Pedir nova senha e trocar.
- Excluir a conta de teste.
- Nos logs do Worker, procurar `Exceeded CPU Limit`: o plano gratuito permite 10 ms por pedido.

## Ligar os lembretes

**A partir daqui o sistema manda e-mail de verdade para os clientes dos contadores.** Siga a [API](API.md), seção 6 (variáveis das funções, publicação, agendamento e avisos do Resend), com `NEXIMOB_EMAIL_REMETENTE` em `lembretes@mail.neximob.wdias.tech`.

## Próximas publicações

Depois do merge na `main`, com o CI verde: primeiro as migrações (`supabase db push`), depois o que tiver mudado em login (`supabase config push`) e funções (`supabase functions deploy <nome>`), e por fim o app (`pnpm run deploy`).

## Voltar atrás

```bash
pnpm exec wrangler rollback
```

O comando volta o app para a versão anterior. Ele **não** desfaz migrações: mudança no banco se corrige com uma migração nova.

Ele também não para os lembretes. Para isso, rode no editor SQL do Supabase:

```sql
select cron.unschedule('neximob-planejar-lembretes');
select cron.unschedule('neximob-enviar-lembretes');
```

## Antes de abrir ao público

- [ ] Cloudflare Workers pago (o gratuito limita a 10 ms de processamento por pedido) e Supabase pago (o gratuito pausa projeto parado e não faz o backup diário da RNF-12).
- [ ] Turnstile no cadastro, no login e na recuperação de senha (ADR-0008).
- [ ] Página com botão para confirmar o e-mail. Hoje o link confirma ao ser aberto, e um antivírus de e-mail que visita links pode gastá-lo antes da pessoa.
- [ ] Datas do calendário fiscal conferidas por um contador.
- [ ] Projeto Supabase separado para testes. Até lá, as prévias de PR ficam sem banco.
