# 엘케이빌더 개발 명세

> 작성 2026-12-13. 초안. 기준 자료: 기존 ERP 단일 파일(`lkbuilder_erp/index.html`, 데모 버전), 회사 홈페이지(`lkbuilder_homepage/index.html`).
> 기술 스택·구조 원칙은 안성깍두기(`brand-anseong-kkakdugi/docs/PLAN.md`, `DESIGN.md`)와 같다. 표기: **[확인]** 기존 소스에서 확인한 사실, **[제안]** 우리 설계, **[추정]** 근거가 약한 추측.

## 개요

### 회사
- 상호: (주)엘케이빌더 (LK BUILDER). 인테리어 시공 회사 **[확인]**
- 위치: 전북 완주군 이서면(전북 혁신도시) 사무실 겸 자재 쇼룸. 상담 시간 09:00~18:00 **[확인]**
- 면허: 실내건축공사업, 금속창호공사업 보유 **[확인]**
- 대표 이메일: lkbuilder@naver.com **[확인]**
- 홍보 채널: 네이버 블로그(lk_builder, 포트폴리오 원본), 인스타그램(@lk_builder_, 릴스 위주), 리틀리(litt.ly/lkbuilder, 채널 모음), 네이버 폼(상담 신청) **[확인]**

### 사업 영역 (홈페이지 기준)
| 구분 | 내용 | 사례 |
|---|---|---|
| 아파트 | 올수리·부분 시공, 30~50평대 중심 | 전주·군산 단지 15곳 |
| 주택 | 전원주택, 노후주택 리모델링, 용도 변경 | 하동, 전주 금암동, 순창 |
| 상업공간 | 매장·PC방·치과 | 보령, 부안 등 |
| 교육시설 | 그린스마트스쿨 등 관급 공사 | 삼례초, 용덕초 |

- 지역: 전주·군산·완주 등 전북 중심, 일부 타 지역 **[확인]**
- 영업 포인트: 20년 이상 경력, 평균 공사 기간 4주, 대표·이사 직접시공, 3D 시안 + 세부 가견적 공개, 공정률 맞춤 분할 납부, 쇼룸 자재 선택, 카톡방 실시간 현장 공유 **[확인]**
- 진행 절차 6단계: 견적 문의 → 디자인 미팅(3D 시안·가견적) → 계약(계약금 10%) → 디자인 확정·자재 선정 → 시공(입주민 동의서·공사 신고 후 착공) → 검수·입주(검수 후 잔금) **[확인]**

### 기존 시스템 요약
- 형태: HTML 파일 하나(약 350KB)로 된 브라우저 앱. 서버·로그인 없음. PWA 메타만 있음 **[확인]**
- 저장: 브라우저 `localStorage` 키 `LKB_ERP_DEMO` / `LKB_ERP_LIVE`(이전 키 `LKB_ERP_V1`, `LKB_ERP_V1_ALT`, 데이터셋 전환용 `{KEY}_ALT`). AI 렌더 이력은 IndexedDB `LKB_AI_{모드}`. 백업은 JSON 파일 내려받기·불러오기 **[확인]**
- 모드: `demo`(시연용 예시 데이터)와 `live`(수플렉스·오톤도 연동 데이터). 이번에 받은 파일은 demo **[확인]**
- 외부 연동 **[확인]**
  - 수플렉스(suplex.kr): 인테리어 운영 SaaS. 고객·프로젝트·공정·지출·견적·업체를 읽어 와 병합. ERP 쪽 변경은 되돌려 보내지 않음. 동기화는 "Aside"(AI 비서)에게 말로 시킴
  - 오톤도(otondo.co.kr): 3D 설계·렌더 SaaS. 설계를 단지명·주소로 고객에 자동 연결, 수동 연결·해제 가능
  - 문의 채널: Google Apps Script 웹앱 + 구글 시트("엘케이빌더 문의함")를 1분마다 폴링. 카카오 채널 스킬·네이버 톡톡 웹훅도 이 스크립트가 받음
  - AI 렌더: Google Gemini 이미지 모델을 브라우저에서 사용자 API 키로 직접 호출. 키가 없으면 "Aside 처리 대기"로 쌓음
- 실제 운영 데이터 규모·사용 기간은 알 수 없다. 받은 파일 안 샘플은 수도권 단지 이름이라 실제 영업 지역(전북)과 다르다 → 데모용 가짜 데이터로 본다 **[추정]**

### 기존 시스템의 한계 (새로 만드는 이유)
- 기기별 브라우저에 데이터가 갇혀 있다. 여러 직원·기기 공유 불가, 브라우저 정리 시 유실 위험
- 대표/직원 전환이 버튼 하나라 원가·계좌가 사실상 누구에게나 보인다
- 고객 페이지·알림톡은 화면 미리보기와 "문구 복사"까지만 있다. 실제 발송·공개 링크 없음
- 수플렉스 동기화·AI 렌더 처리가 사람(Aside 대화)에 의존한다

