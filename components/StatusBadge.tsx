import { AT_RISK } from "@/lib/learners";

export default function StatusBadge({ rate }: { rate: number }) {
  const atRisk = rate < AT_RISK;
  return (
    <span className={atRisk ? "badge badge-risk" : "badge badge-good"}>
      {atRisk ? "At risk" : "On track"}
    </span>
  );
}