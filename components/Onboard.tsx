"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useApp } from "./AuthProvider";

const ERR: [string, string][] = [
  ["invalid_code", "邀请码不对，请核对后再试"],
  ["couple_full", "这个空间已经有 2 个人了"],
  ["already_in_couple", "你已经在一个空间里了"],
];

export default function Onboard() {
  const { refresh, signOut } = useApp();
  const [nick, setNick] = useState("");
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function go() {
    if (!supabase) return;
    setBusy(true); setErr("");
    const { error } = joining
      ? await supabase.rpc("join_couple", { p_code: code, p_nickname: nick.trim() })
      : await supabase.rpc("create_couple", { p_nickname: nick.trim() });
    setBusy(false);
    if (error) setErr(ERR.find(([k]) => error.message.includes(k))?.[1] ?? error.message);
    else await refresh();
  }

  const input = "w-full rounded-2xl border border-blush bg-white px-4 py-3 outline-none focus:border-bloom";
  return (
    <div className="card p-6">
      <span className="tape" />
      <h2 className="mb-1 font-display text-2xl">先认识一下</h2>
      <p className="mb-4 text-sm text-mute">TA 会在小红花里看到你的昵称</p>
      <input className={input} maxLength={12} placeholder="你的昵称" value={nick} onChange={(e) => setNick(e.target.value)} />
      <div className="mt-4 flex rounded-full bg-blush/50 p-1" role="tablist">
        {[["创建我们的空间", false], ["我有邀请码", true]].map(([t, j]) => (
          <button key={String(t)} role="tab" aria-selected={joining === j} onClick={() => { setJoining(j as boolean); setErr(""); }}
            className={`flex-1 rounded-full py-2 text-sm ${joining === j ? "bg-white font-bold text-bloom shadow-card" : "text-mute"}`}>{t}</button>
        ))}
      </div>
      {joining && <input className={`${input} mt-3 text-center font-display text-xl tracking-widest`} maxLength={6} placeholder="6 位邀请码" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />}
      {err && <p role="alert" className="mt-3 text-sm text-bloom">{err}</p>}
      <button className="btn mt-5 w-full" disabled={busy || !nick.trim() || (joining && code.length < 6)} onClick={go}>
        {joining ? "加入" : "创建并获取邀请码"}
      </button>
      <button className="mt-3 w-full text-sm text-mute" onClick={signOut}>换个账号</button>
    </div>
  );
}
