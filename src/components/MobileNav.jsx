import { Home, Package, ArrowLeftRight, Users } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", label: "Início", icon: Home },
  { to: "/produtos", label: "Estoque", icon: Package },
  { to: "/movimentos", label: "Movimentos", icon: ArrowLeftRight },
  { to: "/clientes", label: "Clientes", icon: Users },
];

export default function MobileNav() {
  const { pathname } = useLocation();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-[100] w-full rounded-t-2xl border border-white/15 bg-background/90 shadow-[0_-12px_40px_-24px_rgba(0,0,0,.5)] backdrop-blur-2xl select-none pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-4">
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1.5 py-2 text-[11px] font-semibold transition-all rounded-xl mx-1 my-1",
                active ? "text-emerald-600 bg-emerald-500/10" : "text-muted-foreground hover:bg-muted/70"
              )}
            >
              <Icon className={cn("w-5 h-5", active && "stroke-[2.5]")} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
