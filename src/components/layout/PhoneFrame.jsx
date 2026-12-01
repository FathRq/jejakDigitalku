import { cn } from "../../lib/utils";
import { Logo } from "../ui/Icon";

/**
 * PhoneFrame — dual-mode layout component.
 *
 * Mobile  (< lg): full-screen, occupies the whole viewport.
 * Desktop (≥ lg): two-column layout — left sidebar + right content panel
 *                 that is capped at phone-width so the UI feels native.
 *
 * Props:
 *   sidebar  – React node rendered in the left sidebar (desktop only).
 *              When omitted a minimal brand strip is shown.
 */
export function PhoneFrame({ children, className = "", sidebar }) {
  return (
    <>
      {/* ── Mobile: single-column full-height ───────────────── */}
      <div className={cn(
        "flex h-svh w-full flex-col overflow-hidden bg-canvas",
        "lg:hidden",
        className,
      )}>
        {children}
      </div>

      {/* ── Desktop: sidebar + full-width content panel ─────── */}
      <div className="hidden lg:flex h-svh w-full overflow-hidden bg-canvas">
        {/* Left sidebar */}
        <aside className="h-svh w-72 shrink-0 flex flex-col border-r border-line/80 bg-white px-6 py-7 xl:w-80 overflow-y-auto">
          {sidebar ?? <DefaultSidebar />}
        </aside>

        {/* Right content panel — fills remaining desktop width */}
        <div
          className={cn(
            "flex flex-1 min-w-0 h-svh flex-col overflow-hidden bg-canvas",
            className,
          )}
        >
          {children}
        </div>
      </div>
    </>
  );
}

function DefaultSidebar() {
  return (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <Logo size={36} />
        <span className="text-lg font-extrabold tracking-tight text-ink">Jejak Digitalku</span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted">
        Simulasi literasi digital interaktif untuk memahami jejak digital, privasi, dan keamanan data.
      </p>

      <div className="mt-6 rounded-2xl bg-brand-50 p-4 space-y-2.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700">Alur simulasi</p>
        {[
          "Pre-Test pengetahuan awal",
          "Buat profil fiktif",
          "Jalani 3 skenario interaktif",
          "Lihat rapor digital",
          "Post-Test & kuesioner",
        ].map((step, i) => (
          <div key={step} className="flex items-start gap-2.5">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-200 text-xs font-extrabold text-brand-700">
              {i + 1}
            </span>
            <p className="text-sm text-brand-900/80">{step}</p>
          </div>
        ))}
      </div>

      <div className="mt-auto rounded-2xl border border-line bg-white p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-muted">Privasi</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">
          Semua data tersimpan anonim. Tidak ada nama asli, email, atau lokasi nyata yang dikumpulkan.
        </p>
      </div>
    </div>
  );
}
