import type { ComponentType, CSSProperties, ReactNode } from "react";
import {
  IconArrowUp, IconBell, IconBrandInstagram, IconBuildingStore, IconCalendar, IconChartLine, IconFileText, IconLayoutDashboard, IconMapPin, IconMicrophone, IconNews, IconSparkles, IconSpeakerphone, IconStar, IconToolsKitchen2, IconTrophy, IconTruck, IconUser,
} from "@tabler/icons-react";
import { BRAND } from "./parts";
import { AVG, DAYS } from "./sample-data";

/*
 * 1차 리뉴얼한 제품의 부품. 흰 바탕 위에 선 · 그림자 없는 옅은 회색 덩어리를 놓고,
 * 강조색은 누르는 것 하나와 그림 요소에만 쓴다. 색 · 모서리 값은 globals.css 의 .nx
 */

type IconType = ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
/** 부르면 대답하는 구슬 */
export function Orb({ size = 28, className = "" }: { size?: number; className?: string }) {
  return <span aria-hidden className={`nx-orb block shrink-0 rounded-full ${className}`} style={{ width: size, height: size }} />;
}

const NAV: { name: string; Icon: IconType }[][] = [
  [
    { name: "대시보드", Icon: IconLayoutDashboard },
    { name: "오늘의 브리핑", Icon: IconNews },
    { name: "AI 비서", Icon: IconSparkles },
    { name: "캘린더", Icon: IconCalendar },
  ],
  [
    { name: "매장", Icon: IconBuildingStore },
    { name: "매출", Icon: IconChartLine },
    { name: "물류 · 발주", Icon: IconTruck },
    { name: "마케팅", Icon: IconSpeakerphone },
  ],
  [
    { name: "계약서", Icon: IconFileText },
    { name: "상권 분석", Icon: IconMapPin },
  ],
];

/** 제품의 틀. 접은 아이콘 메뉴 + 흰 본문 */
export function Shell({ active, className = "", children }: { active: string; className?: string; children: ReactNode }) {
  return (
    <div className={`mock nx flex overflow-hidden rounded-(--radius-window) bg-surface shadow-(--shadow-window) ring-1 ring-line ${className}`}>
      <aside className="hidden w-16 shrink-0 flex-col items-center px-3 py-5 lg:flex">
        {NAV.map((g, i) => (
          <ul key={i} className={`w-10 space-y-1 ${i ? "mt-3 border-t border-line pt-3" : ""}`}>
            {g.map(({ name, Icon }) => (
              <li key={name} className={`grid h-10 place-items-center rounded-[12px] ${name === active ? "bg-sunken" : ""}`}>
                <Icon size={20} strokeWidth={1.8} />
              </li>
            ))}
          </ul>
        ))}
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** 섹션 안에 놓는 창. 메뉴 없이 덩어리만 */
export function Sheet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mock nx rounded-(--radius-window) bg-surface p-3 shadow-(--shadow-window) ring-1 ring-line sm:p-5 ${className}`}>{children}</div>;
}
export function Block({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[24px] bg-(--block) ${className}`}>{children}</div>;
}

