import AttendanceBoard from "@/components/AttendanceBoard";
import AuthGate from "@/components/AuthGate";
export default function AttendancePage() { return <AuthGate roles={["administrator","instructor"]}><AttendanceBoard /></AuthGate>; }
