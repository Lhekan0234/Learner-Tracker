"use client";

import { useState } from "react";
import { useLearners } from "./LearnersProvider";
import LearnerCard from "./LearnerCard";

export default function LearnerDirectory() {
  const { learners } = useLearners();
  const [query, setQuery] = useState("");
  const shown = learners.filter((learner) =>
    learner.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <section className="panel">
      <div className="section-heading"><div><p className="eyebrow">COHORT DIRECTORY</p><h1>Learners</h1></div><span className="count-pill">{learners.length} total</span></div>
      <label className="search-label" htmlFor="learner-search">Search by name</label>
      <input id="learner-search" className="text-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Start typing a learner name..." />
      {shown.length === 0 ? <p className="empty-state">No learners match your search.</p> : (
        <ul className="learner-list">{shown.map((learner) => <LearnerCard key={learner.id} learner={learner} />)}</ul>
      )}
    </section>
  );
}