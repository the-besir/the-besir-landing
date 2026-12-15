"use client";

import { useEffect, useRef } from "react";

/*
 * 말소리 파동. 가는 세로 막대가 위아래로 번지며 가운데가 가장 크다.
 * 일정하게 출렁이면 로딩처럼 보여서, 말할 때처럼 음절마다 세게 튀고 낱말 사이에 잦아든다.
 * 이웃 막대끼리는 값이 이어져서 물결 모양을 유지한다. 장식이라 읽어 주지 않는다.
 */
const COUNT = 57;
const MID = (COUNT - 1) / 2;

// 가운데가 높은 종 모양. 막대의 기본 길이다.
const envelope = Array.from({ length: COUNT }, (_, i) => {
  const d = (i - MID) / (MID * 0.62);
  return Math.max(0.06, Math.exp(-d * d));
});

export function VoiceWave({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((it) => (it.style.transform = "scaleY(0.8)"));
      return;
    }
    let timer = 0;
    let pause = 0;
    let visible = false;
    const tick = () => {
      if (!visible) return;
      if (pause > 0) pause -= 1;
      else if (Math.random() < 0.12) pause = 1 + Math.floor(Math.random() * 2);
      const level = pause > 0 ? 0.15 : 0.5 + Math.random() * 0.5;
      // 매번 다른 물결 두 겹을 겹쳐서 이웃 막대가 함께 움직이게 한다
      const p1 = Math.random() * 6.28;
      const p2 = Math.random() * 6.28;
      const f1 = 0.18 + Math.random() * 0.14;
      const f2 = 0.45 + Math.random() * 0.3;
      items.forEach((it, i) => {
        const shape = 0.62 + 0.24 * Math.sin(i * f1 + p1) + 0.14 * Math.sin(i * f2 + p2);
        const v = Math.max(0.16, Math.min(1, level * shape * 1.25 + (Math.random() - 0.5) * 0.12));
        it.style.transform = `scaleY(${v.toFixed(2)})`;
      });
      timer = window.setTimeout(tick, 110 + Math.random() * 90);
    };
    // 보일 때만 움직인다
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      window.clearTimeout(timer);
      if (visible) tick();
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className={`voice-wave ${className}`}>
      {envelope.map((e, i) => (
        <i key={i} style={{ height: `${Math.round(e * 100)}%`, opacity: 0.2 + e * 0.8 }} />
      ))}
    </div>
  );
}
