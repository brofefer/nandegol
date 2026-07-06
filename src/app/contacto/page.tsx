import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const metadata: Metadata = { title: "Contacto" };

export default function ContactoPage() {
  return <SiteShell><section className="mx-auto max-w-3xl px-4 py-8"><h1 className="mb-6 text-4xl font-black">Contacto</h1><Card className="grid gap-4 p-6"><Field label="Nombre"><Input /></Field><Field label="Email"><Input type="email" /></Field><Field label="Mensaje"><Textarea /></Field><Button>Enviar mensaje</Button></Card></section></SiteShell>;
}

