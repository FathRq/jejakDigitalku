// Supabase connection values.
//
// Hardcoded on purpose — the app must NOT read these from `.env` or
// `import.meta.env` (`.env` di project ini hanya untuk VITE_SUBMIT_URL).
// Only the anon/publishable key belongs in client code.
export const SUPABASE_URL = "https://bqlriyqyqxtjzpafdsjt.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_Vm3OF2-vtnxGB1hU60mybQ_y_stHpnL";
