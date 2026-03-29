"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import RotatingText from "@/components/RotatingText";
import { WordMorph } from "@/components/WordMorph";

const ORB_COLORS: [string, string] = ["#E89090", "#ffffff"];

const Orb = dynamic(
  () => import("@/components/ui/orb").then((m) => m.Orb),
  {
    ssr: false,
    loading: () => (
      <div
        className="size-[min(12rem,52vw)] max-w-full shrink-0 [contain:strict]"
        aria-hidden
      />
    ),
  },
);

const stageEase = [0.25, 0.1, 0.25, 1] as const;
const stageTransition = { duration: 0.34, ease: stageEase };

const copySpring = { type: "spring", damping: 25, stiffness: 300 } as const;

const SUBTITLE =
  "File a FOIA request with your voice in under a minute";
const STATIC_HEADLINE = "Ask the Government";

const CTA_WORDS = ["Talk to Compel", "Pause"] as const;

const CTA_MORPH_SPRING = {
  damping: copySpring.damping,
  stiffness: copySpring.stiffness,
} as const;

function splitGraphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

const HERO_WORD_GAP: CSSProperties = {
  width: "0.15ch",
  minWidth: "0.15ch",
  marginLeft: "0.05ch",
  marginRight: "0.05ch",
};

const CHAR_STAGGER = 0.008;

const EXIT_STAGGER = 0.007;

const charRowVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: CHAR_STAGGER },
  },
  exit: {
    transition: {
      staggerChildren: EXIT_STAGGER,
      staggerDirection: -1,
    },
  },
};

const charVariants = {
  hidden: { y: "100%", opacity: 0 },
  show: {
    y: 0,
    opacity: 1,
    transition: copySpring,
  },
  exit: {
    y: "-120%",
    opacity: 0,
    transition: copySpring,
  },
};

const copyShellVariants = {
  show: { opacity: 1 },
  exit: {
    opacity: 1,
    transition: {
      when: "afterChildren",
      duration: 0,
    },
  },
};

function splitWords(s: string): string[] {
  return s.split(/\s+/).filter(Boolean);
}

function staggeredWordChars(
  text: string,
  keyPrefix: string,
  opts?: { letterClassName?: string },
): { nodes: ReactNode[]; motionCount: number } {
  const letterClass =
    opts?.letterClassName ?? "inline-block align-baseline";
  const words = splitWords(text);
  const nodes: ReactNode[] = [];
  let k = 0;
  words.forEach((word, wi) => {
    splitGraphemes(word).forEach((ch) => {
      nodes.push(
        <motion.span
          key={`${keyPrefix}-${k++}`}
          variants={charVariants}
          className={letterClass}
        >
          {ch}
        </motion.span>,
      );
    });
    if (wi < words.length - 1) {
      nodes.push(
        <motion.span
          key={`${keyPrefix}-${k++}-s`}
          variants={charVariants}
          className="inline-block shrink-0 align-baseline tracking-normal"
          style={HERO_WORD_GAP}
          aria-hidden
        />,
      );
    }
  });
  return { nodes, motionCount: k };
}

type HeroVoiceOrbProps = {
  swissPadYTop: string;
  swissPadYBottom: string;
  headlineRotating: string[];
  ctaUnderlineFrom: "left" | "right";
};

