import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const [movs, produtos] = await Promise.all([
      base44.entities.Movimentacao.list('-data', 200),
      base44.entities.Produto.list(),
    ]);

    const resumo = JSON.stringify({
      produtos: produtos.map((p) => ({
        nome: p.nome, categoria: p.categoria, estoque: p.quantidade,
        preco_venda: p.preco_venda, preco_custo: p.preco_custo,
      })),
      movimentacoes: movs.map((m) => ({
        tipo: m.tipo, produto: m.produto_nome, qtd: m.quantidade,
        total: m.valor_total, cliente: m.cliente, pago: m.pago,
        forma: m.forma_pagamento, data: m.data,
      })),
    }).slice(0, 8000);

    const prompt =
      'Você é um assistente de gestão de estoque e vendas. Analise os dados abaixo e gere de 3 a 6 insights curtos em português brasileiro, focando em: alertas de reposição (estoque baixo), produtos que mais vendem, previsão de vendas e sugestões práticas. Cada insight em uma linha, direto e objetivo.\n\nDados: ' +
      resumo;

    const llm = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          insights: { type: 'array', items: { type: 'string' } },
        },
        required: ['insights'],
      },
    });

    return Response.json({ insights: Array.isArray(llm.insights) ? llm.insights : [] });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}