import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findSpecBrand, specBrands } from "../brands";
import { loadSpec } from "../load-spec";
import { SpecSidebar } from "../spec-sidebar";

export function generateStaticParams() {
  return specBrands.map((brand) => ({ brand: brand.slug }));
}

export async function generateMetadata({ params }: PageProps<"/spec/[brand]">): Promise<Metadata> {
  const { brand: slug } = await params;
  const brand = findSpecBrand(slug);
  return { title: brand ? `${brand.name} 개발 명세 | 더비서` : "개발 명세 | 더비서" };
}

export default async function SpecPage({ params }: PageProps<"/spec/[brand]">) {
  const { brand: slug } = await params;
  const brand = findSpecBrand(slug);
  if (!brand) notFound();

  const spec = await loadSpec(brand.slug);

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <SpecSidebar brands={specBrands} activeSlug={brand.slug} toc={spec?.toc ?? []} />

      <main className="min-w-0 flex-1 px-4 py-8 md:px-12 md:py-12">
        <article className="mx-auto max-w-4xl">
          {spec ? (
            <>
              <h1 className="text-2xl font-extrabold tracking-tight text-ink md:text-3xl">{spec.title}</h1>
              <div className="spec-prose mt-6" dangerouslySetInnerHTML={{ __html: spec.html }} />
            </>
          ) : (
            <>
              <h1 className="text-2xl font-extrabold text-ink">{brand.name} 개발 명세</h1>
              <p className="mt-4 text-muted">아직 작성 중입니다.</p>
            </>
          )}
        </article>
      </main>
    </div>
  );
}
