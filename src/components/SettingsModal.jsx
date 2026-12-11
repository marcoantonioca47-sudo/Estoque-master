import { useEffect, useState } from "react";
import ResponsiveModal from "@/components/ResponsiveModal";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Loader2, Download, LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { getTema, aplicarTema } from "@/lib/theme";
import { gerarRelatorioPDF } from "@/lib/reports";

export default function SettingsModal({ open, onOpenChange }) {
  const { logout } = useAuth();
  const [tema, setTema] = useState("escuro");
  const [baixando, setBaixando] = useState(false);

  useEffect(() => { if (open) setTema(getTema()); }, [open]);

  const toggleTema = () => {
    const escuro = tema !== "escuro";
    aplicarTema(escuro);
    setTema(escuro ? "escuro" : "claro");
  };

  const baixarRelatorio = async () => {
    setBaixando(true);
    try {
      await gerarRelatorioPDF();
    } finally {
      setBaixando(false);
    }
  };

  return (
    <>
      <ResponsiveModal open={open} onOpenChange={onOpenChange} title="Configurações" className="max-w-sm">
        <div className="space-y-4">
            <button
              type="button"
              onClick={toggleTema}
              className="w-full flex items-center justify-between rounded-xl border p-3 select-none"
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                {tema === "escuro" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                Tema {tema === "escuro" ? "escuro" : "claro"}
              </span>
              <span className="text-xs text-muted-foreground">Toque para alternar</span>
            </button>

            <button
              type="button"
              onClick={baixarRelatorio}
              disabled={baixando}
              className="w-full flex items-center justify-between rounded-xl border p-3 select-none disabled:opacity-60"
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                {baixando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Baixar Relatório
              </span>
              <span className="text-xs text-muted-foreground">PDF</span>
            </button>

            <button
              type="button"
              onClick={() => logout(true)}
              className="w-full flex items-center justify-between rounded-xl border p-3 select-none"
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                <LogOut className="w-4 h-4" /> Sair da conta
              </span>
              <span className="text-xs text-muted-foreground">Logout</span>
            </button>

          </div>
      </ResponsiveModal>

    </>
  );
}