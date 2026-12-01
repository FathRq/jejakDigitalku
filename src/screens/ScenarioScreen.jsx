import { useEffect, useMemo, useRef, useState } from "react";
import { PhoneFrame } from "../components/layout/PhoneFrame";
import { TopBar } from "../components/layout/TopBar";
import { Button } from "../components/ui/Button";
import { Icon } from "../components/ui/Icon";
import { Modal } from "../components/ui/Modal";
import { ScoreBar } from "../components/ui/ScoreBar";
import { useSession } from "../context/SessionContext";
import { getScenario } from "../data/scenarios";
import { INDICATORS, diffScores } from "../lib/scoring";
import { cn } from "../lib/utils";

const LETTERS = ["A", "B", "C", "D"];

function DeltaChips({ before, after }) {
  const delta = diffScores(before, after);
  return (
    <div className="grid grid-cols-3 gap-2">
      {INDICATORS.map((indicator) => {
        const value = delta[indicator.key];
        return (
          <div
            key={indicator.key}
            className="rounded-2xl border border-line bg-white p-2.5 text-center"
          >
            <p className="text-xs font-bold text-muted">{indicator.label}</p>
            <p
              className={cn(
                "text-xl font-extrabold leading-tight tabular-nums",
                value > 0 ? "text-success" : value < 0 ? "text-danger" : "text-muted",
              )}
            >
              {value > 0 ? `+${value}` : value}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function FrameViewer({ frame, onAdvance, hint = "Ketuk gambar atau tekan Lanjut" }) {
  if (!frame) return null;

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-card lg:grid lg:grid-cols-[1.25fr_1fr] lg:items-stretch">
      <button
        type="button"
        onClick={onAdvance}
        className="relative block w-full overflow-hidden bg-ink"
        aria-label="Lanjut ke bagian berikutnya"
      >
        <img
          key={frame.src}
          src={frame.src}
          alt={frame.alt}
          className="aspect-video w-full animate-fade-in object-cover lg:h-full"
          loading="eager"
        />
        <span className="pointer-events-none absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-ink/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          <Icon name="play" size={12} />
          {hint}
        </span>
      </button>

      <div className="flex flex-col justify-center p-4 lg:p-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand-600">
          Narasi
        </p>
        <p
          className="mt-1.5 text-[15px] font-medium leading-relaxed text-ink-soft sm:text-base"
          aria-live="polite"
        >
          {frame.teks}
        </p>
      </div>
    </div>
  );
}

export function ScenarioScreen() {
  const {
    participantCode,
    profile,
    scores,
    scenarioRun,
    activeScenarioId,
    openScenario,
    saveRun,
    chooseOption,
    finishScenario,
    closeScenario,
  } = useSession();

  const scenario = getScenario(activeScenarioId ?? scenarioRun?.scenarioId);
  const [pendingChoice, setPendingChoice] = useState(null);
  const [exitOpen, setExitOpen] = useState(false);
  const mainRef = useRef(null);

  const phase = scenarioRun?.phase ?? "story";
  const index = scenarioRun?.index ?? 0;

  const choice = useMemo(() => {
    if (!scenario || !scenarioRun?.choiceId) return null;
    return scenario.keputusan.pilihan.find(
      (option) => option.id === scenarioRun.choiceId,
    );
  }, [scenario, scenarioRun]);

  const aftermathFrames = useMemo(() => {
    if (!scenario) return [];
    return [...(choice?.epilog ?? []), ...scenario.refleksi.frames];
  }, [scenario, choice]);

  const epilogCount = choice?.epilog?.length ?? 0;
  const reflectionCount = aftermathFrames.length - epilogCount;

  const storyFrames = useMemo(() => scenario?.frames ?? [], [scenario]);
  const totalBeats = storyFrames.length + 2 + aftermathFrames.length + 1;

  const progress = (() => {
    if (!scenario) return 0;
    if (phase === "story") return index;
    if (phase === "decision") return storyFrames.length;
    if (phase === "consequence") return storyFrames.length + 1;
    if (phase === "aftermath") return storyFrames.length + 2 + index;
    return totalBeats - 1;
  })();

  const progressPercent = Math.min(
    100,
    Math.round((progress / Math.max(1, totalBeats - 1)) * 100),
  );

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [phase, index]);

  useEffect(() => {
    if (!scenario) return undefined;
    let nextSrc = null;
    if (phase === "story" && storyFrames[index + 1]) nextSrc = storyFrames[index + 1].src;
    if (phase === "aftermath" && aftermathFrames[index + 1]) {
      nextSrc = aftermathFrames[index + 1].src;
    }
    if (!nextSrc) return undefined;
    const image = new Image();
    image.src = nextSrc;
    return () => {
      image.src = "";
    };
  }, [phase, index, scenario, storyFrames, aftermathFrames]);

  /* ── Desktop sidebar ─────────────────────────────────────────── */
  const desktopSidebar = scenario ? (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
          Skenario {scenario.nomor}
        </span>
      </div>
      <p className="text-lg font-extrabold text-ink leading-tight">{scenario.judul}</p>
      <p className="mt-1 text-sm text-muted">{scenario.tema}</p>

      {/* Progress */}
      <div className="mt-4 rounded-2xl bg-brand-50 p-4">
        <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700 mb-2">Progres</p>
        <div className="h-2 overflow-hidden rounded-full bg-brand-200">
          <div
            className="h-full rounded-full bg-brand-600 transition-[width] duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="mt-1.5 text-sm font-semibold text-brand-700">{progressPercent}% selesai</p>

        <div className="mt-3 space-y-1.5">
          {[
            { label: "Cerita", active: phase === "story" },
            { label: "Keputusan", active: phase === "decision" },
            { label: "Konsekuensi", active: phase === "consequence" },
            { label: "Refleksi", active: phase === "aftermath" || phase === "reflection" },
          ].map((item) => (
            <div key={item.label} className={cn("flex items-center gap-2 rounded-lg px-2.5 py-1.5", item.active && "bg-brand-100")}>
              <span className={cn("h-2 w-2 rounded-full", item.active ? "bg-brand-600" : "bg-brand-200")} />
              <span className={cn("text-sm font-semibold", item.active ? "text-brand-700" : "text-muted")}>
                {item.label}
              </span>
              {item.active && <span className="ml-auto text-xs font-bold text-brand-600">▶ sekarang</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Score */}
      <div className="mt-4 rounded-2xl border border-line bg-white p-4">
        <p className="text-xs font-extrabold uppercase tracking-wider text-muted mb-2.5">Skor saat ini</p>
        <div className="space-y-2.5">
          {[
            { label: "Privasi", key: "privasi", color: "bg-blue-500" },
            { label: "Reputasi", key: "reputasi", color: "bg-violet-500" },
            { label: "Keamanan", key: "keamanan", color: "bg-amber-500" },
          ].map((ind) => (
            <div key={ind.key}>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-ink-soft">{ind.label}</span>
                <span className="tabular-nums text-ink">{scores[ind.key]}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-canvas">
                <div className={cn("h-full rounded-full transition-[width] duration-700", ind.color)}
                  style={{ width: `${scores[ind.key]}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto">
        <button
          type="button"
          onClick={() => setExitOpen(true)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:bg-red-50 hover:text-danger hover:border-red-200"
        >
          <Icon name="arrowLeft" size={14} />
          Keluar skenario
        </button>
      </div>
    </div>
  ) : null;

  if (!scenario || !scenarioRun) {
    return (
      <PhoneFrame>
        <main className="grid flex-1 place-items-center p-6 text-center">
          <div>
            <p className="text-sm font-semibold text-muted">
              Skenario tidak ditemukan.
            </p>
            <Button className="mt-3" onClick={() => openScenario("S01")}>
              Mulai skenario pertama
            </Button>
          </div>
        </main>
      </PhoneFrame>
    );
  }

  function updateRun(patch) {
    saveRun({ ...scenarioRun, ...patch });
  }

  function advanceStory() {
    if (index < storyFrames.length - 1) {
      updateRun({ index: index + 1 });
      return;
    }
    updateRun({ phase: "decision", index: 0 });
  }

  function advanceAftermath() {
    if (index < aftermathFrames.length - 1) {
      updateRun({ index: index + 1 });
      return;
    }
    updateRun({ phase: "reflection", index: 0 });
  }

  function confirmChoice() {
    if (!pendingChoice) return;
    chooseOption(pendingChoice.id, pendingChoice.skor);
    setPendingChoice(null);
  }

  function advanceCurrent() {
    if (phase === "story") {
      advanceStory();
      return;
    }
    if (phase === "aftermath") {
      advanceAftermath();
    }
  }

  const currentFrame =
    phase === "story" ? storyFrames[index] : aftermathFrames[index] ?? null;

  const isAftermath = phase === "aftermath";

  return (
    <PhoneFrame sidebar={desktopSidebar}>
      <TopBar
        eyebrow={`Skenario ${scenario.nomor} · ${scenario.tema}`}
        title={scenario.judul}
        code={participantCode}
        onBack={() => setExitOpen(true)}
        className="lg:px-6"
      >
        <div className="flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-brand-100">
            <div
              className="h-full rounded-full bg-brand-600 transition-[width] duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs font-bold tabular-nums text-muted">
            {progressPercent}%
          </span>
        </div>
      </TopBar>

      <div className="shrink-0 px-4 pt-3 lg:px-8">
        <ScoreBar scores={scores} compact />
      </div>

      <main ref={mainRef} className="flex-1 overflow-y-auto px-4 py-3 lg:px-8 lg:py-5">
        {phase === "story" ? (
          <div className="animate-fade-in">
            <FrameViewer frame={currentFrame} onAdvance={advanceStory} />
            <div className="mt-3 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted">
                Bagian {index + 1} dari {storyFrames.length}
              </p>
              <button
                type="button"
                onClick={() => updateRun({ phase: "decision", index: 0 })}
                className="rounded-full px-3 py-1.5 text-xs font-bold text-brand-700 transition hover:bg-brand-50"
              >
                Lewati ke keputusan →
              </button>
            </div>
          </div>
        ) : null}

        {phase === "decision" ? (
          <div className="animate-fade-in lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-5">
            <div className="relative overflow-hidden rounded-[1.5rem] border border-line bg-ink shadow-card">
              <img
                src={scenario.keputusan.frame}
                alt={`Situasi keputusan dalam ${scenario.judul}`}
                className="aspect-video w-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur">
                  <Icon name="alert" size={12} />
                  Saatnya memilih
                </p>
                <h1 className="mt-1.5 text-lg font-extrabold leading-snug text-white sm:text-xl">
                  {scenario.keputusan.pertanyaan}
                </h1>
              </div>
            </div>

            <div className="mt-3 lg:mt-0">
              <div className="space-y-2.5">
                {scenario.keputusan.pilihan.map((option, optionIndex) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPendingChoice(option)}
                    className="flex w-full items-start gap-3 rounded-2xl border border-line bg-white p-3.5 text-left transition hover:border-brand-400 hover:bg-brand-50/50 active:scale-[0.99]"
                  >
                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-extrabold text-brand-700">
                      {LETTERS[optionIndex]}
                    </span>
                    <span className="text-[15px] leading-relaxed text-ink-soft sm:text-base">
                      {option.teks}
                    </span>
                  </button>
                ))}
              </div>

              <p className="mt-3 rounded-2xl bg-brand-50 p-3.5 text-sm leading-relaxed text-brand-900/75">
                Setiap pilihan mengubah skor Privasi, Reputasi, dan Keamanan. Tidak
                ada jawaban yang menghakimi—pilih sesuai keputusanmu, lalu lihat
                dampaknya.
              </p>
            </div>
          </div>
        ) : null}

        {phase === "consequence" && choice ? (
          <div className="animate-rise">
            <div className="overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-card lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-stretch">
              <div className="relative">
                <img
                  src={scenario.keputusan.frame}
                  alt=""
                  className="aspect-video w-full object-cover opacity-85 lg:h-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur">
                    <Icon name="sparkles" size={12} />
                    Dampak pilihanmu
                  </p>
                  <h2 className="mt-1.5 text-xl font-extrabold leading-snug text-white">
                    {choice.konsekuensi.judul}
                  </h2>
                </div>
              </div>

              <div className="flex flex-col justify-center p-4 lg:p-6">
                <p className="text-[15px] leading-relaxed text-ink-soft sm:text-base">
                  {choice.konsekuensi.teks}
                </p>

                <div className="mt-4">
                  <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-muted">
                    Perubahan skor
                  </p>
                  <DeltaChips before={scenarioRun.before} after={scores} />
                </div>

                {profile?.isPublic &&
                INDICATORS.some((indicator) => {
                  const diff =
                    scores[indicator.key] - (scenarioRun.before?.[indicator.key] ?? 0);
                  return indicator.key === "privasi" && diff < 0;
                }) ? (
                  <p className="mt-3 flex items-start gap-1.5 rounded-2xl bg-amber-50 p-3.5 text-sm leading-relaxed text-amber-800">
                    <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
                    Karena profilmu publik, penalti Privasi dari pilihan berisiko
                    menjadi 20% lebih besar.
                  </p>
                ) : null}

                <Button
                  full
                  size="lg"
                  className="mt-4 lg:ml-auto lg:w-auto lg:min-w-64"
                  onClick={() => updateRun({ phase: "aftermath", index: 0 })}
                >
                  Lihat refleksinya
                  <Icon name="arrowRight" size={18} />
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {isAftermath ? (
          <div className="animate-fade-in">
            <FrameViewer frame={currentFrame} onAdvance={advanceAftermath} />
            <div className="mt-3 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted">
                {index < epilogCount
                  ? `Epilog ${index + 1} dari ${epilogCount}`
                  : `Refleksi ${index - epilogCount + 1} dari ${reflectionCount}`}
              </p>
              <button
                type="button"
                onClick={() => updateRun({ phase: "reflection", index: 0 })}
                className="rounded-full px-3 py-1.5 text-xs font-bold text-brand-700 transition hover:bg-brand-50"
              >
                Lompat ke tips →
              </button>
            </div>
          </div>
        ) : null}

        {phase === "reflection" ? (
          <div className="animate-rise space-y-3">
            <div className="rounded-[1.75rem] border border-line bg-white p-5 shadow-card lg:p-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                <Icon name="check" size={13} />
                Skenario selesai
              </span>
              <h2 className="mt-2.5 text-xl font-extrabold leading-tight text-ink sm:text-2xl">
                Refleksi: {scenario.tema}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft sm:text-base">
                {scenario.refleksi.narasi}
              </p>

              <div className="mt-4 rounded-2xl bg-brand-50 p-4">
                <p className="flex items-center gap-1.5 text-sm font-extrabold text-brand-800">
                  <Icon name="sparkles" size={16} />
                  Tips praktis
                </p>
                <ul className="mt-2 space-y-2">
                  {scenario.refleksi.tips.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-2 text-sm leading-relaxed text-brand-900/80"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4">
                <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-muted">
                  Perubahan skor skenario ini
                </p>
                <DeltaChips before={scenarioRun.before} after={scores} />
              </div>
            </div>

            <Button
              full
              size="lg"
              className="lg:mx-auto lg:flex lg:max-w-md"
              onClick={() => finishScenario(scenario.id)}
            >
              Selesai & kembali ke Beranda
              <Icon name="check" size={18} />
            </Button>
          </div>
        ) : null}
      </main>

      {phase === "story" || isAftermath ? (
        <footer className="shrink-0 border-t border-line bg-white px-4 py-3 safe-bottom lg:px-8">
          <Button full size="lg" onClick={advanceCurrent}>
            {phase === "story" && index === storyFrames.length - 1
              ? "Ambil keputusan"
              : isAftermath && index === aftermathFrames.length - 1
                ? "Lihat tips"
                : "Lanjut"}
            <Icon name="arrowRight" size={18} />
          </Button>
        </footer>
      ) : null}

      <Modal
        open={Boolean(pendingChoice)}
        onClose={() => setPendingChoice(null)}
        title="Yakin dengan pilihanmu?"
      >
        <p className="text-sm leading-relaxed text-muted">
          Apakah kamu yakin dengan pilihan yang telah kamu ambil? Pilihan ini akan
          mengubah skormu.
        </p>
        {pendingChoice ? (
          <div className="mt-3 rounded-2xl border border-brand-200 bg-brand-50 p-3.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
              Pilihan {pendingChoice.id}
            </p>
            <p className="mt-1 text-base font-semibold leading-relaxed text-brand-900">
              {pendingChoice.teks}
            </p>
          </div>
        ) : null}
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" full onClick={() => setPendingChoice(null)}>
            Pilih ulang
          </Button>
          <Button full onClick={confirmChoice}>
            Ya, lanjutkan
          </Button>
        </div>
      </Modal>

      <Modal open={exitOpen} onClose={() => setExitOpen(false)} title="Keluar dari skenario?">
        <p className="text-sm leading-relaxed text-muted">
          Progres dan skormu tersimpan otomatis. Kamu bisa melanjutkan skenario ini
          dari Beranda kapan saja.
        </p>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" full onClick={() => setExitOpen(false)}>
            Lanjut bermain
          </Button>
          <Button
            full
            onClick={() => {
              setExitOpen(false);
              closeScenario();
            }}
          >
            Ke Beranda
          </Button>
        </div>
      </Modal>
    </PhoneFrame>
  );
}
