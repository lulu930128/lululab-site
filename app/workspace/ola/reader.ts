import { example } from "./example";
import type { Args, Envelope, Operation } from "./contracts";

function read<T>(op: Operation, args: Args, _signal: AbortSignal) {
  return example(op, args) as Envelope<T>;
}
export function useAtlasReader(_preview: boolean) { return read; }
export function readError(_error: unknown) { return "示例讀取失敗"; }
