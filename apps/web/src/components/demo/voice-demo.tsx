"use client";

import {
  IconChartLine, IconDots, IconFileText, IconLayoutGrid, IconMicrophone, IconSpeakerphone, IconStar, IconToolsKitchen2, IconTrophy, IconTruck,
} from "@tabler/icons-react";
import { useEffect, useRef } from "react";
import { BRAND, Phone } from "./parts";
import { useScene, useTyped } from "./use-scene";

// 질문 세 개를 차례로: 듣기 → 받아쓰기 → 대답. 대답이 끝나면 시트가 내려가고 다음 질문으로 넘어간다.
const qa = [
  { q: "오늘 발주 안 한 매장 어디야?", a: "망원점, 수원역점 두 곳이 아직이에요. 마감까지 29분 남았어요.", act: "확인 전화 맡기기" },
  { q: "어제 리뷰 몇 개 달렸어?", a: "새 리뷰 8건이고 모두 별점 5점이에요. 답글 초안도 올려 두었어요.", act: "답글 초안 보기" },
  { q: "오늘 브리핑 해줘", a: "어제 7개 매장 매출은 496만 원, 1등은 성수점이에요. 이어서 들려드릴게요.", act: "브리핑 듣기" },
];
const PHASE = [1500, 2400, 4600, 700]; // 듣기 · 받아쓰기 · 대답 · 닫힘
const SCENE = qa.flatMap(() => PHASE);

const shortcuts = [
  ["일매출", IconChartLine],
  ["매출 순위", IconTrophy],
  ["메뉴 판매", IconToolsKitchen2],
  ["물류 발주", IconTruck],
  ["리뷰", IconStar],
  ["마케팅", IconSpeakerphone],
  ["계약서", IconFileText],
  ["더보기", IconDots],
] as const;

/*
 * 말소리 크기를 흉내 낸다. 음절마다 세게 튀고, 사이사이 숨을 쉬듯 잦아든다.
 * 일정한 박자로 오르내리면 로딩처럼 보여서, 크기와 간격을 매번 다르게 준다.
 * 화면을 다시 그리지 않고 막대의 transform만 바꾼다.
 */
function VoiceLevel({ on, className, children }: { on: boolean; className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const rest = () => items.forEach((it) => (it.style.transform = "scaleY(0.2)"));
    if (!on) return rest();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((it, k) => (it.style.transform = `scaleY(${k % 2 ? 0.9 : 0.6})`));
      return;
    }
    let timer = 0;
    let pause = 0;
    const mid = (items.length - 1) / 2;
    const tick = () => {
      // 가끔 짧게 쉬고(낱말 사이), 나머지는 음절마다 크기가 다르다
      if (pause > 0) pause -= 1;
      else if (Math.random() < 0.14) pause = 1 + Math.floor(Math.random() * 2);
      const level = pause > 0 ? 0.12 : 0.45 + Math.random() * 0.55;
      items.forEach((it, k) => {
        const center = 1 - (Math.abs(k - mid) / (mid + 1)) * 0.35; // 가운데 막대가 조금 더 크다
        const v = Math.max(0.2, Math.min(1, level * center * (0.55 + Math.random() * 0.6)));
        it.style.transform = `scaleY(${v.toFixed(2)})`;
      });
      timer = window.setTimeout(tick, 90 + Math.random() * 90);
    };
    tick();
    return () => {
      window.clearTimeout(timer);
      rest();
    };
  }, [on]);
  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}

