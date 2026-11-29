export type Learner = {
  id: number;
  name: string;
  phone: string;
  attended: number;
  sessions: number;
};

export type AttendanceStatus = "Present" | "Absent" | "Excused";