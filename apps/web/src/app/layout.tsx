import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

export const metadata: Metadata = {
  title: "더비서 | 프랜차이즈 브랜드의 24시간 AI 비서",
  description:
    "전 매장 매출 · 마케팅 · 리뷰 · 발주를 한 화면에. 데이터로 성장하고, 반복 업무는 AI가 합니다.",
  openGraph: {
    title: "더비서 | 프랜차이즈 브랜드의 24시간 AI 비서",
    description: "데이터로 성장하고, 반복 업무는 AI가 합니다.",
    locale: "ko_KR",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
