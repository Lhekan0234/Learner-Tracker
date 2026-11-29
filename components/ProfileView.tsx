"use client";

import { useLearners } from "./LearnersProvider";
import { attendanceRate } from "@/lib/learners";
import StatusBadge from "./StatusBadge";
import Link from "next/link";

export default function ProfileView({ id }: { id: number }) {
  const { learners } = useLearners();
  const learner = learners.find((item) => item.id === id);

  if (!Number.isInteger(id) || !learner) {
    return (
      <section className="panel not-found">
        <p className="eyebrow">PROFILE UNAVAILABLE</p>
        <h1>Learner not found</h1>
        <p className="muted">There is no learner with ID {id} in the current roster.</p>
        <Link className="button button-primary" href="/learners">Return to learners</Link>
      </section>
    );
  }

  const rate = attendanceRate(learner);
  return (
    <section className="panel profile-panel">
      <p className="eyebrow">LEARNER PROFILE · #{learner.id}</p>
      <h1>{learner.name}</h1>
      <p className="muted">{learner.phone}</p>
      <div className="profile-stats">
        <article><span>Attendance rate</span><strong>{rate}%</strong></article>
        <article><span>Sessions attended</span><strong>{learner.attended}</strong></article>
        <article><span>Total sessions</span><strong>{learner.sessions}</strong></article>
      </div>
      <StatusBadge rate={rate} />
      <p><Link href="/learners">← Back to directory</Link></p>
    </section>
  );
}