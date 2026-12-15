import Image from "next/image";

/*
 * 게시물 사진. 생성한 예시 이미지이고 실제 매장 사진이 아니다.
 * 0 국밥 · 1 수육 · 2 순대국 · 3 겉절이는 초안에 크게 쓰고(640px), 4~11은 계정 격자에만 쓴다.
 * 파일은 미리 줄여 둔 WebP다. 큰 것 640px, 작은 것(-s) 200px.
 * unoptimized: 서버에서 다시 변환하지 않고 파일 그대로 내보낸다. 이미지 변환 비용이 들지 않는다.
 */
export const DISH_COUNT = 12;

export function Dish({ v, small = false, className = "size-full" }: { v: number; small?: boolean; className?: string }) {
  const px = small ? 200 : 640;
  return (
    <Image
      src={`/sns/dish-${v % DISH_COUNT}${small ? "-s" : ""}.webp`}
      alt=""
      width={px}
      height={px}
      unoptimized
      draggable={false}
      className={`object-cover ${className}`}
    />
  );
}
