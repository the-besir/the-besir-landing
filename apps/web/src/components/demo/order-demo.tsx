"use client";

import { IconCheck, IconFileSpreadsheet, IconInbox, IconPackage, IconTruck } from "@tabler/icons-react";
import { useEffect, useRef } from "react";
import { Cursor } from "./parts";
import { Block } from "./product";
import { useLoop } from "./use-scene";

/*
 * 카톡 · 문자 발주 자동 처리: 점주마다 제각각인 말투의 발주를 읽어 표로 옮기고, 엑셀 저장 → 물류 발주 → 택배 접수까지 이어진다.
 * 글에서 읽은 낱말이 실제로 표의 칸으로 날아간다.
 */
// 0 메시지 도착 · 1 훑으며 칠함 · 2 표로 날아감 · 3 애매한 줄에 커서 · 4 누름 · 5 수량 확정, 엑셀 저장 · 6 물류 발주 · 7 택배 접수까지 끝 · 8 비우기
const SCENE = [2700, 2000, 2200, 1300, 260, 1300, 1300, 3600, 400];
const SCAN_MS = 1500;
const FLY_MS = 720;
const STAGGER = 160;

// 글은 [그대로 둘 말, 발주로 읽을 말]을 번갈아 적는다
const chats = [
  { store: "망원점", via: "카톡", at: "오전 9:12", parts: ["", "육수 5통", "이랑 ", "수육 10팩", " 부탁드려요~"] },
  { store: "수원역점", via: "문자", at: "오전 9:14", parts: ["안녕하세요! ", "만두 8봉", ", ", "겉절이 3통", "이요"] },
  { store: "서울숲점", via: "카톡", at: "오전 9:17", parts: ["오늘 비 와서 손님이 없네요 ㅠㅠ"] }, // 발주가 아닌 말은 칠하지 않고 지나간다
  { store: "성수점", via: "카톡", at: "오전 9:20", parts: ["", "육수 여섯통", " 그리고 ", "순대 많이요", " ㅎㅎ"] },
];
const rows = [
  { store: "망원점", item: "사골 육수", qty: "5통" },
  { store: "망원점", item: "수육", qty: "10팩" },
  { store: "수원역점", item: "손만두", qty: "8봉" },
  { store: "수원역점", item: "겉절이", qty: "3통" },
  { store: "성수점", item: "사골 육수", qty: "6통" },
  { store: "성수점", item: "순대", qty: "10팩", ask: true },
];
// 표가 채워진 뒤 저절로 이어지는 일. at = 끝나는 장면
const stages = [
  { name: "엑셀 저장", Icon: IconFileSpreadsheet, at: 5 },
  { name: "물류 발주", Icon: IconTruck, at: 6 },
  { name: "택배 접수", Icon: IconPackage, at: 7 },
];
const words = chats.flatMap((c) => c.parts.filter((_, i) => i % 2 === 1));
// 대화마다 앞에서 몇 개의 낱말이 나왔는지
const before = chats.map((_, i) => chats.slice(0, i).reduce((n, c) => n + Math.floor(c.parts.length / 2), 0));
const COLS = "grid grid-cols-[60px_minmax(0,1fr)_76px_20px] items-center gap-2 sm:grid-cols-[96px_minmax(0,1fr)_88px_24px] sm:gap-4";

