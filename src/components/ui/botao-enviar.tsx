"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";

/** Botão de formulário com server action: trava durante o envio, para o toque duplo não mandar duas vezes. */
export function BotaoEnviar(props: ComponentProps<"button">) {
  const { pending } = useFormStatus();
  return <button {...props} type="submit" disabled={pending} />;
}
