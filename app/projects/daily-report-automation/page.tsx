import ComingSoonPage from "../../components/ComingSoonPage";

export default function DailyReportAutomationPage() {
  return (
    <ComingSoonPage
      eyebrow="Projects / Automation"
      title="機台日報處理自動化系統"
      description="這個專案頁正在準備中。後續可以補上資料來源、處理流程、報表產出、自動化排程與導入後改善的工作流。"
      backHref="/projects"
      backLabel="← Back to Projects"
      tags={["Python", "ETL", "Report", "Automation"]}
    />
  );
}
