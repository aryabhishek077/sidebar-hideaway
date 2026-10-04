import { createContext, useContext, useState, type ReactNode } from "react";

interface DemoState {
  /** When true, the "Simulate rising flash-flood risk" scenario is active. */
  scenario: boolean;
  toggleScenario: () => void;
  acknowledged: string[];
  acknowledge: (id: string) => void;
}

const DemoContext = createContext<DemoState | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenario] = useState(false);
  const [acknowledged, setAcknowledged] = useState<string[]>([]);

  return (
    <DemoContext.Provider
      value={{
        scenario,
        toggleScenario: () => setScenario((s) => !s),
        acknowledged,
        acknowledge: (id) => setAcknowledged((a) => (a.includes(id) ? a : [...a, id])),
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo(): DemoState {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
