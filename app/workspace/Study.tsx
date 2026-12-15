"use client";

import { useState } from "react";
import { catalog, lessons, type Language, type Lesson } from "./lessonExamples";
import { LessonImport } from "./snapshotImport";
import { LocalView, useTabState } from "./local";

type Answer = { id: string; skill: string; correct: boolean; choice: string };
type Progress = { favorites: string[]; answers: Answer[] };

function Practice({ deck, onExit, recordAnswer }: {
  deck: Lesson[];
  onExit: () => void;
  recordAnswer: (answer: Answer) => void;
}) {
  const [position, setPosition] = useState(0);
  const [results, setResults] = useState<Answer[]>([]);
  const [skill, setSkill] = useState("詞義");
  const [show, setShow] = useState(false);
  const [round, setRound] = useState(deck);
  const item = round[position];
  const answered = results[position];
  const score = results.filter(result => result.correct).length;
  const reading = skill === "讀音";
  const answerFor = (entry: Lesson) => reading ? entry.reading : entry.meaning;

  function restart(items: Lesson[], nextSkill = skill) {
    setRound(items);
    setSkill(nextSkill);
    setResults([]);
    setShow(false);
    setPosition(0);
  }

  function grade(choice: string, correct: boolean) {
    if (answered) return;
    const result = { id: item.id, skill, correct, choice };
    setResults([...results, result]);
    recordAnswer(result);
  }

  if (!item) return (
    <section className="surface-porcelain quiz">
      <h2>本輪完成 · {score} / {round.length} 答對</h2>
      <p>只計入本機練習。</p>
      {results.map((answer, index) => <p key={answer.id}>{answer.correct ? "✓" : "需複習"}　{round[index].title}　{answerFor(round[index])}</p>)}
      <div className="tools">
        {score !== results.length && <button className="action" onClick={() => restart(round.filter((_, i) => !results[i].correct))}>重練錯題</button>}
        <button className="tool" onClick={() => restart(deck)}>再練一輪</button>
        <button className="tool" onClick={onExit}>回學習庫</button>
      </div>
    </section>
  );

  const solution = answerFor(item);
  const alternatives = [...new Set(deck.map(answerFor))].filter(v => v && v !== solution).slice(0, 3);
  alternatives.splice((position + item.title.length) % (alternatives.length + 1), 0, solution);
  return (
    <section className="surface-porcelain quiz">
      <div className="tools">
        <strong>第 {position + 1} / {round.length} 題</strong>
        <span>答對 {score}</span>
        {position === 0 && !answered && deck.every(entry => entry.reading) && (
          <select aria-label="練習項目" value={skill} onChange={event => restart(deck, event.target.value)}>
            <option>詞義</option><option>讀音</option>
          </select>
        )}
        <button className="tool push" onClick={onExit}>結束練習</button>
      </div>
      <progress max={round.length} value={results.length} />
      <p>請回想以下{item.kind}的{skill}</p>
      <h2 className="term">{item.title}</h2>
      {alternatives.length > 1 ? (
        <div className="choices">
          {alternatives.map(choice => (
            <button key={choice} className="tool" disabled={!!answered}
              data-result={answered && (choice === solution ? "correct" : choice === answered.choice ? "wrong" : "")}
              onClick={() => grade(choice, choice === solution)}>{choice}</button>
          ))}
        </div>
      ) : show ? (
        <div className="tools">
          <strong>{solution}</strong>
          <button className="tool" disabled={!!answered} onClick={() => grade("記得", true)}>記得</button>
          <button className="tool" disabled={!!answered} onClick={() => grade("再練習", false)}>再練習</button>
        </div>
      ) : <button className="action" onClick={() => setShow(true)}>顯示答案</button>}
      {answered && <div className="feedback surface-paper" role="status">
        <strong>{answered.correct ? "答對了" : "再複習一下"} · {solution}</strong>
        <p>{item.reading}　{item.meaning}</p>
        <p>{item.notes}</p>
        {item.examples.map((line, i) => <p key={i}>{line}</p>)}
        <button className="action" onClick={() => { setPosition(position + 1); setShow(false); }}>
          {position + 1 === round.length ? "查看結果" : "下一題 →"}
        </button>
      </div>}
    </section>
  );
}

const empty: Progress = { favorites: [], answers: [] };

