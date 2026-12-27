// Sobe o app apontando para o Supabase local (Docker), sem gravar chave em arquivo.
// Só as duas variáveis públicas passam para o app: as chaves secretas do `supabase status` ficam fora (ADR-0004).
import { execFileSync, spawn } from "node:child_process";

let status;
try {
  status = JSON.parse(
    execFileSync("supabase", ["status", "-o", "json"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }),
  );
} catch (erro) {
  console.error(
    erro.code === "ENOENT"
      ? "CLI do Supabase não encontrada. Rode `pnpm install` e use `pnpm dev:local`."
      : "Supabase local fora do ar. Rode `pnpm docker:up` antes de `pnpm dev:local`.",
  );
  process.exit(1);
}

const url = status.API_URL;
const anonKey = status.PUBLISHABLE_KEY || status.ANON_KEY;
if (!url || !anonKey) {
  console.error("`supabase status` não trouxe API_URL e a chave pública.");
  process.exit(1);
}

const env = {
  ...process.env,
  NEXT_PUBLIC_SUPABASE_URL: url,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: anonKey,
  // Vazia de propósito: a chave de produção do wrangler.jsonc não vale para 127.0.0.1.
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "",
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000",
};
delete env.SUPABASE_SERVICE_ROLE_KEY;
delete env.SUPABASE_SECRET_KEY;

// 127.0.0.1, não localhost: é o `site_url` do Auth local, e os links dos e-mails e os cookies dependem desse host.
const app = spawn("vinext", ["dev", "--host", "127.0.0.1", "--port", "3000", ...process.argv.slice(2)], {
  env,
  stdio: "inherit",
});
for (const sinal of ["SIGINT", "SIGTERM"]) {
  process.on(sinal, () => app.kill(sinal));
}
app.on("exit", (code) => process.exit(code ?? 0));
