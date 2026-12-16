"use client";

import { StatusChip } from "@the-besir/ui/status-chip";
import { Panel } from "./parts";
import { useRoll, useScene } from "./use-scene";

// 10분마다 수집이 한 번 돌 때마다 오늘 매출이 늘어난다. 마지막 장면(3)은 가려진 채 처음 값으로 되돌린다.
const SCENE = [2600, 2600, 3800, 500];
const sync = [
  { at: "14:10", total: 61.4, stores: [20.3, 12.1, 10.2, 7.9, 4.8, 3.9, 2.2] },
  { at: "14:20", total: 72.9, stores: [24.4, 14.0, 12.1, 9.3, 5.6, 4.7, 2.8] },
  { at: "14:30", total: 82.8, stores: [27.9, 15.8, 13.6, 10.4, 6.3, 5.4, 3.4] },
];
const stores = ["성수점", "본점", "망원점", "판교점", "수원역점", "일산점", "부평점"];
// 12월 1~17일 매출(만 원). 진할수록 많이 판 날
const past = [417, 366, 398, 512, 574, 603, 441, 389, 402, 455, 548, 611, 587, 420, 377, 431, 496];
const week = ["일", "월", "화", "수", "목", "금", "토"];

function heat(v: number) {
  const t = (v - 360) / (611 - 360);
  return `color-mix(in oklab, var(--accent) ${Math.round(14 + t * 46)}%, white)`;
}

export function SalesDemo() {
  const { ref, step } = useScene(SCENE, 2);
  const hidden = step === 3;
  const s = sync[hidden ? 0 : step];
  const total = useRoll(s.total);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="매출 달력과 오늘 실시간 매출. 10분마다 수집될 때마다 오늘 매출과 매장별 막대가 늘어난다"
      className="mock rounded-(--radius-window) bg-app p-3 shadow-(--shadow-window) ring-1 ring-line sm:p-4"
    >
      <div aria-hidden className="grid gap-3 sm:gap-4 md:grid-cols-[1.25fr_1fr]">
        <Panel className="p-4 sm:p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-body-xs font-semibold">2026년 12월</p>
            <p className="text-caption text-ink-3">단위 만 원</p>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1.5 text-center text-caption text-ink-3">
            {week.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div className="mt-1.5 grid grid-cols-7 gap-1.5">
            {/* 12월 1일이 화요일 */}
            <span />
            <span />
            {past.map((v, i) => (
              <div key={i} className="rounded-[10px] p-1.5 sm:p-2" style={{ background: heat(v) }}>
                <p className="num text-caption font-semibold">{i + 1}</p>
                <p className="num mt-2 hidden text-caption font-semibold sm:block">{v}</p>
              </div>
            ))}
            <div className="rounded-[10px] bg-surface p-1.5 ring-[1.5px] ring-accent sm:p-2">
              <p className="num text-caption font-semibold text-accent-ink">18</p>
              <p className={`num mt-2 hidden text-caption font-semibold transition-opacity duration-300 sm:block ${hidden ? "opacity-0" : ""}`}>
                {Math.round(total)}
              </p>
            </div>
            {Array.from({ length: 13 }, (_, i) => (
              <div key={i} className="rounded-[10px] bg-ink/4 p-1.5 sm:p-2">
                <p className="num text-caption text-ink-3">{i + 19}</p>
                <p className="mt-2 hidden text-caption sm:block">&nbsp;</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-body-xs font-semibold">오늘 실시간 매출</p>
            <StatusChip status="live">
              <span className="num">{s.at}</span> 수집
            </StatusChip>
          </div>
          <div className={`transition-opacity duration-300 ${hidden ? "opacity-0" : ""}`}>
            <p className="num mt-4 text-h4 leading-none font-semibold tracking-tight text-accent-ink">
              {total.toFixed(1)}
              <span className="ml-0.5 text-title-s">만</span>
            </p>
            <p className="mt-2 text-caption text-ink-3">POS 7곳 · 결제 완료 기준</p>
            <ul className="mt-5 space-y-3">
              {stores.map((name, i) => (
                <li key={name} className="grid grid-cols-[4.5rem_1fr_3.25rem] items-center gap-2 text-label">
                  <span>{name}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-ink/6">
                    <span
                      className="block h-full origin-left rounded-full bg-accent transition-transform duration-700"
                      style={{ transform: `scaleX(${s.stores[i] / 30})` }}
                    />
                  </span>
                  <span className="num text-right font-semibold">{s.stores[i].toFixed(1)}만</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>
    </div>
  );
}
