"use client";

import Link from "next/link";
import { useLearners } from "./LearnersProvider";
import { attendanceRate, AT_RISK } from "@/lib/learners";

export default function Dashboard() {
  const { learners } = useLearners();
  const total = learners.length;
  const atRisk = learners.filter((learner) => attendanceRate(learner) < AT_RISK).length;
  const average = total
    ? Math.round(learners.reduce((sum, learner) => sum + attendanceRate(learner), 0) / total)
    : 0;

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">TECHDOJO · LEARNING OPERATIONS</p>
          <h1>Keep learning.<br /><span>Keep moving forward.</span></h1>
          <p className="hero-copy">A clear view of attendance, learner progress and the next step.</p>
          <Link className="button button-primary" href="/learners">View learners</Link>
        </div>
        <div className="hero-panel">
          <span className="muted">Cohort snapshot</span>
          <strong>{total.toString().padStart(2, "0")}</strong>
          <span>registered learners</span>
        </div>
      </section>
      <section className="stats-grid" aria-label="Cohort statistics">
        <article className="stat-card"><span>Total learners</span><strong>{total}</strong><small>Current roster</small></article>
        <article className="stat-card"><span>Average attendance</span><strong>{average}%</strong><small>Across all learners</small></article>
        <article className="stat-card"><span>At-risk learners</span><strong>{atRisk}</strong><small>Below {AT_RISK}% attendance</small></article>
      </section>
      <section className="panel">
        <div className="section-heading"><div><p className="eyebrow">QUICK ACCESS</p><h2>Manage the cohort</h2></div></div>
        <div className="quick-links">
          <Link className="quick-link" href="/attendance"><span>01</span><strong>Record attendance</strong><small>Mark present, absent or excused</small></Link>
          <Link className="quick-link" href="/register"><span>02</span><strong>Register a learner</strong><small>Add a learner to the roster</small></Link>
          <Link className="quick-link" href="/learners"><span>03</span><strong>Browse directory</strong><small>Find learner profiles</small></Link>
        </div>
      </section>
    </>
  );
}