// E-mail de boas-vindas, chamado pelo servidor do app logo depois que a pessoa confirma o e-mail.
//
// Usa a sessão da própria pessoa (verify_jwt ligado) e só envia para o e-mail dela: não recebe destinatário nem
// texto de quem chama.

import { montarBoasVindas } from "../_shared/boas_vindas.ts";
import { enviarPeloResend, montarRemetente } from "../_shared/email.ts";
import { json, variavel } from "../_shared/seguranca.ts";
import { clienteAdmin } from "../_shared/supabase.ts";

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ erro: "método não permitido" }, 405);

  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ erro: "não autenticado" }, 401);

  const { data, error } = await clienteAdmin().auth.getUser(token);
  if (error || !data.user) return json({ erro: "sessão inválida" }, 401);

  const email = montarBoasVindas(data.user);
  if (!email) return json({ enviado: false });

  const resultado = await enviarPeloResend({
    ...email,
    apiKey: variavel("RESEND_API_KEY"),
    de: montarRemetente(null, variavel("NEXIMOB_EMAIL_REMETENTE")),
  });
  if (!resultado.ok) {
    console.error(`boas-vindas: e-mail não saiu (${resultado.erro})`);
    return json({ erro: "não foi possível enviar" }, 502);
  }
  return json({ enviado: true });
});
