"use client";

import { IconVolume } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { BRAND } from "./parts";
import { useScene, useTyped } from "./use-scene";
import { Ask, Chips, Orb, SalesBlock, Shell, Shortcuts, Thinking, TopTools } from "./product";

const QUESTION = "어제 1등 매장 어디야?";
const ASKS = ["오늘 브리핑 해줘", "어제 리뷰 몇 개 달렸어?", "오늘 발주 안 한 매장 어디야?", "이번 달 미수금 얼마야?"];
// 0 대기 · 1 질문 입력 · 2 생각 · 3 답변
const SCENE = [1400, 2300, 900, 5600];
const FILL = "h-[max(560px,calc(100svh-6rem))]";
const LABEL = `${BRAND.ai} 화면에서 어제 1등 매장을 물어보고 답을 받는 화면`;

function useAsk() {
  const s = useScene(SCENE, 3);
  const typed = useTyped(QUESTION, s.step === 1, s.step >= 2);
  return { ref: s.ref, step: s.step, typed };
}
function Head() {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-label text-ink-2">좋은 아침이에요, 대표님</p>
        <p className="mt-1 text-title-xl font-semibold tracking-[-0.02em] sm:text-h5">{BRAND.name} 본사</p>
      </div>
      <div className="flex items-center gap-4">
        <span className="hidden h-10 items-center gap-2 rounded-[12px] bg-sunken px-4 text-body-xs font-medium xl:flex">
          <IconVolume size={16} strokeWidth={1.8} /> 브리핑 듣기
        </span>
        <TopTools />
      </div>
    </div>
  );
}
function Answer({ step }: { step: number }) {
  return (
    <div className="flex gap-3">
      <Orb size={28} />
      <div className="min-w-0 flex-1 pt-0.5">
        {step === 3 ? (
          <p className="rise-in text-body-s text-pretty">
            어제 1등은 <b className="font-semibold">성수점</b>이에요. 매출 112.4만 원으로 지난주 같은 요일보다 11% 늘었어요. 부정 리뷰 1건은 답글 초안을 올려 두었어요.
          </p>
        ) : (
          <Thinking />
        )}
      </div>
    </div>
  );
}
/** 질문을 보낸 뒤에만 열리는 자리. 아래 내용이 함께 밀린다 */
function Open({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <div className={`grid transition-[grid-template-rows,opacity] duration-500 ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}

/** 첫 화면. 제품 대시보드 그대로: 접은 메뉴 · 물어보기 · 자주 가는 곳 8개 · 이번 달 매출 */
export function HeroDemo() {
  const { ref, step, typed } = useAsk();
  return (
    <div ref={ref} role="img" aria-label={LABEL}>
      <Shell active="대시보드" className={FILL}>
        <div aria-hidden className="px-4 py-5 sm:px-8 sm:py-7">
          <Head />
          <div className="mt-5">
            <Ask typed={typed} typing={step === 1} />
          </div>
          <Open on={step >= 2}>
            <div className="px-2 pt-4">
              <Answer step={step} />
            </div>
          </Open>
          <Chips items={ASKS} className="mt-3" />
          <p className="mt-7 mb-3 text-label text-ink-2">자주 가는 곳</p>
          <div className="hidden md:block">
            <Shortcuts />
          </div>
          <div className="md:hidden">
            <Shortcuts phone />
          </div>
          <div className="mt-6">
            <SalesBlock today={180} />
          </div>
        </div>
      </Shell>
    </div>
  );
}
