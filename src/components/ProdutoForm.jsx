import { useState, useEffect } from "react";
import { DialogFooter } from "@/components/ui/dialog";
import ResponsiveModal from "@/components/ResponsiveModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";

export default function ProdutoForm({ open, onOpenChange, produto, prefill, onSaved }) {
  const [form, setForm] = useState({ nome: "", categoria: "Geral", preco_custo: 0, preco_venda: 0, quantidade: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (produto) {
      setForm({
        nome: produto.nome || "",
        categoria: produto.categoria || "Geral",
        preco_custo: produto.preco_custo || 0,
        preco_venda: produto.preco_venda || 0,
        quantidade: produto.quantidade || 0,
      });
    } else if (prefill) {
      setForm({
        nome: prefill.nome || "",
        categoria: prefill.categoria || "Geral",
        preco_custo: prefill.preco_custo || 0,
        preco_venda: prefill.preco_venda || 0,
        quantidade: prefill.quantidade || 0,
      });
    } else {
      setForm({ nome: "", categoria: "Geral", preco_custo: 0, preco_venda: 0, quantidade: 0 });
    }
  }, [produto, prefill, open]);

  const upd = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        preco_custo: Number(form.preco_custo) || 0,
        preco_venda: Number(form.preco_venda) || 0,
        quantidade: Number(form.quantidade) || 0,
      };
      if (produto) await base44.entities.Produto.update(produto.id, payload);
      else await base44.entities.Produto.create(payload);
      onOpenChange(false);
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ResponsiveModal open={open} onOpenChange={onOpenChange} title={produto ? "Editar Produto" : "Novo Produto"} className="max-w-sm">
      <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="nome">Nome</Label>
            <Input id="nome" value={form.nome} onChange={(e) => upd("nome", e.target.value)} required placeholder="Ex.: Coca-Cola 2L" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="categoria">Categoria</Label>
            <Input id="categoria" value={form.categoria} onChange={(e) => upd("categoria", e.target.value)} placeholder="Ex.: Bebidas" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="custo">Preço de Custo</Label>
              <Input id="custo" type="number" step="0.01" min="0" value={form.preco_custo} onChange={(e) => upd("preco_custo", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="venda">Preço de Venda</Label>
              <Input id="venda" type="number" step="0.01" min="0" value={form.preco_venda} onChange={(e) => upd("preco_venda", e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qtd">Quantidade em Estoque</Label>
            <Input id="qtd" type="number" min="0" value={form.quantidade} onChange={(e) => upd("quantidade", e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancelar</Button>
            <Button type="submit" disabled={saving} className="bg-emerald-600 hover:bg-emerald-700">
              {saving ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
    </ResponsiveModal>
  );
}