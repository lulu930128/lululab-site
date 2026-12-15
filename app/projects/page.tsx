"use client";

import { useState } from "react";
import Link from "next/link";
import NyanCat from "./components/NyanCat";
import ProjectCard from "./components/ProjectCard";
import StarModal from "./components/StarModal";
import { featuredProjects, compactProjects, roadmapData, myExpertise, type Project } from "./data";

export default function ProjectsPage() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const filtered = activeFilter === "Automation"
    ? featuredProjects.flatMap(group => group.projects ?? []).filter(p => p.filterCategory === activeFilter)
    : compactProjects.filter(p => activeFilter === "All" || p.filterCategory === activeFilter);

  return (
    <main className="platform-frame editorial">
      <header className="editorial-notes">
        <div className="surface-paper editorial-list">
          <p className="platform-kicker">作品與研究</p>
          <h1 className="reading-title">從實作專案走向 AI 互動研究</h1>
          <p className="reading-copy">我把語言模型、語音合成與角色介面組合成可運作的原型，觀察對話能否延續、情緒表達是否自然。另一條研究方向，是把日常重複的工作與資料整理做成工具。</p>
          <div className="cat-trail relative h-12 overflow-hidden"><NyanCat /></div>
        </div>
        <div className="surface-metal editorial-list">
          <h2>技術與工具</h2>
          {myExpertise.map(item => (
            <details key={item.title}>
              <summary>{item.title}</summary>
              <p className="reading-copy">{item.desc}</p>
            </details>
          ))}
        </div>
      </header>
      {featuredProjects.map(group => (
        <section key={group.id}>
          <h2>{group.category}</h2>
          {group.isGroup ? (
            <div className="editorial-notes">
              {group.projects?.map(project => <ProjectCard key={project.id} project={project} layoutType="secondary" />)}
            </div>
          ) : <ProjectCard project={group} layoutType="featured" />}
        </section>
      ))}
      <section>
        <h2>其他開發與工具</h2>
        <div className="filter-row" aria-label="作品類別" role="group">
          {["All", "Data", "Web", "Automation"].map(filter => (
            <button key={filter} aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)}>{filter}</button>
          ))}
        </div>
        <div className="editorial-notes">
          {filtered.map(project => <ProjectCard key={project.id} project={project} layoutType="lab" onClick={setSelectedProject} />)}
        </div>
      </section>
      <section className="surface-paper editorial-list">
        <h2>學習與技術展望</h2>
        {roadmapData.map(item => <div key={item.title}><strong>{item.title}</strong><span>{item.desc}</span></div>)}
        <Link className="platform-button mt-4" href="/">← 回首頁</Link>
      </section>
      <StarModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </main>
  );
}
