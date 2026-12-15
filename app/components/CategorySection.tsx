import Image from "next/image";
import Link from "next/link";
import { categories } from "../data";

export default function CategorySection() {
  return (
    <section id="categories" aria-labelledby="explore-title">
      <h2 id="explore-title">探索 LULULAB</h2>
      <div className="editorial-grid">
        {categories.map(item => (
          <Link className="surface-porcelain platform-card editorial-entry" key={item.href} href={item.href}>
            <div className="entry-image"><Image src={item.image} alt="" fill sizes="(max-width: 800px) 50vw, 25vw" /></div>
            <h3>{item.title} <span aria-hidden="true">↗</span></h3>
            <p>{item.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
