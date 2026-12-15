const symbols: Record<string, string> = {
  overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  japanese: "M3 6h13M9 3C7 10 7 16 11 20M16 9C12 19 3 23 3 16c0-6 17-10 18-2q1 5-5 7",
  english: "M3 20 9 4l6 16M5 15h8M21 12q-6-2-6 4t6 2M21 12v8",
  omi: "M3 3v18h18M6 15l5-6 4 3 6-8M16 4h5v5",
  ola: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18M12 3q-8 9 0 18 8-9 0-18Z",
  codex: "M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18",
  ai: "M10 3Q9 11 2 12q7 1 8 9 1-8 8-9-7-1-8-9ZM19 2v6m-3-3h6",
};

export default function ModuleIcon({ id }: { id: string }) {
  return (
    <svg className="module-icon" data-module={id} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={symbols[id]} />
    </svg>
  );
}
