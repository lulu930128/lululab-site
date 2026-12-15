import DetailDialog from "../../components/DetailDialog";
import type { Project } from "../data";

export default function StarModal({ project, onClose }: { project: Project | null; onClose: () => void }) {
  if (!project) return null;
  return (
    <DetailDialog title={project.title} onClose={onClose}>
      <div className="detail-body">
        <p className="platform-kicker">{project.filterCategory}</p>
        <h2 className="section-title">{project.title}</h2>
        <p>{project.description}</p>
        <p>{project.techStack?.join(" · ")}</p>
        {project.stats?.map(stat => <p key={stat.label}>{stat.label} · {stat.value}</p>)}
        {project.link && <a className="platform-button" href={project.link}>查看作品 ↗</a>}
      </div>
    </DetailDialog>
  );
}
