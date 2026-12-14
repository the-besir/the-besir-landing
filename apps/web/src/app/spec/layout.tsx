import type { Metadata } from "next";

// 내부 개발 명세라 검색에 노출하지 않는다.
export const metadata: Metadata = {
  title: "개발 명세 | 더비서",
  robots: { index: false, follow: false },
};

export default function SpecLayout({ children }: LayoutProps<"/spec">) {
  return children;
}
