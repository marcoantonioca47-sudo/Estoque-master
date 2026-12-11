import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const texto = (body.texto || '').trim();
    const fileUrl = body.file_url || null;
    if (!texto && !fileUrl) {
      return Response.json({ error: 'Informe um texto ou uma foto.' }, { status: 400 });
    }

    const prompt =
      'Extraia os dados de um produto para cadastro de estoque a partir ' +
      (fileUrl ? 'da imagem enviada' : 'do texto') +
      (texto ? `: "${texto}"` : '.') +
      ' Retorne nome, categoria (use "Geral" se desconhecida), preço de custo, preço de venda e quantidade em estoque. Para valores numéricos desconhecidos use 0. Valores em reais (BRL).';

    const llm = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      file_urls: fileUrl ? [fileUrl] : undefined,
      response_json_schema: {
        type: 'object',
        properties: {
          nome: { type: 'string' },
          categoria: { type: 'string' },
          preco_custo: { type: 'number' },
          preco_venda: { type: 'number' },
          quantidade: { type: 'number' },
        },
        required: ['nome', 'categoria', 'preco_custo', 'preco_venda', 'quantidade'],
      },
    });

    return Response.json({
      produto: {
        nome: String(llm.nome || ''),
        categoria: String(llm.categoria || 'Geral'),
        preco_custo: Number(llm.preco_custo) || 0,
        preco_venda: Number(llm.preco_venda) || 0,
        quantidade: Number(llm.quantidade) || 0,
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}