import type { ReactNode } from "react";
import {
  CalendarDays, ChartLine, FileText, LayoutGrid, MapPin, Megaphone, Newspaper, ScanFace, Store, Truck,
} from "lucide-react";

/** 랜딩에 쓰는 가상 브랜드. 화면 속 이름과 숫자는 전부 예시다. */
export const BRAND = { name: "모락국밥", ai: "모락 AI", call: "모락아" };

const nav = [
  { group: null, items: [["대시보드", LayoutGrid], ["오늘의 브리핑", Newspaper], ["AI 비서", ScanFace], ["캘린더", CalendarDays]] },
  { group: "운영", items: [["매출", ChartLine], ["발주", Truck], ["마케팅", Megaphone]] },
  { group: "성장", items: [["가맹 개설", Store], ["계약서", FileText], ["상권 분석", MapPin]] },
] as const;

/** 제품의 실제 틀: 왼쪽 메뉴 + 회백색 본문. 브라우저 창 장식 없이 제품 그대로. */
export function AppWindow({
  active,
  children,
  className = "",
  sidebar = true,
}: {
  active?: string;
  children: ReactNode;
  className?: string;
  sidebar?: boolean;
}) {
  return (
    <div
      className={`flex overflow-hidden mock rounded-(--radius-window) bg-app shadow-(--shadow-window) ring-1 ring-line ${className}`}
    >
      {sidebar && (
        <aside className="hidden w-52 shrink-0 flex-col gap-5 border-r border-line bg-surface/70 p-4 lg:flex">
          <div className="px-2 pt-1">
            <p className="text-body-s font-semibold tracking-tight">{BRAND.ai}</p>
            <p className="mt-0.5 text-caption text-ink-3">{BRAND.name} 본사</p>
          </div>
          {nav.map((g, gi) => (
            <div key={gi}>
              {g.group && <p className="mb-1 px-3 text-caption text-ink-3">{g.group}</p>}
              <ul className="space-y-0.5">
                {g.items.map(([name, Icon]) => {
                  const on = name === active;
                  return (
                    <li
                      key={name}
                      className={`flex h-9 items-center gap-2.5 rounded-[12px] px-3 text-label font-medium ${
                        on ? "bg-ink text-white" : "text-ink-2"
                      }`}
                    >
                      <Icon size={16} strokeWidth={1.6} />
                      {name}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </aside>
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** 휴대폰 틀. 상태 표시줄과 홈 막대까지 그린다. 안쪽 높이는 610px로 고정이다. */
export function Phone({ children }: { children: ReactNode }) {
  return (
    <div className="mock relative mx-auto w-[300px] shrink-0 rounded-[48px] bg-ink p-2.5 ring-1 ring-white/12 shadow-(--shadow-window)">
      <div className="relative h-[610px] overflow-hidden rounded-[38px] bg-app">
        <div className="absolute inset-x-0 top-0 z-20 flex h-11 items-center justify-between px-7 text-label font-semibold">
          <span className="num">9:41</span>
          <span className="absolute top-2.5 left-1/2 h-6 w-20 -translate-x-1/2 rounded-full bg-ink" />
          <span className="flex items-center gap-1">
            <span className="flex items-end gap-0.5">
              {[4, 6, 8, 10].map((h) => (
                <i key={h} className="w-0.5 rounded-[1px] bg-ink" style={{ height: h }} />
              ))}
            </span>
            <span className="ml-1 h-3 w-6 rounded-[3px] p-0.5 ring-1 ring-ink/40">
              <i className="block h-full w-4/5 rounded-[2px] bg-ink" />
            </span>
          </span>
        </div>
        {children}
        <span className="absolute bottom-2 left-1/2 z-30 h-1 w-28 -translate-x-1/2 rounded-full bg-ink/80" />
      </div>
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-(--radius-card) bg-surface shadow-(--shadow-card) ${className}`}>{children}</div>
  );
}

/** 누르는 순간을 보여주는 손가락 대신의 커서. 부모(relative) 안에서 버튼 위로 들어와 눌렀다 나간다. */
export function Cursor({ show, press }: { show: boolean; press: boolean }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute right-2 -bottom-3 z-10 transition-[opacity,transform] duration-500 ${
        show ? "translate-x-0 translate-y-0 opacity-100" : "translate-x-10 translate-y-8 opacity-0"
      }`}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 22 22"
        className={`transition-transform duration-150 ${press ? "scale-[0.86]" : ""}`}
        style={{ transformOrigin: "4px 3px", filter: "drop-shadow(0 2px 3px rgb(0 0 0 / 0.25))" }}
      >
        <path d="M4 3l13.5 6.2-5.6 1.9-2 5.7L4 3z" fill="#16171b" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function Delta({ value }: { value: number }) {
  const up = value >= 0;
  return (
    <span className={`num font-semibold ${up ? "text-good-ink" : "text-bad-ink"}`}>
      {up ? "▲" : "▼"}
      {Math.abs(value)}%
    </span>
  );
}

export function ExampleNote({ className = "" }: { className?: string }) {
  return <p className={`text-caption text-ink-3 ${className}`}>화면 속 브랜드 · 매장 · 숫자는 예시입니다</p>;
}