export function TopTools() {
  return (
    <div className="hidden items-center gap-1 sm:flex">
      <Seg items={["관리자", "AI 본사"]} />
      <span className="relative ml-2 grid size-10 place-items-center">
        <IconBell size={20} strokeWidth={1.8} />
        <i className="num absolute top-0 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-caption font-semibold text-white not-italic">3</i>
      </span>
      <span className="grid size-10 place-items-center">
        <IconUser size={20} strokeWidth={1.8} />
      </span>
    </div>
  );
}
/** 전환: 회색 길 위에 고른 칸만 흰 면 */
export function Seg({ items, on = 0, className = "" }: { items: string[]; on?: number; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 gap-1 rounded-[12px] bg-sunken p-1 text-label ${className}`}>
      {items.map((t, i) => (
        <span key={t} className={`grid h-8 place-items-center rounded-[8px] px-3 whitespace-nowrap ${i === on ? "nx-lift bg-surface font-semibold" : "font-medium text-ink-2"}`}>
          {t}
        </span>
      ))}
    </span>
  );
}
/** 상태 이름표: 점 없이 옅은 면 */
export function Tag({ tone = "mute", children, className = "" }: { tone?: "good" | "bad" | "info" | "mute"; children: ReactNode; className?: string }) {
  const c = {
    good: "bg-good-soft text-good-ink",
    bad: "bg-bad-soft text-bad-ink",
    info: "bg-info-soft text-info-ink",
    mute: "bg-sunken text-ink-2",
  }[tone];
  return <span className={`num inline-flex h-6 shrink-0 items-center gap-1 rounded-[6px] px-2 text-caption font-medium whitespace-nowrap ${c} ${className}`}>{children}</span>;
}
export function DeltaTag({ value }: { value: number }) {
  return (
    <Tag tone={value < 0 ? "bad" : "good"}>
      {value < 0 ? "▼" : "▲"} {Math.abs(value)}%
    </Tag>
  );
}
/** 숫자는 크게, 단위는 작게 */
export function Big({ children, unit, className = "" }: { children: ReactNode; unit: string; className?: string }) {
  return (
    <p className={`num text-h3 font-semibold tracking-[-0.03em] sm:text-[48px] sm:leading-[56px] ${className}`}>
      {children}
      <span className="ml-0.5 text-title-xl tracking-normal">{unit}</span>
    </p>
  );
}
export function Kv({ rows, className = "" }: { rows: [string, ReactNode][]; className?: string }) {
  return (
    <dl className={`text-label ${className}`}>
      {rows.map(([k, v]) => (
        <div key={k} className="flex h-10 items-center justify-between gap-3 border-t border-line">
          <dt className="whitespace-nowrap text-ink-2">{k}</dt>
          <dd className="num font-semibold whitespace-nowrap">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** 물어보기: 큰 회색 입력 + 강조색 보내기 하나 */
export function Ask({ typed, typing }: { typed: string; typing: boolean }) {
  return (
    <div className="flex h-16 items-center gap-3 rounded-[20px] bg-sunken pr-2 pl-5">
      <IconSparkles size={20} strokeWidth={1.8} className="shrink-0 text-ink-2 max-sm:hidden" />
      <p className={`min-w-0 flex-1 truncate text-body-m ${typed ? "" : "text-ink-3"} ${typing ? "caret" : ""}`}>
        {typed || `${BRAND.ai}에게 물어보세요`}
      </p>
      <IconMicrophone size={20} strokeWidth={1.8} className="shrink-0 text-ink-2" />
      <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-accent text-white">
        <IconArrowUp size={20} strokeWidth={1.8} />
      </span>
    </div>
  );
}
export function Chips({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`flex gap-2 overflow-hidden ${className}`}>
      {items.map((t) => (
        <li key={t} className="flex h-8 shrink-0 items-center rounded-full bg-sunken px-4 text-label text-ink-2">
          {t}
        </li>
      ))}
    </ul>
  );
}
export function Thinking() {
  return (
    <span className="think flex h-6 items-center gap-1" aria-hidden>
      <i className="size-1.5 rounded-full bg-accent" />
      <i className="size-1.5 rounded-full bg-accent" />
      <i className="size-1.5 rounded-full bg-accent" />
    </span>
  );
}

const GO: { name: string; sub: string; Icon: IconType; hue?: string }[] = [
  { name: "일매출", sub: "어제 496만", Icon: IconChartLine, hue: "vermilion" },
  { name: "매출 순위", sub: "1위 성수점", Icon: IconTrophy, hue: "yellow" },
  { name: "메뉴 판매", sub: "1위 얼큰국밥", Icon: IconToolsKitchen2, hue: "sky" },
  { name: "물류 발주", sub: "안 한 매장 2곳", Icon: IconTruck, hue: "teal" },
  { name: "네이버 리뷰", sub: "답글 필요 98건", Icon: IconStar, hue: "green" },
  { name: "인스타", sub: "팔로워 2,481", Icon: IconBrandInstagram, hue: "pink" },
  { name: "계약서", sub: "서명 대기 3건", Icon: IconFileText, hue: "cobalt" },
  { name: "AI 비서", sub: "무엇이든 물어보기", Icon: IconSparkles },
];
/** 자주 가는 곳. phone 이면 휴대폰 홈처럼 아이콘과 이름만 */
export function Shortcuts({ phone = false }: { phone?: boolean }) {
  const icon = (g: (typeof GO)[number]) => (
    <span
      data-hue={g.hue}
      className={`grid size-11 shrink-0 place-items-center rounded-[12px] ${g.hue ? "bg-(--hb) text-(--go)" : "bg-sunken text-ink-2"}`}
      style={{ "--go": g.hue === "yellow" ? "var(--yellow-700)" : g.hue ? `var(--${g.hue}-600)` : undefined } as CSSProperties}
    >
      <g.Icon size={20} strokeWidth={1.8} />
    </span>
  );
  if (phone)
    return (
      <ul className="grid grid-cols-4 gap-y-3 rounded-[24px] bg-(--block) px-1 py-4">
        {GO.map((g) => (
          <li key={g.name} className="flex flex-col items-center gap-1.5 text-caption font-medium whitespace-nowrap">
            {icon(g)}
            {g.name === "네이버 리뷰" ? "리뷰" : g.name}
          </li>
        ))}
      </ul>
    );
  return (
    <ul className="grid grid-cols-4 gap-3">
      {GO.map((g) => (
        <li key={g.name} className="flex items-center gap-3 rounded-[16px] bg-(--block) p-4">
          {icon(g)}
          <span className="min-w-0">
            <b className="block truncate text-body-s font-semibold">{g.name}</b>
            <span className="num block truncate text-label text-ink-2">{g.sub}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** 하루 매출 막대: 지난 날은 옅게, 어제는 진하게, 오늘은 점선으로 자라고, 남은 날은 빈 칸 */
export function DayBars({ today, className = "h-40" }: { today: number; className?: string }) {
  const h = (v: number) => `${(v / 640) * 100}%`;
  return (
    <div>
      <div className={`flex items-end gap-0.5 border-b border-line-strong sm:gap-1 ${className}`}>
        {Array.from({ length: 31 }, (_, i) => {
          const past = i < 17;
          return (
            <i
              key={i}
              className={`block min-w-0 flex-1 rounded-t-[2px] transition-[height] duration-700 ${
                i === 16 ? "bg-(--mark)" : past ? "bg-(--mark-soft)" : i === 17 ? "border-2 border-b-0 border-dashed border-(--mark) bg-(--mark-wash)" : "border border-b-0 border-dashed border-(--cool-300)"
              }`}
              style={{ height: h(past ? DAYS[i] : i === 17 ? today : AVG) }}
            />
          );
        })}
      </div>
      <div className="num mt-1 flex gap-0.5 text-caption text-ink-3 sm:gap-1">
        {Array.from({ length: 31 }, (_, i) => (
          <span key={i} className={`flex min-w-0 flex-1 justify-center whitespace-nowrap ${i === 17 ? "font-semibold text-accent-ink" : ""}`}>
            {[1, 5, 10, 18, 25, 31].includes(i + 1) ? i + 1 : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

/** 이번 달 매출 덩어리: 왼쪽은 큰 숫자와 요약, 오른쪽은 그림 */
export function SalesBlock({ today = 0 }: { today?: number }) {
  return (
    <Block className="grid md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
      <div className="p-5 sm:p-7">
        <p className="text-body-xs text-ink-2">12월 매출 (1~17일)</p>
        <Big unit="만" className="mt-1">8,027</Big>
        <p className="mt-3 flex items-center gap-2 text-label text-ink-2">
          <DeltaTag value={2} /> 11월 같은 기간
        </p>
        <Kv
          className="mt-5"
          rows={[
            ["이 속도면 월말", "약 1억 4,600만"],
            ["어제 매출", "496만"],
            ["하루 평균", "472만"],
          ]}
        />
      </div>
      <div className="border-line p-5 pt-0 sm:p-7 md:my-7 md:border-l md:py-0">
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-title-s font-semibold">
            하루 매출 <span className="ml-1 text-label font-normal text-ink-2">가장 높은 날 12/12(토)</span>
          </p>
          <Seg items={["이번 달", "열두 달"]} className="hidden sm:inline-flex" />
        </div>
        <div className="mt-4">
          <DayBars today={today} className="h-44" />
        </div>
      </div>
    </Block>
  );
}
