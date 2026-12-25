import type { ReactNode } from "react";

/** 랜딩에 쓰는 가상 브랜드. 화면 속 이름과 숫자는 전부 예시다. */
export const BRAND = { name: "모락국밥", ai: "모락 비서", call: "모락아" };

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
