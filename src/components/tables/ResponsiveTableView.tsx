"use client";

import { useState } from "react";
import { List, TableProperties } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export function ResponsiveTableView({
  summary,
  complete,
}: {
  summary: React.ReactNode;
  complete: React.ReactNode;
}) {
  const [mode, setMode] = useState<"summary" | "complete">("summary");

  return (
    <>
      <div className="mb-3 flex justify-end md:hidden">
        <div className="grid grid-cols-2 rounded-md bg-slate-200/70 p-1" role="group" aria-label="Vista de tabla">
          <ModeButton active={mode === "summary"} onClick={() => setMode("summary")} icon={<List />}>
            Resumen
          </ModeButton>
          <ModeButton active={mode === "complete"} onClick={() => setMode("complete")} icon={<TableProperties />}>
            Completa
          </ModeButton>
        </div>
      </div>

      <div className="md:hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
          >
            {mode === "summary" ? summary : complete}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="hidden md:block">{complete}</div>
    </>
  );
}

function ModeButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex h-8 items-center justify-center gap-1.5 rounded px-3 text-xs font-bold transition ${
        active ? "bg-white text-slate-950 shadow-sm" : "text-slate-500 hover:text-slate-800"
      } [&_svg]:h-3.5 [&_svg]:w-3.5`}
    >
      {icon}{children}
    </button>
  );
}
