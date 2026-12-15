import type { ReactNode } from "react";
import { response } from "./lessons";
import type { StudyCoaching, StudyContext, StudyIelts, StudyRecord, StudySession, StudySummary, StudyTarget } from "./studyTypes";

const names: Record<string, string> = {
  vocab: "單字", vocabulary: "詞彙", grammar: "文法", phrase: "片語", question: "題目",
  reading: "閱讀", writing: "寫作", listening: "聽力", speaking: "口說", mixed: "綜合",
  academic: "學術組", general_training: "一般訓練組", not_applicable: "不分組",
  correct: "答對", wrong: "答錯", partial: "部分正確", void: "作廢", unscored: "未評分",
  valid: "有效", skipped: "跳過", recall: "回想練習",
  known: "已掌握", unknown: "不熟", uncertain: "不確定", suspended: "暫停",
  weakness: "弱點", strength: "優勢", observation: "觀察", blocker: "阻礙",
  improving: "改善", worsening: "惡化", stable: "持平", insufficient_data: "趨勢資料不足",
  recent_evidence: "近期作答", srs_due: "複習排程", manual_label: "手動標記",
  weak_priority: "弱點優先", manual_inbox: "手動加入", practice_evidence: "練習證據", unseen: "尚未練習",
  manual_unknown_and_due: "標記不熟，已到期", manual_uncertain_and_due: "標記不確定，已到期",
  scheduled_review_due: "排程到期", new_item_due: "新教材到期",
};

export const label = (value?: string | null) => value ? Object.hasOwn(names, value) ? names[value] : value : "—";
const clock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
});
export const stamp = (s?: string | null) => s && Number.isFinite(Date.parse(s)) ? clock.format(new Date(s)) : "—";
export const join = (...values: (string | number | undefined | null)[]) =>
  values.filter(v => v != null && v !== "").join(" · ");

export function reasons(row: StudyTarget) {
  return row.reason ? label(row.reason) : row.planning_reasons?.map(r =>
    join(label(r.type), typeof r.value === "string" ? label(r.value) : r.value, r.is_current === false ? "已有較新紀錄" : "")
  ).join("、");
}

export type Links = {
  session: (id: string, key?: string) => void;
  item: (id: string) => void;
  busy: boolean;
};

function Counts({ values }: { values: Record<string, number | undefined | null> }) {
  return <dl className="study-counts">{Object.entries(values).map(([key, value]) =>
    <div key={key}><dt>{label(key)}</dt><dd>{value ?? "—"}</dd></div>)}</dl>;
}

export function Statistics({ data, jp }: { data: StudySummary; jp: boolean }) {
  return <>
    <h2>學習統計</h2>
    <Counts values={{ 教材: data.items, 練習場次: data.practice_sessions, 單次作答事件: data.attempts,
      ...(jp ? { 練習作答: data.practice_responses, 有效練習證據: data.effective_practice_evidence,
        待核對目標: data.unresolved_targets, 已替換場次: data.superseded_sessions, 清單: data.study_lists }
        : { 到期排程: data.due_reviews }) }} />
    <p>單次作答事件與整場練習分開統計。{!jp && "Reference Catalog 詞條不計入教材或成果。"}</p>
    <section><h3>教材種類</h3>{Object.keys(data.items_by_kind).length ? <Counts values={data.items_by_kind} /> : "尚無教材"}</section>
    <section><h3>手動標記</h3>{Object.keys(data.manual_labels).length ? <Counts values={data.manual_labels} /> : "尚無手動標記"}</section>
  </>;
}

export function score(row: StudyRecord) {
  return row.possible_points && row.earned_points != null ? row.earned_points + " / " + row.possible_points : "未提供分數";
}

