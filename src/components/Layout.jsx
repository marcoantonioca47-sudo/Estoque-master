import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, Moon, Sun } from "lucide-react";
import MobileNav from "./MobileNav";
import SettingsModal from "./SettingsModal";
import UpdateChecker from "./UpdateChecker";
import { useModalHash } from "@/hooks/useModalHash";
import { getTema, toggleTema } from "@/lib/theme";

export const DESENVOLVEDOR = "Marco";

export default function Layout() {
  const location = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const handleSettingsChange = useModalHash(settingsOpen, setSettingsOpen, "#configuracoes");
  const [tema, setTema] = useState("escuro");

  useEffect(() => { setTema(getTema()); }, []);

  const onToggle = () => {
    toggleTema();
    setTema(getTema());
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-md min-h-screen bg-background flex flex-col relative shadow-sm">
        <header className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b">
          <div className="px-4 py-2.5 flex items-center justify-between pt-[calc(env(safe-area-inset-top,0.5rem)+0.625rem)]">
            <span className="font-bold text-sm tracking-tight">EstoqueMaster</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onToggle}
                aria-label="Alternar tema"
                className="w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                {tema === "escuro" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Configurações"
                className="w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 pb-28">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 1, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="px-4 py-3 text-center text-[11px] text-muted-foreground/80 select-none">
          Desenvolvido por <span className="font-semibold text-foreground/70">{DESENVOLVEDOR}</span>
        </footer>

        <MobileNav />
      </div>
      <UpdateChecker />
      <SettingsModal open={settingsOpen} onOpenChange={handleSettingsChange} />
    </div>
  );
}