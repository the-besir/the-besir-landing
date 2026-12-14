# 안성깍두기 개발 명세

> 작성 2026-12-12 · 갱신 2026-12-13. 원본: `the-besir/brand-anseong-kkakdugi/docs/PLAN.md`, `DESIGN.md`.

## 개요

- 브랜드: 안성깍두기 (쭈꾸미 전문점 프랜차이즈). 가맹본부 주식회사 푸름에프엔비.
- 지금: 구글 시트 + Apps Script 기반 본사앱(app.anseongkkakdugi.com), 점주앱(owner.anseongkkakdugi.com), 어사이드 루틴 ①~⑫로 운영.
- 목표: 같은 기능을 더비서 표준 구조(server · admin · portal · agent · 앱)로 다시 만들어 브랜드 전용 시스템으로 넘긴다. 시스템과 AI 계정은 브랜드 소유이고, 더비서는 개발·유지보수를 맡는다.
- 기준 자료: 기존 깍두기 코드(2026-12-11), demo.anseongkkakdugi.com 분석, 점주 계정 사용 동의서.

### 레포 위치

```
GitHub the-besir (Organization)
├─ brand-anseong-kkakdugi   ← 이 레포. 안성깍두기 전용 server·admin·portal·agent·앱
├─ brand-<다음 브랜드>
├─ core                     (나중에) 두 번째 브랜드가 생기면 공통 코드를 여기로 분리
└─ the-besir-landing        더비서 랜딩
```

- 지금은 브랜드가 하나뿐이라 **공통 코드도 이 레포 `packages/` 안에 둔다.** 두 번째 브랜드를 시작할 때 `packages/`를 `core` 레포로 옮겨 GitHub Packages로 배포하고, 이 레포는 버전을 지정해 받아 쓴다.
- 그래서 처음부터 `packages/`는 안성깍두기 전용 내용을 넣지 않는다. 브랜드 전용 규칙은 `server`·`admin`·`portal` 안이나 `brand.config.ts`에 둔다.

## 범위

### 1차에 만드는 것
- 기존 본사앱(app.anseongkkakdugi.com) 메뉴 중 `ai`를 뺀 14개
- 점주앱(owner.anseongkkakdugi.com) 기능 전부 . 점주앱은 웹앱 그대로 iOS·Android 앱으로도 낸다
- 전자서명 페이지(기존 본사앱 `sign.html`)
- 브랜드 홈페이지(anseongkkakdugi.com): 우리가 관리한다. 창업 문의 신청서를 server 로 연결
- AI 오피스 화면(기존 office.anseongkkakdugi.com): 본사 콘솔 상단 `AI 본사` 탭(/office)으로 합친다. 기록은 server 실행 기록으로 바꾼다
- 승인함, 루틴 관리, 맥미니 수집기, iOS·Android 앱

### 2차로 미루는 것
AI 대화, 음성(TTS/STT), 화면 지시(어사이드 ②), AI 답글 초안, AI 모드 브라우저, MCP, 크레딧.
AI가 들어갈 자리(`server`의 ai 모듈, agent의 `ai.run` 처리기)만 만들어 둔다. AI는 Claude만 쓰고, 브랜드 대표 명의 구독으로 server가 직접 부른다. 맥미니 실행은 예비로 둔다.

## 서비스 구성도

```
 본사 (PC·앱)          점주 (앱·모바일웹)
     │                      │
  admin (Vercel)        portal (Vercel)
     └──────────┬───────────┘
                │ HTTPS (JWT)
          server (Cloudtype) ──── Supabase Postgres (이 브랜드 전용)
           │  │  │                Redis (BullMQ·캐시·OTP)
           │  │  └─ S3 호환 스토리지 (사진·계약서 PDF·게시물 미디어)
           │  └──── 외부 API: Meta(IG·Threads), Google Calendar, Solapi, 카카오 로컬
           │
           │ ← outbound 연결 (작업 가져가기·결과 올리기)
       agent (맥미니) ── Playwright ── 키움POS·오케이포스·제때·네이버 스마트플레이스·카카오채널·오픈업
           ├ AI 실행 (예비. 기본은 server 가 Claude 를 직접 호출)
           └ macOS 키체인: 외부 계정 비밀번호 (여기에만 저장)

  (나중) 더비서 control ←→ server /ops API, 상태 보고, 운영자 SSO
```

| 구성 | 역할 | 기술 |
|---|---|---|
| server | API, 권한, 스케줄(루틴), 수집기 작업 배정, 외부 API 호출 | NestJS 11, Prisma 7, BullMQ, socket.io |
| admin | 본사 콘솔 | Next.js 16 (App Router), 기존 본사앱 UI (`packages/ui`) |
| portal | 점주 포털 | Next.js 16, 기존 UI, 모바일 우선 |
| agent | 로그인이 필요한 사이트 수집·입력 | Node 22, Playwright, launchd |
| ios / aos | WebView 셸, 푸시 | Swift / Kotlin (baby-rang 구조) |

### 원칙
1. **외부로 나가는 행동은 전부 승인함을 거친다.** 게시물 발행, 리뷰·댓글 답글, 제때 발주 입력, 문자·알림톡 발송. 루틴 설정에서 "자동 승인"을 켠 종류만 예외.
2. **외부 계정 비밀번호는 맥미니에만 둔다.** 점주 동의서에 "비밀번호는 암호화해 본사 업무용 컴퓨터에서만 쓰고, 서버나 문서에 그대로 남기지 않는다"고 약속했다. 서버는 비밀번호를 볼 수 없게 설계한다(수집기 › 비밀번호 전달).
3. **외부가 원본인 데이터는 집계만 저장한다.** POS는 일·시간대·메뉴별 집계, 리뷰·댓글은 본문과 답글 상태까지만.
4. **AI는 Claude 하나만 쓰고, 실행 위치를 바꿀 수 있게 둔다.** 브랜드 대표 명의의 Claude 구독으로 server가 직접 부르고, 맥미니 실행은 예비로 둔다. 부르는 쪽은 `AiService` 하나만 쓰고 위치를 모른다(AI 섹션). 1차에는 정의만 하고 쓰지 않는다.
5. **서버와 DB는 외부 서비스를 쓴다.** server는 Cloudtype, DB는 Supabase, admin·portal은 Vercel. 맥미니에는 agent만 둔다.
6. **화면은 기존 본사앱 UI를 그대로 쓴다.** 기존 CSS·아이콘·테마(밝게·어둡게·자동)를 `packages/ui`로 옮겨 admin·portal이 같이 쓴다. 새 디자인 시스템(shadcn 등)은 쓰지 않는다.

## 레포 구조

baby-rang처럼 앱을 루트에 둔다. 다만 Turborepo를 쓴다.

```
brand-anseong-kkakdugi/
├─ server/          NestJS 11 + Prisma 7   API, 스케줄러(루틴), 수집기 작업 API
├─ admin/           Next.js 16             본사 콘솔 (대표·본사 직원, 더비서 운영자). 상단 탭: 관리자 · AI 본사(오피스 화면, public/office)
├─ portal/          Next.js 16             점주 포털 (모바일 우선, 앱에서 띄움)
├─ agent/           Node + Playwright      맥미니 수집기
├─ homepage/        정적 사이트            브랜드 홈페이지 (기존 그대로, 빌드 없음)
├─ packages/
│  ├─ shared/       타입, zod 스키마, 상수, 유틸 (server·admin·portal·agent 공용)
│  ├─ ui/           기존 본사앱 UI (CSS·아이콘·테마)를 React로 옮긴 것
│  └─ config/       eslint, tsconfig, tailwind 프리셋
├─ ios/             WebView 셸 (baby-rang 구조)
├─ aos/             WebView 셸 (baby-rang 구조)
├─ docs/
├─ turbo.json
├─ pnpm-workspace.yaml
└─ package.json
```

