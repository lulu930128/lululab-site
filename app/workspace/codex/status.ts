export type ProgressEvent = { seq: number; at: string | null; type: string; item?: string };
export const active = (status?: string) => ["queued", "preparing", "running", "awaiting_approval"].includes(status ?? "");
