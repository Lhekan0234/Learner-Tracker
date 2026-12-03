import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { LearnersProvider } from "@/components/LearnersProvider";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Learner Tracker | TechDojo",
  description: "A role-based cohort workspace for attendance, milestones, submissions and instructor feedback."
};

function AppNavigation() {
  return <AuthProvider><header className="site-header">
    <Link href="/" className="brand"><span className="brand-mark">T</span><span><strong>Learner Tracker</strong><small>TECHDOJO · COHORT</small></span></Link>
    <nav aria-label="Main navigation">
      <Link href="/">Dashboard</Link><Link href="/attendance">Attendance</Link><Link href="/milestones">Milestones</Link><Link href="/reviews">Reviews</Link><Link href="/cohorts">Cohorts</Link><Link href="/login">Account</Link>
    </nav>
  </header></AuthProvider>;
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><AuthProvider><LearnersProvider>
    <header className="site-header">
      <Link href="/" className="brand"><span className="brand-mark">T</span><span><strong>Learner Tracker</strong><small>TECHDOJO · COHORT</small></span></Link>
      <nav aria-label="Main navigation">
        <Link href="/">Dashboard</Link><Link href="/attendance">Attendance</Link><Link href="/milestones">Milestones</Link><Link href="/reviews">Reviews</Link><Link href="/cohorts">Cohorts</Link><Link href="/learners">Learners</Link><Link href="/login">Account</Link>
      </nav>
    </header>
    <main className="page-shell">{children}</main>
    <footer className="site-footer">TechDojo Learner Tracker <span>Quest 2 · cohort operations workspace</span></footer>
  </LearnersProvider></AuthProvider></body></html>;
}