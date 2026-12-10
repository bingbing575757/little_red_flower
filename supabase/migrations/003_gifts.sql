-- 第 4 步：礼物库 + 图片存储 + 兑换 + 兑现流转
-- 在 SQL Editor 里整段粘贴运行

create table gifts (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references couples(id) on delete cascade,
  created_by uuid not null references profiles(id),
  name text not null check (char_length(name) between 1 and 20),
  cost int not null check (cost between 1 and 999),
  description text not null default '' check (char_length(description) <= 60),
  image_path text,
  created_at timestamptz not null default now()
);

-- 兑换单保存礼物“快照”，礼物之后被改名或删除也不影响历史记录
create table redemptions (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references couples(id) on delete cascade,
  gift_id uuid references gifts(id) on delete set null,
  gift_name text not null,
  gift_image_path text,
  cost int not null,
  redeemer uuid not null references profiles(id),   -- 花自己小红花兑换的人
  fulfiller uuid not null references profiles(id),  -- 负责兑现的人（对方）
  status text not null default 'pending' check (status in ('pending', 'done')),
  created_at timestamptz not null default now(),
  done_at timestamptz
);
create index on gifts (couple_id, created_at desc);
create index on redemptions (couple_id, created_at desc);

alter table gifts enable row level security;
alter table redemptions enable row level security;

-- 礼物：双方都能增删改（只限自己的空间）
create policy "读礼物" on gifts for select using (couple_id = my_couple());
create policy "加礼物" on gifts for insert with check (couple_id = my_couple() and created_by = auth.uid());
create policy "改礼物" on gifts for update using (couple_id = my_couple()) with check (couple_id = my_couple());
create policy "删礼物" on gifts for delete using (couple_id = my_couple());
grant select, insert, delete on gifts to authenticated;
revoke update on gifts from authenticated, anon;
grant update (name, cost, description, image_path) on gifts to authenticated;

-- 兑换单：只能读，写入只能走下面的函数
create policy "读兑换单" on redemptions for select using (couple_id = my_couple());
grant select on redemptions to authenticated;

-- 兑换：校验余额 + 生成兑换单，在同一个事务里完成
create function redeem_gift(p_gift_id uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_couple uuid; v_partner uuid; v_gift gifts; v_balance bigint; v_id uuid;
begin
  -- 锁住自己的资料行：同一个人连点两次也会排队，不会重复扣
  select couple_id into v_couple from profiles where id = auth.uid() for update;
  if v_couple is null then raise exception 'not_in_couple'; end if;
  select id into v_partner from profiles where couple_id = v_couple and id <> auth.uid();
  if v_partner is null then raise exception 'no_partner'; end if;
  select * into v_gift from gifts where id = p_gift_id and couple_id = v_couple;
  if not found then raise exception 'gift_not_found'; end if;

  v_balance := coalesce((select sum(amount) from flower_logs where to_user = auth.uid()), 0)
             - coalesce((select sum(cost) from redemptions where redeemer = auth.uid()), 0);
  if v_balance < v_gift.cost then raise exception 'insufficient_flowers'; end if;

  insert into redemptions(couple_id, gift_id, gift_name, gift_image_path, cost, redeemer, fulfiller)
  values (v_couple, v_gift.id, v_gift.name, v_gift.image_path, v_gift.cost, auth.uid(), v_partner)
  returning id into v_id;
  return v_id;
end $$;

-- 兑现：只有“负责兑现的一方”能确认
create function complete_redemption(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update redemptions set status = 'done', done_at = now()
  where id = p_id and fulfiller = auth.uid() and status = 'pending';
  if not found then raise exception 'not_allowed'; end if;
end $$;

revoke all on function redeem_gift(uuid), complete_redemption(uuid) from public, anon;
grant execute on function redeem_gift(uuid), complete_redemption(uuid) to authenticated;

-- 图片存储：公开读（路径带随机名），只有本空间成员能上传/删除自己文件夹里的图
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gift-images', 'gift-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do nothing;

create policy "查看礼物图片" on storage.objects for select to authenticated
  using (bucket_id = 'gift-images' and (storage.foldername(name))[1] = public.my_couple()::text);
create policy "上传礼物图片" on storage.objects for insert to authenticated
  with check (bucket_id = 'gift-images' and (storage.foldername(name))[1] = public.my_couple()::text);
create policy "删除礼物图片" on storage.objects for delete to authenticated
  using (bucket_id = 'gift-images' and (storage.foldername(name))[1] = public.my_couple()::text);

alter publication supabase_realtime add table gifts, redemptions;
notify pgrst, 'reload schema';
