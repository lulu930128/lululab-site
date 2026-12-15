import { record, required, rows, text } from "./values";
import type { Language, Lesson } from "./lessonExamples";
export * from "./lessonExamples";

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.map(text).filter(Boolean) : [];
}

function reference(entry: Record<string, unknown>): Lesson {
  const source = record(entry.source ?? {});
  const senses = rows(entry.senses);
  return {
    id: required(entry.entry_id), title: required(entry.lemma),
    kind: text(entry.part_of_speech) || "未標詞性",
    level: rows(entry.level_claims).map(claim => text(claim.level)).filter(Boolean).join(" / "),
    reading: rows(entry.pronunciations).map(p => text(p.value)).join(" · "),
    meaning: senses.flatMap(s => strings(s.definitions)).join("\n"),
    examples: senses.flatMap(s => strings(s.examples)),
    notes: rows(entry.forms).map(f => text(f.written_form)).join(" · "),
    source: [source.display_name ?? entry.source_display_name, source.source_id ?? entry.source_id,
      source.release_version ?? entry.source_version, source.license_id ?? entry.source_license,
      source.attribution_text].map(text).filter(Boolean).join(" · ") || "來源未提供",
  };
}

const kinds: Record<string, string> = { vocab: "單字", grammar: "文法", phrase: "片語", question: "題目" };

// The Hubs store answers as text, choice IDs or structured responses. Keep zero and false.
export function response(value: unknown): string {
  if (value == null || value === "") return "—";
  if (Array.isArray(value)) return value.map(response).join("、") || "—";
  if (typeof value !== "object") return String(value);
  return Object.entries(value).map(([key, v]) => (key === "text" ? "" : key + "　") + response(v)).join("\n") || "—";
}

export function readLessons(data: unknown, language: Language, isCatalog: boolean): Lesson[] {
  const payload = record(data);
  const single = isCatalog ? payload.entry : payload.item;
  const items = single ? [record(single)] : rows(payload.items);
  const entries = items.map(item => {
    if (isCatalog) return reference(item);
    const content = record(item.content ?? {});
    const review = record(item.review_content ?? {});
    const examples = review.examples ?? content.examples;
    const jp = language === "japanese";
    const question = item.kind === "question";
    if (jp ? "cefr_level" in item : "jlpt_level" in item) throw Error("language");
    return {
      id: required(item.item_id), title: required(item.title),
      source: [item.source_name, item.source_version].map(text).filter(Boolean).join(" · "),
      kind: kinds[text(item.kind)] ?? "教材",
      level: text(jp ? item.jlpt_level : item.cefr_level),
      reading: text(jp ? item.reading : item.ipa), meaning: text(item.meaning_tc),
      target: question ? text(content.target_item_id) : undefined,
      notes: question ? [content.prompt === item.title ? "" : text(content.prompt),
        content.choices == null ? "" : response(content.choices),
        content.answer == null ? "" : "原題答案　" + response(content.answer)].filter(Boolean).join("\n")
        : text(content.formation) || text(item.usage_notes) || text(item.part_of_speech),
      examples: Array.isArray(examples) ? examples.flatMap(value => {
        if (typeof value === "string") return [value];
        const e = record(value);
        return [text(jp ? e.ja : e.en), text(e.zh_tw ?? e.zh_tc)].filter(Boolean);
      }) : [],
    };
  });
  if (!entries.length || new Set(entries.map(e => e.id)).size !== entries.length) throw Error("items");
  return entries;
}
