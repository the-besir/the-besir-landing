"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useInView } from "./use-scene";

/*
 * 매장 반경. 제목 칩과 지도 화면이 같은 값을 보고 같은 박자로 바뀐다.
 * 둘 중 하나라도 화면에 보이면 1 → 5 → 10 → 30km로 돈다.
 * 움직이기 전과 움직임 줄이기에서는 가장 넓은 30km에 멈춰 있다.
 */
export const RADIUS_KM = [1, 5, 10, 30] as const;
const HOLD = 2800;
const LAST = RADIUS_KM.length - 1;

let index: number = LAST;
let started = false;
let watchers = 0;
let timer = 0;
const listeners = new Set<() => void>();

function set(next: number) {
  index = next;
  listeners.forEach((l) => l());
}
function watch() {
  watchers += 1;
  if (watchers === 1) {
    if (!started) {
      started = true;
      set(0);
    }
    timer = window.setInterval(() => set((index + 1) % RADIUS_KM.length), HOLD);
  }
  return () => {
    watchers -= 1;
    if (watchers === 0) window.clearInterval(timer);
  };
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** 지금 반경의 순서(0~3). active인 동안 시간이 흐른다 */
export function useRadius(active: boolean) {
  useEffect(() => (active ? watch() : undefined), [active]);
  return useSyncExternalStore(subscribe, () => index, () => LAST);
}

/** 제목 칩 안의 숫자. 자릿수가 바뀌면 칩 너비도 부드럽게 따라간다 */
export function RadiusText() {
  const { ref, inView } = useInView(0.5);
  const km = String(RADIUS_KM[useRadius(inView)]);
  return (
    <span ref={ref}>
      <span className="sr-only">1km, 5km, 10km, 30km</span>
      <span aria-hidden className="num inline-flex">
        <span className="inline-block text-right transition-[width] duration-300" style={{ width: `${km.length}ch` }}>
          <span key={km} className="rise-in inline-block">
            {km}
          </span>
        </span>
        km
      </span>
    </span>
  );
}
