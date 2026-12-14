import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://ysfmafqxxrinqajalaqv.supabase.co";
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_mnBkQz1vzV0hajrxQPih1A_864mu3SW";

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: "pkce",
  },
});

async function getLegacyUserId() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Faça login para continuar.");
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("legacy_user_id, role")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;
  return profile?.legacy_user_id || user.id;
}

const tableNames = { Produto: "produtos", Movimentacao: "movimentacoes" };

function entityApi(entityName) {
  const table = tableNames[entityName];
  if (!table) {
    return {
      delete: async () => { throw new Error("A gestão de usuários deve ser feita pelo painel seguro de autenticação."); },
    };
  }

  return {
    async list(sort, limit) {
      let query = supabase.from(table).select("*");
      if (sort) {
        const descending = sort.startsWith("-");
        const column = descending ? sort.slice(1) : sort;
        query = query.order(column, { ascending: !descending });
      }
      if (Number.isFinite(limit)) query = query.limit(limit);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },

    async filter(filters = {}, sort, limit) {
      let query = supabase.from(table).select("*");
      for (const [key, value] of Object.entries(filters)) query = query.eq(key, value);
      if (sort) {
        const descending = sort.startsWith("-");
        const column = descending ? sort.slice(1) : sort;
        query = query.order(column, { ascending: !descending });
      }
      if (Number.isFinite(limit)) query = query.limit(limit);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },

    async create(payload) {
      const created_by_id = await getLegacyUserId();
      // As tabelas migradas usam IDs text sem DEFAULT no Postgres.
      // Gere o identificador no cliente para cada novo produto/movimentação.
      const id = payload?.id || (globalThis.crypto?.randomUUID
        ? globalThis.crypto.randomUUID()
        : `em-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`);
      const { data, error } = await supabase
        .from(table)
        .insert({ ...payload, id, created_by_id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async update(id, payload) {
      const { data, error } = await supabase
        .from(table)
        .update(payload)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async delete(id) {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
      return true;
    },

    async bulkUpdate(items = []) {
      const results = await Promise.all(items.map(({ id, ...changes }) =>
        supabase.from(table).update(changes).eq("id", id)
      ));
      const failure = results.find((result) => result.error);
      if (failure?.error) throw failure.error;
      return true;
    },
  };
}

const entities = new Proxy({}, {
  get: (_target, entityName) => entityApi(String(entityName)),
});

export const base44 = {
  auth: {
    async me() {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) throw error;
      if (!user) throw new Error("Sessão não encontrada.");
      const { data: profile } = await supabase
        .from("profiles")
        .select("legacy_user_id, role")
        .eq("id", user.id)
        .maybeSingle();
      return { ...user, auth_id: user.id, id: profile?.legacy_user_id || user.id, role: profile?.role || "user" };
    },
    async loginViaEmailPassword(email, password) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data;
    },
    async register({ email, password }) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}#/login` },
      });
      if (error) throw error;
      return data;
    },
    async resetPasswordRequest(email) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}#/reset-password`,
      });
      if (error) throw error;
    },
    async resetPassword({ newPassword }) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
    },
    async logout() {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      window.location.assign(`${import.meta.env.BASE_URL}#/login`);
    },
    redirectToLogin() { window.location.assign(`${import.meta.env.BASE_URL}#/login`); },
    setToken() {},
  },
  entities,
  functions: {
    async invoke(name) {
      throw new Error(`A função ${name} ainda precisa ser migrada para uma Edge Function do Supabase.`);
    },
  },
  integrations: {
    Core: {
      async UploadFile() {
        throw new Error("O envio de arquivos será habilitado após configurar o armazenamento do Supabase.");
      },
    },
  },
};

export { getLegacyUserId };
