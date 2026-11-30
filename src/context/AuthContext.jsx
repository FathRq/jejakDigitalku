/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { isSupabaseConfigured, mapAuthError, supabase } from "../lib/supabase";

const AuthContext = createContext(null);

/** Reads the user's display name from the `profiles` table. */
async function fetchDisplayName(user) {
  if (!supabase) return null;
  const { data } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();
  return (
    data?.display_name ??
    (user.user_metadata?.display_name ?? null)
  );
}

/**
 * Holds the Supabase session for the whole app. The session is restored from
 * local storage on load (refreshing keeps you signed in) and kept in sync via
 * `onAuthStateChange`. After signUp the user is signed in immediately —
 * email confirmation is off on our project.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [displayName, setDisplayName] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const applySession = useCallback(async (s) => {
    setSession(s);
    setUser(s?.user ?? null);
    setDisplayName(s?.user ? await fetchDisplayName(s.user) : null);
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      void applySession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      void applySession(s);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [applySession]);

  const signUp = useCallback(
    async (name, email, password) => {
      if (!supabase) return "Konfigurasi Supabase belum diisi";
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: name } },
      });
      if (error) return mapAuthError(error);
      if (!data.session) {
        // The project requires email confirmation: the account was created but
        // the user is not signed in yet.
        return "Email perlu dikonfirmasi. Cek kotak masukmu, lalu masuk.";
      }
      void applySession(data.session);
      return null;
    },
    [applySession],
  );

  const signIn = useCallback(
    async (email, password) => {
      if (!supabase) return "Konfigurasi Supabase belum diisi";
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) return mapAuthError(error);
      void applySession(data.session);
      return null;
    },
    [applySession],
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  }, []);

  const value = useMemo(
    () => ({ session, user, displayName, loading, signUp, signIn, signOut }),
    [session, user, displayName, loading, signUp, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}

export { isSupabaseConfigured };
