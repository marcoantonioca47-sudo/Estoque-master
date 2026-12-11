import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ProdutoForm from "@/components/ProdutoForm";
import AICadastro from "@/components/AICadastro";
import PullToRefresh from "@/components/PullToRefresh";
import { useModalHash } from "@/hooks/useModalHash";

const BRL = (n) => (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("Todas");
  const [open, setOpen] = useState(false);
  const handleOpenChange = useModalHash(open, setOpen, "#editar");
  const [editando, setEditando] = useState(null);
  const [prefill, setPrefill] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setProdutos(await base44.entities.Produto.list());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const categorias = ["Todas", ...Array.from(new Set(produtos.map((p) => p.categoria).filter(Boolean)))];

  const filtrados = produtos.filter((p) => {
    const okBusca = !busca || (p.nome || "").toLowerCase().includes(busca.toLowerCase());
    const okCat = categoria === "Todas" || p.categoria === categoria;
    return okBusca && okCat;
  });

  const remover = async (p) => {
    if (!confirm(`Excluir "${p.nome}"?`)) return;
    await base44.entities.Produto.delete(p.id);
    load();
  };

  return (
    <PullToRefresh onRefresh={load}>
    <div className="p-4 space-y-4">
      <div className="sticky top-[calc(env(safe-area-inset-top,0.5rem)+3.5rem)] z-20 -mx-4 px-4 py-2 bg-background">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar produto..."
            className="pl-9"
          />
        </div>
      </div>
      <header className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Estoque</h1>
          <p className="text-sm text-muted-foreground">{produtos.length} produto(s) cadastrado(s)</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="rounded-full border-emerald-600 text-emerald-700"
            size="icon"
            onClick={() => setAiOpen(true)}
          >
            <Sparkles className="w-5 h-5" />
          </Button>
          <Button
            className="bg-emerald-600 hover:bg-emerald-700 rounded-full"
            size="icon"
            onClick={() => { setEditando(null); setPrefill(null); setOpen(true); }}
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
        {categorias.map((c) => (
          <button
            key={c}
            onClick={() => setCategoria(c)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              categoria === c ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-center text-sm text-muted-foreground py-10">Carregando...</p>
      ) : filtrados.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-sm">Nenhum produto encontrado.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtrados.map((p) => (
            <div key={p.id} className="rounded-xl border bg-card p-3.5 flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold truncate">{p.nome}</p>
                  {(p.quantidade || 0) <= 3 && (
                    <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-700 font-medium">Baixo</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{p.categoria || "Geral"}</p>
                <div className="flex items-center gap-3 mt-1.5 text-xs">
                  <span className="text-emerald-600 font-semibold">{BRL(p.preco_venda)}</span>
                  <span className="text-muted-foreground">{p.quantidade || 0} un.</span>
                </div>
              </div>
              <div className="flex gap-1.5">
                <Button variant="ghost" size="default" className="h-11 w-11" onClick={() => { setEditando(p); setPrefill(null); setOpen(true); }}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="default" className="h-11 w-11 text-red-600 hover:text-red-700" onClick={() => remover(p)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ProdutoForm open={open} onOpenChange={handleOpenChange} produto={editando} prefill={prefill} onSaved={load} />
      <AICadastro
        open={aiOpen}
        onOpenChange={setAiOpen}
        onResult={(produto) => {
          setAiOpen(false);
          setEditando(null);
          setPrefill(produto);
          setOpen(true);
        }}
      />
    </div>
    </PullToRefresh>
  );
}