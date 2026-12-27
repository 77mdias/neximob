"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { traduzirErroDeVerificacao, traduzirErroLogin } from "@/lib/errors";
import { fail, ok, type ActionResult } from "@/lib/result";
import {
  criarContaSchema,
  esqueciSenhaSchema,
  linkDeAcessoSchema,
  loginSchema,
  mapZodFieldErrors,
  novaSenhaSchema,
  VERSAO_TERMOS_ATUAL,
} from "@/lib/validation";
import { getPublicSupabaseEnv } from "@/server/env";
import { createSupabaseServerClient } from "@/server/supabase/server";

export async function entrarAction(input: {
  email: string;
  password: string;
  captchaToken?: string;
}): Promise<ActionResult<void>> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return fail("Verifique os dados informados.", mapZodFieldErrors(parsed.error));
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { captchaToken: parsed.data.captchaToken },
  });

  if (error) {
    return fail(traduzirErroLogin(error));
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function criarContaAction(input: {
  nome: string;
  email: string;
  password: string;
  aceitouTermos: boolean;
  captchaToken?: string;
}): Promise<ActionResult<{ needsConfirmation: boolean }>> {
  const parsed = criarContaSchema.safeParse(input);
  if (!parsed.success) {
    return fail("Verifique os dados informados.", mapZodFieldErrors(parsed.error));
  }

  const { siteUrl } = getPublicSupabaseEnv();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      captchaToken: parsed.data.captchaToken,
      emailRedirectTo: `${siteUrl}/auth/callback?next=/primeiros-passos`,
      data: {
        nome: parsed.data.nome,
        termos_versao_pendente: VERSAO_TERMOS_ATUAL,
      },
    },
  });

  if (error) {
    if (/rate limit|too many/i.test(error.message)) {
      return fail("Muitas tentativas em sequência. Aguarde alguns instantes e tente de novo.");
    }
    return fail(
      traduzirErroDeVerificacao(error) ??
        "Não foi possível criar a conta agora. Confira os dados e tente novamente.",
    );
  }

  if (data.session) {
    await supabase.rpc("aceitar_termos", { p_versao: VERSAO_TERMOS_ATUAL });
    revalidatePath("/", "layout");
    redirect("/primeiros-passos");
  }

  redirect(`/confirmar-email?email=${encodeURIComponent(parsed.data.email)}`);
}

export async function reenviarConfirmacaoAction(
  email: string,
  captchaToken?: string,
): Promise<ActionResult<void>> {
  const parsed = esqueciSenhaSchema.safeParse({ email, captchaToken });
  if (!parsed.success) {
    return fail("Informe um e-mail válido.");
  }

  const { siteUrl } = getPublicSupabaseEnv();
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: {
      captchaToken: parsed.data.captchaToken,
      emailRedirectTo: `${siteUrl}/auth/callback?next=/primeiros-passos`,
    },
  });

  const verificacao = traduzirErroDeVerificacao(error);
  if (verificacao) return fail(verificacao);
  if (error && /rate limit|too many/i.test(error.message)) {
    return fail("Aguarde alguns instantes antes de solicitar um novo e-mail.");
  }

  return ok(undefined);
}

export async function solicitarRecuperacaoAction(input: {
  email: string;
  captchaToken?: string;
}): Promise<ActionResult<void>> {
  const parsed = esqueciSenhaSchema.safeParse(input);
  if (!parsed.success) {
    return fail("Verifique o e-mail informado.", mapZodFieldErrors(parsed.error));
  }

  const { siteUrl } = getPublicSupabaseEnv();
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    captchaToken: parsed.data.captchaToken,
    redirectTo: `${siteUrl}/auth/callback?next=/nova-senha`,
  });

  const verificacao = traduzirErroDeVerificacao(error);
  if (verificacao) return fail(verificacao);
  if (error && /rate limit|too many/i.test(error.message)) {
    return fail("Muitas tentativas em sequência. Aguarde alguns instantes e tente de novo.");
  }

  return ok(undefined);
}

/** Depois da resposta: se o e-mail falhar, a pessoa entra do mesmo jeito. */
async function enviarBoasVindas(token: string): Promise<void> {
  const { url, anonKey } = getPublicSupabaseEnv();
  try {
    const resposta = await fetch(`${url}/functions/v1/boas-vindas`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, apikey: anonKey },
      signal: AbortSignal.timeout(10_000),
    });
    if (!resposta.ok) console.error(`boas-vindas: HTTP ${resposta.status}`);
  } catch (erro) {
    console.error(`boas-vindas: ${erro instanceof Error ? erro.name : "falha de rede"}`);
  }
}

/** Botão de /confirmar-acesso. O destino sai do tipo do link, nunca de um parâmetro. */
export async function confirmarAcessoAction(formData: FormData): Promise<void> {
  const link = linkDeAcessoSchema.safeParse(Object.fromEntries(formData));
  if (!link.success) redirect("/entrar?erro=link_invalido");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.verifyOtp(link.data);
  if (error) redirect("/entrar?erro=link_invalido");

  const token = data.session?.access_token;
  if (link.data.type === "email" && token) after(() => enviarBoasVindas(token));

  revalidatePath("/", "layout");
  redirect(link.data.type === "recovery" ? "/nova-senha" : "/primeiros-passos");
}

export async function redefinirSenhaAction(input: {
  password: string;
  confirmPassword: string;
}): Promise<ActionResult<void>> {
  const parsed = novaSenhaSchema.safeParse(input);
  if (!parsed.success) {
    return fail("Verifique a nova senha.", mapZodFieldErrors(parsed.error));
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return fail(
      "O link de recuperação expirou ou já foi usado. Solicite um novo link em Esqueci minha senha.",
    );
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    if (/same password/i.test(error.message)) {
      return fail("Escolha uma senha diferente da atual.");
    }
    return fail("Não foi possível atualizar sua senha agora. Tente novamente.");
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function sairAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/entrar");
}