## 범위

### 1차에 만드는 것 [제안]
- 기존 ERP 메뉴 중 아래 13개를 서버 기반으로 이식: 대시보드, 문의·상담, 채널 연동, 상담 스튜디오(3D), 견적 스튜디오, 현장 관리, 공정 일정표, 발주·지출, 마감재 라이브러리, 수금·손익, A/S, 협력업체, 설정
- 실제 로그인·권한(대표/직원 화면 전환 대신 서버 권한)
- 고객(건축주) 포털: 기존 "고객 페이지" 미리보기를 실제 링크로. 공정·결제·마감재·3D 시안·A/S 접수
- 공개 견적 문의 폼: Apps Script 대신 server API로 받음. 홈페이지·리틀리·인스타 등 채널별 링크
- 승인함, 루틴 관리, 맥미니 수집기(수플렉스·오톤도 읽기, 오늘의집 알림 수집)
- 알림톡 발송(고객 공정 안내, 수금 안내, 협력업체 2주 공정 공유) — 전부 승인함 경유
- 견적서·디자인 제안서 PDF, iOS·Android WebView 앱

### 2차로 미루는 것
- 맞춤가구 3D 설계(가구 배치·제작도면·단가). 1차는 기존 화면을 그대로 띄우는 수준만 검토
- AI 기능 전부: 붙여넣기 문의 구조화, 견적 초안, 브리핑 문장, 고객 응대 초안. AI는 Claude만 쓰고 브랜드 대표 명의 구독으로 server 가 Agent SDK 를 부른다(안성깍두기 DESIGN.md 7.5와 같음). 1차에는 `AiService` 인터페이스만 둔다
- AI 렌더(이미지 생성): Claude는 이미지를 만들지 않는다. 기존 Gemini 방식 유지 여부는 결정 필요(필요한 자료·결정)
- 인스타그램·쓰레드 게시물 예약 발행, 네이버 블로그 포트폴리오 연동
- 협력업체 포털(업체가 직접 일정 확인·완료 체크)

### 넣지 않는 것
- 가맹점·로열티·발주 마감·POS 매출 등 프랜차이즈 모듈. 이 회사는 프로젝트(현장) 단위 사업이라 해당 없음
- 수플렉스로 다시 쓰기(쓰기 연동). 기존도 읽기 전용이었다

## 서비스 구성도

```
  대표·직원 (PC·앱)        고객(건축주) (모바일)       잠재 고객
        │                        │                       │ 공개 문의 폼
   admin (Vercel)          portal (Vercel) ─────────────┘
        └───────────┬────────────┘
                    │ HTTPS (JWT)
             server (Cloudtype) ──── Supabase Postgres (이 브랜드 전용)
              │   │   │               Redis (BullMQ·캐시·OTP)
              │   │   └─ S3 호환 스토리지 (현장 사진·렌더·견적서 PDF·도면)
              │   └───── 외부 API: Solapi(알림톡·문자), 네이버 톡톡 웹훅,
              │                    카카오 채널 스킬 웹훅, (2차) Meta, Claude
              │
              │ ← outbound (작업 가져가기·결과 올리기)
          agent (맥미니) ── Playwright ── 수플렉스 · 오톤도 · 오늘의집 파트너센터
              └ macOS 키체인: 외부 계정 비밀번호 (여기에만 저장)

   (나중) 더비서 control ←→ server /ops API, 상태 보고, 운영자 SSO
```

### 레포 구조 [제안]
```
brand-lk-builder/
├─ server/      NestJS 11 + Prisma 7   API, 루틴 스케줄러, 수집기 작업 API, PDF 생성
├─ admin/       Next.js 16             회사 콘솔 (대표·직원·더비서 운영자)
├─ portal/      Next.js 16             고객 포털 + 공개 문의 폼 (모바일 우선)
├─ agent/       Node + Playwright      맥미니 수집기
├─ packages/
│  ├─ shared/   타입, zod 스키마, 상수(공종·상태값), 견적·물량·공정 계산 함수
│  ├─ studio3d/ 기존 three.js 상담 스튜디오·도면 해석 코드 (브라우저 전용)
│  ├─ ui/       기존 ERP CSS·아이콘을 React로 옮긴 것
│  └─ config/   eslint, tsconfig, tailwind 프리셋
├─ ios/ aos/    WebView 셸 (baby-rang 구조)
└─ docs/
```

| 앱 | 로컬 포트 | 배포 | 비고 |
|---|---|---|---|
| server | 15080 | Cloudtype | 안성깍두기(14000번대)와 겹치지 않게 15000번대 |
| admin | 15001 | Vercel | |
| portal | 15000 | Vercel | 고객 페이지·문의 폼 |
| agent | - | 맥미니(launchd) | 안성깍두기와 같은 맥미니에 브랜드별 프로필로 |