| 앱 | 로컬 포트 | 배포 | 도메인 (예시) |
|---|---|---|---|
| server | 14080 | Cloudtype | api.anseongkkakdugi.com |
| admin | 14001 | Vercel | app.anseongkkakdugi.com (기존 본사앱 주소) |
| portal | 14000 | Vercel | owner.anseongkkakdugi.com (기존 점주앱 주소) |
| agent | - | 맥미니 (launchd) | - |
| homepage | - | Vercel (정적) | anseongkkakdugi.com |

- 포트는 baby-rang(18080·13000·13001)과 겹치지 않게 14000번대를 쓴다.
- Node 22, pnpm 10. 서버와 admin·portal은 Dockerfile도 같이 둔다(나중에 이동 대비).

### admin과 portal을 나눈 이유
기존 서비스도 본사앱과 점주앱이 따로다. 쓰는 사람, 화면 밀도, 권한 범위가 다르다.

| | admin (본사) | portal (점주) |
|---|---|---|
| 사용자 | 대표, 본사 직원, 더비서 운영자 | 가맹점주 |
| 데이터 범위 | 전 매장 | 자기 매장만 |
| 화면 | PC 우선, 모바일 대응 | 모바일 우선 |
| 로그인 | 이메일 + 비밀번호 | 매장 선택 + PIN 6자리 (기존 방식 유지) |

앱(iOS·Android)은 하나로 만들고, 로그인한 역할에 따라 admin 또는 portal을 띄운다.

## 사용자와 권한

### 사용자 종류
| 종류 | 누구 | 로그인 | 들어가는 곳 |
|---|---|---|---|
| `OPERATOR` | 더비서 운영자 (우리) | 이메일+비밀번호, 나중에 control SSO | admin (전체 + 운영 메뉴) |
| `HQ` | 대표, 본사 직원 | 이메일+비밀번호 | admin (권한 메뉴만) |
| `OWNER` | 가맹점주, 직영점 점장 | 매장 선택 + PIN 6자리 (기존 점주앱 방식) | portal (연결된 매장만) |

- 점주 한 명이 매장 여러 개를 가질 수 있다(`StoreMember`).
- 기존 점주앱처럼 매장을 고르고 본사가 발급한 PIN 6자리로 들어간다. PIN은 점주(User)별로 해시 저장(`pinHash`, 1단계에서 추가)하고, 그 매장의 StoreMember 중 PIN이 맞는 사람으로 로그인한다. 5회 틀리면 10분 잠금.
- PIN이 없으면 이름·휴대폰 번호로 발급 요청 → 본사 승인 → 문자로 발송. 앱에서는 refresh 토큰으로 로그인 유지.

### 토큰
- access JWT 15분, refresh 토큰 30일(회전, DB에 해시 저장, 기기별).
- 웹: httpOnly 쿠키. 앱 WebView도 같은 쿠키를 쓴다.
- 서명 링크 등에 쓰는 휴대폰 인증번호: 6자리, 3분, Redis 저장, 번호당 하루 10회 제한.

### 본사 권한
`HQ` 사용자는 역할(`ADMIN` | `STAFF`) + 메뉴별 권한(`NONE` | `READ` | `WRITE`).
- `ADMIN`: 모든 메뉴 WRITE, 계정·권한 관리, 승인 가능.
- `STAFF`: 메뉴마다 지정. 예) 물류 담당 = 발주 WRITE, 매장 READ, 나머지 NONE.
- 승인 권한은 메뉴 WRITE와 별도 플래그(`canApprove`).

메뉴 키: `dash sales acct logi contract area mkt cal brief open sv notice comp conn approvals routines settings`

### 점주 권한
- 자기 매장(StoreMember) 데이터만. 서버 가드에서 `storeId` 범위를 강제한다.
- 할 수 있는 일: 발주 작성·취소(마감 전), 공지 확인·동의, 계약 서명, 매출·정산 조회, 점검 결과 조회, 요청 보내기.

## 본사 콘솔 (admin)

### 메뉴

| 메뉴 | 기존 키 | 1차 기능 | 데이터 |
|---|---|---|---|
| 대시보드 | dash | 오늘 매출·발주·미승인·알림 요약 | 집계 |
| 매출 | sales | 매장별 일매출, 기간 비교, 휴무일 반영 | POS 수집, 일 집계만 저장 |
| 회계 | acct | 로열티(정률 2.2% 등) 계산·청구·입금 확인, 원장, 직영 마진(37%) | 우리 DB |
| 물류·발주 | logi | 발주 목록, 15시 마감, 본사 확정, 제때 연동 | 제때 수집 + 우리 DB |
| 계약 | contract | 계약 관리, 만료 알림, 전자서명 발송 | 우리 DB |
| 상권 | area | 지도(Leaflet)에 매장·영업지역·후보·관심 지역 | 우리 DB |
| 마케팅 | mkt | 게시물 기획·승인·예약 발행(IG·릴스·스토리·Threads), 리뷰·댓글 수신함, 답글 직접 작성 → 승인 | Meta API, 네이버·카카오 수집 |
| 캘린더 | cal | 본사 일정, Google 캘린더 연동 | Google API |
| 브리핑 | brief | 매일 아침 요약 (템플릿 문장) | 집계 |
| 가맹 개설 | open | 상담·리드 파이프라인, 개설 단계 | 우리 DB |
| 매장 점검 | sv | 점검표, 사진, 이력 | 우리 DB |
| 공지 | notice | 공지 작성, 점주 확인·동의 현황 | 우리 DB |
| 경쟁·배달 | comp | 주변 경쟁점, 배달앱 지표 | 수집, 캐시만 |
| 연결 | conn | 외부 계정 연결 상태, 자격증명(암호화) | 우리 DB |
| 승인함 | 신규 | 외부로 나가는 행동(발행·답글·문자) 승인 | 우리 DB |
| 루틴 | 신규 | 루틴 on/off, 실행 이력, 실패 알림 | 우리 DB |
| 설정 | settings | 계정·권한, 발주 마감, 로열티 기준일(5일), 답글 톤, 자동 발행 | 우리 DB |

### 화면

| 메뉴 | 화면 |
|---|---|
| 대시보드 | 오늘 실시간 매출(매장별 카드), 어제 대비, 발주 마감까지 남은 시간·미제출 매장, 승인 대기 수, 새 리뷰·댓글, 수집 실패 |
| 매출 | 기간·매장 필터 일매출 표·그래프, 채널(홀·배달·포장·점심) 비중, 시간대 히트맵, 메뉴 판매 순위(그룹·맛), 휴무일 표시 |
| 회계 | 월별 로열티 청구 생성(매출 × 2.2%, 계산 근거 표시) → 검토 → 발행, 입금 확인, 미납, 월 매출 현황, 직영 손익(매출·원가·마진 37%) |
| 물류·발주 | 오늘 발주 현황(매장 × 품목), 마감 15:00 카운트다운, 점주 발주 → 확정 → 제때 입력 상태, 기간 조회, 품목 관리 |
| 계약 | 매장별 계약 목록·만료 임박, 새 계약(PDF 업로드) → 서명 요청 발송 → 진행 상태 |
| 상권 | 지도에 매장 핀·영업지역·후보·관심 영역 그리기(사각형·다각형), 영역별 메모·오픈업 조사 결과 |
| 마케팅 | 게시물 달력, 작성(기본 문구 → 계정별 문구, 채널 선택, 미디어, 예약 시각) → 승인 요청, 수신함(리뷰·댓글 통합, 매장 필터, 답글 작성 → 승인), 채널 지표 추이 |
| 캘린더 | 본사 일정(Google 캘린더) 월·주 보기 |
| 브리핑 | 오늘 아침 요약: 어제 매출·순위, 발주, 리뷰, 미납, 계약 만료, 실패한 작업 |
| 가맹 개설 | 리드 칸반(문의 → 상담 → 입지 검토 → 계약 → 오픈 준비 → 오픈), 상담 기록 |
| 매장 점검 | 점검표 작성(모바일), 사진, 점수, 이력, 점주에게 공개 |
| 공지 | 공지·동의서 작성, 대상 매장, 확인·동의 현황, 미확인 매장 다시 알림 |
| 경쟁·배달 | 매장 반경 800m 경쟁점 목록·거리, 스캔 이력 |
| 연결 | 외부 계정별 연결 상태(본사·매장), 비밀번호 등록·변경, 연결 확인, Meta 연결 |
| 승인함 | 대기 목록(종류·매장 필터), 내용 수정 후 승인·반려, 실행 결과 |
| 루틴 | 루틴 목록(켜기·끄기·다음 실행), 실행 이력, 실패 로그와 스크린샷, 수동 실행 |
| 설정 | 계정·권한, 발주 마감·안내 문구, 로열티 납부일, 문자 발신 정보, 링크 |

