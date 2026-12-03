import ProfileView from "@/components/ProfileView";
import AuthGate from "@/components/AuthGate";
export default async function LearnerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AuthGate><ProfileView id={Number(id)} /></AuthGate>;
}
