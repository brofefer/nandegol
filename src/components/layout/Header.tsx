"use client";

import Link from "next/link";
import Image from "next/image";
import { Search, UserCircle } from "lucide-react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { Navbar } from "@/components/layout/Navbar";
import { TopBar } from "@/components/layout/TopBar";

export function Header() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 18);
  });

  return (
    <motion.header
      className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur transition-shadow duration-300 ${
        scrolled ? "border-slate-200 shadow-lg shadow-slate-900/10" : "border-transparent shadow-sm"
      }`}
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      <TopBar />
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4">
        <Link href="/" className="group relative flex items-center gap-3">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-[#061d38] p-1.5 shadow-lg shadow-slate-900/15 ring-2 ring-amber-300/70 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-2">
            <Image src="/brand/nandegol-logo.png" alt="Ñandegol" width={64} height={64} className="h-full w-full object-contain" priority />
          </span>
          <span>
            <span className="block text-2xl font-black tracking-tight text-[#062849] md:text-3xl">
              ÑANDE<span className="text-[#b99037]">GOL</span>
            </span>
            <span className="block text-xs font-bold uppercase text-slate-500">Noticias & análisis de fútbol</span>
          </span>
          <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-amber-400 transition-all duration-300 group-hover:w-full" />
        </Link>
        <div className="ml-auto hidden max-w-md flex-1 items-center gap-2 lg:flex">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9 transition-all duration-300 focus:shadow-lg focus:shadow-red-900/10" placeholder="Buscar noticias, clubes, jugadores..." />
          </div>
          <Button variant="outline" size="icon"><UserCircle className="h-5 w-5" /></Button>
          <Button variant="secondary">Iniciar sesión</Button>
        </div>
        <MobileMenu />
      </div>
      <Navbar />
    </motion.header>
  );
}
