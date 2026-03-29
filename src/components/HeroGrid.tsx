"use client";

import { FlutedGlass } from "@paper-design/shaders-react";

import { HeroVoiceOrb } from "@/components/HeroVoiceOrb";

const IMAGE =
  "https://workers.paper.design/file-assets/01KMA6W2RHNFSPMQAK8M93JNHG/01KMVAQD8TGD9VM7T1QEGJR9G7.png";

const HEADLINE_ROTATING = [
  "Anything",
  "about your tap water",
  "about police near you",
  "about your kid's school",
  "about the plant next door",
];

const CTA_UNDERLINE_FROM: "left" | "right" = "left";

export function HeroGrid() {
  const swissPadYTop = "calc(var(--swiss-unit) * 14)";
  const swissPadYBottom = "calc(var(--swiss-unit) * 6)";
  const swissPadX = "max(1.25rem, min(6vw, calc(var(--swiss-unit) * 11)))";

  return (
    <div className="[font-synthesis:none] relative h-dvh min-h-0 w-full max-w-none overflow-x-clip overflow-y-auto bg-[#E89090] antialiased">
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
          grainMixer={0}
          grainOverlay={0}
          colorBack="#E89090"
          colorHighlight="#FFFFFF"
          colorShadow="#000000"
          className="size-full min-h-0 min-w-0"
        />
      </div>

      <div
        className="relative z-10 grid min-h-dvh w-full grid-rows-[0.88fr_auto_1.12fr] pointer-events-none"
        style={{
          gridTemplateColumns:
            "minmax(0, 1fr) minmax(0, min(48rem, calc(100% - 2 * max(1.25rem, min(6vw, 5.5rem))))) minmax(0, 1fr)",
          columnGap: "max(1rem, min(3vw, 2rem))",
          paddingLeft: swissPadX,
          paddingRight: swissPadX,
        }}
      >
        <div className="col-span-full row-start-1" aria-hidden />
        <HeroVoiceOrb
          swissPadYTop={swissPadYTop}
          swissPadYBottom={swissPadYBottom}
          headlineRotating={HEADLINE_ROTATING}
          ctaUnderlineFrom={CTA_UNDERLINE_FROM}
        />
        <div className="col-span-full row-start-3" aria-hidden />
      </div>
    </div>
  );
}
