import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

// 내부 개발 명세라 검색에 노출하지 않는다.
export const metadata: Metadata = {
  title: "개발 명세 | 더비서",
  robots: { index: false, follow: false },
};

export default function SpecLayout({ children }: LayoutProps<"/spec">) {
  return <div className={`spec-root ${notoSansKr.variable}`}>{children}</div>;
}