## 점주 포털 (portal)

기존 점주앱(owner.anseongkkakdugi.com, 2026-12-13 분석)을 그대로 옮긴다. 화면은 폭 640px 한 단, 위에 매장 이름과 새로고침·로그아웃, 그 아래 고정 탭 5개. 스타일은 기존 점주앱 CSS(`packages/ui/styles/kk-owner.css`).

| 탭 | 기존 기능 | 기존 API |
|---|---|---|
| 발주 | 발주 가능/마감 배너(오후 3시, 남은 시간, 배송일), 본사 안내 문구, "우리 매장 자주 시키는 품목" 먼저, 장바구니·메모, 제출·취소, 접수 시 알림톡, 말로 발주(음성, 2차) | kkpStoreData, kkpOrder, kkpCancel |
| 현황 | 내 매장 발주 기록 일별(30일)·월별 합계, 엑셀 받기 | kkpDash |
| 정산 | 월별 로열티(청구 전이면 매출 기준 예상액)·물류비·기타 청구, 입금 완료/청구됨, 미수금 | kkpSettle |
| 공지 | 본사 공지, 필수품목 협의, 동의서(서명 패드), 확인 표시, 안 읽은 수 배지 | kkpNotices, kkpNoticeAck |
| 요청 | 본사에 요청 보내기, 답변 확인 | kkpRequest |

- 로그인: 매장 선택 + 본사가 발급한 PIN 6자리(`kkpStoreLogin`). PIN이 없으면 이름·휴대폰 번호로 발급 요청(`kkpPinRequest`) → 본사가 확인 후 문자로 보낸다. PIN은 해시로 저장한다.
- 앱으로 넣은 발주는 본사 확인 후 제때로 들어간다(기존 안내 문구와 같음, 업무 규칙 › 발주).
- 공지 종류는 공지·협의(필수품목)·동의 세 가지 → `NoticeType`에 `NEGOTIATION`을 더한다.
- 전자서명(`/sign/[링크]`)은 portal 의 로그인 없는 공개 페이지로 둔다.

### 화면 구성 (설계안)

하단 탭: **홈 · 발주 · 매출 · 소식 · 더보기**
- 홈: 오늘 매출, 발주 마감 안내, 확인할 공지·서명, 미납 청구
- 발주: 품목 선택(구입강제 먼저) → 수량 → 제출, 마감 전 수정·취소, 내역
- 매출: 일·월 매출, 채널 비중
- 소식: 공지 확인·동의, 계약 서명
- 더보기: 정산 내역, 점검 결과, 요청 보내기, 계정 연결 동의 관리, 로그아웃

## 업무 규칙

### 발주
- 마감: 매일 `order.cutoffHour`(15시). 마감 전 주문은 다음 날 배송, 점주가 마감 전까지 수정·취소 가능.
- 흐름: 점주 포털 작성(DRAFT) → 제출(SUBMITTED) → 마감 시각에 일괄 확정(CONFIRMED) → **제때 입력 승인 요청** → 승인되면 agent가 제때에 입력 → `jetteSyncedAt` 기록.
- 제때에서 직접 들어온 주문은 `JETTE_ORDERS` 수집으로 `source=JETTE`로 들어온다. DIRECT 주문과 같은 건은 주문번호로 연결.
- 휴무일(`closedDays`) 매장은 마감 알림에서 제외.

### 로열티
- 매월 1일 루틴이 전월 매출(`DailySales` 합계)로 가맹점별 청구서 초안 생성: `매출 × royaltyValue%`, 1원 단위 버림.
- 본사가 검토 후 발행 → 점주 포털·알림톡 안내 → 납부일(`royalty.dueDay`) 지나면 `OVERDUE`.
- 계산 근거(`basis`)를 청구서에 저장해 나중에 매출이 수정돼도 발행분은 변하지 않는다.

### 계약 서명
- 본사가 PDF 업로드 → 서명자 지정 → 알림톡으로 서명 링크(토큰, 7일 유효) 발송.
- 서명 페이지: 휴대폰 인증 → 문서 보기 → 서명 그리기 → 서명본 PDF 생성(서명 이미지 + 일시·IP 페이지 추가) → SHA-256 저장 → 완료 알림톡.

### 동의서 공지
- `CONSENT` 공지는 동의 기록(일시·서명)을 남긴다. 외부 계정 사용 동의는 이 공지와 연결해, **동의하지 않은 매장 계정은 agent가 쓰지 않는다.**
- 점주가 요청으로 철회하면 연결 정보 삭제 + 맥미니 키체인 항목 삭제 작업 생성.

## 서버 모듈

| 구분 | 모듈 |
|---|---|
| 플랫폼 | auth, users(역할·메뉴 권한), audit(감사로그), approvals(승인함), notifications(푸시·문자·알림), files(S3), credentials(봉투 암호화), jobs(BullMQ) |
| 프랜차이즈 | stores, products, orders, billing(로열티·청구·입금·원장), contracts(서명), notices, areas, openings(리드·상담·개설 단계), inspections, calendar, sales(일매출), competitors |
| 마케팅 | posts, inbox(리뷰·댓글), publishing |
| 자동화 | routines(엔진·실행 기록), agent(수집기 작업 배정·결과 수신·하트비트), dashboard, briefing |
| 연동 | connectors: 키움POS, 오케이포스, 제때, 네이버 플레이스, 카카오, Instagram Graph, Threads, Google Calendar, Solapi |
| 더비서 연동 | ops(운영 API), control 상태 보고, 운영자 SSO. control이 생기기 전까지는 꺼 둔다. 더비서 어드민은 브랜드 DB에 직접 붙지 않고 이 경로만 쓴다 |
| 2차 | ai (인터페이스만) |

- Prisma 멀티 파일 스키마: `prisma/schema/{platform,franchise,marketing,automation}.prisma`.
- DB는 Supabase(Postgres) 하나. 이 브랜드 전용.
- 외부 원본 데이터는 일 집계 숫자만 저장하고, 나머지는 캐시로만 둔다.

### 주요 모델 (기존 필드 기준)
- **Store**: 이름, 유형, 상태(운영/폐점, 폐점 메모), 주소, 전화, 플레이스·인스타·블로그 주소, 영업시간, 점주(이름·전화·이메일), 계약 시작·종료, 로열티(정률/정액, 값, 기준), POS ID, 좌표, 지역, 메모
- **Product**: 이름, 분류(구입강제/부재료), 단위, 단가
- **Order / OrderItem**: 번호, 출처(제때), 주문일·배송일, 매장, 상태(확정/저장), 유형(일반주문/거래처주문반품), 공급가·부가세·합계, 수량·출고수량, 품목(이름·수량·금액·단가·단위·분류)
- **Billing / Payment / LedgerEntry**: 매장, 기간, 종류(royalty 등), 금액, 청구일·납부일, 상태
- **Contract / Signature**, **Notice / NoticeAck**(유형: 동의)
- **Area**: 상태(영업지역/후보/관심), 영역, 메모
- **Lead / Consult / OpeningStage**, **Inspection / InspectionItem**
- **Post**(채널 ig/reel/story/th, 상태, 예약 시각), **Review**, **InboxItem**
- **DailySales**(매장, 날짜, 금액, 건수, 출처), **CompetitorSnapshot**, **CalendarEvent**
- **Setting**: 발주 마감 15시, 로열티 기준일 5일, 직영 마진 37%, 답글 톤, 자동 발행, 자격증명 동의
- 플랫폼: User, Role, Permission, Session, AuditLog, Approval, Notification, File, Credential, Job, Routine, RoutineRun, AgentNode, AgentJob

