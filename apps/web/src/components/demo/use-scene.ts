"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 제품 화면 애니메이션의 장면 진행기.
 * durations[i] = i번째 장면이 머무는 시간(ms). 화면에 보일 때만 돌고, 끝나면 처음으로 돌아간다.
 * 움직임 줄이기 설정이면 poster 장면(결과가 다 보이는 장면)에 멈춰 있다.
 */
export function useScene(durations: number[], poster: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(poster);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStep(0);
          setPlaying(true);
        } else {
          setPlaying(false);
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setStep((s) => (s + 1) % durations.length), durations[step]);
    return () => window.clearTimeout(id);
  }, [playing, step, durations]);

  return { ref, step, playing };
}

/** active인 동안 text를 한 글자씩 친다. 꺼지면 비운다. */
export function useTyped(text: string, active: boolean, done: boolean, speed = 70) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), speed);
    // 장면이 끝나면 다음 재생을 위해 비워 둔다
    return () => {
      window.clearInterval(id);
      setN(0);
    };
  }, [active, text, speed]);
  if (done) return text;
  return active ? text.slice(0, n) : "";
}

/** 숫자가 바뀌면 이전 값에서 새 값으로 굴러간다. */
export function useRoll(target: number, ms = 700) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (start === target) return;
    const dur = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = dur === 0 ? 1 : Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      const cur = start + (target - start) * e;
      from.current = cur;
      setV(cur);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

/**
 * useScene과 같지만 몇 바퀴째인지(cycle)도 알려 준다.
 * 바퀴마다 내용이 달라지는 화면(게시물이 하나씩 쌓이는 화면)에 쓴다.
 * 화면에 들어올 때마다 새 바퀴를 0번 장면부터 시작한다. 움직임 줄이기면 0바퀴 poster 장면에 멈춘다.
 */
export function useLoop(durations: number[], poster: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState({ step: poster, cycle: 0 });
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAt((p) => ({ step: 0, cycle: p.cycle + 1 }));
          setPlaying(true);
        } else {
          setPlaying(false);
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(
      () => setAt((p) => (p.step + 1 >= durations.length ? { step: 0, cycle: p.cycle + 1 } : { ...p, step: p.step + 1 })),
      durations[at.step],
    );
    return () => window.clearTimeout(id);
  }, [playing, at, durations]);

  return { ref, step: at.step, cycle: at.cycle, playing };
}

/** 화면에 보이는 동안만 true. 움직임 줄이기면 계속 false다. */
export function useInView(threshold = 0.3) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}
