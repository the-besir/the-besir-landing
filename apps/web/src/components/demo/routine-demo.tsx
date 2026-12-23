"use client";

import { IconCheck } from "@tabler/icons-react";
import { useScene } from "./use-scene";
import { Block, Sheet } from "./product";

// 하루 네 번의 보고가 차례로 도착한다. 마지막 장면(5)은 가려진 채 다음 날로
const SCENE = [1000, 1900, 1900, 1900, 4200, 500];
const REPORTS = [
  { at: "06:00", title: "매출 마감", body: "어제 7개 매장 496만 원. 1등은 성수점, 메뉴 1위는 얼큰국밥이에요.", num: "496만", cap: "어제 매출" },
  { at: "07:30", title: "SNS 결재 보고", body: "오늘 올릴 게시물 3건이 승인을 기다려요.", num: "3건", cap: "승인 대기" },
  { at: "08:00", title: "업무 시작 보고", body: "아직 발주하지 않은 매장이 2곳이에요. 망원점, 수원역점.", num: "2곳", cap: "미발주 매장" },
  { at: "22:00", title: "업무 마감 보고", body: "자동 업무 12건을 마쳤고, 결재 대기는 1건이에요.", num: "12건", cap: "자동 업무 완료" },
];
function useDay() {
  const { ref, step } = useScene(SCENE, 4);
  const hidden = step === 5;
  return { ref, hidden, shown: hidden ? 0 : step };
}

/** 루틴: 시간이 왼쪽에서 오른쪽으로 흐르고, 보고가 그 자리에 도착한다 */
export function RoutineDemo() {
  const { ref, hidden, shown } = useDay();
  return (
    <div ref={ref} role="img" aria-label="06:00부터 22:00까지 시간줄을 따라 보고 네 번이 도착하는 화면">
      <Sheet>
        <Block className={`p-5 transition-opacity duration-300 sm:p-7 ${hidden ? "opacity-0" : ""}`}>
          <ol aria-hidden className="grid gap-6 md:grid-cols-4 md:gap-0">
            {REPORTS.map((r, i) => {
              const on = shown > i;
              const next = shown > i + 1;
              return (
                <li key={r.at} className="relative md:pr-6">
                  {/* 다음 보고까지 이어지는 줄 */}
                  {i < 3 && (
                    <span className="absolute top-[41px] right-0 left-6 hidden h-0.5 bg-(--cool-200) md:block">
                      <i className="block h-full origin-left bg-(--mark) transition-transform duration-1000" style={{ transform: `scaleX(${next ? 1 : 0})` }} />
                    </span>
                  )}
                  <p className={`num text-label font-semibold transition-colors duration-500 ${on ? "text-(--hf)" : "text-ink-3"}`}>{r.at}</p>
                  <span className={`relative mt-2.5 hidden size-6 place-items-center rounded-full transition-colors duration-500 md:grid ${on ? "bg-(--ha) text-white" : "bg-(--cool-200) text-transparent"}`}>
                    <IconCheck size={14} strokeWidth={3} />
                  </span>
                  <p className={`text-title-s font-semibold transition-colors duration-500 md:mt-6 ${on ? "" : "text-ink-3"}`}>{r.title}</p>
                  <div className={`transition-[opacity,transform] duration-500 ${on ? "" : "translate-y-2 opacity-0"}`}>
                    <p className="mt-1 text-body-xs text-pretty text-ink-2 md:min-h-12">{r.body}</p>
                    <p className="num mt-3 text-h5 font-semibold tracking-[-0.02em] md:mt-6 md:text-h3">{r.num}</p>
                    <p className="text-label text-ink-2">{r.cap}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Block>
      </Sheet>
    </div>
  );
}
