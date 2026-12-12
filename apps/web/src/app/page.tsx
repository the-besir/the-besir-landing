import { Button } from "@the-besir/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">더 비서</h1>
      <p className="text-lg text-zinc-600 dark:text-zinc-400">곧 찾아옵니다.</p>
      <Button>사전 신청하기</Button>
    </main>
  );
}
