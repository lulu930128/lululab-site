"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Cache, Navigation, useRoute } from "./client";
import { Tabs } from "./common";
import { Home, DomainPage, Search, Detail, DataPanel } from "./News";
import { Companies, Dossier } from "./Companies";
import Macro from "./Macro";
import MapPage from "./Map";
import type { Params } from "./contracts";
import styles from "./ola.module.css";

const views = { home: "摘要", domain: "領域", stocks: "公司情報", macro: "總經", map: "地圖" };
function Modal({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { close } = useRoute();
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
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
export default function AtlasWorkspace({ preview }: { preview: boolean }) {
  const [version, reload] = useState(0);
  return <Session key={version} preview={preview} refresh={() => reload((v) => v + 1)} />;
}
function Session({ preview, refresh }: { preview: boolean; refresh: () => void }) {
  const params = useSearchParams();
  const p: Params = Object.fromEntries(params);
  const view = p.view === "company" ? "company" : Object.hasOwn(views, p.view) ? p.view : "home";
  const [cache] = useState(() => new Map());
  const [issues, report] = useState<Record<string, string>>({});
  const [positions] = useState(() => new Map<string, number>());
  const scroll = useRef<HTMLDivElement>(null);
  const page = JSON.stringify(Object.entries(p).filter(([k]) => !["detail", "id", "panel", "query"].includes(k)));
  useEffect(() => {
    const el = scroll.current!;
    el.scrollTop = positions.get(page) || 0;
    const save = () => positions.set(page, el.scrollTop);
    el.addEventListener("scroll", save);
    return () => el.removeEventListener("scroll", save);
  }, [page, positions]);
  const go = useCallback((changes: Params, reset = false) => {
    const next = reset ? new URLSearchParams() : new URLSearchParams(location.search);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const url = location.pathname + (next.size ? "?" + next : "");
    if (url !== location.pathname + location.search) {
      const modal = changes.detail ? "detail" : changes.panel ? "panel" : undefined;
      if (changes.query && history.state?.ola === "panel") history.replaceState({ ola: "panel" }, "", url);
      else history.pushState({ ola: modal }, "", url);
    }
  }, []);
  function close() {
    if (history.state?.ola === (p.detail ? "detail" : "panel")) {
      history.back();
      return;
    }
    const next = new URLSearchParams(location.search);
    for (const key of p.detail ? ["detail", "id"] : ["panel", "query"]) next.delete(key);
    history.replaceState({}, "", location.pathname + (next.size ? "?" + next : ""));
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.key === "/" &&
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
    <Navigation.Provider value={{ p, go, close, preview, issues, report }}>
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
              <button onClick={() => go({ panel: "search" })}>搜尋 /</button>
              <button onClick={() => go({ panel: "data" })}>資料中心</button>
              <button onClick={refresh} title="重新讀取原有資料">
                ↻ 重讀
              </button>
            </div>
          </div>
          <div className="scroll" ref={scroll}>
            {view === "domain" ? (
              <DomainPage />
            ) : view === "stocks" ? (
              <Companies />
            ) : view === "company" ? (
              <Dossier key={p.exchange + p.symbol} />
            ) : view === "macro" ? (
              <Macro />
            ) : view === "map" ? (
              <MapPage />
            ) : (
              <Home />
            )}
          </div>
          {p.panel === "search" ? (
            <Modal title="搜尋報導與公司">
              <Search />
            </Modal>
          ) : p.panel === "data" ? (
            <Modal title="資料中心">
              <DataPanel />
            </Modal>
          ) : null}
          {(p.detail === "event" || p.detail === "story") && p.id && (
            <Modal key={p.id} title={p.detail === "event" ? "事件與原始證據" : "聚合報導與來源"}>
              <Detail />
            </Modal>
          )}
        </div>
      </Cache.Provider>
    </Navigation.Provider>
  );
}
