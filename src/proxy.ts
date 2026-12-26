import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/database.types";

const ROTAS_AUTENTICACAO = new Set([
  "/entrar",
  "/criar-conta",
  "/esqueci-senha",
]);

const ROTAS_PUBLICAS_LIVRES = new Set([
  "/auth/callback",
  "/confirmar-email",
  "/nova-senha",
  "/termos",
  "/privacidade",
]);

const PREFIXOS_ESTATICOS = [
  "/_next",
  "/fonts",
  "/brand",
  "/favicon",
  "/icon",
];

function eArquivoEstatico(pathname: string): boolean {
  if (PREFIXOS_ESTATICOS.some((prefixo) => pathname.startsWith(prefixo))) {
    return true;
  }

  return (
    pathname === "/site.webmanifest" ||
    pathname === "/og-image.png" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  );
}

/** Atualiza cookies de sessão do Supabase SSR e protege as rotas privadas. */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // Senha e cookies só por conexão segura. No desenvolvimento o endereço do site é http, e nada muda.
  if (request.nextUrl.protocol === "http:" && process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")) {
    const seguro = new URL(request.url);
    seguro.protocol = "https:";
    return NextResponse.redirect(seguro, 308);
  }

  if (eArquivoEstatico(pathname)) {
    return NextResponse.next();
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.next();
  }

  // Lido antes do getUser(), que apaga os cookies de uma sessão vencida. O code-verifier do login não conta.
  const tinhaSessao = request.cookies.getAll().some(({ name }) => /^sb-.+-auth-token(\.\d+)?$/.test(name));
  const cabecalhosSessao: Record<string, string> = {};
  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        // O Supabase só manda os cabeçalhos na primeira gravação: acumula para não perdê-los na segunda.
        Object.assign(cabecalhosSessao, headers);
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }

        response = NextResponse.next({
          request,
        });

        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [nome, valor] of Object.entries(cabecalhosSessao)) {
          response.headers.set(nome, valor);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (ROTAS_PUBLICAS_LIVRES.has(pathname)) {
    return response;
  }

  // Reescrita e redirecionamento são respostas novas: precisam levar os cookies e o no-store da sessão renovada.
  const comSessao = (destino: NextResponse) => {
    for (const cookie of response.cookies.getAll()) {
      destino.cookies.set(cookie);
    }
    for (const [nome, valor] of Object.entries(cabecalhosSessao)) {
      destino.headers.set(nome, valor);
    }
    return destino;
  };
  const irPara = (caminho: string) => comSessao(NextResponse.redirect(new URL(caminho, request.url)));

  if (!user && pathname === "/") {
    // Sessão vencida volta ao login; só quem chega sem sessão nenhuma vê a landing.
    return tinhaSessao ? irPara("/entrar") : comSessao(NextResponse.rewrite(new URL("/inicio", request.url)));
  }

  if (!user && pathname.startsWith("/primeiros-passos")) {
    return irPara("/entrar");
  }

  if (user && ROTAS_AUTENTICACAO.has(pathname)) {
    return irPara("/");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2|ico)$).*)",
  ],
};
