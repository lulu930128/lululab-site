"use client";

import { useState } from "react";
import Image from "next/image";
import { currentFocusData } from "../data";
import DetailDialog from "./DetailDialog";

export default function CurrentFocusSection() {
  const [active, setActive] = useState<typeof currentFocusData[number] | null>(null);
  return (
    <section id="quests" className="surface-paper editorial-list">
      <h2>近期關注</h2>
      {currentFocusData.map(item => (
        <button key={item.id} onClick={() => setActive(item)} aria-haspopup="dialog">
          <strong>{item.title}</strong><span>{item.stage} ↗</span>
        </button>
      ))}
      {active && (
        <DetailDialog title={active.title} onClose={() => setActive(null)}>
          {active.image && <Image src={active.image} alt={active.title} width={640} height={360} className="max-h-64 w-full object-cover object-top" />}
          <div className="detail-body">
            <p className="platform-kicker">{active.stage}</p>
            <h2>{active.title}</h2>
            <p>{active.summary}</p>
            <p>{active.current}</p>
            <p>{active.next}</p>
          </div>
        </DetailDialog>
      )}
    </section>
  );
}
