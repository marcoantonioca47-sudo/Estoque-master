import { useEffect, useState } from "react";
import { Plus, Search, Trash2, ArrowDownCircle, ArrowUpCircle, Calendar } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import MovimentoForm from "@/components/MovimentoForm";
import { useModalHash } from "@/hooks/useModalHash";

const BRL = (n) => (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const fmtData = (d) => {
  const dt = new Date(d);
  if (isNaN(dt)) return "";
  return `${String(dt.getDate()).padStart(2, "0")}/${String(dt.getMonth() + 1).padStart(2, "0")}/${dt.getFullYear()} ${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
};

export default function Movimentacoes() {
  const [movs, setMovs] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("todos");
  const [open, setOpen] = useState(false);
  const handleOpenChange = useModalHash(open, setOpen, "#movimento");
  const [tipoNovo, setTipoNovo] = useState("saida");

  const load = async () => {
    setLoading(true);
    try {
      const [m, p] = await Promise.all([
        base44.entities.Movimentacao.list("-data", 500),
        base44.entities.Produto.list(),
      ]);
      setMovs(m);
      setProdutos(p);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtrados = movs.filter((m) => {
    const okFiltro = filtro === "todos" || m.tipo === filtro;
    const term = (busca || "").toLowerCase();
    const okBusca = !term ||
      (m.produto_nome || "").toLowerCase().includes(term) ||
      (m.cliente || "").toLowerCase().includes(term);
    return okFiltro && okBusca;
  });

  const totalEntradas = filtrados.filter((m) => m.tipo === "entrada").reduce((s, m) => s + (m.valor_total || 0), 0);
  const totalSaidas = filtrados.filter((m) => m.tipo === "saida").reduce((s, m) => s + (m.valor_total || 0), 0);

  const remover = async (m) => {
    if (!confirm("Excluir este lançamento? O estoque será ajustado de volta.")) return;
    // ajusta estoque reverso
    const p = produtos.find((x) => x.id === m.produto_id);
    if (p) {
      const delta = m.tipo === "entrada" ? -m.quantidade : m.quantidade;
      await base44.entities.Produto.update(m.produto_id, { quantidade: (p.quantidade || 0) + delta });
    }
    await base44.entities.Movimentacao.delete(m.id);
    load();
  };

  const marcarPago = async (m) => {
    await base44.entities.Movimentacao.update(m.id, { pago: true });
    load();
  };

  const novo = (tipo) => {
    setTipoNovo(tipo);
    setOpen(true);
  };

  return (
    <div className="p-4 space-y-4">
      <header className="pt-2">
        <h1 className="text-2xl font-bold tracking-tight">Movimentos</h1>
        <p className="text-sm text-muted-foreground">Entradas e vendas</p>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Button className="bg-emerald-600 hover:bg-emerald-700 rounded-xl" onClick={() => novo("entrada")}>
          <ArrowDownCircle className="w-4 h-4 mr-1.5" /> Nova Entrada
        </Button>
        <Button variant="outline" className="rounded-xl border-emerald-600 text-emerald-700" onClick={() => novo("saida")}>
          <ArrowUpCircle className="w-4 h-4 mr-1.5" /> Nova Venda
        </Button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por produto ou cliente..." className="pl-9" />
      </div>

      <div className="flex gap-2">
        {[["todos", "Todos"], ["entrada", "Entradas"], ["saida", "Vendas"]].map(([v, l]) => (
          <button
            key={v}
            onClick={() => setFiltro(v)}
            className={`flex-1 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filtro === v ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="rounded-xl bg-blue-50 px-3 py-2">
          <p className="text-[11px] text-blue-600 font-medium">Entradas</p>
          <p className="text-sm font-bold text-blue-700">{BRL(totalEntradas)}</p>
        </div>
        <div className="rounded-xl bg-emerald-50 px-3 py-2">
          <p className="text-[11px] text-emerald-600 font-medium">Vendas</p>
          <p className="text-sm font-bold text-emerald-700">{BRL(totalSaidas)}</p>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-sm text-muted-foreground py-10">Carregando...</p>
      ) : filtrados.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-sm">Nenhum lançamento encontrado.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtrados.map((m) => {
            const entrada = m.tipo === "entrada";
            return (
              <div key={m.id} className="rounded-xl border bg-card p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${entrada ? "bg-blue-50" : "bg-emerald-50"}`}>
                      {entrada ? <ArrowDownCircle className="w-5 h-5 text-blue-600" /> : <ArrowUpCircle className="w-5 h-5 text-emerald-600" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{m.produto_nome || "Produto"}</p>
                      <p className="text-xs text-muted-foreground">
                        {m.quantidade} un. • {entrada ? "Entrada de estoque" : (m.cliente || "Venda")}
                      </p>
                      {!entrada && (
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {m.forma_pagamento} {m.pago ? "• Pago" : "• A receber"}
                        </p>
                      )}
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" /> {fmtData(m.data)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`font-bold text-sm ${entrada ? "text-blue-600" : "text-emerald-600"}`}>
                      {entrada ? "+" : ""}{BRL(m.valor_total)}
                    </p>
                    <div className="flex items-center gap-1 justify-end mt-1">
                      {!entrada && !m.pago && m.forma_pagamento === "A Prazo" && (
                        <Button variant="ghost" size="default" onClick={() => marcarPago(m)} className="h-11 text-[11px] text-emerald-600 hover:text-emerald-700">
                          Receber
                        </Button>
                      )}
                      <Button variant="ghost" size="default" onClick={() => remover(m)} className="h-11 w-11 text-red-600 hover:text-red-700">
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <MovimentoForm open={open} onOpenChange={handleOpenChange} produtos={produtos} tipoInicial={tipoNovo} onSaved={load} />
    </div>
  );
}