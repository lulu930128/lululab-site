import ComingSoonPage from "../../components/ComingSoonPage";

export default function SecurityPlatformPage() {
  return (
    <ComingSoonPage
      eyebrow="Projects / Professional Systems"
      title="校園資安技術刷題平台"
      description="這個專案頁會作為資安平台的整理入口。後續可以補上平台目標、後端架構、題目與容器流程、閱卷邏輯，以及實作負責範圍。"
      backHref="/projects"
      backLabel="← Back to Projects"
      tags={["CTF", "Backend", "Docker", "Auto Grading"]}
    />
  );
}
