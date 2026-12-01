import { useMemo, useState } from "react";
import { PhoneFrame } from "../components/layout/PhoneFrame";
import { ProgressDots, TopBar } from "../components/layout/TopBar";
import { Button } from "../components/ui/Button";
import { Icon } from "../components/ui/Icon";
import { Likert } from "../components/ui/Likert";
import { useSession } from "../context/SessionContext";
import { SATISFACTION_ITEMS, SUS_ITEMS } from "../data/survey";
import { buildPayload } from "../lib/payload";
import { calculateSus } from "../lib/sus";
import { submitSession } from "../lib/submit";
import { cn } from "../lib/utils";

export function Survey() {
  const session = useSession();
  const { participantCode, saveSurvey, finish } = session;

  const [step, setStep] = useState(0);
  const [sus, setSus] = useState(() => Array(SUS_ITEMS.length).fill(0));
  const [satisfaction, setSatisfaction] = useState(() =>
    Array(SATISFACTION_ITEMS.length).fill(0),
  );
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const items = step === 0 ? SUS_ITEMS : SATISFACTION_ITEMS;
  const answers = step === 0 ? sus : satisfaction;

  const answered = useMemo(
    () => answers.filter((value) => value > 0).length,
    [answers],
  );

  function setAnswer(position, value) {
    setError("");
    if (step === 0) {
      setSus((current) => {
        const next = [...current];
        next[position] = value;
        return next;
      });
      return;
    }
    setSatisfaction((current) => {
      const next = [...current];
      next[position] = value;
      return next;
    });
  }

  async function next() {
    if (answered < items.length) {
      setError(`Masih ada ${items.length - answered} pernyataan yang belum dijawab.`);
      return;
    }

    if (step === 0) {
      setStep(1);
      return;
    }

    setSending(true);
    setError("");

    const susScore = calculateSus(sus);
    const survey = { sus, satisfaction, feedback: feedback.trim() };
    const completedAt = new Date().toISOString();

    saveSurvey(survey);

    const status = await submitSession(
      buildPayload({ ...session, survey, susScore, completedAt }),
    );

    finish({ susScore, submitStatus: status, completedAt });
  }

  const desktopSidebar = (
    <div className="flex flex-col h-full">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
          Langkah Terakhir · Kuesioner
        </p>
        <p className="mt-1 text-xl font-extrabold text-ink">
          {step === 0 ? "Pengalaman menggunakan" : "Kesan & masukan"}
        </p>
        <p className="mt-1 text-sm text-muted">Kode peserta: {participantCode}</p>
      </div>

      <div className="mt-5 rounded-2xl bg-brand-50 p-4 space-y-2.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
          Tahap kuesioner
        </p>
        {[
          { num: 1, title: "Skala Kegunaan (SUS)", active: step === 0, done: step === 1 },
          { num: 2, title: "Kepuasan & Masukan", active: step === 1, done: false },
        ].map((item) => (
          <div
            key={item.num}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-2.5 py-2",
              item.active ? "bg-white shadow-sm" : "",
            )}
          >
            <span
              className={cn(
                "grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-extrabold",
                item.done
                  ? "bg-emerald-500 text-white"
                  : item.active
                    ? "bg-brand-600 text-white"
                    : "bg-brand-200 text-brand-700",
              )}
            >
              {item.done ? "✓" : item.num}
            </span>
            <span
              className={cn(
                "text-sm font-semibold",
                item.active ? "text-ink" : "text-muted",
              )}
            >
              {item.title}
            </span>
          </div>
        ))}
        <p className="pt-1 text-xs font-semibold text-brand-700">
          {answered} dari {items.length} pernyataan dijawab
        </p>
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-white p-4">
        <p className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
          <Icon name="info" size={16} className="text-brand-600" />
          Skala 1–5
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          1 = sangat tidak setuju, 5 = sangat setuju. Jawabanmu membantu pengembangan media pembelajaran ini.
        </p>
      </div>

      <div className="mt-auto rounded-2xl border border-line bg-white p-3.5">
        <p className="text-xs leading-relaxed text-muted">
          Jawabanmu tersimpan anonim dengan kode {participantCode}.
        </p>
      </div>
    </div>
  );

  return (
    <PhoneFrame sidebar={desktopSidebar}>
      <TopBar
        eyebrow="Kuesioner"
        title={step === 0 ? "Pengalaman menggunakan" : "Kesan & masukan"}
        code={participantCode}
        className="lg:px-6"
      >
        <div className="flex items-center justify-between gap-3">
          <ProgressDots current={step + 1} total={2} />
          <span className="text-xs font-bold text-muted">
            {answered}/{items.length} dijawab
          </span>
        </div>
      </TopBar>

      <main className="flex-1 overflow-y-auto px-4 py-4 lg:px-8 lg:py-6">
        {step === 0 ? (
          <div className="animate-fade-in space-y-3">
            <div className="rounded-[1.5rem] border border-brand-200 bg-brand-50 p-4">
              <p className="flex items-center gap-1.5 text-sm font-extrabold text-brand-800">
                <Icon name="info" size={16} /> Skala 1–5
              </p>
              <p className="mt-1 text-sm leading-relaxed text-brand-900/80">
                1 = sangat tidak setuju, 5 = sangat setuju. Jawab sesuai pengalamanmu
                memakai simulasi ini. Tidak ada jawaban benar atau salah.
              </p>
            </div>

            <div className="grid gap-2.5 lg:grid-cols-2">
              {SUS_ITEMS.map((label, index) => (
                <Likert
                  key={label}
                  index={index + 1}
                  label={label}
                  value={sus[index]}
                  onChange={(value) => setAnswer(index, value)}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="animate-fade-in space-y-3">
            <div className="rounded-[1.5rem] border border-line bg-white p-4">
              <p className="text-base font-extrabold text-ink">Seberapa setuju kamu?</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Lima pernyataan singkat tentang pengalaman belajar dan dampaknya
                untukmu.
              </p>
            </div>

            <div className="grid gap-2.5 lg:grid-cols-2">
              {SATISFACTION_ITEMS.map((label, index) => (
                <Likert
                  key={label}
                  index={index + 1}
                  label={label}
                  value={satisfaction[index]}
                  onChange={(value) => setAnswer(index, value)}
                />
              ))}

              <div className="rounded-[1.5rem] border border-line bg-white p-4">
                <label
                  htmlFor="feedback"
                  className="text-xs font-extrabold uppercase tracking-wider text-ink-soft"
                >
                  Masukan (opsional)
                </label>
                <textarea
                  id="feedback"
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                  maxLength={400}
                  rows={4}
                  placeholder="Bagian mana yang paling membantu? Apa yang bisa diperbaiki?"
                  className="mt-1.5 w-full resize-none rounded-2xl border border-line bg-canvas p-3 text-base leading-relaxed text-ink outline-none placeholder:text-muted/70 focus:border-brand-500 focus:bg-white"
                />
                <p className="mt-1 text-right text-xs font-medium text-muted">
                  {feedback.length}/400
                </p>
              </div>
            </div>
          </div>
        )}

        {error ? (
          <p className="mt-3 rounded-2xl bg-red-50 p-3 text-sm font-semibold text-danger">
            {error}
          </p>
        ) : null}
      </main>

      <footer className="shrink-0 border-t border-line bg-white px-4 py-3 safe-bottom lg:px-8">
        <div className="flex items-center gap-2">
          {step === 1 ? (
            <Button
              variant="secondary"
              size="lg"
              className="flex-1"
              disabled={sending}
              onClick={() => setStep(0)}
            >
              <Icon name="arrowLeft" size={17} />
              Sebelumnya
            </Button>
          ) : null}
          <Button
            size="lg"
            full={step === 0}
            className={cn(step === 1 && "flex-1")}
            disabled={sending}
            onClick={next}
          >
            {sending ? "Mengirim…" : step === 0 ? "Lanjut" : "Selesai"}
            {!sending ? (
              <Icon name={step === 0 ? "arrowRight" : "check"} size={17} />
            ) : null}
          </Button>
        </div>
        <p className="mt-2 text-center text-xs font-medium text-muted">
          Jawabanmu tersimpan anonim dengan kode {participantCode}.
        </p>
      </footer>
    </PhoneFrame>
  );
}
