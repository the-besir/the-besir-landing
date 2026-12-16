"use client";

import { Cursor } from "./parts";
import { useRoll, useScene } from "./use-scene";

/*
 * 실제 AI 오피스 화면을 옮긴 것: 왼쪽은 사무실 평면(팀 방 · 가운데 복도의 비서실장실과 회의실 · 탕비실),
 * 오른쪽은 실시간 업무 피드와 결재함, 아래는 상태 줄.
 */
// 0 평소 · 1 디자인팀 결과물 도착, 결재함에 올라옴 · 2 승인 누름 · 3 승인됨 · 4 가려진 채 처음으로
const SCENE = [2400, 2600, 700, 4200, 500];

type Team = { name: string; color: string; roles: string[]; cards: string[] };
const T: Record<string, Team> = {
  research: { name: "리서치팀", color: "#5cb8ff", roles: ["키워드", "경쟁사", "시장 조사"], cards: ["주간회의 보고 요청"] },
  design: { name: "디자인팀", color: "#ff9a4d", roles: ["브랜딩", "포스터", "SNS 이미지"], cards: ["리뷰 이벤트 포스터"] },
  sns: { name: "SNS팀", color: "#ffd166", roles: ["플레이스", "인스타그램", "스레드"], cards: ["오늘 소통 목록 찾기", "승인 게시물 올리기"] },
  sales: { name: "매출팀", color: "#9be564", roles: ["일 매출", "성과 분석", "발주 현황"], cards: ["내일 아침 매출 보고"] },
  review: { name: "리뷰팀", color: "#b79bff", roles: ["플레이스", "인스타 댓글", "스레드 댓글"], cards: ["리뷰 답글 초안", "내 글 댓글 답글"] },
  account: { name: "회계팀", color: "#4fd6b8", roles: ["지출 · 비용", "가맹 정산", "월말 정산"], cards: [] },
  web: { name: "AI·홈페이지팀", color: "#ff7eb6", roles: ["모락 AI", "홈페이지", "UI · UX"], cards: [] },
};
const leftRooms = [T.research, T.design, T.sns, T.sales];
const rightRooms = [T.review, T.account, T.web];
const NEW_CARD = "점심 특선 포스터 시안 v3";

const feed = [
  ["11:47", T.sns, "자동 업무", "소통 실행 (11:30 회차) · 자동 완료"],
  ["11:36", T.review, "자동 업무", "내 글 댓글 답글 · 자동 완료"],
  ["10:57", T.sns, "자동 업무", "승인 게시물 올리기 · 자동 완료"],
  ["10:32", T.design, "대표님 지시", "배정 · 점심 특선 포스터"],
] as const;

const inbox = [
  [7, "내일 아침 전체 매출 보고"],
  [9, "리뷰 답글 초안 승인 (6개)"],
  [11, "주간회의 · 대표님 결정 5건"],
] as const;

// 실제 오피스 화면의 도트 직원: 책상에 앉은 모습
function Person({ color, hair = "#3b2a22" }: { color: string; hair?: string }) {
  return (
    <svg width="28" height="24" viewBox="0 0 14 12" shapeRendering="crispEdges" aria-hidden>
      <rect x="4" y="0" width="6" height="2" fill={hair} />
      <rect x="3" y="1" width="1" height="3" fill={hair} />
      <rect x="10" y="1" width="1" height="3" fill={hair} />
      <rect x="4" y="2" width="6" height="4" fill="#f1c9a5" />
      <rect x="5" y="3" width="1" height="1" fill="#1b2230" />
      <rect x="8" y="3" width="1" height="1" fill="#1b2230" />
      <rect x="3" y="6" width="8" height="3" fill={color} />
      <rect x="0" y="9" width="14" height="2" fill="#566074" />
      <rect x="1" y="11" width="1" height="1" fill="#3a4354" />
      <rect x="12" y="11" width="1" height="1" fill="#3a4354" />
    </svg>
  );
}

const ROOM = "rounded-[10px] ring-1 ring-white/6 ring-inset bg-[#121a29] bg-[linear-gradient(#ffffff06_1px,transparent_1px),linear-gradient(90deg,#ffffff06_1px,transparent_1px)] bg-size-[16px_16px]";

