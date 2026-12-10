"use client";
import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";

const MSG: Record<string, string> = {
  "Invalid login credentials": "邮箱或密码不对",
  "User already registered": "这个邮箱已经注册过了，请直接登录",
  "Password should be at least 6 characters.": "密码至少需要 6 位",
};

export default function AuthForm() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true); setMsg("");
    const r = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password: pw })
      : await supabase.auth.signUp({ email, password: pw });
    setBusy(false);
    if (r.error) setMsg(MSG[r.error.message] ?? r.error.message);
    else if (mode === "up" && !r.data.session) setMsg("注册成功，请先到邮箱点击确认链接，再回来登录");
  }

  const input = "w-full rounded-2xl border border-blush bg-white px-4 py-3 outline-none focus:border-bloom";
  return (
    <form onSubmit={submit} className="card p-6">
      <span className="tape" />
      <h2 className="mb-4 font-display text-2xl">{mode === "in" ? "登录" : "注册"}</h2>
      <div className="space-y-3">
        <input className={input} type="email" required autoComplete="email" placeholder="邮箱" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={input} type="password" required minLength={6} autoComplete={mode === "in" ? "current-password" : "new-password"} placeholder="密码（至少 6 位）" value={pw} onChange={(e) => setPw(e.target.value)} />
      </div>
      {msg && <p role="alert" className="mt-3 text-sm text-bloom">{msg}</p>}
      <button className="btn mt-5 w-full" disabled={busy}>{mode === "in" ? "登录" : "注册"}</button>
      <button type="button" className="mt-3 w-full text-sm text-mute" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }}>
        {mode === "in" ? "还没有账号？去注册" : "已有账号？去登录"}
      </button>
    </form>
  );
}
