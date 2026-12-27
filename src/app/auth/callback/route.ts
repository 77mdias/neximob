import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/database.types";
import { urlDoProximoCaminho } from "@/lib/proximo-caminho";
import { VERSAO_TERMOS_ATUAL } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");

  // Links dos nossos e-mails: abrir não gasta o token, quem confirma é o botão da página.
  if (searchParams.has("token_hash")) {
    const pagina = new URL("/confirmar-acesso", request.url);
    for (const campo of ["token_hash", "type"]) pagina.searchParams.set(campo, searchParams.get(campo) ?? "");
    return NextResponse.redirect(pagina);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }

  const response = NextResponse.redirect(urlDoProximoCaminho(searchParams.get("next"), request.url));

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(new URL("/entrar?erro=link_invalido", request.url));
    }
  } else {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const versaoPendente =
      typeof user.user_metadata?.termos_versao_pendente === "string" &&
      user.user_metadata.termos_versao_pendente.trim().length > 0
        ? user.user_metadata.termos_versao_pendente.trim()
        : VERSAO_TERMOS_ATUAL;

    const { data: contador } = await supabase
      .from("contadores")
      .select("termos_aceitos_em")
      .eq("id", user.id)
      .maybeSingle();

    if (contador && !contador.termos_aceitos_em) {
      await supabase.rpc("aceitar_termos", { p_versao: versaoPendente });
    }
  }

  return response;
}
