import ComingSoonPage from "../../../components/ComingSoonPage";

export default function Tokyo2026Page() {
  return (
    <ComingSoonPage
      eyebrow="Experience / Travelogue"
      title="2026 東京自由行"
      description="這篇遊記還在整理照片與路線。之後會補上行程、相片、店家紀錄與旅途中值得留下來的小片段。"
      backHref="/experience"
      backLabel="← Back to Experience"
      tags={["Travel", "Photo", "Japan"]}
    />
  );
}
