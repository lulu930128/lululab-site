"use client";

import { useState } from "react";

const profiles = [
  ["GitHub", "https://github.com/lulu930128"],
  ["Instagram", "https://www.instagram.com/lu_lu128_/"],
  ["YouTube", "https://www.youtube.com/@lulu_0128"],
];

export default function ProfileCard() {
  const [message, setMessage] = useState("");
  async function copy(name: string, url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setMessage(`已複製 ${name} 連結`);
    } catch {
      setMessage(`請手動複製 ${url}`);
    }
  }
  return (
    <section className="surface-porcelain editorial-list">
      <h2 className="section-title">其他公開頁面</h2>
      {profiles.map(([name, url]) => (
        <div key={name}>
          <a href={url} target="_blank" rel="noreferrer">{name} ↗</a>
          <button className="text-sm" aria-label={`複製 ${name} 連結`} onClick={() => copy(name, url)}>複製連結</button>
        </div>
      ))}
      <p className="break-all text-sm" role="status">{message}</p>
    </section>
  );
}
