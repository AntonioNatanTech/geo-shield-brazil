import { Link } from "@tanstack/react-router";
import { LockKeyhole, LogOut, Menu, ShieldCheck, Siren } from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { alertasQuery } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "./Logo";
import { NAV_LINKS } from "./nav";

export function Header() {
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => { setHydrated(true); }, []);
  const { data: alertas } = useQuery(alertasQuery);
  const { user, isAdmin, signOut } = useAuth();
  return (
    <header className="fixed inset-x-0 top-0 z-[1000] border-b border-navy-border bg-navy-deep/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="shrink-0" aria-label="GeoRisco Brasil — início"><Logo /></Link>
        <nav aria-label="Principal" className="hidden xl:block"><ul className="flex items-center gap-0.5">{NAV_LINKS.map((l) => <li key={l.to}><Link to={l.to} activeOptions={{ exact: l.to === "/" }} className="whitespace-nowrap rounded-md px-2 py-2 text-[13px] font-medium text-navy-muted transition-colors hover:text-navy-foreground data-[status=active]:bg-tech/10 data-[status=active]:text-tech">{l.label}</Link></li>)}</ul></nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link to="/alertas" className="hidden items-center gap-2 rounded-full border border-danger/40 bg-danger/10 px-3 py-1.5 text-xs font-semibold text-danger sm:flex xl:hidden 2xl:flex whitespace-nowrap"><span className="relative flex size-2"><span className="animate-pulse-ring absolute inline-flex size-full rounded-full bg-danger" /><span className="relative inline-flex size-2 rounded-full bg-danger" /></span>{hydrated && alertas ? `${alertas.length} alertas ativos` : "Central de alertas"}</Link>
          <Link to={isAdmin ? "/admin" : "/auth"} className="hidden items-center gap-1.5 rounded-md px-2.5 py-2 text-xs font-medium text-navy-muted hover:text-tech md:flex" title={isAdmin ? "Administração" : "Admin"}>{isAdmin ? <ShieldCheck className="size-4" /> : <LockKeyhole className="size-4" />}<span className="xl:hidden 2xl:inline">{isAdmin ? "Administração" : "Admin"}</span></Link>
          {user && <button type="button" onClick={() => void signOut()} aria-label="Sair da conta" title="Sair da conta" className="hidden size-9 items-center justify-center rounded-md text-navy-muted hover:bg-navy-foreground/10 hover:text-navy-foreground md:inline-flex"><LogOut className="size-4" /></button>}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="inline-flex size-10 items-center justify-center rounded-md text-navy-foreground hover:bg-navy-foreground/10 xl:hidden" aria-label="Abrir menu"><Menu className="size-5" /></SheetTrigger>
            <SheetContent side="right" className="z-[1100] border-navy-border bg-navy-deep text-navy-foreground"><SheetHeader><SheetTitle className="text-navy-foreground"><Logo /></SheetTitle></SheetHeader><nav aria-label="Menu móvel" className="mt-4 px-2"><ul className="space-y-1">{NAV_LINKS.map((l, i) => <li key={l.to}><Link to={l.to} onClick={() => setOpen(false)} activeOptions={{ exact: l.to === "/" }} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-navy-muted hover:bg-navy-foreground/5 hover:text-navy-foreground data-[status=active]:bg-tech/10 data-[status=active]:text-tech"><span className="font-mono text-xs text-tech/70">{String(i + 1).padStart(2, "0")}</span>{l.label}</Link></li>)}</ul><Link to="/alertas" onClick={() => setOpen(false)} className="mt-6 flex items-center gap-2 rounded-md bg-danger/15 px-3 py-3 text-sm font-semibold text-danger"><Siren className="size-4" /> Central de Alertas</Link><Link to={isAdmin ? "/admin" : "/auth"} onClick={() => setOpen(false)} className="mt-2 flex items-center gap-2 rounded-md bg-tech/10 px-3 py-3 text-sm font-semibold text-tech">{isAdmin ? <ShieldCheck className="size-4" /> : <LockKeyhole className="size-4" />}{isAdmin ? "Administração" : "Acesso administrativo"}</Link>{user && <button type="button" onClick={() => { setOpen(false); void signOut(); }} className="mt-2 flex w-full items-center gap-2 rounded-md px-3 py-3 text-left text-sm text-navy-muted hover:bg-navy-foreground/5"><LogOut className="size-4" /> Sair de {user.email}</button>}</nav></SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
