"use client";
import { useState } from "react";
import Flower from "@/components/Flower";
import GiftSheet from "@/components/GiftSheet";
import { useApp } from "@/components/AuthProvider";
import { useData, type Gift } from "@/components/DataProvider";
import { publicImageUrl } from "@/lib/image";

export default function Gifts() {
  const { me, partner } = useApp();
  const { gifts, loading, myBalance, saveGift, deleteGift, redeem } = useData();
  const [editing, setEditing] = useState<Gift | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const ta = partner?.nickname || "TA";

  function flash(t: string) { setNotice(t); setTimeout(() => setNotice(""), 3500); }
  async function onRedeem(g: Gift) {
    if (!window.confirm(`用 ${g.cost} 朵小红花兑换「${g.name}」？`)) return;
    flash((await redeem(g.id)) ?? `兑换成功！等 ${ta} 兑现「${g.name}」`);
  }
  async function onDelete(g: Gift) {
    if (!window.confirm(`删除「${g.name}」？`)) return;
    const e = await deleteGift(g);
    if (e) flash(e);
  }

  return (
    <>
      <header className="mb-5 flex items-center justify-between">
        <h1 className="font-display text-3xl">礼物库</h1>
        <button className="chip chip-on" onClick={() => setEditing("new")}>＋ 新增礼物</button>
      </header>
      <p className="mb-4 flex items-center gap-1.5 text-sm text-mute">
        我有 <Flower size={18} /> <b className="text-ink">{myBalance}</b> 朵可兑换
      </p>
      {notice && <p role="status" className="card mb-4 px-4 py-3 text-sm">{notice}</p>}
      {!loading && gifts.length === 0 && <p className="py-16 text-center text-sm text-mute">还没有礼物，试试添加“一次按摩”或“电影之夜”</p>}
      <ul className="grid grid-cols-2 gap-3">
        {gifts.map((g) => {
          const lack = g.cost - myBalance;
          const img = publicImageUrl(g.image_path);
          return (
            <li key={g.id} className="card overflow-hidden">
              <div className="relative flex h-24 items-center justify-center bg-blush/50 text-4xl">
                {img ? <img src={img} alt={g.name} className="h-full w-full object-cover" /> : "🎁"}
                <div className="absolute right-1.5 top-1.5 flex gap-1">
                  <button aria-label="编辑" className="rounded-full bg-white/90 px-2 py-0.5 text-xs" onClick={() => setEditing(g)}>✏️</button>
                  <button aria-label="删除" className="rounded-full bg-white/90 px-2 py-0.5 text-xs" onClick={() => onDelete(g)}>🗑️</button>
                </div>
              </div>
              <div className="p-3">
                <h2 className="font-bold">{g.name}</h2>
                <p className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-xs text-mute">{g.description}</p>
                <p className="mt-2 flex items-center gap-1 text-sm font-bold text-bloom"><Flower size={16} />{g.cost}</p>
                <p className="text-[11px] text-mute">{g.created_by === me?.id ? "我" : ta} 添加</p>
                <button className="btn mt-2 w-full !px-0 !py-2 text-sm" disabled={lack > 0 || !partner} onClick={() => onRedeem(g)}>
                  {lack > 0 ? `还差 ${lack} 朵` : "兑换"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {editing && <GiftSheet gift={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSave={saveGift} />}
    </>
  );
}
