import { DeskNote } from "./Connection";
import Link from "next/link";
import ModuleIcon from "./ModuleIcon";
import { groups, modules } from "./modules";

function Coast() {
  return <svg className="desk-coast" viewBox="0 0 900 260" fill="none" aria-hidden="true">
    <circle cx="566" cy="119" r="74" fill="#ffdfa2"/>
    <path stroke="#fff4d8" strokeWidth="2" d="M320 90h193m-90 8h120m-75 6h64m89-26h88m-65-5h96"/>
    <path fill="#98bab3" d="M0 187 186 76l43 28 41-12 111 49 46-18 97 38 58-19 37 6 114-50 46 14 121-50v140H0Z"/>
    <path fill="#598e89" d="M0 190 163 85l112 56 55-16 117 45 110 13 103-54 23 5 100-22 117-33v121H0Z"/>
    <path fill="#bad3c7" d="M0 179h900v81H0z"/>
    <path fill="#ffebbf" d="M481 179h164l-56 5 37 3-72 6 43 2-16 4 41 3-85 6 32 3-73 6 40-8-20-4 36-6-48-5 60-5-29-4z"/>
    <path stroke="#fdf9dc" strokeWidth="2" d="M301 196h95m27-6h47m14 48h56m-125-16h83m127-19h47m-317 3h89"/>
    <path fill="#32655f" d="M0 111 120 80l125 61 45-4 105 35 85 12H0z"/>
    <path fill="#154542" d="m0 120 119 14 72 32 51 3 81 33 94 8-131 11 126 39H0zM900 119l-54 24-57 13-41 14-61 5-31 22-52 16 85 7-19 13-93 27h323Z"/>
    <g fill="#113937">
      {[773,789,811,825,834,851,877,893,265,242,231,217,191,181,160,145,127].map((x,i) =>
        <path key={x} transform={`translate(${x} ${x>700?178-(x-773)*.29:207-(265-x)*.3}) scale(${.5+(i*7%11)/15})`} d="M0-74-10-39-5-41-15-20-8-23-19 0H19L8-23 15-20 5-41 10-39Z"/>)}
    </g>
    <g transform="translate(717 61)">
      <path fill="#fff2ce" d="M-9 33h18l10 83h-38zM-10 9h20v19h-20z"/>
      <path fill="#c1bda6" d="M3 33h6l10 83H4z"/>
      <path fill="#d36e46" d="M-12 57h24l2 17h-28zM-15 10 0-2l15 12Z"/>
      <path stroke="#1d4746" strokeWidth="3" d="M0-1v-9M-16 31h32M-9 11v16m18-16v16M0 44v6m0 39v6m0 9v12"/>
      <path stroke="#1d4746" d="M-15 29v-7h30v7"/>
      <path fill="#ffb047" d="M-5 13H5v9H-5z"/>
      <path fill="#ffefcd" d="M14 96h32v19H14z"/>
      <path fill="#c66944" d="M10 98 19 86h23l8 12Z"/>
      <path stroke="#163d3b" strokeWidth="5" d="M26 102v12m10-12v6"/>
    </g>
    <path stroke="#28514f" strokeWidth="2" d="M409 60q10-2 15 6 3-8 14-9m14-18q7 0 10 5 4-7 12-6m135 73q6 0 10 5 2-6 9-6"/>
  </svg>;
}

export default function WorkspacePage() {
  return (
    <div className="desk-overview desk-home">
      <header className="desk-horizon">
        <Coast />
        <div><p>LULULAB　/　WORKSPACE</p><h2>我的工作台</h2></div>
      </header>
      <div className="launch-grid">
        {groups.map(({ label, name, ids }) => (
          <section key={name} data-section={name}>
            <h2>{label}<span>{name}</span></h2>
            {ids.map(id => (
              <Link key={id} className="launcher" href={"/workspace/" + id}>
                <ModuleIcon id={id} />
                <div><strong>{modules[id].title}</strong><p>{modules[id].action}</p></div>
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5"/></svg>
              </Link>
            ))}
          </section>
        ))}
      </div>
      <DeskNote />
    </div>
  );
}
