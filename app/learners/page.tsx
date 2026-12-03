import LearnerDirectory from "@/components/LearnerDirectory";
import AuthGate from "@/components/AuthGate";
export default function LearnersPage() { return <AuthGate><LearnerDirectory /></AuthGate>; }
