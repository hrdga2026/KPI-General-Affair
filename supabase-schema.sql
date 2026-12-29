create table if not exists public.kpi_app_state (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.kpi_app_state enable row level security;

drop policy if exists "Public KPI read" on public.kpi_app_state;
create policy "Public KPI read"
on public.kpi_app_state for select
to anon
using (true);

drop policy if exists "Public KPI insert" on public.kpi_app_state;
create policy "Public KPI insert"
on public.kpi_app_state for insert
to anon
with check (true);

drop policy if exists "Public KPI update" on public.kpi_app_state;
create policy "Public KPI update"
on public.kpi_app_state for update
to anon
using (true)
with check (true);

-- Foto aset disimpan terpisah dari JSON KPI agar pembacaan dan sinkronisasi
-- tabel utama tetap kecil. Maksimum ukuran objek di Storage juga dibatasi 1 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('asset-photos', 'asset-photos', true, 1048576, array['image/jpeg'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public asset photo read" on storage.objects;
create policy "Public asset photo read"
on storage.objects for select
to anon
using (bucket_id = 'asset-photos');

drop policy if exists "Public asset photo upload" on storage.objects;
create policy "Public asset photo upload"
on storage.objects for insert
to anon
with check (bucket_id = 'asset-photos');

drop policy if exists "Public asset photo update" on storage.objects;
create policy "Public asset photo update"
on storage.objects for update
to anon
using (bucket_id = 'asset-photos')
with check (bucket_id = 'asset-photos');
