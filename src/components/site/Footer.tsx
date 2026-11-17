import { Link } from "@tanstack/react-router";
import { Phone, MessageSquareText } from "lucide-react";
import { Logo } from "./Logo";
import { NAV_LINKS } from "./nav";

export function Footer() {
  return (
    <footer className="bg-navy-gradient text-navy-muted">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Plataforma geoespacial de monitoramento, prevenção e alertas de desastres ambientais, em apoio
            às ações operacionais da Defesa Civil.
          </p>
        </div>
        <nav aria-label="Rodapé">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-tech">Navegação</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-navy-foreground">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-tech">Em emergência</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center gap-3">
              <Phone className="size-4 text-danger" />
              <span>
                <strong className="tabular text-navy-foreground">199</strong> Defesa Civil
              </span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="size-4 text-danger" />
              <span>
                <strong className="tabular text-navy-foreground">193</strong> Corpo de Bombeiros
              </span>
            </li>
            <li className="flex items-center gap-3">
              <MessageSquareText className="size-4 text-warning" />
              <span>
                Envie seu CEP por SMS para <strong className="tabular text-navy-foreground">40199</strong>
              </span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-border">
        <p className="mx-auto max-w-[1400px] px-4 py-5 text-xs sm:px-6">
          © 2026 GeoRisco Brasil · Dados históricos baseados em estimativas públicas.
        </p>
      </div>
    </footer>
  );
}
