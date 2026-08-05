"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Link as LinkIcon, MessageCircle, Send, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type ShareButtonsProps = {
  title: string;
};

export function ShareButtons({ title }: ShareButtonsProps) {
  const [copiado, setCopiado] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    };
  }, []);

  function urlActual() {
    return window.location.href;
  }

  function abrir(url: string) {
    const ventana = window.open(url, "_blank", "noopener,noreferrer,width=720,height=640");
    if (ventana) ventana.opener = null;
  }

  function compartirFacebook() {
    const parametros = new URLSearchParams({ u: urlActual() });
    abrir(`https://www.facebook.com/sharer/sharer.php?${parametros}`);
  }

  function compartirX() {
    const parametros = new URLSearchParams({ text: title, url: urlActual() });
    abrir(`https://twitter.com/intent/tweet?${parametros}`);
  }

  function compartirWhatsApp() {
    const parametros = new URLSearchParams({ text: `${title}\n${urlActual()}` });
    abrir(`https://wa.me/?${parametros}`);
  }

  async function copiarEnlace() {
    const url = urlActual();
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const campo = document.createElement("textarea");
      campo.value = url;
      campo.style.position = "fixed";
      campo.style.opacity = "0";
      document.body.appendChild(campo);
      campo.select();
      document.execCommand("copy");
      campo.remove();
    }
    setCopiado(true);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setCopiado(false), 2500);
  }

  return (
    <aside aria-label="Compartir noticia" className="mt-8 flex flex-wrap gap-2">
      <Button type="button" size="sm" variant="secondary" onClick={compartirFacebook}>
        <Share2 className="h-4 w-4" />Facebook
      </Button>
      <Button type="button" size="sm" variant="outline" onClick={compartirX}>
        <Send className="h-4 w-4" />X
      </Button>
      <Button
        type="button"
        size="sm"
        onClick={compartirWhatsApp}
        className="bg-emerald-600 text-white hover:bg-emerald-700"
      >
        <MessageCircle className="h-4 w-4" />WhatsApp
      </Button>
      <Button type="button" size="sm" variant="outline" onClick={copiarEnlace} aria-live="polite">
        {copiado ? <Check className="h-4 w-4 text-emerald-600" /> : <LinkIcon className="h-4 w-4" />}
        {copiado ? "Enlace copiado" : "Copiar enlace"}
      </Button>
    </aside>
  );
}
