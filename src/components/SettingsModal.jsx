import { useEffect, useState } from "react";
import ResponsiveModal from "@/components/ResponsiveModal";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Loader2, Download, Smartphone, LogOut, LockKeyhole, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { supabase } from "@/api/base44Client";
import { getTema, aplicarTema } from "@/lib/theme";
import { gerarRelatorioPDF } from "@/lib/reports";

export default function SettingsModal({ open, onOpenChange }) {
  const { logout } = useAuth();
  const [tema, setTema] = useState("escuro");
  const [baixando, setBaixando] = useState(false);
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [senhaMensagem, setSenhaMensagem] = useState(null);
  const [mostrarSenhas, setMostrarSenhas] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [instalado, setInstalado] = useState(false);

  useEffect(() => {
    const syncInstallPrompt = () => {
      if (window.__estoqueInstallPrompt) setInstallPrompt(window.__estoqueInstallPrompt);
    };
    const onInstalled = () => {
      setInstalado(true);
      setInstallPrompt(null);
      window.__estoqueInstallPrompt = null;
    };
    setInstalado(window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true);
    // O evento pode acontecer antes de o usuário abrir Configurações.
    syncInstallPrompt();
    window.addEventListener("estoque-install-available", syncInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("estoque-install-available", syncInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const instalarAplicativo = async () => {
    if (instalado) {
      window.alert("O Estoque Master já está instalado neste dispositivo.");
      return;
    }

    const ua = window.navigator.userAgent || "";
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);

    // No iPhone o iOS não permite que um site abra diretamente a ação
    // "Adicionar à Tela de Início". O usuário precisa usar o menu do Safari.
    if (isIOS) {
      const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
      window.alert(
        isSafari
          ? "Para adicionar o Estoque Master à tela inicial:\\n\\n1. Toque em Compartilhar (quadrado com seta para cima), na barra do Safari.\\n2. Role o menu e toque em “Adicionar à Tela de Início”.\\n3. Toque em “Adicionar”."
          : "Para instalar no iPhone, abra este endereço no Safari. Depois toque em Compartilhar (quadrado com seta para cima) e escolha “Adicionar à Tela de Início”."
      );
      return;
    }

    // No Android, usa o prompt oficial de instalação do navegador (PWA).
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice?.outcome === "accepted") setInstalado(true);
      setInstallPrompt(null);
      window.__estoqueInstallPrompt = null;
      return;
    }

    if (isAndroid) {
      window.alert("A instalação automática ainda não foi liberada por este navegador. Abra o Estoque Master no Google Chrome, toque no menu ⋮ e escolha “Instalar aplicativo” ou “Adicionar à tela inicial”.");
      return;
    }

    window.alert("Abra o menu do navegador e escolha “Instalar aplicativo” ou “Adicionar à tela inicial”.");
  };

  useEffect(() => {
    if (open) {
      setTema(getTema());
      setSenhaAtual("");
      setNovaSenha("");
      setConfirmarSenha("");
      setSenhaMensagem(null);
    }
  }, [open]);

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

  const alterarSenha = async (event) => {
    event.preventDefault();
    setSenhaMensagem(null);
    if (!senhaAtual || !novaSenha || !confirmarSenha) {
      setSenhaMensagem({ tipo: "erro", texto: "Preencha todos os campos de senha." });
      return;
    }
    if (novaSenha.length < 6) {
      setSenhaMensagem({ tipo: "erro", texto: "A nova senha deve ter pelo menos 6 caracteres." });
      return;
    }
    if (novaSenha !== confirmarSenha) {
      setSenhaMensagem({ tipo: "erro", texto: "A confirmação não corresponde à nova senha." });
      return;
    }

    setSalvandoSenha(true);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user?.email) throw new Error("Não foi possível identificar o e-mail desta conta.");

      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: senhaAtual,
      });
      if (verifyError) throw new Error("A senha atual está incorreta.");

      const { error: updateError } = await supabase.auth.updateUser({ password: novaSenha });
      if (updateError) throw updateError;

      setSenhaAtual("");
      setNovaSenha("");
      setConfirmarSenha("");
      setSenhaMensagem({ tipo: "sucesso", texto: "Senha alterada com sucesso!" });
    } catch (error) {
      setSenhaMensagem({ tipo: "erro", texto: error.message || "Não foi possível alterar a senha." });
    } finally {
      setSalvandoSenha(false);
    }
  };

  return (
    <ResponsiveModal open={open} onOpenChange={onOpenChange} title="Configurações" className="max-w-sm">
      <div className="space-y-4 pb-2">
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

        <section className="rounded-xl border p-3 space-y-3">
          <div className="flex items-center gap-2">
            <LockKeyhole className="w-4 h-4" />
            <h3 className="text-sm font-semibold">Mudar senha</h3>
          </div>
          <form onSubmit={alterarSenha} className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium" htmlFor="senha-atual">Senha atual</label>
              <input id="senha-atual" type={mostrarSenhas ? "text" : "password"} autoComplete="current-password" value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" placeholder="Digite a senha atual" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium" htmlFor="nova-senha">Nova senha</label>
              <input id="nova-senha" type={mostrarSenhas ? "text" : "password"} autoComplete="new-password" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" placeholder="Mínimo de 6 caracteres" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium" htmlFor="confirmar-senha">Confirmar nova senha</label>
              <input id="confirmar-senha" type={mostrarSenhas ? "text" : "password"} autoComplete="new-password" value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" placeholder="Digite novamente a nova senha" />
            </div>
            <button type="button" onClick={() => setMostrarSenhas((v) => !v)} className="flex items-center gap-2 text-xs text-muted-foreground">
              {mostrarSenhas ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {mostrarSenhas ? "Ocultar senhas" : "Mostrar senhas"}
            </button>
            {senhaMensagem && (
              <div role="status" className={`flex items-start gap-2 rounded-lg p-2.5 text-xs ${senhaMensagem.tipo === "sucesso" ? "bg-emerald-500/10 text-emerald-600" : "bg-destructive/10 text-destructive"}`}>
                {senhaMensagem.tipo === "sucesso" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>{senhaMensagem.texto}</span>
              </div>
            )}
            <Button type="submit" className="w-full" disabled={salvandoSenha}>
              {salvandoSenha ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Alterando...</> : "Salvar nova senha"}
            </Button>
          </form>
        </section>

        <button
          type="button"
          onClick={instalarAplicativo}
          className="w-full flex items-center justify-between rounded-xl border p-3 select-none"
        >
          <span className="flex items-center gap-2 text-sm font-medium">
            <Smartphone className="w-4 h-4" />
            {instalado ? "Aplicativo instalado" : "Instalar aplicativo"}
          </span>
          <span className="text-xs text-muted-foreground">
            {instalado ? "Instalado" : "Adicionar à tela inicial"}
          </span>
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
  );
}
