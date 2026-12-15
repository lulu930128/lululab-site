import type { Metadata } from "next";
import WorkspaceShell from "./WorkspaceShell";
import "./desk.css";
import "./omi/market.css";

export const metadata: Metadata = { title: "工作台 | LULULAB" };

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell>{children}</WorkspaceShell>;
}
