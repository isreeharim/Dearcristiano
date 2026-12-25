create table fans(id text primary key,name text not null,country text not null,created text not null,banned integer default 0);
create table tributes(position serial primary key,id text not null unique,owner text not null references fans(id) on delete cascade,kind text not null check(kind in ('Letter','Photo','Video','Signature','Capsule')),body text not null,memory text not null,created text not null,media text not null,status text not null default 'pending' check(status in ('pending','approved','rejected')));
create unique index one_signature on tributes(owner) where kind='Signature';
create index wall on tributes(status,kind,position desc);
create index passport on tributes(owner);
create index gallery on tributes(position) where media='webp';
create table reports(id text references tributes(id) on delete cascade, reporter text,primary key(id,reporter));
create table quotas(key_id text primary key,hits integer,expires integer);
create table capsule(release_id integer primary key,announcement text,created text);
-- Supabase only
alter table fans enable row level security;
alter table tributes enable row level security;
alter table reports enable row level security;
alter table quotas enable row level security;
alter table capsule enable row level security;
revoke all on fans,tributes,reports,quotas,capsule from public,anon,authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('tributes','tributes',false,4200000,array['image/webp','video/mp4']);
