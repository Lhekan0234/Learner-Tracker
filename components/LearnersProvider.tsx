"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode
} from "react";
import type { AttendanceStatus, Learner } from "@/lib/types";
import { initialLearners } from "@/lib/learners";

type LearnersContextValue = {
  learners: Learner[];
  mark: (id: number, status: AttendanceStatus) => void;
  addLearner: (name: string, phone: string) => void;
};

const LearnersContext = createContext<LearnersContextValue | null>(null);

export function LearnersProvider({ children }: { children: ReactNode }) {
  const [learners, setLearners] = useState<Learner[]>(initialLearners);

  function mark(id: number, status: AttendanceStatus) {
    setLearners((current) =>
      current.map((learner) =>
        learner.id === id
          ? {
              ...learner,
              attended: learner.attended + (status === "Present" ? 1 : 0),
              sessions: learner.sessions + 1
            }
          : learner
      )
    );
  }

  function addLearner(name: string, phone: string) {
    setLearners((current) => [
      ...current,
      {
        id: Math.max(0, ...current.map((learner) => learner.id)) + 1,
        name,
        phone,
        attended: 0,
        sessions: 0
      }
    ]);
  }

  const value = useMemo(
    () => ({ learners, mark, addLearner }),
    [learners]
  );

  return (
    <LearnersContext.Provider value={value}>
      {children}
    </LearnersContext.Provider>
  );
}

export function useLearners() {
  const context = useContext(LearnersContext);
  if (!context) {
    throw new Error("useLearners must be used inside LearnersProvider");
  }
  return context;
}