기존 구글 시트 39개 탭 → 위 모델 매핑표는 이전 단계에서 작성한다.

## 데이터 모델

Supabase Postgres 하나, Prisma 멀티 파일 스키마. 금액은 원 단위 `Int`, 시각은 `timestamptz`, 날짜는 `@db.Date`.
ID는 `String @id @default(uuid(7))`. 아래는 필드 설계이며 관계·인덱스는 구현 때 붙인다.

### `platform.prisma`
```prisma
enum UserKind { OPERATOR HQ OWNER }
enum HqRole   { ADMIN STAFF }
enum Access   { NONE READ WRITE }

model User {
  id          String   @id @default(uuid(7))
  kind        UserKind
  name        String
  email       String?  @unique          // HQ·OPERATOR
  password    String?                   // argon2 해시
  phoneEnc    String?                   // 암호화 (baby-rang 방식)
  phoneHash   String?  @unique          // 로그인 조회용
  hqRole      HqRole?
  canApprove  Boolean  @default(false)
  active      Boolean  @default(true)
  lastLoginAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model MenuPermission { userId String; menu String; access Access   @@id([userId, menu]) }
model StoreMember    { userId String; storeId String; role String @default("owner") @@id([userId, storeId]) }

model RefreshToken {
  id String @id @default(uuid(7)); userId String; tokenHash String @unique
  device String?; expiresAt DateTime; revokedAt DateTime?; createdAt DateTime @default(now())
}

model AuditLog {              // 누가 무엇을 바꿨나. 운영자 행동 포함
  id String @id @default(uuid(7)); userId String?; actorKind UserKind?
  action String               // "store.update", "approval.approve" …
  target String?; targetId String?; diff Json?; ip String?; createdAt DateTime @default(now())
}

enum ApprovalStatus { PENDING APPROVED REJECTED EXPIRED EXECUTED FAILED }
model Approval {              // 외부로 나가는 행동 대기열
  id String @id @default(uuid(7))
  kind     String             // post.publish, review.reply, comment.reply, jette.order, message.send
  title    String
  payload  Json               // 실행에 필요한 데이터 (편집 가능)
  refType  String?; refId String?
  storeId  String?
  status   ApprovalStatus @default(PENDING)
  requestedBy String?         // userId 또는 "routine:<key>"
  decidedBy String?; decidedAt DateTime?; reason String?
  executeAt DateTime?         // 예약 실행 (예: 게시 시각)
  result   Json?; error String?
  createdAt DateTime @default(now()); updatedAt DateTime @updatedAt
}

model Notification {          // 앱 내 알림함
  id String @id @default(uuid(7)); userId String; kind String; title String; body String?
  link String?; readAt DateTime?; createdAt DateTime @default(now())
}
model PushDevice { id String @id @default(uuid(7)); userId String; platform String; token String @unique; updatedAt DateTime @updatedAt }

model FileObject {
  id String @id @default(uuid(7)); key String @unique; name String; mime String; size Int
  width Int?; height Int?; uploadedBy String?; createdAt DateTime @default(now())
}

model Setting { key String @id; value Json; updatedAt DateTime @updatedAt; updatedBy String? }

model ExternalAccount {       // 외부 계정 "연결 정보". 비밀번호 없음
  id String @id @default(uuid(7))
  kind     String             // naver_place, jette, kiwoom_pos, okpos, kakao_channel, instagram, threads, openub
  scope    String             // "hq" 또는 storeId
  username String?            // 화면 표시용 (일부 가림)
  vaultRef String?            // 맥미니 키체인 항목 ID
  status   String             // connected, login_failed, expired, revoked, not_set
  message  String?; checkedAt DateTime?
  consentNoticeId String?     // 동의서 공지 (점주 계정일 때 필수)
  oauth    Json?              // Meta 등 공식 API 토큰 (서버 키로 암호화)
  createdAt DateTime @default(now()); updatedAt DateTime @updatedAt
  @@unique([kind, scope])
}
```

**설정 키(`Setting`)**: `order.cutoffHour`(15), `order.ownerNotice`, `royalty.dueDay`(5), `direct.margin`(37), `reply.tone`, `post.autoApprove`(false), `review.autoReply`(false), `hq.phone`, `links`(홈페이지·메일·캘린더·시트), `message.templates`(서명 요청·서명 완료·발주 알림톡 템플릿 ID), `message.sender`(발신번호·카카오 채널 ID).

