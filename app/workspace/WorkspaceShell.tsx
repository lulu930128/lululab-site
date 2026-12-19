"use client";

import { useEffect, useState, useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Connection, SessionBar, WorkspaceContent } from "./Connection";
import Brand from "../components/Brand";
import ModuleIcon from "./ModuleIcon";
import { groups, modules, type ModuleId } from "./modules";

function SymbolIcon({ path }: { path: string }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>;
}

function Rail({ close }: { close?: () => void }) {
  const path = usePathname();
  const reduced = useReducedMotion();
  function entry(id: ModuleId | "overview") {
    const href = id === "overview" ? "/workspace" : "/workspace/" + id;
    return (
      <Link href={href} key={id} title={id === "overview" ? "總覽" : modules[id].title} onClick={close} aria-current={path === href ? "page" : undefined}>
        {path === href && <motion.span className="rail-current" layoutId={reduced || close ? undefined : "desk-nav"}
          transition={{ duration: .42, ease: [.22, 1, .36, 1] }} />}
        <ModuleIcon id={id} />
        <span>{id === "overview" ? "總覽" : modules[id].title}</span>
      </Link>
    );
  }

  return (
    <div className="rail-content">
      <div className="rail-brand">
        <Brand />
        {close && <button className="desk-icon" onClick={close} aria-label="關閉導覽"><SymbolIcon path="M6 6l12 12M18 6 6 18" /></button>}
      </div>
      <nav aria-label="工作台模組">
        {entry("overview")}
        {groups.map(group => (
          <div key={group.label} data-section={group.name}>
            <p>{group.label}</p>
            {group.ids.map(entry)}
          </div>
        ))}
      </nav>
      <div className="rail-end">
        <div className="rail-landscape" aria-hidden="true" />
        <Link href="/" title="回到公開網站" aria-label="回到公開網站"><SymbolIcon path="M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10" /><span>回到公開網站</span></Link>
      </div>
    </div>
  );
}

export default function WorkspaceShell({ children }: { children: ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const [widths, setWidths] = useState<Record<string, boolean>>({});
  const expanded = widths[path] ?? (path !== "/workspace/omi" && path !== "/workspace/ai");
  const market = path === "/workspace/omi";
  const active = modules[path.split("/")[2] as ModuleId];
  useEffect(() => {
    const dialog = drawer.current!;
    const wide = matchMedia("(min-width: 801px)");
    const close = () => dialog.close();
    close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, [path]);

  return (
    <div className="desk" data-module={path.split("/")[2]} data-market={market} data-compact={!expanded}>
      <a className="platform-skip" href="#work-area">跳到工作區</a>
      <aside className="workspace-sidebar surface-frost"><Rail /></aside>
      <dialog ref={drawer} className="desk-drawer" aria-label="工作台導覽"
        onClick={event => { if (event.target === event.currentTarget) drawer.current?.close(); }}>
        <Rail close={() => drawer.current?.close()} />
      </dialog>
      <main id="work-area" tabIndex={-1} className="desk-main" key={path}>
        <Connection>
        <header className="desk-bar">
          <button className="desk-icon menu-toggle" aria-label="開啟導覽" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}><SymbolIcon path="M3 6h18M3 12h18M3 18h18" /></button>
          <button className="rail-toggle desk-icon" aria-label={expanded ? "收合平台導覽" : "展開平台導覽"} aria-expanded={expanded} onClick={() => setWidths(prev => ({ ...prev, [path]: !expanded }))}>
            <SymbolIcon path="M3 4h18v16H3zM9 4v16" />
          </button>
          <h1>{active?.title ?? "總覽"}</h1>
          <span className="desk-sub">{active?.sub ?? "LULULAB"}</span>
          <SessionBar />
        </header>
        <WorkspaceContent>{children}</WorkspaceContent>
        </Connection>
      </main>
    </div>
  );
}
