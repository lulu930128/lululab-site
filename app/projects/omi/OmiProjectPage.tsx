import { researchImageNote } from "../../edition";
import Image from "next/image";
import Link from "next/link";
import {
  architectureLayers,
  dataTruthStates,
  evidenceSpine,
  productScope,
  productViews,
  releaseFacts,
  researchQuestions,
  sectionLinks,
  workflowSteps,
} from "./content";
import styles from "./omi.module.css";

const repositoryUrl = "https://github.com/lulu930128/open-market-intelligence";

function ArrowLeftIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none">
      <path d="M16 10H4m0 0 5-5m-5 5 5 5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none">
      <path d="M6 14 14 6m0 0H8m6 0v6" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function SectionHeading({
  index,
  eyebrow,
  title,
  description,
}: {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="grid gap-5 border-t border-[#cbd5dc] pt-6 md:grid-cols-[120px_minmax(0,1fr)] md:gap-8">
      <div className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#d94a48]">
        {index} / {eyebrow}
      </div>
      <div className="max-w-3xl">
        <h2 className="text-3xl font-semibold tracking-[-0.035em] text-[#101828] sm:text-4xl">
          {title}
        </h2>
        <p className="mt-4 max-w-2xl text-[15px] leading-7 text-[#5d6b7b] sm:text-base">
          {description}
        </p>
      </div>
    </div>
  );
}

