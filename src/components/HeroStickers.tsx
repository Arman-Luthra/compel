"use client";

import StickerPeel from "@/components/StickerPeel";

export function HeroStickers() {
  return (
    <div
      className="pointer-events-auto fixed top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] z-30 h-[min(42dvh,320px)] w-[min(calc(100vw-1.5rem),360px)] max-md:w-[min(calc(100vw-1rem),320px)]"
      aria-hidden
    >
      <StickerPeel
        imageSrc="/ElevenLabs_logo.png"
        width={108}
        rotate={5}
        peelBackHoverPct={30}
        peelBackActivePct={40}
        shadowIntensity={0.5}
        lightingIntensity={0.1}
        initialPosition={{ x: 56, y: 24 }}
        peelDirection={0}
      />
      <StickerPeel
        imageSrc="/Cloudflare_Logo.png"
        width={100}
        rotate={-8}
        peelBackHoverPct={30}
        peelBackActivePct={40}
        shadowIntensity={0.5}
        lightingIntensity={0.1}
        initialPosition={{ x: 188, y: 12 }}
        peelDirection={0}
      />
    </div>
  );
}
