import { lessons, type Language } from "./lessons";
import type { Read } from "./studyPages";

// A closed, fictional data set. This adapter has no network, storage or write path.
function example(op: string, args: Record<string, string>) {
  const jp = args.language === "japanese";
  const date = "2026-10-08T05:00:00Z";
  const earlier = "2026-10-05T04:00:00Z";
  const items = lessons[args.language as Language].map((l, i) => ({
    item_id: "demo-" + (i + 1), title: l.title, meaning_tc: l.meaning, source_name: "LULULAB 虛構示例",
    kind: l.kind === "單字" ? "vocab" : l.kind === "文法" ? "grammar" : "phrase",
    ...(jp ? { jlpt_level: l.level, reading: l.reading } : { cefr_level: l.level, ipa: l.reading }),
    content: { formation: l.notes, examples: l.examples },
  }));
  const queue = items.slice(0, 2).map((t, i) => ({ ...t, due_at: i ? date : earlier, interval_days: i + 1,
    reason: i ? "scheduled_review_due" : "manual_uncertain_and_due" }))
    .filter(t => (!args.kind || t.kind === args.kind) && (!args.jlpt_level || ("jlpt_level" in t && t.jlpt_level === args.jlpt_level)));
  const list = { list_id: "demo-list", title: "日常表達", kind: "vocab", list_type: "manual",
    active_entries: 2, source_name: "虛構示例" };
  const sessions = [date, earlier].map((completed_at, i) => ({
    session_id: "demo-session-" + (i + 1), completed_at, source: "虛構示例", title: i ? "句型填空" : "詞義練習",
    practice_type: jp ? "recall" : i ? "reading" : "vocabulary", requested_level: jp ? lessons.japanese[i].level : undefined,
    earned_points: i, possible_points: 1,
  }));
  const first = sessions[0].session_id;
  const second = sessions[1].session_id;
  const matches = !args.requested_level || args.requested_level === "N3";
  const vocabulary = !args.skill || args.skill === "vocabulary";
  const reading = !args.skill || args.skill === "reading";
  switch (op) {
    case "study.due": case "study.plan": return { items: queue, limit: 100 };
    case "study.detail": return { item: items.find(t => t.item_id === args.item) };
    case "study.lists": return { lists: !args.kind || args.kind === "vocab" ? [list] : [], limit: 100 };
    case "study.list": return { list, limit: 200, items: [items[0], items[2]].map((t, i) => ({
      entry_key: t.item_id, item_id: t.item_id, source_word: t.title, priority: i + 1,
    })) };
    case "study.history": return { items: sessions, more: false, total: 2, limit: 20 };
    case "study.sessions": {
      const i = args.session === first ? 0 : 1;
      const t = items[i];
      return { ...sessions[i], questions: [{ question_key: "q1", position: 1,
        prompt: i ? (jp ? "漢字が読める（　）。" : "I'll ___ on your request.") : "寫出詞義 · " + t.title,
        expected_answer: i ? (jp ? "ようになった" : "follow up") : t.meaning_tc,
        answer: i ? (jp ? "ようになった" : "follow up") : "預習", answer_result: i ? "correct" : "wrong",
        awarded_points: i, max_points: 1, targets: [{ target_key: "word", item_id: t.item_id }] }] };
    }
    case "study.summary": return { summary: {
      items: items.length, items_by_kind: jp ? { vocab: 4, grammar: 4 } : { vocab: 4, grammar: 2, phrase: 2 },
      manual_labels: { uncertain: 1 }, attempts: 0, practice_sessions: 2,
      ...(jp ? { practice_responses: 2, effective_practice_evidence: 2, study_lists: 1, unresolved_targets: 0, superseded_sessions: 0 } : { due_reviews: 2 }),
    } };
    case "study.context": return {
      active_weaknesses: matches ? [{ title: "詞義辨認", skill_key: "vocabulary", trend: "insufficient_data",
        last_seen_at: date, weakness_count: 1, strength_count: 0,
        examples: [{ session_id: first, question_key: "q1", diagnosis_code: "meaning", occurred_at: date }] }] : [],
      recent_diagnoses: matches ? [{ code: "meaning", skill_key: "vocabulary", polarity: "weakness", count: 1, planning_count: 1, last_seen_at: date }] : [],
      recent_practice: sessions.filter(s => !args.requested_level || args.requested_level === s.requested_level),
      recommended_targets: queue.filter(t => !args.requested_level || ("jlpt_level" in t && t.jlpt_level === args.requested_level)),
    };
    case "study.coaching": return {
      window_sessions: 60, truncated: false, possible_duplicates: [], candidate_count: vocabulary ? 1 : 0,
      by_skill: { ...(vocabulary && { vocabulary: { sessions: 1, wrong: 1 } }), ...(reading && { reading: { sessions: 1, correct: 1 } }) },
      recent: sessions.filter(s => !args.skill || s.practice_type === args.skill).map(s => ({ ...s, skill: s.practice_type })),
      review_candidates: vocabulary ? [{ skill: "vocabulary", focus: "review", correct: 0, wrong: 1, partial: 0,
        action: "retest_in_new_context", evidence: [{ session_id: first, question_key: "q1", completed_at: date, result: "wrong" }] }] : [],
    };
    case "study.ielts": {
      const include = reading && (!args.module || args.module === "academic") &&
        (!args.date_from || Date.parse(earlier) >= Date.parse(args.date_from)) && (!args.date_to || Date.parse(earlier) < Date.parse(args.date_to));
      return { count: Number(include), has_more: false, groups: include ? [{
        dimensions: { skill: "reading", module: "academic", scope: "單題", estimated: true, source_kind: "虛構示例", completeness: "partial" },
        sample_count: 1, scored_count: 0, trend_status: "insufficient_evidence", score_delta: null,
        history: [{ session_id: second, assessment_id: "demo-reading", completed_at: earlier, score: null, metrics: { raw_score: 1, max_raw_score: 1 } }],
      }] : [] };
    }
    default: throw Error("INVALID");
  }
}

export const preview = {
  call: (async (op: string, args: Record<string, string>) => example(op, args)) as Read,
  run: async (task: () => Promise<void>) => task(),
  error: "", busy: false,
};
