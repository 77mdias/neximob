// Regra do e-mail de boas-vindas, separada da Edge Function para poder ser testada sem o Supabase.

import type { EmailParaEnviar } from "./email.ts";
import { emailBoasVindas } from "./modelos.ts";

export interface UsuarioConfirmado {
  id: string;
  email?: string;
  email_confirmed_at?: string;
  user_metadata?: Record<string, unknown>;
}

const UMA_HORA_MS = 60 * 60 * 1000;

/**
 * Monta o e-mail, ou devolve null se a conta não acabou de ser confirmada.
 * Sai uma vez só sem precisar de coluna no banco: o Resend guarda a chave de idempotência por 24 horas, e passada
 * 1 hora da confirmação a função não envia mais.
 */
export function montarBoasVindas(
  usuario: UsuarioConfirmado,
  agoraMs = Date.now(),
): Omit<EmailParaEnviar, "apiKey" | "de"> | null {
  const confirmadoEm = Date.parse(usuario.email_confirmed_at ?? "");
  if (!usuario.email || !(agoraMs - confirmadoEm < UMA_HORA_MS)) return null;

  const nome = typeof usuario.user_metadata?.nome === "string" ? usuario.user_metadata.nome : "";
  return {
    ...emailBoasVindas(nome.replace(/\s+/g, " ").trim().slice(0, 80)),
    para: usuario.email,
    chaveIdempotencia: `boas-vindas-${usuario.id}`,
  };
}
