import Link from "next/link";

type ComingSoonPageProps = {
  eyebrow: string;
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
  tags?: string[];
};

export default function ComingSoonPage({
  eyebrow,
  title,
  description,
  backHref,
  backLabel,
  tags = [],
}: ComingSoonPageProps) {
  return (
    <main className="platform-frame">
      <section className="surface-paper editorial-list">
        <p className="platform-kicker">{eyebrow}</p>
        <h1 className="reading-title">{title}</h1>
        <p className="reading-copy">{description}</p>
        <p className="my-6 text-sm">{tags.join(" · ")}</p>
        <Link href={backHref} className="platform-button">{backLabel}</Link>
      </section>
    </main>
  );
}
