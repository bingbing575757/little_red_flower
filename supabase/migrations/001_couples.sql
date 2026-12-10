-- 第 2 步：情侣空间 + 用户资料 + 邀请码绑定
-- 在 Supabase 控制台 → SQL Editor 里整段粘贴运行

create table couples (
  id uuid primary key default gen_random_uuid(),
  invite_code text unique not null,
  created_at timestamptz not null default now()
);

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  couple_id uuid references couples(id),
  nickname text not null default '',
  created_at timestamptz not null default now()
);

-- 当前用户所在的情侣空间（security definer 避免 RLS 递归）
create function my_couple() returns uuid
language sql security definer stable set search_path = public as $$
  select couple_id from profiles where id = auth.uid()
$$;

alter table couples enable row level security;
alter table profiles enable row level security;

create policy "读自己的空间" on couples for select using (id = my_couple());
create policy "读自己和对方的资料" on profiles for select using (id = auth.uid() or couple_id = my_couple());
create policy "改自己的资料" on profiles for update using (id = auth.uid());
-- 只允许直接改昵称；couple_id 只能通过下面两个函数改
revoke update on profiles from authenticated, anon;
grant update (nickname) on profiles to authenticated;

-- 注册时自动建资料行
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- 创建空间，返回 6 位邀请码
create function create_couple(p_nickname text) returns text
language plpgsql security definer set search_path = public as $$
declare v_couple uuid; v_code text;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if exists (select 1 from profiles where id = auth.uid() and couple_id is not null) then
    raise exception 'already_in_couple';
  end if;
  loop
    v_code := upper(substr(md5(random()::text), 1, 6));
    exit when not exists (select 1 from couples where invite_code = v_code);
  end loop;
  insert into couples(invite_code) values (v_code) returning id into v_couple;
  insert into profiles(id, couple_id, nickname) values (auth.uid(), v_couple, p_nickname)
    on conflict (id) do update set couple_id = excluded.couple_id, nickname = excluded.nickname;
  return v_code;
end $$;

-- 用邀请码加入空间（每个空间最多 2 人）
create function join_couple(p_code text, p_nickname text) returns void
language plpgsql security definer set search_path = public as $$
declare v_couple uuid;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if exists (select 1 from profiles where id = auth.uid() and couple_id is not null) then
    raise exception 'already_in_couple';
  end if;
  select id into v_couple from couples where invite_code = upper(trim(p_code)) for update;
  if v_couple is null then raise exception 'invalid_code'; end if;
  if (select count(*) from profiles where couple_id = v_couple) >= 2 then raise exception 'couple_full'; end if;
  insert into profiles(id, couple_id, nickname) values (auth.uid(), v_couple, p_nickname)
    on conflict (id) do update set couple_id = excluded.couple_id, nickname = excluded.nickname;
end $$;

revoke all on function create_couple(text), join_couple(text, text) from public, anon;
grant execute on function create_couple(text), join_couple(text, text) to authenticated;
