import type { Result } from "./types";

export function Status({read}:{read:Result<unknown>}) {
  return read.error ? <small role="alert">{read.error}{!!read.data && " · 保留上次結果"}</small>
    : read.busy ? <small role="status">讀取中…</small> : null;
}
export function counts(values?:Record<string,number>) {
  return Object.entries(values ?? {}).map(([name,n])=>name+" × "+n).join("　");
}
