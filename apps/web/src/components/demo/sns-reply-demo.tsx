"use client";

import { Flag, Heart } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { StatusChip } from "@the-besir/ui/status-chip";
import { Dish } from "./dish";
import { BRAND, Panel } from "./parts";
import { useInView, useRoll } from "./use-scene";

/*
 * 내 게시물에 댓글이 달리면 답글이 달린다.
 * 댓글이 아래에서 올라오고 → 답글 자리가 열려 점 세 개가 뛰고 → 답글이 써진다.
 * 불만과 사실 확인이 필요한 질문은 답하지 않고 사람에게 보고한다. 하루 답글은 30개까지.
 */
type Comment = {
  who: string;
  via: "인스타그램" | "스레드";
  tint: string;
  text: string;
  reply?: string;
  report?: string;
};
const feed: Comment[] = [
  { who: "sungsu_lunch", via: "인스타그램", tint: "var(--green-100)", text: "점심 특선 몇 시까지 주문돼요?", reply: "평일 오후 2시까지 주문하실 수 있어요. 기다리고 있을게요." },
  { who: "jiyun.eats", via: "인스타그램", tint: "var(--violet-100)", text: "국물 색 좀 봐. 오늘 저녁은 여기다", reply: "오늘 저녁에 뵐게요. 국물은 아침부터 끓여 두었어요." },
  { who: "daily_mangwon", via: "스레드", tint: "var(--yellow-100)", text: "지난주에 갔는데 30분 넘게 기다렸어요. 좀 아쉽네요", report: "대기 시간 불만" },
  { who: "seongsu.runner", via: "인스타그램", tint: "var(--cobalt-100)", text: "러닝 끝나고 먹는 국밥이 최고", reply: "달리고 난 뒤 한 그릇, 저희도 제일 좋아하는 조합이에요." },
  { who: "oneul.mwo", via: "스레드", tint: "var(--red-100)", text: "여기는 겉절이 때문에 가요", reply: "겉절이는 매일 아침 새로 무쳐요. 더 필요하시면 편하게 말씀해 주세요." },
  { who: "mina_kim", via: "인스타그램", tint: "var(--green-100)", text: "주말에 주차 되나요?", report: "주차 문의 · 사실 확인" },
  { who: "bap.sim", via: "스레드", tint: "var(--violet-100)", text: "부모님 모시고 가기 좋을까요?", reply: "어르신들이 특히 좋아하세요. 편한 자리로 안내해 드릴게요." },
  { who: "hoon_table", via: "인스타그램", tint: "var(--cobalt-100)", text: "수육 사진 보고 바로 저장했어요", reply: "저장 감사해요. 수육은 저녁에 나오니 넉넉하게 오세요." },
];
const START_REPLIED = 11;
const LIMIT = 30;
const GAP = 3300; // 댓글이 달리는 간격
const THINK = 950; // 댓글 → 답글 쓰기 시작
const WRITE = 1350; // 점 세 개 → 답글

