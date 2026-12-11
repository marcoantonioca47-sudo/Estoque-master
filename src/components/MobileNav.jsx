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
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-6xl bg-background/80 backdrop-blur-2xl border border-white/15 shadow-[0_-12px_40px_-24px_rgba(0,0,0,.5)] rounded-t-2xl z-50 pb-[env(safe-area-inset-bottom)] select-none">
      <div className="grid grid-cols-4">
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex flex-col items-center gap-1.5 py-3 text-[11px] font-semibold transition-all rounded-xl mx-1 my-1",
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