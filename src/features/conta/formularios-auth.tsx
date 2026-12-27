"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  criarContaAction,
  entrarAction,
  redefinirSenhaAction,
  reenviarConfirmacaoAction,
  solicitarRecuperacaoAction,
} from "@/server/actions/auth";
import { Aviso, BotaoEnviar, Campo, CampoSenha } from "./campos";
import { CenaLembrete } from "./cenas-conta";
import { TelaConta } from "./tela-conta";
import { AGUARDE_VERIFICACAO, useTurnstile } from "./turnstile";

export function FormEntrar({
  contaExcluida = false,
  linkInvalido = false,
  siteKey,
}: {
  contaExcluida?: boolean;
  linkInvalido?: boolean;
  siteKey: string | null;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState<string | null>(
    linkInvalido
      ? "O link expirou ou já foi usado. Entre ou peça um novo."
      : null,
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const turnstile = useTurnstile(siteKey);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setFieldErrors({});
    if (turnstile.pendente) {
      setErro(AGUARDE_VERIFICACAO);
      return;
    }
    startTransition(async () => {
      const res = await entrarAction({ email, password, captchaToken: turnstile.token });
      if (res && !res.ok) {
        turnstile.renovar();
        setErro(res.error);
        setFieldErrors(res.fieldErrors ?? {});
      }
    });
  }

  return (
    <>
      <h1>Entrar</h1>
      <p>O mês continua de onde você parou.</p>

      {contaExcluida ? (
        <Aviso tipo="ok">Sua conta e todos os dados do escritório foram excluídos permanentemente.</Aviso>
      ) : null}

      <form onSubmit={handleSubmit} className="tc-form">
        <Campo
          id="entrar-email"
          rotulo="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@escritorio.com.br"
          erro={fieldErrors.email}
        />
        <CampoSenha
          id="entrar-senha"
          rotulo="Senha"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          erro={fieldErrors.password}
        />

        {turnstile.campo}

        {erro && Object.keys(fieldErrors).length === 0 ? <Aviso tipo="erro">{erro}</Aviso> : null}

        <BotaoEnviar pendente={pending}>{pending ? "Entrando..." : "Entrar"}</BotaoEnviar>
        <Link href="/esqueci-senha" className="lp-texto-link">
          Esqueci minha senha
        </Link>
      </form>

      <p className="tc-troca">
        Ainda não tem conta?
        <Link href="/criar-conta" className="lp-texto-link">
          Criar conta
        </Link>
      </p>
    </>
  );
}

export function FormCriarConta({ mesIso, siteKey }: { mesIso: string; siteKey: string | null }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const turnstile = useTurnstile(siteKey);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setFieldErrors({});
    if (turnstile.pendente) {
      setErro(AGUARDE_VERIFICACAO);
      return;
    }
    startTransition(async () => {
      const res = await criarContaAction({
        nome,
        email,
        password,
        aceitouTermos,
        captchaToken: turnstile.token,
      });
      if (res && !res.ok) {
        turnstile.renovar();
        setErro(res.error);
        setFieldErrors(res.fieldErrors ?? {});
      }
    });
  }

  return (
    <TelaConta tom="areia" cena={<CenaLembrete nome={nome} mesIso={mesIso} />}>
      <h1>Criar conta</h1>

      <form onSubmit={handleSubmit} className="tc-form">
        <Campo
          id="cadastro-nome"
          rotulo="Seu nome ou do escritório"
          type="text"
          autoComplete="name"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Ex.: Ana Contabilidade"
          maxLength={200}
          erro={fieldErrors.nome}
        />
        <Campo
          id="cadastro-email"
          rotulo="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@escritorio.com.br"
          erro={fieldErrors.email}
        />
        <CampoSenha
          id="cadastro-senha"
          rotulo="Senha (mínimo 8 caracteres)"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          erro={fieldErrors.password}
        />

        <div>
          <label className="tc-aceite">
            <input
              type="checkbox"
              checked={aceitouTermos}
              onChange={(e) => setAceitouTermos(e.target.checked)}
              aria-invalid={fieldErrors.aceitouTermos ? true : undefined}
              aria-describedby={fieldErrors.aceitouTermos ? "cadastro-termos-erro" : undefined}
            />
            <span>
              Li e concordo com os{" "}
              <Link href="/termos" target="_blank">
                Termos de Uso
              </Link>{" "}
              e a{" "}
              <Link href="/privacidade" target="_blank">
                Política de Privacidade
              </Link>
              .
            </span>
          </label>
          {fieldErrors.aceitouTermos ? (
            <p id="cadastro-termos-erro" role="alert" className="tc-erro">
              {fieldErrors.aceitouTermos}
            </p>
          ) : null}
        </div>

        {turnstile.campo}

        {erro && Object.keys(fieldErrors).length === 0 ? <Aviso tipo="erro">{erro}</Aviso> : null}

        <BotaoEnviar pendente={pending}>{pending ? "Criando conta..." : "Criar conta"}</BotaoEnviar>
      </form>

      <p className="tc-troca">
        Já tem conta?
        <Link href="/entrar" className="lp-texto-link">
          Entrar
        </Link>
      </p>
    </TelaConta>
  );
}

