-- ============================================================
-- Site de mariage · schéma Supabase complet
--
-- À exécuter UNE fois, en entier, dans un projet Supabase neuf :
-- SQL Editor > New query > coller ce fichier > Run.
-- Tout est préfixé noce_ (tables, fonctions) ou noce- (espaces de stockage).
--
-- MODÈLE D'ACCÈS : PAS DE MOT DE PASSE.
-- Le site n'a pas de connexion : chaque page a son lien, et l'on ne donne
-- les liens des pages organisateurs qu'aux personnes de confiance.
-- En base, cela veut dire que le rôle « anon » (la clé publique du site)
-- peut lire et modifier les données. Quiconque connaît l'adresse du site
-- et sait lire son code peut donc en faire autant : c'est un compromis
-- assumé pour un site familial de quelques semaines. Les garde-fous plus
-- bas limitent les dégâts d'une erreur (pas de suppression définitive des
-- souvenirs, historique des plans de table). Voir le README, « Sécurité ».
-- ============================================================

-- ---------- Souvenirs : envois des invités ----------
create table public.noce_envois (
  id uuid primary key,
  created_at timestamptz not null default now(),
  invite_nom text,
  message text,
  appareil text,
  nb_fichiers integer,
  visible boolean not null default true,
  supprime boolean not null default false          -- corbeille : rien n'est effacé pour de bon
);
create table public.noce_fichiers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  envoi_id uuid not null references public.noce_envois(id) on delete cascade,
  chemin text not null,
  nom_original text not null,
  taille bigint,
  type_mime text,
  message text,
  visible boolean not null default true,
  supprime boolean not null default false
);
create index noce_fichiers_envoi_id_idx on public.noce_fichiers(envoi_id);
alter table public.noce_envois enable row level security;
alter table public.noce_fichiers enable row level security;
create policy noce_envois_anon on public.noce_envois for all to anon using (true) with check (true);
create policy noce_envois_connecte on public.noce_envois for all to authenticated using (true) with check (true);
create policy noce_fichiers_anon on public.noce_fichiers for all to anon using (true) with check (true);
create policy noce_fichiers_connecte on public.noce_fichiers for all to authenticated using (true) with check (true);
-- Garde-fou : aucune suppression définitive depuis le site (seulement la corbeille).
revoke delete, truncate on public.noce_envois from anon, authenticated;
revoke delete, truncate on public.noce_fichiers from anon, authenticated;

-- ---------- Programme / planning ----------
create table public.noce_programme (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  jour date not null,
  debut time not null,
  duree integer not null default 30,
  titre text not null,
  lieu text,
  qui text,
  description text,
  categorie text not null default 'autre',
  public boolean not null default false            -- coché = visible sur la page des invités
);
alter table public.noce_programme enable row level security;
create policy noce_programme_anon on public.noce_programme for all to anon using (true) with check (true);
create policy noce_programme_connecte on public.noce_programme for all to authenticated using (true) with check (true);

