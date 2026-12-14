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
    <div className="em-app-shell relative w-full min-h-screen min-h-[100dvh]">
      <div className="em-app-frame mx-auto w-full max-w-6xl min-h-screen min-h-[100dvh] flex flex-col relative">
        <header className="sticky top-0 z-30 bg-background/75 backdrop-blur-2xl border-b border-white/20 shadow-[0_8px_30px_-24px_rgba(0,0,0,.45)]">
          <div className="px-5 md:px-8 py-3 flex items-center justify-between pt-[calc(env(safe-area-inset-top,0.5rem)+0.625rem)]">
            <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 via-emerald-600 to-teal-800 text-white flex items-center justify-center font-black text-lg shadow-lg shadow-emerald-700/25 ring-1 ring-white/30">E</div><div><span className="block font-extrabold text-base tracking-tight">Estoque Master</span><span className="block text-[10px] uppercase tracking-[.2em] text-muted-foreground font-semibold">Gestão inteligente</span></div></div>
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

        <main className="em-app-main min-w-0 w-full flex-1 pb-28 md:pb-32 px-3 sm:px-4 md:px-5">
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

        <footer className="em-app-footer px-4 py-5 text-center text-[11px] text-muted-foreground/80 select-none">
          Desenvolvido por <span className="font-semibold text-foreground/70">{DESENVOLVEDOR}</span>
        </footer>

      </div>
      <MobileNav />
      <UpdateChecker />
      <SettingsModal open={settingsOpen} onOpenChange={handleSettingsChange} />
    </div>
  );
}