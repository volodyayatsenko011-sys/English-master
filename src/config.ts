// ===== Налаштування хмари (Supabase) =====
// Ці значення публічні: їх можна зберігати в коді сайту.
// Захист даних забезпечують правила доступу (RLS) у базі — див. supabase/schema.sql.
// Можна також задати змінними середовища VITE_SUPABASE_URL і VITE_SUPABASE_ANON_KEY на Vercel.

type Env = { VITE_SUPABASE_URL?: string; VITE_SUPABASE_ANON_KEY?: string };
const env: Env = ((import.meta as unknown as { env?: Env }).env) ?? {};

export const SUPABASE_URL = (env.VITE_SUPABASE_URL || 'https://tgqscrrfczafvpvbrmkv.supabase.co').replace(/\/+$/, '');
export const SUPABASE_ANON_KEY = env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_J6ieOQbKV95MWqLPJwATiQ_dn-83n-y';

export const cloudEnabled = () => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
