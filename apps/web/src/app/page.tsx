import { ButtonLink } from "@the-besir/ui/button";

// 도입 상담 연락처 (mailto: 또는 폼 링크). 비어 있으면 상담 버튼을 숨긴다.
const CONTACT_HREF = "";

const problems = [
  { title: "흩어진 데이터", body: "POS · 배달 · 네이버 · 인스타 · 스레드 · 발주를 매번 엑셀로 취합" },
  { title: "매장마다 다른 마케팅", body: "플레이스 · 인스타 · 스레드 운영이 매장 재량에 맡겨짐" },
  { title: "쌓이는 리뷰와 댓글", body: "답글이 늦어지고, 부정 리뷰는 뒤늦게 발견" },
  { title: "끝없는 루틴 업무", body: "발주 확인 · 매출 마감 · 보고가 매일 반복" },
];

const coreFeatures = [
  {
    tag: "AUTO_01",
    title: "실시간 매출",
    body: "POS 연동으로 전 매장 매출을 10분마다 자동 수집. 일 · 월 · 연 매출, 시간대별 매출, 매장 · 메뉴 순위, 월말 예상까지.",
    points: ["매출 캘린더 · 전년 대비", "메뉴 판매 분석 · 주문률", "위험 매장 진단 알림"],
  },
  {
    tag: "AUTO_02",
    title: "마케팅 자동화",
    body: "게시물 초안을 만들고, 승인하면 예약 시간에 자동 게시. 매장 주변 지역 계정과 꾸준히 소통합니다.",
    points: ["네이버 플레이스 · 인스타 · 스레드", "매장별 계정 운영", "채널별 성과 분석"],
  },
  {
    tag: "AUTO_03",
    title: "자동 리뷰",
    body: "전 매장 리뷰를 모아 긍정 · 부정으로 나누고, 리뷰에 맞춘 사람 같은 답글 초안을 준비합니다.",
    points: ["부정 리뷰 우선 알림", "답글 초안 → 승인 → 자동 등록", "인스타 · 스레드 댓글 답글"],
  },
  {
    tag: "AUTO_04",
    title: "루틴 업무 자동화",
    body: "발주 현황, 매출 마감, 업무 보고처럼 매일 반복되는 일을 AI가 정해진 시간에 처리합니다.",
    points: ["발주 시스템 연동 · 미발주 매장", "매일 4번 자동 보고", "브랜드별 반복 업무 맞춤"],
  },
];

const moreFeatures = [
  { title: "상권 · 경쟁 분석", body: "지도에서 상권을 그리고 주변 경쟁점 · 영업지역 겹침 확인" },
  { title: "AI 상담", body: "법률 · 상표 · 가맹 분쟁 · 계약서 1차 검토 (최종 판단은 전문가)" },
  { title: "점주 앱", body: "PIN 로그인, 음성 발주, 정산 · 공지, 전자 동의서 서명" },
  { title: "AI 본사 오피스", body: "7개 팀 · AI 직원 24명이 업무를 하고 결재를 올립니다" },
];

const inputs = ["POS 매출", "발주 시스템", "네이버 플레이스", "인스타그램", "스레드", "카카오 채널"];

const outputs = [
  { title: "더비서 앱", body: "대표 · 본사 대시보드 + 음성 비서" },
  { title: "점주 앱", body: "매장별 발주 · 매출 · 정산" },
  { title: "AI 본사 오피스", body: "7개 팀 · AI 직원 24명" },
];

const stats = [
  { value: "8곳", label: "매장 연동", note: "7곳 POS 자동 수집" },
  { value: "10분", label: "수집 주기", note: "매출 · 리뷰 · SNS" },
  { value: "7,800+", label: "네이버 리뷰 수집", note: "자동 수집 · 답글 초안" },
  { value: "+114%", label: "본사 인스타 상호작용", note: "광고 없이, 전월 대비" },
];

const steps = [
  { title: "데모", body: "브랜드 이름으로 바로 시연" },
  { title: "파일럿", body: "일부 매장부터 먼저 연동" },
  { title: "전 매장 확대", body: "모든 매장 · 채널 연결" },
  { title: "맞춤 개발", body: "필요한 기능은 직접 만들어 반영" },
];

