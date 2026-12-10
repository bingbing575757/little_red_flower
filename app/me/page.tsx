"use client";
import { useState } from "react";
import { useApp } from "@/components/AuthProvider";

export default function Me() {
  const { me, partner, inviteCode, signOut } = useApp();
  const [copied, setCopied] = useState(false);
  const rows = [
    { name: me?.nickname, icon: "🌼", tag: "我" },
    { name: partner?.nickname ?? "等待 TA 加入…", icon: "🌷", tag: "TA" },
  ];
  return (
    <>
      <h1 className="mb-5 font-display text-3xl">我的</h1>
      <ul className="mb-4 space-y-2">
        {rows.map((r) => (
          <li key={r.tag} className="card flex items-center gap-3 px-4 py-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blush text-xl">{r.icon}</span>
            <span className="font-bold">{r.name}</span>
            <span className="ml-auto text-xs text-mute">{r.tag}</span>
          </li>
        ))}
      </ul>
      <section className="card mb-6 p-4">
        <p className="text-sm text-mute">情侣空间邀请码</p>
        <div className="mt-1 flex items-center justify-between">
          <p className="font-display text-3xl tracking-widest">{inviteCode}</p>
          <button className="chip" onClick={async () => { await navigator.clipboard?.writeText(inviteCode); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
            {copied ? "已复制" : "复制"}
          </button>
        </div>
      </section>
      <button className="w-full rounded-full border border-blush py-3 text-sm text-mute" onClick={signOut}>退出登录</button>
    </>
  );
}
