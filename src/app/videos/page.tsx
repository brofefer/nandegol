import type { Metadata } from "next";
import { CategoryNewsPage } from "@/components/news/CategoryNewsPage";

export const metadata: Metadata = { title: "Videos", description: "Videos del fútbol paraguayo." };
export default function VideosPage() {
  return <CategoryNewsPage titulo="Videos" categoria="Videos" descripcion="Entrevistas, goles y contenido audiovisual de Ñandegol." />;
}
