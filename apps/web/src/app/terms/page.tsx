import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { COMPANY } from "@/design/company";

// 목업: 실제 약관이 나오면 본문을 바꾸고 robots 줄을 지운다
export const metadata: Metadata = {
  title: "이용약관 | 더비서",
  robots: { index: false },
};

const SECTIONS = [
  ["1. 목적", "이 약관이 다루는 서비스와 적용 범위를 적습니다."],
  ["2. 용어", "서비스, 고객사, 이용자, 콘텐츠처럼 약관에서 쓰는 말을 정의합니다."],
  ["3. 이용 계약", "계약이 맺어지는 시점, 기간, 갱신 방법을 적습니다."],
  ["4. 서비스 제공과 변경", "제공하는 기능, 점검과 중단, 변경을 알리는 방법을 적습니다."],
  ["5. 이용 요금", "요금, 결제일, 환불 기준을 적습니다."],
  ["6. AI가 만든 결과물", "초안의 확인과 승인 책임, 결과물의 권리를 적습니다."],
  ["7. 양쪽의 의무", "더비서와 고객사가 각각 지켜야 할 일을 적습니다."],
  ["8. 해지", "해지 방법과 해지 뒤 자료 처리를 적습니다."],
  ["9. 책임의 범위", "책임을 지는 경우와 지지 않는 경우를 적습니다."],
  ["10. 분쟁 해결", "준거법과 관할 법원을 적습니다."],
];

export default function TermsPage() {
  return (
    <>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 text-[15px] leading-7 text-ink-2 sm:px-6">
        <Link href="/" className="text-sm font-bold text-ink">
          더비서
        </Link>
        <h1 className="mt-6 text-2xl font-extrabold text-ink">이용약관</h1>
        <p className="mt-4 rounded-[12px] bg-sunken p-4 text-ink">이 페이지는 자리만 잡아 둔 목업이며, 아직 효력이 없습니다.</p>
        {SECTIONS.map(([title, body]) => (
          <section key={title}>
            <h2 className="mt-10 text-lg font-bold text-ink">{title}</h2>
            <p className="mt-3">{body}</p>
          </section>
        ))}
        <h2 className="mt-10 text-lg font-bold text-ink">문의</h2>
        <p className="mt-3">
          <a className="text-accent-ink underline" href={`mailto:${COMPANY.email}`}>
            {COMPANY.email}
          </a>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