- 원칙(안성깍두기와 동일): 외부로 나가는 행동은 전부 승인함 경유, 외부 계정 비밀번호는 맥미니에만, 외부 원본 데이터는 필요한 만큼만 저장, AI는 Claude 하나.
- `shared`의 견적·물량·공정 계산은 기존 함수(`planQty`, `autoEstimate`, `estSum`, `autoSchedule`)를 그대로 옮겨 server·admin이 같은 결과를 낸다.

## 사용자와 권한

| 종류 | 누구 | 로그인 | 들어가는 곳 | 범위 |
|---|---|---|---|---|
| `OPERATOR` | 더비서 운영자 | 이메일+비밀번호 (나중에 control SSO) | admin | 전체 + 운영 메뉴 |
| `ADMIN` | 대표·이사 | 이메일+비밀번호 | admin | 전 메뉴, 원가·이익·업체 계좌, 승인 |
| `STAFF` | 실장·디자이너·현장 소장 | 이메일+비밀번호 | admin | 메뉴별 권한. 기본은 원가·이익·계좌 숨김 |
| `CUSTOMER` | 건축주 | 휴대폰 인증번호 (현장별 초대 링크) | portal | 자기 현장만 |

- 기존 ERP는 "대표 모드 / 직원 모드" 토글뿐이고 인증이 없다 **[확인]**. 직원 모드에서 숨기는 것: 견적 원가 단가·마진, 지출 금액, 수금·손익 메뉴, 대시보드 이익률, 협력업체 계좌 **[확인]**
- [제안] 이 구분을 서버 권한 플래그 `canSeeCost`로 바꾼다. API 응답에서 원가 필드를 아예 빼서 보낸다(화면 숨김만으로 끝내지 않는다).
- [제안] STAFF 메뉴 권한은 `NONE | READ | WRITE`. 승인 권한은 별도 플래그 `canApprove`.
- [제안] 고객 포털은 원가·업체 단가·내부 메모를 절대 내보내지 않는다(기존 고객 페이지 설명 문구와 같음).
- [제안] 현장 담당자(`manager`)를 사용자로 연결해 "내 현장" 필터, 알림 대상으로 쓴다. 기존은 이름 문자열 **[확인]**.

## 기능 명세

기존 ERP 메뉴 그룹·순서를 유지한다 **[확인]**. 데이터 분류: **A** 우리 DB가 원본 / **B** 외부가 원본, 읽어 와서 연결 / **C** 계산값(저장 안 함).

### admin (회사 콘솔)

