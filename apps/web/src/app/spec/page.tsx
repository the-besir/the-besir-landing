import { redirect } from "next/navigation";
import { specBrands } from "./brands";

export default function SpecIndexPage() {
  redirect(`/spec/${specBrands[0].slug}`);
}
