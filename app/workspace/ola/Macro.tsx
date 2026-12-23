import { groups, type Indicator, type Release, type Observation } from "./contracts";
import { useRead, useRoute, More, Pending } from "./client";
import { Tabs, Options, label, time, status, Health, LinkOut } from "./common";

function basis(i: Indicator) {
  return (
    i.display_semantics?.basis_label ||
    [
      label({ yoy: "年增", mom: "月增", index: "指數" }, i.transformation),
      label({ SA: "季調", NSA: "未季調" }, i.seasonal_adjustment),
      i.index_base,
    ]
      .filter(Boolean)
      .join(" · ")
  );
}
function value(v: number | undefined, i: Indicator) {
  return v == null
    ? "未取得"
    : String(v) + (i.display_semantics?.value_suffix ?? (i.unit === "percent" ? "%" : ""));
}
function scheduled(r: Release) {
  return r.scheduled_date
    ? r.scheduled_date + "（僅日期）"
    : time(r.scheduled_at) +
        (r.scheduled_semantics === "regular_meeting_1400_eastern_policy" ? "（例會標準時間）" : "");
}
function Calendar({ group }: { group: string }) {
  const read = useRead<Release[]>("calendar", { group, limit: 30 }),
    { go } = useRoute();
  const upcoming = read.data
    ?.filter((r) => r.status === "scheduled")
    .sort((a, b) =>
      (a.scheduled_at || a.scheduled_date || "").localeCompare(b.scheduled_at || b.scheduled_date || ""),
    )[0];
  return (
    <section>
      {upcoming && (
        <button className="nextRelease" onClick={() => go({ release: upcoming.id })}>
          下次預定發布 · {upcoming.reference_period}
          <b>{scheduled(upcoming)}</b>
        </button>
      )}
      <h2>發布日曆</h2>
      <small>前 7 天至未來 30 天 · 台北</small>
      {read.data?.map((r) => (
        <article key={r.id}>
          <button className="text" onClick={() => go({ release: r.id })}>
            {r.reference_period} · {r.release_group.toUpperCase()} {r.release_stage_label}
          </button>
          <p>{scheduled(r)}</p>
          <small>
            {status(r.status)} · {status(r.acquisition_status)}
          </small>
        </article>
      ))}
      {!read.data?.length && read.result && <p>此期間尚無日曆</p>}
      <More read={read} label="更多發布" />
    </section>
  );
}
function History({ items }: { items: Indicator[] }) {
  const { p, go } = useRoute(),
    id = items.find((x) => x.id === p.indicator)?.id || items[0]?.id;
  const read = useRead<Observation[]>(
    "observations",
    id ? { indicator_id: id, history: p.history === "true", limit: 30 } : null,
  );
  return (
    <section>
      <h2>歷史觀測</h2>
      <div className="tools">
        <Options
          title="指標"
          value={id}
          onChange={(indicator) => go({ indicator })}
          items={Object.fromEntries(items.map((i) => [i.id, i.name + " · " + basis(i)]))}
        />
        <label>
          <input
            type="checkbox"
            checked={p.history === "true"}
            onChange={(e) => go({ history: String(e.target.checked) })}
          />
          包含本機修訂版本
        </label>
      </div>
      <small>本機觀測紀錄可能缺少初次發布版本。</small>
      <div className="table" tabIndex={0} role="region" aria-label="歷史觀測表">
        <table>
          <thead>
            <tr>
              {["期間", "數值", "口徑", "本機修訂", "取得時間", "來源"].map((v) => (
                <th key={v}>{v}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {read.data?.map((o, i) => (
              <tr key={i}>
                <td>{o.reference_period}</td>
                <td>{value(o.actual, o)}</td>
                <td>{basis(o)}</td>
                <td>{o.revision_number ?? "—"}</td>
                <td>{time(o.fetched_at)}</td>
                <td>
                  <LinkOut url={o.source_url} official />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {read.data?.length === 0 && <p>尚無觀測值</p>}
      <More read={read} label="更多歷史" />
    </section>
  );
}
function Current({ group }: { group: string }) {
  const { p, go } = useRoute();
  const defs = useRead<Indicator[]>("indicators", { group });
  const expected = defs.result?.coverage?.groups?.find((g) => g.group === group);
  const id = p.release || expected?.expected_release_id;
  const read = useRead<Release>("release", id ? { id } : null);
  const r = read.data?.release_group === group ? read.data : undefined;
  const d = r?.policy_decision;
  const state = r ? read.result : defs.result;
  return (
    <>
      <section className="surface-paper">
        <h2>
          {p.release ? "指定發布" : "本期發布"}　{r?.reference_period || expected?.expected_reference_period}{" "}
          {r?.release_stage_label}
        </h2>
        {p.release && <button onClick={() => go({ release: "" })}>回本期</button>}
        <Pending read={defs} />
        <Pending read={read} />
        {read.data && !r && <em>發布與指標群組不符</em>}
        <Health result={state} />
        <small>讀取時間 {time(state?.generated_at)}</small>
        {r ? (
          <>
            <p>
              {status(r.acquisition_status)} ·{" "}
              {r.official_publication_date
                ? "官方發布日期 " + r.official_publication_date + "（未提供時分）"
                : "預定 " + scheduled(r)}{" "}
              · 首次取得 {time(r.first_observed_at)}
              {r.provider_published_at && " · 官方發布 " + time(r.provider_published_at)}{" "}
              {r.effective_at && " · 生效 " + time(r.effective_at)}　<LinkOut url={r.release_url} official />
            </p>
            {d && (
              <strong>
                {d.discount_rate != null
                  ? "重貼現率 " +
                    d.discount_rate +
                    "% · 擔保放款融通 " +
                    (d.secured_rate ?? "—") +
                    "% · 短期融通 " +
                    (d.short_rate ?? "—") +
                    "%"
                  : label({ hold: "維持利率", cut: "降息", hike: "升息" }, d.decision_type) +
                    " · 目標區間 " +
                    (d.target_lower ?? "—") +
                    "% – " +
                    (d.target_upper ?? "—") +
                    "% · 生效日期 " +
                    (d.effective_date || "未提供")}
              </strong>
            )}
            <div className="tools">
              {r.artifacts?.map((a, i) => (
                <LinkOut key={i} url={a.source_url} official>
                  {label(
                    {
                      statement: "決議聲明",
                      implementation_note: "執行說明",
                      minutes: "會議紀錄",
                      sep: "經濟預測",
                      dot_plot: "利率點陣圖",
                      press_conference: "記者會資料",
                    },
                    a.artifact_type,
                  )}
                </LinkOut>
              ))}
            </div>
          </>
        ) : (
          !id && defs.result && <p>尚未取得預期發布，不推測本期數值。</p>
        )}
        {r?.observations?.length ? (
          <div className="readings">
            {r.observations.slice(0, 3).map((o) => (
              <div key={o.indicator_id}>
                <small>
                  {defs.data?.find((i) => i.id === o.indicator_id)?.name || o.name} · {basis(o)}
                </small>
                <strong>{value(o.actual, o)}</strong>
                <small>
                  統計期 {o.reference_period} · 取得 {time(o.fetched_at)}
                </small>
              </div>
            ))}
          </div>
        ) : null}
        <div className="table" tabIndex={0} role="region" aria-label="本期數值">
          <table>
            <thead>
              <tr>
                {["指標與口徑", "實際值", "前值", "修訂前值", "版本"].map((v) => (
                  <th key={v}>{v}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {defs.data?.map((i) => {
                const o = r?.observations?.find((o) => o.indicator_id === i.id);
                return (
                  <tr key={i.id}>
                    <td>
                      {i.name}
                      <br />
                      <small>
                        {o?.reference_period} {basis(o || i)}
                      </small>
                    </td>
                    <td>
                      <b>{value(o?.actual, o || i)}</b>
                    </td>
                    <td>{value(o?.previous, o || i)}</td>
                    <td>{value(o?.revised_previous, o || i)}</td>
                    <td>{o?.revision_number ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      {defs.data?.length ? <History items={defs.data} /> : null}
      <section>
        <h2>官方來源</h2>
        {state?.coverage?.sources?.map((s) => (
          <p key={s.source_id}>
            {s.source_id} · {status(s.status)} · 最近成功 {time(s.last_success_at)}
          </p>
        ))}
      </section>
    </>
  );
}
export default function Macro() {
  const { p, go } = useRoute(),
    country = p.country || "US";
  const options = country === "US" ? groups.US : country === "TW" ? groups.TW : null;
  const group = options && Object.hasOwn(options, p.group) ? p.group : country === "TW" ? "tw_prices" : "cpi";
  return (
    <>
      <div className="filters">
        <h2>經濟日曆與指標</h2>
        <Tabs
          title="總經國家"
          value={country}
          items={{ US: "美國", TW: "台灣", JP: "日本" }}
          onChange={(country) => go({ view: "macro", country }, true)}
        />
        {options && (
          <Options
            title="系列"
            value={group}
            items={options}
            onChange={(group) => go({ view: "macro", country, group }, true)}
          />
        )}
      </div>
      {options ? (
        <div className="columns macro" key={group}>
          <div>
            <Current group={group} />
          </div>
          <aside>
            <Calendar group={group} />
          </aside>
        </div>
      ) : (
        <p>Pending · 尚未提供此國家的官方指標數據。</p>
      )}
    </>
  );
}
