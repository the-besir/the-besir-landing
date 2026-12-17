"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { SpecBrand, SpecGuide } from "./brands";
import type { SpecTocItem } from "./load-spec";

type Props = {
  brands: SpecBrand[];
  guides: SpecGuide[];
  activeSlug: string;
  toc: SpecTocItem[];
};

// 본문에서 지금 보고 있는 h2 를 찾는다.
function useActiveHeading(ids: string[]) {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const headings = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    const update = () => {
      let current = headings[0].id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= 120) current = heading.id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [ids]);

  return active;
}

export function SpecSidebar({ brands, guides, activeSlug, toc }: Props) {
  const [ids] = useState(() => toc.map((item) => item.id));
  const activeId = useActiveHeading(ids);
  const [open, setOpen] = useState(false);
  // 지금 문서의 목차 펼침. 마지막 상태를 기억한다.
  const [tocOpen, setTocOpen] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 저장된 값은 마운트 뒤에만 읽을 수 있다
    if (localStorage.getItem("spec-toc-open") === "0") setTocOpen(false);
  }, []);
  const toggleToc = () =>
    setTocOpen((value) => {
      localStorage.setItem("spec-toc-open", value ? "0" : "1");
      return !value;
    });

  // 지금 문서 줄 오른쪽의 접기 · 펴기 버튼
  const tocToggle =
    toc.length > 0 ? (
      <button
        type="button"
        onClick={toggleToc}
        aria-expanded={tocOpen}
        aria-controls="spec-toc"
        aria-label={tocOpen ? "목차 접기" : "목차 펴기"}
        className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-ink"
      >
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`h-4 w-4 transition-transform ${tocOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <path d="M5 8l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    ) : null;

  const tocList =
    toc.length > 0 && tocOpen ? (
      <ol id="spec-toc" className="mt-1 mb-3 ml-[1.9rem] border-l border-line">
        {toc.map((item) => {
          const current = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={() => setOpen(false)}
                aria-current={current ? "location" : undefined}
                className={`-ml-px block border-l-2 py-1.5 pr-2 pl-4 text-[13px] leading-snug transition-colors ${
                  current
                    ? "border-brand font-semibold text-brand"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ol>
    ) : null;

  return (
    <>
      {/* 모바일: 상단 바에서 목차 열기 */}
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <Link href="/spec" className="text-sm font-bold text-ink">
          더비서 개발 명세
        </Link>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="spec-nav"
          className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink"
        >
          {open ? "닫기" : "목차"}
        </button>
      </div>

      <nav
        id="spec-nav"
        aria-label="브랜드 · 가이드와 목차"
        className={`${open ? "block" : "hidden"} border-b border-line bg-subtle md:sticky md:top-0 md:block md:h-screen md:w-72 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0`}
      >
        <div className="hidden px-5 pt-6 pb-4 md:block">
          <Link href="/" className="text-xs font-medium text-muted hover:text-ink">
            더비서
          </Link>
          <p className="mt-1 text-base font-bold text-ink">개발 명세</p>
        </div>

        <ul className="space-y-1 px-3 py-3 md:pt-0">
          {brands.map((brand) => {
            const isActive = brand.slug === activeSlug;
            return (
              <li key={brand.slug}>
                <div className="relative">
                  <Link
                    href={`/spec/${brand.slug}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-lg py-2 pr-10 pl-2 transition-colors ${
                      isActive ? "bg-white shadow-sm ring-1 ring-line" : "hover:bg-white/70"
                    }`}
                  >
                    <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-md bg-white ring-1 ring-line">
                      <Image
                        src={brand.logo}
                        alt=""
                        width={44}
                        height={28}
                        className="h-7 w-11 object-contain"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-ink">{brand.name}</span>
                      <span className="block truncate text-xs text-muted">{brand.tagline}</span>
                    </span>
                  </Link>
                  {isActive && tocToggle}
                </div>

                {isActive && tocList}
              </li>
            );
          })}
        </ul>

        {guides.length > 0 && (
          <>
            <p className="px-5 pt-3 pb-1 text-xs font-semibold text-muted">운영 가이드</p>
            <ul className="space-y-1 px-3 pb-6">
              {guides.map((guide) => {
                const isActive = guide.slug === activeSlug;
                return (
                  <li key={guide.slug}>
                    <div className="relative">
                      <Link
                        href={`/spec/${guide.slug}`}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className={`block rounded-lg py-2 pr-10 pl-3 transition-colors ${
                          isActive ? "bg-white shadow-sm ring-1 ring-line" : "hover:bg-white/70"
                        }`}
                      >
                        <span className="block truncate text-sm font-bold text-ink">{guide.name}</span>
                        <span className="block truncate text-xs text-muted">{guide.tagline}</span>
                      </Link>
                      {isActive && tocToggle}
                    </div>
                    {isActive && tocList}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </nav>
    </>
  );
}