| 그룹 | 메뉴 | 기존 키 | 기존 기능 [확인] | 1차 구현 [제안] | 데이터 출처 |
|---|---|---|---|---|---|
| - | 대시보드 | dash | 진행 현장 수, 이번 달 수금, 미수금(기한 경과), 예상 이익률(대표만), 현장 진행표, 이번 주 상담·공정 일정, 영업 파이프라인·전환율, 월별 매출·이익(6개월), 수금 예정 21일·미처리 A/S | 그대로 + 승인 대기·루틴 실패 카드 | C |
| 영업·상담 | 문의·상담 관리 | lead | 상태별 칸반(드래그 이동)·전체 목록, 상담 카드(연결된 견적·현장·3D 상담·오톤도 시안), 3D 상담·견적 작성·계약 전환 버튼 | 그대로 + 담당자 배정, 상태 변경 이력, 중복 문의 병합 | A |
| 영업·상담 | 채널 연동 | chan | 채널 6개 안내(홈페이지·리틀리·인스타·쓰레드·스마트플레이스·오늘의집), 채널별 전용 링크·삽입 코드, 붙여넣기 파서(이름·연락처·평형·예산·주소·채널·스타일 추출), 채널별 유입 건수 | 문의 폼·웹훅을 server가 직접 수신, 채널별 링크(`?src=`), 붙여넣기 파서 이식(정규식), 유입 통계 | A |
| 영업·상담 | 상담 스튜디오 (3D) | studio | 3단계: 도면(평형 템플릿 4종, 방 추가·이동·복제) → 컨셉(6종, 공간별 혼합) → 물량·견적. 3D 동기화(벽·문·창 자동 생성, 가구·조명 배치, 실사 렌더), 시점 캡처, 상담 저장, 고객 제안서 인쇄 | 기존 three.js 코드를 `packages/studio3d`로 옮겨 그대로 사용. 상담 기록·캡처 이미지는 server 저장 | A |
| 영업·상담 | 견적 스튜디오 | est | 견적 목록, 도면 물량 기반 자동 견적(14개 공종), 항목 편집, 할인 %, 공급가·VAT·합계, 원가·마진(대표만), 버전 복제, 마감재 라이브러리에서 추가, 견적서 인쇄, 상태(작성중/발송/계약) | 그대로 + 견적번호 순번 채번, PDF 저장, 고객에게 견적 링크 발송(승인함), 수정 이력 | A |
| 시공 | 현장 관리 | proj | 현장 카드(공정률·수금률·컨셉 색상), 상세 탭: 개요·공정표·3D 시안·마감재·지출·수금·A/S·고객 페이지, 고객 알림톡 문구 복사, 현장 메모 | 그대로 + 현장 사진·일지, 고객 포털 초대, 알림톡 실제 발송(승인함) | A (+B 오톤도) |
| 시공 | 공정 일정표 | sched | 진행 현장 전체 간트(6주), 2주 이동, 공정 편집(기간·업체·완료, 이후 공정 자동 밀기), 2주 공정 텍스트 복사(업체 단톡방용) | 그대로 + 업체별 2주 일정 알림톡 발송(승인함), 일요일 외 휴무일 설정 | A |
| 시공 | 발주·지출 | exp | 현장별 지출 목록·등록, 공종별 지출 막대(대표만), 상태(발주요청·발주완료·입고·결제완료) | 그대로 + 영수증·세금계산서 첨부 | A |
| 설계 | AI 렌더 | ai | 업로드·상담 3D·맞춤가구 3D·오톤도 이미지 → 포토리얼 렌더, 모드(렌더링/화질 개선), 컨셉·조명·창밖 뷰·비율, 전후 비교, 히스토리, 고객·현장에 저장 | 2차. 1차는 결과 이미지 업로드·현장 연결만 | 결정 필요 |
| 설계 | 맞춤가구 3D 설계 | furn | 공간별 가구 11종 배치, 치수·컬러(6색)·손잡이·LED, 3D·제작도면·단가, 견적서 일괄 추가 | 2차 | A |
| 설계 | 마감재 라이브러리 | mat | 분류별(바닥·벽·아트월·주방·욕실·조명·도어·기타) 품명·단위·판매가·원가·색상 | 그대로 + 사진, 공급처, 쇼룸 비치 여부 | A |
| 재무·사후 | 수금·손익 | fin | 대표 전용. 총 계약액·수금·미수·예상 이익, 현장별 계약가·수금률·예정 원가·실지출·이익률, 수금 일정 전체·입금 확인·연체 표시 | 그대로 + 입금 확인 이력, 수금 안내 알림톡(승인함) | A, C |
| 재무·사후 | A/S 관리 | as | 접수·일정확정·처리완료 3단 보드, 접수(현장·내용·방문일·담당 업체) | 그대로 + 고객 포털 접수, 사진, 하자보수 기간 표시 | A |
| 기본 | 협력업체 | vend | 업체명·공종·담당·연락처·평가(별 5)·진행 현장 수·계좌(대표만) | 그대로. 계좌는 암호화 저장 | A |
| 기본 | 설정 | set | 회사 정보·로고(견적서·제안서 표시), 권한 설명, 데이터셋 전환, 백업·복원 | 회사 정보, 계정·권한, 수금 비율·견적 문구 기본값, 알림 템플릿, 휴무일 | A |
| 기본 | 수플렉스·오톤도 연동 | sync (live 전용) | 연동 상태·건수, 고객별 오톤도 시안, 미연결 설계 수동 연결 | "연결" 메뉴로 통합: 외부 계정 상태, 마지막 동기화, 미연결 설계 연결 | B |
| 신규 | 승인함 | - | 없음 | 알림톡·문자·견적 링크 발송 등 외부 행동 승인 | A |
| 신규 | 루틴 | - | 없음 | 루틴 on/off, 실행 이력, 실패 알림 | A |

- 전역 검색(⌘K): 고객·현장·견적·업체·메뉴 **[확인]** → 그대로 이식.
- 모바일 하단 탭: 홈·문의·3D 상담·현장·전체 **[확인]** → 그대로.

### portal (고객·공개)

| 화면 | 기존 | 1차 기능 [제안] |
|---|---|---|
| 견적 문의 폼 | `#form=` 공개 폼 **[확인]**: 성함·연락처·주소·평형·희망 시기·희망 스타일(컨셉 6종)·예산 구간·요청사항·개인정보 동의(1년 보관) | 같은 항목. `?src=` 로 채널 기록. 스팸 방지, 접수 즉시 담당자 푸시 |
| 고객 현장 페이지 | 미리보기만 **[확인]**: 3D 시안, 공사 일정, 결제 일정, 선택 마감재 | 휴대폰 인증으로 열람. 공정 진행률, 오늘·다음 공정, 결제 일정·입금 여부, 마감재, 3D 시안·현장 사진, 공지 |
| A/S 접수 | 없음 | 준공 현장 고객이 사진과 함께 접수 → admin A/S로 |
| 견적서 보기 | 인쇄만 **[확인]** | 견적 링크(버전별) 열람·PDF 받기. 원가 필드 없음 |

## 업무 규칙

기존 코드의 계산·자동 생성 규칙 **[확인]**. 값은 1차에서 설정으로 뺀다 **[제안]**.

