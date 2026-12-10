"use client";
import { useState } from "react";
import Flower from "@/components/Flower";
import { useApp } from "@/components/AuthProvider";
import { useData } from "@/components/DataProvider";
import { fmtTime } from "@/lib/format";

const TABS = ["花朵明细", "待兑现", "已完成"] as const;

export default function Records() {
  const { me, partner } = useApp();
  const { logs, redemptions, loading, complete } = useData();
  const ta = partner?.nickname || "TA";
  const nameOf = (id: string) => (id === me?.id ? "我" : ta);
  const [tab, setTab] = useState<(typeof TABS)[number]>("花朵明细");
  const [err, setErr] = useState("");
  const list = redemptions.filter((r) => r.status === (tab === "待兑现" ? "pending" : "done"));
  const empty = (t: string) => <li className="py-16 text-center text-sm text-mute">{t}</li>;

  return (
    <>
      <h1 className="mb-4 font-display text-3xl">记录</h1>
      <div role="tablist" className="mb-4 flex rounded-full bg-blush/50 p-1">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`flex-1 rounded-full py-2 text-sm ${tab === t ? "bg-white font-bold text-bloom shadow-card" : "text-mute"}`}>{t}</button>
        ))}
      </div>
      {err && <p role="alert" className="mb-3 text-sm text-bloom">{err}</p>}
      <ul className="space-y-2">
        {tab === "花朵明细"
          ? !loading && logs.length === 0
            ? empty("还没有送花记录")
            : logs.map((l) => {
                const sent = l.from_user === me?.id;
                return (
                  <li key={l.id} className="card flex items-center gap-3 px-4 py-3">
                    <Flower size={28} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">{sent ? `送给 ${ta}` : `收到 ${ta} 的`}</p>
                      <p className="truncate text-xs text-mute">{l.note || "（没有留言）"} · {fmtTime(l.created_at)}</p>
                    </div>
                    <b className={sent ? "text-mute" : "text-bloom"}>{sent ? "送出 " : "+"}{l.amount}</b>
                  </li>
                );
              })
          : list.length === 0
          ? empty(tab === "待兑现" ? "没有待兑现的礼物，去礼物库换一件吧" : "还没有完成的礼物")
          : list.map((r) => (
              <li key={r.id} className="card flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{r.gift_name}</p>
                  <p className="text-xs text-mute">
                    {nameOf(r.redeemer)}花了 {r.cost} 朵 · {r.status === "done" ? `${nameOf(r.fulfiller)}已兑现` : `等${nameOf(r.fulfiller)}兑现`} · {fmtTime(r.done_at ?? r.created_at)}
                  </p>
                </div>
                {r.status === "pending" && r.fulfiller === me?.id && (
                  <button className="chip chip-on" onClick={async () => setErr((await complete(r.id)) ?? "")}>已兑现</button>
                )}
              </li>
            ))}
      </ul>
    </>
  );
}
