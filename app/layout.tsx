import type { Metadata } from "next";
import PlatformNav from "./components/PlatformNav";
import "./globals.css";
import "./platform.css";

export const metadata: Metadata = {
  title: "LULULAB | Lulu星的作品、學習與生活",
  description: "Lulu 的軟體作品、市場研究、語言筆記與旅遊收藏。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" className="antialiased">
      <body>
        <PlatformNav />
        <div id="platform-content" tabIndex={-1}>{children}</div>
      </body>
    </html>
  );
}