### 상태 흐름
- 문의: 신규문의 → 상담예약 → 실측 → 견적발송 → 계약 / 보류. 상담 저장 시 신규문의→상담예약, 견적 작성 시 견적발송, 계약 전환 시 계약으로 자동 변경
- 견적: 작성중 → 발송 → 계약. 버전 복제 시 새 버전은 작성중
- 현장: 계약 → 착공 → 시공중 → 준공 → A/S
- 마감재 선정: 선정중 → 확정 → 발주완료 → 입고
- 지출: 발주요청 → 발주완료 → 입고 → 결제완료
- A/S: 접수 → 일정확정 → 처리완료

### 견적 계산
- 공종 14개: 가설·철거, 설비, 전기·조명, 목공, 도장·필름, 타일, 욕실, 도배, 바닥, 주방가구, 맞춤가구, 창호·중문, 조명기구, 기타·관리
- 항목: 공종·품명·규격·단위·수량·판매 단가·원가 단가
- 공급가 = Σ(수량×단가) × (1 − 할인%), 부가세 10%, 이익 = 공급가 − Σ(수량×원가)
- 자동 견적: 도면 물량(바닥·벽·천장 면적, 둘레, 문·창 수, 욕실 수·습식 면적, 주방 길이, 평) × 컨셉별 자재 단가. 상가 도면이면 맞춤가구·중문 제외
- 견적번호 `LK-YYMM-NNN`. 기존은 끝 3자리가 난수 → [제안] 월별 순번
- 견적서 문구: 유효기간 30일, 실측 후 수량 변경 가능, 하자보수 준공 후 1년(설비·방수 2년)
- 고객 제안서 예상 공사비: 자동 견적 공급가의 95%~108% 범위로 표시

### 계약 전환
- 계약 시 자동 생성: 현장, 공정표(14개 공종), 수금 일정, 마감재 선정표(공간·구분·품목, 컨셉 기준 6행)
- 수금 일정: 계약금 10%(계약일) / 착공금 30%(착공일) / 중도금 30%(6번째 공정 시작일) / 잔금 30%(준공 +3일). 금액은 VAT 포함 합계 기준
- 공정: 공종별 기본 일수(가설·철거 3, 설비 2, 전기 2, 목공 6, 타일 4, 욕실 2, 도장 3, 도배 2, 바닥 2, 주방 2, 맞춤가구 2, 창호 1, 조명 1, 기타 1), 일요일 건너뜀, 공종이 같은 협력업체 자동 배정
- 공정 하나를 늦추면 뒤 공정을 같은 일수만큼 밀 수 있다

### 확인할 차이
- 홈페이지는 "계약금 10% → 착수금 → 중도금(공정별 순차) → 잔금(검수 후)"이고 비율은 계약금만 명시. ERP 샘플은 10/30/30/30 고정 → 현장별 수금 단계·비율을 자유롭게 편집할 수 있게 만든다 **[제안]**
- 홈페이지 평균 공기 4주 ≈ ERP 자동 공정 합계(약 33 작업일, 일요일 제외 약 5.5주)와 차이 → 기본 일수는 회사와 확인

## 데이터 모델

Supabase Postgres 하나, Prisma 7 멀티 파일 스키마(`prisma/schema/{platform,interior,automation}.prisma`). 금액은 원 단위 `Int`, 날짜는 `@db.Date`, ID는 `uuid(7)`. 관계·인덱스는 구현 때 붙인다. 필드는 기존 ERP 객체 기준 **[확인]**, 추가 필드는 **[제안]**.

### platform
안성깍두기 `platform.prisma`를 그대로 쓴다: User, MenuPermission, RefreshToken, AuditLog, Approval, Notification, PushDevice, FileObject, Setting, ExternalAccount. 차이는 아래만.
```prisma
enum UserKind { OPERATOR ADMIN STAFF CUSTOMER }

model User {
  // ... 안성깍두기와 동일
  canSeeCost Boolean @default(false)   // 원가·이익·계좌 열람 (기존 대표 모드)
  canApprove Boolean @default(false)
}

model ProjectMember {                   // 고객·담당 직원 ↔ 현장
  userId    String
  projectId String
  role      String                      // customer, manager
  @@id([userId, projectId])
}
```

