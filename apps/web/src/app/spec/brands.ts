// /spec 에 노출할 브랜드. 명세 본문은 content/spec/<slug>.md
export type SpecBrand = {
  slug: string;
  name: string;
  tagline: string;
  logo: string;
};

export const specBrands: SpecBrand[] = [
  {
    slug: "anseong-kkakdugi",
    name: "안성깍두기",
    tagline: "쭈꾸미 전문점 프랜차이즈",
    logo: "/spec/logos/anseong-kkakdugi.png",
  },
  {
    slug: "lk-builder",
    name: "엘케이빌더",
    tagline: "인테리어 시공",
    logo: "/spec/logos/lk-builder.png",
  },
];

export function findSpecBrand(slug: string) {
  return specBrands.find((brand) => brand.slug === slug);
}
