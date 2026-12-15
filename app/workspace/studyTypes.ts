// Shared display types for Japanese and English study views.
export type StudyTarget = {
  item_id: string; title: string; kind: string;
  jlpt_level?: string | null; cefr_level?: string | null;
  reading?: string; ipa?: string; meaning_tc?: string;
  due_at?: string | null; interval_days?: number; last_review_at?: string | null;
  review_count?: number; repetitions?: number; reason?: string;
  planning_reasons?: { type: string; value?: string | number; is_current?: boolean }[];
};
export type StudyQueue = { items: StudyTarget[]; limit: number; as_of?: string };
export type StudySummary = {
  items: number; items_by_kind: Record<string, number>; manual_labels: Record<string, number>;
  attempts: number; practice_sessions: number; due_reviews?: number;
  practice_responses?: number; unresolved_targets?: number; superseded_sessions?: number;
  effective_practice_evidence?: number; study_lists?: number;
};
export type StudyListInfo = {
  list_id: string; title: string; kind: string; list_type: string;
  source_name: string; source_version: string; active_entries: number;
};
export type StudyLists = { lists: StudyListInfo[]; limit: number };
export type StudyList = {
  list: StudyListInfo; limit: number;
  items: { entry_key: string; item_id: string | null; source_word: string; source_level: string; priority: number }[];
};
export type StudySources = {
  sources: { source_id: string; display_name: string; release_version: string; license_id: string; entry_count: number }[];
};

export type StudyRecord = {
  session_id: string; title?: string; practice_type: string; completed_at: string;
  status?: string; requested_level?: string; source?: string | null;
  question_count?: number; earned_points?: number; possible_points?: number;
  unresolved_target_count?: number; superseded_by?: string | null;
};
export type StudyHistory = {
  items: StudyRecord[]; more: boolean; cursor?: string | null; total?: number; limit: number;
};
export type StudyQuestion = {
  question_key: string; position: number; question_item_id?: string | null;
  prompt?: string; choices?: unknown; expected_answer?: unknown; answer?: unknown;
  answer_result?: string; validity?: string; awarded_points?: number; max_points?: number;
  grading_rationale?: string;
  targets: { target_key: string; target_kind: string; item_id: string | null; resolution_status?: string }[];
};
export type StudySession = StudyRecord & { questions: StudyQuestion[] };
export type StudyContext = {
  active_weaknesses: {
    title: string; skill_key: string; trend: string; last_seen_at: string;
    weakness_count: number; strength_count: number; event_count: number; need_score: number;
    examples: { session_id: string; question_key: string; diagnosis_code: string; occurred_at: string }[];
  }[];
  recent_diagnoses: {
    code: string; skill_key: string | null; polarity: string; count: number;
    planning_count: number; last_seen_at: string;
  }[];
  recent_practice: StudyRecord[];
  recommended_targets: StudyTarget[];
};
export type StudyCoaching = {
  window_sessions: number; truncated: boolean; candidate_count: number;
  possible_duplicates: { session_id: string; represented_by: string }[];
  by_skill?: Record<string, {
    sessions: number; correct?: number; wrong?: number; partial?: number;
    void?: number; unscored?: number; assisted?: number;
  }>;
  recent?: { session_id: string; skill: string; title: string; completed_at: string; target_level: string | null }[];
  review_candidates?: {
    skill: string; focus: string | null; correct: number; wrong: number; partial: number; action: string;
    evidence: { session_id: string; question_key: string; result: string; completed_at: string; feedback: string }[];
  }[];
};
export type StudyIelts = {
  status: string; count: number; has_more: boolean;
  groups: {
    dimensions: {
      skill: string; module: string; scope: string; completeness: string;
      source_kind: string; source_ref: string; scoring_method: string; assessor: string;
      estimated: boolean; rubric_version: string; grading_policy_version: string;
      task_type: string | null; max_raw_score: number | null;
    };
    sample_count: number; scored_count: number; trend_status: string; score_delta: number | null;
    history: {
      session_id: string; assessment_id: string; completed_at: string; score: number | null;
      metrics: { raw_score: number | null; max_raw_score: number | null; word_count: number | null; duration_seconds: number | null };
      rubric: Record<string, number>;
    }[];
  }[];
};
