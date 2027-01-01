-- À coller dans Supabase → SQL Editor. Une ligne = une copie complète des données de l'appli.
create table public.sauvegardes (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  data jsonb not null
);

alter table public.sauvegardes enable row level security;
grant select, insert, delete on public.sauvegardes to authenticated;

create policy "Lire les miennes" on public.sauvegardes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Ajouter les miennes" on public.sauvegardes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Supprimer les miennes" on public.sauvegardes
  for delete to authenticated using ((select auth.uid()) = user_id);