### `franchise.prisma`
```prisma
enum StoreType   { DIRECT FRANCHISE }          // 직영, 가맹
enum StoreStatus { PREPARING OPEN CLOSED }     // 오픈준비, 운영, 폐업
enum RoyaltyType { RATE FIXED NONE }           // 정률, 정액, 없음

model Store {
  id String @id @default(uuid(7))
  code         String  @unique                 // 기존 s1~s11 유지
  name         String                          // "경기광주점"
  type         StoreType
  status       StoreStatus
  closeNote    String?
  address      String?; lat Float?; lng Float?
  phone        String?
  hours        String?                         // "매일 11:30-22:00 (브레이크 15:00-17:00)"
  closedDays   Int[]                           // 정기 휴무 요일 0=일 (오창 [0], 구리갈매·진사리 [1])
  links        Json?                           // place, insta, threads, blog, kakao
  ownerName    String?; ownerPhoneEnc String?; ownerEmail String?
  contractStart DateTime? @db.Date; contractEnd DateTime? @db.Date
  royaltyType  RoyaltyType @default(NONE)
  royaltyValue Decimal?                        // 2.2 (%) 또는 정액(원)
  royaltySource String?                        // "계약서"
  posVendor    String?                         // kiwoom, okpos
  posStoreId   String?
  areaId       String?
  note         String?
  createdAt DateTime @default(now()); updatedAt DateTime @updatedAt
}

enum ProductCategory { REQUIRED SUPPLY }       // 구입강제, 부재료
model Product {
  id String @id @default(uuid(7))
  name String; unit String                     // "쭈꾸미 (L, 2L)", "5.4kg 1박스"
  category ProductCategory
  price Int                                    // 공급가(부가세 포함 여부는 vatIncluded)
  vatIncluded Boolean @default(true)
  cost Int?; costEstimated Boolean @default(false)
  supplier String?; jetteCode String?
  active Boolean @default(true); sort Int @default(0); note String?
}

enum OrderSource { JETTE DIRECT }               // 제때에서 수집 / 점주 포털 입력
enum OrderStatus { DRAFT SUBMITTED CONFIRMED CANCELED }   // 기존 "저장"=DRAFT, "확정"=CONFIRMED
enum OrderType   { NORMAL RETURN }              // 일반주문, 거래처주문반품
model Order {
  id String @id @default(uuid(7))
  no String?                                   // 제때 주문번호 "M0000010638289"
  source OrderSource; type OrderType @default(NORMAL)
  storeId String
  orderDate DateTime @db.Date; deliveryDate DateTime? @db.Date
  status OrderStatus
  supply Int; vat Int; total Int               // 기존 total / vat / gross
  qty Int; outQty Int?
  createdBy String?                            // userId 또는 "jette"
  jetteSyncedAt DateTime?                      // DIRECT 주문이 제때에 입력된 시각
  createdAt DateTime @default(now()); updatedAt DateTime @updatedAt
  @@unique([source, no])
}
model OrderItem {
  id String @id @default(uuid(7)); orderId String; productId String?
  name String; category String?; unit String?; qty Int; price Int; amount Int
}

enum BillingKind   { ROYALTY SUPPLY ETC }
enum BillingStatus { DRAFT ISSUED PAID PARTIAL CANCELED OVERDUE }
model Billing {                                // 청구서. 번호 "R2611-001"
  id String @id @default(uuid(7)); no String @unique
  kind BillingKind; storeId String; period String   // "2026-10"
  amount Int; issuedAt DateTime? @db.Date; dueAt DateTime? @db.Date
  status BillingStatus @default(DRAFT); memo String?
  basis Json?                                  // 계산 근거 {sales: 41300000, rate: 2.2}
  createdAt DateTime @default(now()); updatedAt DateTime @updatedAt
}
model BillingItem { id String @id @default(uuid(7)); billingId String; name String; amount Int }
model Payment     { id String @id @default(uuid(7)); billingId String; amount Int; paidAt DateTime @db.Date; method String?; memo String?; confirmedBy String? }

enum ContractStatus { DRAFT SENT SIGNED EXPIRED CANCELED }
model Contract {
  id String @id @default(uuid(7)); storeId String?; leadId String?
  kind String                                  // 가맹계약, 갱신, 부속합의 …
  title String; fileId String?                 // 원본 PDF
  startsAt DateTime? @db.Date; endsAt DateTime? @db.Date
  status ContractStatus @default(DRAFT)
  signedFileId String?; signedAt DateTime?; hash String?   // 서명본 PDF와 SHA-256
  createdAt DateTime @default(now()); updatedAt DateTime @updatedAt
}
model ContractSigner {
  id String @id @default(uuid(7)); contractId String; name String; phoneEnc String
  tokenHash String @unique; sentAt DateTime?; viewedAt DateTime?; signedAt DateTime?
  signatureFileId String?; ip String?; userAgent String?
}

enum NoticeType { GENERAL CONSENT }            // 일반, 동의
model Notice {
  id String @id @default(uuid(7)); type NoticeType; title String; body String
  allStores Boolean @default(false)
  startsAt DateTime?; endsAt DateTime?
  status String @default("active"); createdBy String; createdAt DateTime @default(now()); updatedAt DateTime @updatedAt
}
model NoticeTarget { noticeId String; storeId String  @@id([noticeId, storeId]) }
model NoticeAck {
  noticeId String; storeId String; userId String
  readAt DateTime?; agreedAt DateTime?; revokedAt DateTime?; signatureFileId String?
  @@id([noticeId, storeId])
}

model OwnerRequest {                           // 점주 → 본사 요청 (동의 철회, 문의 등)
  id String @id @default(uuid(7)); storeId String; userId String
  kind String; body String; status String @default("open")
  answer String?; answeredBy String?; createdAt DateTime @default(now()); updatedAt DateTime @updatedAt
}

enum AreaStatus { TERRITORY CANDIDATE WATCH }  // 영업지역, 후보, 관심
model Area {
  id String @id @default(uuid(7)); name String; status AreaStatus
  shape Json                                   // {type: "rect"|"polygon", pts: [[lat,lng]…]}
  centerLat Float?; centerLng Float?; address String?
  color String?; tags String[]; memo String?
  research Json?                               // 오픈업 상권 매출 결과
  createdAt DateTime @default(now()); updatedAt DateTime @updatedAt
}

enum LeadStage { INQUIRY CONSULTING SITE_REVIEW CONTRACTING PREPARING OPENED DROPPED }
model Lead {                                   // 창업 문의 → 가맹 개설
  id String @id @default(uuid(7)); name String; phoneEnc String?; region String?
  budget String?; source String?; stage LeadStage @default(INQUIRY)
  areaId String?; storeId String?              // 개설되면 매장 연결
  assignee String?; memo String?; createdAt DateTime @default(now()); updatedAt DateTime @updatedAt
}
model LeadActivity { id String @id @default(uuid(7)); leadId String; kind String; body String; at DateTime; by String? }

model InspectionTemplate { id String @id @default(uuid(7)); name String; items Json; active Boolean @default(true) }
model Inspection {                             // 매장 점검 (SV)
  id String @id @default(uuid(7)); storeId String; templateId String?
  visitedAt DateTime; inspector String; score Int?
  results Json                                 // [{item, ok, note, photoIds[]}]
  summary String?; sharedAt DateTime?          // 점주에게 공개한 시각
  createdAt DateTime @default(now())
}
```

### `sales.prisma` (POS 집계)
```prisma
model DailySales {                             // 기존 대표AI_일매출 + dayx
  storeId String; date DateTime @db.Date
  total Int; hall Int?; delivery Int?; takeout Int?; lunch Int?
  orders Int?; guests Int?
  source String                                // kiwoom, okpos, manual
  collectedAt DateTime
  @@id([storeId, date])
}
model HourlySales { storeId String; date DateTime @db.Date; hour Int; amount Int; orders Int  @@id([storeId, date, hour]) }

model MenuItem { id String @id @default(uuid(7)); name String @unique; group String; active Boolean @default(true) }
// group: 메인(쭈꾸미), 주류, 볶음밥, 사이드, 추가·사리, 음료, 배달료, 옵션(0원), 리뷰이벤트, 기타
model MenuSales {
  storeId String; date DateTime @db.Date; menuId String
  channel String                               // hall, lunch, takeout, delivery
  taste String @default("")                    // 보통맛, 매운맛, 순한맛
  qty Int; amount Int
  @@id([storeId, date, menuId, channel, taste])
}

model LiveSales {                              // 오늘 실시간 (매장당 1행, 덮어쓰기)
  storeId String @id; date DateTime @db.Date; at DateTime
  total Int; orders Int; guests Int?; hall Int?; delivery Int?; takeout Int?; lunch Int?
  openAmount Int?; openOrders Int?; tables Int?
  topMenus Json                                // [[메뉴, 수량, 금액]…]
}
```

### `marketing.prisma`
```prisma
model SocialAccount {                          // 우리가 운영하는 채널
  id String @id @default(uuid(7))
  platform String                              // instagram, threads, naver_place, kakao_channel, blog
  handle String                                // ggagdugi.official
  name String                                  // "본사 공식 (본점 · 박달점)"
  storeIds String[]                            // 이 계정이 대표하는 매장
  externalAccountId String?
  active Boolean @default(true)
}
model SocialMetricDaily {                      // 기존 kkMkt.hist
  accountId String?; storeId String?; date DateTime @db.Date
  metrics Json                                 // {followers, posts, likes, comments, visitorReviews, blogReviews, rating, kakaoFriends …}
  @@unique([accountId, storeId, date])
}

enum PostStatus { DRAFT PENDING_APPROVAL SCHEDULED PUBLISHING DONE PARTIAL FAILED CANCELED }
model Post {
  id String @id @default(uuid(7)); title String
  body String                                  // 기본 문구 (base)
  tags String?
  channels String[]                            // ig, reel, story, th
  scheduledAt DateTime?; status PostStatus @default(DRAFT)
  approvalId String?; createdBy String; createdAt DateTime @default(now()); updatedAt DateTime @updatedAt
}
model PostMedia  { id String @id @default(uuid(7)); postId String; fileId String; slot String; sort Int }   // slot: feed, reel, story, th
model PostTarget {                             // 계정별 문구와 결과
  id String @id @default(uuid(7)); postId String; accountId String; channel String
  caption String; status String @default("pending")
  externalId String?; url String?; error String?; publishedAt DateTime?
}

model Review {                                 // 네이버 플레이스 등 리뷰
  id String @id @default(uuid(7)); storeId String; source String  // naver_place
  externalId String                            // nid
  author String?; rating Int?; body String; visitedAt DateTime? @db.Date; writtenAt DateTime?
  replyBody String?; repliedAt DateTime?; replyStatus String @default("none")  // none, drafting, pending, posted, failed
  firstSeenAt DateTime @default(now())
  @@unique([source, externalId])
}
model Comment {                                // 우리 IG·Threads 게시물에 달린 댓글
  id String @id @default(uuid(7)); accountId String; channel String   // ig, th
  postExternalId String; externalId String; author String?; body String; writtenAt DateTime
  url String?; replyBody String?; repliedAt DateTime?; replyStatus String @default("none")
  needsHq Boolean @default(false)              // 모르는 사실 질문 → 본사 확인 필요
  @@unique([channel, externalId])
}

model CompetitorScan {                         // 기존 compNear
  id String @id @default(uuid(7)); storeId String; radius Int; scanned Int; at DateTime
  places Json                                  // [{name, category, distance, address, menuCount, direct}]
}
```

