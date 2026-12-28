"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { INSTRUMENTOS } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function PartiturasFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const current = params.get("instrumento") ?? "TODOS";
  const q = params.get("q") ?? "";

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (!value) next.delete(key);
    else next.set(key, value);
    startTransition(() => {
      router.push(`/dashboard?${next.toString()}`, { scroll: false });
    });
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          defaultValue={q}
          onChange={(e) => setParam("q", e.target.value || null)}
          placeholder="Buscar por título o compositor…"
          className="pl-9"
        />
      </div>
      <div className="-mx-1 flex flex-wrap gap-2">
        <Chip
          active={current === "TODOS"}
          onClick={() => setParam("instrumento", null)}
          label="Todos"
        />
        {INSTRUMENTOS.map((i) => (
          <Chip
            key={i.value}
            active={current === i.value}
            onClick={() => setParam("instrumento", i.value)}
            label={i.label}
          />
        ))}
        {pending && <span className="ml-2 text-xs text-muted-foreground">Cargando…</span>}
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all",
        active
          ? "border-gold-400 bg-gold-100 text-gold-800 shadow-sm dark:bg-gold-900/30 dark:text-gold-200"
          : "border-border bg-card text-muted-foreground hover:border-gold-300 hover:text-foreground"
      )}
    >
      {label}
    </button>
  );
}
