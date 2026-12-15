import Image from "next/image";
import DetailDialog from "../../components/DetailDialog";
import type { ExperienceItem } from "../data";

export default function ExperienceModal({ item, onClose }: { item: ExperienceItem | null; onClose: () => void }) {
  if (!item) return null;
  return (
    <DetailDialog title={item.title} onClose={onClose}>
      <div className="relative h-52 sm:h-72">
        <Image src={item.image} alt="" fill sizes="(max-width: 700px) 92vw, 640px" className="object-cover" />
      </div>
      <div className="detail-body">
        <p className="platform-kicker">{item.tags.join(" · ")}</p>
        <h2 className="section-title">{item.title}</h2>
        <p>個人評分　{item.score}　 · 　遊玩時間　{item.playtime}</p>
        <p className="surface-paper p-5">{item.review || "尚未填寫心得。"}</p>
      </div>
    </DetailDialog>
  );
}
