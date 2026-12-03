import RegisterForm from "@/components/RegisterForm";
import AuthGate from "@/components/AuthGate";
export default function RegisterPage() { return <AuthGate roles={["administrator"]}><RegisterForm /></AuthGate>; }