function Row({ c, instant, onDone }: { c: Comment; instant: boolean; onDone: (c: Comment) => void }) {
  const [open, setOpen] = useState(instant);
  const [phase, setPhase] = useState(instant ? 2 : 0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);
  useEffect(() => {
    if (instant) return;
    const r = requestAnimationFrame(() => setOpen(true));
    const a = window.setTimeout(() => setPhase(1), THINK);
    const b = window.setTimeout(() => {
      setPhase(2);
      done.current(c);
    }, THINK + WRITE);
    return () => {
      cancelAnimationFrame(r);
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [instant, c]);

  const answer = c.reply ?? "";
  const words = answer.split(" ");
  return (
    <div className={`grid transition-[grid-template-rows,opacity] duration-500 ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
      <div className="min-h-0 overflow-hidden">
        <div className="pt-5">
          <div className="flex items-start gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full text-caption font-semibold text-ink-2" style={{ background: c.tint }}>
              {c.who[0].toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-caption text-ink-3">
                <b className="text-label font-semibold text-ink">{c.who}</b> · {c.via}
              </p>
              <p className="text-body-xs">{c.text}</p>
            </div>
            <Heart
              size={16}
              strokeWidth={1.8}
              className={`mt-1 shrink-0 transition-[color,fill,transform] duration-300 ${
                phase === 2 && c.reply ? "scale-110 fill-accent text-accent" : "fill-transparent text-ink-3"
              }`}
            />
          </div>

          {/* 답글 자리: 쓰기 시작할 때 다 쓴 크기로 열리고, 그 안에서 점이 글로 바뀐다 */}
          <div className={`grid transition-[grid-template-rows,opacity] duration-500 ${phase >= 1 ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
            <div className="min-h-0 overflow-hidden">
              {c.reply ? (
                <div className="mt-2 ml-11 flex items-start gap-2 rounded-[16px] rounded-tl-[4px] bg-accent-soft p-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-caption font-semibold text-white">모</span>
                  <div className="relative min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-caption font-semibold">
                      {BRAND.name} 성수점
                      <span className="rounded-full bg-surface px-1.5 font-medium text-accent-ink">AI 답글</span>
                    </p>
                    <p className="mt-0.5 text-body-xs">
                      {words.map((w, k) => (
                        <span
                          key={k}
                          className={phase === 2 ? (instant ? "inline-block" : "rise-in inline-block") : "invisible inline-block"}
                          style={{ animationDelay: `${k * 70}ms` }}
                        >
                          {w}
                          {k < words.length - 1 ? " " : ""}
                        </span>
                      ))}
                    </p>
                    <span className={`think absolute top-7 left-0 flex gap-1 transition-opacity duration-200 ${phase === 1 ? "opacity-100" : "opacity-0"}`}>
                      <i className="size-1.5 rounded-full bg-accent" />
                      <i className="size-1.5 rounded-full bg-accent" />
                      <i className="size-1.5 rounded-full bg-accent" />
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-2 ml-11 flex items-center gap-2 rounded-[16px] rounded-tl-[4px] bg-sunken p-3 text-ink-2">
                  <Flag size={14} strokeWidth={2} className="shrink-0 text-warn" />
                  <p className="relative text-caption font-medium">
                    <span className={`transition-opacity duration-300 ${phase === 2 ? "opacity-100" : "opacity-0"}`}>
                      답하지 않고 담당자에게 보고했어요
                    </span>
                    <span className={`absolute inset-0 transition-opacity duration-200 ${phase === 1 ? "opacity-100" : "opacity-0"}`}>
                      답해도 되는 댓글인지 보는 중
                    </span>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SnsReplyDemo() {
  const { ref, inView } = useInView(0.3);
  // 처음에는 이미 답한 댓글 두 개가 보인다. 화면에 들어오면 새 댓글이 이어서 달린다
  const [rows, setRows] = useState([
    { key: 0, i: 0, instant: true },
    { key: 1, i: 1, instant: true },
  ]);
  const [replied, setReplied] = useState(START_REPLIED);
  const [reports, setReports] = useState([{ key: -1, who: "yeon_j", why: "알레르기 성분 문의 · 사실 확인" }]);
  const full = replied >= LIMIT;

  useEffect(() => {
    if (!inView || full) return;
    const id = window.setInterval(() => {
      setRows((r) => {
        const last = r[r.length - 1];
        return [...r, { key: last.key + 1, i: (last.i + 1) % feed.length, instant: false }].slice(-5);
      });
    }, GAP);
    return () => window.clearInterval(id);
  }, [inView, full]);

  const onDone = useCallback((c: Comment) => {
    if (c.reply) setReplied((n) => Math.min(LIMIT, n + 1));
    else setReports((r) => [{ key: r[0].key - 1, who: c.who, why: c.report ?? "" }, ...r].slice(0, 3));
  }, []);

  const shown = useRoll(replied, 400);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="게시물에 댓글이 달리면 AI가 답글을 달고, 불만이나 사실 확인이 필요한 질문은 답하지 않고 담당자에게 보고하는 화면"
      className="mock rounded-(--radius-window) bg-app p-3 shadow-(--shadow-window) ring-1 ring-line sm:p-4"
    >
      <div aria-hidden className="grid gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] sm:gap-4">
        <Panel className="flex h-[520px] flex-col overflow-hidden">
          <div className="flex items-center gap-3 border-b border-line p-4">
            <span className="size-10 shrink-0 overflow-hidden rounded-[10px]">
              <Dish v={0} small />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-body-xs font-semibold">성수점 · 점심 특선 게시물</p>
              <p className="text-caption text-ink-3">인스타그램 · 스레드 댓글</p>
            </div>
            <StatusChip status="live">{full ? "오늘 마감" : "실시간"}</StatusChip>
          </div>
          {/* 새 댓글이 아래에 붙고 오래된 것은 위로 밀려 나간다 */}
          <div className="reply-stream flex min-h-0 flex-1 flex-col justify-end overflow-hidden px-4 pb-5">
            {rows.map((r) => (
              <Row key={r.key} c={feed[r.i]} instant={r.instant} onDone={onDone} />
            ))}
          </div>
        </Panel>

        <div className="grid grid-rows-[auto_1fr] gap-3 sm:gap-4">
          <Panel className="p-5">
            <p className="text-caption text-ink-3">오늘 단 답글</p>
            <p className="mt-1 text-h5 font-semibold tracking-[-0.02em]">
              {Math.round(shown)}
              <span className="text-body-s font-medium text-ink-3"> / {LIMIT}개</span>
            </p>
            {/* 하루 30개: 눈금 하나가 답글 하나 */}
            <div className="mt-4 flex gap-0.5">
              {Array.from({ length: LIMIT }, (_, k) => (
                <i
                  key={k}
                  className={`h-6 flex-1 rounded-[2px] transition-[background-color,transform] duration-500 ${
                    k < replied ? "bg-accent" : "bg-ink/8"
                  } ${k === replied - 1 ? "scale-y-125" : ""}`}
                />
              ))}
            </div>
            <p className="mt-3 text-caption text-ink-3">하루 30개를 넘기지 않아요</p>
          </Panel>

          <Panel className="flex flex-col p-5">
            <div className="flex items-center justify-between">
              <p className="text-body-xs font-semibold">사람에게 보고</p>
              <StatusChip status="alert" />
            </div>
            <ul className="relative mt-3 h-36">
              {reports.map((r, k) => (
                <li
                  key={r.key}
                  className="fade-in absolute inset-x-0 top-0 flex h-12 items-center gap-2.5 border-t border-line transition-transform duration-500"
                  style={{ transform: `translateY(${k * 48}px)` }}
                >
                  <Flag size={14} strokeWidth={2} className="shrink-0 text-warn" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-label font-medium">{r.why}</span>
                    <span className="block text-caption text-ink-3">{r.who}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-auto text-caption text-ink-3">불만과 사실 확인이 필요한 질문은 답하지 않아요</p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