function Room({ team, extra, asking }: { team: Team; extra?: boolean | null; asking?: boolean }) {
  const count = team.cards.length + (extra ? 1 : 0);
  return (
    <div className={`${ROOM} p-2`}>
      <div className="flex items-center gap-2">
        <span className="truncate rounded-[4px] px-2 py-0.5 text-caption font-bold text-[#0f141d]" style={{ background: team.color }}>
          {team.name}
        </span>
        <span className="ml-auto hidden h-1.5 w-10 overflow-hidden rounded-full bg-white/10 sm:block">
          <i className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, count * 34)}%`, background: team.color }} />
        </span>
        <span className="num ml-auto shrink-0 text-caption font-bold sm:ml-0" style={{ color: team.color }}>
          {count}건
        </span>
      </div>
      <div className="mt-2 flex justify-between gap-1">
        {team.roles.map((r, k) => (
          <div key={r} className="flex min-w-0 flex-col items-center gap-1">
            <Person color={team.color} hair={k === 1 ? "#6b4a33" : "#3b2a22"} />
            <span className="hidden max-w-full truncate rounded-[4px] bg-[#0b111c] px-1 text-caption text-white/80 ring-1 sm:block" style={{ ["--tw-ring-color" as string]: `${team.color}66` }}>
              {r}
            </span>
          </div>
        ))}
      </div>
      {/* 결과물 보드 */}
      <div className="relative mt-3 flex min-h-15 flex-col gap-1 rounded-[6px] border border-dashed border-white/12 p-1">
        {team.cards.map((c) => (
          <span key={c} className="truncate rounded-[4px] bg-white px-2 py-0.5 text-caption font-medium text-[#0f141d]">
            {c}
          </span>
        ))}
        {extra != null && (
          <span
            className={`truncate rounded-[4px] bg-white px-2 py-0.5 text-caption font-medium text-[#0f141d] transition-[opacity,transform] duration-500 ${extra ? "opacity-100" : "translate-y-1 opacity-0"}`}
          >
            {NEW_CARD}
          </span>
        )}
        <span
          className={`absolute -top-2.5 right-1 rounded-[4px] bg-[#ff9a4d] px-1.5 py-0.5 text-caption font-bold text-[#0f141d] transition-[opacity,transform] duration-300 ${asking ? "opacity-100" : "translate-y-1 opacity-0"}`}
        >
          승인 요청!
        </span>
      </div>
    </div>
  );
}

