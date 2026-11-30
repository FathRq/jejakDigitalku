import { Button } from "../components/ui/Button";
import { Icon, Logo } from "../components/ui/Icon";

/**
 * Shown when src/lib/supabaseConfig.js still has the ISI_... placeholder
 * values (ported from main's SupabaseNotConfigured, restyled).
 */
export function SupabaseNotConfigured() {
  return (
    <div className="min-h-svh bg-[radial-gradient(circle_at_top,#ede9fe_0%,#f7f5fb_45%,#f7f5fb_100%)] px-4 py-10">
      <div className="mx-auto flex min-h-[calc(100svh-5rem)] max-w-md flex-col justify-center">
        <div className="rounded-[1.75rem] bg-white p-6 text-center shadow-float sm:p-8">
          <div className="flex items-center justify-center gap-2.5">
            <Logo size={38} />
            <span className="text-lg font-extrabold tracking-tight text-ink">
              Jejak Digitalku
            </span>
          </div>

          <div className="mx-auto mt-6 grid h-16 w-16 place-items-center rounded-2xl bg-brand-100 text-brand-700">
            <Icon name="lock" size={28} />
          </div>

          <h1 className="mt-4 text-xl font-extrabold tracking-tight text-ink">
            Konfigurasi Supabase belum diisi
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Isi{" "}
            <span className="font-bold text-brand-700">SUPABASE_URL</span> dan{" "}
            <span className="font-bold text-brand-700">
              SUPABASE_ANON_KEY
            </span>{" "}
            di file{" "}
            <span className="font-bold text-brand-700">
              src/lib/supabaseConfig.js
            </span>
            , lalu muat ulang halaman ini.
          </p>

          <Button
            full
            size="lg"
            variant="secondary"
            className="mt-6"
            onClick={() => window.location.reload()}
          >
            Muat ulang
          </Button>
        </div>
      </div>
    </div>
  );
}
