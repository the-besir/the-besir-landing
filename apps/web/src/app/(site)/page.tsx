import { VoiceWave } from "@/components/voice-wave";
import type { CSSProperties, ReactNode } from "react";
import { ButtonLink } from "@the-besir/ui/button";
import { IconCheck, IconCornerDownRight, IconMapPin, IconMessageCircle, IconMotorbike, IconSend, IconStar } from "@tabler/icons-react";
import { DeliveryDemo } from "@/components/demo/delivery-demo";
import { HeroDemo } from "@/components/demo/hero-demo";
import { OfficeDemo } from "@/components/demo/office-demo";
import { OrderDemo } from "@/components/demo/order-demo";
import { RadiusText } from "@/components/demo/radius";
import { ReviewDemo } from "@/components/demo/review-demo";
import { RoutineDemo } from "@/components/demo/routine-demo";
import { SalesDemo } from "@/components/demo/sales-demo";
import { SnsLocalDemo } from "@/components/demo/sns-local-demo";
import { SnsPostDemo } from "@/components/demo/sns-post-demo";
import { SnsReplyDemo } from "@/components/demo/sns-reply-demo";
import { VoiceDemo } from "@/components/demo/voice-demo";
import { SiteFooter } from "@/components/site-footer";
import { Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";

// 도입 상담 연락처 (mailto: 또는 폼 링크). 비어 있으면 상담 버튼을 숨긴다.
const CONTACT_HREF = "";
const NAV = [
  ["#features", "기능"],
  ["#sns", "SNS 자동화"],
  ["#order", "발주 자동화"],
  ["#delivery", "배달앱"],
  ["#voice", "음성 비서"],
  ["#office", "더비서 오피스"],
] as const;

const wrap = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";

function Bars() {
  return (
    <span aria-hidden className="ic-bars">
      {[45, 70, 55, 100, 80].map((h, i) => (
        <i key={i} style={{ height: `${h}%`, "--i": i } as CSSProperties} />
      ))}
    </span>
  );
}
const Dot = ({ className }: { className: string }) => (
  <i aria-hidden className={`ic-dot ${className}`} />
);

type Feature = {
  id: string;
  hue: string;
  title: ReactNode;
  body: string;
  also: string[];
  demo: ReactNode;
};
const features: Feature[] = [
  {
    id: "sales",
    hue: "green",
    title: (
      <>
        전 매장 매출을
        <br />
        <span className="ic ic-hue">
          <Dot className="bg-(--hd)" />
          10분
        </span>{" "}
        안에
      </>
    ),
    body: "POS와 연동해 10분마다 수집하고, 매장 · 메뉴 순위와 월말 예상까지 보여 줍니다.",
    also: ["매출 캘린더", "매장 진단", "엑셀 다운로드"],
    demo: <SalesDemo />,
  },
  {
    id: "review",
    hue: "yellow",
    title: (
      <>
        쌓이는 리뷰에
        <br />
        <span className="ic ic-hue">
          <IconStar aria-hidden />5
        </span>{" "}
        사람처럼 답합니다
      </>
    ),
    body: "전 매장 리뷰를 모아 부정 리뷰를 먼저 알립니다. 답글은 평소 내 말투로 써 두고, 승인하면 등록합니다.",
    also: ["긍정 · 부정 분류", "부정 리뷰 먼저 알림"],
    demo: <ReviewDemo />,
  },
  {
    id: "delivery",
    hue: "sky",
    title: (
      <>
        <span className="ic ic-hue ml-0!">
          <IconMotorbike aria-hidden className="line" strokeWidth={2.4} />
          배달앱
        </span>{" "}
        네 곳의
        <br />
        매출과 리뷰를 한곳에
      </>
    ),
    body: "배민 · 쿠팡이츠 · 요기요 · 땡겨요의 배달 매출을 모아 보여 줍니다. 리뷰 답글도 평소 내 말투로 쓰고, 승인하면 등록합니다.",
    also: ["배달 매출 집계", "리뷰 답글 자동화"],
    demo: <DeliveryDemo />,
  },
  {
    id: "routine",
    hue: "cobalt",
    title: (
      <>
        매일의 보고는
        <br />
        <span className="ic ic-hue">
          <Dot className="bg-(--hd)" />
          <span className="num">22:00</span>
        </span>{" "}
        정해진 시간에
      </>
    ),
    body: "매출 마감과 업무 보고를 하루 네 번 정리해 올리고, 미발주 매장도 함께 알립니다.",
    also: ["발주 연동", "맞춤 반복 업무"],
    demo: <RoutineDemo />,
  },
];

// SNS · 마케팅 자동화: 올리고, 답하고, 먼저 인사한다
const sns: Feature[] = [
  {
    id: "sns-post",
    hue: "violet",
    title: (
      <>
        초안은 더비서가 쓰고
        <br />
        <span className="ic ic-vivid">
          <IconCheck aria-hidden strokeWidth={2.6} />
          승인
        </span>{" "}
        한 것만 올립니다
      </>
    ),
    body: "사진과 글을 갖춘 초안을 올려 두면, 승인한 것만 매장 계정에 게시합니다. 매장마다 계정을 열고 프로필까지 정리합니다.",
    also: ["피드 · 스토리", "예약 게시", "매장별 계정"],
    demo: <SnsPostDemo />,
  },
  {
    id: "sns-reply",
    hue: "violet",
    title: (
      <>
        댓글이 달리면
        <br />
        <span className="ic ic-hue">
          <IconCornerDownRight aria-hidden className="line" strokeWidth={2.6} />
          답글
        </span>
        도 달립니다
      </>
    ),
    body: "기계 같은 말투가 아니라 평소 내 말투 그대로, 사람처럼 답글을 답니다. 불만과 사실 확인이 필요한 질문은 답하지 않고 담당자에게 넘깁니다.",
    also: ["평소 내 말투로", "하루 최대 30개", "어려운 질문은 사람에게"],
    demo: <SnsReplyDemo />,
  },
  {
    id: "sns-local",
    hue: "violet",
    title: (
      <>
        매장 주변{" "}
        <span className="ic ic-hue num">
          <IconMapPin aria-hidden className="line" strokeWidth={2.4} />
          <RadiusText />
        </span>
        <br />
        이웃에게 먼저 인사합니다
      </>
    ),
    body: "반경을 고르면 그 안의 주민과 가게 계정을 찾아 팔로우하고, 댓글과 답글로 먼저 다가갑니다. 기계 같은 말투가 아니라 평소 내 말투로 쓰고, 승인한 것만 답니다.",
    also: ["1 · 5 · 10 · 30km 선택", "평소 내 말투로", "동네 홍보"],
    demo: <SnsLocalDemo />,
  },
];

// 카톡 · 문자 접수 → OCR → 엑셀 저장 → 물류 발주 · 택배 접수 (제품 담당자가 확인한 흐름)
const order: Feature = {
  id: "order-chat",
  hue: "teal",
  title: (
    <>
      <span className="ic ic-hue">
        <IconMessageCircle aria-hidden className="line" strokeWidth={2.4} />
        카톡 · 문자
      </span>
      로 온 발주
      <br />
      옮겨 적지 마세요
    </>
  ),
  body: "점주가 카톡이나 문자로 발주를 보내면 더비서가 매장과 품목, 수량을 읽어 엑셀에 저장합니다. 저장한 내용 그대로 물류 발주와 택배 접수까지 끝냅니다.",
  also: ["OCR 자동 읽기", "엑셀 저장", "물류 발주 · 택배 접수"],
  demo: <OrderDemo />,
};

// 화면으로 길게 보여 주지 않은 나머지 기능
const more: { name: string; body: string; tags: string[]; stage?: string }[] = [
  { name: "상권 분석", body: "지도에 상권을 그려 저장하고, 주소만 넣으면 건물의 추정 월매출과 기존 가맹점 영업지역이 겹치는지 확인합니다.", tags: ["반경 50m ~ 3km", "출점 후보 관리"] },
  { name: "점주 앱", body: "점주는 말이나 글로 발주하고, 발주 현황 · 정산 · 공지를 앱 하나에서 봅니다.", tags: ["6자리 PIN", "음성 발주"] },
  { name: "전자 동의서", body: "광고 · 판촉 동의를 손가락 서명으로 받고, 동의율을 자동으로 계산합니다.", tags: ["손가락 서명", "동의율 자동 계산"] },
  { name: "가맹 관리", body: "가맹 개설 진행, 매장 점검, 계약서, 점주 손익까지 본사 화면에서 관리합니다.", tags: ["점검 22개 항목", "계약서 관리"] },
  { name: "계약서 검토", body: "계약서 사진이나 PDF를 올리면 더비서가 법률 · 상표 · 가맹 분쟁을 1차로 검토합니다. 최종 판단은 전문가에게 받도록 안내합니다.", tags: ["1차 자문"] },
  { name: "캘린더 · 브리핑", body: "계약 만료 · 로열티 · 세무 일정이 캘린더에 자동으로 표시되고, 아침 브리핑은 목소리로 듣습니다.", tags: ["일정 자동 표시", "음성 브리핑"] },
  { name: "맞춤 개발", body: "브랜드에 필요한 기능은 요청을 받아 설계하고, 개발해 반영합니다.", tags: ["생산계획 연동", "행사 관리"] },
  { name: "인테리어 ERP", body: "외식업 밖으로도 넓히고 있습니다. 상담 · 3D 시안 · 견적 · 공정을 한 흐름으로 잇습니다.", tags: ["업종 확장"], stage: "데모 단계" },
];

function FeatureArticle({ f }: { f: Feature }) {
  return (
    <article id={f.id} data-hue={f.hue} className={`hue-accent ${wrap} scroll-mt-20 py-20 sm:py-28`}>
      <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] lg:gap-16">
        <Reveal as="h3" className="d2">
          {f.title}
        </Reveal>
        <Reveal delay={120} className="lg:pb-2">
          <p className="text-body-l text-ink-2 text-pretty">{f.body}</p>
          <ul className="mt-5 flex flex-wrap gap-1.5">
            {f.also.map((x) => (
              <li key={x} className="rounded-[8px] bg-sunken px-2.5 py-1.5 text-label font-medium text-ink-soft">
                {x}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
      <Reveal delay={160} className="mt-12 sm:mt-16">
        {f.demo}
      </Reveal>
    </article>
  );
}

export default function V2() {
  return (
    <>
      <SiteHeader items={NAV} contactHref={CONTACT_HREF} initialTone="dark" />

      <main>
        {/* 히어로: 확정된 그대로 */}
        <section data-sec="hero" data-tone="dark" className="relative flex h-svh min-h-[600px] flex-col overflow-hidden">
          <div className="absolute inset-x-0 top-24 sm:top-28">
            <div className={wrap}>
              <HeroDemo />
            </div>
          </div>
          <div aria-hidden className="fade-hero pointer-events-none absolute inset-x-0 bottom-0" />
          <div className="relative isolate mt-auto flex w-full flex-col gap-8 px-5 pb-10 sm:px-8 sm:pb-12 lg:flex-row lg:items-end lg:justify-between lg:px-12">
            <div aria-hidden className="fade-copy pointer-events-none" />
            <h1 className="text-h5 font-semibold tracking-[-0.03em] sm:text-h1">
              더비서
              <br />
              프랜차이즈 브랜드의 <span className="whitespace-nowrap">24시간 비서</span>
              <br />
              <span className="text-ink-3">매출부터 발주까지 한 화면에서</span>
            </h1>
            <div className="flex shrink-0 flex-wrap gap-2 lg:pb-2">
              <ButtonLink href="#features" size="lg">
                기능 살펴보기
              </ButtonLink>
            </div>
          </div>
        </section>

        {/* 선언: 화면을 채우는 두 줄, 그리고 칩이 섞인 한 문단 */}
        <section data-sec="statement" data-tone="white">
          <div className={`${wrap} pt-32 pb-28 text-center sm:pt-48 sm:pb-40`}>
            <h2 className="d1">
              <Reveal as="span" className="block">
                매장은 늘고,
              </Reveal>
              <Reveal as="span" className="block" delay={120}>
                일손은 그대로
              </Reveal>
            </h2>
            <Reveal as="p" delay={200} className="lead mx-auto mt-20 max-w-[900px] text-ink-3 text-balance sm:mt-28">
              더비서는 프랜차이즈 본사를 위한 비서입니다. <span className="whitespace-nowrap text-ink">전 매장 매출을</span>{" "}
              <span className="whitespace-nowrap text-ink">
                <span className="ic ic-mark" data-hue="green">
                  <Bars />
                  10분마다
                </span>{" "}
                모으고,
              </span>{" "}
              매장 SNS는{" "}
              <span className="whitespace-nowrap text-ink">
                <span className="ic ic-mark" data-hue="violet">
                  <IconSend aria-hidden />
                  매일
                </span>{" "}
                올리고 답하고,
              </span>{" "}
              쌓이는 리뷰에는{" "}
              <span className="whitespace-nowrap">
                <span className="ic ic-mark" data-hue="yellow">
                  <IconStar aria-hidden />
                  답글 초안
                </span>
                을 써 두고,
              </span>{" "}
              매일의 보고는{" "}
              <span className="whitespace-nowrap text-ink">
                <span className="ic ic-mark" data-hue="cobalt">
                  <Dot className="bg-(--hd)" />
                  <span className="num">22:00</span>
                </span>{" "}
                정해진 시간에
              </span>{" "}
              <span className="text-ink">올립니다.</span>
            </Reveal>
          </div>
        </section>

        {/* 매출: 큰 제목(왼쪽) + 짧은 설명(오른쪽), 그 아래 제품 화면 */}
        <section id="features" data-sec="features" data-tone="white" className="scroll-mt-16">
          <FeatureArticle f={features[0]} />
        </section>

        {/* SNS · 마케팅 자동화: 가장 힘을 준 섹션. 올리고 → 답하고 → 먼저 인사한다 */}
        <section id="sns" data-sec="sns" data-tone="tint" className="scroll-mt-16">
          <div className={`${wrap} pt-28 pb-8 text-center sm:pt-40 sm:pb-12`}>
            <h2 className="d1">
              <Reveal as="span" className="block">
                올리고, 답하고,
              </Reveal>
              <Reveal as="span" className="block" delay={120}>
                먼저 인사합니다
              </Reveal>
            </h2>
            <Reveal as="p" delay={200} className="mx-auto mt-8 max-w-xl text-body-l text-ink-2 text-pretty">
              인스타그램 · 스레드 · 네이버 플레이스를 매장마다 매일 돌립니다. 브랜드 이름으로 나가는 글은 승인한 것만 올라갑니다.
            </Reveal>
          </div>
          {sns.map((f) => (
            <FeatureArticle key={f.id} f={f} />
          ))}
          {/* 파일럿에서 나온 숫자 */}
          <div className={`${wrap} pb-28 sm:pb-40`}>
            <Reveal>
              <dl className="grid border-t border-line-strong sm:grid-cols-2">
                {[
                  ["+114%", "게시물 상호작용"],
                  ["+54%", "프로필 방문"],
                ].map(([v, k]) => (
                  <div key={k} className="border-b border-line py-6 sm:border-b-0 sm:py-8">
                    <dd className="num text-h3 font-semibold tracking-[-0.02em] sm:text-h1">{v}</dd>
                    <dt className="mt-1 text-body-m text-ink-2">{k}</dt>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-caption text-ink-3">파일럿 브랜드의 본사 계정 기준입니다. 광고 없이 운영한 한 달을 그 전달과 비교했습니다.</p>
            </Reveal>
          </div>
        </section>

        {/* 발주 자동화: 점주가 메신저로 보낸 발주를 읽어 넣는다 */}
        <section id="order" data-sec="order" data-tone="white" className="scroll-mt-16">
          <FeatureArticle f={order} />
        </section>

        {/* 리뷰 · 루틴 업무 */}
        <section data-sec="features-2" data-tone="white">
          {features.slice(1).map((f) => (
            <FeatureArticle key={f.id} f={f} />
          ))}
        </section>

        {/* 음성 비서: 실제로 하는 말이 제목이다 */}
        <section id="voice" data-sec="voice" data-tone="tint" className="scroll-mt-16">
          <div className={`${wrap} py-28 text-center sm:py-40`}>
            <Reveal>
              <VoiceWave className="mb-8 sm:mb-12" />
            </Reveal>
            <Reveal as="h2" delay={80} className="d1 mx-auto max-w-[1000px] text-balance">
              어제 1등 매장
              <br />
              어디야?
            </Reveal>
            <Reveal as="p" delay={140} className="mx-auto mt-8 max-w-md text-body-l text-ink-2 text-pretty">
              브랜드 이름으로 부르면 대답합니다. 본사 PC에서 보던 화면이 휴대폰에서도 그대로입니다.
            </Reveal>
            <Reveal delay={200} className="mx-auto mt-16 max-w-[760px] text-left">
              <VoiceDemo />
            </Reveal>
          </div>
        </section>

        {/* AI 본사 오피스 */}
        <section id="office" data-sec="office" data-tone="dark" className="scroll-mt-16">
          <div className={`${wrap} py-28 sm:py-40`}>
            <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] lg:gap-16">
              <Reveal as="h2" className="d2">
                더비서
                <span className="ic ic-hue num" data-hue="purple">24명</span>이 일하고,
                <br />
                결재는 사람이 합니다
              </Reveal>
              <Reveal as="p" delay={120} className="text-body-l text-ink-2 text-pretty lg:pb-2">
                7개 팀이 업무를 하고 결과물을 결재함에 올립니다. 승인하기 전에는 완료되지 않습니다.
              </Reveal>
            </div>
            <Reveal delay={160} className="mt-12 sm:mt-16">
              <OfficeDemo />
            </Reveal>
            <Reveal as="p" delay={80} className="mt-6 text-body-m text-ink-2 text-pretty sm:mt-8 sm:text-body-l">
              <span className="font-semibold text-ink">화면 속 가상 오피스는 예시입니다.</span>{" "}
              원하시면 공간과 팀 구성을 브랜드에 맞게 커스텀해 드립니다.
            </Reveal>
          </div>
        </section>

        {/* 화면으로 다 보여 주지 못한 기능들: 이름 · 설명 · 꼬리표가 한 줄씩 */}
        <section id="more" data-sec="more" data-tone="white" className="scroll-mt-16">
          <div className={`${wrap} pt-28 sm:pt-40`}>
            <Reveal as="h2" className="d2">
              본사가 하는 일은
              <br />
              여기서 끝나지 않으니까
            </Reveal>
            <ul className="mt-12 border-t border-line-strong sm:mt-16">
              {more.map((m, k) => (
                <li key={m.name} className="border-b border-line">
                  <Reveal delay={(k % 4) * 60} className="grid gap-x-8 gap-y-2 py-6 lg:grid-cols-[220px_minmax(0,1fr)_auto] lg:items-baseline lg:py-8">
                    <h3 className="flex items-center gap-2 text-title-l font-semibold tracking-[-0.01em]">
                      {m.name}
                      {m.stage && (
                        <span className="rounded-full bg-sunken px-2 py-0.5 text-caption font-medium text-ink-2">{m.stage}</span>
                      )}
                    </h3>
                    <p className="max-w-[560px] text-body-m text-ink-2 text-pretty">{m.body}</p>
                    <p className="text-label text-ink-3">{m.tags.join(" · ")}</p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 마무리 */}
        <section data-sec="cta" data-tone="white">
          <div className={`${wrap} py-32 text-center sm:py-48`}>
            <Reveal as="h2" className="d1">
              우리 브랜드 이름의
              <br />
              24시간 비서
            </Reveal>
            <Reveal as="p" delay={140} className="mx-auto mt-8 max-w-md text-body-l text-ink-2 text-pretty">
              브랜드 이름으로 데모를 보여 드리고, 일부 매장부터 파일럿으로 시작합니다.
            </Reveal>
            {CONTACT_HREF && (
              <div className="mt-10">
                <ButtonLink href={CONTACT_HREF} size="lg">
                  도입 상담 받기
                </ButtonLink>
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />

    </>
  );
}
