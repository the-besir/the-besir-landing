"use client";

import { Heart, MessageCircle, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { BRAND, Panel } from "./parts";
import { useInView, useRoll } from "./use-scene";

/*
 * 지역 소통: 매장 주변 30km 안의 주민 · 가게 계정에 먼저 인사한다.
 * 점 하나가 계정 하나. 차례로 불이 들어오고, 무엇을 했는지 오른쪽에 쌓인다.
 * 하루 인스타그램 40 + 스레드 40 계정에서 멈춘다.
 */
const acts = [
  { label: "팔로우", Icon: UserPlus },
  { label: "좋아요", Icon: Heart },
  { label: "댓글", Icon: MessageCircle },
] as const;
const names = [
  "서울숲 꽃집", "연무장길 공방", "뚝섬 러닝 모임", "성수 필라테스룸", "카페 온도", "한강 자전거 모임",
  "성수동 주민 일기", "서울숲 산책 기록", "뚝섬역 빵집", "성수 가죽 공방", "동네 책방 모음", "왕십리 직장인 점심",
];
// 서버와 브라우저에서 같은 자리가 나오도록 정해진 수열로 점을 놓는다
const dots = Array.from({ length: 36 }, (_, k) => {
  const a = k * 2.399963; // 황금각: 고르게 퍼진다
  const r = 34 + 140 * Math.sqrt((k + 0.5) / 36) + ((k * 37) % 17) - 8;
  return { x: Math.round(200 + Math.cos(a) * r), y: Math.round(200 + Math.sin(a) * r * 0.82) };
});
const RINGS = [60, 120, 180];
const START = { ig: 24, th: 21 };
const LIMIT = 40;
const TICK = 1100;

export function SnsLocalDemo() {
  const { ref, inView } = useInView(0.3);
  const [n, setN] = useState(0); // 화면에 들어온 뒤 인사한 계정 수
  const ig = Math.min(LIMIT, START.ig + Math.ceil(n / 2));
  const th = Math.min(LIMIT, START.th + Math.floor(n / 2));
  const full = ig >= LIMIT && th >= LIMIT;

  useEffect(() => {
    if (!inView || full) return;
    const id = window.setInterval(() => setN((v) => v + 1), TICK);
    return () => window.clearInterval(id);
  }, [inView, full]);

  const igShown = useRoll(ig, 400);
  const thShown = useRoll(th, 400);
  const lit = 10 + n; // 이미 인사해 둔 계정에서 시작
  const live = n > 0 && !full;
  const cur = dots[(lit - 1) % dots.length]; // 방금 인사한 계정
  const log = Array.from({ length: 5 }, (_, k) => n - k).filter((v) => v >= -3);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="매장 주변 30km 안의 주민과 가게 계정에 팔로우, 좋아요, 댓글로 먼저 인사하는 화면"
      className="mock rounded-(--radius-window) bg-app p-3 shadow-(--shadow-window) ring-1 ring-line sm:p-4"
    >
      <div aria-hidden className="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel className="flex flex-col overflow-hidden">
          <p className="px-5 pt-4 text-body-xs font-semibold">
            {BRAND.name} 성수점 <span className="font-normal text-ink-3">주변 30km</span>
          </p>
            <div className="relative my-auto">
              <svg viewBox="0 50 400 300" className="block w-full">
                {RINGS.map((r) => (
                  <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="var(--line-strong)" strokeDasharray="2 6" strokeLinecap="round" />
                ))}
                {dots.map((d, k) => (
                  <circle
                    key={k}
                    cx={d.x}
                    cy={d.y}
                    r="4"
                    className="transition-[fill] duration-500"
                    fill={k < lit ? "var(--accent)" : "color-mix(in srgb, var(--ink) 16%, transparent)"}
                  />
                ))}
                {live && <circle key={n} cx={cur.x} cy={cur.y} r="4" fill="none" stroke="var(--accent)" strokeWidth="2" className="local-ping" />}
              </svg>
              {RINGS.map((r, k) => (
                <span
                  key={r}
                  className="num absolute top-1/2 -translate-x-full -translate-y-full pr-1 pb-1 text-caption text-ink-3"
                  style={{ left: `${(200 + r) / 4}%` }}
                >
                  {(k + 1) * 10}km
                </span>
              ))}
              <span className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-ink text-label font-semibold text-white ring-4 ring-surface">
                모
              </span>
            </div>
        </Panel>

        <div className="grid grid-rows-[auto_1fr] gap-3 sm:gap-4">
          <Panel className="grid grid-cols-2 divide-x divide-line p-5">
            {[
              ["인스타그램", igShown],
              ["스레드", thShown],
            ].map(([k, v], i) => (
              <div key={k as string} className={i ? "pl-5" : ""}>
                <p className="text-caption text-ink-3">{k}</p>
                <p className="mt-1 text-title-xl font-semibold tracking-[-0.02em]">
                  {Math.round(v as number)}
                  <span className="text-label font-medium text-ink-3"> / {LIMIT}</span>
                </p>
              </div>
            ))}
          </Panel>
          <Panel className="p-5">
            <p className="text-body-xs font-semibold">{full ? "오늘 80계정에 인사를 마쳤어요" : "방금 한 인사"}</p>
            <ul className="relative mt-3 h-60 overflow-hidden">
              {log.map((v, k) => {
                const idx = ((v % names.length) + names.length) % names.length;
                const act = acts[((v % 3) + 3) % 3];
                return (
                  <li
                    key={v}
                    className="fade-in absolute inset-x-0 top-0 flex h-12 items-center gap-3 border-t border-line transition-[transform,opacity] duration-500"
                    style={{ transform: `translateY(${k * 48}px)`, opacity: 1 - k * 0.16 }}
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-ink">
                      <act.Icon size={14} strokeWidth={2} />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-label font-medium">{names[idx]}</span>
                    <span className="text-caption text-ink-3">{act.label}</span>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
