"use client";

import { useState, type ComponentProps, type ReactNode } from "react";

interface CampoProps extends Omit<ComponentProps<"input">, "id"> {
  id: string;
  rotulo: string;
  erro?: string;
  /** Botão dentro do campo, depois do texto. */
  lateral?: ReactNode;
}

export function Campo({ id, rotulo, erro, lateral, ...entrada }: CampoProps) {
  const idErro = `${id}-erro`;
  return (
    <div className="tc-campo">
      <label htmlFor={id}>{rotulo}</label>
      <div className="tc-entrada">
        <input
          {...entrada}
          id={id}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? idErro : undefined}
        />
        {lateral}
      </div>
      {erro ? (
        <p id={idErro} role="alert" className="tc-erro">
          {erro}
        </p>
      ) : null}
    </div>
  );
}

export function CampoSenha(props: Omit<CampoProps, "type" | "lateral">) {
  const [visivel, setVisivel] = useState(false);
  return (
    <Campo
      {...props}
      type={visivel ? "text" : "password"}
      lateral={
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
          aria-controls={props.id}
          className="tc-mostrar"
        >
          {visivel ? "Ocultar" : "Mostrar"}
        </button>
      }
    />
  );
}

export function Aviso({ tipo, children }: { tipo: "ok" | "erro"; children: ReactNode }) {
  return (
    <p role={tipo === "erro" ? "alert" : "status"} className="tc-aviso" data-tipo={tipo}>
      {children}
    </p>
  );
}

export function BotaoEnviar({ pendente, children }: { pendente: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={pendente} className="lp-botao">
      {children}
    </button>
  );
}