### interior (영업·견적·시공)
```prisma
enum LeadStatus     { NEW APPOINTMENT SURVEY QUOTED CONTRACTED ON_HOLD }   // 신규문의~보류
enum EstimateStatus { DRAFT SENT CONTRACTED }
enum ProjectStatus  { CONTRACTED STARTED IN_PROGRESS COMPLETED AFTER_SERVICE }
enum ExpenseStatus  { REQUESTED ORDERED RECEIVED PAID }
enum FinishStatus   { SELECTING CONFIRMED ORDERED RECEIVED }
enum AsStatus       { RECEIVED SCHEDULED DONE }

model Lead {                 // 문의·고객 (기존 leads)
  id String @id @default(uuid(7))
  name String
  phoneEnc String?; phoneHash String?        // 암호화 + 조회용 해시
  address String                             // 현장 주소·단지·평형 원문
  siteName String?                           // 단지명 (오톤도 연결 키)
  areaPyeong Int?
  budget Int?
  source String                              // 홈페이지, 리틀리, 인스타그램 ... (CH_SRC 11종)
  status LeadStatus @default(NEW)
  receivedAt DateTime @db.Date
  appointmentAt DateTime?                    // 방문 상담 일시
  managerId String?
  memo String?
  preferredStyle String?                     // 컨셉 id
  desiredTiming String?                      // 1개월 이내 / 1~3개월 / 3개월 이후
  consentAt DateTime?                        // 개인정보 동의 (보관 1년)
  externalRef Json?                          // { suplexId, formRowId, talktalkUserId, kakaoUserId }
  createdAt DateTime @default(now()); updatedAt DateTime @updatedAt
}

model LeadEvent { id String @id @default(uuid(7)); leadId String; kind String; from String?; to String?; by String?; at DateTime @default(now()) }

model Consult {              // 3D 상담 기록 (기존 consults)
  id String @id @default(uuid(7)); leadId String; date DateTime @db.Date
  templateKey String         // a24, a34, a42, cafe
  rooms Json                 // [{ name, type, x, y, w, h }] m 단위
  conceptId String; conceptMix Json?
  renderFileIds String[]
}

model Concept {              // 마감 컨셉 6종 (기존 CONCEPTS, 3D 색상·재질 포함)
  id String @id              // mw, no, hg, jp, mc, dm
  name String; description String; colorTemp Int
  spec Json                  // floor, wall, accent, kitchen, bath, 가구 색상 등
  active Boolean @default(true); sort Int
}

model Material {             // 마감재 라이브러리
  id String @id @default(uuid(7))
  category String            // 바닥, 벽, 아트월, 주방, 욕실, 조명, 도어, 기타
  name String; unit String; price Int; cost Int; color String?
  conceptId String?; photoFileId String?; supplier String?
}

model Estimate {
  id String @id @default(uuid(7))
  no String @unique          // LK-YYMM-NNN
  leadId String; version Int; title String
  date DateTime @db.Date
  discountPct Float @default(0)
  status EstimateStatus @default(DRAFT)
  conceptId String?
  externalRef Json?          // { suplexId }
  items EstimateItem[]
}

model EstimateItem {
  id String @id @default(uuid(7)); estimateId String; sort Int
  trade String               // 14개 공종
  name String; spec String?; unit String; qty Float
  price Int; cost Int        // cost 는 canSeeCost 없으면 응답에서 제외
}

model Project {              // 현장 (기존 projects)
  id String @id @default(uuid(7))
  leadId String; estimateId String?
  name String; address String; areaPyeong Int?
  templateKey String?; conceptId String?; rooms Json?
  contractAmount Int         // 계약 공급가
  startDate DateTime @db.Date; endDate DateTime @db.Date
  status ProjectStatus @default(CONTRACTED)
  managerId String?; memo String?
  externalRef Json?          // { suplexId }
}

model ScheduleTask { id String @id @default(uuid(7)); projectId String; sort Int; trade String; name String; start DateTime @db.Date; end DateTime @db.Date; vendorId String?; done Boolean @default(false) }

model PaymentMilestone {     // 수금 일정
  id String @id @default(uuid(7)); projectId String; sort Int
  label String               // 계약금, 착공금, 중도금, 잔금
  pct Float; amount Int      // VAT 포함
  dueDate DateTime? @db.Date; paidDate DateTime? @db.Date; confirmedBy String?
}

model Expense { id String @id @default(uuid(7)); projectId String; date DateTime @db.Date; trade String; vendorId String?; item String; amount Int; status ExpenseStatus; receiptFileId String? }

model FinishSelection { id String @id @default(uuid(7)); projectId String; space String; category String; item String; status FinishStatus @default(SELECTING); vendorId String?; materialId String? }

model AsTicket {
  id String @id @default(uuid(7)); projectId String
  receivedAt DateTime @db.Date; title String; detail String?
  visitDate DateTime? @db.Date; vendorId String?
  status AsStatus @default(RECEIVED)
  source String @default("admin")   // admin, portal
  photoFileIds String[]
}

model Vendor {               // 협력업체
  id String @id @default(uuid(7))
  name String; trade String; contactName String?
  phoneEnc String?; rating Int @default(4)
  bankAccountEnc String?     // canSeeCost 만 복호화
  memo String?; active Boolean @default(true)
}

model SitePhoto { id String @id @default(uuid(7)); projectId String; fileId String; takenAt DateTime?; trade String?; caption String?; visibleToCustomer Boolean @default(true) }

model ExternalDesign {       // 오톤도 설계 (기존 S.otondo)
  id String @id              // 오톤도 designId
  name String; modifiedAt DateTime?; planUrl String?
  leadId String?; linkMode String?        // auto, manual, unlinked
  renders Json               // [{ room, url }] 원본 URL만, 이미지는 저장 안 함
}

model RenderImage { id String @id @default(uuid(7)); leadId String?; projectId String?; source String; fileId String; meta Json?; createdAt DateTime @default(now()) }   // 상담 캡처, AI 렌더, 업로드
```

