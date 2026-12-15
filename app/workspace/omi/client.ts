import { useMemo } from "react";
import { example } from "./example";
import type { Args, Data, Key, Result } from "./types";
export type * from "./types";

export function useRead<K extends Key>(_preview: boolean, name: K, args: Args[K] | null, revision = 0): Result<Data[K]> {
  const key = JSON.stringify([name, args, revision]);
  return useMemo(() => {
    const [op, input] = JSON.parse(key);
    return { key, busy: false, data: input ? example(op, input) as Data[K] : undefined };
  }, [key]);
}
