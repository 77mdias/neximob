"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ModalFormularioCliente } from "@/features/clientes/modal-formulario-cliente";
import { adicionarMeses } from "@/lib/dates";
import { salvarPerfilAction } from "@/server/actions/conta";
import { Aviso, BotaoEnviar, Campo } from "./campos";
import { CenaCaderno, CenaLembrete } from "./cenas-conta";
import { TelaConta } from "./tela-conta";

interface FluxoPrimeirosPassosProps {
  nomeInicial: string;
  chavePixInicial: string | null;
  mesAtualIso: string;
  qtdClientesInicial: number;
}

export function FluxoPrimeirosPassos({
  nomeInicial,
  chavePixInicial,
  mesAtualIso,
  qtdClientesInicial,
}: FluxoPrimeirosPassosProps) {
  const router = useRouter();
  const [nome, setNome] = useState(nomeInicial);
  const [chavePix, setChavePix] = useState(chavePixInicial ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [passo, setPasso] = useState<1 | 2>(qtdClientesInicial > 0 ? 2 : 1);
  const [modalCliente, setModalCliente] = useState(false);
  const [clientesCriados, setClientesCriados] = useState(qtdClientesInicial);
  const [pending, startTransition] = useTransition();

  function handleSalvarPasso1(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    startTransition(async () => {
      const res = await salvarPerfilAction({ nome, chavePix });
      if (!res.ok) {
        setErro(res.fieldErrors?.nome ?? res.fieldErrors?.chavePix ?? res.error);
        return;
      }
      setPasso(2);
    });
  }

  const temCliente = clientesCriados > 0;

  return (
    <>
      {passo === 1 ? (
        <TelaConta
          key="perfil"
          tom="areia"
          cena={<CenaLembrete nome={nome} chavePix={chavePix} mesIso={adicionarMeses(mesAtualIso, 1)} />}
        >
          <p className="tc-passo">Passo 1 de 2</p>
          <h1>Boas-vindas ao Neximob</h1>
          <p>Confirme o nome do escritório e a sua chave Pix para os lembretes mensais.</p>

          <form onSubmit={handleSalvarPasso1} className="tc-form">
            <Campo
              id="onb-nome"
              rotulo="Nome do contador ou escritório"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
            <Campo
              id="onb-pix"
              rotulo="Chave Pix (opcional agora)"
              type="text"
              value={chavePix}
              onChange={(e) => setChavePix(e.target.value)}
              placeholder="E-mail, celular ou CNPJ"
            />

            {erro ? <Aviso tipo="erro">{erro}</Aviso> : null}

            <BotaoEnviar pendente={pending}>{pending ? "Salvando..." : "Continuar"}</BotaoEnviar>
          </form>
        </TelaConta>
      ) : (
        <TelaConta
          key="cliente"
          tom={temCliente ? "verde" : "amarelo"}
          cena={
            <CenaCaderno
              key={temCliente ? "pronto" : "cliente"}
              linhas={temCliente ? ["Saiu do caderno.", "Entrou na tela."] : ["Tire o primeiro", "do caderno."]}
              apoio={
                temCliente
                  ? "A cobrança do mês está no painel, e os lembretes seguem a régua que já veio pronta."
                  : "Nome, honorário e dia de vencimento bastam. O mês do cliente aparece montado."
              }
            />
          }
        >
          <p className="tc-passo">Passo 2 de 2</p>
          <h1>{temCliente ? "Tudo pronto para começar" : "Cadastre o seu primeiro cliente"}</h1>
          <p>
            {temCliente
              ? "Cadastre mais um cliente agora ou vá direto para o painel."
              : "Você pode cadastrar agora ou ir direto para o painel."}
          </p>

          {temCliente ? (
            <Aviso tipo="ok">
              {clientesCriados} {clientesCriados === 1 ? "cliente cadastrado" : "clientes cadastrados"} e cobrança
              gerada.
            </Aviso>
          ) : null}

          <div className="tc-form">
            <button type="button" onClick={() => setModalCliente(true)} className="lp-botao">
              {temCliente ? "Cadastrar outro cliente" : "Cadastrar primeiro cliente"}
            </button>
            <Link href="/" className="lp-botao tc-botao-claro">
              Ir para o painel
            </Link>
          </div>
        </TelaConta>
      )}

      {/* Fora da TelaConta: os títulos da landing não podem vazar para a janela do app. */}
      <ModalFormularioCliente
        open={modalCliente}
        clienteIdEdicao={null}
        mesAtualVisualizado={mesAtualIso}
        onClose={() => setModalCliente(false)}
        onSalvo={() => {
          setClientesCriados((c) => c + 1);
          router.refresh();
        }}
      />
    </>
  );
}
