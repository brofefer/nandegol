import type { Metadata } from "next";
import { CategoryNewsPage } from "@/components/news/CategoryNewsPage";

export const metadata: Metadata = { title: "Copa de Primera", description: "Noticias de la máxima categoría del fútbol paraguayo." };
export default function CopaDePrimeraPage() {
  return <CategoryNewsPage titulo="Copa de Primera" categoria="Copa de Primera" descripcion="Noticias, protagonistas y actualidad de la máxima categoría paraguaya." />;
}
