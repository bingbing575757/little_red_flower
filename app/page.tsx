"use client";
import { useState } from "react";
import Flower from "@/components/Flower";
import SendSheet from "@/components/SendSheet";
import Garden from "@/components/Garden";
import { useApp } from "@/components/AuthProvider";
import Link from "next/link";
import { useData } from "@/components/DataProvider";
import { fmtTime } from "@/lib/format";

export default function Home() {
  const { me, partner } = useApp();
  const { logs, loading, myTotal, myBalance, partnerBalance, send, redemptions } = useData();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [falling, setFalling] = useState(0);
  const ta = partner?.nickname || "TA";
  const toFulfill = redemptions.filter((r) => r.status === "pending" && r.fulfiller === me?.id);

  async function onSend(n: number, note: string) {
    setBusy(true); setErr("");
    const e = await send(n, note);
    setBusy(false);
    if (e) { setErr(e); return; }
    setOpen(false);
    setFalling(Math.min(n, 12) + 4);
    setTimeout(() => setFalling(0), 1800);
  }

  return (
    <>
      <header className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl">小红花</h1>
        <p className="rounded-full bg-blush/60 px-3 py-1 text-sm">{me?.nickname} ⇄ {ta}</p>
      </header>

      {toFulfill.length > 0 && (
        <Link href="/records" className="card mb-4 block px-4 py-3 text-sm">
          🎁 {ta} 兑换了「{toFulfill[0].gift_name}」{toFulfill.length > 1 ? `等 ${toFulfill.length} 件礼物` : ""}，等你兑现 <span className="text-bloom">去看看</span>
        </Link>
      )}

      <section className="card mb-4 p-6 text-center">
        <span className="tape" />
        <p className="text-sm text-mute">我的可用小红花</p>
        <div className="relative mx-auto mt-2 h-44 w-44">
          <Flower size={176} />
          <span className="absolute inset-0 flex items-center justify-center font-display text-5xl text-white drop-shadow-[0_2px_0_rgba(0,0,0,.15)]">{myBalance}</span>
        </div>
        <p className="mt-2 text-sm text-mute">累计获得 {myTotal} 朵</p>
      </section>

      <button className="btn mb-4 w-full text-lg" disabled={!partner} onClick={() => { setErr(""); setOpen(true); }}>
        {partner ? `送花给 ${ta}` : "TA 加入后就能送花啦"}
      </button>

      {partner && <p className="mb-6 text-center text-sm text-mute">{ta} 现在有 <b className="text-ink">{partnerBalance}</b> 朵可用</p>}

      <Garden total={myTotal} />

      <section>
        <h2 className="mb-2 font-display text-xl">最近动态</h2>
        {!loading && logs.length === 0 && <p className="py-8 text-center text-sm text-mute">还没有动态，送出第一朵小红花吧</p>}
        <ul className="space-y-2">
          {logs.slice(0, 3).map((l) => (
            <li key={l.id} className="card flex items-center gap-3 px-4 py-3">
              <Flower size={28} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{l.from_user === me?.id ? `你送了 ${ta}` : `${ta} 送了你`} {l.amount} 朵</p>
                <p className="truncate text-xs text-mute">{l.note || "（没有留言）"} · {fmtTime(l.created_at)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {open && <SendSheet busy={busy} error={err} onClose={() => setOpen(false)} onSend={onSend} />}
      {Array.from({ length: falling }).map((_, i) => (
        <span key={i} className="petal-fall" style={{ left: `${(i * 37) % 95}%`, animationDelay: `${(i % 5) * 0.12}s` }}>
          <Flower size={22 + (i % 3) * 8} />
        </span>
      ))}
    </>
  );
}
