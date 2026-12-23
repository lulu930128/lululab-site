import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useId,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useAtlasReader, readError } from "./reader";
import type { Params, Args, Operation, Envelope } from "./contracts";

export type Route = {
  p: Params;
  go: (changes: Params, reset?: boolean) => void;
  close: () => void;
  back: () => void;
  backLabel: string;
  localFilter: string;
  setLocalFilter: (value: string) => void;
  epoch: number;
  preview: boolean;
  issues: Record<string, string>;
  report: Dispatch<SetStateAction<Record<string, string>>>;
};
export const Navigation = createContext<Route>(null!);
export const useRoute = () => useContext(Navigation);
type Page<T> = { result?: Envelope<T>; error?: string; loading: boolean; ended?: boolean };
type Session = Map<string, Envelope<unknown>>;
export const Cache = createContext<Session>(null!);

export function useRead<T>(op: Operation, args: Args | null = {}, pageSize?: number) {
  const { preview, report } = useRoute();
  const id = useId();
  const cache = useContext(Cache);
  const read = useAtlasReader(preview);
  const key = JSON.stringify([op, args]);
  const [request, change] = useState<{key:string;seq:number;cursor:string;limit?:number}>({ key, seq: 0, cursor: "" });
  if (request.key !== key) change({ key, seq: 0, cursor: "" });
  const [page, set] = useState<Page<T> & { key: string }>({ key, loading: true });
  const [stop, halt] = useState("");
  const same = request.key === key;
  const cursor = same ? request.cursor : "";
  const seq = same ? request.seq : 0;
  const cancel = useRef<AbortController | null>(null);
  const restored = cache.get(key) as Envelope<T> | undefined;
  const current: Page<T> =
    page.key === key && (!page.loading || page.result) ? page : { loading: !restored, result: restored };
  const stopped = stop === key;
  useEffect(() => {
    if (!current.error) return;
    const message = op + " · " + current.error;
    report((old) => ({ ...old, [id]: message }));
    return () =>
      report((old) => {
        const next = { ...old };
        delete next[id];
        return next;
      });
  }, [id, current.error, op, report]);
  useEffect(() => {
    const [, params] = JSON.parse(key);
    if (!params || stopped) return;
    const ctl = new AbortController();
    cancel.current = ctl;
    async function load() {
      try {
        const saved = cache.get(key) as Envelope<T> | undefined;
        if (!cursor && !seq && saved) {
          set({ key, loading: false, result: saved });
          return;
        }
        const input = cursor ? { ...params, cursor, limit:request.limit??params.limit } : params;
        const response = await read<T>(op, input, ctl.signal);
        if (ctl.signal.aborted) return;
        response.pagesRead = (cursor ? saved?.pagesRead || 0 : 0) + 1;
        if (cursor && saved && Array.isArray(saved.data) && Array.isArray(response.data)) {
          const seen = new Set(saved.data.map(rowId));
          response.data = [
            ...saved.data,
            ...response.data.filter((x) => {
              const id = rowId(x);
              if (seen.has(id)) return false;
              seen.add(id);
              return true;
            }),
          ] as T;
        }
        const next = response.pagination?.next_cursor;
        if (
          next &&
          (next === cursor ||
            cache.has(key + "#" + next) ||
            (cursor &&
              Array.isArray(saved?.data) &&
              Array.isArray(response.data) &&
              saved.data.length === response.data.length))
        ) {
          set({ key, result: saved, error: "分頁位置重複，已停止載入", ended: true, loading: false });
          return;
        }
        if (cursor) cache.set(key + "#" + cursor, { data: null });
        cache.delete(key);
        cache.set(key, response);
        while (cache.size > 100) cache.delete(cache.keys().next().value!);
        set({ key, result: response, loading: false });
      } catch (e) {
        if (!ctl.signal.aborted)
          set({
            key,
            result: cursor ? (cache.get(key) as Envelope<T>) : undefined,
            loading: false,
            error: readError(e),
          });
      }
    }
    void load();
    return () => ctl.abort();
  }, [cache, key, op, read, cursor, seq, stopped]);
  function fetchPage(next = "") {
    halt("");
    if (next && current.result) cache.set(key, current.result);
    set({ key, loading: true, result: next ? current.result : undefined });
    change({ key, cursor: next, seq: seq + 1, limit:pageSize });
  }
  const next = current.result?.pagination?.next_cursor;
  return {
    ...current,
    loading: !!args && current.loading && !stopped,
    data: current.result?.data,
    stopped,
    more: next && !current.ended ? () => fetchPage(next) : undefined,
    retry: () => fetchPage(cursor),
    pause: () => {
      cancel.current?.abort();
      halt(key);
    },
  };
}
function rowId(x: {
  id?: string;
  indicator_id?: string;
  reference_period?: string;
  revision_number?: number;
  fetched_at?: string;
}) {
  return x.indicator_id
    ? JSON.stringify([x.indicator_id, x.reference_period, x.revision_number, x.fetched_at])
    : x.id || JSON.stringify(x);
}

type Progress = { loading: boolean; error?: string; retry: () => void; ended?: boolean; more?: () => void };
export function Pending({ read, children }: { read: Progress; children?: ReactNode }) {
  return (
    <>
      {read.loading ? (
        <p role="status">讀取中…</p>
      ) : read.error ? (
        <p role="alert">
          {read.error} {!read.ended && <button onClick={read.retry}>重試</button>}
        </p>
      ) : (
        children
      )}
    </>
  );
}
export function More({
  read,
  capped = false,
  label = "載入更多",
}: {
  read: Progress;
  capped?: boolean;
  label?: string;
}) {
  return (
    <Pending read={read}>
      {read.more &&
        (capped ? (
          <small>已達本頁顯示上限，仍有較早資料。</small>
        ) : (
          <button className="more" onClick={read.more}>
            {label} ↓
          </button>
        ))}
    </Pending>
  );
}
