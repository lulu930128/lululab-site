"use client";

import type { ReactNode } from "react";

export function Connection({ children }: { children: ReactNode }) { return children; }
export function WorkspaceContent({ children }: { children: ReactNode }) { return children; }
export function SessionBar() { return <span className="desk-status">公開示例</span>; }
export function DeskNote() {
  return <p className="desk-notice">六區使用合成資料。草稿與作答只在目前畫面保留，離開前可匯出草稿。</p>;
}

export const errors: Record<string, string> = { STALE: "示例已變更，請重讀。", OMI_IDENTITY: "示例資料不一致。" };
