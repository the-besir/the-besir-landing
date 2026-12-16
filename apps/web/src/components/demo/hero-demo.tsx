"use client";

import { Mic } from "lucide-react";
import { AppWindow, BRAND, Delta, Panel } from "./parts";
import { useScene, useTyped } from "./use-scene";

const QUESTION = "어제 1등 매장 어디야?";
// 0 대기 · 1 질문 입력 · 2 생각 · 3 답변(1등 매장에 표시)
const SCENE = [1400, 2300, 900, 5600];

const ranks = [
  { n: 1, store: "성수점", sales: "103.2만", d: 11 },
  { n: 2, store: "본점", sales: "84.6만", d: -6 },
  { n: 3, store: "망원점", sales: "62.2만", d: 4 },
  { n: 4, store: "판교점", sales: "53.5만", d: 35 },
];
const orders: [string, string | null][] = [
  ["성수점", "57.1만"],
  ["본점", "42.8만"],
  ["망원점", null],
  ["판교점", "38.4만"],
];
const reviews: [string, string, number][] = [
  ["성수점", "점심 특선 구성이 너무 좋아요. 자주 오자고 하네요", 5],
  ["본점", "국물이 깊고 깍두기가 맛있어요", 5],
  ["판교점", "웨이팅이 길었지만 직원분이 친절했어요", 4],
];
const menus: [string, number][] = [
  ["얼큰국밥", 250],
  ["수육국밥", 111],
  ["순대국밥", 74],
  ["수육 한 접시", 40],
];
const days = [62, 71, 48, 80, 66, 92, 100, 58, 74, 69, 88, 54, 77, 83, 61, 95, 72];

