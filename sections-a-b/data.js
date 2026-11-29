export const learners = [
  { id: 1, name: "Ada", phone: "08031234567", attended: 8, sessions: 10 },
  { id: 2, name: "Tunde", phone: "08029876543", attended: 5, sessions: 10 },
  { id: 3, name: "Zainab", phone: "07011122233", attended: 0, sessions: 0 }
];
export const attendanceRate = (learner) => learner.sessions === 0 ? 0 : Math.round((learner.attended / learner.sessions) * 100);