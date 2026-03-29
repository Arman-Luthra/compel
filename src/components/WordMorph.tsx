"use client";

import { animate, motionValue } from "motion/react";
import { useCallback, useLayoutEffect, useId, useRef } from "react";

type WordMorphProps = {
  words: readonly [string, string];
  activeIndex: 0 | 1;
  className?: string;
  morphSpring?: { damping: number; stiffness: number };
};

export function WordMorph({
  words,
  activeIndex,
  className = "",
  morphSpring = { damping: 24, stiffness: 340 },
}: WordMorphProps) {
  const filterId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLSpanElement>(null);
  const measure0Ref = useRef<HTMLSpanElement>(null);
  const measure1Ref = useRef<HTMLSpanElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const text1Ref = useRef<HTMLParagraphElement>(null);
  const text2Ref = useRef<HTMLParagraphElement>(null);
  const lastRef = useRef<0 | 1>(activeIndex);

  const setMorph = useCallback((t: number, fontSize: number) => {
    const t1 = text1Ref.current;
    const t2 = text2Ref.current;
    if (!t1 || !t2) return;
    const f = Math.max(1e-6, Math.min(1, t));
    const t2Blur = Math.min(8 / f - 8, fontSize);
    t2.style.filter = t2Blur > 0.01 ? `blur(${t2Blur}px)` : "";
    t2.style.opacity = `${Math.pow(f, 0.4) * 100}%`;
    const f1 = Math.max(1e-6, Math.min(1, 1 - f));
    const t1Blur = Math.min(8 / f1 - 8, fontSize);
    t1.style.filter = t1Blur > 0.01 ? `blur(${t1Blur}px)` : "";
    t1.style.opacity = `${Math.pow(f1, 0.4) * 100}%`;
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const m0 = measure0Ref.current;
    const m1 = measure1Ref.current;
    const t1 = text1Ref.current;
    const t2 = text2Ref.current;
    const wrap = wordsRef.current;
    if (!root || !m0 || !m1 || !t1 || !t2 || !wrap) return;

    const w0 = m0.offsetWidth;
    const w1 = m1.offsetWidth;

    const setBoxWidth = (index: 0 | 1) => {
      root.style.width = `${(index === 0 ? w0 : w1).toFixed(2)}px`;
    };

    const blendBoxWidth = (from: 0 | 1, to: 0 | 1, p: number) => {
      const wf = from === 0 ? w0 : w1;
      const wt = to === 0 ? w0 : w1;
      root.style.width = `${(wf + (wt - wf) * p).toFixed(2)}px`;
    };

    const syncStatic = (index: 0 | 1) => {
      t1.textContent = words[index];
      t2.textContent = words[index === 0 ? 1 : 0];
      t1.style.opacity = "100%";
      t1.style.filter = "";
      t2.style.opacity = "0%";
      t2.style.filter = "";
      wrap.style.filter = "";
      setBoxWidth(index);
    };

    if (activeIndex === lastRef.current) {
      syncStatic(activeIndex);
      return;
    }

    const from = lastRef.current;
    const to = activeIndex;

    t1.textContent = words[from];
    t2.textContent = words[to];
    wrap.style.filter = `url(#${filterId}) blur(0.6px)`;

    const fontSize = parseFloat(getComputedStyle(t1).fontSize) || 15;
    const progress = motionValue(0);
    blendBoxWidth(from, to, 0);
    setMorph(0, fontSize);

    const unsub = progress.on("change", (latest) => {
      const p = Math.min(1, Math.max(0, latest));
      setMorph(p, fontSize);
      blendBoxWidth(from, to, p);
    });

    const controls = animate(progress, 1, {
      type: "spring",
      damping: morphSpring.damping,
      stiffness: morphSpring.stiffness,
      restDelta: 0.001,
      restSpeed: 0.001,
    });

    let alive = true;

    void controls.then(() => {
      if (!alive) return;
      unsub();
      lastRef.current = to;
      syncStatic(to);
    });

    return () => {
      alive = false;
      controls.stop();
      unsub();
    };
  }, [activeIndex, filterId, morphSpring.damping, morphSpring.stiffness, setMorph, words]);

  return (
    <span
      ref={rootRef}
      className={`relative inline-block whitespace-nowrap ${className}`.trim()}
    >
      <span
        ref={measure0Ref}
        className={`pointer-events-none absolute left-0 top-0 z-[-1] m-0 inline-block whitespace-nowrap opacity-0 ${className}`.trim()}
        aria-hidden
      >
        {words[0]}
      </span>
      <span
        ref={measure1Ref}
        className={`pointer-events-none absolute left-0 top-0 z-[-1] m-0 inline-block whitespace-nowrap opacity-0 ${className}`.trim()}
        aria-hidden
      >
        {words[1]}
      </span>
      <span
        ref={wordsRef}
        className="relative top-0 mx-auto block min-h-[1.125rem] w-full whitespace-nowrap [transition:filter_1s_linear]"
      >
        <p
          ref={text1Ref}
          className="pointer-events-none absolute left-0 top-0 m-0 inline-block w-full whitespace-nowrap select-none font-inherit"
          style={{ fontSize: "inherit" }}
          aria-hidden
        />
        <p
          ref={text2Ref}
          className="pointer-events-none absolute left-0 top-0 m-0 inline-block w-full whitespace-nowrap select-none font-inherit"
          style={{ fontSize: "inherit" }}
          aria-hidden
        />
      </span>
      <svg width={0} height={0} className="absolute" aria-hidden>
        <defs>
          <filter id={filterId}>
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 255 -140"
            />
          </filter>
        </defs>
      </svg>
    </span>
  );
}
