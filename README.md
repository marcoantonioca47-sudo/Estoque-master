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

## Pendências

As funções de IA e upload de arquivos que antes dependiam do Base44 ainda precisam ser reimplementadas com Supabase Edge Functions e Storage. O código deve ser validado em CI e publicado em uma hospedagem de frontend antes de substituir o aplicativo antigo.
