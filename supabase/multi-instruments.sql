-- Additive upgrade: keep the original primary instrument for existing clients.
alter table public.partituras add column instrumentos text[];
update public.partituras set instrumentos = array[instrumento];

create function public.sync_score_instruments() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.instrumentos is null then
    new.instrumentos := array[new.instrumento];
  elsif tg_op = 'UPDATE' then
    if new.instrumentos is not distinct from old.instrumentos
       and new.instrumento is distinct from old.instrumento then
      new.instrumentos := array[new.instrumento];
    end if;
  end if;
  -- Preserve selection order while removing repeated instruments.
  select array_agg(item order by first_position) into new.instrumentos
  from (select item,min(position) as first_position
    from unnest(new.instrumentos) with ordinality as selections(item,position)
    group by item) as unique_instruments;
  new.instrumento := new.instrumentos[1];
  return new;
end;
$$;
revoke all on function public.sync_score_instruments() from public,anon,authenticated;
grant execute on function public.sync_score_instruments() to service_role;
create trigger sync_score_instruments before insert or update on public.partituras
  for each row execute function public.sync_score_instruments();
alter table public.partituras alter column instrumentos set not null;
alter table public.partituras add constraint valid_score_instruments check (
  cardinality(instrumentos) between 1 and 11
  and array_position(instrumentos,null) is null
  and instrumentos <@ array['VIOLIN','VIOLIN_1','VIOLIN_2','GUITARRA','PIANO','FLAUTA','VIOLONCHELO','VIOLONCHELO_1','VIOLONCHELO_2','VOZ','OTRO']::text[]
);
create index partituras_instrumentos_idx on public.partituras using gin(instrumentos);

create or replace function public.library_counts() returns jsonb
language sql security invoker set search_path = '' as $$
  select jsonb_build_object('total',count(*),
    'violin',count(*) filter(where instrumentos && array['VIOLIN','VIOLIN_1','VIOLIN_2']::text[]),
    'guitarra',count(*) filter(where instrumentos @> array['GUITARRA']::text[]),
    'piano',count(*) filter(where instrumentos @> array['PIANO']::text[]))
  from public.partituras;
$$;
-- CREATE OR REPLACE retains the existing authenticated-only grants.
