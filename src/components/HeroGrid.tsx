"use client";

import { FlutedGlass } from "@paper-design/shaders-react";

const IMAGE =
  "https://workers.paper.design/file-assets/01KMA6W2RHNFSPMQAK8M93JNHG/01KMVAQD8TGD9VM7T1QEGJR9G7.png";

export function HeroGrid() {
  const swissPadY = "calc(var(--swiss-unit) * 14)";
  const swissPadX = "max(1.25rem, min(6vw, calc(var(--swiss-unit) * 11)))";

  return (
    <div className="[font-synthesis:none] relative h-dvh min-h-0 w-full max-w-none overflow-x-clip overflow-y-auto bg-[#E89F90] antialiased">
      <div className="absolute inset-0 min-h-0 min-w-0" aria-hidden>
        <FlutedGlass
          size={0.93}
          shape="lines"
          angle={74}
          distortionShape="prism"
          distortion={0.5}
          shift={0}
          blur={0.9}
          edges={0}
          stretch={0.48}
          image={IMAGE}
          scale={1.15}
          fit="cover"
          highlights={0.05}
          shadows={0.2}
          grainMixer={0.1}
          grainOverlay={0.1}
          colorBack="#E89F90"
          colorHighlight="#FFFFFF"
          colorShadow="#000000"
          className="size-full min-h-0 min-w-0"
        />
      </div>

      <div
        className="relative z-10 grid min-h-dvh w-full grid-rows-[1fr_auto_1fr] pointer-events-none"
        style={{
          gridTemplateColumns:
            "minmax(0, 1fr) minmax(0, min(48rem, calc(100% - 2 * max(1.25rem, min(6vw, 5.5rem))))) minmax(0, 1fr)",
          columnGap: "max(1rem, min(3vw, 2rem))",
          paddingLeft: swissPadX,
          paddingRight: swissPadX,
        }}
      >
        <div className="col-span-full row-start-1" aria-hidden />
        <div
          className="col-start-2 row-start-2 flex flex-col items-center gap-[calc(var(--swiss-unit)*4)] text-center font-gerstner [font-synthesis:none]"
          style={{
            pointerEvents: "auto",
            paddingTop: swissPadY,
            paddingBottom: swissPadY,
          }}
        >
          <p className="max-w-[22rem] text-[15px] font-medium leading-[1.125rem] text-white/95">
            File a FOIA request with your voice in under a minute
          </p>
          <h1 className="max-w-[20ch] font-sf-pro text-[clamp(2.25rem,6.5vw,4.45rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-white [font-synthesis:none]">
            Ask the Government Anything
          </h1>
          <a
            href="#"
            className="text-[15px] font-medium leading-[1.125rem] text-white underline decoration-1 underline-offset-[0.2em] [text-underline-position:from-font] hover:opacity-90"
          >
            Talk to Compel
          </a>
        </div>
        <div className="col-span-full row-start-3" aria-hidden />
      </div>
    </div>
  );
}
