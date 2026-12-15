import { useState } from "react";
import { label } from "./studyViews";
import type { Filters, View } from "./studyPages";
import type { StudySources } from "./studyTypes";

const jlpt = ["N5", "N4-5", "N4", "N3", "N2", "N1"];
const profiles = ["N5", "N4", "N3", "N2", "N1", "N5_N4_BRIDGE", "N4_N3_BRIDGE", "N3_N2_BRIDGE", "N2_N1_BRIDGE"];
const skills = ["listening", "reading", "writing", "speaking"];

export default function StudyFilters({ jp, view, busy, sources, update }: {
  jp: boolean; view: View; busy: boolean; sources?: StudySources["sources"]; update: (f: Filters) => void;
}) {
  const [draft, setDraft] = useState<Filters>({});
  const ref = view === "reference";
  const search = ref || view === "library";
  const ielts = view === "ielts";
  const kind = view === "library" || (jp && ["due", "plan", "lists"].includes(view));
  const skill = ielts || view === "progress" || view === "weaknesses";
  const invalid = !!(draft.date_from && draft.date_to && draft.date_from > draft.date_to);
  if (!search && !kind && !skill && view !== "context") return null;
  function apply(f: Filters) {
    setDraft(f);
    update(f);
  }
  function select(key: keyof Filters, name: string, values: string[]) {
    return <select aria-label={name} disabled={busy || (key === "source_id" && !sources)} value={draft[key] || ""}
      onChange={e => {
        const f = { ...draft, [key]: e.target.value };
        if (ielts) setDraft(f); else apply(f);
      }}>
      <option value="">全部{name}</option>
      {values.map(v => <option key={v} value={v}>{key === "source_id" ? sources?.find(s => s.source_id === v)?.display_name || v : label(v)}</option>)}
    </select>;
  }
  return <form className="study-tools tools" onSubmit={e => { e.preventDefault(); if (!busy && !invalid) apply(draft); }}>
    {search && <input type="search" value={draft.query || ""} aria-label="搜尋原庫" maxLength={200} disabled={busy}
      onChange={e => setDraft({ ...draft, query: e.target.value })} placeholder={ref ? "查找參考詞條" : "搜尋原庫教材"} />}
    {kind && select("kind", "種類", jp ? ["vocab", "grammar", "question"] : ["vocab", "grammar", "phrase", "question"])}
    {jp && (view === "library" || view === "plan") && select("jlpt_level", "JLPT 級別", jlpt)}
    {!jp && view === "library" && select("cefr_level", "CEFR 級別", ["A1", "A2", "B1", "B2", "C1", "C2"])}
    {view === "context" && select("requested_level", "練習級別", profiles)}
    {ref && <>
      {select("source_id", "來源", sources?.map(s => s.source_id) ?? [])}
      <input type="text" list="study-pos" placeholder="詞性，如 noun" aria-label="詞性" maxLength={80}
        value={draft.part_of_speech || ""} disabled={busy} onChange={e => setDraft({ ...draft, part_of_speech: e.target.value })} />
      <datalist id="study-pos">{["noun", "verb", "adjective", "adverb", "preposition"].map(pos => <option key={pos}>{pos}</option>)}</datalist>
    </>}
    {skill && select("skill", "技能", ielts ? skills : [...skills, "vocabulary", "grammar", "mixed"])}
    {ielts && <>
      {select("module", "組別", ["academic", "general_training", "not_applicable"])}
      {(["date_from", "date_to"] as const).map(key => <label key={key}>{key === "date_from" ? "從" : "至"}
        <input type="date" min="0001-01-01" max="9999-12-31" disabled={busy} value={draft[key] || ""}
          onChange={e => setDraft({ ...draft, [key]: e.target.value })} />
      </label>)}
      {invalid && <span role="alert">結束日需在起始日當天或之後。</span>}
    </>}
    {(search || ielts) && <button className="action" disabled={busy || invalid}>{ielts ? "套用條件" : "搜尋"}</button>}
    <button className="quiet" disabled={busy} type="button" onClick={() => apply({})}>清除篩選</button>
  </form>;
}