function ScreenshotFrame({
  src,
  alt,
  eager = false,
  quiet = false,
}: {
  src: string;
  alt: string;
  eager?: boolean;
  quiet?: boolean;
}) {
  const productImage = (
    <Image
      src={src}
      alt={alt}
      width={2560}
      height={1440}
      sizes="(min-width: 1280px) 1120px, (min-width: 768px) 88vw, 100vw"
      loading={eager ? "eager" : undefined}
      className="h-auto w-full"
    />
  );

  if (quiet) {
    return (
      <div className="overflow-hidden rounded-[1.5rem] border border-[#e2deeb] bg-white shadow-[0_24px_70px_rgba(42,35,75,0.09)]">
        {productImage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-sm border border-[#bfcbd2] bg-white shadow-[0_24px_70px_rgba(16,24,40,0.09)]">
      <div className="flex h-8 items-center justify-between border-b border-[#e8e5f0] bg-[#f5f3f9] px-3">
        <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#687788]">
          OMI / PRODUCT EVIDENCE
        </span>
        <span className="flex gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-[#d94a48]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#98a6b3]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#168b67]" />
        </span>
      </div>
      {productImage}
    </div>
  );
}

export default function OmiProjectPage() {
  return (
    <main lang="zh-Hant" className={`${styles.page} min-h-screen overflow-x-clip`}>
      {researchImageNote && <p className="platform-frame">{researchImageNote}</p>}
      <a
        href="#project-content"
        className="fixed left-4 top-4 z-50 -translate-y-24 bg-[#101828] px-4 py-2 text-sm font-semibold text-white transition-transform focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-[#d94a48]"
      >
        跳至專案內容
      </a>

      <header className="border-b border-[#d9e1e6] bg-white/95">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#344054] transition-colors hover:text-[#d94a48] focus:outline-none focus:ring-2 focus:ring-[#d94a48] focus:ring-offset-4"
          >
            <ArrowLeftIcon />
            Projects
          </Link>
          <div className="hidden items-center gap-3 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#687788] sm:flex">
            <span>CASE FILE / 04</span>
            <span className="h-3 w-px bg-[#cbd5dc]" />
            <span>OMI 4.0</span>
          </div>
          <a
            href={repositoryUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 border border-[#cbd5dc] bg-white px-3 py-2 font-mono text-[10px] font-semibold tracking-[0.12em] text-[#344054] transition-colors hover:border-[#101828] hover:bg-[#101828] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#d94a48] focus:ring-offset-4"
          >
            Repository
            <ArrowUpRightIcon />
          </a>
        </div>
      </header>

      <section id="overview" className="border-b border-[#eceaf4] bg-transparent">
        <div
          className={`${styles.heroSequence} mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24`}
        >
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)] lg:items-end lg:gap-16">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d94a48]">
                OMI 4.0 / 歷史版本展示
              </p>
              <h1 className="mt-6 max-w-4xl text-[clamp(2.5rem,6.5vw,6.6rem)] font-semibold leading-[0.94] tracking-[-0.055em] text-[#101828]">
                Open Market Intelligence
              </h1>
            </div>

            <div className="pb-1 lg:pb-2">
              <p className="text-2xl font-semibold tracking-[-0.025em] text-[#101828] sm:text-3xl">
                Evidence before opinion.
              </p>
              <p className="mt-5 max-w-2xl text-base leading-7 text-[#4b5868] sm:text-lg sm:leading-8">
                OMI 是以台股為核心的市場情報與決策研究工作台。它把行情、技術結構、籌碼、基本面、跨市場與資料品質，整理成可檢查、可反駁、可追蹤的研究依據。
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#687788]">
                {["Local-first", "Taiwan-first", "Evidence-first"].map((item, index) => (
                  <span key={item} className="inline-flex items-center gap-3">
                    {index > 0 && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#c4bdcf]" />}
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-14 sm:mt-16">
            <ScreenshotFrame
              src="/images/Projects/omi-v4-dashboard-radar.png"
              alt="OMI 4.0 市場儀表板與 Radar 研究雷達完整畫面"
              eager
              quiet
            />
            <div className="mt-3 flex flex-col justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.13em] text-[#687788] sm:flex-row">
              <span>Fig. 01 — Market dashboard + Research Radar</span>
              <span>Product evidence / OMI 4.0 snapshot</span>
            </div>
          </div>

          <div className="mt-9 grid border-y border-[#ded9e8] lg:grid-cols-[1.2fr_repeat(3,minmax(0,0.8fr))]">
            <div className="py-6 lg:pr-8">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-[#d94a48]">
                Research contract
              </p>
              <p className="mt-2 max-w-sm text-sm leading-6 text-[#4b5868]">
                讓研究依據、資料限制與決策責任一起被看見。
              </p>
            </div>
            {[
              ["Position", "市場情報與決策研究工作台"],
              ["Decision owner", "使用者保留最終判斷"],
              ["System boundary", "研究與檢核，不執行下單"],
            ].map(([label, value]) => (
              <div key={label} className="border-t border-[#ded9e8] py-6 lg:border-l lg:border-t-0 lg:px-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.13em] text-[#7b8794]">{label}</p>
                <p className="mt-2 text-sm font-semibold leading-6 text-[#101828]">{value}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-[#7b8794]">
            所有市場資料、技術位階與 AI 摘要皆供研究與檢核，不構成投資建議。
          </p>
        </div>
      </section>

      <div id="project-content" className="mx-auto grid max-w-[1440px] gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-16 lg:px-12 lg:py-20">
        <aside className="min-w-0">
          <nav aria-label="OMI 專案章節" className="overflow-x-auto lg:sticky lg:top-28 lg:overflow-visible">
            <div className="flex min-w-max border-y border-[#cbd5dc] lg:min-w-0 lg:flex-col lg:border-y-0 lg:border-l">
              {sectionLinks.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className="border-r border-[#d9e1e6] px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#687788] transition-colors hover:bg-white hover:text-[#d94a48] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#d94a48] lg:border-b lg:border-r-0 lg:px-5 lg:py-4"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
        </aside>

        <div className="min-w-0 space-y-28 lg:space-y-36">
          <section id="questions" className="scroll-mt-8">
            <SectionHeading
              index="01"
              eyebrow="Research questions"
              title="從問題出發，不從指標出發。"
              description="OMI 的核心不是顯示更多數字，而是把每日研究真正需要回答的問題，連到可驗證的資料與明確的限制。"
            />
            <div className="mt-12 grid border-l border-t border-[#cbd5dc] sm:grid-cols-2">
              {researchQuestions.map((question) => (
                <article key={question.index} className="border-b border-r border-[#cbd5dc] bg-white p-6 sm:p-8">
                  <div className="flex items-start justify-between gap-5">
                    <span className="font-mono text-[11px] font-semibold text-[#d94a48]">Q{question.index}</span>
                    <span aria-hidden="true" className="mt-1 h-2 w-2 bg-[#101828]" />
                  </div>
                  <h3 className="mt-10 text-xl font-semibold tracking-[-0.025em] text-[#101828]">
                    {question.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-[#5d6b7b]">{question.description}</p>
                </article>
              ))}
            </div>
            <div className="mt-8 grid border border-[#cbd5dc] bg-[#101828] text-white sm:grid-cols-2 xl:grid-cols-4">
              {releaseFacts.map((fact) => (
                <div key={fact.label} className="border-b border-white/15 p-5 last:border-b-0 sm:border-r sm:[&:nth-child(2)]:border-r-0 sm:[&:nth-child(3)]:border-b-0 xl:border-b-0 xl:[&:nth-child(2)]:border-r xl:[&:last-child]:border-r-0">
                  <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/55">{fact.label}</p>
                  <p className="mt-2 font-mono text-sm font-semibold text-white">{fact.value}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-right font-mono text-[11px] uppercase tracking-[0.12em] text-[#7b8794]">
              4.0 release snapshot / bounded scope
            </p>
          </section>

          <section id="workbench" className="scroll-mt-8">
            <SectionHeading
              index="02"
              eyebrow="Product workbench"
              title="從市場掃描到決策問答"
              description="從市場掃描到單股研究，再到技術結構與決策問答，畫面切換不應該切斷證據脈絡。以下畫面記錄 OMI 4.0 的研究流程。"
            />
            <div className="mt-14 space-y-20">
              {productViews.map((view, index) => (
                <article key={view.number} className="grid items-start gap-7 xl:grid-cols-[minmax(260px,0.34fr)_minmax(0,1fr)] xl:gap-10">
                  <div className={index % 2 === 1 ? "xl:order-2" : ""}>
                    <div className="border-t-2 border-[#101828] pt-4">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.17em] text-[#d94a48]">
                        View {view.number} / {view.eyebrow}
                      </p>
                      <h3 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-[#101828]">{view.title}</h3>
                      <p className="mt-4 text-sm leading-7 text-[#5d6b7b]">{view.description}</p>
                      <p className="mt-6 border-l-2 border-[#168b67] pl-4 text-xs font-medium leading-5 text-[#344054]">
                        {view.note}
                      </p>
                    </div>
                  </div>
                  <div className={index % 2 === 1 ? "xl:order-1" : ""}>
                    <ScreenshotFrame src={view.image} alt={view.alt} />
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="evidence" className="scroll-mt-8">
            <SectionHeading
              index="03"
              eyebrow="Evidence spine"
              title="每個判斷，都要帶著自己的證據履歷。"
              description="Evidence Spine 不是一個裝飾性狀態列，而是跨 UI、API 與研究回答都必須保留的可信度骨架。"
            />
            <div className="mt-12 grid gap-8 xl:grid-cols-[minmax(0,0.9fr)_minmax(420px,1.1fr)] xl:items-start">
              <ol className={`${styles.evidenceRail} space-y-1`}>
                {evidenceSpine.map((item, index) => (
                  <li key={item.label} className="relative grid grid-cols-[28px_minmax(0,1fr)] gap-4 py-4">
                    <span className={`relative z-10 mt-1 h-2.5 w-2.5 border-2 border-[#f3f6f8] ${index === 4 ? "bg-[#d94a48]" : "bg-[#168b67]"}`} />
                    <div className="border-b border-[#d9e1e6] pb-5">
                      <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#d94a48]">{item.label}</p>
                      <h3 className="mt-2 text-base font-semibold text-[#101828]">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-[#5d6b7b]">{item.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <figure>
                <div className="overflow-hidden border border-[#bfcbd2] bg-white shadow-[0_20px_60px_rgba(16,24,40,0.08)]">
                  <Image
                    src="/images/Projects/omi/source-disclosure.png"
                    alt="OMI 資料來源與責任聲明介面"
                    width={1280}
                    height={720}
                    sizes="(min-width: 1280px) 560px, 100vw"
                    className="h-auto w-full"
                  />
                </div>
                <figcaption className="mt-3 flex flex-col justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#687788] sm:flex-row">
                  <span>Fig. 06 — Source registry + responsibility disclosure</span>
                  <span>Trust is a visible feature</span>
                </figcaption>
              </figure>
            </div>
          </section>

          <section id="workflow" className="scroll-mt-8">
            <SectionHeading
              index="04"
              eyebrow="Decision flow"
              title="資料到決策，是一條可以被審查的路徑。"
              description="系統不會先產生結論再補理由。它先確認資料可用性，必要時進行有界更新，再把來源、缺口與反證帶入決策契約。"
            />
            <ol className="mt-12 border-x border-t border-[#cbd5dc] bg-white">
              {workflowSteps.map((step, index) => (
                <li key={step.number} className="grid gap-3 border-b border-[#cbd5dc] px-5 py-5 sm:grid-cols-[52px_minmax(0,1fr)_220px] sm:items-center sm:px-7">
                  <span className="font-mono text-[10px] font-semibold text-[#d94a48]">{step.number}</span>
                  <span className="text-sm font-semibold text-[#101828]">{step.title}</span>
                  <span className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[#687788] sm:justify-end">
                    <span className={`h-1.5 w-1.5 ${index === workflowSteps.length - 1 ? "bg-[#d94a48]" : "bg-[#168b67]"}`} />
                    {step.detail}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section id="architecture" className="scroll-mt-8">
            <SectionHeading
              index="05"
              eyebrow="Architecture"
              title="介面可以很多個，市場事實只能有一個擁有者。"
              description="OMI 將 consumer、決策與市場服務、local data plane 清楚分層。前端負責可讀性與操作，不重新計算 freshness 或市場語意。"
            />
            <div className="mt-12 space-y-3">
              {architectureLayers.map((layer) => (
                <article key={layer.index} className="grid gap-5 border border-[#cbd5dc] bg-white p-6 md:grid-cols-[70px_minmax(0,0.85fr)_minmax(0,1.15fr)] md:items-center md:p-7">
                  <div className="font-mono text-3xl font-medium tracking-[-0.08em] text-[#c3ccd3]">{layer.index}</div>
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d94a48]">{layer.label}</p>
                    <h3 className="mt-2 text-lg font-semibold tracking-[-0.02em] text-[#101828]">{layer.title}</h3>
                    <p className="mt-2 text-xs leading-5 text-[#687788]">{layer.description}</p>
                  </div>
                  <ul className="flex flex-wrap gap-2 md:justify-end">
                    {layer.items.map((item) => (
                      <li key={item} className="border border-[#cbd5dc] bg-[#f7f9fa] px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.09em] text-[#344054]">
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <div className={`${styles.fineGrain} mt-5 border border-[#101828] bg-[#101828] p-6 text-white sm:p-8`}>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8cd9bd]">Trust boundary</p>
              <p className="mt-4 max-w-4xl text-lg font-medium leading-8">
                Backend owns market semantics, freshness, quality and the decision contract. Frontend and MCP remain thin, inspectable consumers.
              </p>
            </div>
          </section>

          <section id="data-truth" className="scroll-mt-8">
            <SectionHeading
              index="06"
              eyebrow="Data truth"
              title="不知道，就是不知道；缺資料不是零。"
              description="成熟的市場系統不只展示成功狀態。OMI 把延遲、過期、部分完成、缺失與 provisional／finalized 的差異，視為研究結果的一部分。"
            />
            <div className="mt-12 overflow-hidden border border-[#cbd5dc] bg-white">
              <div className="hidden grid-cols-[170px_180px_minmax(0,1fr)] border-b border-[#cbd5dc] bg-[#f5f3f9] px-6 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#687788] sm:grid">
                <span>State</span>
                <span>Display</span>
                <span>Research meaning</span>
              </div>
              {dataTruthStates.map((state, index) => (
                <div key={state.label} className="grid gap-2 border-b border-[#d9e1e6] px-5 py-5 last:border-b-0 sm:grid-cols-[170px_180px_minmax(0,1fr)] sm:items-center sm:px-6">
                  <span className="flex items-center gap-3 font-mono text-[10px] font-semibold tracking-[0.12em] text-[#344054]">
                    <span className={`h-2 w-2 ${index === 0 || index === 4 ? "bg-[#168b67]" : index === 5 ? "bg-[#101828]" : "bg-[#d94a48]"}`} />
                    {state.label}
                  </span>
                  <span className="text-sm font-semibold text-[#101828]">{state.title}</span>
                  <span className="text-sm leading-6 text-[#5d6b7b]">{state.meaning}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-[#cbd5dc] pt-8">
            <div className="grid gap-12 lg:grid-cols-2">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#168b67]">What OMI includes</p>
                <ul className="mt-6 space-y-4">
                  {productScope.includes.map((item) => (
                    <li key={item} className="grid grid-cols-[16px_minmax(0,1fr)] gap-3 text-sm leading-6 text-[#344054]">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 bg-[#168b67]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d94a48]">Explicit non-goals</p>
                <ul className="mt-6 space-y-4">
                  {productScope.excludes.map((item) => (
                    <li key={item} className="grid grid-cols-[16px_minmax(0,1fr)] gap-3 text-sm leading-6 text-[#344054]">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 border border-[#d94a48]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>

      <footer className="border-t border-[#cbd5dc] bg-white">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end lg:px-12">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d94a48]">Open Market Intelligence</p>
            <p className="mt-4 max-w-2xl text-2xl font-semibold tracking-[-0.035em] text-[#101828] sm:text-3xl">
              專業不是預測得像真的，而是每個判斷都能交代它從哪裡來、何時失效。
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 border border-[#cbd5dc] bg-white px-4 py-3 text-sm font-semibold text-[#344054] transition-colors hover:border-[#101828] focus:outline-none focus:ring-2 focus:ring-[#d94a48] focus:ring-offset-4"
            >
              <ArrowLeftIcon />
              返回 Projects
            </Link>
            <a
              href={repositoryUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#101828] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d94a48] focus:outline-none focus:ring-2 focus:ring-[#d94a48] focus:ring-offset-4"
            >
              查看原始碼
              <ArrowUpRightIcon />
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
