import Image from "next/image";
import Link from "next/link";
import type { Project } from "../data";

interface ProjectProps {
  project: Project;
  layoutType: "featured" | "secondary" | "lab";
  onClick?: (project: Project) => void;
}

export default function ProjectCard({ project, layoutType, onClick }: ProjectProps) {
  const featured = layoutType === "featured";
  const body = (
    <>
      {project.image && (
        <span className="project-image">
          <Image src={project.image} alt="" fill sizes="(max-width: 800px) 92vw, 580px" className={project.imagePosition === "top" ? "object-top" : ""} />
        </span>
      )}
      {project.id === "report-automation" && layoutType === "secondary" && (
        <span className="project-image surface-metal flex items-center justify-center gap-3 text-sm text-center">
          <span>設備資料</span>→<span>整理與彙總</span>→<span>每日報表</span>
        </span>
      )}
      <span className="project-copy">
        <span className="platform-kicker">{project.tag || project.filterCategory || project.category}</span>
        <strong>{project.title} ↗</strong>
        <span>{project.description}</span>
        {project.highlight && <span className="project-highlight">{project.highlight}</span>}
        <span className="project-stack">{project.techStack?.join("  ·  ")}</span>
        {project.status && <small>{project.status}</small>}
        {project.stats?.map(stat => <small key={stat.label}>{stat.label} · {stat.value}</small>)}
      </span>
    </>
  );
  const classes = `project-card surface-porcelain platform-card ${featured ? "project-featured" : ""}`;
  return project.link ? (
    <Link className={classes} href={project.link}>{body}</Link>
  ) : (
    <button className={classes} aria-haspopup="dialog" onClick={() => onClick?.(project)}>{body}</button>
  );
}
