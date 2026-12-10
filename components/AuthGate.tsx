"use client";
import { useApp } from "./AuthProvider";
import AuthForm from "./AuthForm";
import Onboard from "./Onboard";
import TabBar from "./TabBar";
import DataProvider from "./DataProvider";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const { status, partner, inviteCode } = useApp();

  if (status === "ready") {
    return (
      <>
        <main className="mx-auto min-h-screen max-w-md px-5 pb-28 pt-8">
          {!partner && (
            <p className="card mb-5 px-4 py-3 text-sm">
              TA 还没加入。把邀请码 <b className="font-display text-lg tracking-widest text-bloom">{inviteCode}</b> 发给 TA，注册后选“我有邀请码”即可。
            </p>
          )}
          <DataProvider>{children}</DataProvider>
        </main>
        <TabBar />
      </>
    );
  }
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-8">
      <h1 className="mb-6 text-center font-display text-4xl text-bloom">小红花</h1>
      {status === "loading" && <p className="text-center text-sm text-mute">加载中…</p>}
      {status === "noconfig" && (
        <p className="card p-5 text-sm">还没有配置 Supabase。请复制 <code>.env.local.example</code> 为 <code>.env.local</code>，填入项目的 URL 和 anon key，然后重启 <code>npm run dev</code>。</p>
      )}
      {status === "out" && <AuthForm />}
      {status === "nocouple" && <Onboard />}
    </main>
  );
}
