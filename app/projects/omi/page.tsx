import type { Metadata } from "next";
import OmiProjectPage from "./OmiProjectPage";

export const metadata: Metadata = {
  title: "Open Market Intelligence 4.0 | LuluLab",
  description:
    "OMI 是以台股為核心、local-first、evidence-first 的市場情報與決策研究工作台。",
};

export default function Page() {
  return <OmiProjectPage />;
}
