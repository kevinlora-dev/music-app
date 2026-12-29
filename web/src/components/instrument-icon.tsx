import { Guitar, Music, Mic2, Piano } from "lucide-react";

const Violin = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M12 2c-1 0-1.5 1-1.5 2v3l-2 1v3l2 1v6c0 2 1 4 1.5 4s1.5-2 1.5-4v-6l2-1v-3l-2-1V4c0-1-.5-2-1.5-2z" />
    <path d="M3 14l3 3" />
    <path d="M5 11l3 3" />
    <path d="M19 14l-3 3" />
    <path d="M21 11l-3 3" />
  </svg>
);

export const INSTRUMENT_META: Record<
  string,
  { label: string; Icon: React.ComponentType<{ className?: string }>; tone: string }
> = {
  VIOLIN: { label: "Violín", Icon: Violin, tone: "from-rose-500/15 to-rose-500/5 text-rose-600 dark:text-rose-300" },
  GUITARRA: { label: "Guitarra", Icon: Guitar, tone: "from-amber-500/15 to-amber-500/5 text-amber-700 dark:text-amber-300" },
  PIANO: { label: "Piano", Icon: Piano, tone: "from-sky-500/15 to-sky-500/5 text-sky-600 dark:text-sky-300" },
  VOZ: { label: "Voz / Coro", Icon: Mic2, tone: "from-violet-500/15 to-violet-500/5 text-violet-600 dark:text-violet-300" },
  OTRO: { label: "Otro", Icon: Music, tone: "from-emerald-500/15 to-emerald-500/5 text-emerald-600 dark:text-emerald-300" },
};

export function InstrumentIcon({
  instrumento,
  className = "h-6 w-6",
}: {
  instrumento: string;
  className?: string;
}) {
  const meta = INSTRUMENT_META[instrumento] ?? INSTRUMENT_META.OTRO;
  const Icon = meta.Icon;
  return <Icon className={className} />;
}

export function InstrumentTile({ instrumento }: { instrumento: string }) {
  const meta = INSTRUMENT_META[instrumento] ?? INSTRUMENT_META.OTRO;
  const Icon = meta.Icon;
  return (
    <div
      className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${meta.tone} ring-1 ring-inset ring-white/10`}
    >
      <Icon className="h-5 w-5" />
    </div>
  );
}