export function OrderDemo() {
  const { ref, step, cycle } = useLoop(SCENE, 7);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cellRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const flyRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const clear = step === 8;
  const read = step >= 1 && !clear;
  const moved = step >= 2 && !clear;
  const settled = step >= 5 && !clear;
  const sent = step >= 6 && !clear;
  const done = step >= 7 && !clear;

  // 칠해진 낱말이 표의 품목 칸으로 하나씩 날아간다. 두 자리를 재서 그 사이를 움직인다
  useEffect(() => {
    const root = ref.current;
    if (step !== 2 || !root) return;
    const R = root.getBoundingClientRect();
    const anims = words.map((_, k) => {
      const from = wordRefs.current[k]?.getBoundingClientRect();
      const to = cellRefs.current[k]?.getBoundingClientRect();
      const fly = flyRefs.current[k];
      if (!from || !to || !fly) return null;
      const x0 = from.left - R.left;
      const y0 = from.top - R.top;
      const x1 = to.left - R.left;
      const y1 = to.top - R.top;
      return fly.animate(
        [
          { transform: `translate(${x0}px, ${y0}px)`, opacity: 1 },
          { transform: `translate(${x0 + (x1 - x0) * 0.5}px, ${y0 + (y1 - y0) * 0.5 - 28}px)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${x1}px, ${y1}px)`, opacity: 1, offset: 0.9 },
          { transform: `translate(${x1}px, ${y1}px)`, opacity: 0 },
        ],
        { duration: FLY_MS, delay: k * STAGGER, easing: "cubic-bezier(0.45, 0, 0.2, 1)" },
      );
    });
    return () => anims.forEach((a) => a?.cancel());
  }, [step, ref]);

  const status = done ? "처리 완료" : settled ? "처리 중" : step >= 3 && !clear ? "확인 필요 1건" : step === 1 || step === 2 ? "읽는 중" : "새 발주 대기";

  return (
    <div
      ref={ref}
      role="img"
      aria-label="점주들이 카톡과 문자로 보낸 발주 글에서 더비서가 매장, 품목, 수량을 읽어 표로 옮기고, 수량이 애매한 한 줄만 본사가 확인하면 엑셀 저장, 물류 발주, 택배 접수까지 이어지는 화면"
      className="mock nx relative rounded-(--radius-window) bg-surface p-3 shadow-(--shadow-window) ring-1 ring-line sm:p-4"
    >
      <div aria-hidden className="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* 점주들이 보낸 메시지. 메신저 화면을 캡처한 그림처럼 읽는다 */}
        <div className="relative flex flex-col overflow-hidden rounded-[24px] bg-[#dbe4ec] p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <IconInbox size={16} strokeWidth={2} className="text-ink-2" />
            <p className="text-body-xs font-semibold">들어온 발주</p>
            <span className="text-caption text-ink-2">카톡 3 · 문자 1</span>
          </div>
          <ul key={cycle} className={`mt-4 flex flex-1 flex-col justify-between gap-3 transition-opacity duration-300 ${clear ? "opacity-0" : ""}`}>
            {chats.map((c, i) => (
              <li key={c.store} className="rise-in flex gap-2.5" style={{ animationDelay: `${200 + i * 560}ms` }}>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-caption font-semibold text-white sm:size-9">{c.store[0]}</span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-caption text-ink-2">
                    {c.store} 점주
                    <span className={`rounded-[4px] px-1 font-medium ${c.via === "문자" ? "bg-ink/80 text-white" : "bg-surface/70 text-ink-2"}`}>{c.via}</span>
                  </p>
                  <div className="mt-1 flex flex-wrap items-end gap-x-2 gap-y-1">
                    <p className="rounded-[16px] rounded-tl-[4px] bg-surface px-3 py-2 text-body-xs shadow-(--shadow-card) sm:px-4 sm:text-body-m">
                      {c.parts.map((t, j) => {
                        if (j % 2 === 0) return t;
                        const k = before[i] + (j - 1) / 2;
                        return (
                          <span
                            key={j}
                            ref={(el) => {
                              wordRefs.current[k] = el;
                            }}
                            className={`read-mark whitespace-nowrap ${read ? "is-read" : ""}`}
                            style={{ transitionDelay: step === 1 ? `${200 + (SCAN_MS * (i + 0.8)) / 4.6 + (k % 2) * 120}ms` : "0ms" }}
                          >
                            {t}
                          </span>
                        );
                      })}
                    </p>
                    <span className="text-caption text-ink-2">{c.at}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {/* 캡처를 위에서 아래로 훑는 빛 */}
          {step === 1 && <span className="scan-line" style={{ animationDuration: `${SCAN_MS}ms` }} />}
        </div>

        {/* 읽은 내용이 채워지는 발주표 */}
        <Block className="flex flex-col p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-body-s font-semibold">오늘 발주</p>
            <span
              key={status}
              className={`fade-in rounded-[6px] px-2 py-1 text-caption font-medium ${
                done ? "bg-good-soft text-good-ink" : step >= 3 && step < 5 ? "bg-warn-soft text-warn-ink" : "bg-sunken text-ink-2"
              }`}
            >
              {status}
            </span>
          </div>

          <div className={`${COLS} mt-3 border-b border-line-strong pb-2 text-caption text-ink-3`}>
            <span>매장</span>
            <span>품목</span>
            <span className="text-right">수량</span>
            <span />
          </div>
          <ul>
            {rows.map((r, k) => {
              const late = step === 2 ? `${k * STAGGER + FLY_MS * 0.86}ms` : "0ms";
              const fade = `transition-opacity duration-300 ${moved ? "opacity-100" : "opacity-0"}`;
              const asking = r.ask && !settled;
              return (
                <li key={k} className={`${COLS} relative h-10 border-b border-line text-label sm:h-12 sm:text-body-s`}>
                  <span className={`truncate text-ink-2 ${fade}`} style={{ transitionDelay: late }}>{r.store}</span>
                  <span
                    ref={(el) => {
                      cellRefs.current[k] = el;
                    }}
                    className={`truncate font-medium ${fade}`}
                    style={{ transitionDelay: late }}
                  >
                    {r.item}
                  </span>
                  <span className={`relative flex justify-end ${fade}`} style={{ transitionDelay: late }}>
                    {asking ? (
                      <span
                        className={`rounded-[8px] bg-warn-soft px-2 py-1 text-caption font-semibold whitespace-nowrap text-warn-ink transition-transform duration-150 ${step === 4 ? "scale-[0.94]" : ""}`}
                      >
                        수량 확인
                      </span>
                    ) : (
                      <span className={`num font-semibold ${r.ask ? "rise-in" : ""}`}>{r.qty}</span>
                    )}
                    {r.ask && <Cursor show={step === 3 || step === 4} press={step === 4} />}
                  </span>
                  <span
                    className={`grid size-5 place-items-center justify-self-end rounded-full bg-good text-white transition-[opacity,transform] duration-300 ${sent ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
                    style={{ transitionDelay: sent ? `${k * 90}ms` : "0ms" }}
                  >
                    <IconCheck size={12} strokeWidth={3} />
                  </span>
                </li>
              );
            })}
          </ul>

          {/* 표 다음에 이어지는 세 가지 일. 왼쪽부터 차례로 끝난다 */}
          <ol className="mt-auto grid grid-cols-3 pt-5">
            {stages.map(({ name, Icon, at }, k) => {
              const ok = step >= at && !clear;
              return (
                <li key={name} className="relative flex flex-col items-center gap-1.5">
                  {k > 0 && (
                    <span className="absolute top-4 right-1/2 mr-6 h-0.5 w-[calc(100%-48px)] -translate-y-1/2 overflow-hidden rounded-full bg-sunken">
                      <span className={`block h-full origin-left bg-good transition-transform duration-500 ${ok ? "scale-x-100" : "scale-x-0"}`} />
                    </span>
                  )}
                  <span
                    className={`grid size-8 place-items-center rounded-full transition-colors duration-300 ${ok ? "bg-good text-white" : "bg-sunken text-ink-3"}`}
                    style={{ transitionDelay: ok && k > 0 ? "400ms" : "0ms" }}
                  >
                    <Icon size={16} strokeWidth={2} />
                  </span>
                  <span
                    className={`text-label font-medium transition-colors duration-300 ${ok ? "text-ink" : "text-ink-3"}`}
                    style={{ transitionDelay: ok && k > 0 ? "400ms" : "0ms" }}
                  >
                    {name}
                  </span>
                </li>
              );
            })}
          </ol>
        </Block>

        {words.map((w, k) => (
          <span
            key={w}
            ref={(el) => {
              flyRefs.current[k] = el;
            }}
            className="pointer-events-none absolute top-0 left-0 z-20 rounded-[8px] bg-accent px-2 py-0.5 text-label font-semibold whitespace-nowrap text-white opacity-0 shadow-(--shadow-card)"
          >
            {w}
          </span>
        ))}
      </div>
    </div>
  );
}
