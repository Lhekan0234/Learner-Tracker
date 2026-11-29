import Link from "next/link";
import type { Learner } from "@/lib/types";
import { attendanceRate } from "@/lib/learners";
import StatusBadge from "./StatusBadge";

export default function LearnerCard({ learner }: { learner: Learner }) {
  const rate = attendanceRate(learner);
  return (
    <li className="learner-card">
      <div>
        <Link className="learner-name" href={`/learners/${learner.id}`}>
          {learner.name}
        </Link>
        <p className="muted">{learner.phone}</p>
      </div>
      <div className="learner-card-meta">
        <strong>{rate}%</strong>
        <StatusBadge rate={rate} />
      </div>
    </li>
  );
}