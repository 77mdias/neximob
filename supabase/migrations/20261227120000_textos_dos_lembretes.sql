-- Neximob: textos padrão dos lembretes mais cordiais e completos (RF-31).
--
-- O sistema acrescenta o bloco de pendências (RN-19) no fim da mensagem. Por isso, nenhum texto termina com
-- assinatura: o nome do contador já aparece no topo do e-mail.

-- Guarda os textos antigos para reconhecer, mais abaixo, quem nunca editou os seus.
create temporary table textos_antigos as
select d.dias, public.texto_padrao_regua(d.dias) as texto
  from unnest(array[-3, 0, 3, 7]) as d (dias)
union all
select null, public.texto_padrao_pendencia();

create or replace function public.texto_padrao_regua(p_dias int)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_dias
    when -3 then E'Olá, {nome}! Tudo bem?\n\nPassando para lembrar, com antecedência, que o honorário de {mes}, no valor de {valor}, vence em {venc}.\n\nPara pagar por Pix, use a chave {pix}. Depois, se puder, me envie o comprovante, e eu já deixo o seu mês em dia por aqui.\n\nSe tiver qualquer dúvida sobre o valor ou a data, é só me chamar. Agradeço a confiança no meu trabalho!'
    when 0 then E'Olá, {nome}! Tudo bem?\n\nUm lembrete rápido: o honorário de {mes}, no valor de {valor}, tem vencimento em {venc}. A chave Pix para o pagamento é {pix}.\n\nSe você já pagou, agradeço, e pode desconsiderar esta mensagem.\n\nSe precisar de qualquer coisa, estou à disposição.'
    when 3 then E'Olá, {nome}! Espero que esteja tudo bem.\n\nAinda não identifiquei o pagamento do honorário de {mes}, no valor de {valor}, que venceu em {venc}. Sei que a rotina é corrida e que pode ter sido só um esquecimento.\n\nSe você já pagou, me envie o comprovante, por favor, para eu dar baixa. Se ainda não, a chave Pix é {pix}.\n\nSe houve algum imprevisto, é só me avisar.'
    when 7 then E'Olá, {nome}! Espero que esteja tudo bem.\n\nEstou escrevendo sobre o honorário de {mes}, no valor de {valor}, que está em aberto desde {venc}.\n\nQuero resolver isso com você da forma mais tranquila possível. Se puder pagar agora, a chave Pix é {pix}. Se precisar de outra data, responda a esta mensagem para combinarmos.\n\nSe o pagamento já foi feito, me envie o comprovante, por favor, e desconsidere este aviso.'
  end
$$;

create or replace function public.texto_padrao_pendencia()
returns text
language sql
immutable
set search_path = ''
as $$
  select E'Olá, {nome}! Tudo bem?\n\nAo conferir os seus honorários, vi que ainda há honorário em aberto de mês anterior. O detalhe e o total estão no fim desta mensagem.\n\nPara pagar por Pix, use a chave {pix}. Se você já pagou, me envie o comprovante, por favor, para eu dar baixa.\n\nSe tiver qualquer dúvida sobre os valores, é só me chamar.'::text
$$;

-- A conta nova passa a usar as funções acima, em vez de uma cópia dos textos.
create or replace function public.criar_conta_do_contador()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ano_padrao smallint;
begin
  insert into public.contadores (id, nome, email)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'nome'), ''), split_part(new.email, '@', 1)),
    new.email
  );

  -- RN-08: 3 dias antes, no dia e 3 dias depois ligados; 7 dias depois desligado.
  insert into public.regua (contador_id, dias, nome, ativo, texto)
  select new.id, d.dias, public.nome_padrao_do_passo(d.dias), d.dias <> 7, public.texto_padrao_regua(d.dias)
    from unnest(array[-3, 0, 3, 7]) as d (dias);

  -- Q-08: copia o calendário padrão mais recente até o ano corrente.
  select max(p.ano) into v_ano_padrao
    from public.obrigacoes_padrao p
   where p.ano <= extract(year from public.hoje_brasilia());

  insert into public.obrigacoes
    (contador_id, padrao_id, nome, tipos_cliente, periodicidade, prazo_dia, prazo_mes, competencia)
  select new.id, p.id, p.nome, p.tipos_cliente, p.periodicidade, p.prazo_dia, p.prazo_mes, p.competencia
    from public.obrigacoes_padrao p
   where p.ano = v_ano_padrao;

  return new;
end;
$$;

-- Só muda o texto de quem ainda está com o padrão antigo. Texto editado pelo contador fica como está.
update public.regua r
   set texto = public.texto_padrao_regua(r.dias)
  from textos_antigos a
 where a.dias = r.dias and a.texto = r.texto;

update public.contadores c
   set texto_pendencia = public.texto_padrao_pendencia()
  from textos_antigos a
 where a.dias is null and a.texto = c.texto_pendencia;

drop table textos_antigos;
