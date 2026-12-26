import type { CookieMethodsServer } from "@supabase/ssr";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { proxy } from "../../src/proxy";

const getUser = vi.fn();
let cookiesDoCliente: CookieMethodsServer;
vi.mock("@supabase/ssr", () => ({
  createServerClient: (_url: string, _chave: string, opcoes: { cookies: CookieMethodsServer }) => {
    cookiesDoCliente = opcoes.cookies;
    return { auth: { getUser } };
  },
}));

const visitar = (caminho: string, cookie = "") =>
  proxy(new NextRequest(`http://localhost:3000${caminho}`, { headers: { cookie } }));

describe("proxy", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "chave-de-teste");
    getUser.mockReset().mockResolvedValue({ data: { user: null } });
  });

  it("mostra a landing a quem visita a raiz sem sessão", async () => {
    const res = await visitar("/");
    expect(res.headers.get("x-middleware-rewrite")).toBe("http://localhost:3000/inicio");
  });

  it("manda quem tem sessão vencida para o login, sem cache e com os cookies apagados", async () => {
    getUser.mockImplementation(async () => {
      await cookiesDoCliente.setAll?.([{ name: "sb-local-auth-token.0", value: "", options: { maxAge: 0 } }], {
        "Cache-Control": "no-store",
      });
      return { data: { user: null } };
    });
    const res = await visitar("/", "sb-local-auth-token.0=vencido");
    expect(res.headers.get("location")).toBe("http://localhost:3000/entrar");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.cookies.get("sb-local-auth-token.0")?.value).toBe("");
  });

  it("não confunde um login começado e abandonado com sessão", async () => {
    const res = await visitar("/", "sb-local-auth-token-code-verifier=abc");
    expect(res.headers.get("x-middleware-rewrite")).toBe("http://localhost:3000/inicio");
  });

  it("continua mandando o visitante dos primeiros passos para o login", async () => {
    const res = await visitar("/primeiros-passos");
    expect(res.headers.get("location")).toBe("http://localhost:3000/entrar");
  });

  it("deixa quem tem sessão no painel", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    const res = await visitar("/");
    expect(res.headers.get("x-middleware-rewrite")).toBeNull();
    expect(res.headers.get("location")).toBeNull();
  });

  it("troca http por https em produção, sem perder o caminho", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://neximob.wdias.tech");
    const res = await proxy(new NextRequest("http://neximob.wdias.tech/entrar?erro=x"));
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://neximob.wdias.tech/entrar?erro=x");
    const segura = await proxy(new NextRequest("https://neximob.wdias.tech/entrar"));
    expect(segura.headers.get("location")).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://127.0.0.1:3000");
    expect((await visitar("/entrar")).headers.get("location")).toBeNull();
  });
});
