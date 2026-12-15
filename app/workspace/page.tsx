import { DeskNote } from "./Connection";
import Link from "next/link";
import ModuleIcon from "./ModuleIcon";
import { modules, moduleIds } from "./modules";

export default function WorkspacePage() {
  return (
    <div className="desk-overview">
      <section>
        <h2>工作與學習</h2>
        <div className="launch-grid">
          {moduleIds.slice(0, 4).map(id => (
            <Link className="surface-porcelain platform-card launcher" key={id} href={"/workspace/" + id}>
              <ModuleIcon id={id} />
              <div><strong>{modules[id].title}</strong><p>{modules[id].action}</p></div>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>
      <section>
        <h2>研究入口</h2>
        <div className="launch-grid">
          {moduleIds.slice(4).map(id => (
            <Link key={id} className="surface-porcelain platform-card launcher" href={"/workspace/" + id}>
              <ModuleIcon id={id} />
              <div><strong>{modules[id].title}</strong><p>{modules[id].sub}</p></div>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>
      <DeskNote />
    </div>
  );
}
