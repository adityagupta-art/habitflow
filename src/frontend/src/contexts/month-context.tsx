import { createContext, useContext, useState } from "react";

interface MonthContextValue {
  selectedYear: number;
  selectedMonth: number; // 1-based
  setSelectedYear: (y: number) => void;
  setSelectedMonth: (m: number) => void;
  goToPrevMonth: () => void;
  goToNextMonth: () => void;
}

const MonthContext = createContext<MonthContextValue | null>(null);

export function MonthProvider({ children }: { children: React.ReactNode }) {
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  function goToPrevMonth() {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  }

  function goToNextMonth() {
    const cur = new Date();
    const nextYear = selectedMonth === 12 ? selectedYear + 1 : selectedYear;
    const nextMonth = selectedMonth === 12 ? 1 : selectedMonth + 1;
    // Don't navigate past current month
    if (
      nextYear > cur.getFullYear() ||
      (nextYear === cur.getFullYear() && nextMonth > cur.getMonth() + 1)
    ) {
      return;
    }
    setSelectedYear(nextYear);
    setSelectedMonth(nextMonth);
  }

  return (
    <MonthContext.Provider
      value={{
        selectedYear,
        selectedMonth,
        setSelectedYear,
        setSelectedMonth,
        goToPrevMonth,
        goToNextMonth,
      }}
    >
      {children}
    </MonthContext.Provider>
  );
}

export function useMonth(): MonthContextValue {
  const ctx = useContext(MonthContext);
  if (!ctx) throw new Error("useMonth must be used inside MonthProvider");
  return ctx;
}
