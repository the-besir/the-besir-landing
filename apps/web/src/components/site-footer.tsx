import Link from "next/link";
import { Logo } from "./logo";
import { COMPANY as C } from "@/design/company";

const wrap = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";
const NOTE = "화면 속 브랜드 · 매장 · 숫자는 예시입니다";
const COPY = "© 2026 더비서";
const hover = "transition-colors duration-150 hover:text-ink";

const MENU: { title: string; items: [string, string][] }[] = [
  {
    title: "기능",
    items: [["/#sales", "매출"], ["/#review", "리뷰 답글"], ["/#routine", "정기 보고"], ["/#more", "그 밖의 기능"]],
  },
  {
    title: "자동화",
    items: [["/#sns", "SNS"], ["/#order", "카톡 발주"], ["/#voice", "음성 비서"], ["/#office", "AI 오피스"]],
  },
];
const BIZ = ([
  ["상호", C.legalName],
  ["대표", C.ceo],
  ["사업자등록번호", C.bizNo],
  ["통신판매업 신고", C.mailOrderNo],
  ["개인정보 보호책임자", C.privacyOfficer],
] as [string, string][]).filter(([, v]) => v);

/** 개인정보처리방침은 다른 링크보다 진하게 둔다 */
function Legal() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-ink-2">
      <li>
        <Link href="/terms" className={hover}>이용약관</Link>
      </li>
      <li>
        <Link href="/privacy" className="font-semibold text-ink hover:underline">개인정보처리방침</Link>
      </li>
    </ul>
  );
}
/** 이름과 값이 이어지는 사업자 정보. 줄이 바뀔 때 한 항목이 쪼개지지 않는다 */
function Biz() {
  return (
    <dl className="flex flex-wrap gap-x-5 gap-y-1">
      {BIZ.map(([k, v]) => (
        <div key={k} className="flex gap-1.5">
          <dt className="shrink-0">{k}</dt>
          <dd className="num text-ink-2">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
/** 푸터: 왼쪽 이름과 한 줄 소개, 오른쪽 메뉴와 문의, 아래 사업자 정보 */
export function SiteFooter() {
  return (
    <footer data-sec="footer" data-tone="dark">
      <div className={`${wrap} pt-16 pb-10 sm:pt-20`}>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <Logo className="h-8" />
            <p className="mt-4 text-body-s text-ink-2">프랜차이즈 브랜드의 24시간 AI 비서</p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-[1fr_1fr_2fr]">
            {MENU.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <p className="text-label text-ink-3">{g.title}</p>
                <ul className="mt-3 space-y-2 text-body-s">
                  {g.items.map(([href, name]) => (
                    <li key={href}>
                      <Link href={href} className="text-ink-soft transition-colors duration-150 hover:text-ink">{name}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <div className="col-span-2 sm:col-span-1">
              <p className="text-label text-ink-3">문의</p>
              <ul className="num mt-3 space-y-2 text-body-s text-ink-soft">
                <li><a href={`mailto:${C.email}`} className={hover}>{C.email}</a></li>
                {C.phone && <li>{C.phone} <span className="ml-1 text-ink-3">{C.hours}</span></li>}
                <li className="text-pretty">{C.address}</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-16 border-t border-line pt-6 text-label text-ink-3">
          <Biz />
          <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <Legal />
            <p>{NOTE} · {COPY}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
