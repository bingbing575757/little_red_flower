-- 第 3 步：送小红花（流水表 + 送花函数 + 实时同步）
-- 在 SQL Editor 里整段粘贴运行

create table flower_logs (
  id bigint generated always as identity primary key,
  couple_id uuid not null references couples(id) on delete cascade,
  from_user uuid not null references profiles(id),
  to_user uuid not null references profiles(id),
  amount int not null check (amount between 1 and 99),
  note text not null default '' check (char_length(note) <= 30),
  created_at timestamptz not null default now()
);
create index flower_logs_couple_idx on flower_logs (couple_id, created_at desc);

alter table flower_logs enable row level security;
grant select on flower_logs to authenticated;
-- 只开放“读”，写入只能通过 send_flowers，客户端无法伪造流水
create policy "读自己空间的送花记录" on flower_logs for select using (couple_id = my_couple());

create function send_flowers(p_amount int, p_note text default '') returns void
language plpgsql security definer set search_path = public as $$
declare v_couple uuid; v_to uuid;
begin
  select couple_id into v_couple from profiles where id = auth.uid();
  if v_couple is null then raise exception 'not_in_couple'; end if;
  select id into v_to from profiles where couple_id = v_couple and id <> auth.uid();
  if v_to is null then raise exception 'no_partner'; end if;
  insert into flower_logs(couple_id, from_user, to_user, amount, note)
  values (v_couple, auth.uid(), v_to, p_amount, left(coalesce(trim(p_note), ''), 30));
end $$;

revoke all on function send_flowers(int, text) from public, anon;
grant execute on function send_flowers(int, text) to authenticated;

-- 开启实时推送
alter publication supabase_realtime add table flower_logs;
