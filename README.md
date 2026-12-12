# the-besir-landing

더 비서 랜딩 페이지 — pnpm + Turborepo 모노레포

## 구조

```
apps/
  web/                  # Next.js 랜딩 페이지 (@the-besir/web)
packages/
  ui/                   # 공용 React 컴포넌트 (@the-besir/ui)
  typescript-config/    # 공용 tsconfig (@the-besir/typescript-config)
```

## 시작하기

```bash
pnpm install
pnpm dev            # 전체 dev 서버 (web: http://localhost:3000)
pnpm build          # 전체 빌드
pnpm lint
pnpm check-types

pnpm --filter @the-besir/web dev   # 특정 앱만
```

## Vercel 배포

Root Directory 를 `apps/web` 로 지정하면 된다(모노레포 자동 감지).
