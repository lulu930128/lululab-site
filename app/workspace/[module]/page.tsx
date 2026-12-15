import { modules, moduleIds, type ModuleId } from "../modules";
import Market from "../omi/Market";
import AtlasWorkspace from "../ola/AtlasWorkspace";
import { Suspense } from "react";
import Study from "../Study";
import Conversations from "../Conversations";

export const dynamicParams = false;
export function generateStaticParams() {
  return moduleIds.map(id => ({ module: id }));
}

type Props = { params: Promise<{ module: ModuleId }> };

export async function generateMetadata({ params }: Props) {
  const { module: id } = await params;
  return { title: modules[id].title + " · 工作台 | LULULAB" };
}

export default async function ModulePage({ params }: Props) {
  const { module: id } = await params;
  if (id === "japanese" || id === "english") return <Study key={id} language={id} />;
  if (id === "codex" || id === "ai") return <Conversations key={id} mode={id} />;
  if (id === "omi") return <Market preview />;
  return <Suspense fallback={<p>載入情報示例…</p>}><AtlasWorkspace preview /></Suspense>;
}