export function OfficeDemo() {
  const { ref, step } = useScene(SCENE, 3);
  const hidden = step === 4;
  const arrived = step >= 1 && !hidden;
  const approved = step >= 3 && !hidden;
  const waiting = Math.round(useRoll(arrived && !approved ? 4 : 3, 300));
  const done = Math.round(useRoll(approved ? 1 : 0, 300));

  return (
    <div
      ref={ref}
      role="img"
      aria-label="AI 본사 오피스. 팀별 방에서 AI 직원이 일하고, 디자인팀이 올린 포스터 시안이 결재함에 도착해 승인을 누르면 완료로 바뀐다"
      className="overflow-hidden rounded-(--radius-window) bg-[#0a0f19] text-white shadow-(--shadow-window) ring-1 ring-white/10"
    >
      <div aria-hidden>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-white/8 px-4 py-3 text-label">
          <p className="text-body-m font-bold">
            모락국밥 <span className="text-[#ff9a4d]">AI 본사</span>
          </p>
          <span className="flex items-center gap-1.5 rounded-full bg-[#ff6b6b]/10 px-2.5 py-1 text-caption font-bold tracking-[0.04em] text-[#ff6b6b] ring-1 ring-[#ff6b6b]/50">
            <i className="size-1.5 rounded-full bg-[#ff6b6b]" />
            LIVE
          </span>
          <p className="hidden font-medium text-white/70 sm:block">
            AI 직원 <b className="font-bold text-[#4fd6b8]">24명</b> · <b className="font-bold text-[#4fd6b8]">7개 팀</b> · 비서실장 <b className="font-bold text-[#4fd6b8]">1명</b>
          </p>
          <span className="ml-auto hidden items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-caption font-semibold ring-1 ring-white/15 md:flex">
            <i className="size-2 rounded-full bg-[#4fd6b8]" />
            결재 대기 {waiting}건
          </span>
          <p className="ml-auto flex items-center gap-2 rounded-[8px] bg-black/40 px-2.5 py-1 ring-1 ring-white/10 md:ml-0">
            <span className="text-caption text-white/60">오늘</span>
            <span className="font-mono text-title-s font-bold tracking-[0.08em] text-[#4fd6b8]">12:46</span>
          </p>
        </div>

        <div className={`grid gap-3 p-3 transition-opacity duration-300 lg:grid-cols-[1.5fr_1fr] ${hidden ? "opacity-0" : ""}`}>
          <div className="flex flex-col gap-3">
            {/* 사무실 평면: 팀 방 · 복도 · 팀 방 */}
            <div className="grid grid-cols-2 gap-2 rounded-[14px] bg-[#0e1522] p-2 ring-1 ring-white/8 sm:grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)]">
              <div className="flex flex-col gap-2">
                {leftRooms.map((t) => (
                  <Room key={t.name} team={t} extra={t === T.design ? arrived : null} asking={t === T.design && arrived && !approved} />
                ))}
              </div>

              <div className="hidden flex-col gap-2 border-x border-dashed border-white/10 px-2 sm:flex">
                <div className={`${ROOM} p-2`}>
                  <span className="rounded-[4px] px-1.5 py-0.5 text-caption font-bold text-[#ff9a4d] ring-1 ring-[#ff9a4d]/70">비서실장실</span>
                  <div className="mt-3 flex flex-col items-center gap-1 pb-1">
                    <Person color="#f4f5f7" hair="#1b2230" />
                    <span className="rounded-[4px] bg-[#ff9a4d] px-1.5 text-caption font-bold text-[#0f141d]">비서실장</span>
                  </div>
                </div>
                <div className="rounded-[8px] bg-[#0b111c] px-2 py-2 text-center ring-1 ring-[#4fd6b8]/60">
                  <p className="num text-caption font-semibold text-[#4fd6b8]">실시간 · 12:46</p>
                  <p className="num mt-0.5 text-caption font-bold">
                    결재 {waiting} · 자동 7
                  </p>
                </div>
                <div className="relative min-h-24 flex-1 rounded-[10px] bg-[#0f2530]/60 ring-1 ring-[#4fd6b8]/30">
                  <span className="absolute -bottom-2 left-2 rounded-[4px] bg-[#0b111c] px-1.5 py-0.5 text-caption font-bold text-[#4fd6b8] ring-1 ring-[#4fd6b8]/70">회의실</span>
                </div>
                <div className="mt-2 flex min-h-16 flex-col justify-between">
                  <span className="self-start rounded-[4px] px-1.5 py-0.5 text-caption font-semibold text-white/60 ring-1 ring-white/20">로비 · 출입구</span>
                  <span className="self-center rounded-t-[4px] bg-[#143a36] px-2 text-caption font-bold tracking-[0.06em] text-[#4fd6b8]">WELCOME</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {rightRooms.map((t) => (
                  <Room key={t.name} team={t} />
                ))}
                <div className="relative min-h-24 flex-1 overflow-hidden rounded-[10px] bg-[#33241b] p-2 ring-1 ring-white/6 ring-inset">
                  <div className="flex items-center justify-between">
                    <span className="rounded-[4px] bg-[#e0a878] px-2 py-0.5 text-caption font-bold text-[#0f141d]">탕비실</span>
                    <span className="text-caption font-bold tracking-[0.06em] text-[#e0a878]/80">COFFEE</span>
                  </div>
                  <div className="mt-4 flex justify-around">
                    <i className="h-6 w-12 rounded-full bg-[#6b5142]" />
                    <i className="h-6 w-12 rounded-full bg-[#6b5142]" />
                  </div>
                </div>
              </div>
            </div>

            {/* 상태 줄 */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[14px] bg-[#0e1522] py-2 pr-2 pl-4 text-label font-semibold ring-1 ring-white/8">
              {[
                ["자동 업무", 7, "#ff9a4d"],
                ["결재 대기", waiting, "#ff9a4d"],
                ["결재 완료", done, "#4fd6b8"],
              ].map(([k, v, c]) => (
                <p key={k as string} className="text-white/80">
                  {k} <b className="num text-title-s font-bold" style={{ color: c as string }}>{v}</b> 건
                </p>
              ))}
              <p className="hidden text-caption font-medium text-white/50 xl:block">실시간 연결 · 마지막 업데이트 12:44</p>
              <span className="ml-auto rounded-[8px] bg-[#ff9a4d] px-3 py-2 text-label font-bold text-[#0f141d]">+ 업무 지시</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="rounded-[14px] bg-[#0e1522] p-3 ring-1 ring-white/8">
              <div className="flex items-center gap-2 px-1">
                <p className="text-body-s font-bold">실시간 업무 피드</p>
                <span className="ml-auto flex items-center gap-1.5 rounded-full px-2 py-0.5 text-caption font-bold text-[#ff6b6b] ring-1 ring-[#ff6b6b]/50">
                  <i className="size-1.5 rounded-full bg-[#ff6b6b]" />
                  LIVE
                </span>
              </div>
              <ul className="mt-2 space-y-1.5">
                {/* 방금 올라온 소식: 자리를 열며 들어온다 */}
                <li className={`grid transition-[grid-template-rows,opacity] duration-500 ${arrived ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="min-h-0 overflow-hidden">
                    <FeedRow at="12:46" team={T.design} tag="결재 요청" text={`결재 요청 · ${NEW_CARD}`} />
                  </div>
                </li>
                {feed.map(([at, team, tag, text]) => (
                  <li key={at}>
                    <FeedRow at={at} team={team} tag={tag} text={text} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex-1 rounded-[14px] bg-[#0e1522] p-3 ring-1 ring-white/8">
              <div className="flex items-center justify-between px-1">
                <p className="text-body-s font-bold">결재함</p>
                <span className="num rounded-[8px] bg-[#ff9a4d] px-2.5 py-0.5 text-caption font-bold text-[#0f141d]">대기 {waiting}건</span>
              </div>
              <ul className="mt-2 space-y-1.5 text-label font-semibold">
                {/* 새로 올라온 결재: 자리를 열며 들어온다. 테두리는 안쪽으로 그리고, 커서는 접히는 틀 밖에 둔다 */}
                <li className={`relative grid transition-[grid-template-rows,opacity] duration-500 ${arrived ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="min-h-0 overflow-hidden">
                    <div className="flex items-center gap-2 rounded-[8px] bg-white/8 p-2 ring-1 ring-[#ff9a4d]/60 ring-inset">
                      <span className="num grid size-6 shrink-0 place-items-center rounded-[6px] bg-white/10 text-caption">4</span>
                      <span className="min-w-0 flex-1 truncate">{NEW_CARD}</span>
                      <span
                        className={`shrink-0 rounded-[6px] px-2.5 py-1 text-caption font-bold transition-[background-color,color,transform] duration-200 ${
                          step === 2 ? "scale-[0.94]" : ""
                        } ${approved ? "bg-[#4fd6b8] text-[#0f141d]" : "bg-[#ff9a4d] text-[#0f141d]"}`}
                      >
                        {approved ? "승인됨" : "승인 ✓"}
                      </span>
                    </div>
                  </div>
                  <Cursor show={step === 1 || step === 2} press={step === 2} />
                </li>
                {inbox.map(([no, x]) => (
                  <li key={no} className="flex items-center gap-2 rounded-[8px] bg-white/4 p-2">
                    <span className="num grid size-6 shrink-0 place-items-center rounded-[6px] bg-white/10 text-caption">{no}</span>
                    <span className="min-w-0 flex-1 truncate text-white/90">{x}</span>
                    <span className="shrink-0 rounded-[6px] px-2.5 py-1 text-caption font-bold text-[#ff9a4d] ring-1 ring-[#ff9a4d]/60">대기</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeedRow({ at, team, tag, text }: { at: string; team: Team; tag: string; text: string }) {
  return (
    <div className="rounded-[8px] bg-white/4 px-3 py-1.5">
      <p className="flex items-center gap-1.5 text-caption">
        <span className="font-mono font-bold text-[#4fd6b8]">{at}</span>
        <b className="font-bold" style={{ color: team.color }}>{team.name}</b>
        <span className="rounded-full px-1.5 text-white/60 ring-1 ring-white/20">{tag}</span>
      </p>
      <p className="truncate text-label font-semibold">{text}</p>
    </div>
  );
}
