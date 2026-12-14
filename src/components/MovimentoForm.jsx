import { useState, useEffect } from "react";
import { DialogFooter } from "@/components/ui/dialog";
import ResponsiveModal from "@/components/ResponsiveModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { base44 } from "@/api/base44Client";

const PAGAMENTOS = ["Dinheiro", "Pix", "Cartão Crédito", "Cartão Débito", "A Prazo"];

export default function MovimentoForm({ open, onOpenChange, produtos, tipoInicial, onSaved }) {
  const [tipo, setTipo] = useState("saida");
  const [produtoId, setProdutoId] = useState("");
  const [quantidade, setQuantidade] = useState(1);
  const [valorUnitario, setValorUnitario] = useState(0);
  const [cliente, setCliente] = useState("");
  const [formaPagamento, setFormaPagamento] = useState("Pix");
  const [pago, setPago] = useState(true);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!open) return;
    const t = tipoInicial || "saida";
    setTipo(t);
    setErro("");
    setQuantidade(1);
    setCliente("");
    setFormaPagamento("Pix");
    setPago(true);
    const p = produtos[0];
    if (p) {
      setProdutoId(p.id);
      setValorUnitario(t === "entrada" ? p.preco_custo : p.preco_venda);
    } else {
      setProdutoId("");
      setValorUnitario(0);
    }
  }, [open, tipoInicial, produtos]);

  const onProdutoChange = (id) => {
    setProdutoId(id);
    const p = produtos.find((x) => x.id === id);
    if (p) setValorUnitario(tipo === "entrada" ? p.preco_custo : p.preco_venda);
  };

  const onTipoChange = (t) => {
    setTipo(t);
    setPago(t === "entrada");
    const p = produtos.find((x) => x.id === produtoId);
    if (p) setValorUnitario(t === "entrada" ? p.preco_custo : p.preco_venda);
  };

  const total = (Number(quantidade) || 0) * (Number(valorUnitario) || 0);

  const submit = async (e) => {
    e.preventDefault();
    if (!produtoId) { setErro("Selecione um produto para registrar a venda."); return; }
    if (!(Number(quantidade) > 0)) { setErro("Informe uma quantidade maior que zero."); return; }
    setErro("");
    setSaving(true);
    try {
      const p = produtos.find((x) => x.id === produtoId);
      const mov = await base44.entities.Movimentacao.create({
        tipo,
        produto_id: produtoId,
        produto_nome: p?.nome || "",
        quantidade: Number(quantidade) || 0,
        valor_unitario: Number(valorUnitario) || 0,
        valor_total: total,
        cliente: tipo === "saida" ? cliente.trim() : "",
        forma_pagamento: tipo === "saida" ? formaPagamento : "Dinheiro",
        pago: tipo === "entrada" ? true : (formaPagamento === "A Prazo" ? pago : true),
        data: new Date().toISOString(),
      });
      // ajusta estoque
      const delta = tipo === "entrada" ? mov.quantidade : -mov.quantidade;
      await base44.entities.Produto.update(produtoId, {
        quantidade: (p?.quantidade || 0) + delta,
      });
      onOpenChange(false);
      await onSaved();
    } catch (error) {
      console.error("Falha ao registrar movimentação:", error);
      setErro(error?.message || "Não foi possível registrar. Verifique sua conexão e tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ResponsiveModal open={open} onOpenChange={onOpenChange} title={tipo === "entrada" ? "Nova Entrada" : "Nova Venda"} className="max-w-sm">
      <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant={tipo === "entrada" ? "default" : "outline"}
              onClick={() => onTipoChange("entrada")}
              className={tipo === "entrada" ? "bg-emerald-600 hover:bg-emerald-700" : ""}>
              Entrada
            </Button>
            <Button type="button" variant={tipo === "saida" ? "default" : "outline"}
              onClick={() => onTipoChange("saida")}
              className={tipo === "saida" ? "bg-emerald-600 hover:bg-emerald-700" : ""}>
              Venda
            </Button>
          </div>

          <div className="space-y-1.5">
            <Label>Produto</Label>
            <Select value={produtoId} onValueChange={onProdutoChange} required>
              <SelectTrigger><SelectValue placeholder="Selecione um produto" /></SelectTrigger>
              <SelectContent>
                {produtos.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.nome} ({p.quantidade} em estoque)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="qtd">Quantidade</Label>
              <Input id="qtd" type="number" min="1" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vu">Valor Unitário</Label>
              <Input id="vu" type="number" step="0.01" min="0" value={valorUnitario} onChange={(e) => setValorUnitario(e.target.value)} required />
            </div>
          </div>

          <div className="rounded-lg bg-muted px-3 py-2 flex justify-between text-sm font-medium">
            <span>Total</span>
            <span className="text-emerald-600">
              R$ {total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </span>
          </div>

          {tipo === "saida" && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="cliente">Nome do Cliente</Label>
                <Input id="cliente" value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Ex.: João Silva" />
              </div>
              <div className="space-y-1.5">
                <Label>Forma de Pagamento</Label>
                <Select
                  value={formaPagamento}
                  onValueChange={(v) => {
                    setFormaPagamento(v);
                    if (v !== "A Prazo") setPago(true);
                  }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PAGAMENTOS.map((f) => (
                      <SelectItem key={f} value={f}>{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {formaPagamento === "A Prazo" && (
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={pago} onChange={(e) => setPago(e.target.checked)} className="w-4 h-4 accent-emerald-600" />
                  Pagamento recebido (pago)
                </label>
              )}
            </>
          )}

          {erro && <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</div>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancelar</Button>
            <Button type="submit" disabled={saving} className="bg-emerald-600 hover:bg-emerald-700">
              {saving ? "Salvando..." : "Registrar"}
            </Button>
          </DialogFooter>
        </form>
    </ResponsiveModal>
  );
}