// fill: 창을 화면 아래까지 늘려, 바깥에서 잘리거나 묻히게 할 때 쓴다
export function HeroDemo({ fill = false }: { fill?: boolean }) {
  const { ref, step } = useScene(SCENE, 3);
  const typed = useTyped(QUESTION, step === 1, step >= 2);
  const answered = step === 3;

  return (
    <div ref={ref} role="img" aria-label={`${BRAND.ai} 대시보드에서 어제 1등 매장을 물어보고 답을 받는 화면`}>
      <AppWindow active="대시보드" className={fill ? "h-[max(560px,calc(100svh-6rem))]" : "h-[520px] sm:h-[600px]"}>
        <div className="p-4 sm:p-6" aria-hidden>
          <p className="text-caption text-ink-3">좋은 아침이에요, 대표님 · 12/3(목)</p>
          <p className="mt-1 text-title-l font-semibold tracking-tight">{BRAND.name} 본사</p>

          {/* 질문 입력: 제품의 주홍 테두리 그대로 */}
          <div className="mt-4 flex h-13 items-center gap-3 rounded-[18px] bg-surface pr-2 pl-5 shadow-(--shadow-card) ring-[1.5px] ring-accent">
            <p className={`min-w-0 flex-1 truncate text-body-s ${typed ? "text-ink" : "text-ink-3"} ${step === 1 ? "caret" : ""}`}>
              {typed || `${BRAND.call}, 하고 물어보세요`}
            </p>
            <span className="grid size-9 place-items-center rounded-[12px] bg-accent text-white">
              <Mic size={18} strokeWidth={1.8} />
            </span>
          </div>

          {/* 답변: 질문을 보낸 뒤에만 열린다. 높이는 grid 행으로 여닫아 아래 내용이 함께 밀린다 */}
          <div
            className={`grid transition-[grid-template-rows,opacity,margin] duration-500 ${
              step >= 2 ? "mt-3 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex gap-3 rounded-[18px] bg-accent-soft p-4">
                <span className="mt-0.5 size-6 shrink-0 rounded-full bg-accent" />
                {answered ? (
                  <p className="rise-in text-body-s text-ink">
                    어제 1등은 <b className="font-semibold">성수점</b>이에요. 매출 103.2만 원으로 지난주 같은 요일보다
                    11% 늘었어요. 부정 리뷰 1건은 답글 초안을 올려 두었어요.
                  </p>
                ) : (
                  <p className="think flex h-6 items-center gap-1" aria-hidden>
                    <i className="size-1.5 rounded-full bg-accent" />
                    <i className="size-1.5 rounded-full bg-accent" />
                    <i className="size-1.5 rounded-full bg-accent" />
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-[1.1fr_1.5fr]">
            <Panel className="p-5">
              <p className="text-label text-ink-3">12월 매출 (1~17일)</p>
              <p className="num mt-1 text-h5 leading-none font-semibold tracking-tight">
                6,783<span className="ml-0.5 text-title-s">만 원</span>
              </p>
              <p className="mt-3 flex gap-3 text-caption text-ink-3">
                <span>지난달 같은 기간 <Delta value={2} /></span>
                <span>작년 <Delta value={-8} /></span>
              </p>
              <div className="mt-4 flex h-14 items-end gap-1">
                {days.map((h, i) => (
                  <span
                    key={i}
                    className={`flex-1 rounded-[3px] ${i === 16 ? "bg-accent" : "bg-accent/25"}`}
                    style={{ height: `${h}%` }}
                  />
                ))}
                {Array.from({ length: 14 }, (_, i) => (
                  <span key={`e${i}`} className="h-0.5 flex-1 rounded-full bg-ink/10" />
                ))}
              </div>
              <p className="mt-3 text-caption text-ink-3">이 속도면 월말 약 1억 2,100만</p>
            </Panel>

            <div>
              <p className="mb-2 px-1 text-body-xs font-semibold">어제 매장 순위</p>
              <div className="grid grid-cols-2 gap-3">
                {ranks.map((r) => {
                  const hit = answered && r.n === 1;
                  return (
                    <Panel
                      key={r.n}
                      className={`p-4 transition-shadow duration-500 ${hit ? "ring-[1.5px] ring-accent" : ""}`}
                    >
                      <span
                        className={`num grid size-6 place-items-center rounded-[8px] text-caption font-semibold transition-colors duration-500 ${
                          hit ? "bg-accent text-white" : r.n === 1 ? "bg-ink text-white" : "bg-ink/6 text-ink-2"
                        }`}
                      >
                        {r.n}
                      </span>
                      <p className="mt-3 text-body-xs font-semibold">{r.store}</p>
                      <p className="num mt-0.5 text-title-m font-semibold tracking-tight">{r.sales}</p>
                      <p className="mt-1 text-caption text-ink-3">
                        지난주보다 <Delta value={r.d} />
                      </p>
                    </Panel>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 아래 줄: 화면이 높을 때 보이고, 히어로 아래로 묻히는 부분 */}
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <Panel className="p-5">
              <div className="flex items-baseline justify-between">
                <p className="text-body-xs font-semibold">오늘 발주</p>
                <p className="text-caption text-ink-3">마감 15:00</p>
              </div>
              <ul className="mt-3 text-label">
                {orders.map(([store, v]) => (
                  <li key={store} className="flex justify-between border-t border-line py-2.5">
                    <span>{store}</span>
                    <span className={`num font-semibold ${v ? "" : "text-bad-ink"}`}>{v ?? "미발주"}</span>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel className="p-5">
              <div className="flex items-baseline justify-between">
                <p className="text-body-xs font-semibold">새 리뷰</p>
                <p className="text-caption text-ink-3">답글 초안 6건</p>
              </div>
              <ul className="mt-3 text-label">
                {reviews.map(([store, text, star]) => (
                  <li key={text} className="border-t border-line py-2.5">
                    <p className="flex justify-between text-caption text-ink-3">
                      <span>{store}</span>
                      <span className="num text-star">★ {star}</span>
                    </p>
                    <p className="mt-0.5 truncate">{text}</p>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel className="p-5">
              <div className="flex items-baseline justify-between">
                <p className="text-body-xs font-semibold">잘 팔리는 메뉴</p>
                <p className="text-caption text-ink-3">어제</p>
              </div>
              <ul className="mt-3 space-y-3.5 pt-1 text-label">
                {menus.map(([name, n]) => (
                  <li key={name}>
                    <p className="flex justify-between">
                      <span>{name}</span>
                      <span className="num font-semibold">{n}개</span>
                    </p>
                    <span className="mt-1.5 block h-1.5 rounded-full bg-ink/6">
                      <span className="block h-full rounded-full bg-accent" style={{ width: `${(n / 250) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      </AppWindow>
    </div>
  );
}
