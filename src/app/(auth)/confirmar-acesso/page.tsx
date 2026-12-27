import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BotaoEnviar } from "@/components/ui/botao-enviar";
import { CenaCelular, CenaRecado } from "@/features/conta/cenas-conta";
import { TelaConta } from "@/features/conta/tela-conta";
import { linkDeAcessoSchema } from "@/lib/validation";
import { confirmarAcessoAction } from "@/server/actions/auth";

export const metadata: Metadata = {
  title: "Confirmar acesso",
  robots: { index: false },
};

interface ConfirmarAcessoPageProps {
  searchParams: Promise<{ token_hash?: string; type?: string }>;
}

const TELAS = {
  email: {
    tom: "amarelo",
    cena: (
      <CenaCelular
        linhas={["O e-mail chegou.", "Só falta entrar."]}
        apoio="Com a conta ativa, começam os primeiros passos: a sua chave Pix e o primeiro cliente."
      />
    ),
    titulo: "Confirme o seu e-mail",
    texto: "Falta só um toque para ativar a sua conta.",
    botao: "Confirmar e entrar",
  },
  recovery: {
    tom: "oliva",
    cena: (
      <CenaRecado
        linhas={["A senha sumiu.", "Os clientes, não."]}
        apoio="Cobranças, prazos e lembretes continuam guardados enquanto você escolhe outra senha."
      />
    ),
    titulo: "Crie uma nova senha",
    texto: "Continue para escolher a nova senha da sua conta.",
    botao: "Continuar",
  },
} as const;

/** O link só é gasto no botão: antivírus de e-mail abrem links sozinhos, e o token vale uma vez. */
export default async function ConfirmarAcessoPage({ searchParams }: ConfirmarAcessoPageProps) {
  const link = linkDeAcessoSchema.safeParse(await searchParams);
  if (!link.success) redirect("/entrar?erro=link_invalido");
  const tela = TELAS[link.data.type];

  return (
    <TelaConta tom={tela.tom} cena={tela.cena}>
      <h1>{tela.titulo}</h1>
      <p>{tela.texto}</p>
      <form action={confirmarAcessoAction} className="tc-form">
        <input type="hidden" name="token_hash" value={link.data.token_hash} />
        <input type="hidden" name="type" value={link.data.type} />
        <BotaoEnviar className="lp-botao">{tela.botao}</BotaoEnviar>
      </form>
    </TelaConta>
  );
}
