-- ============================================================
-- Hub do DoVale — criação do banco de dados no Supabase
-- ============================================================
-- COMO USAR:
-- 1. Crie a conta e um projeto grátis em https://supabase.com
-- 2. No painel do projeto, abra "SQL Editor" > "New query"
-- 3. Cole TODO este arquivo e clique em "Run"
-- 4. Depois crie seu usuário de admin:
--    Authentication > Users > "Add user" > "Create new user"
--    Use seu e-mail e uma senha forte (é com ela que você entra
--    no admin.html). Marque "Auto Confirm User" se aparecer.
-- 5. Pegue as chaves em Project Settings > API:
--    "Project URL" e "anon public" key, e cole no arquivo config.js
--
-- Segurança: a anon key é pública por design. Quem protege os
-- dados são as regras abaixo (RLS): visitante só lê e deixa
-- recado; apagar recado e salvar textos/posições só quem estiver
-- logado como admin consegue.
-- ============================================================

-- ---------- Tabela do mural de recados ----------
create table if not exists public.mural (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(trim(nome)) between 2 and 40),
  recado text not null check (char_length(trim(recado)) between 2 and 280),
  created_at timestamptz not null default now()
);

alter table public.mural enable row level security;

-- Todo mundo pode LER os recados
drop policy if exists "mural leitura publica" on public.mural;
create policy "mural leitura publica"
  on public.mural for select
  to anon, authenticated
  using (true);

-- Visitante pode DEIXAR recado (os limites de tamanho estão na tabela)
drop policy if exists "mural insercao publica" on public.mural;
create policy "mural insercao publica"
  on public.mural for insert
  to anon, authenticated
  with check (true);

-- Só admin logado pode APAGAR recado
drop policy if exists "mural delete admin" on public.mural;
create policy "mural delete admin"
  on public.mural for delete
  to authenticated
  using (true);

-- Ninguém edita recado depois de postado (sem policy de update)

-- ---------- Tabela de configurações do site ----------
-- Guarda os textos editados (chave 'textos') e as posições dos
-- elementos movidos (chave 'posicoes'), salvos pelo painel admin.
create table if not exists public.site_config (
  chave text primary key,
  valor jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_config enable row level security;

-- Todo mundo pode LER a configuração (é assim que o site aplica
-- os textos e posições para qualquer visitante)
drop policy if exists "config leitura publica" on public.site_config;
create policy "config leitura publica"
  on public.site_config for select
  to anon, authenticated
  using (true);

-- Só admin logado pode CRIAR/ATUALIZAR configuração
drop policy if exists "config insert admin" on public.site_config;
create policy "config insert admin"
  on public.site_config for insert
  to authenticated
  with check (true);

drop policy if exists "config update admin" on public.site_config;
create policy "config update admin"
  on public.site_config for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "config delete admin" on public.site_config;
create policy "config delete admin"
  on public.site_config for delete
  to authenticated
  using (true);

-- Linhas iniciais (vazias, o painel admin preenche ao salvar)
insert into public.site_config (chave, valor)
values ('textos', '{}'::jsonb), ('posicoes', '{}'::jsonb)
on conflict (chave) do nothing;

-- Recados de estreia do mural
insert into public.mural (nome, recado)
select 'Mahoraga 🌀', 'Primeiro recado do mural: eu me adaptei a esse site inteiro. Quem pode, pode.'
where not exists (select 1 from public.mural);

insert into public.mural (nome, recado)
select 'Luizão', 'Funciona não. Pode voltar a dormir.'
where (select count(*) from public.mural) = 1;
