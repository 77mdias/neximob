import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BotaoEnviar } from "@/components/ui/botao-enviar";
import { linkDeAcessoSchema } from "@/lib/validation";
import { confirmarAcessoAction } from "@/server/actions/auth";

export const metadata: Metadata = {
  title: "Confirmar acesso",
  robots: { index: false },
};

interface ConfirmarAcessoPageProps {
  searchParams: Promise<{ token_hash?: string; type?: string }>;
}

const TEXTOS = {
  email: {
    titulo: "Confirme o seu e-mail",
    texto: "Falta só um toque para ativar a sua conta.",
    botao: "Confirmar e entrar",
  },
  recovery: {
    titulo: "Crie uma nova senha",
    texto: "Continue para escolher a nova senha da sua conta.",
    botao: "Continuar",
  },
};

/** O link só é gasto no botão: antivírus de e-mail abrem links sozinhos, e o token vale uma vez. */
export default async function ConfirmarAcessoPage({ searchParams }: ConfirmarAcessoPageProps) {
  const link = linkDeAcessoSchema.safeParse(await searchParams);
  if (!link.success) redirect("/entrar?erro=link_invalido");
  const textos = TEXTOS[link.data.type];

  return (
    <form action={confirmarAcessoAction} className="space-y-5">
      <div>
        <h1 className="font-serif text-[25px] font-semibold tracking-tight text-[var(--nx-text)]">{textos.titulo}</h1>
        <p className="mt-1 text-[14px] text-[var(--nx-text-body)]">{textos.texto}</p>
      </div>
      <input type="hidden" name="token_hash" value={link.data.token_hash} />
      <input type="hidden" name="type" value={link.data.type} />
      <BotaoEnviar
        className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center rounded-[6px] border-[1.5px] border-[var(--nx-accent-border)] bg-[var(--nx-accent-btn-bg)] px-4 text-[14px] font-medium text-[var(--nx-accent-fg)] transition hover:bg-[var(--nx-accent-hover)] disabled:opacity-50"
      >
        {textos.botao}
      </BotaoEnviar>
    </form>
  );
}
