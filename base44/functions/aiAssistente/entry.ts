import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const pergunta = (body.pergunta || '').trim();
    if (!pergunta) return Response.json({ error: 'Pergunta vazia.' }, { status: 400 });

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
      'Você é um assistente de gestão de estoque e vendas, ajudando um pequeno comerciante brasileiro. Responda em português brasileiro, de forma clara, útil e direta. Você pode responder a QUALQUER pergunta: sobre os dados do usuário (vendas, estoque, clientes, débitos, lucro), perguntas gerais de negócios/gestão, e dar sugestões e recomendações práticas. Quando a pergunta envolver os dados do usuário, use-os para responder com precisão (valores em reais - BRL). Sempre que possível, além de responder, ofereça uma sugestão prática acionável. Se faltar informação, diga o que precisaria. Seja conciso.\n\nDados do usuário (use quando relevante):\n' +
      resumo +
      '\n\nPergunta: ' + pergunta;

    const llm = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });

    return Response.json({ resposta: typeof llm === 'string' ? llm : JSON.stringify(llm) });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}