### `automation.prisma`
```prisma
model Routine {                                // 정의는 코드, 여기는 운영 상태
  key String @id                               // "pos.daily-sales"
  enabled Boolean @default(true)
  schedule String?                             // 코드 기본값 덮어쓰기 (cron)
  options Json?                                // 간격, 대상 매장, 자동 승인 여부 …
  lastRunAt DateTime?; lastStatus String?
}
model RoutineRun {
  id String @id @default(uuid(7)); routineKey String; trigger String   // cron, manual, event
  startedAt DateTime; finishedAt DateTime?; status String               // running, ok, partial, failed, skipped
  summary Json?; error String?
}

model AgentNode {                              // 맥미니
  id String @id @default(uuid(7)); name String; tokenHash String @unique
  publicKey String                             // 자격증명 전달용 (수집기 › 비밀번호 전달)
  version String?; lastSeenAt DateTime?; status String?; capabilities String[]
}

enum AgentJobStatus { QUEUED LEASED RUNNING DONE FAILED CANCELED }
model AgentJob {
  id String @id @default(uuid(7))
  kind String                                  // 7.2 표
  scope String?                                // storeId 또는 "hq"
  params Json
  dedupeKey String? @unique                    // 같은 작업 중복 방지 (kind+scope+시간창)
  priority Int @default(5)
  status AgentJobStatus @default(QUEUED)
  nodeId String?; leaseUntil DateTime?; attempts Int @default(0); maxAttempts Int @default(3)
  runAfter DateTime @default(now())
  result Json?; error String?; artifacts String[]   // 실패 스크린샷 fileId
  routineRunId String?; approvalId String?
  createdAt DateTime @default(now()); startedAt DateTime?; finishedAt DateTime?
}
```

## API

REST, 접두어 `/api/v1`. 응답은 `packages/shared`의 zod 스키마로 검증·타입 공유. 목록은 `?cursor&limit`.

| 모듈 | 주요 엔드포인트 |
|---|---|
| auth | `POST /auth/login` (이메일) · `POST /auth/otp/request` · `POST /auth/otp/verify` (점주) · `POST /auth/refresh` · `POST /auth/logout` · `GET /auth/me` · `POST /auth/sso` (운영자, 나중) |
| users | `GET/POST/PATCH /users` · `PUT /users/:id/permissions` · `PUT /users/:id/stores` |
| stores | `GET/POST/PATCH /stores` · `GET /stores/:id/summary` |
| products | `GET/POST/PATCH /products` |
| orders | `GET /orders?storeId&from&to&status` · `POST /orders` (점주) · `PATCH /orders/:id` · `POST /orders/:id/submit` · `POST /orders/:id/cancel` · `POST /orders/:id/confirm` (본사) · `GET /orders/cutoff` |
| billing | `GET /billings` · `POST /billings/generate?period=` (로열티 일괄 생성) · `PATCH /billings/:id` · `POST /billings/:id/issue` · `POST /billings/:id/payments` · `GET /ledger?period=` |
| contracts | `GET/POST/PATCH /contracts` · `POST /contracts/:id/send` · 공개: `GET /sign/:token` · `POST /sign/:token` |
| notices | `GET/POST/PATCH /notices` · `GET /notices/:id/acks` · `POST /notices/:id/ack` (점주) · `POST /notices/:id/remind` |
| requests | `GET/POST /requests` · `PATCH /requests/:id` |
| areas | `GET/POST/PATCH/DELETE /areas` · `POST /areas/:id/research` (오픈업 조사 작업 생성) |
| leads | `GET/POST/PATCH /leads` · `POST /leads/:id/activities` |
| inspections | `GET/POST /inspections` · `GET/POST /inspection-templates` · `POST /inspections/:id/share` |
| sales | `GET /sales/daily?storeId&from&to` · `GET /sales/hourly` · `GET /sales/menu` · `GET /sales/live` · `POST /sales/daily` (수기 입력) |
| marketing | `GET/POST/PATCH /posts` · `POST /posts/:id/request-approval` · `GET /reviews?replyStatus` · `POST /reviews/:id/reply` · `GET /comments` · `POST /comments/:id/reply` · `GET /social/metrics` |
| competitors | `GET /competitors?storeId` · `POST /competitors/scan` |
| calendar | `GET /calendar/events?from&to` · `POST /calendar/events` |
| connections | `GET /connections` · `POST /connections/:kind/:scope/credential` (수집기 › 비밀번호 전달) · `POST /connections/:id/check` · `DELETE /connections/:id` · Meta OAuth `GET /connections/meta/start`, `/callback` |
| approvals | `GET /approvals?status` · `PATCH /approvals/:id` (payload 수정) · `POST /approvals/:id/approve` · `POST /approvals/:id/reject` |
| routines | `GET /routines` · `PATCH /routines/:key` · `POST /routines/:key/run` · `GET /routines/:key/runs` |
| dashboard | `GET /dashboard` · `GET /briefing/today` |
| files | `POST /files/presign` · `POST /files/complete` |
| settings | `GET/PATCH /settings` |
| notifications | `GET /notifications` · `POST /notifications/read` · `POST /push/devices` |
| agent | 수집기 › agent API |
| ops | 더비서 control 연동 |

실시간: socket.io 네임스페이스 `/live` — `sales.live`, `approval.created`, `order.updated`, `agent.status`.

## 수집기 (agent)

### 동작
- launchd로 상시 실행. 시작 시 서버에 하트비트, 이후 **작업을 롱폴링으로 가져간다**(최대 30초 대기).
- 작업은 리스(5분) 방식. 실행 중 연장, 리스가 끝나면 서버가 다시 대기열로 돌린다. 최대 3회 재시도.
- 사이트별·계정별 브라우저 프로필 분리(`~/the-besir-agent/profiles/<kind>-<scope>`). 로그인 세션 재사용, 만료되면 키체인 비밀번호로 재로그인.
- 동시 실행 2개, 같은 사이트는 1개씩.
- 실패 시 스크린샷과 HTML 일부를 올리고, 같은 작업이 3번 실패하면 루틴 실패 알림.
- 사이트 화면이 바뀌어 스크립트가 깨지면 고쳐서 agent를 배포한다(AI 대체 실행은 2차).

### 작업 종류
| kind | 대상 | 방식 | 결과 저장 | 외부 쓰기 |
|---|---|---|---|---|
| `pos.live` | 키움POS·오케이포스 매장별 | 크롤 | LiveSales, HourlySales | - |
| `pos.daily` | 매장별 전일 | 크롤 | DailySales, MenuSales, HourlySales | - |
| `jette.orders` | 제때 (8~18시) | 크롤, 읽기 | Order(JETTE) | - |
| `jette.submit` | 제때 | 크롤, 입력 | Order.jetteSyncedAt | 승인 필요 |
| `naver.reviews` | 스마트플레이스 매장별 | 크롤 | Review (새 것만) | - |
| `naver.review-reply` | 스마트플레이스 | 크롤, 입력 | Review.replyStatus | 승인 필요 |
| `naver.place-stats` | 플레이스 지표 | 크롤 | SocialMetricDaily | - |
| `kakao.channel-stats` | 카카오채널 관리자센터 | 크롤 | SocialMetricDaily | - |
| `openub.area` | 오픈업 상권 매출 | 크롤 | Area.research | - |
| `account.check` | 모든 연결 계정 | 로그인 확인 | ExternalAccount.status | - |
| `vault.put` / `vault.delete` | 맥미니 키체인 | 로컬 | ExternalAccount.vaultRef | - |

공식 API로 되는 것은 agent를 쓰지 않고 server가 직접 호출한다: Instagram·Threads 게시·지표·댓글·답글(Meta Graph API), Google Calendar, 경쟁점 검색(카카오 로컬 API 반경 검색), Solapi.

