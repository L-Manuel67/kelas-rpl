-- Jalankan di Supabase > SQL Editor

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text,
  role text not null default 'siswa' check (role in ('admin','ketua','siswa'))
);
create function role_of() returns text language sql security definer stable
  as $$ select role from profiles where id = auth.uid() $$;
create function handle_new_user() returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, name) values (new.id, new.raw_user_meta_data->>'name');
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();

create table students (id bigint generated always as identity primary key, absen int, name text not null, photo_url text, bio text, interests text, skills text, github_url text, portfolio_url text);
create table schedules (id bigint generated always as identity primary key, day text not null, start_time time, end_time time, subject text not null, teacher text);
create table announcements (id bigint generated always as identity primary key, title text not null, category text, body text, created_at timestamptz default now());
create table materials (id bigint generated always as identity primary key, category text, title text not null, url text, description text);
create table assignments (id bigint generated always as identity primary key, title text not null, description text, deadline timestamptz, created_at timestamptz default now());
create table submissions (id bigint generated always as identity primary key, assignment_id bigint references assignments on delete cascade, user_id uuid references auth.users on delete cascade default auth.uid(), link_url text, created_at timestamptz default now(), unique (assignment_id, user_id));
create table projects (id bigint generated always as identity primary key, title text not null, author text, description text, image_url text, demo_url text, github_url text, user_id uuid references auth.users default auth.uid());
create table gallery (id bigint generated always as identity primary key, album text, caption text, image_url text);

-- Publik boleh membaca; admin boleh mengelola semua
do $$ declare t text; begin
  foreach t in array array['students','schedules','announcements','materials','assignments','projects','gallery'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "read %1$s" on %1$I for select using (true)', t);
    execute format('create policy "admin %1$s" on %1$I for all using (role_of() = ''admin'') with check (role_of() = ''admin'')', t);
  end loop;
end $$;

-- Ketua kelas: pengumuman & agenda
create policy "ketua announcements" on announcements for all
  using (role_of() = 'ketua') with check (role_of() = 'ketua');

-- Siswa: kirim & hapus proyek milik sendiri
create policy "siswa add project" on projects for insert with check (role_of() = 'siswa' and user_id = auth.uid());
create policy "siswa delete project" on projects for delete using (user_id = auth.uid());

-- Pengumpulan tugas: milik sendiri (admin bisa lihat semua)
alter table submissions enable row level security;
create policy "own submissions" on submissions for all using (user_id = auth.uid() or role_of() = 'admin') with check (user_id = auth.uid());

-- Profil
alter table profiles enable row level security;
create policy "read own profile" on profiles for select using (id = auth.uid() or role_of() = 'admin');
create policy "update own name" on profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = role_of());

-- Jadikan akun pertama admin (ganti email):
-- update profiles set role = 'admin' where id = (select id from auth.users where email = 'kamu@email.com');