export function PainelConfirmarEmail({ email, siteKey }: { email: string; siteKey: string | null }) {
  const [reenviado, setReenviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const turnstile = useTurnstile(email ? siteKey : null);

  function handleReenviar() {
    if (!email) return;
    setErro(null);
    if (turnstile.pendente) {
      setErro(AGUARDE_VERIFICACAO);
      return;
    }
    startTransition(async () => {
      const res = await reenviarConfirmacaoAction(email, turnstile.token);
      turnstile.renovar();
      if (!res.ok) {
        setErro(res.error);
        return;
      }
      setReenviado(true);
    });
  }

  return (
    <>
      <h1>Confirme o seu e-mail</h1>
      <p>
        Enviamos um link de confirmação{" "}
        {email ? (
          <>
            para <strong className="tc-email-destino">{email}</strong>
          </>
        ) : (
          "para o endereço informado"
        )}
        . Abra o e-mail e toque em Confirmar e-mail para ativar a conta e concluir os primeiros passos.
      </p>

      {erro ? <Aviso tipo="erro">{erro}</Aviso> : null}
      {reenviado ? (
        <Aviso tipo="ok">
          Se este cadastro ainda precisa de confirmação, o link chega em instantes. Confira também a caixa de spam.
          Para pedir outro, aguarde 1 minuto.
        </Aviso>
      ) : null}

      <div className="tc-form">
        {turnstile.campo}
        {email ? (
          <button type="button" disabled={pending} onClick={handleReenviar} className="lp-botao tc-botao-claro">
            {pending ? "Reenviando..." : "Reenviar o e-mail"}
          </button>
        ) : null}
        <Link href="/entrar" className="lp-texto-link">
          Voltar para entrar
        </Link>
      </div>
    </>
  );
}

export function FormEsqueciSenha({ siteKey }: { siteKey: string | null }) {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const turnstile = useTurnstile(siteKey);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setFieldErrors({});
    if (turnstile.pendente) {
      setErro(AGUARDE_VERIFICACAO);
      return;
    }
    startTransition(async () => {
      const res = await solicitarRecuperacaoAction({ email, captchaToken: turnstile.token });
      if (!res.ok) {
        turnstile.renovar();
        setErro(res.error);
        setFieldErrors(res.fieldErrors ?? {});
        return;
      }
      setEnviado(true);
    });
  }

  return (
    <>
      <h1>Recuperar acesso</h1>
      <p>Informe o seu e-mail para receber um link e escolher outra senha.</p>

      {enviado ? (
        <Aviso tipo="ok">
          Se houver uma conta cadastrada com este e-mail, enviaremos um link para você escolher uma nova senha.
        </Aviso>
      ) : (
        <form onSubmit={handleSubmit} className="tc-form">
          <Campo
            id="recuperar-email"
            rotulo="E-mail"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@escritorio.com.br"
            erro={fieldErrors.email}
          />

          {turnstile.campo}

          {erro && Object.keys(fieldErrors).length === 0 ? <Aviso tipo="erro">{erro}</Aviso> : null}

          <BotaoEnviar pendente={pending}>{pending ? "Enviando..." : "Enviar link de recuperação"}</BotaoEnviar>
        </form>
      )}

      <p className="tc-troca">
        <Link href="/entrar" className="lp-texto-link">
          Voltar para entrar
        </Link>
      </p>
    </>
  );
}

export function FormNovaSenha() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setFieldErrors({});
    startTransition(async () => {
      const res = await redefinirSenhaAction({ password, confirmPassword });
      if (res && !res.ok) {
        setErro(res.error);
        setFieldErrors(res.fieldErrors ?? {});
      }
    });
  }

  return (
    <>
      <h1>Definir nova senha</h1>
      <p>Escolha uma senha com pelo menos 8 caracteres.</p>

      <form onSubmit={handleSubmit} className="tc-form">
        <CampoSenha
          id="nova-senha"
          rotulo="Nova senha"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          erro={fieldErrors.password}
        />
        <CampoSenha
          id="confirmar-nova-senha"
          rotulo="Confirmar nova senha"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          erro={fieldErrors.confirmPassword}
        />

        {erro && Object.keys(fieldErrors).length === 0 ? <Aviso tipo="erro">{erro}</Aviso> : null}

        <BotaoEnviar pendente={pending}>{pending ? "Salvando..." : "Salvar nova senha"}</BotaoEnviar>
      </form>
    </>
  );
}
