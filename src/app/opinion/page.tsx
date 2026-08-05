import type { Metadata } from "next";
import { CategoryNewsPage } from "@/components/news/CategoryNewsPage";

export const metadata: Metadata = { title: "Opinión", description: "Columnas y análisis del fútbol paraguayo." };
export default function OpinionPage() {
  return <CategoryNewsPage titulo="Opinión" categoria="Opinión" descripcion="Firmas, análisis y miradas sobre el fútbol paraguayo." />;
}
