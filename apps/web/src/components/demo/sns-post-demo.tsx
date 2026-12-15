"use client";

import { Check, Grid3x3, Menu, SquarePlay, UserSquare } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { StatusChip } from "@the-besir/ui/status-chip";
import { Dish } from "./dish";
import { BRAND, Cursor, Panel, Phone } from "./parts";
import { useLoop, useRoll } from "./use-scene";

/*
 * 게시물 한 편이 만들어져 계정에 쌓이는 과정.
 * 0 뼈대(초안 쓰는 중) · 1 사진과 글이 채워짐 · 2 초안 완성, 커서가 옴 · 3 승인 누름
 * 4 사진이 계정 격자로 날아가고 채널이 하나씩 체크됨 · 5 게시됨
 * 한 바퀴에 한 편씩 올라가고, 계정의 게시물은 줄지 않고 계속 쌓인다.
 */
const SCENE = [1400, 2400, 1000, 320, 980, 2100];
const FLY_MS = 860;

/*
 * 초안 문구는 세 줄이다. 첫 줄은 손님 상황으로 시작하는 짧은 한마디, 둘째 줄은 지역과 메뉴가 들어간 설명,
 * 셋째 줄은 시간 · 위치. 태그는 4개(인스타그램은 게시물당 5개까지): 지역+메뉴, 지역+상황, 메뉴, 브랜드.
 */
const drafts = [
  {
    v: 0,
    title: "점심 특선",
    lines: ["점심 메뉴 아직 못 정한 분", "성수동에서 14시간 끓인 돼지국밥, 특선으로 나갑니다.", "평일 11:00~14:00 · 성수역 3번 출구 4분"],
    tags: ["성수국밥", "성수동점심", "돼지국밥"],
  },
  {
    v: 1,
    title: "저녁 수육",
    lines: ["오늘 삶은 건 오늘 끝", "성수 퇴근길에 수육 한 접시. 하루 40접시만 삶습니다.", "저녁 17:00부터 · 다 나가면 마감"],
    tags: ["성수수육", "성수동저녁", "수육"],
  },
  {
    v: 2,
    title: "비 오는 날",
    lines: ["비 오는 날 제일 먼저 나가는 메뉴", "성수동 순대국, 얼큰한 맛과 맑은 맛 둘 다 끓여 두었습니다.", "오늘 21:30까지 · 포장 됩니다"],
    tags: ["성수순대국", "비오는날", "순대국"],
  },
  {
    v: 3,
    title: "아침 준비",
    lines: ["방금 무쳤습니다", "성수 국밥집 겉절이는 매일 아침 새로 합니다. 지금이 제일 아삭해요.", "리필은 편하게 말씀해 주세요"],
    tags: ["성수동맛집", "겉절이", "국밥반찬"],
  },
];
const WORD_MS = 60;
// 인스타그램 문구는 글자 크기 · 굵기를 줄마다 바꿀 수 없다. 세 줄 모두 같은 모양으로, 줄바꿈만 쓴다
const LINE = "text-body-xs text-pretty sm:text-body-m";
const channels = ["인스타그램", "스레드", "네이버 플레이스"];
// 계정에 이미 올라가 있던 게시물
const older = [6, 4, 8, 11, 5, 9, 7, 10, 2, 3, 1];
const BASE_COUNT = 128;