### automation
안성깍두기와 같다: Routine, RoutineRun, AgentNode, AgentJob, (2차) AiUsage.

### 설정 키 (`Setting`) [제안]
`payment.defaultSchedule`([계약금 10, 착공금 30, 중도금 30, 잔금 30]), `estimate.validDays`(30), `estimate.warrantyNote`, `estimate.noFormat`, `schedule.tradeDays`(공종별 기본 일수), `schedule.holidays`(일요일), `company`(상호·주소·전화·로고·면허), `message.templates`, `message.sender`, `lead.retentionDays`(365).

### 기존 데이터 이전
- 기존 localStorage JSON 백업(`LKBUILDER_ERP_날짜.json`, 형식 `v:1`)을 읽는 가져오기 스크립트를 만든다. 객체 키: `company, leads, projects(schedule·payments·expenses·finishes·as·rooms 포함), estimates(items), vendors, materials, monthly, consults, otondo, studio` **[확인]**
- `monthly`(월 매출·이익)는 저장하지 않고 수금·지출에서 계산한다. 과거 월 수치만 별도 이력으로 보관 **[제안]**

## 연동·자동화

### 연동
| 대상 | 방식 | 방향 | 1차 |
|---|---|---|---|
| 공개 문의 폼(홈페이지·리틀리·인스타·쓰레드 링크) | portal 폼 → server API | 수신 | 예 |
| 네이버 톡톡 | 톡톡 파트너센터 챗봇 웹훅 → server | 수신 | 예 |
| 카카오톡 채널 | 카카오 i 오픈빌더 스킬 웹훅 → server | 수신 | 예 (사용 여부 확인) |
| 네이버 폼 | 홈페이지 현재 상담 신청 수단. 우리 폼으로 교체 또는 결과 수집 | 수신 | 결정 필요 |
| 오늘의집 파트너센터 | agent가 상담 요청·알림 메일 읽기 | 수신 | 예 |
| 인스타그램 DM | 붙여넣기 등록(반자동). 자동 수집은 Meta 앱 심사 후 | 수신 | 붙여넣기만 |
| 수플렉스 | agent(Playwright)로 읽기 전용 동기화 | 수신 | 예 (계속 쓸 경우) |
| 오톤도 | agent로 설계 목록·렌더 URL 읽기, 단지명 매칭 | 수신 | 예 |
| Solapi | 알림톡·문자 발송 | 발신(승인함) | 예 |
| Google Gemini 이미지 | 기존 AI 렌더 | 발신 | 2차·결정 필요 |
| Claude (Agent SDK, 대표 구독) | 문의 구조화·견적 초안·브리핑 문장 | 내부 | 2차 |

### 루틴 [제안]
루틴 정의는 `server/src/routines/*.ts` 코드, DB `Routine`은 켜기·끄기·일정만. 안성깍두기와 같은 엔진.

| key | 일정 | 내용 | 기존 대응 |
|---|---|---|---|
| `inquiry.notify` | 문의 수신 즉시 | 신규 문의 담당자 푸시, 미배정이면 대표에게 | 1분 폴링·토스트 |
| `inquiry.ohou` | 매시간 | 오늘의집 상담 요청 수집 → 신규문의 | Aside 루틴(안내 문구) |
| `suplex.sync` | 매일 07:00, 수동 실행 | 수플렉스 고객·현장·공정·지출·견적·업체 읽기, ERP 전용 정보(원가·마감재·A/S·3D) 보존 병합 | Aside에 말로 요청 |
| `otondo.sync` | 매일 07:10 | 설계·렌더 목록 갱신, 단지명 자동 연결 | Aside에 말로 요청 |
| `lead.followup` | 매일 09:00 | 신규문의 24시간 미연락, 견적발송 후 7일 무응답, 보류 재연락일 알림 | 신규 (폼 문구 "24시간 내 연락") |
| `payment.due` | 매일 09:00 | 수금 3일 전 고객 안내 알림톡 초안 → 승인함, 기한 경과 연체 표시·대표 알림 | 대시보드 미수금 |
| `schedule.vendor-share` | 매주 금 16:00 | 다음 2주 공정을 업체별로 묶어 알림톡 초안 → 승인함 | "일정 복사(업체 공유)" |
| `customer.progress` | 매주 월 10:00 | 현장별 공정률·다음 공정·다음 결제 안내 알림톡 초안 → 승인함 | "고객 알림톡 문구 복사" |
| `schedule.today` | 매일 07:30 | 오늘 시작·종료 공정, 지연 공정(종료일 지났는데 미완료) 담당자 알림 | 신규 |
| `as.visit` | 매일 08:00 | 오늘·내일 A/S 방문 알림 | 신규 |
| `briefing.morning` | 매일 07:30 | 신규 문의, 오늘 상담, 진행 현장, 수금 예정 요약(템플릿 문장, AI 2차) | 신규 |
| `lead.retention` | 매일 03:00 | 개인정보 보관 1년 경과 미계약 문의 파기(익명화) | 폼 동의 문구 |
| `approvals.execute` | 1분마다 | 승인된 발송 실행 | 신규 |
| `accounts.check` | 매일 06:30 | 수플렉스·오톤도·오늘의집 로그인 상태 확인 | 신규 |

