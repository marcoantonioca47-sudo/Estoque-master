import { useState } from "react";
import { Sparkles, Loader2, Camera } from "lucide-react";
import ResponsiveModal from "@/components/ResponsiveModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";

export default function AICadastro({ open, onOpenChange, onResult }) {
  const [texto, setTexto] = useState("");
  const [fileUrl, setFileUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setLoading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: f });
      setFileUrl(file_url);
    } finally {
      setLoading(false);
    }
  };

  const analisar = async () => {
    if (!texto && !fileUrl) return;
    setLoading(true);
    try {
      const res = await base44.functions.invoke("aiCadastrarProduto", { texto, file_url: fileUrl });
      onResult(res.data.produto);
      setTexto("");
      setFileUrl(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ResponsiveModal open={open} onOpenChange={onOpenChange} title="Cadastrar com IA" className="max-w-sm">
      <div className="space-y-4">
        <p className="text-xs text-muted-foreground">
          Descreva o produto ou envie uma foto da etiqueta e a IA preenche os dados para você revisar.
        </p>
        <div className="space-y-1.5">
          <Label htmlFor="ai-texto">Descrição</Label>
          <Input
            id="ai-texto"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Ex.: Coca-Cola 2L, custo 5, venda 8, 10 un."
          />
        </div>
        <div className="space-y-1.5">
          <Label>Foto do produto (opcional)</Label>
          <label className="flex items-center gap-2 rounded-xl border p-3 cursor-pointer select-none">
            <Camera className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm">{fileUrl ? "Foto enviada ✓" : "Enviar foto"}</span>
            <input type="file" accept="image/*" capture="environment" onChange={onFile} className="hidden" />
          </label>
        </div>
        <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={analisar} disabled={loading}>
          {loading ? (
            <><Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> Analisando...</>
          ) : (
            <><Sparkles className="w-4 h-4 mr-1.5" /> Analisar com IA</>
          )}
        </Button>
      </div>
    </ResponsiveModal>
  );
}