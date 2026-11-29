"use client";

import { useState } from "react";
import { useLearners } from "./LearnersProvider";
import { attendanceRate } from "@/lib/learners";
import type { AttendanceStatus } from "@/lib/types";

export default function AttendanceBoard() {
  const { learners, mark } = useLearners();
  const [message, setMessage] = useState("");
  const [marked, setMarked] = useState<Record<number, AttendanceStatus>>({});

  function record(id: number, status: AttendanceStatus) {
    setMarked((current) => ({ ...current, [id]: status }));
  }

  function save() {
    Object.entries(marked).forEach(([id, status]) => mark(Number(id), status));
    setMessage(`Attendance saved for ${Object.keys(marked).length} learner(s) in this session.`);
    setMarked({});
  }

  return (
    <section className="panel">
      <div className="section-heading"><div><p className="eyebrow">SESSION RECORD</p><h1>Attendance</h1></div><span className="count-pill">{learners.length} learners</span></div>
      <p className="muted">Choose one status for each learner, then save the session.</p>
      {message && <p className="success-message" role="status">{message}</p>}
      <ul className="learner-list">
        {learners.map((learner) => (
          <li className="attendance-row" key={learner.id}>
            <div><strong>{learner.name}</strong><p className="muted">Current attendance: {attendanceRate(learner)}%</p></div>
            <div className="status-actions">
              {(["Present", "Absent", "Excused"] as const).map((status) => (
                <button key={status} type="button" className={marked[learner.id] === status ? "status-button selected" : "status-button"} onClick={() => record(learner.id, status)}>{status}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <button className="button button-primary" type="button" onClick={save} disabled={Object.keys(marked).length === 0}>Save attendance ({Object.keys(marked).length})</button>
    </section>
  );
}