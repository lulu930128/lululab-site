import { useMemo } from "react";
import { example } from "./example";
import type { Args, Data, Key, Result } from "./types";
export type * from "./types";

export function useRead<K extends Key>(_preview: boolean, name: K, args: Args[K] | null, revision = 0,
  sample?: Data["watchlist"] | ((group?: number) => Data["watchlist"])): Result<Data[K]> {
  const key = JSON.stringify([name, args, revision]);
  return useMemo(() => {
    const [op, input] = JSON.parse(key);
    return { key, busy: false, data: input ? example(op, input, typeof sample === "function" ? sample(input.group) : sample) as Data[K] : undefined };
  }, [key, sample]);
}
