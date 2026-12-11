import { useEffect, useState } from "react";
import ResponsiveModal from "@/components/ResponsiveModal";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Trash2, Loader2, Download, LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { getTema, aplicarTema } from "@/lib/theme";
import { gerarRelatorioPDF } from "@/lib/reports";

export default function SettingsModal({ open, onOpenChange }) {
  const { user, logout } = useAuth();
  const [tema, setTema] = useState("escuro");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [baixando, setBaixando] = useState(false);

  useEffect(() => { if (open) setTema(getTema()); }, [open]);

  const toggleTema = () => {
    const escuro = tema !== "escuro";
    aplicarTema(escuro);
    setTema(escuro ? "escuro" : "claro");
  };

  const excluirConta = async () => {
    setExcluindo(true);
    try {
      if (user?.id) {
        await base44.entities.User.delete(user.id);
      }
      setConfirmOpen(false);
      onOpenChange(false);
      logout(true);
    } catch (e) {
      setExcluindo(false);
      alert("Não foi possível excluir a conta. Tente novamente.");
    }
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

            <div className="rounded-xl border border-red-200 p-3 space-y-2">
              <p className="text-sm font-medium text-red-600">Zona de perigo</p>
              <p className="text-xs text-muted-foreground">
                A exclusão da conta é permanente e remove o seu acesso ao aplicativo.
              </p>
              <Button variant="destructive" className="w-full" onClick={() => setConfirmOpen(true)}>
                <Trash2 className="w-4 h-4 mr-1.5" /> Excluir Conta
              </Button>
            </div>
          </div>
      </ResponsiveModal>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir conta?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação é permanente e não pode ser desfeita. Todos os seus dados serão
              perdidos e você será desconectado do aplicativo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={excluindo}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={excluirConta}
              disabled={excluindo}
              className="bg-red-600 hover:bg-red-700"
            >
              {excluindo ? (
                <><Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> Excluindo...</>
              ) : (
                "Excluir definitivamente"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}