import { jsPDF } from "jspdf";

const BRL = (n) =>
  (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export async function gerarRelatorioPDF() {
  const { base44 } = await import("@/api/base44Client");
  const [movs, produtos] = await Promise.all([
    base44.entities.Movimentacao.list("-data", 500),
    base44.entities.Produto.list(),
  ]);

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  let y = 40;

  doc.setFontSize(16);
  doc.text("EstoqueMaster — Relatorio", 40, y);
  y += 18;
  doc.setFontSize(9);
  doc.text(`Data: ${new Date().toLocaleString("pt-BR")}`, 40, y);
  y += 22;

  const entradas = movs.filter((m) => m.tipo === "entrada").reduce((s, m) => s + (m.valor_total || 0), 0);
  const saidas = movs.filter((m) => m.tipo === "saida").reduce((s, m) => s + (m.valor_total || 0), 0);
  const aReceber = movs.filter((m) => m.tipo === "saida" && !m.pago).reduce((s, m) => s + (m.valor_total || 0), 0);
  const itensEstoque = produtos.reduce((s, p) => s + (p.quantidade || 0), 0);

  doc.setFontSize(12);
  doc.text("Resumo", 40, y);
  y += 16;
  doc.setFontSize(10);
  [
    `Total de Entradas: ${BRL(entradas)}`,
    `Total de Vendas: ${BRL(saidas)}`,
    `Saldo: ${BRL(saidas - entradas)}`,
    `A Receber: ${BRL(aReceber)}`,
    `Itens em Estoque: ${itensEstoque}`,
    `Produtos cadastrados: ${produtos.length}`,
  ].forEach((l) => {
    doc.text(l, 40, y);
    y += 14;
  });
  y += 14;

  doc.setFontSize(12);
  doc.text("Movimentacoes", 40, y);
  y += 16;
  doc.setFontSize(8);
  doc.text("Data", 40, y);
  doc.text("Produto", 95, y);
  doc.text("Tipo", 235, y);
  doc.text("Pagamento", 275, y);
  doc.text("Cliente", 360, y);
  doc.text("Total", 470, y);
  y += 12;

  movs.slice(0, 60).forEach((m) => {
    doc.text(new Date(m.data).toLocaleDateString("pt-BR"), 40, y);
    doc.text(String(m.produto_nome || "").slice(0, 24), 95, y);
    doc.text(m.tipo === "entrada" ? "Entrada" : "Venda", 235, y);
    doc.text(String(m.forma_pagamento || "").slice(0, 14), 275, y);
    doc.text(String(m.cliente || "").slice(0, 18), 360, y);
    doc.text(BRL(m.valor_total), 470, y);
    y += 12;
    if (y > 780) {
      doc.addPage();
      y = 40;
    }
  });

  doc.save(`relatorio-estoque-${new Date().toISOString().slice(0, 10)}.pdf`);
}