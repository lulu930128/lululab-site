import { example } from "./example";
import type { Args, Envelope, Newsroom, Operation } from "./contracts";
export function expireEdition() {}
export function useReadingEdition(_preview: boolean) {
  const result = example("newsroom", {}) as Envelope<Newsroom>;
  return { result, data: result.data, loading: false, error: undefined, retry: () => {} };
}

function read<T>(op: Operation, args: Args, _signal: AbortSignal) {
  return example(op, args) as Envelope<T>;
}
export function useAtlasReader(_preview: boolean) { return read; }
export function readError(_error: unknown) { return "示例讀取失敗"; }