-- ---------- Réglages de publication ----------
-- Clés utilisées par le site : depot_souvenirs (dépôt ouvert ?), programme_publie.
create table public.noce_reglages (
  cle text primary key,
  valeur jsonb not null default 'false'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.noce_reglages enable row level security;
create policy noce_reglages_anon on public.noce_reglages for all to anon using (true) with check (true);
create policy noce_reglages_connecte on public.noce_reglages for all to authenticated using (true) with check (true);

-- ---------- Compteur de visiteurs des pages invités ----------
create table public.noce_visites (
  page text not null,
  visiteur text not null,                          -- identifiant anonyme gardé sur l'appareil
  created_at timestamptz not null default now(),
  primary key (page, visiteur)
);
alter table public.noce_visites enable row level security;
create policy noce_visites_ajout on public.noce_visites for insert to anon, authenticated
  with check (char_length(page) <= 40 and char_length(visiteur) <= 64);
create policy noce_visites_lecture on public.noce_visites for select to anon, authenticated using (true);

-- ---------- Plan de table ----------
create table public.noce_plans (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  nom text not null,
  data jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  publie boolean not null default false
);
alter table public.noce_plans enable row level security;
create policy noce_plans_anon on public.noce_plans for all to anon using (true) with check (true);
create policy noce_plans_connecte on public.noce_plans for all to authenticated using (true) with check (true);

create function public.noce_maj_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger noce_plans_updated_at before update on public.noce_plans for each row execute function public.noce_maj_updated_at();

-- Historique des 20 dernières versions de chaque plan, et refus d'un écrasement massif accidentel.
create table public.noce_plans_versions (
  id bigserial primary key, plan_id uuid not null, version integer, nom text, data jsonb, publie boolean,
  enregistre_le timestamptz not null default now());
alter table public.noce_plans_versions enable row level security;
create policy noce_plans_versions_lecture on public.noce_plans_versions for select to anon, authenticated using (true);
create function public.noce_plans_historiser() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.data is distinct from new.data then
    insert into public.noce_plans_versions(plan_id, version, nom, data, publie) values (old.id, old.version, old.nom, old.data, old.publie);
    delete from public.noce_plans_versions v where v.plan_id = old.id and v.id not in (select id from public.noce_plans_versions where plan_id = old.id order by id desc limit 20);
  end if;
  -- refuser un écrasement massif accidentel (plus de 50 % des invités disparaissent d'un coup)
  if jsonb_typeof(old.data->'invites') = 'array' and jsonb_array_length(old.data->'invites') >= 20
     and jsonb_typeof(new.data->'invites') = 'array' and jsonb_array_length(new.data->'invites') < jsonb_array_length(old.data->'invites') / 2 then
    raise exception 'Protection : cette modification retirerait plus de la moitié des invités du plan. Supprimez-les en plusieurs fois si c''est voulu.';
  end if;
  return new;
end $$;
create trigger noce_plans_historiser before update on public.noce_plans for each row execute function public.noce_plans_historiser();

-- Un plan publié, ou le plan principal, ne se supprime pas par mégarde.
create function public.noce_plans_proteger() returns trigger language plpgsql set search_path = '' as $$
begin
  if old.publie then raise exception 'Ce plan est publié : dépubliez-le avant de le supprimer.'; end if;
  if old.nom = 'Plan principal' then raise exception 'Le plan principal ne peut pas être supprimé (renommez-le d''abord si c''est voulu).'; end if;
  return old;
end $$;
create trigger noce_plans_proteger before delete on public.noce_plans for each row execute function public.noce_plans_proteger();

-- Le plan publié, sans aucun nom d'invité (pour le mini-plan de « Trouver ma table »).
create function public.noce_plan_public() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'salle', jsonb_build_object('l', p.data->'salle'->'l', 'h', p.data->'salle'->'h'),
    'tables', coalesce((select jsonb_agg(t - 'sieges') from jsonb_array_elements(p.data->'tables') t), '[]'::jsonb),
    'decors', coalesce(p.data->'decors', '[]'::jsonb))
  from public.noce_plans p where p.publie order by p.updated_at desc limit 1
$$;

-- Recherche d'un invité par son nom dans le plan publié (3 lettres minimum, % et _ neutralisés).
create function public.noce_trouver_ma_place(recherche text)
returns table(nom text, table_id text, table_nom text, table_numero text, place integer, voisins text[])
language sql stable security definer set search_path = '' as $$
  with p as (select data from public.noce_plans where publie order by updated_at desc limit 1),
  inv as (select i->>'id' as id, i->>'nom' as nom from p, jsonb_array_elements(p.data->'invites') i),
  places as (
    select t->>'id' as tid, t->>'nom' as tnom, t->>'numero' as tnum, (s.ord - 1)::int as place, s.gid
    from p, jsonb_array_elements(p.data->'tables') t, jsonb_array_elements_text(t->'sieges') with ordinality s(gid, ord)
    where s.gid is not null),
  norm as (select replace(replace(translate(lower(trim(recherche)), 'àâäáãåçéèêëíìîïñóòôöõúùûüýÿ', 'aaaaaaceeeeiiiinooooouuuuyy'), '%', '\%'), '_', '\_') as q)
  select inv.nom, pl.tid, pl.tnom, pl.tnum, pl.place,
         array(select i2.nom from places pl2 join inv i2 on i2.id = pl2.gid where pl2.tid = pl.tid and pl2.gid <> pl.gid order by pl2.place)
  from inv join places pl on pl.gid = inv.id, norm
  where length(norm.q) >= 3
    and translate(lower(inv.nom), 'àâäáãåçéèêëíìîïñóòôöõúùûüýÿ', 'aaaaaaceeeeiiiinooooouuuuyy') like '%' || norm.q || '%' escape '\'
  order by inv.nom
  limit 8
$$;
revoke all on function public.noce_plan_public() from public;
revoke all on function public.noce_trouver_ma_place(text) from public;
grant execute on function public.noce_plan_public() to anon, authenticated;
grant execute on function public.noce_trouver_ma_place(text) to anon, authenticated;

-- ---------- Stockage ----------
-- noce-souvenirs : photos et vidéos des invités (500 Mo par fichier) ; noce-plans : fonds de plan (20 Mo).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('noce-souvenirs', 'noce-souvenirs', false, 524288000, array['image/*','video/*']),
  ('noce-plans', 'noce-plans', false, 20971520, array['image/*'])
on conflict (id) do nothing;

-- Souvenirs : déposer, lire, remplacer ; jamais supprimer depuis le site.
create policy noce_souvenirs_depot on storage.objects for insert to anon, authenticated with check (bucket_id = 'noce-souvenirs');
create policy noce_souvenirs_lecture on storage.objects for select to anon, authenticated using (bucket_id = 'noce-souvenirs');
create policy noce_souvenirs_maj on storage.objects for update to anon, authenticated using (bucket_id = 'noce-souvenirs') with check (bucket_id = 'noce-souvenirs');
-- Fonds de plan
create policy noce_plans_fichiers on storage.objects for all to anon, authenticated using (bucket_id = 'noce-plans') with check (bucket_id = 'noce-plans');
