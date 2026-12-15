"use client";

import Brand from "./Brand";
import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  ["/projects", "作品"], ["/language", "學習"], ["/experience", "經歷"],
  ["/lifestyle/cellar/wine-atlas", "Wine Atlas"], ["/about", "關於"],
];

export default function PlatformNav() {
  const path = usePathname();
  if (path === "/workspace" || path.startsWith("/workspace/")) return null;
  return (
    <header className="platform-header surface-frost">
      <a className="platform-skip" href="#platform-content">跳到主要內容</a>
      <div className="platform-bar">
        <Brand />
        <nav className="platform-nav" aria-label="公開網站">
          {sections.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <Link className="platform-button platform-button-solid" href="/workspace">工作台預覽 <span aria-hidden="true">↗</span></Link>
      </div>
    </header>
  );
}