- 알림톡 템플릿(카카오 검수 필요): 공정 안내, 수금 안내, 협력업체 2주 공정, 견적서 링크, 고객 포털 초대, A/S 방문 안내.
- 기존 문구 형식 그대로 시작: `[엘케이빌더] {고객}님, {현장} 공사 안내드립니다. 현재 공정 진행률 {n}% ...` **[확인]**

## 단계

| 단계 | 내용 | 완료 기준 |
|---|---|---|
| 0. 골격 | 레포(brand-lk-builder), server·admin·portal·agent·packages 뼈대, Dockerfile, 앱 셸 | `pnpm dev`로 server·admin·portal 이 뜬다 |
| 1. 플랫폼 | 인증(직원·고객), 메뉴 권한·`canSeeCost`, 감사로그, 승인함, 알림, 파일 | 직원 계정으로 원가가 API 응답에 안 나온다 |
| 2. 영업 | 문의·상담, 채널 연동(폼·톡톡·카카오 웹훅, 붙여넣기), 마감재·컨셉·협력업체, 설정 | 폼 문의가 1분 안에 칸반에 뜬다 |
| 3. 견적·3D | 견적 스튜디오, 계산 로직 이식, 견적서·제안서 PDF, 상담 스튜디오 3D 이식 | 같은 도면·컨셉에서 기존 ERP와 견적 합계가 같다 |
| 4. 시공·재무 | 계약 전환, 현장 관리(탭 8개), 공정표, 발주·지출, 수금·손익, A/S, 대시보드 | 샘플 현장 1개를 계약~준공까지 처리 |
| 5. 고객 포털 | 휴대폰 인증, 현장 페이지, 견적 열람, A/S 접수 | 고객이 단톡방 없이 공정·결제를 확인 |
| 6. 수집기·루틴 | agent(수플렉스·오톤도·오늘의집), 루틴 엔진, 알림톡 발송 | Aside 없이 동기화·안내 발송이 돈다 |
| 7. 앱·이전 | iOS·Android, 푸시, 기존 JSON·수플렉스 데이터 이전, 병행 운영 | 실사용 전환 |

3단계와 4단계는 동시에 진행할 수 있다. 2차(맞춤가구 3D, AI, 게시물 발행)는 7단계 이후.

## 필요한 자료·결정

### 자료
- 실제 운영 중인 live 버전 ERP 파일과 브라우저 백업 JSON(현재 받은 것은 demo)
- 수플렉스 계정 접근(또는 내보내기)과 계속 쓸지 여부
- 오톤도 계정·플랜(B2B 설계 센터 사용 여부)
- 기존 Apps Script 프로젝트·"엘케이빌더 문의함" 시트, 네이버 폼 응답
- 견적 단가표(공종별 실제 판매가·원가), 실제 컨셉·마감재 목록
- 공사 카톡방 운영 방식(누가 무엇을 올리는지), 알림톡 발신 프로필 유무
- 직원 구성과 역할(대표·이사·실장·디자이너·현장 소장 인원)

### 열린 질문
- 수플렉스를 대체하나, 병행하나? 대체라면 수플렉스 데이터 일괄 이전 후 `suplex.sync` 불필요. 병행이라면 어느 쪽이 원본인지 항목별로 정해야 한다
- AI 렌더: 더비서 방침은 AI = Claude 하나인데 Claude는 이미지를 생성하지 않는다. (a) 기존처럼 회사 명의 Gemini 키로 예외 허용 (b) 오톤도·SKP 등 외부 도구 결과만 업로드 (c) 제외 중 선택
- 상담 스튜디오(three.js 자체 3D)와 오톤도 중 실제로 고객 상담에 쓰는 것은? 둘 다 아니면 1차 3D 이식 범위를 줄인다
- 수금 단계·비율: 10/30/30/30 고정인가, 현장마다 다른가(홈페이지는 계약금 10%만 명시, 중도금 순차 청구)
- 관급·상업 공사(학교·매장)도 이 시스템으로 관리하나? 관급은 입찰·기성 청구 등 흐름이 달라 별도 모듈이 필요할 수 있다 **[추정]**
- 고객 포털 공개 범위: 현장 사진·공정 지연 사유를 고객에게 바로 보일지, 직원 확인 후 공개할지
- 도메인(자체 도메인 유무 — 현재 홈페이지는 임시 호스팅), 앱 이름·번들 ID, 홈페이지도 우리가 관리하는지
