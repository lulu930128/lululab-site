"use client";

import { useEffect, useRef, useState } from "react";
import { AreaSeries, CandlestickSeries, ColorType, createChart, HistogramSeries, LineSeries,
  type LogicalRange, type UTCTimestamp } from "lightweight-charts";
import type { Bar, Value } from "./client";

const toNumber = (v?: Value) => v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v);
export function fmt(v?: Value, plus = false) {
  const x = toNumber(v);
  return x === null ? "—" : (plus && x > 0 ? "+" : "") + x.toLocaleString("zh-TW", { maximumFractionDigits: 2 });
}
export function stamp(value?: string) {
  if (!value) return "—";
  if (value.length <= 10 || !Number.isFinite(Date.parse(value))) return value;
  return new Date(value).toLocaleString("sv-SE", { timeZone: "Asia/Taipei" }).slice(0, 19);
}

const palette = ["#ad6b24", "#3c75ab", "#905f99"];
const up = "#c34d48", down = "#138064";
const indicators = { volume: "成交量", rsi: "RSI", kd: "KD", macd: "MACD" } as const;
type Mode = keyof typeof indicators;
function lines(bars: Bar[], mode: "ma" | Mode) {
  if (mode === "volume") return [];
  return Array.from(new Set(bars.flatMap(b => Object.keys(b[mode] ?? {}))))
    .filter(s => !["rsv", "j9"].includes(s));
}
const axis = (v: number, minute: boolean) => new Date((v + 8 * 3600) * 1000).toISOString().slice(minute ? 11 : 2, minute ? 16 : 10);
export default function Chart({ bars, minute, unit }: { bars: Bar[]; minute: boolean; unit?: string }) {
  const [mode, choose] = useState<Mode>("volume");
  const [ma, toggle] = useState(true);
  const [cursor, move] = useState<number>();
  const host = useRef<HTMLDivElement>(null);
  const range = useRef<LogicalRange | null>(null);
  const reset = useRef<() => void>(() => {});
  useEffect(() => {
    if (!host.current || !bars.length) return;
    const chart = createChart(host.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: "#526961", fontSize: 11,
        panes: { separatorColor: "#dce5e1" }, attributionLogo: true },
      grid: { vertLines: { color: "#edf1ef" }, horzLines: { color: "#e8efeb" } },
      rightPriceScale: { borderVisible: false, minimumWidth: 58 },
      localization: { timeFormatter: (t: unknown) => axis(Number(t), minute) },
      timeScale: { borderColor: "#dfe7e4", timeVisible: minute, secondsVisible: false,
        tickMarkFormatter: (t: unknown) => axis(Number(t), minute), minBarSpacing: .65, rightOffset: 3 },
      handleScroll: { vertTouchDrag: false },
    });
    const rows = [...new Map(bars.filter(b => Number.isFinite(Date.parse(b.time))).map((b, index) =>
      [Math.floor(Date.parse(b.time) / 1000) as UTCTimestamp, { b, index }])).entries()].sort(([a],[b]) => a-b);
    const main = { upColor: up, downColor: down, wickUpColor: up, wickDownColor: down, borderVisible: false };
    if (minute) {
      const area = chart.addSeries(AreaSeries, { lineColor: "#337969", lineWidth: 2,
        topColor: "#6aa79366", bottomColor: "#c4e3d50c" });
      area.setData(rows.map(([time,{ b }]) => {
        const value = toNumber(b.price);
        return value === null ? { time } : { time, value };
      }));
    } else {
      const candles = chart.addSeries(CandlestickSeries, main);
      candles.setData(rows.map(([time,{ b }]) => {
        const [open, high, low, close] = [b.open,b.high,b.low,b.close].map(toNumber);
        return open === null || high === null || low === null || close === null ? { time } : { time, open, high, low, close };
      }));
    }
    function addLines(family: Exclude<Mode, "volume"> | "ma", pane: number) {
      lines(bars, family).forEach((field, i) => {
        const style = { priceLineVisible: false, lastValueVisible: false };
        const curve = field === "histogram" ? chart.addSeries(HistogramSeries, style, pane)
          : chart.addSeries(LineSeries, { ...style, color: palette[i % 3], lineWidth: 2, crosshairMarkerRadius: 2 }, pane);
        curve.setData(rows.map(([time,{ b }]) => {
          const value = toNumber(b[family]?.[field]);
          return value === null ? { time } : { time, value, ...(field === "histogram" ? { color: value >= 0 ? up : down } : {}) };
        }));
      });
    }
    if (!minute && ma) addLines("ma", 0);
    if (mode === "volume") {
      const volume = chart.addSeries(HistogramSeries, { priceFormat: { type: "volume" }, priceLineVisible: false, lastValueVisible: false }, 1);
      volume.setData(rows.map(([time,{ b }]) => {
        const value = toNumber(b.volume);
        const a = toNumber(b.open), c = toNumber(b.close);
        const color = a === null || c === null || a === c ? "#789b99" : c > a ? "#d98277" : "#50a38f";
        return value === null ? { time } : { time, value, color };
      }));
    } else addLines(mode, 1);
    chart.panes()[0].setStretchFactor(3);
    const scale = chart.timeScale();
    reset.current = () => scale.fitContent();
    if (range.current) scale.setVisibleLogicalRange(range.current);
    else scale.fitContent();
    chart.subscribeCrosshairMove(e => move(rows.find(([time]) => time === e.time)?.[1].index));
    return () => { range.current = scale.getVisibleLogicalRange(); chart.remove(); };
  }, [bars, ma, minute, mode]);
  const b = bars[cursor ?? -1] ?? bars.at(-1);
  function legend(family: Mode | "ma") {
    if (family === "volume") return null;
    const keys = lines(bars, family);
    return keys.length ? keys.map((id,i) => <span style={{color: palette[i%3]}} key={id}>{id.toUpperCase()} {fmt(b?.[family]?.[id])}</span>)
      : <span>{family.toUpperCase()} 無資料</span>;
  }
  return <>
    <div className="om-controls">
      {!minute && <button aria-pressed={ma} onClick={() => toggle(!ma)}>均線</button>}
      {(Object.keys(indicators) as Mode[]).filter(k => !minute || k === "volume").map(k =>
        <button key={k} aria-pressed={k===mode} onClick={() => choose(k)}>{indicators[k]}</button>)}
      <button onClick={() => reset.current()}>重設縮放</button>
    </div>
    <div className="om-legend">
      <span>{stamp(b?.time).slice(0,minute ? 16 : 10)}</span>
      {minute ? <b>成交 {fmt(b?.price)}</b> : <span>開 {fmt(b?.open)}　高 {fmt(b?.high)}　低 {fmt(b?.low)}　收 {fmt(b?.close)}</span>}
      <span>量 {fmt(b?.volume)} {b?.unit ?? unit} {b?.volume_status === "missing" && "缺值"}</span>
      {b?.finalization && <span>{b.finalization}</span>}{b?.synthetic && "合成點"}{b?.gap_reason}
      {!minute && ma && legend("ma")}{legend(mode)}
    </div>
    <div ref={host} className="om-canvas" role="img" aria-label={minute ? "分時成交價與成交量" : "互動 K 線及技術指標"} />
    {!bars.length && <p>此區間沒有可顯示的資料</p>}
  </>;
}
