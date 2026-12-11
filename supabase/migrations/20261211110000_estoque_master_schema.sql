create schema if not exists private;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  legacy_user_id text unique not null,
  role text not null default 'user' check (role in ('admin','user')),
  created_at timestamptz not null default now()
);

create table if not exists public.legacy_users (
  id text primary key,
  email text,
  full_name text,
  role text not null check (role in ('admin','user')),
  is_verified boolean not null default false,
  disabled boolean not null default false,
  created_at timestamptz
);

create table if not exists public.produtos (
  id text primary key,
  nome text not null,
  categoria text not null default 'Geral',
  preco_custo numeric not null default 0,
  preco_venda numeric not null default 0,
  quantidade numeric not null default 0,
  created_by_id text not null,
  created_at timestamptz,
  updated_at timestamptz
);

create table if not exists public.movimentacoes (
  id text primary key,
  tipo text not null check (tipo in ('entrada','saida')),
  produto_id text not null,
  produto_nome text,
  quantidade numeric not null default 1,
  valor_unitario numeric not null default 0,
  valor_total numeric not null,
  cliente text not null default '',
  forma_pagamento text not null default 'Pix'
    check (forma_pagamento in ('Dinheiro','Pix','Cartão Crédito','Cartão Débito','A Prazo')),
  pago boolean not null default true,
  data timestamptz,
  created_by_id text not null,
  created_at timestamptz,
  updated_at timestamptz
);

create index if not exists produtos_created_by_idx on public.produtos(created_by_id);
create index if not exists movimentacoes_created_by_idx on public.movimentacoes(created_by_id);
create index if not exists movimentacoes_produto_id_idx on public.movimentacoes(produto_id);
create index if not exists movimentacoes_data_idx on public.movimentacoes(data);

alter table public.profiles enable row level security;
alter table public.legacy_users enable row level security;
alter table public.produtos enable row level security;
alter table public.movimentacoes enable row level security;

drop policy if exists "profile read own" on public.profiles;
create policy "profile read own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
drop policy if exists "profile insert own" on public.profiles;
create policy "profile insert own" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));

drop policy if exists "products select own" on public.produtos;
create policy "products select own" on public.produtos
  for select to authenticated using (
    created_by_id = (select legacy_user_id from public.profiles where id = (select auth.uid()))
  );
drop policy if exists "products insert own" on public.produtos;
create policy "products insert own" on public.produtos
  for insert to authenticated with check (
    created_by_id = (select legacy_user_id from public.profiles where id = (select auth.uid()))
  );
drop policy if exists "products update own" on public.produtos;
create policy "products update own" on public.produtos
  for update to authenticated using (
    created_by_id = (select legacy_user_id from public.profiles where id = (select auth.uid()))
  ) with check (
    created_by_id = (select legacy_user_id from public.profiles where id = (select auth.uid()))
  );
drop policy if exists "products delete own" on public.produtos;
create policy "products delete own" on public.produtos
  for delete to authenticated using (
    created_by_id = (select legacy_user_id from public.profiles where id = (select auth.uid()))
  );

drop policy if exists "movements select own" on public.movimentacoes;
create policy "movements select own" on public.movimentacoes
  for select to authenticated using (
    created_by_id = (select legacy_user_id from public.profiles where id = (select auth.uid()))
  );
drop policy if exists "movements insert own" on public.movimentacoes;
create policy "movements insert own" on public.movimentacoes
  for insert to authenticated with check (
    created_by_id = (select legacy_user_id from public.profiles where id = (select auth.uid()))
  );
drop policy if exists "movements update own" on public.movimentacoes;
create policy "movements update own" on public.movimentacoes
  for update to authenticated using (
    created_by_id = (select legacy_user_id from public.profiles where id = (select auth.uid()))
  ) with check (
    created_by_id = (select legacy_user_id from public.profiles where id = (select auth.uid()))
  );
drop policy if exists "movements delete own" on public.movimentacoes;
create policy "movements delete own" on public.movimentacoes
  for delete to authenticated using (
    created_by_id = (select legacy_user_id from public.profiles where id = (select auth.uid()))
  );

create or replace function private.handle_new_estoque_master_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  matched_id text;
  matched_role text;
begin
  select id, role into matched_id, matched_role
  from public.legacy_users
  where lower(email) = lower(new.email)
  limit 1;

  insert into public.profiles (id, legacy_user_id, role)
  values (new.id, coalesce(matched_id, new.id::text), coalesce(matched_role, 'user'))
  on conflict (id) do update
    set legacy_user_id = excluded.legacy_user_id,
        role = excluded.role;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_estoque_master on auth.users;
create trigger on_auth_user_created_estoque_master
after insert on auth.users
for each row execute function private.handle_new_estoque_master_user();

revoke all on table public.profiles, public.legacy_users, public.produtos, public.movimentacoes from anon;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.produtos, public.movimentacoes to authenticated;
