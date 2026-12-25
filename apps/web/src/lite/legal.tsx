import { APP_URL } from '@/lite/intro/wrap';

/** 라이트 약관은 앱에 있는 원본을 연다 (더비서 약관과 다른 문서) */
export const LEGAL_DOCS = [
  { href: `${APP_URL}/terms`, title: '이용약관' },
  { href: `${APP_URL}/privacy`, title: '개인정보 처리방침' },
  { href: `${APP_URL}/refund`, title: '환불 정책' },
  { href: `${APP_URL}/third-party`, title: '개인정보 제3자 제공 동의' },
];

/** 회사 정보. 라이트 앱의 lib/legal.ts 와 같은 값 */
export function CompanyFooter({ className }: { className?: string }) {
  return (
    <footer className={className}>
      <p>상호 더비서 · 대표자 박진수 · 사업자등록번호 309-04-96056</p>
      <p>주소 서울특별시 서대문구 이화여대7길 37, 3층 가71호 (대현동)</p>
      <p>고객센터 010-6631-1118 · thebesir.info@gmail.com</p>
    </footer>
  );
}
