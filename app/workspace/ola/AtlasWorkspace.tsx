"use client";
import { useCallback, useLayoutEffect, useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Cache, Navigation, useRoute } from "./client";
import { expireEdition } from "./reader";
import { Tabs } from "./common";
import { Home, Explorer, Search, Detail, DataPanel } from "./News";
import { Companies, Dossier } from "./Companies";
import Macro from "./Macro";

import type { Params } from "./contracts";
import styles from "./ola.module.css";

const views = { home: "情報首頁", news: "新聞", stocks: "公司", macro: "總體經濟" };
type Place = { top: number; anchor?: string; index: number; offset: number; expanded: string[] };
function usePosition<T extends HTMLElement>(key: string, positions: Map<string, Place>) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const saved = positions.get(key);
    const anchors = () => Array.from(el.querySelectorAll<HTMLElement>("[data-anchor]"));
    const offset = (node: HTMLElement) => node.getBoundingClientRect().top - el.getBoundingClientRect().top;
    let restored = false;
    function restore() {
      if (!saved || restored) return;
      for (const d of el.querySelectorAll<HTMLDetailsElement>("details[data-more]")) {
        if (saved.expanded.includes(d.dataset.more!)) d.open = true;
      }
      const rows = anchors();
      const row =
        rows[saved.index]?.dataset.anchor === saved.anchor
          ? rows[saved.index]
          : rows.find((r) => r.dataset.anchor === saved.anchor);
      const waiting = el.querySelector("[role=status]");
      if (!row && waiting && saved.anchor) return;
      const target = row ?? rows[Math.min(saved.index, rows.length - 1)];
      el.scrollTop = target ? el.scrollTop + offset(target) - saved.offset : saved.top;
      if (target && (el.tagName === "DIALOG" || !document.querySelector("dialog[open]")))
        target.focus({ preventScroll: true });
      restored = !!target || !waiting;
    }
    function save() {
      const node = document.activeElement as HTMLElement;
      const i = anchors().indexOf(node);
      positions.delete(key);
      positions.set(key, {
        top: el.scrollTop,
        index: i,
        anchor: i < 0 ? undefined : node.dataset.anchor,
        offset: i < 0 ? 0 : offset(node),
        expanded: Array.from(
          el.querySelectorAll<HTMLDetailsElement>("details[data-more][open]"),
          (d) => d.dataset.more!,
        ),
      });
      if (positions.size > 100) positions.delete(positions.keys().next().value!);
    }
    if (!saved) el.scrollTop = 0;
    if (el.tagName === "DIALOG") queueMicrotask(restore);
    else restore();
    const observer = new MutationObserver(restore);
    if (saved && !restored) observer.observe(el, { childList: true, subtree: true });
    el.addEventListener("click", save, true);
    el.addEventListener("scroll", save);
    return () => {
      observer.disconnect();
      el.removeEventListener("click", save, true);
      el.removeEventListener("scroll", save);
    };
  }, [key, positions]);
  return ref;
}
function Modal({
  title,
  children,
  positions,
}: {
  title: string;
  children: ReactNode;
  positions: Map<string, Place>;
}) {
  const { p } = useRoute();
  const ref = usePosition<HTMLDialogElement>(
    JSON.stringify([title, p.query, p.scopeMarket, p.id]),
    positions,
  );
  const { close } = useRoute();
  useLayoutEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, [ref]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <header>
          <h2>{title}</h2>
          <button onClick={close}>關閉 ×</button>
        </header>
        {children}
      </section>
    </dialog>
  );
}
export default function AtlasWorkspace({preview}:{preview:boolean}){
  const [version, reload] = useState(0);
  return (
    <Session
      key={String(preview) + version}
      preview={preview}
      refresh={() => {
        if (!preview) expireEdition();
        reload((v) => v + 1);
      }}
    />
  );
}
function Session({ preview, refresh }: { preview: boolean; refresh: () => void }) {
  const params = useSearchParams();
  const p: Params = Object.fromEntries(params);
  const view =
    p.view === "company"
      ? "company"
      : ["domain", "map", "news"].includes(p.view) ||
          ((!p.view || p.view === "home") &&
            (p.presentation || p.country || p.domain || p.feed || p.region_match || p.domain_match))
        ? "news"
        : Object.hasOwn(views, p.view)
          ? p.view
          : "home";
  const [cache] = useState(() => new Map());
  const [issues, report] = useState<Record<string, string>>({});
  const [localFilter, setLocalFilter] = useState("");
  const [epoch] = useState(() => Date.now());
  const [positions] = useState(() => new Map<string, Place>());
  const page = JSON.stringify(
    Object.entries(p).filter(
      ([k]) => !["detail", "id", "panel", "query", "scopeMarket", "selected"].includes(k),
    ),
  );
  const scroll = usePosition<HTMLDivElement>(page, positions);
  type Origin = { url: string; label: string; depth: number };
  const [session] = useState(() => crypto.randomUUID());
  const [origins] = useState(() => new Map<string, Origin>());
  const companyKey = JSON.stringify([p.exchange, p.symbol]);
  const state =
    typeof window !== "undefined" && history.state?.atlasSession === session ? history.state : null;
  const origin: Origin | undefined = state?.origin ?? origins.get(companyKey);
  const go = useCallback(
    (changes: Params, reset = false) => {
      const current = new URLSearchParams(location.search);
      const next = reset ? new URLSearchParams() : new URLSearchParams(current);
      for (const [k, v] of Object.entries(changes)) {
        if (v) next.set(k, v);
        else next.delete(k);
      }
      const here = location.pathname + location.search;
      const url = location.pathname + (next.size ? "?" + next : "");
      if (url === here) return;
      const prior = history.state?.atlasSession === session ? history.state : null;
      const replace =
        !reset &&
        ("query" in changes ||
          "scopeMarket" in changes ||
          ("selected" in changes && Object.keys(changes).length === 1));
      const modal = changes.detail ? "detail" : changes.panel ? "panel" : replace ? prior?.ola : undefined;
      let origin: Origin | undefined;
      if (changes.view === "company") {
        const label =
          current.get("panel") === "search"
            ? "搜尋結果"
            : current.get("view") === "stocks"
              ? current.has("q")
                ? "搜尋結果"
                : current.get("tab") === "directory"
                  ? "公司目錄"
                  : "市場動態"
              : current.get("view") === "company"
                ? "上一家公司"
                : "上一頁";
        origin = { url: here, label, depth: 1 };
        origins.set(JSON.stringify([changes.exchange, changes.symbol]), origin);
      } else if (!reset && prior?.origin)
        origin = { ...prior.origin, depth: prior.origin.depth + (replace ? 0 : 1) };
      const record = { atlasSession: session, ola: modal, origin };
      if (replace) history.replaceState(record, "", url);
      else history.pushState(record, "", url);
    },
    [session, origins],
  );
  function back() {
    if (state?.origin) history.go(-state.origin.depth);
    else if (origin) history.replaceState({}, "", origin.url);
    else go({ view: "stocks", market: p.exchange, tab: "directory" }, true);
  }
  function close() {
    if (state?.ola === (p.detail ? "detail" : "panel")) {
      history.back();
      return;
    }
    const next = new URLSearchParams(location.search);
    for (const key of p.detail ? ["detail", "id"] : ["panel", "query", "scopeMarket"]) next.delete(key);
    history.replaceState({}, "", location.pathname + (next.size ? "?" + next : ""));
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !e.isComposing &&
        !document.querySelector("dialog[open]") &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        !(e.target as HTMLElement)?.closest("input,textarea,select,dialog,[contenteditable]")
      ) {
        e.preventDefault();
        go({ panel: "search" });
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [go]);
  return (
    <Navigation.Provider
      value={{
        p,
        go,
        close,
        preview,
        issues,
        report,
        back,
        backLabel: origin?.label ?? "公司目錄",
        localFilter,
        setLocalFilter,
        epoch,
      }}
    >
      <Cache.Provider value={cache}>
        <div className={styles.atlas}>
          <div className="strip">
            <Tabs
              title="情報工作面"
              items={views}
              value={view === "company" ? "stocks" : view}
              onChange={(view) => go({ view }, true)}
            />
            <div className="tools">
              <strong>{preview ? "合成示例" : "私人情報"} · 台北</strong>
              <button onClick={() => go({ panel: "search" })} className="finder">
                搜尋公司、新聞 <kbd>/</kbd>
              </button>
              <button onClick={() => go({ panel: "data" })}>資料中心</button>
              <button onClick={refresh} title="重新讀取原有資料">
                ↻ 重讀
              </button>
            </div>
          </div>
          <div className="scroll" ref={scroll}>
            {view === "news" ? (
              <Explorer />
            ) : view === "stocks" ? (
              <Companies />
            ) : view === "company" ? (
              <Dossier key={p.exchange + p.symbol} />
            ) : view === "macro" ? (
              <Macro />
            ) : (
              <Home />
            )}
          </div>
          {p.panel === "search" ? (
            <Modal positions={positions} title="搜尋報導與公司">
              <Search />
            </Modal>
          ) : p.panel === "data" ? (
            <Modal positions={positions} title="資料中心">
              <DataPanel />
            </Modal>
          ) : null}
          {(p.detail === "event" || p.detail === "story" || p.detail === "document") && p.id && (
            <Modal
              positions={positions}
              key={p.id}
              title={
                p.detail === "document"
                  ? "來源文件"
                  : p.detail === "event"
                    ? "事件與原始證據"
                    : "聚合報導與來源"
              }
            >
              <Detail />
            </Modal>
          )}
        </div>
      </Cache.Provider>
    </Navigation.Provider>
  );
}
