"use client";

import Image from "next/image";
import { IconStar } from "@tabler/icons-react";
import { Cursor } from "./parts";
import { Big, Block, DeltaTag, Seg, Sheet, Tag } from "./product";
import { useRoll, useScene, useTyped } from "./use-scene";

/*
 * 배달앱: 왼쪽은 네 곳의 배달 매출 합계, 오른쪽은 리뷰와 AI 답글.
 * 로고는 각 회사가 앱스토어에 올린 공식 앱 아이콘(public/delivery)이고, 행사 띠는 뺐다. 합계는 12월 누적 8,027만(sample-data) 가운데 배달 몫 2,086만.
 */
const APPS = [
  { name: "배민", logo: "baemin", share: 47, won: "980만", diff: 6, color: "var(--mark)" },
  { name: "쿠팡이츠", logo: "coupangeats", share: 31, won: "647만", diff: 12, color: "color-mix(in oklab, var(--mark) 68%, white)" },
  { name: "요기요", logo: "yogiyo", share: 14, won: "292만", diff: -2, color: "color-mix(in oklab, var(--mark) 42%, white)" },
  { name: "땡겨요", logo: "ddangyo", share: 8, won: "167만", diff: 18, color: "color-mix(in oklab, var(--mark) 24%, white)" },
];
const REVIEW = "배달이 늦어서 국이 식었어요. 맛은 좋았는데 아쉬워요.";
const REPLY = "식은 채로 받으셔서 속상하셨죠. 포장과 출발 시간을 바로 챙기겠습니다. 다음에는 따뜻하게 보내 드릴게요.";
const DONE = [
  { app: "배민", store: "본점", star: 5, text: "국물이 진하고 포장도 꼼꼼해요." },
  { app: "땡겨요", store: "망원점", star: 5, text: "수육이 부드러워요. 또 시킬게요!" },
];
// 0 리뷰 도착 · 1 답글 작성 · 2 초안 완성 · 3 승인 누름 · 4 등록됨 · 5 가려진 채 처음으로
const SCENE = [1200, 2800, 1600, 700, 3800, 500];

const Stars = ({ n }: { n: number }) => (
  <span className="num inline-flex items-center gap-1 text-label font-semibold">
    <IconStar size={14} fill="var(--yellow-500)" strokeWidth={0} /> {n}
  </span>
);

export function DeliveryDemo() {
  const { ref, step } = useScene(SCENE, 4);
  const hidden = step === 5;
  const done = step === 4;
  const reply = useTyped(REPLY, step === 1, step >= 2 && !hidden, 28);
  const need = Math.round(useRoll(done ? 2 : 3, 400));

  return (
    <div ref={ref} role="img" aria-label="배민, 쿠팡이츠, 요기요, 땡겨요의 배달 매출을 한 번에 보고, 배달앱 리뷰에 더비서가 쓴 답글을 승인해 등록하는 화면">
      <Sheet>
        <div aria-hidden className="grid gap-3 sm:gap-4 lg:grid-cols-2">
          <Block className="flex flex-col p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <p className="text-title-s font-semibold">배달 매출</p>
              <Seg items={["일", "월", "연"]} on={1} />
            </div>
            <p className="mt-5 text-body-xs text-ink-2">12월 1~17일 · 배달앱 4곳</p>
            <Big unit="만" className="mt-1">2,086</Big>
            <p className="mt-3 flex items-center gap-2 text-label text-ink-2">
              <DeltaTag value={7} /> 11월 같은 기간
            </p>
            <div className="mt-6 flex h-4 gap-0.5 overflow-hidden rounded-full">
              {APPS.map((a) => (
                <i key={a.name} className="block basis-0" style={{ flexGrow: a.share, background: a.color }} />
              ))}
            </div>
            <ul className="mt-auto pt-4">
              {APPS.map((a, i) => (
                <li key={a.name} className={`num flex h-12 items-center gap-2 text-body-s sm:gap-3 lg:h-14 ${i ? "border-t border-line" : ""}`}>
                  <Image
                    src={`/delivery/${a.logo}.webp`}
                    alt=""
                    width={128}
                    height={128}
                    unoptimized
                    draggable={false}
                    className="size-7 rounded-[8px] ring-1 ring-line"
                  />
                  <b className="font-semibold">{a.name}</b>
                  <span className="text-label text-ink-2">{a.share}%</span>
                  <span className="ml-auto font-semibold">{a.won}</span>
                  <span className="flex w-14 justify-end">
                    <DeltaTag value={a.diff} />
                  </span>
                </li>
              ))}
            </ul>
          </Block>

          <Block className="flex flex-col p-5 sm:p-7">
            <div className="flex h-10 items-center justify-between gap-3">
              <p className="text-title-s font-semibold">
                배달앱 리뷰 <span className="num ml-1 text-(--hf)">{need}</span>
              </p>
              <p className="text-label text-ink-2">답글 달 것</p>
            </div>
            <div className={`mt-4 rounded-[16px] bg-surface p-4 transition-opacity duration-300 sm:p-5 ${hidden ? "opacity-0" : ""}`}>
              <p className="flex items-center gap-2 text-label">
                <b className="font-semibold">쿠팡이츠</b>
                <span className="text-ink-2">성수점</span>
                <Stars n={2} />
                <span className="ml-auto">{done ? <Tag tone="good">등록됨</Tag> : <Tag tone="bad">부정</Tag>}</span>
              </p>
              <p className="mt-2 text-body-s text-pretty">{REVIEW}</p>
              <div className="mt-3 rounded-[12px] bg-sunken p-4">
                <p className="text-label font-medium text-ink-2">더비서 답글</p>
                <div className="relative mt-1 text-body-s text-pretty">
                  <p className="invisible">{REPLY}</p>
                  <p className={`absolute inset-0 ${step === 1 ? "caret" : ""}`}>{reply}</p>
                </div>
              </div>
              <div className="relative mt-3 flex justify-end gap-2">
                <span className="nx-btn bg-sunken">다시 쓰기</span>
                <span
                  className={`nx-btn min-w-28 transition-[background-color,color,transform] duration-200 ${step === 3 ? "scale-[0.97]" : ""} ${
                    done ? "bg-good-soft text-good-ink" : step >= 2 ? "bg-ink text-white" : "bg-sunken text-ink-3"
                  }`}
                >
                  {done ? "등록했어요" : "승인하고 등록"}
                </span>
                <Cursor show={step === 2 || step === 3} press={step === 3} />
              </div>
            </div>
            <ul className="mt-2">
              {DONE.map((r, i) => (
                <li key={r.app} className={`px-1 py-3 ${i ? "border-t border-line" : ""}`}>
                  <p className="flex items-center gap-2 text-label">
                    <b className="font-semibold">{r.app}</b>
                    <span className="text-ink-2">{r.store}</span>
                    <Stars n={r.star} />
                    <Tag tone="good" className="ml-auto">답글 등록됨</Tag>
                  </p>
                  <p className="mt-1 truncate text-body-xs text-ink-2">{r.text}</p>
                </li>
              ))}
            </ul>
          </Block>
        </div>
      </Sheet>
    </div>
  );
}
