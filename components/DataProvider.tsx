"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { compressImage } from "@/lib/image";
import { useApp } from "./AuthProvider";

export type FlowerLog = { id: number; from_user: string; to_user: string; amount: number; note: string; created_at: string };
export type Gift = { id: string; name: string; cost: number; description: string; image_path: string | null; created_by: string };
export type Redemption = { id: string; gift_name: string; cost: number; redeemer: string; fulfiller: string; status: "pending" | "done"; created_at: string; done_at: string | null };
export type GiftInput = { id?: string; name: string; cost: number; description: string; file: File | null; oldImage?: string | null };

type Res = Promise<string | null>; // 返回错误文案，成功为 null
type Ctx = {
  logs: FlowerLog[]; gifts: Gift[]; redemptions: Redemption[]; loading: boolean;
  myTotal: number; myBalance: number; partnerBalance: number;
  send: (n: number, note: string) => Res;
  saveGift: (g: GiftInput) => Res;
  deleteGift: (g: Gift) => Res;
  redeem: (giftId: string) => Res;
  complete: (redemptionId: string) => Res;
};
const no: Res = Promise.resolve("未就绪");
const DataCtx = createContext<Ctx>({
  logs: [], gifts: [], redemptions: [], loading: true, myTotal: 0, myBalance: 0, partnerBalance: 0,
  send: () => no, saveGift: () => no, deleteGift: () => no, redeem: () => no, complete: () => no,
});
export const useData = () => useContext(DataCtx);

const ERR: [string, string][] = [
  ["no_partner", "TA 还没加入，暂时不能这样做"],
  ["flower_logs_amount_check", "数量需要在 1~99 朵之间"],
  ["insufficient_flowers", "小红花不够啦"],
  ["gift_not_found", "这个礼物已经不存在了"],
  ["not_allowed", "只有负责兑现的一方可以确认"],
];
const explain = (m: string) => ERR.find(([k]) => m.includes(k))?.[1] ?? m;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const BUCKET = "gift-images";

export default function DataProvider({ children }: { children: React.ReactNode }) {
  const { me, partner } = useApp();
  const coupleId = me?.couple_id;
  const [logs, setLogs] = useState<FlowerLog[]>([]);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const load = useCallback(async () => {
    if (!supabase || !coupleId) return;
    const [a, b, c] = await Promise.all([
      supabase.from("flower_logs").select("id,from_user,to_user,amount,note,created_at").order("created_at", { ascending: false }).order("id", { ascending: false }),
      supabase.from("gifts").select("id,name,cost,description,image_path,created_by").order("created_at", { ascending: false }),
      supabase.from("redemptions").select("id,gift_name,cost,redeemer,fulfiller,status,created_at,done_at").order("created_at", { ascending: false }),
    ]);
    setLoadError(!!(a.error || b.error || c.error));
    setLogs((a.data as FlowerLog[]) ?? []);
    setGifts((b.data as Gift[]) ?? []);
    setRedemptions((c.data as Redemption[]) ?? []);
    setLoading(false);
  }, [coupleId]);

  useEffect(() => {
    const sb = supabase;
    if (!sb || !coupleId) return;
    load();
    // 任何一张表有变化就整体刷新；切回页面时再补刷一次，作为实时推送失效时的兜底
    const ch = sb.channel(`couple-${coupleId}`);
    ["flower_logs", "gifts", "redemptions"].forEach((table) =>
      ch.on("postgres_changes", { event: "*", schema: "public", table }, () => load()));
    ch.subscribe();
    const onVis = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { sb.removeChannel(ch); document.removeEventListener("visibilitychange", onVis); };
  }, [coupleId, load]);

  const rpc = async (fn: string, args: object): Res => {
    if (!supabase) return "未配置 Supabase";
    const { error } = await supabase.rpc(fn, args);
    if (error) return explain(error.message);
    await load();
    return null;
  };

  const saveGift = async (g: GiftInput): Res => {
    if (!supabase || !me?.couple_id) return "未就绪";
    let path: string | null = null;
    if (g.file) {
      try {
        const blob = await compressImage(g.file);
        path = `${me.couple_id}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}.jpg`;
        const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg" });
        if (error) return `图片上传失败：${error.message}`;
      } catch { return "这种图片格式暂不支持，请换成 JPG 或 PNG"; }
    }
    const base = { name: g.name, cost: g.cost, description: g.description };
    const { error } = g.id
      ? await supabase.from("gifts").update(path ? { ...base, image_path: path } : base).eq("id", g.id)
      : await supabase.from("gifts").insert({ ...base, image_path: path, couple_id: me.couple_id, created_by: me.id });
    if (error) {
      if (path) await supabase.storage.from(BUCKET).remove([path]);
      return explain(error.message);
    }
    if (path && g.oldImage) await supabase.storage.from(BUCKET).remove([g.oldImage]);
    await load();
    return null;
  };

  const deleteGift = async (g: Gift): Res => {
    if (!supabase) return "未配置 Supabase";
    const { error } = await supabase.from("gifts").delete().eq("id", g.id);
    if (error) return explain(error.message);
    if (g.image_path) await supabase.storage.from(BUCKET).remove([g.image_path]);
    await load();
    return null;
  };

  const myTotal = sum(logs.filter((l) => l.to_user === me?.id).map((l) => l.amount));
  const mySpent = sum(redemptions.filter((r) => r.redeemer === me?.id).map((r) => r.cost));
  const partnerSpent = sum(redemptions.filter((r) => r.redeemer === partner?.id).map((r) => r.cost));
  const partnerBalance = sum(logs.filter((l) => l.from_user === me?.id).map((l) => l.amount)) - partnerSpent;

  return (
    <DataCtx.Provider value={{
      logs, gifts, redemptions, loading, myTotal, myBalance: myTotal - mySpent, partnerBalance,
      send: (n, note) => rpc("send_flowers", { p_amount: n, p_note: note.trim() }),
      saveGift, deleteGift,
      redeem: (id) => rpc("redeem_gift", { p_gift_id: id }),
      complete: (id) => rpc("complete_redemption", { p_id: id }),
    }}>
      {loadError && <p role="alert" className="card mb-4 px-4 py-3 text-sm text-bloom">数据加载失败，请检查网络后刷新页面</p>}
      {children}
    </DataCtx.Provider>
  );
}
