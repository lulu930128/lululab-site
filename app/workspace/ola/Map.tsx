import { useEffect, useMemo, useState } from "react";
import type { FeatureCollection, Polygon, MultiPolygon } from "geojson";
import { domains, type Args, type Article } from "./contracts";
import { Row, Health, label, status, time } from "./common";
import { useRead, useRoute, Pending, More } from "./client";

const colours = { politics: "#6c9fbc", technology: "#928bba", finance: "#6da48b", hazards: "#dcad5e" };
function coordinates(r: Article) {
  const x = r.location?.longitude,
    y = r.location?.latitude;
  return x != null &&
    y != null &&
    Number.isFinite(x) &&
    Number.isFinite(y) &&
    Math.abs(x) <= 180 &&
    Math.abs(y) <= 90
    ? project([x, y])
    : null;
}
function shade(rows: Article[]) {
  if (!rows.length) return "#ceded7";
  if (rows.some((r) => ["critical", "high"].includes(r.event_severity || ""))) return "#ce7664";
  const count = (id: string) => rows.filter((x) => x.primary_domain === id).length;
  return label(colours, Object.keys(colours).sort((a, b) => count(b) - count(a) || a.localeCompare(b))[0]);
}
const project = ([lon, lat]: number[]) => [(lon + 180) * 3, (90 - lat) * 3];
function shape(g: Polygon | MultiPolygon) {
  const polygons = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  return polygons
    .flatMap((rings) =>
      rings.map(
        (ring) =>
          "M" +
          ring
            .map((p) =>
              project(p)
                .map((n) => n.toFixed(2))
                .join(","),
            )
            .join("L") +
          "Z",
      ),
    )
    .join(" ");
}
function World({ rows }: { rows: Article[] }) {
  const { go, p } = useRoute();
  const [zoom, expand] = useState(false);
  const [land, draw] = useState<{ code: string; name: string; path: string }[]>();
  const [error, fail] = useState(false);
  useEffect(() => {
    const ctl = new AbortController();
    fetch("/wine-atlas/world-countries-lite.geojson", { signal: ctl.signal })
      .then((r) => r.json())
      .then((d: FeatureCollection<Polygon | MultiPolygon>) => {
        draw(
          d.features.map((f) => ({
            code: f.properties?.["ISO3166-1-Alpha-2"],
            name: f.properties?.name,
            path: shape(f.geometry),
          })),
        );
      })
      .catch(() => {
        if (!ctl.signal.aborted) fail(true);
      });
    return () => ctl.abort();
  }, []);
  const countries = useMemo(() => {
    const map = new Map<string, Article[]>();
    for (const r of rows) {
      const code = r.location?.country_code?.toUpperCase();
      if (code && /^[A-Z]{2}$/.test(code)) map.set(code, [...(map.get(code) || []), r]);
    }
    return map;
  }, [rows]);
  const points = rows.flatMap((r, i) => {
    const xy = coordinates(r);
    return xy ? [{ r, i, xy }] : [];
  });
  function jump(i: number) {
    go({ selected: rows[i].id });
    const el = document.getElementById("ola-record-" + i);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "nearest" });
  }
  return (
    <>
      <button className="zoom" aria-pressed={zoom} onClick={() => expand(!zoom)}>
        {zoom ? "顯示全圖" : "放大地圖"}
      </button>
      <div className="ocean" data-zoom={zoom}>
        {error ? (
          <p role="alert">底圖無法讀取，事件清單仍可使用。</p>
        ) : !land ? (
          <p>讀取底圖…</p>
        ) : (
          <svg viewBox="0 0 1080 540" role="group" aria-label="全球事件分布">
            {land.map((f, i) => {
              const found = countries.get(f.code) || [];
              return (
                <path
                  key={i}
                  d={f.path}
                  fillRule="evenodd"
                  stroke="#fff"
                  strokeWidth=".6"
                  fill={shade(found)}
                >
                  <title>
                    {f.name} · {found.length} 則
                  </title>
                </path>
              );
            })}
            {points.map(({ xy: [x, y], r, i }, n) => (
              <g
                key={r.id}
                role="button"
                tabIndex={0}
                aria-label={"定位 " + r.title}
                onClick={() => jump(i)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    jump(i);
                  }
                }}
              >
                <title>{r.title}</title>
                <circle
                  cx={x}
                  cy={y}
                  r={r.event_severity === "critical" ? 8 : r.event_severity === "high" ? 6 : 4.5}
                  stroke="white"
                  strokeWidth="2"
                  fill={p.selected === r.id ? "#ca6928" : "#214e44"}
                  style={{ pointerEvents: "all" }}
                />
                {n < 8 &&
                  !points
                    .slice(0, n)
                    .some((p) => Math.abs(p.xy[0] - x) < 240 && Math.abs(p.xy[1] - y) < 32) && (
                    <text x={x > 850 ? x - 11 : x + 11} textAnchor={x > 850 ? "end" : "start"} y={y - 9}>
                      {r.title?.slice(0, 11)}…
                    </text>
                  )}
              </g>
            ))}
          </svg>
        )}
      </div>
      <div className="tools">
        {Object.entries({ ...colours, high: "#ce7664" }).map(([k, v]) => (
          <small key={k}>
            <b style={{ color: v }}>■</b> {k === "high" ? "高或重大" : label(domains, k)}
          </small>
        ))}
      </div>
      <p>
        {rows.length} 則事件 · {points.length} 個有效座標
      </p>
      <small>國家依主要事件領域著色，高等級優先。未定位事件仍保留在清單。</small>
    </>
  );
}
export default function MapPage({
  args,
  title,
  description,
}: {
  args: Args;
  title?: string;
  description?: string;
}) {
  const { go, p } = useRoute();
  const map = p.view === "map";
  const read = useRead<Article[]>("events", { ...args, limit: 18 }, map ? 200 : 18);
  const rows = read.data?.slice(0, 1000) || [];
  const more = read.more;
  const index = rows.findIndex((row) => row.id === p.selected);
  useEffect(() => {
    if (index < 0 || !p.selected) return;
    const selected = document.querySelector<HTMLElement>(".scroll [data-selected=true]");
    if (!map) selected?.scrollIntoView({ block: "nearest" });
  }, [index, map, p.selected]);
  useEffect(() => {
    if (map && more && !read.loading && !read.error && !read.stopped && rows.length < 1000) {
      const t = setTimeout(more, 60);
      return () => clearTimeout(t);
    }
  }, [map, more, read.loading, read.error, read.stopped, rows.length]);
  if (!map)
    return (
      <section>
        <h2>{title ? title + "觀察" : "事件清單"}</h2>
        <p>{description}</p>
        <Health result={read.result} />
        {rows.map((x, i) => (
          <div key={x.id} data-selected={x.id === p.selected} onClickCapture={() => go({ selected: x.id })}>
            <Row item={x} lead={!i} />
          </div>
        ))}
        {!rows.length && read.result && <p>尚無符合條件的事件</p>}
        <More read={read} capped={rows.length >= 1000} label="載入較早事件" />
      </section>
    );
  return (
    <div className="columns map">
      <section>
        <h2>事件分布</h2>
        <Health result={read.result} />
        <World rows={rows} />
        <div className="tools">
          <small>已讀 {read.result?.pagesRead ?? 0} 頁</small>
          <Pending read={read} />
          {read.loading && <button onClick={read.pause}>停止讀取</button>}
          {read.stopped && <button onClick={read.retry}>繼續讀取</button>}
          {rows.length >= 1000 && more && <em>僅顯示前 1,000 筆</em>}
        </div>
      </section>
      <aside>
        <section>
          <h2>事件清單</h2>
          {!rows.length && read.result && <p>此範圍暫無事件</p>}
          {rows.map((r, i) => (
            <button
              key={r.id}
              className="signal"
              data-selected={r.id === p.selected}
              data-anchor={r.id}
              id={"ola-record-" + i}
              onClick={() => {
                go({ selected: r.id });
                go({ detail: "event", id: r.id });
              }}
            >
              <small>
                {label(domains, r.primary_domain)} · {status(r.event_severity)} · {r.location?.label}{" "}
                {coordinates(r) ? "已定位" : "無座標"}
              </small>
              {r.title}
              <small>
                {time(r.last_updated_at || r.occurred_at, true)} ·{" "}
                {r.representative_source || r.representative_publisher}
              </small>
            </button>
          ))}
        </section>
      </aside>
    </div>
  );
}