export function VoiceDemo() {
  const { ref, step } = useScene(SCENE, 2);
  const i = Math.floor(step / 4);
  const phase = step % 4;
  const speaking = phase === 0 || phase === 2;
  const cur = qa[i];
  const typed = useTyped(cur.q, phase === 1, phase === 2, 60);
  const open = phase !== 3;

  return (
    <div ref={ref} className="grid items-center gap-10 sm:grid-cols-[auto_1fr] sm:gap-12" role="img" aria-label={`휴대폰에서 "${BRAND.call}" 하고 부른 뒤 말로 묻고 답을 듣는 화면`}>
      <Phone>
        <div aria-hidden className="px-4 pt-14">
          <p className="text-caption text-ink-3">좋은 아침이에요, 대표님</p>
          <p className="mt-0.5 text-title-m font-semibold tracking-tight">{BRAND.name} 본사</p>
          <div className="mt-3 flex h-11 items-center justify-between rounded-[16px] bg-surface pr-1.5 pl-4 ring-[1.5px] ring-accent">
            <span className="text-label text-ink-3">{BRAND.call}, 하고 물어보세요</span>
            <span className="grid size-8 place-items-center rounded-[10px] bg-accent text-white">
              <IconMicrophone size={15} />
            </span>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-y-3 rounded-(--radius-card) bg-surface p-3 shadow-(--shadow-card)">
            {shortcuts.map(([name, Icon]) => (
              <div key={name} className="flex flex-col items-center gap-1.5">
                <span className="grid size-10 place-items-center rounded-[14px] bg-ink/5 text-ink-2">
                  <Icon size={17} strokeWidth={1.6} />
                </span>
                <span className="text-caption font-medium">{name}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-(--radius-card) bg-surface p-4 shadow-(--shadow-card)">
            <p className="text-caption text-ink-3">12월 매출 (1~17일)</p>
            <p className="num mt-0.5 text-title-xl font-semibold tracking-tight">
              8,027<span className="text-body-xs">만 원</span>
            </p>
          </div>
        </div>

        {/* 아래 탭: 가운데가 호출 버튼 */}
        <div aria-hidden className="absolute inset-x-3 bottom-5 z-10 flex h-14 items-center justify-around rounded-full bg-surface shadow-(--shadow-card)">
          <IconLayoutGrid size={18} className="text-ink" />
          <IconChartLine size={18} className="text-ink-3" />
          <span className="grid size-11 place-items-center rounded-full bg-accent text-white">
            <IconMicrophone size={18} />
          </span>
          <IconTruck size={18} className="text-ink-3" />
          <IconDots size={18} className="text-ink-3" />
        </div>

        {/* 듣기 시트: 부르면 아래에서 올라오고, 대답이 끝나면 내려간다 */}
        <div
          aria-hidden
          className={`absolute inset-0 z-10 bg-ink/25 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        />
        <div
          aria-hidden
          className={`absolute inset-x-2 bottom-2 z-20 rounded-[32px] bg-surface p-5 pb-8 shadow-(--shadow-window) transition-[transform,opacity] duration-500 ${
            open ? "translate-y-0 opacity-100" : "translate-y-[110%] opacity-0"
          }`}
        >
          <div className="flex items-center gap-3">
            <VoiceLevel on={speaking} className="flex size-9 items-center justify-center gap-1 rounded-full bg-accent">
              {[0, 1, 2].map((k) => (
                <i key={k} className="voice-bar h-5 w-1 rounded-full bg-white" />
              ))}
            </VoiceLevel>
            <p className="text-body-s font-semibold">{phase === 0 ? "듣고 있어요" : phase === 1 ? "받아 적는 중" : "대답하는 중"}</p>
          </div>
          <p className={`mt-4 min-h-6 text-body-s font-medium ${phase === 1 ? "caret" : ""}`}>
            {phase === 0 ? <span className="text-ink-3">무엇을 도와드릴까요?</span> : typed}
          </p>
          <div className={`grid transition-[grid-template-rows,opacity] duration-500 ${phase === 2 ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
            <div className="overflow-hidden">
              <p className="mt-3 rounded-[16px] bg-accent-soft p-3.5 text-body-xs">{cur.a}</p>
              <span className="mt-3 grid h-10 place-items-center rounded-full bg-ink text-label font-medium text-white">{cur.act}</span>
            </div>
          </div>
        </div>
      </Phone>

      <div aria-hidden>
        <p className="text-label text-ink-3">이렇게 물어봅니다</p>
        <ul className="mt-3 border-t border-line">
          {qa.map((x, k) => (
            <li
              key={x.q}
              className={`flex items-center gap-3 border-b border-line py-4 text-body-m transition-colors duration-500 ${
                k === i ? "text-ink" : "text-ink-3"
              }`}
            >
              <span className={`size-1.5 rounded-full transition-colors duration-500 ${k === i ? "bg-accent" : "bg-transparent"}`} />
              “{x.q}”
            </li>
          ))}
          {["이번 달 미수금 얼마야?", "망원점 매출 왜 떨어졌어?"].map((q) => (
            <li key={q} className="flex items-center gap-3 border-b border-line py-4 text-body-m text-ink-3">
              <span className="size-1.5" />“{q}”
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
