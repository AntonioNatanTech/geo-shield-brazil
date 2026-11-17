import type { ReactNode } from "react";

export function PageHeader({
  numero,
  eyebrow,
  titulo,
  descricao,
  children,
}: {
  numero: string;
  eyebrow: string;
  titulo: ReactNode;
  descricao?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-navy-gradient pt-16">
      <div className="grid-lines absolute inset-0 opacity-60" aria-hidden />
      <div className="relative mx-auto max-w-[1400px] px-4 pb-14 pt-14 sm:px-6 md:pt-20">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-tech">
          <span className="text-navy-muted">{numero} /</span> {eyebrow}
        </p>
        <h1 className="mt-4 max-w-4xl text-3xl font-bold tracking-tight text-navy-foreground sm:text-4xl md:text-5xl">
          {titulo}
        </h1>
        {descricao && <p className="mt-5 max-w-2xl text-base leading-relaxed text-navy-muted md:text-lg">{descricao}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-[1400px] px-4 sm:px-6 ${className}`}>{children}</div>;
}