export function HeroVoiceOrb({
  swissPadYTop,
  swissPadYBottom,
  headlineRotating,
  ctaUnderlineFrom,
}: HeroVoiceOrbProps) {
  const [session, setSession] = useState(false);
  const [orbAuto, setOrbAuto] = useState(false);
  const [ctaHover, setCtaHover] = useState(false);
  const [ctaFocus, setCtaFocus] = useState(false);
  const levelRef = useRef(0);

  useEffect(() => {
    if (!session) {
      levelRef.current = 0;
      setOrbAuto(false);
      return;
    }

    let alive = true;
    let stream: MediaStream | null = null;
    let ctx: AudioContext | null = null;
    let raf = 0;

    setOrbAuto(false);

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!alive) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        ctx = new AudioContext();
        if (ctx.state === "suspended") await ctx.resume();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.45;
        src.connect(analyser);
        const buf = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          if (!alive) return;
          analyser.getByteFrequencyData(buf);
          let s = 0;
          for (let i = 0; i < buf.length; i++) s += buf[i];
          const avg = s / buf.length / 255;
          levelRef.current = Math.min(1, avg * 3.2);
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        if (alive) setOrbAuto(true);
      }
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      void ctx?.close();
      levelRef.current = 0;
    };
  }, [session]);

  const toggleSession = useCallback(() => {
    setSession((v) => !v);
  }, []);

  const getInputVolume = useCallback(() => levelRef.current, []);

  const subtitleLine = staggeredWordChars(SUBTITLE, "sub");
  const headlineLine = staggeredWordChars(STATIC_HEADLINE, "hed", {
    letterClassName: "inline-block align-baseline tracking-[-0.04em]",
  });
  const rotatingStaggerBase = headlineLine.motionCount * CHAR_STAGGER;

  return (
    <div
      className="col-start-2 row-start-2 flex flex-col items-center gap-[calc(var(--swiss-unit)*2)] text-center font-gerstner [font-synthesis:none]"
      style={{
        pointerEvents: "auto",
        paddingTop: swissPadYTop,
        paddingBottom: swissPadYBottom,
      }}
    >
      <div className="relative isolate flex min-h-[clamp(13.75rem,30dvh,21.5rem)] w-full max-w-[min(100%,42rem)] shrink-0 items-center justify-center contain-layout">
        <AnimatePresence mode="wait" initial={false}>
          {session ? (
            <motion.div
              key="orb"
              className="absolute inset-0 flex items-center justify-center will-change-[opacity,transform]"
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{
                opacity: stageTransition,
                scale: { type: "spring", damping: 22, stiffness: 320 },
              }}
            >
              <div className="size-[min(12rem,52vw)] max-w-full shrink-0 [contain:strict]">
                <Orb
                  className="relative h-full w-full"
                  colors={ORB_COLORS}
                  volumeMode={orbAuto ? "auto" : "manual"}
                  agentState={orbAuto ? "listening" : null}
                  getInputVolume={orbAuto ? undefined : getInputVolume}
                  seed={42}
                  resizeDebounce={180}
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="copy"
              className="absolute inset-0 flex flex-col items-center justify-center gap-[calc(var(--swiss-unit)*4)] px-1"
              variants={copyShellVariants}
              initial="show"
              animate="show"
              exit="exit"
            >
              <motion.div
                variants={charRowVariants}
                initial="hidden"
                animate="show"
                exit="exit"
                className="mx-auto block w-full max-w-[22rem] text-center text-[15px] font-medium leading-[1.125rem] text-white/95"
              >
                {subtitleLine.nodes}
              </motion.div>
              <motion.h1
                variants={charRowVariants}
                initial="hidden"
                animate="show"
                exit="exit"
                className="font-sf-pro mx-auto block w-full max-w-[min(100%,42rem)] text-center text-[clamp(2.25rem,6.5vw,4.45rem)] font-semibold leading-[0.95] text-white [font-synthesis:none]"
              >
                {headlineLine.nodes}
                <motion.span
                  variants={charVariants}
                  className="inline-block shrink-0 align-baseline tracking-normal"
                  style={HERO_WORD_GAP}
                  aria-hidden
                />
                <span className="inline-flex w-full min-w-0 max-w-full justify-center align-baseline">
                  <RotatingText
                    texts={headlineRotating}
                    splitBy="characters"
                    rotationInterval={5200}
                    staggerDuration={CHAR_STAGGER}
                    staggerBaseDelay={rotatingStaggerBase}
                    animatePresenceInitial
                    mainClassName="font-instrument-serif inline-flex min-w-0 max-w-full flex-wrap justify-center text-center text-[clamp(2.25rem,6.5vw,4.45rem)] font-normal italic leading-[0.95] tracking-[-0.04em] text-white [font-synthesis:none]"
                  />
                </span>
              </motion.h1>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={toggleSession}
        onMouseEnter={() => setCtaHover(true)}
        onMouseLeave={() => setCtaHover(false)}
        onFocus={() => setCtaFocus(true)}
        onBlur={() => setCtaFocus(false)}
        aria-label={session ? CTA_WORDS[1] : CTA_WORDS[0]}
        className="relative inline-block cursor-pointer border-none bg-transparent pb-0.5 text-[15px] font-medium leading-[1.125rem] text-white/[0.82] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#E89090]"
      >
        <WordMorph
          words={CTA_WORDS}
          activeIndex={session ? 1 : 0}
          morphSpring={CTA_MORPH_SPRING}
          className="font-gerstner [font-synthesis:none] text-[15px] font-medium leading-[1.125rem]"
        />
        <motion.span
          className="pointer-events-none absolute bottom-0 left-0 block h-px w-full bg-white"
          style={{
            transformOrigin:
              ctaUnderlineFrom === "right" ? "100% 50%" : "0% 50%",
          }}
          initial={false}
          animate={{ scaleX: ctaHover || ctaFocus ? 1 : 0 }}
          transition={copySpring}
          aria-hidden
        />
      </button>
    </div>
  );
}
