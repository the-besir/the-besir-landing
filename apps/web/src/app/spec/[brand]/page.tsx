import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findSpecBrand, findSpecGuide, specBrands, specGuides } from "../brands";
import { loadSpec } from "../load-spec";
import { SpecSidebar } from "../spec-sidebar";

export function generateStaticParams() {
  return [...specBrands, ...specGuides].map((doc) => ({ brand: doc.slug }));
}

export async function generateMetadata({ params }: PageProps<"/spec/[brand]">): Promise<Metadata> {
  const { brand: slug } = await params;
  const brand = findSpecBrand(slug);
  const guide = findSpecGuide(slug);
  if (guide) return { title: `${guide.name} | 더비서` };
  return { title: brand ? `${brand.name} 개발 명세 | 더비서` : "개발 명세 | 더비서" };
}

export default async function SpecPage({ params }: PageProps<"/spec/[brand]">) {
  const { brand: slug } = await params;
  const brand = findSpecBrand(slug);
  const guide = findSpecGuide(slug);
  const doc = brand ?? guide;
  if (!doc) notFound();

  const spec = await loadSpec(doc.slug);

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <SpecSidebar brands={specBrands} guides={specGuides} activeSlug={doc.slug} toc={spec?.toc ?? []} />

      <main className="min-w-0 flex-1 px-4 py-8 md:px-12 md:py-12">
        <article className="mx-auto max-w-4xl">
          {spec ? (
            <>
              <h1 className="text-2xl font-extrabold tracking-tight text-ink md:text-3xl">{spec.title}</h1>
              <div className="spec-prose mt-6" dangerouslySetInnerHTML={{ __html: spec.html }} />
            </>
          ) : (
            <>
              <h1 className="text-2xl font-extrabold text-ink">{brand ? `${brand.name} 개발 명세` : doc.name}</h1>
              <p className="mt-4 text-muted">아직 작성 중입니다.</p>
            </>
          )}
        </article>
      </main>
    </div>
  );
}
