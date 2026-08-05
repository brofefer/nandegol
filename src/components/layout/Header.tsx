"use client";

import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { Navbar } from "@/components/layout/Navbar";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Header() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (latest) => setScrolled(latest > 18));

  return (
    <motion.header
      className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur-md transition-shadow duration-300 ${scrolled ? "border-slate-200 shadow-md shadow-slate-900/8" : "border-slate-100"}`}
      initial={{ y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <TopBar />
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2.5">
        <Link href="/" className="group flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-[#061d38] p-1 shadow-sm ring-1 ring-amber-300/70 transition-transform duration-300 group-hover:-translate-y-0.5">
            <Image src="/brand/nandegol-logo.png" alt="Ñandegol" width={48} height={48} className="h-full w-full object-contain" priority />
          </span>
          <span>
            <span className="block text-xl font-black text-[#062849] md:text-2xl">ÑANDE<span className="text-[#b99037]">GOL</span></span>
            <span className="hidden text-[10px] font-bold uppercase text-slate-400 sm:block">Noticias & análisis de fútbol</span>
          </span>
        </Link>
        <form action="/noticias" method="get" className="ml-auto hidden max-w-md flex-1 items-center gap-2 lg:flex">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input name="buscar" className="border-slate-200 bg-slate-50 pl-9 focus:bg-white" placeholder="Buscar en Ñandegol" />
          </div>
          <Button variant="ghost" size="icon" aria-label="Buscar"><Search className="h-5 w-5" /></Button>
        </form>
        <MobileMenu />
      </div>
      <Navbar />
    </motion.header>
  );
}
