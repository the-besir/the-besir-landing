import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://the-besir.info"),
  title: "더비서 | 프랜차이즈 브랜드의 24시간 AI 비서",
  description:
    "전 매장 매출 · 마케팅 · 리뷰 · 발주를 한 화면에. 데이터로 성장하고, 반복 업무는 AI가 합니다.",
  openGraph: {
    title: "더비서 | 프랜차이즈 브랜드의 24시간 AI 비서",
    description: "데이터로 성장하고, 반복 업무는 AI가 합니다.",
    locale: "ko_KR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f5f4f1",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        {/* 제품과 같은 글꼴. 한글은 쓰이는 글자만 나눠 받는 dynamic subset */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
