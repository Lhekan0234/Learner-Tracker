"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";

export default function LoginForm() {
  const router = useRouter();
  const auth = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = getSupabase();
    if (!supabase) { setMessage("Supabase is not configured. Add the two NEXT_PUBLIC_SUPABASE variables."); return; }
    setBusy(true); setMessage("");
    const result = mode === "signin"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });
    setBusy(false);
    if (result.error) { setMessage(result.error.message); return; }
    if (mode === "signup" && !result.data.session) { setMessage("Account created. Check your email to confirm it, then sign in."); return; }
    await auth.refreshProfile();
    setMessage("Signed in successfully.");
    router.replace("/");
    router.refresh();
  }
  return <section className="panel form-panel auth-panel">
    <p className="eyebrow">TECHDOJO · LEARNER TRACKER</p><h1>{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
    <p className="muted">Sign in to access your role-based cohort workspace.</p>
    <form className="register-form" onSubmit={submit}>
      {mode === "signup" && <><label htmlFor="auth-name">Full name</label><input id="auth-name" className="text-input" value={name} onChange={e=>setName(e.target.value)} required /></>}
      <label htmlFor="auth-email">Email address</label><input id="auth-email" className="text-input" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required />
      <label htmlFor="auth-password">Password</label><input id="auth-password" className="text-input" type="password" autoComplete={mode==="signin"?"current-password":"new-password"} minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required />
      <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Please wait…" : mode==="signin" ? "Sign in" : "Create learner account"}</button>
    </form>
    {message && <p className="success-message" role="status">{message}</p>}
    <button className="text-button" type="button" onClick={()=>{setMode(mode==="signin"?"signup":"signin");setMessage("");}}>{mode==="signin"?"New learner? Create an account":"Already registered? Sign in"}</button>
    <p className="tiny-note">New accounts are assigned the Learner role by the database. Administrators must promote trusted staff accounts securely.</p>
  </section>;
}
