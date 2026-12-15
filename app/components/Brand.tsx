import Link from "next/link";

export default function Brand() {
  return (
    <Link className="platform-brand" href="/">
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="1.6" />
        <path d="M4 27 16 12l6 8 5-5 9 12M8 30h24M15 27l7-7" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="23" cy="10" r="2.5" fill="#c58c54" />
      </svg>
      LULULAB
    </Link>
  );
}
