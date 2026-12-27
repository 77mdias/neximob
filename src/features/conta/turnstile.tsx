"use client";

import { useEffect, useRef, useState } from "react";

interface TurnstileApi {
  render(alvo: HTMLElement, opcoes: Record<string, unknown>): string | undefined;
  reset(id: string): void;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let carregamento: Promise<TurnstileApi> | undefined;

function carregarTurnstile(): Promise<TurnstileApi> {
  carregamento ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile ausente")));
    script.onerror = () => {
      script.remove();
      reject(new Error("Turnstile bloqueado"));
    };
    document.head.append(script);
    // Rede que nem responde nem recusa: sem limite, a pessoa esperaria para sempre.
    setTimeout(() => reject(new Error("Turnstile demorou")), 10_000);
  }).catch((erro: unknown) => {
    // Permite tentar de novo na próxima tela.
    carregamento = undefined;
    throw erro;
  });
  return carregamento;
}

/**
 * Proteção contra robôs (ADR-0008). Quem confere o token é o Supabase Auth.
 * Sem a chave do site (no desenvolvimento, por exemplo), `pendente` é sempre falso e nada aparece.
 */
export function useTurnstile(siteKey: string | null) {
  const caixa = useRef<HTMLDivElement>(null);
  const id = useRef<string | undefined>(undefined);
  const [token, setToken] = useState<string>();
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    if (!siteKey) return;
    let ativo = true;
    const falhar = () => {
      setToken(undefined);
      setFalhou(true);
    };
    carregarTurnstile()
      .then((api) => {
        if (!ativo || !caixa.current) return;
        id.current = api.render(caixa.current, {
          sitekey: siteKey,
          language: "pt-BR",
          size: "flexible",
          theme: document.documentElement.dataset.theme ?? "auto",
          "response-field": false,
          callback: (novo: string) => {
            setToken(novo);
            setFalhou(false);
          },
          "expired-callback": () => setToken(undefined),
          "error-callback": falhar,
          "unsupported-callback": falhar,
        });
      })
      .catch(() => {
        if (ativo) falhar();
      });
    return () => {
      ativo = false;
      if (id.current) window.turnstile?.remove(id.current);
      id.current = undefined;
    };
  }, [siteKey]);

  return {
    token,
    /** Se a verificação falhou, o envio segue sem token: quem decide se aceita é o Supabase. */
    pendente: Boolean(siteKey) && !token && !falhou,
    /** O token vale para um envio só: pedir outro depois de cada tentativa. */
    renovar() {
      if (!id.current) return;
      setToken(undefined);
      window.turnstile?.reset(id.current);
    },
    campo: siteKey ? (
      <div>
        <div ref={caixa} className="min-h-[65px]" />
        {falhou ? (
          <p role="alert" className="mt-1 text-[12px] text-[var(--nx-status-overdue-fg)]">
            A verificação de segurança não carregou. Confira a conexão, desligue o bloqueador de anúncios nesta página e
            recarregue.
          </p>
        ) : null}
      </div>
    ) : null,
  };
}

export const AGUARDE_VERIFICACAO = "Aguarde a verificação de segurança terminar e tente de novo.";
