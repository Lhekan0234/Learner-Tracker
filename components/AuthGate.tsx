"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth, type AppRole } from "./AuthProvider";

export default function AuthGate({ children, roles }: { children: ReactNode; roles?: AppRole[] }) {
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (!auth.loading && auth.configured && !auth.user && pathname !== "/login") router.replace("/login");
  }, [auth.loading, auth.configured, auth.user, pathname, router]);
  if (!auth.configured) return <section className="panel setup-notice"><p className="eyebrow">SUPABASE SETUP REQUIRED</p><h1>Connect the database to continue</h1><p>Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to your local environment and Vercel, then apply the SQL migrations in <code>supabase/migrations</code>.</p><Link href="/login">Open sign-in</Link></section>;
  if (auth.loading) return <p className="loading-state" role="status">Checking your account…</p>;
  if (!auth.user) return <p className="loading-state">Redirecting to sign in…</p>;
  if (!auth.profile) return <section className="panel"><h1>Profile not ready</h1><p>Your account profile has not loaded. Refresh the page or contact an administrator.</p></section>;
  if (roles && !roles.includes(auth.profile.role)) return <section className="panel"><h1>Access restricted</h1><p>This area is not available for your account role.</p><Link href="/">Return to dashboard</Link></section>;
  return <>{children}</>;
}