export function Original({ data, focus, links }: { data: StudySession; focus?: string; links: Links }) {
  const selected = data.questions.some(q => q.question_key === focus);
  return <>
    <h2>{data.title || data.practice_type}</h2>
    <p>{join(stamp(data.completed_at), data.requested_level, label(data.practice_type), score(data))}</p>
    <small>練習編號 {data.session_id} · 來源 {data.source || "未提供"}</small>
    {!!data.unresolved_target_count && <p>尚有 {data.unresolved_target_count} 個目標待核對。</p>}
    {data.superseded_by && <button className="quiet" disabled={links.busy} onClick={() => links.session(data.superseded_by!)}>已由 {data.superseded_by} 替換</button>}
    {focus && !selected && <p role="alert">找不到指定的原題 {focus}，請核對這次練習。</p>}
    {!data.questions.length && <p>未提供題目。</p>}
    {data.questions.map(q => <details className="study-question" key={q.question_key}
      open={!selected || q.question_key === focus}>
      <summary>{join("第 " + q.position + " 題", q.question_key, label(q.answer_result), q.validity && label(q.validity))}</summary>
      <p className="study-prompt">{q.prompt ? response(q.prompt) : "未提供題幹"}</p>
      {q.choices != null && <p>{response(q.choices)}</p>}
      <dl>
        <dt>作答</dt><dd>{response(q.answer)}</dd>
        <dt>原題答案</dt><dd>{response(q.expected_answer)}</dd>
        <dt>得分</dt><dd>{q.awarded_points ?? "—"} / {q.max_points ?? "—"}</dd>
        {q.grading_rationale && <><dt>評語</dt><dd>{q.grading_rationale}</dd></>}
      </dl>
      {q.question_item_id && <button className="quiet" disabled={links.busy} onClick={() => links.item(q.question_item_id!)}>題庫原題 · {q.question_item_id}</button>}
      {q.targets.map(t => <p key={t.target_key}>{t.item_id && (t.resolution_status === undefined || t.resolution_status === "resolved")
        ? <button className="quiet" disabled={links.busy} onClick={() => links.item(t.item_id!)}>查看教材 · {t.item_id}</button>
        : <small>{join(t.target_key, t.resolution_status, "尚未連結教材")}</small>}</p>)}
    </details>)}
  </>;
}

function Evidence({ links, id, question, children }: { links: Links; id: string; question?: string; children: ReactNode }) {
  return <button disabled={links.busy} className="study-evidence" onClick={() => links.session(id, question)}>
    <span>{children}<small>{join(id, question)}</small></span><b>看原題 →</b>
  </button>;
}

export function Diagnosis({ data, links }: { data: StudyContext; links: Links }) {
  return <>
    <h2>弱點診斷</h2>
    <p>近一年納入計畫的技能，依學習需求排序。趨勢比較最近兩週與之前兩週。</p>
    {!data.active_weaknesses.length && <p>目前沒有符合條件的弱點證據，無法判定熟練度。</p>}
    {data.active_weaknesses.map(w => <section key={w.skill_key}>
      <h3>{join(w.title, label(w.trend))}</h3>
      <p>{w.skill_key} · 弱點 {w.weakness_count} 次 · 優勢 {w.strength_count} 次 · 最後觀察 {stamp(w.last_seen_at)}</p>
      {w.examples.map((e, i) => <Evidence key={i} id={e.session_id} question={e.question_key} links={links}>{join(e.diagnosis_code, stamp(e.occurred_at))}</Evidence>)}
    </section>)}
    <section><h3>近 90 天診斷</h3>
      {!data.recent_diagnoses.length && <p>尚無診斷紀錄。</p>}
      {data.recent_diagnoses.map((d, i) => <p className="study-line" key={i}>{join(label(d.polarity), d.code, d.skill_key)}
        <small>共 {d.count} 次 · 納入計畫 {d.planning_count} 次 · {stamp(d.last_seen_at)}</small></p>)}
    </section>
    <section><h3>近期練習</h3>{data.recent_practice.map(s => <Evidence links={links} key={s.session_id} id={s.session_id}>{join(stamp(s.completed_at), s.practice_type, s.requested_level, score(s))}</Evidence>)}
      {!data.recent_practice.length && "尚無練習紀錄"}</section>
    <section><h3>建議教材</h3>{data.recommended_targets.map(t =>
      <button className="study-evidence" key={t.item_id} disabled={links.busy} onClick={() => links.item(t.item_id)}>
        <span>{join(t.title, t.jlpt_level, reasons(t))}<small>{t.item_id}</small></span><b>看教材 →</b>
      </button>)}
      {!data.recommended_targets.length && "尚無建議教材"}</section>
  </>;
}

