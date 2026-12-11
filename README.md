# Estoque Master

Aplicativo React + Vite conectado ao Supabase.

## Banco de dados

- Projeto Supabase: `ysfmafqxxrinqajalaqv`
- Região: São Paulo (`sa-east-1`)
- URL pública: `https://ysfmafqxxrinqajalaqv.supabase.co`
- Tabelas: `produtos`, `movimentacoes`, `profiles` e `legacy_users`.
- Row Level Security (RLS) habilitada nas tabelas expostas.
- O navegador usa somente a chave publicável do Supabase. Nunca coloque uma chave `service_role` neste repositório.

## Migração de dados

- 18 produtos importados.
- 370 movimentações importadas.
- 3 contas antigas registradas para associação por e-mail.
- Dois identificadores antigos de proprietário sem correspondência de e-mail também foram preservados em `legacy_users`; seus registros não devem ser atribuídos a outra conta sem confirmação.
- Senhas antigas não foram copiadas. Cada usuário deverá criar uma nova senha no Supabase Auth usando o mesmo e-mail para recuperar o vínculo com seus dados.

## Desenvolvimento

```bash
npm install
npm run dev
npm run build
```

O cliente Supabase está em `src/api/base44Client.js`. As variáveis opcionais são `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`; o projeto já contém os valores públicos deste Supabase como fallback. A chave publicável pode estar no frontend; chaves secretas/service_role nunca.

## Publicação

- Hospedagem configurada pelo GitHub Pages com publicação automática a cada alteração na branch `main`.
- Endereço esperado: https://marcoantonioca47-sudo.github.io/Estoque-master/
- Aplicativo usa HashRouter para funcionar em hospedagem estática.
- Configure no Supabase Auth > URL Configuration:
  - Site URL: `https://marcoantonioca47-sudo.github.io/Estoque-master/`
  - Redirect URLs: `https://marcoantonioca47-sudo.github.io/Estoque-master/**`
  - Para desenvolvimento local: `http://localhost:5173/**`

## Recursos

- Cadastro, edição e exclusão de produtos.
- Entradas, saídas/vendas, histórico de movimentações e clientes derivados das movimentações.
- Painel com resumo, gráficos e alertas de estoque.
- Sugestões de reposição e resumo calculados localmente a partir dos dados (sem serviço de IA externo).
- Recursos de IA conversacional e cadastro por foto foram retirados da interface até existir uma Edge Function e credenciais próprias para IA e Storage.

## Antes de substituir o app antigo

Cada usuário deve criar uma senha nova usando o mesmo e-mail antigo para que o trigger associe sua conta aos dados existentes. O acesso ainda precisa ser testado com uma conta real. Os dois IDs legados sem e-mail continuam sem atribuição até identificação do proprietário. Mantenha o Base44 e os dados originais preservados até concluir esses testes.
