"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

export type AppRole = "administrator" | "instructor" | "learner";
type Profile = { id: string; full_name: string; role: AppRole };
type AuthState = { configured: boolean; loading: boolean; session: Session | null; user: User | null; profile: Profile | null; refreshProfile: () => Promise<void>; signOut: () => Promise<void> };
const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = getSupabase();
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshProfile() {
    if (!supabase) { setProfile(null); return; }
    const { data: { session: current } } = await supabase.auth.getSession();
    setSession(current);
    if (!current?.user) { setProfile(null); return; }
    const { data } = await supabase.from("profiles").select("id,full_name,role").eq("id", current.user.id).maybeSingle();
    setProfile(data as Profile | null);
  }

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      if (data.session?.user) {
        const { data: p } = await supabase.from("profiles").select("id,full_name,role").eq("id", data.session.user.id).maybeSingle();
        if (active) setProfile(p as Profile | null);
      }
      if (active) setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (!next) setProfile(null);
      else queueMicrotask(() => { void refreshProfile(); });
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  const value = useMemo<AuthState>(() => ({
    configured: Boolean(supabase), loading, session, user: session?.user ?? null, profile,
    refreshProfile,
    signOut: async () => { if (supabase) await supabase.auth.signOut(); setSession(null); setProfile(null); }
  }), [loading, session, profile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
