import { Home, Package, ArrowLeftRight, Users, Sparkles } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", label: "Início", icon: Home },
  { to: "/produtos", label: "Estoque", icon: Package },
  { to: "/movimentos", label: "Movimentos", icon: ArrowLeftRight },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/assistente", label: "IA", icon: Sparkles },
];

export default function MobileNav() {
  const { pathname } = useLocation();
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-background/95 backdrop-blur border-t z-50 pb-[env(safe-area-inset-bottom)] select-none">
      <div className="grid grid-cols-5">
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                active ? "text-emerald-600" : "text-muted-foreground"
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