import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { LearnersProvider } from "@/components/LearnersProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Learner Tracker | TechDojo",
  description: "A simple cohort dashboard for learner attendance and registration."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LearnersProvider>
          <header className="site-header">
            <Link href="/" className="brand"><span className="brand-mark">T</span><span><strong>Learner Tracker</strong><small>TECHDOJO · COHORT</small></span></Link>
            <nav aria-label="Main navigation">
              <Link href="/">Dashboard</Link><Link href="/learners">Learners</Link><Link href="/attendance">Attendance</Link><Link href="/register">Register</Link>
            </nav>
          </header>
          <main className="page-shell">{children}</main>
          <footer className="site-footer">TechDojo Learner Tracker <span>Built for the Quest 2 frontend task</span></footer>
        </LearnersProvider>
      </body>
    </html>
  );
}