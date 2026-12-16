"use client";

import { Star } from "lucide-react";
import { StatusChip } from "@the-besir/ui/status-chip";
import { Cursor, Panel } from "./parts";
import { useRoll, useScene, useTyped } from "./use-scene";

const REPLY =
  "오랜만에 찾아주셨는데 점심 특선이 마음에 드셨다니 저희도 기뻐요. 남편분도 처음이셨군요. 다음에 오시면 수육 한 접시도 꼭 드셔 보세요.";
// 0 리뷰 도착 · 1 답글 초안 작성 · 2 초안 완성 · 3 승인 누름 · 4 게시됨 · 5 가려진 채 처음으로
const SCENE = [1200, 3400, 1600, 700, 3800, 500];

export function ReviewDemo() {
  const { ref, step } = useScene(SCENE, 4);
  const hidden = step === 5;
  const reply = useTyped(REPLY, step === 1, step >= 2 && !hidden, 24);
  const need = useRoll(step >= 4 && !hidden ? 97 : 98, 400);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="새 리뷰에 AI가 답글 초안을 쓰고, 승인하면 자동으로 등록되는 화면"
      className="mock rounded-(--radius-window) bg-app p-3 shadow-(--shadow-window) ring-1 ring-line sm:p-4"
    >
      <div aria-hidden>
        <div className="grid grid-cols-3 gap-3">
          {[
            ["최근 30일 새 리뷰", "135건", ""],
            ["부정 리뷰", "1건", "text-bad-ink"],
            ["답글 필요", `${Math.round(need)}건`, ""],
          ].map(([k, v, c]) => (
            <Panel key={k} className="p-4">
              <p className="truncate text-caption text-ink-3">{k}</p>
              <p className={`num mt-1 text-title-l font-semibold tracking-tight ${c}`}>{v}</p>
            </Panel>
          ))}
        </div>

        <Panel className={`mt-3 p-4 transition-opacity duration-300 sm:p-5 ${hidden ? "opacity-0" : ""}`}>
          <div className="flex flex-wrap items-center gap-2 text-caption text-ink-3">
            <span className="rounded-full bg-ink/6 px-2.5 py-1 font-medium text-ink-2">네이버</span>
            <span className="rounded-full bg-ink/6 px-2.5 py-1 font-medium text-ink-2">성수점</span>
            <span className="num">12/03</span>
            <span className="flex items-center gap-0.5 font-semibold text-star">
              <Star size={12} fill="currentColor" strokeWidth={0} /> 5
            </span>
          </div>
          <p className="mt-3 text-body-xs">
            해외여행 다녀와서 얼큰한 게 당겨 남편이랑 왔는데 점심 특선 구성이 너무 좋아요. 저는 오랜만이고 남편은 처음인데 자주
            오자고 하네요.
          </p>

          <div className="mt-4 rounded-(--radius-inner) bg-sunken/70 p-4">
            <div className="flex items-center justify-between">
              <p className="text-caption font-medium text-ink-2">답글</p>
              <StatusChip status={step >= 4 ? "posted" : step === 0 ? "draft" : "draft"}>
                {step >= 4 ? "게시됨" : step === 0 ? "작성 대기" : "AI 초안"}
              </StatusChip>
            </div>
            {/* 답글이 들어갈 자리를 미리 잡아 둬서 글자가 써지는 동안 카드가 출렁이지 않는다 */}
            <div className="relative mt-2 text-body-xs">
              <p className="invisible" aria-hidden>{REPLY}</p>
              <p className={`absolute inset-0 ${step === 1 ? "caret" : ""}`}>{reply}</p>
            </div>
          </div>

          <div className="relative mt-4 flex justify-end gap-2">
            <span className="grid h-9 place-items-center rounded-full px-4 text-label font-medium text-ink-2 ring-1 ring-line-strong">
              다시 쓰기
            </span>
            <span
              className={`grid h-9 place-items-center rounded-full px-5 text-label font-medium transition-[background-color,color,transform,opacity] duration-200 ${
                step === 3 ? "scale-[0.97]" : ""
              } ${step >= 4 ? "bg-good/12 text-good-ink" : step >= 2 ? "bg-ink text-white" : "bg-ink/10 text-ink-3"}`}
            >
              {step >= 4 ? "승인했어요" : "승인"}
            </span>
            <Cursor show={step === 2 || step === 3} press={step === 3} />
          </div>
        </Panel>
      </div>
    </div>
  );
}
