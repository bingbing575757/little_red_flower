"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type Profile = { id: string; nickname: string; couple_id: string | null };
type Status = "loading" | "noconfig" | "out" | "nocouple" | "ready";
type State = { status: Status; me: Profile | null; partner: Profile | null; inviteCode: string };
type Ctx = State & { refresh: () => Promise<void>; signOut: () => Promise<void> };

const empty: State = { status: "loading", me: null, partner: null, inviteCode: "" };
const AppCtx = createContext<Ctx>({ ...empty, refresh: async () => {}, signOut: async () => {} });
export const useApp = () => useContext(AppCtx);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(supabase ? empty : { ...empty, status: "noconfig" });

  const refresh = useCallback(async () => {
    if (!supabase) return;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { setState({ ...empty, status: "out" }); return; }
    const { data: rows } = await supabase.from("profiles").select("id,nickname,couple_id");
    const me: Profile | null = rows?.find((r) => r.id === session.user.id) ?? null;
    const partner: Profile | null = rows?.find((r) => r.id !== session.user.id) ?? null;
    if (!me?.couple_id) { setState({ ...empty, status: "nocouple", me }); return; }
    const { data: c } = await supabase.from("couples").select("invite_code").eq("id", me.couple_id).single();
    setState({ status: "ready", me, partner, inviteCode: c?.invite_code ?? "" });
  }, []);

  useEffect(() => {
    if (!supabase) return;
    refresh();
    const { data } = supabase.auth.onAuthStateChange(() => { setTimeout(refresh, 0); });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  const signOut = async () => { await supabase?.auth.signOut(); };
  return <AppCtx.Provider value={{ ...state, refresh, signOut }}>{children}</AppCtx.Provider>;
}