### agent API (`/agent/v1`, 노드 토큰 인증)
| | |
|---|---|
| `POST /heartbeat` | 버전, 실행 중 작업, 가능한 작업 종류 |
| `GET /jobs/next?wait=30` | 작업 하나 리스 (없으면 204) |
| `POST /jobs/:id/extend` | 리스 연장 |
| `POST /jobs/:id/result` | 성공 결과 (kind별 zod 스키마) |
| `POST /jobs/:id/fail` | 오류, 재시도 가능 여부, 스크린샷 fileId |
| `POST /files/presign` | 스크린샷 업로드 |
| `GET /vault/inbox` | 맥미니 공개키로 암호화된 새 비밀번호 받기 (수집기 › 비밀번호 전달) |

### 비밀번호 전달 (서버는 볼 수 없게)
1. agent는 설치 시 키 쌍을 만들고 공개키를 서버에 등록한다(`AgentNode.publicKey`). 개인키는 맥미니 키체인에만 있다.
2. 본사가 admin `연결` 화면에서 비밀번호를 입력하면 **브라우저에서** 맥미니 공개키로 암호화해 서버에 보낸다.
3. 서버는 암호문을 `vault.put` 작업으로 전달만 한다. 전달 후 즉시 삭제.
4. agent가 개인키로 풀어 키체인에 저장하고 `vaultRef`를 보고한다.
5. 서버 DB·로그에는 아이디(일부 가림)와 상태만 남는다.

Meta OAuth 토큰처럼 server가 직접 써야 하는 토큰은 서버 마스터 키로 봉투 암호화해 `ExternalAccount.oauth`에 둔다.

## AI (Claude)

**결정 (2026-12-13)**: AI는 Claude만 쓴다. 시스템과 AI 계정 모두 브랜드 소유이고, 우리는 개발·유지보수만 한다. 모델 비용은 브랜드 대표 명의의 Claude 구독(Max)으로 낸다.

```
루틴·화면 ──> AiService.run(AiRequest) ──┬─ AI_EXECUTOR=server (기본) → server 의 Claude Agent SDK → 결과
                                          └─ AI_EXECUTOR=agent        → AgentJob 'ai.run' → 맥미니 Claude Code → 결과
                                  둘 다 같은 AiResult, AiUsage 에 같은 형식으로 기록
```
- 요청·결과 타입: `packages/shared/src/ai.ts` (`AiRequest`, `AiResult`).
- server: `src/ai/ai.service.ts`가 환경변수 `AI_EXECUTOR`로 고른다. 기본값 `server`.
  - `ServerAiExecutor`: `@anthropic-ai/claude-agent-sdk`로 호출한다. 서버 이미지에 Claude Code CLI를 설치하고(`npm i -g @anthropic-ai/claude-code`), 인증은 환경변수 `CLAUDE_CODE_OAUTH_TOKEN` 하나로 한다.
  - `AgentAiExecutor`: `ai.run` 작업을 만들고 최대 120초 기다린다. 맥미니에 대표 계정으로 로그인한 Claude Code가 처리한다. server 쪽에 문제가 있을 때 쓰는 예비 경로.
- 토큰 발급: 대표가 자기 PC에서 `claude setup-token`을 실행해 받은 토큰(유효 1년)을 Cloudtype 환경변수에 직접 넣는다. 만료 한 달 전에 운영 알림을 보낸다.
- 동시 실행: 구독 사용량 한도가 있으므로 BullMQ `ai` 큐의 동시 실행을 2로 제한한다. 한도 초과 응답은 재시도하지 않고 실패 알림을 보낸다.
- 용도: 호출마다 CLI 프로세스가 떠서 수 초가 걸린다. 브리핑 문장·답글 초안처럼 기다려도 되는 작업에 쓴다.
- 대화형 비서(`ai` 메뉴): 대표가 자기 Claude 앱에 우리 원격 MCP 서버를 커넥터로 붙여 쓰는 방식도 함께 둔다(2차).
- 전환할 때 바꿀 것은 server 환경변수 하나뿐이다. 루틴·화면 코드는 그대로다. 나중에 API 키로 바꿀 때도 `ServerAiExecutor`의 인증만 바꾼다.

## 루틴

### 기존 루틴 대응

| 기존 루틴 | 1차 구현 |
|---|---|
| ① 실시간 수집: 키움 4개점·오케이포스 3개점, 제때(8~18시 읽기), 네이버 리뷰·카카오, 팔로워 | agent 스크립트. 간격은 설정값 |
| ③ 마케팅 동기화 | 새 댓글·리뷰만 수신함에 적재, 중복 제거 |
| ④ POS 일매출 06:00, 09:00 백업. 휴무일 건너뜀(일: 오창 / 월: 구리갈매·진사리) | 그대로 |
| ⑧ 승인된 게시물 발행 10:25·10:55·17:55 | Meta 공식 API |
| ⑨ 내 게시물 댓글 응대 | 수신함 → 직접 답글 → 승인 → 발행. 모르는 내용 질문은 보고만 |
| ⑤⑥⑩⑪⑫ 브리핑·리포트 | 코드 집계 + 템플릿 문장 |
| ② 화면 지시 | 2차 |
| ⑦ 타깃 탐색·팔로우·좋아요 | 제외. 자동 팔로우·좋아요는 Meta 정책 위험 |

### 루틴 정의

루틴 정의는 `server/src/routines/*.ts` 코드. DB의 `Routine`은 켜기·끄기, 일정 덮어쓰기, 옵션만 가진다. BullMQ 반복 작업으로 돌리고, 같은 루틴이 겹쳐 실행되지 않게 잠금을 건다.

```ts
defineRoutine({
  key: 'pos.daily-sales',
  schedule: '0 6 * * *',
  steps: [
    forEachStore({ where: { status: 'OPEN' }, skipClosedDay: true }),
    agentJob('pos.daily', ({ store, date }) => ({ storeId: store.id, date: yesterday(date) })),
    notifyOnFailure('hq'),
  ],
})
```

| key | 일정 | 내용 | 기존 |
|---|---|---|---|
| `pos.live` | 08~24시, 키움 10분·오케이포스 20분 | 오늘 매출 갱신 | ① |
| `pos.daily-sales` | 06:00, 09:00 재시도(빠진 매장만) | 전일 매출·메뉴·시간대 확정 | ④ |
| `jette.orders` | 08~18시 30분마다 | 제때 주문 수집 | ① |
| `order.cutoff` | 매일 14:00 알림, 15:00 확정 | 미제출 매장 알림, 마감 확정, 제때 입력 승인 요청 | 신규 |
| `reviews.collect` | 2시간마다 | 새 리뷰 수집 → 수신함 | ①③ |
| `social.comments` | 11:30·14:00·16:00·20:00 | IG·Threads 새 댓글 수집 → 수신함 | ⑨ |
| `social.metrics` | 매일 23:30 | 팔로워·리뷰 수·평점 일 지표 | ① |
| `posts.publish` | 1분마다 확인 | 승인된 예약 게시물 발행 (10:25·10:55·17:55 슬롯 기본) | ⑧ |
| `approvals.execute` | 1분마다 | 승인된 외부 행동 실행 | 신규 |
| `briefing.morning` | 07:30 | 아침 브리핑 생성 + 푸시 | ⑤⑥ |
| `report.evening` | 21:00 | 오늘 마감 리포트 | ⑩⑪ |
| `report.weekly` | 월 10:30 | 주간 리포트 | ⑫ |
| `royalty.generate` | 매월 1일 07:00 | 로열티 청구서 초안 | 신규 |
| `billing.overdue` | 매일 09:00 | 미납 표시·알림 | 신규 |
| `contracts.expiry` | 매일 09:00 | 만료 60·30·7일 전 알림 | 신규 |
| `accounts.check` | 매일 07:00 | 외부 계정 로그인 확인 | 신규 |
| `competitors.scan` | 매월 1일 | 매장별 반경 800m 경쟁점 | comp |

빠진 것: ② 화면 지시(2차), ⑦ 타깃 탐색·팔로우·좋아요(제외).

브리핑·리포트 문장은 템플릿이다. 예) `어제 전체 매출 {total}원, 전주 같은 요일보다 {diff}%. 1위 {top.store} {top.amount}원.`

## 앱 (iOS · Android)

