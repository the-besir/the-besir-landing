import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "개인정보처리방침 | 더비서",
  description: "더비서 웹사이트와 구글 캘린더 연동 기능의 개인정보처리방침",
};

const CONTACT = "thebesir.info@gmail.com";
const EFFECTIVE = "2026년 12월 16일";

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-10 text-lg font-bold text-ink">{children}</h2>;
}

export default function PrivacyPage() {
  return (
    <>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 text-[15px] leading-7 text-ink-2 sm:px-6">
        <Link href="/" className="text-sm font-bold text-ink">
          더비서
        </Link>
        <h1 className="mt-6 text-2xl font-extrabold text-ink">개인정보처리방침</h1>
        <p className="mt-2 text-sm text-ink-3">시행일: {EFFECTIVE}</p>

        <p className="mt-6">
          더비서(이하 &ldquo;우리&rdquo;)는 프랜차이즈 브랜드 본사를 위한 관리 화면을 만들고 운영합니다. 이 방침은 우리
          웹사이트(the-besir.info)와, 우리가 운영하는 브랜드 본사 관리 화면의 <b>구글 캘린더 연동</b> 기능에서 어떤
          정보를 어떻게 다루는지 설명합니다.
        </p>

        <H>1. 웹사이트</H>
        <p className="mt-3">
          웹사이트에는 회원가입이나 입력 양식이 없고, 우리는 방문자의 개인정보를 따로 모으지 않습니다. 다만 웹사이트를
          호스팅하는 사업자가 보안과 장애 대응을 위해 접속 기록(IP 주소, 브라우저 정보, 접속 시각)을 일정 기간 보관할 수
          있습니다.
        </p>

        <H>2. 구글 캘린더 연동</H>
        <p className="mt-3">
          브랜드 본사 담당자가 관리 화면에서 [구글 계정 연결]을 누르고 구글 로그인 후 권한을 허용하면, 그 브랜드의 본사
          캘린더 일정을 관리 화면에서 보고, 만들고, 고치고, 지울 수 있습니다. 연결은 담당자가 직접 허용한 경우에만
          이루어집니다.
        </p>
        <h3 className="mt-5 font-bold text-ink">요청하는 권한</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            <code className="text-sm">calendar.events</code>: 캘린더 일정 보기 · 만들기 · 고치기 · 지우기
          </li>
          <li>
            <code className="text-sm">calendar.calendarlist.readonly</code>: 연결한 계정이 볼 수 있는 캘린더 목록 보기 (브랜드
            캘린더를 고르는 데만 씀)
          </li>
        </ul>
        <p className="mt-2 text-sm text-ink-3">
          캘린더를 새로 만들거나 지우는 권한, 공유 설정을 바꾸는 권한, 지메일 · 드라이브 · 연락처 등 다른 구글 데이터에
          대한 권한은 요청하지 않습니다.
        </p>

        <h3 className="mt-5 font-bold text-ink">다루는 정보</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>연결한 구글 계정의 이메일 주소 (기본 캘린더 주소로 확인)</li>
          <li>캘린더 목록: 캘린더 이름, 캘린더 ID, 권한 수준</li>
          <li>고른 캘린더의 일정: 제목, 시작 · 종료 시각, 종일 여부, 장소, 설명, 색상</li>
          <li>구글이 발급한 갱신 토큰 (암호화해 저장)</li>
        </ul>

        <h3 className="mt-5 font-bold text-ink">쓰는 목적</h3>
        <p className="mt-2">
          위 정보는 해당 브랜드 본사 관리 화면의 캘린더에 일정을 보여 주고, 관리 화면에서 만들거나 고친 일정을 구글
          캘린더에 똑같이 반영하는 데만 씁니다. 광고, 프로필 만들기, 판매, 인공지능 모델 학습에는 쓰지 않습니다.
        </p>

        <h3 className="mt-5 font-bold text-ink">저장과 보관</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>정보는 해당 브랜드 전용 서버와 데이터베이스에 저장하며, 다른 브랜드와 함께 쓰지 않습니다.</li>
          <li>갱신 토큰은 암호화해 저장하고, 서버 밖으로 보내지 않습니다.</li>
          <li>
            관리 화면에서 [연결 끊기]를 누르면 구글에 토큰 취소를 요청하고 저장한 토큰과 캘린더 선택을 바로 지웁니다.
            이미 가져온 일정 사본은 브랜드 관리 화면 기록으로 남으며, 브랜드가 요청하거나 서비스 이용이 끝나면 지웁니다.
          </li>
        </ul>

        <h3 className="mt-5 font-bold text-ink">제3자 제공과 처리 위탁</h3>
        <p className="mt-2">
          구글 사용자 데이터를 제3자에게 팔거나 제공하지 않습니다. 서비스 운영을 위해 서버 · 데이터베이스 · 웹 호스팅을
          클라우드 사업자(Cloudtype, Supabase, Vercel)에 맡기며, 이들은 우리 지시에 따라 저장과 처리만 합니다. 법령에 따른
          요청이 있으면 그 범위 안에서 제공할 수 있습니다.
        </p>

        <h3 className="mt-5 font-bold text-ink">구글 API 서비스 사용자 데이터 정책 준수</h3>
        <p className="mt-2">
          더비서가 구글 API에서 받은 정보를 쓰고 다른 앱으로 옮기는 일은{" "}
          <a
            className="text-accent-ink underline"
            href="https://developers.google.com/terms/api-services-user-data-policy"
            target="_blank"
            rel="noreferrer"
          >
            Google API 서비스 사용자 데이터 정책
          </a>
          의 제한적 사용(Limited Use) 요건을 포함해 그 정책을 따릅니다.
        </p>

        <H>3. 권리와 연결 해제</H>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>브랜드 관리 화면 캘린더의 [연결 끊기]로 언제든 연결을 끊을 수 있습니다.</li>
          <li>
            구글 계정의{" "}
            <a className="text-accent-ink underline" href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">
              타사 앱 액세스 권한
            </a>{" "}
            화면에서 &ldquo;더비서 캘린더 연동&rdquo;의 권한을 직접 없앨 수도 있습니다.
          </li>
          <li>저장된 정보를 보거나 고치거나 지우고 싶으면 아래 연락처로 요청해 주세요.</li>
        </ul>

        <H>4. 문의</H>
        <p className="mt-3">
          개인정보 관련 문의: 더비서 ·{" "}
          <a className="text-accent-ink underline" href={`mailto:${CONTACT}`}>
            {CONTACT}
          </a>
        </p>

        <H>5. 방침 변경</H>
        <p className="mt-3">이 방침을 바꾸면 이 페이지에 시행일과 함께 알립니다.</p>

        <section lang="en" className="mt-12 rounded-lg border border-line bg-sunken p-5 text-sm leading-6">
          <h2 className="font-bold text-ink">Summary in English</h2>
          <p className="mt-2">
            The Besir builds and operates admin consoles for franchise brand headquarters. When a headquarters user clicks
            &ldquo;Connect Google account&rdquo; and grants access, the console uses the <code>calendar.events</code> and{" "}
            <code>calendar.calendarlist.readonly</code> scopes only to list that account&apos;s calendars, pick the
            brand&apos;s calendar, and read, create, update and delete its events from the console. We store the account
            email, the calendar list, event fields (title, time, location, description, color) and an encrypted refresh
            token in that brand&apos;s own database. We do not sell or share Google user data, and do not use it for
            advertising or to train AI models. Disconnecting revokes and deletes the token. The Besir&apos;s use and
            transfer of information received from Google APIs adheres to the{" "}
            <a
              className="text-accent-ink underline"
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noreferrer"
            >
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements. Contact: {CONTACT}.
          </p>
        </section>
      </main>

      <footer data-tone="dark" className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-ink-3 sm:flex-row sm:justify-between sm:px-6">
          <p className="font-medium text-ink">더비서</p>
          <p>© 2026 더비서</p>
        </div>
      </footer>
    </>
  );
}
