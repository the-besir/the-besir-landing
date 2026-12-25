"use client";

import { IconStar } from "@tabler/icons-react";
import { Cursor } from "./parts";
import { useRoll, useScene, useTyped } from "./use-scene";
import { Block, Seg, Sheet, Tag } from "./product";

const REVIEW = "해외여행 다녀와서 얼큰한 게 당겨 남편이랑 왔는데 점심 특선 구성이 너무 좋아요. 저는 오랜만이고 남편은 처음인데 자주 오자고 하네요.";
const REPLY = "오랜만에 찾아주셨는데 점심 특선이 마음에 드셨다니 저희도 기뻐요. 남편분도 처음이셨군요. 다음에 오시면 수육 한 접시도 꼭 드셔 보세요.";
// 0 리뷰 도착 · 1 답글 초안 작성 · 2 초안 완성 · 3 승인 누름 · 4 등록됨 · 5 가려진 채 처음으로
const SCENE = [1200, 3400, 1600, 700, 3800, 500];

function useReply() {
  const { ref, step } = useScene(SCENE, 4);
  const hidden = step === 5;
  const reply = useTyped(REPLY, step === 1, step >= 2 && !hidden, 24);
  const done = step >= 4 && !hidden;
  const need = Math.round(useRoll(done ? 97 : 98, 400));
  return { ref, step, hidden, reply, done, need };
}
type S = Omit<ReturnType<typeof useReply>, "ref">;

function Stars({ n }: { n: number }) {
  return (
    <span className="num inline-flex items-center gap-1 text-label font-semibold">
      <IconStar size={14} fill="var(--yellow-500)" strokeWidth={0} /> {n}
    </span>
  );
}
/** 리뷰 하나와 답글 초안. 승인하면 등록된다 */
function Detail({ s }: { s: S }) {
  return (
    <div className={`flex h-full flex-col transition-opacity duration-300 ${s.hidden ? "opacity-0" : ""}`}>
      <div className="flex items-center gap-2">
        <p className="text-title-s font-semibold">성수점</p>
        <span className="text-label text-ink-2">네이버 리뷰 · 12/17</span>
        <span className="ml-auto">
          <Stars n={5} />
        </span>
      </div>
      <p className="mt-3 text-body-s text-pretty">{REVIEW}</p>
      <div className="mt-5 rounded-[16px] bg-sunken p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <p className="text-label font-medium text-ink-2">답글</p>
          {s.done ? <Tag tone="good">등록됨</Tag> : <Tag className="bg-surface">{s.step === 0 ? "작성 대기" : "더비서 초안"}</Tag>}
        </div>
        <div className="relative mt-2 text-body-s text-pretty">
          <p className="invisible">{REPLY}</p>
          <p className={`absolute inset-0 ${s.step === 1 ? "caret" : ""}`}>{s.reply}</p>
        </div>
      </div>
      <div className="relative mt-auto flex justify-end gap-2 pt-5">
        <span className="nx-btn bg-sunken">다시 쓰기</span>
        <span
          className={`nx-btn min-w-28 transition-[background-color,color,transform] duration-200 ${s.step === 3 ? "scale-[0.97]" : ""} ${
            s.done ? "bg-good-soft text-good-ink" : s.step >= 2 ? "bg-ink text-white" : "bg-sunken text-ink-3"
          }`}
        >
          {s.done ? "등록했어요" : "승인하고 등록"}
        </span>
        <Cursor show={s.step === 2 || s.step === 3} press={s.step === 3} />
      </div>
    </div>
  );
}

const LIST = [
  { store: "성수점", via: "네이버", star: 5, at: "12/17", text: REVIEW },
  { store: "본점", via: "네이버", star: 2, at: "12/17", text: "평소보다 국물이 식어서 나왔어요. 아쉬웠습니다.", bad: true },
  { store: "판교점", via: "네이버", star: 4, at: "12/16", text: "웨이팅이 길었지만 직원분이 친절했어요" },
  { store: "망원점", via: "네이버", star: 5, at: "12/16", text: "국물이 깊고 겉절이가 맛있어요" },
];

/** 리뷰: 왼쪽에서 답글 달 것을 고르고 오른쪽에서 승인 */
export function ReviewDemo() {
  const { ref, ...s } = useReply();
  return (
    <div ref={ref} role="img" aria-label="답글 달 리뷰 목록에서 하나를 열면 더비서가 답글 초안을 쓰고, 승인하면 등록되는 화면">
      <Sheet>
        <div aria-hidden>
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-1 pb-4 sm:px-3">
            <p className="text-title-m font-semibold">
              답글 달 것 <span className="num ml-1 text-(--hf)">{s.need}</span>
            </p>
            <Seg items={["급한 순", "오래된 순", "최근 순"]} on={2} className="hidden sm:inline-flex" />
          </div>
          <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <ul className="hidden space-y-2 md:block">
              {LIST.map((r, i) => (
                <li key={r.store} className={`rounded-[16px] p-4 ${i ? "bg-(--block)" : "bg-surface ring-2 ring-ink ring-inset"}`}>
                  <p className="flex items-center gap-2 text-label">
                    <b className="font-semibold">{r.store}</b>
                    <span className="text-ink-2">{r.via} · {r.at}</span>
                    <span className="ml-auto">{i === 0 && s.done ? <Tag tone="good">등록됨</Tag> : r.bad ? <Tag tone="bad">부정</Tag> : <Stars n={r.star} />}</span>
                  </p>
                  <p className="mt-1.5 truncate text-body-xs text-ink-2">{r.text}</p>
                </li>
              ))}
            </ul>
            <Block className="p-5 sm:p-7">
              <Detail s={s} />
            </Block>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
