import type { Language, Lesson } from "./lessonExamples";
import type { Mode, Thread } from "./threadExamples";

export function ThreadImport(_props: { mode: Mode; load: (value: Thread) => void }) { return null; }
export function LessonImport(_props: { language: Language; catalog: boolean; load: (value: Lesson[]) => void }) { return null; }
