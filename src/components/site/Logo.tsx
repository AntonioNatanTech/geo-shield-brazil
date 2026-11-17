import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-flex size-9 items-center justify-center", className)}>
      <svg viewBox="0 0 40 40" className="absolute inset-0 size-full" aria-hidden>
        <circle cx="20" cy="20" r="18" className="fill-tech/10 stroke-tech" strokeWidth="1.5" />
        <circle cx="20" cy="20" r="11" className="fill-none stroke-tech/60" strokeWidth="1" />
        <circle cx="20" cy="20" r="4.5" className="fill-none stroke-tech/40" strokeWidth="1" />
        <path d="M6 24c5-2 8 2 13 0s8-6 15-3" className="fill-none stroke-warning" strokeWidth="1.6" />
        <circle cx="26" cy="14" r="2.2" className="fill-danger" />
      </svg>
      <span className="absolute inset-[3px] overflow-hidden rounded-full">
        <span className="animate-radar absolute left-1/2 top-1/2 h-1/2 w-1/2 origin-top-left bg-gradient-to-br from-tech/50 to-transparent" />
      </span>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="leading-none">
        <span className="block text-base font-bold tracking-tight text-navy-foreground">
          GeoRisco <span className="text-tech">Brasil</span>
        </span>
        <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.18em] text-navy-muted">
          Inteligência geoespacial
        </span>
      </span>
    </span>
  );
}
