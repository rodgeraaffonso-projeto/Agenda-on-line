-- =====================================================================
-- AGENDA ONLINE - estrutura do banco (Supabase)
-- Cole tudo no SQL Editor do Supabase e clique em RUN (uma vez só).
-- =====================================================================

create extension if not exists pgcrypto;

-- Um registro por estabelecimento (barbearia, salão, restaurante...)
create table if not exists negocios (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{3,40}$'),
  owner uuid references auth.users(id) on delete set null,
  config jsonb not null default '{}'::jsonb,   -- textos, serviços, horários, equipe, cor, foto
  created_at timestamptz default now()
);

create table if not exists agendamentos (
  id bigint generated always as identity primary key,
  negocio_id uuid not null references negocios(id) on delete cascade,
  data date not null,
  hora text not null check (hora ~ '^[0-2][0-9]:[0-5][0-9]$'),
  duracao int not null check (duracao between 5 and 600),
  servico text not null,
  preco numeric not null default 0,
  pro_id text not null default '',
  pro_nome text not null default '',
  nome text not null,
  telefone text not null,
  cliente_id uuid references auth.users(id) on delete set null,   -- preenchido se o cliente estiver logado
  created_at timestamptz default now()
);
alter table agendamentos add column if not exists cliente_id uuid references auth.users(id) on delete set null;
create index if not exists agendamentos_idx on agendamentos(negocio_id, data);

create table if not exists avaliacoes (
  id bigint generated always as identity primary key,
  negocio_id uuid not null references negocios(id) on delete cascade,
  nome text not null,
  nota int not null check (nota between 1 and 5),
  comentario text not null default '',
  resposta text not null default '',
  publicada boolean not null default true,
  pendente boolean not null default false,
  created_at timestamptz default now()
);
create index if not exists avaliacoes_idx on avaliacoes(negocio_id, created_at desc);

-- ---------------------------------------------------------------------
-- Segurança (RLS): o cliente nunca lê dados de outros clientes.
-- ---------------------------------------------------------------------
alter table negocios     enable row level security;
alter table agendamentos enable row level security;
alter table avaliacoes   enable row level security;

drop policy if exists negocios_leitura on negocios;
create policy negocios_leitura on negocios for select using (true);

drop policy if exists negocios_dono_atualiza on negocios;
create policy negocios_dono_atualiza on negocios for update
  using (owner = auth.uid()) with check (owner = auth.uid());

drop policy if exists agend_dono_ver on agendamentos;
create policy agend_dono_ver on agendamentos for select
  using (exists (select 1 from negocios n where n.id = negocio_id and n.owner = auth.uid()));

drop policy if exists agend_dono_apagar on agendamentos;
create policy agend_dono_apagar on agendamentos for delete
  using (exists (select 1 from negocios n where n.id = negocio_id and n.owner = auth.uid()));

-- O cliente não tem mais área "Meus agendamentos": ele não vê nem cancela nada.
-- (Se você rodou uma versão anterior, estas linhas removem a permissão antiga.)
drop policy if exists agend_cliente_ver on agendamentos;
drop policy if exists agend_cliente_apagar on agendamentos;

drop policy if exists aval_ver on avaliacoes;
create policy aval_ver on avaliacoes for select
  using (publicada or exists (select 1 from negocios n where n.id = negocio_id and n.owner = auth.uid()));

drop policy if exists aval_dono_inserir on avaliacoes;
create policy aval_dono_inserir on avaliacoes for insert
  with check (exists (select 1 from negocios n where n.id = negocio_id and n.owner = auth.uid()));

drop policy if exists aval_dono_atualizar on avaliacoes;
create policy aval_dono_atualizar on avaliacoes for update
  using (exists (select 1 from negocios n where n.id = negocio_id and n.owner = auth.uid()))
  with check (exists (select 1 from negocios n where n.id = negocio_id and n.owner = auth.uid()));

drop policy if exists aval_dono_apagar on avaliacoes;
create policy aval_dono_apagar on avaliacoes for delete
  using (exists (select 1 from negocios n where n.id = negocio_id and n.owner = auth.uid()));

-- O dono só pode alterar a configuração (não o dono nem o endereço do negócio)
revoke insert, update, delete on negocios from anon, authenticated;
grant update (config) on negocios to authenticated;
revoke insert, update on agendamentos from anon, authenticated;
revoke insert, update, delete on avaliacoes from anon;

-- Permissões de acesso às tabelas (projetos novos do Supabase não liberam sozinhos).
-- Quem protege os dados é o RLS acima: estas linhas só deixam o RLS funcionar.
grant usage on schema public to anon, authenticated;
grant select on negocios to anon, authenticated;
grant select, delete on agendamentos to authenticated;
grant select on avaliacoes to anon, authenticated;
grant insert, update, delete on avaliacoes to authenticated;

-- ---------------------------------------------------------------------
-- Funções públicas (o cliente só chama estas)
-- ---------------------------------------------------------------------
create or replace function hm(t text) returns int
language sql immutable as $$
  select split_part(t, ':', 1)::int * 60 + split_part(t, ':', 2)::int
$$;

-- Devolve só os horários ocupados (sem nome nem telefone de ninguém)
create or replace function horarios_ocupados(p_negocio uuid, p_de date, p_ate date)
returns table (data date, hora text, duracao int, pro_id text)
language sql security definer set search_path = public stable as $$
  select a.data, a.hora, a.duracao, a.pro_id
  from agendamentos a
  where a.negocio_id = p_negocio and a.data between p_de and p_ate