const faqs = [
  {
    q: "AI가 브랜드 이름으로 마음대로 글을 올리나요?",
    a: "아니요. AI는 초안을 만들고, 결정은 사람이 합니다. 브랜드 이름으로 나가는 게시물과 답글은 승인한 것만 게시됩니다.",
  },
  {
    q: "계정과 매출 데이터는 안전한가요?",
    a: "계정 비밀번호는 암호화해서 보관하고, POS 비밀번호는 서버에 두지 않습니다. 브랜드별로 권한을 분리합니다.",
  },
  {
    q: "우리 브랜드에 맞게 바꿀 수 있나요?",
    a: "같은 엔진에 브랜드 로고 · 메뉴 · 호출어만 바꿔 씁니다. 필요한 기능은 요청 → 설계 → 개발 → 반영 순서로 맞춤 개발합니다.",
  },
  {
    q: "AI 상담 답변을 그대로 믿어도 되나요?",
    a: "AI 상담은 1차 자문입니다. 답변 끝에 변호사 · 변리사 · 가맹거래사 확인을 안내하고, 최종 판단은 전문가가 합니다.",
  },
];

function SectionHeading({ eyebrow, title, body }: { eyebrow: string; title: string; body?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-bold tracking-widest text-brand">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {body && <p className="mt-4 text-lg text-muted text-pretty">{body}</p>}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-white/10 bg-night/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="#" className="text-lg font-extrabold text-white">
            더비서
          </a>
          <nav className="hidden gap-8 text-sm text-slate-300 md:flex">
            <a href="#features" className="hover:text-white">기능</a>
            <a href="#pilot" className="hover:text-white">실제 운영</a>
            <a href="#process" className="hover:text-white">도입 과정</a>
            <a href="#faq" className="hover:text-white">FAQ</a>
          </nav>
          {CONTACT_HREF && (
            <a href={CONTACT_HREF} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-night hover:bg-slate-200">
              도입 상담
            </a>
          )}
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden bg-night text-white">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_30%,rgba(37,99,235,0.35),transparent)]"
          />
          <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-32">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-slate-300">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                FRANCHISE AI ECOSYSTEM
              </p>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-balance sm:text-6xl">
                프랜차이즈 브랜드의
                <br />
                24시간 AI 비서, <span className="text-blue-400">더비서</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg text-slate-300 text-pretty">
                데이터로 성장하고, 반복 업무는 AI가 합니다. 전 매장 매출 · 마케팅 · 리뷰 · 발주를 한 화면에서.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                {CONTACT_HREF && <ButtonLink href={CONTACT_HREF}>도입 상담 받기</ButtonLink>}
                <ButtonLink href="#features" variant="secondary" className="border-white/20 bg-white/5 text-white hover:bg-white/10">
                  기능 살펴보기
                </ButtonLink>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>오늘의 브리핑</span>
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  AI CORE ONLINE
                </span>
              </div>
              <div className="mt-5 rounded-2xl bg-white/5 p-4">
                <p className="text-xs text-slate-400">대표님</p>
                <p className="mt-1 font-medium">&ldquo;어제 1등 매장 어디야?&rdquo;</p>
              </div>
              <div className="mt-3 rounded-2xl bg-brand/90 p-4">
                <p className="text-xs text-blue-100">더비서</p>
                <p className="mt-1 font-medium">어제 1등은 A점이에요. 저녁 매출이 지난주보다 늘었고, 부정 리뷰 1건은 답글 초안을 올려 두었어요.</p>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                {[
                  ["06:00", "매출 마감"],
                  ["07:30", "SNS 결재"],
                  ["22:00", "업무 마감"],
                ].map(([time, label]) => (
                  <div key={time} className="rounded-xl border border-white/10 p-3">
                    <p className="text-sm font-bold tabular-nums">{time}</p>
                    <p className="mt-1 text-xs text-slate-400">{label}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-right text-[11px] text-slate-500">예시 화면</p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
          <SectionHeading
            eyebrow="WHY"
            title="매장은 늘고, 본사 일손은 그대로"
            body="이 빈틈을 더비서가 24시간 메웁니다."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {problems.map((p) => (
              <div key={p.title} className="rounded-2xl border border-line p-6">
                <h3 className="font-bold">{p.title}</h3>
                <p className="mt-2 text-sm text-muted">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="features" className="scroll-mt-16 bg-subtle">
          <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
            <SectionHeading
              eyebrow="FEATURES"
              title="보고서를 주는 AI가 아니라, 매출을 올리는 AI"
              body="본사가 매일 하는 일을 네 가지로 묶어 자동화합니다."
            />
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              {coreFeatures.map((f) => (
                <article key={f.title} className="rounded-3xl border border-line bg-surface p-8">
                  <p className="text-xs font-bold tracking-widest text-brand">{f.tag}</p>
                  <h3 className="mt-3 text-2xl font-extrabold">{f.title}</h3>
                  <p className="mt-3 text-muted">{f.body}</p>
                  <ul className="mt-6 space-y-2 text-sm">
                    {f.points.map((pt) => (
                      <li key={pt} className="flex gap-2">
                        <span className="text-brand">✓</span>
                        {pt}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {moreFeatures.map((f) => (
                <div key={f.title} className="rounded-2xl border border-line bg-surface p-6">
                  <h3 className="font-bold">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
          <SectionHeading
            eyebrow="AI ECOSYSTEM"
            title="데이터가 모이고, AI가 배우고, 브랜드가 자랍니다"
            body="브랜드마다 이름만 바꿉니다. 같은 엔진에 로고 · 메뉴 · 호출어만 교체해 '우리 브랜드 AI'가 됩니다."
          />
          <div className="mt-12 grid items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
            <div className="grid grid-cols-2 gap-3">
              {inputs.map((i) => (
                <div key={i} className="rounded-xl border border-line px-4 py-3 text-sm font-medium">
                  {i}
                </div>
              ))}
            </div>
            <div className="mx-auto flex size-40 flex-col items-center justify-center rounded-full bg-night text-center text-white shadow-xl ring-8 ring-brand/15">
              <p className="text-xl font-extrabold">AI CORE</p>
              <p className="mt-1 text-xs text-slate-400">수집 · 분석 · 학습</p>
            </div>
            <div className="space-y-3">
              {outputs.map((o) => (
                <div key={o.title} className="rounded-xl border border-line px-5 py-4">
                  <p className="font-bold">{o.title}</p>
                  <p className="mt-1 text-sm text-muted">{o.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pilot" className="scroll-mt-16 bg-night text-white">
          <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
            <p className="text-sm font-bold tracking-widest text-blue-400">LIVE PILOT</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              프랜차이즈 본사가 직접 만들고 매일 쓰는 시스템
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-slate-300">
              외식 프랜차이즈 본사 파일럿에서 실제로 운영 중입니다. 대표의 요청을 받아 v12까지 계속 개선했습니다.
            </p>
            <dl className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="bg-night p-8">
                  <dd className="text-4xl font-extrabold tabular-nums">{s.value}</dd>
                  <dt className="mt-2 font-medium">{s.label}</dt>
                  <p className="mt-1 text-sm text-slate-400">{s.note}</p>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-slate-500">파일럿 운영 기준 · 2026년 12월 초</p>
          </div>
        </section>

        <section id="process" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-24 sm:px-6">
          <SectionHeading eyebrow="PROCESS" title="이렇게 시작합니다" />
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-2xl border border-line p-6">
                <p className="text-sm font-bold text-brand tabular-nums">STEP {i + 1}</p>
                <h3 className="mt-2 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="faq" className="scroll-mt-16 bg-subtle">
          <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
            <SectionHeading eyebrow="FAQ" title="AI는 초안, 결정은 사람" />
            <div className="mt-10 divide-y divide-line rounded-2xl border border-line bg-surface">
              {faqs.map((f) => (
                <details key={f.q} className="group p-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                    {f.q}
                    <span className="text-muted transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
          <div className="rounded-3xl bg-night px-6 py-16 text-center text-white sm:px-12">
            <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              우리 브랜드 이름으로 된 AI 비서를 만나 보세요
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-300">
              브랜드 이름으로 데모를 보여 드리고, 일부 매장부터 파일럿으로 시작합니다.
            </p>
            {CONTACT_HREF && (
              <div className="mt-8">
                <ButtonLink href={CONTACT_HREF}>도입 상담 받기</ButtonLink>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:justify-between sm:px-6">
          <p className="font-bold text-ink">더비서</p>
          <p>© 2026 더비서. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
