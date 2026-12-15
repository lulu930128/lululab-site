import ComingSoonPage from "../../../components/ComingSoonPage";

export default function TaiwanRoadtripPage() {
  return (
    <ComingSoonPage
      eyebrow="Experience / Travelogue"
      title="環島機車旅行紀錄"
      description="這篇環島紀錄正在補內容。之後會整理路線、照片、停留點，以及那段旅程裡最值得留住的畫面。"
      backHref="/experience"
      backLabel="← Back to Experience"
      tags={["Roadtrip", "Motorcycle", "Memory"]}
    />
  );
}
