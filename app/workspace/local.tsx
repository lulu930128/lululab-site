import { useState, type ReactNode } from "react";

export function LocalView({ children }: { children: ReactNode }) { return children; }

export function useTabState<T>(_name: string, initial: T) {
  const [value, setValue] = useState(initial);
  return [value, setValue, ""] as const;
}
