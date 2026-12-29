-- After creating this base schema, apply multi-instruments.sql for the current version.
-- Music App: two fixed accounts, private PDFs, read access for musicians.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null unique check (name in ('Admin', 'Músico')),
  role text not null check (role in ('ADMIN', 'MIEMBRO')),
  check ((name = 'Admin' and role = 'ADMIN') or (name = 'Músico' and role = 'MIEMBRO'))
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
create policy own_profile on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create table public.partituras (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (length(titulo) between 1 and 200),
  compositor text check (length(compositor) <= 200),
  arreglista text check (length(arreglista) <= 200),
  instrumento text not null check (instrumento in ('VIOLIN','VIOLIN_1','VIOLIN_2','GUITARRA','PIANO','FLAUTA','VIOLONCHELO','VIOLONCHELO_1','VIOLONCHELO_2','VOZ','OTRO')),
  tonalidad text check (length(tonalidad) <= 20),
  compas text check (length(compas) <= 20),
  "numeroHimno" text check (length("numeroHimno") <= 20),
  tempo text check (length(tempo) <= 50),
  dificultad text not null default 'INTERMEDIO' check (dificultad in ('PRINCIPIANTE','INTERMEDIO','AVANZADO')),
  descripcion text check (length(descripcion) <= 2000),
  archivo text not null unique,
  "archivoOriginal" text not null check (length("archivoOriginal") <= 250),
  tamanio bigint not null check (tamanio between 1 and 10485760),
  paginas integer check (paginas between 1 and 500),
  "uploadedById" uuid not null references public.profiles(id),
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);
create index partituras_instrumento_idx on public.partituras(instrumento);
create index partituras_created_idx on public.partituras("createdAt" desc);
create index partituras_uploader_idx on public.partituras("uploadedById");
alter table public.partituras enable row level security;
revoke all on public.partituras from anon, authenticated;
grant select on public.partituras to authenticated;
grant all on public.partituras to service_role;
create policy member_library on public.partituras for select to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid())));

create table public.download_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  partitura_id uuid not null references public.partituras(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index download_events_partitura_idx on public.download_events(partitura_id);
create index download_events_user_idx on public.download_events(user_id);
alter table public.download_events enable row level security;
revoke all on public.download_events from anon, authenticated;
grant all on public.download_events to service_role;

create table private.upload_reservations (
  path text primary key,
  bytes bigint not null check (bytes between 1 and 10485760),
  expires_at timestamptz not null default now() + interval '10 minutes'
);
alter table private.upload_reservations enable row level security;
grant all on private.upload_reservations to service_role;

-- Only the authenticated Edge Function's server client can call this function.
-- A transaction lock makes parallel uploads reserve capacity atomically.
create function public.library_quota(p_action text default 'status', p_bytes bigint default 0, p_path text default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare used_bytes bigint; reserved_bytes bigint; budget constant bigint := 838860800;
begin
  perform pg_catalog.pg_advisory_xact_lock(72519027);
  delete from private.upload_reservations where expires_at < now();
  select coalesce(sum(coalesce((metadata->>'size')::bigint,0)),0)
    into used_bytes from storage.objects where bucket_id = 'partituras';
  if p_action = 'release' then
    delete from private.upload_reservations where path = p_path;
  elsif p_action not in ('status', 'reserve') then
    raise exception 'Operación de almacenamiento inválida';
  end if;
  select coalesce(sum(bytes),0) into reserved_bytes from private.upload_reservations;
  if p_action = 'reserve' then
    if p_bytes < 1 or p_bytes > 10485760 or p_path is null or p_path !~ '^[a-f0-9-]{36}\.pdf$' then
      raise exception 'Archivo inválido';
    end if;
    if used_bytes + reserved_bytes + p_bytes > budget then
      raise exception 'Se alcanzó el límite de 800 MB. Elimina material antes de subir más archivos.';
    end if;
    insert into private.upload_reservations(path,bytes) values (p_path,p_bytes);
    reserved_bytes := reserved_bytes + p_bytes;
  end if;
  return jsonb_build_object('usedBytes',used_bytes,'reservedBytes',reserved_bytes,'limitBytes',budget);
end;
$$;
revoke all on function public.library_quota(text,bigint,text) from public,anon,authenticated;
grant execute on function public.library_quota(text,bigint,text) to service_role;

create function public.library_counts() returns jsonb language sql security invoker set search_path = '' as $$
  select jsonb_build_object('total',count(*),'violin',count(*) filter(where instrumento like 'VIOLIN%'),
    'guitarra',count(*) filter(where instrumento='GUITARRA'),'piano',count(*) filter(where instrumento='PIANO'))
  from public.partituras;
$$;
revoke all on function public.library_counts() from public,anon;
grant execute on function public.library_counts() to authenticated,service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values ('partituras','partituras',false,10485760,array['application/pdf']);
create policy member_pdf_read on storage.objects for select to authenticated using (
  bucket_id='partituras' and exists(select 1 from public.profiles where id=(select auth.uid()))
);
-- No client write policies: all uploads and changes go through the Edge Function.