export function SnsPostDemo() {
  const { ref, step, cycle } = useLoop(SCENE, 5);
  const draft = drafts[cycle % drafts.length];
  const [landed, setLanded] = useState(0);
  const imgRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);

  // 지금까지 올라간 게시물: 이번 바퀴 것은 날아가기 시작할 때 자리를 잡는다
  const newest = Math.max(0, step >= 4 ? cycle : cycle - 1);
  const posts = [
    ...Array.from({ length: newest + 1 }, (_, k) => ({ id: newest - k, v: drafts[(newest - k) % drafts.length].v })),
    ...older.map((v, k) => ({ id: -1 - k, v })),
  ].slice(0, 12);
  const inFlight = step === 4 && landed !== cycle;
  const count = useRoll(BASE_COUNT + newest - (inFlight ? 1 : 0), 500);

  // 초안의 사진이 계정 격자의 첫 칸으로 날아간다. 두 자리를 재서 그 사이를 움직인다
  useEffect(() => {
    if (step !== 4) return;
    const root = ref.current;
    const src = imgRef.current;
    const grid = gridRef.current;
    const fly = flyRef.current;
    if (!root || !src || !grid || !fly) return;
    const R = root.getBoundingClientRect();
    const s = src.getBoundingClientRect();
    const g = grid.getBoundingClientRect();
    const scale = (g.width - 4) / 3 / s.width;
    const dx = g.left - s.left;
    const dy = g.top - s.top;
    Object.assign(fly.style, {
      display: "block",
      left: `${s.left - R.left}px`,
      top: `${s.top - R.top}px`,
      width: `${s.width}px`,
      height: `${s.height}px`,
    });
    const anim = fly.animate(
      [
        { transform: "translate(0px, 0px) scale(1) rotate(0deg)", borderRadius: "14px" },
        {
          transform: `translate(${dx * 0.42}px, ${dy * 0.42 - 36}px) scale(${1 + (scale - 1) * 0.5}) rotate(-5deg)`,
          borderRadius: "14px",
          offset: 0.45,
        },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(0deg)`, borderRadius: `${Math.round(2 / scale)}px` },
      ],
      { duration: FLY_MS, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "forwards" },
    );
    const done = cycle;
    anim.onfinish = () => {
      fly.style.display = "none";
      setLanded(done);
    };
    return () => {
      anim.cancel();
      fly.style.display = "none";
    };
  }, [step, cycle, ref]);

  const filled = step >= 1;
  const sent = step >= 4;
  // 줄마다 낱말로 쪼개고, 낱말이 몇 번째로 올라오는지 이어서 센다
  const lines = draft.lines.map((l) => l.split(" "));
  const before = lines.map((_, i) => lines.slice(0, i).reduce((n, l) => n + l.length, 0));
  const wordCount = lines.reduce((n, l) => n + l.length, 0);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="AI가 쓴 게시물 초안에 사진과 글이 채워지고, 승인하면 매장 계정의 게시물 목록에 하나씩 올라가는 화면"
      className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16"
    >
      {/* 초안을 쓰는 본사 화면 */}
      <div aria-hidden className="mock rounded-(--radius-window) bg-app p-3 shadow-(--shadow-window) ring-1 ring-line sm:p-4">
        <Panel className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-body-s font-semibold">게시물 초안</p>
              <p className="mt-0.5 truncate text-caption text-ink-3">성수점 · {draft.title}</p>
            </div>
            <StatusChip status={sent ? "posted" : "draft"}>
              {sent ? "게시됨" : step === 0 ? "쓰는 중" : "AI 초안"}
            </StatusChip>
          </div>

          <div className="mt-4 grid grid-cols-[112px_minmax(0,1fr)] gap-4 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] sm:gap-5">
            {/* 사진: 뼈대 → 사진 → 날아간 뒤 빈자리 */}
            <div ref={imgRef} className="relative aspect-square self-start overflow-hidden rounded-(--radius-inner) bg-sunken">
              <div className={`skel absolute inset-0 transition-opacity duration-300 ${step === 0 ? "opacity-100" : "opacity-0"}`} />
              <div
                key={cycle}
                className={`absolute inset-0 transition-[opacity,transform,filter] ${
                  sent ? "opacity-0 duration-0" : filled ? "scale-100 opacity-100 blur-none duration-700" : "scale-105 opacity-0 blur-sm duration-700"
                }`}
              >
                <Dish v={draft.v} />
              </div>
              <div
                className={`absolute inset-0 grid place-items-center transition-opacity duration-500 ${
                  step === 5 ? "opacity-100 delay-200" : "opacity-0"
                }`}
              >
                <p className="flex flex-col items-center gap-1.5 text-center text-caption font-medium text-ink-2 sm:flex-row sm:text-label">
                  <span className="grid size-4 place-items-center rounded-full bg-good text-white">
                    <Check size={10} strokeWidth={3.2} />
                  </span>
                  계정에 올라갔어요
                </p>
              </div>
            </div>

            {/* 글: 뼈대와 글이 같은 자리를 쓴다. 아래 두 줄은 무엇을 어디에 올리는지 */}
            <div className="flex flex-col">
              <div className="grid min-h-28 sm:min-h-36">
                <div className={`[grid-area:1/1] pt-1.5 transition-opacity duration-300 ${step === 0 ? "opacity-100" : "opacity-0"}`}>
                  <div className="skel h-3.5 w-1/2 rounded-full" />
                  <div className="skel mt-3 h-3.5 w-full rounded-full" />
                  <div className="skel mt-3 h-3.5 w-3/5 rounded-full" />
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {["w-20", "w-24", "w-16", "w-20"].map((w, k) => (
                      <div key={k} className={`skel h-6 rounded-full ${w}`} />
                    ))}
                  </div>
                </div>
                {/* 글은 채워지기 전에도 자리를 차지한다: 채워질 때 카드 높이가 바뀌지 않는다 */}
                <div key={`${cycle}-${filled}`} className={`[grid-area:1/1] ${filled ? "" : "invisible"}`}>
                  {lines.map((ws, i) => (
                    <p key={i} className={LINE}>
                      {ws.map((w, k) => (
                        <span key={k} className={`inline-block ${filled ? "rise-in" : ""}`} style={{ animationDelay: `${300 + (before[i] + k) * WORD_MS}ms` }}>
                          {w}
                          {k < ws.length - 1 ? "\u00a0" : ""}
                        </span>
                      ))}
                    </p>
                  ))}
                  <ul className="mt-3 flex flex-wrap gap-1.5 pb-4">
                    {[...draft.tags, BRAND.name].map((t, k) => (
                      <li
                        key={t}
                        className={`rounded-full bg-accent-soft px-2.5 py-1 text-caption font-medium text-accent-ink ${filled ? "rise-in" : ""}`}
                        style={{ animationDelay: `${300 + wordCount * WORD_MS + k * 90}ms` }}
                      >
                        #{t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <dl className="mt-auto hidden divide-y divide-line border-t border-line text-label sm:block">
                {[
                  ["형식", "피드 카드 · 스토리 영상"],
                  ["계정", "morak.seongsu"],
                  ["게시", "승인하면 바로"],
                ].map(([k, v]) => (
                  <div key={k} className="flex h-10 items-center justify-between gap-3">
                    <dt className="text-ink-3">{k}</dt>
                    <dd className="relative font-medium">
                      <span className={`transition-opacity duration-300 ${filled ? "opacity-100" : "opacity-0"}`}>{v}</span>
                      <span className={`skel absolute top-1/2 right-0 h-3.5 w-24 -translate-y-1/2 rounded-full transition-opacity duration-300 ${step === 0 ? "opacity-100" : "opacity-0"}`} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-line pt-4">
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
              {channels.map((c, k) => (
                <li key={c} className="flex items-center gap-1.5 text-caption font-medium text-ink-2">
                  <span
                    className={`grid size-4 place-items-center rounded-full transition-[background-color,box-shadow,transform] duration-300 ${
                      sent ? "scale-100 bg-good text-white" : "scale-90 ring-1 ring-line-strong ring-inset"
                    }`}
                    style={{ transitionDelay: sent ? `${FLY_MS - 260 + k * 150}ms` : "0ms" }}
                  >
                    <Check
                      size={10}
                      strokeWidth={3.2}
                      className={`transition-opacity duration-200 ${sent ? "opacity-100" : "opacity-0"}`}
                      style={{ transitionDelay: sent ? `${FLY_MS - 260 + k * 150}ms` : "0ms" }}
                    />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
            <div className="relative ml-auto flex gap-2">
              <span className="grid h-9 place-items-center rounded-full px-4 text-label font-medium text-ink-2 ring-1 ring-line-strong">
                다시 쓰기
              </span>
              <span
                className={`grid h-9 min-w-28 place-items-center rounded-full px-4 text-label font-medium transition-[background-color,color,transform] duration-200 ${
                  step === 3 ? "scale-[0.96]" : ""
                } ${sent ? "bg-good/12 text-good-ink" : step >= 2 ? "bg-ink text-white" : "bg-ink/10 text-ink-3"}`}
              >
                {sent ? "게시했어요" : "승인하고 게시"}
              </span>
              <Cursor show={step === 2 || step === 3} press={step === 3} />
            </div>
          </div>
        </Panel>
      </div>

      {/* 매장 계정: 올린 게시물이 첫 칸에 들어오고 나머지는 한 칸씩 밀린다 */}
      <div aria-hidden>
        <Phone>
          <div className="pt-11">
            <div className="flex h-11 items-center justify-between px-4">
              <p className="text-body-s font-semibold tracking-tight">morak.seongsu</p>
              <Menu size={20} strokeWidth={1.8} />
            </div>
            <div className="flex items-center gap-5 px-4 pt-1">
              <span className="grid size-16 shrink-0 place-items-center rounded-full bg-ink text-title-m font-semibold text-white ring-2 ring-accent ring-offset-2 ring-offset-app">
                모
              </span>
              <dl className="grid flex-1 grid-cols-3 text-center">
                {[
                  ["게시물", Math.round(count).toLocaleString()],
                  ["팔로워", "2,481"],
                  ["팔로잉", "312"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dd className="text-body-m font-semibold tracking-[-0.02em]">{v}</dd>
                    <dt className="text-caption text-ink-2">{k}</dt>
                  </div>
                ))}
              </dl>
            </div>
            <p className="mt-3 px-4 text-label font-semibold">{BRAND.name} 성수점</p>
            <p className="px-4 text-label text-ink-2">매일 11:00 ~ 21:30 · 연무장길</p>
            <div className="mt-3 grid grid-cols-3 border-b border-line text-ink-3">
              <span className="grid h-10 place-items-center border-b-2 border-ink text-ink">
                <Grid3x3 size={20} strokeWidth={1.8} />
              </span>
              <span className="grid h-10 place-items-center">
                <SquarePlay size={20} strokeWidth={1.8} />
              </span>
              <span className="grid h-10 place-items-center">
                <UserSquare size={20} strokeWidth={1.8} />
              </span>
            </div>
            <div ref={gridRef} className="relative h-96">
              {posts.map((p, k) => {
                const hidden = p.id === cycle && inFlight;
                const fresh = p.id === cycle && step >= 4 && !inFlight && cycle > 0;
                return (
                  <div
                    key={p.id}
                    className="absolute top-0 left-0 aspect-square w-[calc((100%-4px)/3)] bg-sunken transition-transform duration-700"
                    style={{ transform: `translate(calc(${k % 3} * (100% + 2px)), calc(${Math.floor(k / 3)} * (100% + 2px)))` }}
                  >
                    <div className={hidden ? "size-full opacity-0" : "size-full"}>
                      <Dish v={p.v} small />
                    </div>
                    <span
                      className={`absolute bottom-1.5 left-1.5 rounded-full bg-white px-2 py-0.5 text-caption font-semibold text-ink transition-[opacity,transform] duration-300 ${
                        fresh ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
                      }`}
                    >
                      방금
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </Phone>
      </div>

      {/* 날아가는 사진 */}
      <div
        ref={flyRef}
        aria-hidden
        className="pointer-events-none absolute z-30 hidden origin-top-left overflow-hidden shadow-(--shadow-window) will-change-transform"
      >
        <Dish v={draft.v} />
      </div>
    </div>
  );
}
