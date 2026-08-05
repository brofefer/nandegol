import type { Metadata } from "next";
import { CategoryNewsPage } from "@/components/news/CategoryNewsPage";

export const metadata: Metadata = { title: "División Intermedia", description: "Noticias de la División Intermedia paraguaya." };
export default function IntermediaPage() {
  return <CategoryNewsPage titulo="División Intermedia" categoria="Intermedia" descripcion="La campaña, los clubes y las historias de la categoría." />;
}
