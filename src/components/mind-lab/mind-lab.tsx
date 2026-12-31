"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { LuBrain, LuClock3, LuFlaskConical, LuTriangleAlert } from "react-icons/lu";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { cn } from "@/lib/utils";

type ReactionState = "idle" | "waiting" | "go" | "tooSoon" | "result";

const COLOR_KEYS = ["red", "blue", "green", "yellow"] as const;
type ColorKey = (typeof COLOR_KEYS)[number];
const COLOR_VALUE: Record<ColorKey, string> = {
  red: "#ef4444",
  blue: "#60a5fa",
  green: "#4ade80",
  yellow: "#facc15",
};

function pick<T>(items: readonly T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function makeStroopRound() {
  const nextWord = pick(COLOR_KEYS);
  let nextInk = pick(COLOR_KEYS);
  if (nextInk === nextWord && Math.random() > 0.35) {
    nextInk = pick(COLOR_KEYS.filter((c) => c !== nextWord));
  }
  return { nextWord, nextInk };
}

export function MindLab() {
  const t = useTranslations("MindLab");

  // Reaction time
  const [reactionState, setReactionState] = useState<ReactionState>("idle");
  const [reactionMs, setReactionMs] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);

  const clearReactionTimer = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  useEffect(() => () => clearReactionTimer(), []);

  const startReaction = () => {
    clearReactionTimer();
    setReactionMs(null);
    setReactionState("waiting");
    const delay = 1200 + Math.random() * 2200;
    timerRef.current = window.setTimeout(() => {
      startedAtRef.current = performance.now();
      setReactionState("go");
    }, delay);
  };

  const onReactionTap = () => {
    if (reactionState === "waiting") {
      clearReactionTimer();
      setReactionState("tooSoon");
      return;
    }
    if (reactionState === "go") {
      setReactionMs(Math.max(1, Math.round(performance.now() - startedAtRef.current)));
      setReactionState("result");
    }
  };

  // Stroop
  const [stroopStarted, setStroopStarted] = useState(false);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [word, setWord] = useState<ColorKey>("red");
  const [ink, setInk] = useState<ColorKey>("blue");
  const totalRounds = 5;

  const nextRound = (nextRoundNumber: number) => {
    const { nextWord, nextInk } = makeStroopRound();
    setWord(nextWord);
    setInk(nextInk);
    setRound(nextRoundNumber);
  };

  const startStroop = () => {
    setScore(0);
    setFeedback(null);
    setStroopStarted(true);
    nextRound(1);
  };

  const answerStroop = (choice: ColorKey) => {
    if (!stroopStarted || round > totalRounds) return;
    const correct = choice === ink;
    setFeedback(correct ? "correct" : "wrong");
    if (correct) setScore((s) => s + 1);
    window.setTimeout(() => {
      setFeedback(null);
      if (round >= totalRounds) {
        setRound(totalRounds + 1);
      } else {
        nextRound(round + 1);
      }
    }, 450);
  };

  const stroopDone = stroopStarted && round > totalRounds;
  const colorLabels = useMemo(
    () => ({
      red: t("colors.red"),
      blue: t("colors.blue"),
      green: t("colors.green"),
      yellow: t("colors.yellow"),
    }),
    [t],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <Reveal>
        <SectionHeading
          as="h1"
          eyebrow={t("eyebrow")}
          title={t("title")}
          accent={t("titleAccent")}
          description={t("description")}
        />
      </Reveal>

      <Reveal delay={0.05} className="mt-8">
        <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-5 text-sm leading-7 text-amber-100/90">
          <p className="flex items-center gap-2 font-semibold text-amber-200">
            <LuTriangleAlert aria-hidden="true" />
            {t("noteTitle")}
          </p>
          <p className="mt-2 text-amber-100/80">{t("noteBody")}</p>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Reveal className="h-full">
          <div className="glass-panel flex h-full flex-col rounded-3xl p-6 sm:p-7">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-brand-cyan uppercase">
              <LuClock3 aria-hidden="true" /> {t("reactionTitle")}
            </p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{t("reactionDescription")}</p>

            <button
              type="button"
              onClick={reactionState === "go" || reactionState === "waiting" ? onReactionTap : startReaction}
              className={cn(
                "mt-6 flex min-h-56 flex-1 flex-col items-center justify-center rounded-2xl border px-6 text-center transition-colors",
                reactionState === "go"
                  ? "border-emerald-400/40 bg-emerald-400/20 text-emerald-100"
                  : reactionState === "waiting"
                    ? "border-amber-400/30 bg-amber-400/10 text-amber-100"
                    : "border-white/10 bg-white/[0.03] text-foreground",
              )}
            >
              <span className="font-heading text-2xl font-bold">
                {reactionState === "idle" && t("reactionStart")}
                {reactionState === "waiting" && t("reactionWait")}
                {reactionState === "go" && t("reactionReady")}
                {reactionState === "tooSoon" && t("reactionTooSoon")}
                {reactionState === "result" && `${t("reactionResult")}: ${reactionMs} ${t("ms")}`}
              </span>
              {(reactionState === "idle" || reactionState === "tooSoon" || reactionState === "result") && (
                <span className="mt-4 rounded-full border border-white/15 px-4 py-2 text-sm text-foreground/85">
                  {reactionState === "idle" ? t("reactionStart") : t("reactionAgain")}
                </span>
              )}
            </button>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="h-full">
          <div className="glass-panel flex h-full flex-col rounded-3xl p-6 sm:p-7">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-brand-cyan uppercase">
              <LuBrain aria-hidden="true" /> {t("stroopTitle")}
            </p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{t("stroopDescription")}</p>

            <div className="mt-6 flex min-h-56 flex-1 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
              {!stroopStarted || stroopDone ? (
                <>
                  <div className="font-heading text-3xl font-bold text-foreground">
                    {stroopDone ? `${t("stroopDone")}: ${score}/${totalRounds}` : t("stroopTitle")}
                  </div>
                  <button
                    type="button"
                    onClick={startStroop}
                    className="mt-6 rounded-full border border-brand-cyan/30 bg-brand-cyan/[0.08] px-5 py-2.5 text-sm font-medium text-brand-cyan hover:bg-brand-cyan/[0.14]"
                  >
                    {stroopDone ? t("stroopAgain") : t("stroopStart")}
                  </button>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                    {t("stroopRound")} {round}/{totalRounds} · {t("stroopScore")} {score}
                  </p>
                  <div className="font-heading mt-6 text-5xl font-bold" style={{ color: COLOR_VALUE[ink] }}>
                    {colorLabels[word]}
                  </div>
                  <p className="mt-4 min-h-6 text-sm text-muted-foreground">
                    {feedback === "correct" ? t("stroopCorrect") : feedback === "wrong" ? t("stroopWrong") : ""}
                  </p>
                  <div className="mt-6 grid w-full grid-cols-2 gap-3">
                    {COLOR_KEYS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => answerStroop(color)}
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-foreground hover:border-brand-cyan/30 hover:bg-brand-cyan/[0.08]"
                      >
                        {colorLabels[color]}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </Reveal>
      </div>

      <div className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
        <LuFlaskConical aria-hidden="true" className="text-brand-cyan" />
        <span>{t("noteBody")}</span>
      </div>
    </div>
  );
}
