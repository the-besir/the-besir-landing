"use client";

import { useRoll, useScene } from "./use-scene";
import { DAYS, SYNC } from "./sample-data";
import { Big, Block, DeltaTag, Kv, Seg, Sheet } from "./product";

// 10분마다 수집이 한 번 돌 때마다 오늘 매출이 늘어난다. 마지막 장면은 가려진 채 처음 값으로
const SCENE = [2600, 2600, 3800, 500];
function useSync() {
  const { ref, step } = useScene(SCENE, 2);
  const hidden = step === 3;
  const s = SYNC[hidden ? 0 : step];
  const total = useRoll(s.total);
  return { ref, at: s.at, total, fade: `transition-opacity duration-300 ${hidden ? "opacity-0" : ""}` };
}
const Live = ({ at }: { at: string }) => (
  <span className="flex items-center gap-2 text-label font-medium">
    <i className="size-2 rounded-full bg-(--green-500)" /> 수집됨 <span className="num font-normal text-ink-2">{at}</span>
  </span>
);
const heat = (v: number) => `color-mix(in oklab, var(--mark) ${Math.round(8 + ((v - 360) / 251) * 42)}%, white)`;

/** 매출: 왼쪽 큰 숫자와 요약, 오른쪽 한 달 달력 */
export function SalesDemo() {
  const { ref, at, total, fade } = useSync();
  return (
    <div ref={ref} role="img" aria-label="오늘 매출이 10분마다 늘어나고, 오른쪽 달력에 날마다 매출이 진하기로 표시되는 화면">
      <Sheet>
        <div aria-hidden>
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-1 pb-4 sm:px-3">
            <Seg items={["일매출", "월매출", "연매출"]} />
            <Live at={at} />
          </div>
          <Block className="grid md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
            <div className="p-5 sm:p-7">
              <p className="text-body-xs text-ink-2">오늘 매출 12/18(금)</p>
              <div className={fade}>
                <Big unit="만" className="mt-1">{total.toFixed(1)}</Big>
              </div>
              <p className="mt-3 flex items-center gap-2 text-label text-ink-2">
                <DeltaTag value={6} /> 지난주 금요일 이 시각
              </p>
              <Kv
                className="mt-6"
                rows={[
                  ["어제", "496만"],
                  ["12월 누적", "8,027만"],
                  ["이 속도면 월말", "약 1억 4,600만"],
                  ["이 달 1위 매장", "성수점"],
                  ["가장 높은 날", "12/12(토)"],
                ]}
              />
            </div>
            <div className="border-line p-4 pt-0 sm:p-7 md:my-7 md:border-l md:py-0">
              <div className="flex items-center justify-between">
                <p className="text-title-s font-semibold">2026년 12월</p>
                <p className="flex items-center gap-1 text-caption text-ink-2">
                  <span className="mr-1">적음</span>
                  {[370, 450, 530, 611].map((v) => (
                    <i key={v} className="h-3 w-4 rounded-[3px]" style={{ background: heat(v) }} />
                  ))}
                  <span className="ml-1">많음</span>
                </p>
              </div>
              <div className="mt-4 grid grid-cols-7 gap-1 text-caption text-ink-2">
                {["일", "월", "화", "수", "목", "금", "토"].map((w) => (
                  <span key={w} className="px-2">{w}</span>
                ))}
              </div>
              <div className="num mt-1 grid grid-cols-7 gap-1">
                <span />
                <span />
                {DAYS.map((v, i) => (
                  <div key={i} className="h-11 rounded-[10px] px-2 py-1.5 sm:h-15" style={{ background: heat(v) }}>
                    <p className="text-caption text-ink-soft">{i + 1}</p>
                    <p className="hidden text-body-xs font-semibold sm:block">{v}</p>
                  </div>
                ))}
                <div className="h-11 rounded-[10px] bg-surface px-2 py-1.5 ring-2 ring-ink ring-inset sm:h-15">
                  <p className="text-caption font-semibold">18</p>
                  <p className={`hidden text-body-xs font-semibold sm:block ${fade}`}>{Math.round(total)}</p>
                </div>
                {Array.from({ length: 13 }, (_, i) => (
                  <div key={i} className="h-11 px-2 py-1.5 text-caption text-ink-3 sm:h-15">{i + 19}</div>
                ))}
              </div>
            </div>
          </Block>
        </div>
      </Sheet>
    </div>
  );
}
