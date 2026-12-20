// Decorative masthead. It never represents the location or subject of a report.
export function NewsHorizon() {
  return (
    <svg viewBox="0 0 520 320" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ola-water" x2="0" y2="1">
          <stop stopColor="#8ab0c1" />
          <stop offset="1" stopColor="#ccdfdf" />
        </linearGradient>
        <linearGradient id="ola-light">
          <stop stopColor="#fff3cb" />
          <stop offset="1" stopColor="#ffc77e" />
        </linearGradient>
      </defs>
      <circle cx="280" cy="149" r="68" fill="url(#ola-light)" />
      <g stroke="#6898a8" opacity=".5">
        <path d="M231 20a225 225 0 0 1 213 187M176 12a270 270 0 0 0-100 167" strokeDasharray="2 5" />
        <path d="M117 189C165 62 327 7 525 41M120 133Q268 142 483 2" />
        <circle cx="241" cy="72" r="4" fill="#527e93" />
        <circle cx="427" cy="36" r="3" fill="#527e93" />
      </g>
      <g stroke="#fffef3" strokeWidth="2" strokeLinecap="round">
        <path d="M162 127h82m-65 6h88m55 34h75m-56 6h77M269 102h90" />
      </g>
      <path d="m0 204 83-36 63 16 63-21 79 33 45-20 24 6 86-43 28 7 50-15v104H0Z" fill="#b2cccd" />
      <path d="m36 220 69-32 20 5 44-15 69 25 17-1 43 18 37-16 47-8 80-30 58-7v68H30Z" fill="#7ea8b4" />
      <path d="M0 219h520v102H0z" fill="url(#ola-water)" />
      <path d="M213 220h142l-59 5 34 4-63 5 41 4-85 7 44-6-27-4 45-6-23-3z" fill="#fff1c9" />
      <path d="M95 240h86m-57 11h118m84-19h48m-200 37h100m13-16h48m-64 26h42" stroke="#faf3d9" strokeWidth="2" />
      <path d="M523 192 469 180l-65 21-71 14-32 4h222ZM2 248l91-31 51 7 69 1-85-17-26-14L0 211z" fill="#507e91" />
      <path d="m523 218-91-3-39 24-63 11 33 6-104 19-54 20-94 27h412Z" fill="#325f76" />
      <path d="m521 241-53-6-36 16-38 5-99 41-57 6-33 18h318Z" fill="#234459" />
      <g fill="#23475a">
        {[458, 473, 492, 510].map((x, i) => (
          <path key={x} transform={"translate(" + x + " " + (235 - i * 2) + ") scale(" + (0.55 + i * .18) + ")"}
            d="M0-67l-10 29h5l-9 20h7l-10 21h34L7-18h7L5-38h5Z" />
        ))}
      </g>
      <g transform="translate(405 163)">
        <path d="m-21 60 17-60h10l16 60h-8L0 19l-13 41Z" fill="#263f51" />
        <path d="M-17 58 9 31m10 24L-8 31M-27 59h54" stroke="#263f51" strokeWidth="5" />
        <g transform="rotate(29)">
          <path d="M-56-26Q0 57 56-26Z" fill="#315973" />
          <path d="M-49-24Q0 45 49-24M-31-24Q0 42 31-24" stroke="#7395a5" strokeWidth="1.5" />
          <path d="m-42-25 42-43 42 43m-42 0v-43" stroke="#31516b" strokeWidth="2.5" />
          <path d="M-58-26H58" stroke="#203e50" strokeWidth="5" />
          <circle cy="-66" r="5" fill="#b36533" />
          <path d="M-15-80q15-15 30 0m-41-11q26-25 52 0" stroke="#356483" strokeWidth="2.7" strokeLinecap="round" />
        </g>
      </g>
      <path d="M241 151q7-2 13 5 3-8 12-10m-59 3q5-1 10 4 3-6 9-7" stroke="#446e7c" strokeWidth="2.2" />
    </svg>
  );
}