function Library({ language, isCatalog }: { language: Language; isCatalog: boolean }) {
  const [imported, setImported] = useState<Lesson[] | null>(null);
  const [local, setLocal] = useState<Progress>(empty);
  const [stored, save, warning] = useTabState(language + (isCatalog ? "-reference" : ""), empty);
  const progress = imported ? local : stored;
  const update = imported ? setLocal : save;
  const entries = imported ?? (isCatalog ? catalog : lessons[language]);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [level, setLevel] = useState("");
  const [favorites, setFavorites] = useState(false);
  const [selected, setSelected] = useState("");
  const [deck, setDeck] = useState<Lesson[] | null>(null);
  const [mobileDetail, setMobileDetail] = useState(false);
  const search = query.trim().normalize("NFKC").toLowerCase();
  const matches = entries.filter(item => (!kind || item.kind === kind) && (!level || item.level === level)
    && (!favorites || progress.favorites.includes(item.id))
    && [item.title, item.reading, item.meaning, item.source, item.notes, ...item.examples]
      .join(" ").normalize("NFKC").toLowerCase().includes(search));
  const item = matches.find(entry => entry.id === selected) ?? matches[0];
  const star = item && progress.favorites.includes(item.id);
  const attempts = progress.answers.filter(a => a.id === item?.id);
  const available = matches.filter(entry => entry.meaning);
  const jp = language === "japanese";

  function reset() {
    setQuery(""); setKind(""); setLevel(""); setFavorites(false); setSelected(""); setMobileDetail(false);
  }
  function replaceSnapshot(data: Lesson[] | null) {
    setImported(data);
    setLocal(empty);
    reset();
  }

  if (deck) return (
    <Practice deck={deck} onExit={() => setDeck(null)}
      recordAnswer={result => update({ ...progress, answers: [...progress.answers, result] })} />
  );

  return (
    <>
      <div className="study-tools tools" data-detail={mobileDetail}>
        <input type="search" placeholder={isCatalog ? "搜尋詞條、英文定義或來源" : "搜尋教材、讀音、釋義或例句"} aria-label="搜尋教材" value={query} onChange={e => setQuery(e.target.value)} />
        <select aria-label="種類" value={kind} onChange={e => setKind(e.target.value)}>
          <option value="">{isCatalog ? "全部詞性" : "全部種類"}</option>
          {[...new Set(entries.map(row => row.kind))].map(k => <option key={k}>{k}</option>)}
        </select>
        <select aria-label="級別" value={level} onChange={e => setLevel(e.target.value)}>
          <option value="">全部級別</option>
          {[...new Set(entries.map(row => row.level).filter(Boolean))].sort().map(l => <option key={l}>{l}</option>)}
        </select>
        <button className="tool" aria-pressed={favorites} onClick={() => setFavorites(!favorites)}>★ 收藏 {progress.favorites.length}</button>
        {!isCatalog && <button className="action" disabled={!available.length} onClick={() => setDeck(available)}>開始練習 · {available.length}</button>}
      </div>
      <div className="source-line tools">
        <span>{imported ? "本機快照 · 離開此頁即清除" : "原創示例 · 級別供練習參考"}　{matches.length} / {entries.length} 筆</span>
        <span>{isCatalog ? "參考資料獨立於學習庫" : "本機作答 " + progress.answers.length + " 次"}</span>
        {imported && <button className="quiet" onClick={() => replaceSnapshot(null)}>返回示例</button>}
        <LessonImport language={language} catalog={isCatalog} load={replaceSnapshot} />
      </div>
      {warning && <p role="alert">{warning}</p>}
      {!item ? <div className="empty surface-paper"><p>沒有符合條件的項目</p><button className="tool" onClick={reset}>清除篩選</button></div> : (
        <div className="study-split" data-detail={mobileDetail}>
          <div className="surface-porcelain entry-list">
            {matches.map(entry => (
              <button key={entry.id} aria-pressed={entry.id === item.id} onClick={() => { setSelected(entry.id); setMobileDetail(true); }}>
                <span><strong>{entry.title}</strong><small>{entry.level}　{entry.kind}</small></span>
                <span>{entry.reading || entry.meaning || "查看詳情"} {progress.favorites.includes(entry.id) && "★"}</span>
              </button>
            ))}
          </div>
          <article className="surface-porcelain lesson" key={item.id}>
            <div className="tools">
              <button className="quiet back-list" onClick={() => setMobileDetail(false)}>← 清單</button>
              <span className="desk-label">{item.level}　{item.kind}</span>
              <button className="tool push" aria-pressed={star} onClick={() => {
                if (favorites && star) setMobileDetail(false);
                update({ ...progress,
                favorites: star ? progress.favorites.filter(id => id !== item.id) : [...progress.favorites, item.id] }); }}>
                {star ? "★ 已收藏" : "☆ 收藏"}
              </button>
            </div>
            <h2 className="term" lang={jp ? "ja" : "en"}>
              {jp && item.reading ? <ruby>{item.title}<rt>{item.reading}</rt></ruby> : item.title}
            </h2>
            {!jp && <p className="phonetic">{item.reading}</p>}
            <p className="meaning">{item.meaning || "此筆資料未提供定義，請載入詞條詳情。"}</p>
            {item.notes && <section><h3>{isCatalog ? "字形" : item.kind === "文法" ? "接續與用法" : "用法筆記"}</h3><p>{item.notes}</p></section>}
            {!!item.examples.length && <section className="surface-paper example">
              <h3>例句</h3>{item.examples.map((line, index) => <p key={index}>{line}</p>)}
            </section>}
            {isCatalog ? <section><h3>來源與版本</h3><p>{item.source}</p><small>{item.id}</small></section> : (
              <section className="tools">
                <button className="tool" disabled={!item.meaning} onClick={() => setDeck([item])}>單卡複習</button>
                <span>本機答對 {attempts.filter(a => a.correct).length} / {attempts.length} 次</span>
              </section>
            )}
          </article>
        </div>
      )}
    </>
  );
}

export default function Study({ language }: { language: Language }) {
  const [reference, setReference] = useState(false);
  return (
    <div className="study">
      <div className="desk-tabs">
        {language === "japanese" ? <strong>學習庫</strong> : <button aria-pressed={!reference} onClick={() => setReference(false)}>學習庫</button>}
        {language === "english" && <button aria-pressed={reference} onClick={() => setReference(true)}>Reference Catalog</button>}
      </div>
      <LocalView><Library language={language} isCatalog={reference} key={String(reference)} /></LocalView>
    </div>
  );
}
