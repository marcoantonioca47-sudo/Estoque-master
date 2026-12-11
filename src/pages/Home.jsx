import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp, TrendingDown, Wallet, AlertCircle, Package,
  ArrowLeftRight, Users, ShoppingCart, Sparkles, Loader2, PackageCheck,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, ResponsiveContainer, Tooltip,
  PieChart, Pie, Cell,
} from "recharts";
import { base44 } from "@/api/base44Client";
import PullToRefresh from "@/components/PullToRefresh";
import MovimentoForm from "@/components/MovimentoForm";
import { useModalHash } from "@/hooks/useModalHash";

const BRL = (n) => (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const PERIODOS = [
  { id: "7d", label: "7 dias" },
  { id: "30d", label: "30 dias" },
  { id: "tudo", label: "Tudo" },
];

const PIE_COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#a855f7", "#ef4444", "#64748b"];
const TOOLTIP_STYLE = {
  background: "hsl(var(--popover))",
  color: "hsl(var(--popover-foreground))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 8,
  fontSize: 12,
};

export default function Home() {
  const [movs, setMovs] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState("30d");
  const [vendaOpen, setVendaOpen] = useState(false);
  const handleVendaChange = useModalHash(vendaOpen, setVendaOpen, "#venda");
  const [insights, setInsights] = useState([]);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [reposicoes, setReposicoes] = useState([]);
  const [reposLoading, setReposLoading] = useState(false);

  const gerarReposicao = () => {
    setReposLoading(true);
    const lista = produtos
      .filter((p) => Number(p.quantidade || 0) <= 3)
      .map((p) => ({
        produto: p.nome,
        estoque_atual: Number(p.quantidade || 0),
        sugestao_quantidade: Math.max(5 - Number(p.quantidade || 0), 1),
        urgencia: Number(p.quantidade || 0) === 0 ? "alta" : Number(p.quantidade || 0) <= 1 ? "media" : "baixa",
        motivo: "Estoque abaixo do nível mínimo de 4 unidades.",
      }));
    setReposicoes(lista);
    setReposLoading(false);
  };

  const gerarInsights = () => {
    setInsightsLoading(true);
    const baixo = produtos.filter((p) => Number(p.quantidade || 0) <= 3).length;
    const pendente = movs.filter((m) => m.tipo === "saida" && !m.pago).reduce((s, m) => s + Number(m.valor_total || 0), 0);
    const itens = [
      `Foram registradas ${movsPeriodo.length} movimentações no período selecionado.`,
      baixo ? `${baixo} produto(s) estão com estoque baixo e precisam de reposição.` : "Todos os produtos estão acima do nível mínimo de estoque.",
      pendente > 0 ? `Há ${BRL(pendente)} em vendas a prazo ou pagamentos pendentes.` : "Não há vendas pendentes de recebimento.",
    ];
    setInsights(itens);
    setInsightsLoading(false);
  };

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

  const dias = periodo === "7d" ? 7 : periodo === "30d" ? 30 : 9999;
  const corte = Date.now() - dias * 86400000;
  const movsPeriodo = movs.filter((m) => new Date(m.data).getTime() >= corte);

  const totalEntradas = movsPeriodo.filter((m) => m.tipo === "entrada").reduce((s, m) => s + (m.valor_total || 0), 0);
  const totalSaidas = movsPeriodo.filter((m) => m.tipo === "saida").reduce((s, m) => s + (m.valor_total || 0), 0);
  const saldo = totalSaidas - totalEntradas;
  const aReceber = movsPeriodo.filter((m) => m.tipo === "saida" && !m.pago).reduce((s, m) => s + (m.valor_total || 0), 0);

  const porDia = {};
  movsPeriodo.forEach((m) => {
    const d = new Date(m.data);
    const key = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    if (!porDia[key]) porDia[key] = { data: key, Entradas: 0, Saídas: 0 };
    if (m.tipo === "entrada") porDia[key].Entradas += m.valor_total || 0;
    else porDia[key].Saídas += m.valor_total || 0;
  });
  const barData = Object.values(porDia).slice(-10);

  const porPag = {};
  movsPeriodo.filter((m) => m.tipo === "saida").forEach((m) => {
    const f = m.forma_pagamento || "Outros";
    porPag[f] = (porPag[f] || 0) + (m.valor_total || 0);
  });
  const pieData = Object.entries(porPag).map(([name, value]) => ({ name, value }));

  const itensEstoque = produtos.reduce((s, p) => s + (p.quantidade || 0), 0);
  const baixoEstoque = produtos.filter((p) => (p.quantidade || 0) <= 3);

  const cards = [
    { label: "Entradas", value: BRL(totalEntradas), icon: TrendingDown, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Vendas", value: BRL(totalSaidas), icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Saldo", value: BRL(saldo), icon: Wallet, color: saldo >= 0 ? "text-emerald-600" : "text-red-600", bg: "bg-amber-50" },
    { label: "A Receber", value: BRL(aReceber), icon: AlertCircle, color: "text-orange-600", bg: "bg-orange-50" },
  ];

  return (
    <PullToRefresh onRefresh={load}>
      <div className="p-4 space-y-5 pb-32">
        <header className="pt-1">
          <h1 className="text-2xl font-bold tracking-tight">Meu Estoque</h1>
          <p className="text-sm text-muted-foreground">Controle de estoque, vendas e clientes</p>
        </header>

        {/* Filtros de período */}
        <div className="flex gap-2">
          {PERIODOS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriodo(p.id)}
              className={`flex-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors select-none ${
                periodo === p.id ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Cards de resumo */}
        <div className="grid grid-cols-2 gap-3">
          {cards.map((c) => (
            <div key={c.label} className="rounded-2xl border bg-card p-4 space-y-2">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center ${c.bg}`}>
                <c.icon className={`w-4 h-4 ${c.color}`} />
              </div>
              <p className="text-xs text-muted-foreground">{c.label}</p>
              <p className={`text-lg font-bold ${c.color}`}>{loading ? "..." : c.value}</p>
            </div>
          ))}
        </div>

        {/* Gráfico Entradas x Vendas */}
        <div className="rounded-2xl border bg-card p-4 space-y-2">
          <p className="font-semibold text-sm">Entradas x Vendas</p>
          <div className="h-40">
            {barData.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center pt-12">Sem dados no período</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                  <XAxis dataKey="data" tick={{ fontSize: 9, fill: "#94a3b8" }} interval={0} />
                  <Tooltip formatter={(v) => BRL(v)} contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="Entradas" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Saídas" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Donut por forma de pagamento */}
        {pieData.length > 0 && (
          <div className="rounded-2xl border bg-card p-4 space-y-2">
            <p className="font-semibold text-sm">Vendas por Pagamento</p>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={35}
                    outerRadius={55}
                    paddingAngle={2}
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => BRL(v)} contentStyle={TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {pieData.map((d, i) => (
                <span key={d.name} className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  {d.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Resumo inteligente */}
        <div className="rounded-2xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold text-sm">Resumo inteligente</span>
            </div>
            <button
              onClick={gerarInsights}
              disabled={insightsLoading}
              className="text-xs font-medium text-emerald-600 disabled:opacity-60 select-none"
            >
              {insightsLoading ? "Analisando..." : insights.length ? "Atualizar" : "Gerar"}
            </button>
          </div>
          {insightsLoading ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Calculando resumo...
            </div>
          ) : insights.length ? (
            <ul className="space-y-1.5">
              {insights.map((t, i) => (
                <li key={i} className="text-xs text-muted-foreground flex gap-1.5">
                  <span className="text-emerald-600">•</span> {t}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">Gere um resumo automático com base nos seus registros atuais.</p>
          )}
        </div>

        {/* Sugestão de reposição */}
        <div className="rounded-2xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold text-sm">Reposição Inteligente</span>
            </div>
            <button
              onClick={gerarReposicao}
              disabled={reposLoading}
              className="text-xs font-medium text-emerald-600 disabled:opacity-60 select-none"
            >
              {reposLoading ? "Analisando..." : reposicoes.length ? "Atualizar" : "Analisar"}
            </button>
          </div>
          {reposLoading ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Calculando quantidades sugeridas...
            </div>
          ) : reposicoes.length ? (
            <ul className="space-y-2">
              {reposicoes.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-xs">
                  <span className={`mt-0.5 shrink-0 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                    r.urgencia === "alta" ? "bg-red-100 text-red-700" :
                    r.urgencia === "media" ? "bg-orange-100 text-orange-700" :
                    "bg-blue-100 text-blue-700"
                  }`}>
                    {r.urgencia || "baixa"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{r.produto}</p>
                    <p className="text-muted-foreground">
                      Estoque: {r.estoque_atual ?? 0} • Sugerido: <span className="font-semibold text-emerald-600">{r.sugestao_quantidade} un.</span>
                    </p>
                    {r.motivo && <p className="text-muted-foreground/80">{r.motivo}</p>}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">Sugestões calculadas pelo nível atual de estoque.</p>
          )}
        </div>

        {/* Estoque */}
        <div className="rounded-2xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold text-sm">Itens em Estoque</span>
            </div>
            <span className="text-xl font-bold">{loading ? "..." : itensEstoque}</span>
          </div>
          {baixoEstoque.length > 0 && (
            <div className="rounded-lg bg-orange-50 px-3 py-2 text-xs text-orange-700">
              {baixoEstoque.length} produto(s) com estoque baixo (≤ 3)
            </div>
          )}
        </div>

        {/* Navegação rápida */}
        <div className="grid grid-cols-3 gap-3">
          <Link to="/produtos" className="rounded-xl border bg-card p-3 flex flex-col items-center gap-1.5 hover:bg-muted/50 transition-colors">
            <Package className="w-5 h-5 text-emerald-600" />
            <span className="text-xs font-medium">Estoque</span>
          </Link>
          <Link to="/movimentos" className="rounded-xl border bg-card p-3 flex flex-col items-center gap-1.5 hover:bg-muted/50 transition-colors">
            <ArrowLeftRight className="w-5 h-5 text-blue-600" />
            <span className="text-xs font-medium">Movimentos</span>
          </Link>
          <Link to="/clientes" className="rounded-xl border bg-card p-3 flex flex-col items-center gap-1.5 hover:bg-muted/50 transition-colors">
            <Users className="w-5 h-5 text-purple-600" />
            <span className="text-xs font-medium">Clientes</span>
          </Link>
        </div>
      </div>

      {/* Botão flutuante de venda */}
      <div className="fixed bottom-24 right-4 z-40">
        <span className="absolute inset-0 rounded-full bg-emerald-600/40 animate-ping" />
        <button
          type="button"
          onClick={() => setVendaOpen(true)}
          className="relative flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-4 shadow-xl shadow-emerald-600/40 transition-colors select-none"
        >
          <ShoppingCart className="w-5 h-5" />
          <span className="text-sm font-semibold">Vender</span>
        </button>
      </div>

      <MovimentoForm
        open={vendaOpen}
        onOpenChange={handleVendaChange}
        produtos={produtos}
        tipoInicial="saida"
        onSaved={load}
      />
    </PullToRefresh>
  );
}