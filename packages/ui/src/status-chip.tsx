import type { HTMLAttributes } from "react";

/**
 * 더비서의 고유 디테일: AI가 만든 것은 항상 "초안"에서 시작해 사람이 "승인"해야 나간다.
 * 랜딩의 제품 화면과 본문 모두 이 칩 하나로 상태를 표시한다.
 */
export type Status = "draft" | "approved" | "scheduled" | "posted" | "alert" | "live";

const label: Record<Status, string> = {
  draft: "초안",
  approved: "승인됨",
  scheduled: "예약됨",
  posted: "게시됨",
  alert: "확인 필요",
  live: "실시간",
};

const tone: Record<Status, string> = {
  draft: "bg-ink/6 text-ink-2",
  approved: "bg-good/12 text-good-ink",
  scheduled: "bg-info/12 text-info-ink",
  posted: "bg-ink text-white",
  alert: "bg-bad/12 text-bad-ink",
  live: "bg-good/12 text-good-ink",
};

const dot: Record<Status, string> = {
  draft: "bg-ink-3",
  approved: "bg-good",
  scheduled: "bg-info",
  posted: "bg-white",
  alert: "bg-bad",
  live: "bg-good",
};

export function StatusChip({
  status,
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { status: Status }) {
  return (
    <span
      data-status={status}
      className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-caption font-medium whitespace-nowrap transition-[background-color,color] duration-300 ${tone[status]} ${className}`}
      {...props}
    >
      <span className={`size-1.5 rounded-full transition-colors duration-300 ${dot[status]}`} />
      {children ?? label[status]}
    </span>
  );
}
