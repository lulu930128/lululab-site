import Link from "next/link";
import { equipments } from "../data";

export default function LifestyleSection() {
  return (
    <section id="lifestyle" className="surface-porcelain editorial-list">
      <h2>生活收藏</h2>
      {equipments.map(item => (
        <div key={item.title}>
          {item.href === "#" ? <strong>{item.title}</strong> : <Link href={item.href}><strong>{item.desc} ↗</strong></Link>}
          <span>{item.detail}</span>
        </div>
      ))}
    </section>
  );
}