$$;

-- Cria o agendamento e impede dois clientes no mesmo horário
create or replace function criar_agendamento(
  p_negocio uuid, p_data date, p_hora text, p_duracao int,
  p_servico text, p_preco numeric, p_pro_id text, p_pro_nome text,
  p_nome text, p_telefone text
) returns bigint
language plpgsql security definer set search_path = public as $$
declare v_id bigint;
begin
  if not exists (select 1 from negocios where id = p_negocio) then
    raise exception 'negocio inexistente';
  end if;
  if p_data < current_date - 1 or p_data > current_date + 120 then
    raise exception 'data invalida';
  end if;
  if p_hora !~ '^[0-2][0-9]:[0-5][0-9]$' or p_duracao not between 5 and 600 then
    raise exception 'dados invalidos';
  end if;
  if length(trim(p_nome)) < 2 or length(p_nome) > 60
     or length(regexp_replace(p_telefone, '\D', '', 'g')) < 10 or length(p_telefone) > 25 then
    raise exception 'dados invalidos';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_negocio::text || p_data::text));

  if exists (
    select 1 from agendamentos a
    where a.negocio_id = p_negocio and a.data = p_data
      and a.pro_id = coalesce(p_pro_id, '')
      and hm(a.hora) < hm(p_hora) + p_duracao
      and hm(p_hora) < hm(a.hora) + a.duracao
  ) then
    raise exception 'horario ocupado';
  end if;

  insert into agendamentos (negocio_id, data, hora, duracao, servico, preco, pro_id, pro_nome, nome, telefone, cliente_id)
  values (p_negocio, p_data, p_hora, p_duracao, left(p_servico, 80), coalesce(p_preco, 0),
          left(coalesce(p_pro_id, ''), 40), left(coalesce(p_pro_nome, ''), 60),
          left(trim(p_nome), 60), left(trim(p_telefone), 25), auth.uid())
  returning id into v_id;
  return v_id;
end $$;

-- Recebe uma avaliação (já publicada ou aguardando aprovação, conforme o dono configurou)
create or replace function enviar_avaliacao(p_negocio uuid, p_nome text, p_nota int, p_comentario text)
returns void
language plpgsql security definer set search_path = public as $$
declare v_mod boolean;
begin
  select coalesce((config ->> 'revMod')::boolean, false) into v_mod from negocios where id = p_negocio;
  if not found then raise exception 'negocio inexistente'; end if;
  if p_nota not between 1 and 5 or length(trim(coalesce(p_nome, ''))) < 1 then
    raise exception 'dados invalidos';
  end if;
  insert into avaliacoes (negocio_id, nome, nota, comentario, publicada, pendente)
  values (p_negocio, left(trim(p_nome), 40), p_nota, left(coalesce(p_comentario, ''), 300), not v_mod, v_mod);
end $$;

revoke all on function horarios_ocupados(uuid, date, date) from public;
revoke all on function criar_agendamento(uuid, date, text, int, text, numeric, text, text, text, text) from public;
revoke all on function enviar_avaliacao(uuid, text, int, text) from public;
grant execute on function horarios_ocupados(uuid, date, date) to anon, authenticated;
grant execute on function criar_agendamento(uuid, date, text, int, text, numeric, text, text, text, text) to anon, authenticated;
grant execute on function enviar_avaliacao(uuid, text, int, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- REMARCAR (só o dono): troca data e hora de um agendamento já feito,
-- impedindo choque com outro agendamento do mesmo profissional.
-- (Se você já rodou este arquivo antes, rode de novo: é seguro repetir.)
-- ---------------------------------------------------------------------
create or replace function remarcar_agendamento(p_id bigint, p_data date, p_hora text)
returns void
language plpgsql security definer set search_path = public as $$
declare a agendamentos%rowtype;
begin
  select * into a from agendamentos where id = p_id;
  if not found then raise exception 'agendamento inexistente'; end if;
  if not exists (select 1 from negocios n where n.id = a.negocio_id and n.owner = auth.uid()) then
    raise exception 'sem permissao';
  end if;
  if p_data < current_date or p_data > current_date + 120 then
    raise exception 'data invalida';
  end if;
  if p_hora !~ '^[0-2][0-9]:[0-5][0-9]$' then
    raise exception 'dados invalidos';
  end if;

  perform pg_advisory_xact_lock(hashtext(a.negocio_id::text || p_data::text));

  if exists (
    select 1 from agendamentos o
    where o.negocio_id = a.negocio_id and o.data = p_data
      and o.id <> a.id and o.pro_id = a.pro_id
      and hm(o.hora) < hm(p_hora) + a.duracao
      and hm(p_hora) < hm(o.hora) + o.duracao
  ) then
    raise exception 'horario ocupado';
  end if;

  update agendamentos set data = p_data, hora = p_hora where id = a.id;
end $$;

revoke all on function remarcar_agendamento(bigint, date, text) from public, anon;
grant execute on function remarcar_agendamento(bigint, date, text) to authenticated;

-- =====================================================================
-- CRIAR UM ESTABELECIMENTO (rode uma vez para cada cliente seu)
-- 1) Em Authentication > Users > Add user: crie o e-mail e a senha do dono
--    (marque "Auto Confirm User").
-- 2) Troque o slug e o e-mail abaixo e rode:
--
-- insert into negocios (slug, owner)
-- select 'barbearia-navalha', id from auth.users where email = 'dono@email.com';
-- =====================================================================
