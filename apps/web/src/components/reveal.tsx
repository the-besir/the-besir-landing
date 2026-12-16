"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

// 화면에 들어올 때 한 번, 흐릿한 상태에서 또렷하게 올라온다. 모양은 globals.css의 .rv
export function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "p" | "span" | "h2" | "h3";
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          el.dataset.in = "1";
          io.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const T = Tag as "div";
  return (
    <T ref={ref as React.Ref<HTMLDivElement>} className={`rv ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties}>
      {children}
    </T>
  );
}
