import type { Metadata, Viewport } from "next";
import "../../lite/lite.css";

/* 라이트는 더비서와 색 · 글자 단계가 달라서 자기 틀과 스타일을 따로 쓴다 */
export const metadata: Metadata = {
  metadataBase: new URL("https://the-besir.info"),
  title: "더비서 라이트 | 리뷰 답글부터 홀 · 배달 매출까지",
  description:
    "네이버 · 배달앱 리뷰와 인스타 · 스레드 댓글에 더비서가 사장님 말투로 답글을 씁니다. 홀과 배달 매출도 한곳에서 보세요.",
  alternates: { canonical: "/lite" },
  openGraph: {
    title: "더비서 라이트 | 리뷰 답글부터 홀 · 배달 매출까지",
    description: "답글은 더비서가, 사장님은 확인만 하세요.",
    url: "/lite",
    locale: "ko_KR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function LiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
