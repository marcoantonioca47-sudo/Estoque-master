import { useEffect, useState } from "react";
import { Search, Users, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const BRL = (n) => (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function Clientes() {
  const [movs, setMovs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [soDevedores, setSoDevedores] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setMovs(await base44.entities.Movimentacao.filter({ tipo: "saida" }, "-data", 500));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const porCliente = {};
  movs.forEach((m) => {
    const nome = (m.cliente || "").trim();
    if (!nome) return;
    if (!porCliente[nome]) porCliente[nome] = { total: 0, devendo: 0, vendas: 0 };
    porCliente[nome].total += m.valor_total || 0;
    porCliente[nome].vendas += 1;
    if (!m.pago) porCliente[nome].devendo += m.valor_total || 0;
  });

  let lista = Object.entries(porCliente).map(([nome, d]) => ({ nome, ...d }));
  if (soDevedores) lista = lista.filter((c) => c.devendo > 0);
  if (busca) lista = lista.filter((c) => c.nome.toLowerCase().includes(busca.toLowerCase()));
  lista.sort((a, b) => b.devendo - a.devendo);

  const totalDivida = lista.reduce((s, c) => s + c.devendo, 0);
  const totalGeral = lista.reduce((s, c) => s + c.total, 0);

  const quitar = async (cliente) => {
    const itens = movs.filter((m) => (m.cliente || "").trim() === cliente && !m.pago);
    await base44.entities.Movimentacao.bulkUpdate(itens.map((m) => ({ id: m.id, pago: true })));
    load();
  };

  return (
    <div className="p-4 space-y-4">
      <div className="sticky top-[calc(env(safe-area-inset-top,0.5rem)+3.5rem)] z-20 -mx-4 px-4 py-2 bg-background">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar cliente..." className="pl-9" />
        </div>
      </div>
      <header className="pt-2">
        <h1 className="text-2xl font-bold tracking-tight">Clientes</h1>
        <p className="text-sm text-muted-foreground">Controle de débitos por cliente</p>
      </header>

      <div className="rounded-2xl border bg-card p-4">
        <div className="flex items-center gap-2 mb-1">
          <Users className="w-4 h-4 text-orange-600" />
          <span className="text-sm font-medium text-muted-foreground">Total em aberto</span>
        </div>
        <p className="text-2xl font-bold text-orange-600">{loading ? "..." : BRL(totalDivida)}</p>
        <p className="text-xs text-muted-foreground mt-1">
          Total vendido filtrado: {BRL(totalGeral)}
        </p>
      </div>

      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input type="checkbox" checked={soDevedores} onChange={(e) => setSoDevedores(e.target.checked)} className="w-4 h-4 accent-emerald-600" />
        Mostrar apenas clientes com débito
      </label>

      {loading ? (
        <p className="text-center text-sm text-muted-foreground py-10">Carregando...</p>
      ) : lista.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-sm">Nenhum cliente encontrado.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {lista.map((c) => (
            <div key={c.nome} className="rounded-xl border bg-card p-3.5">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{c.nome}</p>
                  <p className="text-xs text-muted-foreground">{c.vendas} venda(s) • Total {BRL(c.total)}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${c.devendo > 0 ? "text-orange-600" : "text-emerald-600"}`}>
                    {c.devendo > 0 ? BRL(c.devendo) : "Quitado"}
                  </p>
                </div>
              </div>
              {c.devendo > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => quitar(c.nome)}
                  className="w-full mt-2.5 text-emerald-700 border-emerald-600 hover:bg-emerald-50"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Marcar como pago
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}