"use client";

import { Check } from "lucide-react";
import { Panel } from "./parts";
import { useScene } from "./use-scene";

// 하루 네 번의 보고가 시간 순서대로 도착한다. 마지막 장면(5)은 가려진 채 다음 날 아침으로 넘어간다.
const SCENE = [1000, 1900, 1900, 1900, 4200, 500];
const reports = [
  { at: "06:00", title: "매출 마감", body: "어제 7개 매장 매출 366만 원. 1등 성수점, 메뉴 1위 얼큰국밥" },
  { at: "07:30", title: "SNS 결재 보고", body: "오늘 올릴 게시물 3건이 승인을 기다려요" },
  { at: "08:00", title: "업무 시작 보고", body: "미발주 매장 2곳, 답글 없는 리뷰 12건" },
  { at: "22:00", title: "업무 마감 보고", body: "자동 업무 12건 완료, 결재 대기 1건" },
];
const orders = [
  ["성수점", "57.1만", true],
  ["본점", "42.8만", true],
  ["망원점", "미발주", false],
  ["판교점", "38.4만", true],
  ["수원역점", "미발주", false],
] as const;

export function RoutineDemo() {
  const { ref, step } = useScene(SCENE, 4);
  const hidden = step === 5;
  const shown = hidden ? 0 : step; // 지금까지 도착한 보고 수
  const now = reports[Math.max(0, Math.min(shown, 4) - 1)].at;

  return (
    <div
      ref={ref}
      role="img"
      aria-label="06:00 매출 마감부터 22:00 업무 마감까지 하루 네 번 보고가 도착하는 화면"
      className="mock rounded-(--radius-window) bg-app p-3 shadow-(--shadow-window) ring-1 ring-line sm:p-4"
    >
      <div aria-hidden className="grid gap-3 sm:gap-4 md:grid-cols-[1.35fr_1fr]">
        <Panel className="p-4 sm:p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-body-xs font-semibold">오늘의 보고</p>
            <p className="num text-caption text-ink-3">지금 {shown === 0 ? "05:59" : now}</p>
          </div>
          <ol className={`mt-3 transition-opacity duration-300 ${hidden ? "opacity-0" : ""}`}>
            {reports.map((r, i) => {
              const on = shown > i;
              return (
                <li key={r.at} className="grid grid-cols-[3rem_1.25rem_1fr] gap-x-3">
                  <span className={`num pt-0.5 text-label font-semibold transition-colors duration-500 ${on ? "text-ink" : "text-ink-3"}`}>
                    {r.at}
                  </span>
                  <span className="flex flex-col items-center">
                    <span
                      className={`grid size-5 place-items-center rounded-full transition-[background-color,transform] duration-500 ${
                        on ? "bg-accent text-white" : "scale-75 bg-ink/10 text-transparent"
                      }`}
                    >
                      <Check size={12} strokeWidth={3} />
                    </span>
                    {i < 3 && <span className="my-1 w-px flex-1 bg-line-strong" />}
                  </span>
                  <div className={`pb-5 transition-opacity duration-500 ${on ? "opacity-100" : "opacity-35"}`}>
                    <p className="text-body-xs font-medium">{r.title}</p>
                    <p className="mt-0.5 text-label text-ink-2">{r.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Panel>

        <Panel className="p-4 sm:p-5">
          <p className="text-body-xs font-semibold">오늘 발주 현황</p>
          <p className="mt-1 text-caption text-ink-3">오후 3시 마감 · 배송일 12/4(금)</p>
          <ul className="mt-3 divide-y divide-line text-label">
            {orders.map(([store, v, ok]) => (
              <li key={store} className="flex h-10 items-center justify-between">
                <span>{store}</span>
                <span className={`num font-semibold ${ok ? "" : "text-bad-ink"}`}>{v}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 rounded-(--radius-inner) bg-accent-soft px-3 py-2.5 text-caption text-accent-ink">
            미발주 2곳은 08:00 보고에 함께 올라가요
          </p>
        </Panel>
      </div>
    </div>
  );
}