export function Coaching({ data, links, weak }: { data: StudyCoaching; links: Links; weak: boolean }) {
  const skills = Object.entries(data.by_skill ?? {});
  return <>
    <h2>{weak ? "弱點分析" : "技能進度"}</h2>
    <p>取最近 {data.window_sessions} 場再按技能篩選{data.truncated && "，較早紀錄未計入"}。作答次數不代表 CEFR 程度。</p>
    {!!data.possible_duplicates.length && <details><summary>疑似重複紀錄 {data.possible_duplicates.length} 筆，原庫已合併計算</summary>
      {data.possible_duplicates.map(d => <p key={d.session_id}>{d.session_id} → {d.represented_by}</p>)}</details>}
    {weak ? <>
      <p>顯示 {data.review_candidates?.length} / {data.candidate_count} 個複習候選。焦點與評語來自練習紀錄，錯題原因仍需核對。</p>
      {!data.review_candidates?.length && <p>目前沒有符合的錯題證據。</p>}
      {data.review_candidates?.map((c, i) => <section key={i}>
        <h3>{join(label(c.skill), c.focus || "未標註焦點")}</h3>
        <p>答錯 {c.wrong} · 部分正確 {c.partial} · 答對 {c.correct} · {c.action === "retest_in_new_context" ? "換情境重練" : "先核對原題"}</p>
        {c.evidence.map((e, n) => <Evidence key={n} id={e.session_id} question={e.question_key} links={links}>
          {join(stamp(e.completed_at), label(e.result), e.feedback)}
        </Evidence>)}
      </section>)}
    </> : <>
      {!skills.length && <p>尚無符合的技能紀錄。</p>}
      {skills.map(([key, s]) => <section key={key}><h3>{label(key)} · {s.sessions} 場</h3>
        <Counts values={{ correct: s.correct, partial: s.partial, wrong: s.wrong, unscored: s.unscored, void: s.void, 曾用提示: s.assisted }} />
      </section>)}
      <section><h3>近期練習</h3>{data.recent?.map(r => <Evidence key={r.session_id} id={r.session_id} links={links}>
        {join(stamp(r.completed_at), label(r.skill), r.title, r.target_level && "目標 " + r.target_level)}
      </Evidence>)}</section>
    </>}
  </>;
}

export function Ielts({ data, links }: { data: StudyIelts; links: Links }) {
  return <>
    <h2>IELTS 紀錄 · {data.count} 筆</h2>
    <p>依來源、題型與評分條件分組。分數變化僅供對照，不推估總分。</p>
    {data.has_more && <p role="status">尚有較早紀錄，請縮小日期或技能範圍。</p>}
    {!data.groups.length && <p>這個範圍尚無 IELTS 紀錄。</p>}
    {data.groups.map(({ dimensions: d, history, sample_count, scored_count, trend_status, score_delta }, i) =>
      <section key={i}>
        <h3>{join(label(d.skill), label(d.module), d.task_type, d.scope, d.estimated ? "估計分數" : "原紀錄分數")}</h3>
        <p>{sample_count} 筆 · 已評分 {scored_count} 筆 · {trend_status === "descriptive_only" && score_delta != null ? "首末分差 " + score_delta : "趨勢資料不足"}</p>
        <small>來源 {join(d.source_kind, d.source_ref, d.completeness, d.assessor, d.scoring_method, d.rubric_version, d.grading_policy_version) || "未提供"}</small>
        {history.map(h => <Evidence key={h.session_id + "/" + h.assessment_id} id={h.session_id} links={links}>
          {join(stamp(h.completed_at), h.score == null ? "未評分" : "分數 " + h.score,
            h.metrics.raw_score != null ? "原始分 " + h.metrics.raw_score + " / " + (h.metrics.max_raw_score ?? "—") : "",
            h.metrics.word_count != null ? h.metrics.word_count + " 字" : "",
            h.metrics.duration_seconds != null ? h.metrics.duration_seconds + " 秒" : "", h.assessment_id)}
          <small>{Object.entries(h.rubric ?? {}).map(([k,v]) => k + " " + (v ?? "—")).join(" · ")}</small>
        </Evidence>)}
      </section>)}
  </>;
}
