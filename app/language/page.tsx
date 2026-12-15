import Link from "next/link";

export default function LanguagePage() {
  const jpNotes = [
    { id: "jp1", category: "Gaming Expressions", title: "RPG 常用戰鬥術語", desc: "整理《櫻之詩》中出現的高級修辭與日常戰鬥對話。", tags: ["櫻之詩", "語感養成"] },
    { id: "jp2", category: "Grammar", title: "N3 使役被動型態", desc: "按動詞類型，分步整理使役被動形的變化。", tags: ["N3 文法", "結構化筆記"] },
    { id: "jp3", category: "Daily", title: "秋葉原電器街必備名詞", desc: "設備工程師視角的專業電子零件日文對照。", tags: ["生活日文", "專業詞彙"] },
  ];

  const enNotes = [
    { id: "en1", title: "Datasheet Reading", desc: "半導體機台手冊常用縮寫與動詞解析。", tags: ["Technical", "Datasheet"] },
  ];

  return (
    <main className="platform-frame editorial">
      <header className="surface-paper editorial-list">
        <p className="platform-kicker">語言學習</p>
        <h1 className="reading-title">筆記與表達</h1>
        <p className="reading-copy">從日系遊戲裡的對話到技術手冊，收集想弄懂的句型和詞彙。這裡列出筆記主題示例。</p>
        <div className="editorial-actions">
          <a className="platform-button" href="#japanese">日文 · N3</a>
          <a className="platform-button" href="#english">技術英文</a>
          <Link className="platform-button" href="/workspace">工作台預覽 ↗</Link>
        </div>
      </header>
      {[
        { id: "japanese", title: "日文筆記", notes: jpNotes },
        { id: "english", title: "技術英文", notes: enNotes },
      ].map(section => (
        <section id={section.id} key={section.id}>
          <h2>{section.title}</h2>
          <div className="language-notes">
            {section.notes.map(note => (
              <article className="surface-porcelain p-6" key={note.id}>
                <p className="platform-kicker">{note.tags.join(" · ")}</p>
                <h3 className="my-3 text-xl font-semibold">{note.title}</h3>
                <p className="reading-copy">{note.desc}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