- baby-rang과 같은 네이티브 WebView 셸. 로그인 역할에 따라 admin 또는 portal URL을 띄운다.
- 푸시(APNs·FCM): 승인 요청, 발주 마감 임박, 공지, 수집 실패.
- 번들 ID 임시 `kr.spectrify.thebesir`. 더비서 앱 하나로 갈지, 안성깍두기 앱으로 낼지는 출시 전에 정한다. 셸은 어느 쪽이든 바꿀 수 있게 이름·아이콘·URL을 설정으로 뺀다.

## 보안

- 개인정보: 휴대폰 번호는 암호화 + 조회용 해시(baby-rang과 같은 방식). 화면에서는 가운데 가림.
- 외부 계정 비밀번호: 맥미니 키체인에만(수집기 › 비밀번호 전달).
- 서버 비밀 값(JWT 키, 마스터 키, Meta 앱 시크릿 등)은 환경변수. 코드·로그에 남기지 않는다.
- 감사로그: 로그인, 권한 변경, 승인·반려, 청구 발행, 계약 발송, 연결 변경, 운영자 행동.
- 점주 데이터 범위 가드: 모든 점주 API에 `storeId ∈ 내 매장` 검사. e2e 테스트로 고정.
- 서명 링크·SSO 티켓은 해시만 저장, 1회용.

## 환경변수

설정은 직접 해 주셔야 한다(Cloudtype·Vercel).

| 앱 | 키 |
|---|---|
| server | `DATABASE_URL` `DIRECT_URL` `REDIS_URL` `JWT_ACCESS_SECRET` `JWT_REFRESH_SECRET` `DATA_ENCRYPTION_KEY` `PHONE_HASH_SECRET` `S3_ENDPOINT` `S3_BUCKET` `S3_ACCESS_KEY` `S3_SECRET_KEY` `SOLAPI_API_KEY` `SOLAPI_API_SECRET` `META_APP_ID` `META_APP_SECRET` `GOOGLE_CLIENT_ID` `GOOGLE_CLIENT_SECRET` `KAKAO_REST_API_KEY` `FCM_SERVICE_ACCOUNT` `APNS_KEY` `ADMIN_URL` `PORTAL_URL` `CONTROL_URL`(선택) `CONTROL_PUBLIC_KEY`(선택) |
| admin | `NEXT_PUBLIC_API_URL` `NEXT_PUBLIC_NAVER_MAP_KEY`(또는 Leaflet 타일만 쓰면 없음) |
| portal | `NEXT_PUBLIC_API_URL` |
| agent (맥미니 로컬) | `SERVER_URL` `AGENT_TOKEN` |

## 더비서 control 연동

| | 내용 |
|---|---|
| 상태 보고 | `CONTROL_URL`이 있으면 5분마다 `POST {control}/v1/reports`: 버전, DB·Redis 상태, 루틴 최근 결과, agent 상태, 매장 수, 사용량(문자·알림톡·AI). 없으면 꺼짐 |
| 운영 API | `/ops/v1/health`, `/ops/v1/summary`, `POST /ops/v1/routines/:key/(enable|disable|run)`, `POST /ops/v1/agent/jobs/:id/retry`. control 서비스 토큰으로 인증 |
| 운영자 SSO | control이 서명한 1분짜리 티켓 → `POST /auth/sso` → OPERATOR 세션. 모든 행동은 감사로그에 운영자로 남는다 |

요청·응답 타입은 `packages/shared/ops`에 정의해 다른 브랜드가 그대로 쓴다.

## 기존 데이터 이전

| 기존 | 새 모델 | 비고 |
|---|---|---|
| doc.stores (s1~s11) | Store (code 유지) | 로열티 `{정률, 2.2}` → RATE 2.2 |
| doc.products | Product | 구입강제→REQUIRED, 부재료→SUPPLY |
| kkOrders (제때) | Order(JETTE), OrderItem | 저장→DRAFT, 확정→CONFIRMED |
| 시트 대표AI_일매출 (+백업) | DailySales | 2023-08부터, 단위 만원 → 원 |
| 시트 대표AI_일별상세 (dayx) | DailySales 채널 분리, MenuSales(TOP) | |
| 시트 대표AI_시간대매출 | HourlySales | |
| 시트 메뉴판매_데이터 (kkMenu) | MenuItem, MenuSales | 월 단위 → 월 1일자로 넣고 `granularity` 표시 필요 시 컬럼 추가 |
| doc.billing, royaltyPaid | Billing, Payment | |
| kkNotices | Notice, NoticeTarget, NoticeAck | |
| doc.areas | Area | pts·shape 그대로 |
| doc.reviews, kkMkt.reviews | Review | nid → externalId |
| kkMkt.igComments | Comment | |
| kkMkt.hist | SocialMetricDaily | |
| kkPosts | Post, PostMedia, PostTarget | |
| kkMkt.acct, creds | ExternalAccount | 비밀번호는 옮기지 않고 다시 등록 |
| doc.compNear | CompetitorScan | |
| doc.settings | Setting | |
| doc.leads, consult, sv | Lead, Inspection | 데모에는 비어 있음, 실데이터 확인 |
| 시트 매뉴얼류 (01~05, 03-x) | 옮기지 않음 | 2차 AI 참고 자료 후보 |

이전 스크립트: `server/scripts/migrate-legacy.ts` — doc JSON 내보내기와 시트 CSV를 읽어 넣는다. 매장 code 기준으로 연결하고, 두 번 돌려도 같은 결과(upsert).

## 단계

| 단계 | 내용 | 완료 기준 |
|---|---|---|
| 0. 골격 | Turborepo, server·admin·portal·agent·packages 뼈대, lint·tsconfig, Dockerfile, ios·aos 셸 | `pnpm dev`로 server·admin·portal이 뜬다 |
| 1. 플랫폼 | 인증(본사·점주), 권한, 감사로그, 승인함, 알림, 파일, 자격증명 암호화 | 역할별 로그인 → 메뉴 권한 → 승인 흐름 |
| 2. 기본 메뉴 | 매장·상품·공지·계약(서명)·상권·가맹 개설·점검·캘린더·설정 | 우리 DB 메뉴 전부 동작 |
| 3. 발주·정산 | 발주(15시 마감), 로열티·청구·원장, 점주 포털 발주·정산 | 한 달치 정산이 기존 시트와 일치 |
| 4. 수집기·연동 | agent, POS·제때·네이버·카카오·Meta·Google 커넥터 | 매출·발주·리뷰가 자동으로 들어온다 |
| 5. 루틴·마케팅 | 루틴 엔진, 위 루틴 이식, 수신함, 예약 발행, 대시보드·브리핑 | 어사이드 없이 ①③④⑧⑨ 대체 |
| 6. 앱 | iOS·Android, 푸시 | 내부 테스트 배포 |
| 7. 이전 | 시트 데이터 이전, 병행 운영, 전환 | 실사용 전환 |

3단계와 4단계는 동시에 진행할 수 있다.

## 결정 필요 · 필요한 자료

### 결정 필요

| 항목 | 기본안 |
|---|---|
| 도메인 | 기존 anseongkkakdugi.com 하위 (app., owner., api.) |
| 점주 발주를 제때에 넣는 방식 | 마감 후 일괄 승인 → agent 입력 (동의서 내용과 일치) |
| 앱 | 더비서 앱 하나, 역할별로 admin·portal |
| 지도 | Leaflet + OSM 타일 (기존과 동일). 네이버 지도 필요하면 키 발급 |
| 문자·알림톡 | Solapi (기존 설정 항목과 동일) |
| 점주 로그인 | 휴대폰 인증 (기존 PIN 폐지) |

### 필요한 자료

- Apps Script 코드, 구글 시트 접근(또는 데이터 내보내기)
- 점주앱 owner.anseongkkakdugi.com 분석 허락
- 제때 발주: 조회만 하는지, 입력도 하는지
- POS(키움·오케이포스) 접속 방식
- 도메인을 기존 anseongkkakdugi.com 하위로 쓸지, 더비서 도메인 하위로 쓸지
- 앱 이름·번들 ID
