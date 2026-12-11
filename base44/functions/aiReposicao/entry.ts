import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const [movs, produtos] = await Promise.all([
      base44.entities.Movimentacao.list('-data', 500),
      base44.entities.Produto.list(),
    ]);

    const agora = Date.now();
    const corte30 = agora - 30 * 86400000;
    const corte60 = agora - 60 * 86400000;

    const vendas30 = {};
    const vendas60 = {};
    movs.forEach((m) => {
      if (m.tipo !== 'saida') return;
      const t = new Date(m.data).getTime();
      const key = m.produto_id || m.produto_nome;
      if (!key) return;
      if (t >= corte30) vendas30[key] = (vendas30[key] || 0) + (m.quantidade || 0);
      if (t >= corte60) vendas60[key] = (vendas60[key] || 0) + (m.quantidade || 0);
    });

    const dados = produtos.map((p) => {
      const key = p.id || p.nome;
      const v30 = vendas30[key] || 0;
      const v60 = vendas60[key] || 0;
      const mediaDiaria = v30 / 30;
      const coberturaDias = mediaDiaria > 0 ? Math.round((p.quantidade || 0) / mediaDiaria) : null;
      return {
        nome: p.nome,
        categoria: p.categoria,
        estoque: p.quantidade || 0,
        preco_venda: p.preco_venda,
        vendas_30d: v30,
        vendas_60d: v60,
        media_diaria: Number(mediaDiaria.toFixed(2)),
        cobertura_dias: coberturaDias,
      };
    });

    const resumo = JSON.stringify(dados).slice(0, 8000);

    const prompt =
      'Você é um analista de estoque. Com base nos produtos abaixo (estoque atual, vendas dos últimos 30 e 60 dias, média diária e dias de cobertura), identifique quais produtos precisam de reposição e sugira a quantidade ideal a comprar. Priorize produtos com estoque baixo (<=5 unidades) ou cobertura curta (menos de 7 dias) e que tenham histórico de vendas. Para cada produto a repor, retorne: produto (nome), estoque_atual, vendas_30d, sugestao_quantidade (inteiro prático, geralmente equivalente a 15-30 dias de venda), urgencia (alta/media/baixa) e um motivo curto em português brasileiro. Se nenhum produto precisar de reposição, retorne lista vazia.\n\nDados: ' +
      resumo;

    const llm = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          reposicoes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                produto: { type: 'string' },
                estoque_atual: { type: 'number' },
                vendas_30d: { type: 'number' },
                sugestao_quantidade: { type: 'number' },
                urgencia: { type: 'string' },
                motivo: { type: 'string' },
              },
              required: ['produto', 'sugestao_quantidade', 'urgencia', 'motivo'],
            },
          },
        },
        required: ['reposicoes'],
      },
    });

    return Response.json({ reposicoes: Array.isArray(llm.reposicoes) ? llm.reposicoes : [] });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}