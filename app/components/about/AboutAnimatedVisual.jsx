"use client";

import React, { useState } from "react";
import Image from "next/image";
import aboutImg from "@/public/assets/home-page/about_home_img_1.webp";

// Tiny delicate twinkling stars in the open sky (behind the towers)
const SKY_LIGHTS = [
  { left: "18%", top: "12%", size: 2, gold: false, dur: "3.4s", delay: "0s" },
  { left: "26%", top: "17%", size: 2.3, gold: true, dur: "4.6s", delay: "0.8s" },
  { left: "34%", top: "10%", size: 1.6, gold: false, dur: "3.9s", delay: "1.7s" },
  { left: "42%", top: "14%", size: 2, gold: true, dur: "5.1s", delay: "0.3s" },
  { left: "50%", top: "9%", size: 1.8, gold: false, dur: "4.2s", delay: "1.2s" },
  { left: "58%", top: "13%", size: 2.4, gold: true, dur: "3.7s", delay: "2.1s" },
  { left: "66%", top: "11%", size: 1.6, gold: false, dur: "4.8s", delay: "0.5s" },
  { left: "73%", top: "16%", size: 2.2, gold: true, dur: "4.0s", delay: "1.5s" },
  { left: "80%", top: "13%", size: 1.8, gold: false, dur: "3.6s", delay: "0.9s" },
  { left: "23%", top: "24%", size: 1.6, gold: false, dur: "4.4s", delay: "1.1s" },
  { left: "38%", top: "22%", size: 1.7, gold: true, dur: "3.8s", delay: "2.0s" },
  { left: "64%", top: "23%", size: 1.7, gold: false, dur: "4.5s", delay: "0.4s" },
  { left: "76%", top: "24%", size: 1.6, gold: true, dur: "4.1s", delay: "1.6s" },
  { left: "53%", top: "19%", size: 1.5, gold: false, dur: "3.5s", delay: "2.7s" },
];

const SKY_GLEAMS = [
  { left: "29%", top: "13%", size: 10, dur: "4.8s", delay: "0.6s" },
  { left: "65%", top: "12%", size: 11, dur: "5.6s", delay: "1.9s" },
  { left: "48%", top: "17%", size: 9, dur: "6.2s", delay: "3.1s" },
];

// Foreground silhouette cutout tracing Museum of the Future dome, Burj Khalifa
// (spire ~39.5%, 31%), Clock Tower (peak ~56%, 29%), and lower base (y >= 72%).
// Rendered ABOVE all spotlights, mist, glow & stars so nothing washes across
// the Burj Khalifa, Clock Tower, or Museum of the Future.
const SKYLINE_CLIP_POLYGON =
  "polygon(" +
  "0% 72%, 25.5% 72%, 26.8% 68%, 28.5% 64.5%, 31% 62%, 34% 60%, 36.8% 58.8%, " +
  "37.3% 53%, 38.2% 45%, 38.8% 38%, 39.3% 31%, 39.8% 31%, 40.5% 38%, 41.3% 45%, 42.4% 53%, 43.2% 58.8%, " +
  "45.8% 60.8%, 48% 64%, 49.3% 68%, 49.6% 72%, " +
  "49.8% 58%, 50.4% 48%, 51.2% 40%, 53.6% 35%, 55.6% 29%, 56.6% 29%, 58.2% 34%, 59.5% 39%, 60.8% 46%, 61.8% 54%, 63% 63%, 64% 72%, " +
  "100% 72%, 100% 100%, 0% 100%" +
  ")";

export default function AboutAnimatedVisual({ src, alt }) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedSrc = !imgFailed && src ? src : aboutImg;

  return (
    <div className="relative w-[86%] max-w-[520px] m-auto">
      {/* Seamless elliptical feather mask so zero box border or light crop ever shows */}
      <div className="about-scene-mask relative w-full overflow-hidden">
        {/* Layer 1: Base image */}
        <Image
          className="w-full h-auto block relative z-[1]"
          src={resolvedSrc}
          alt={alt}
          width={400}
          height={400}
          priority
          quality={75}
          onError={() => setImgFailed(true)}
          style={{
            objectFit: "cover",
            display: "block",
          }}
        />

        {/* Layer 2: Soft twilight sky wash + twinkling stars (strictly behind towers) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[56%] z-[2]"
          style={{
            background:
              "radial-gradient(ellipse 58% 68% at 39.5% 30%, rgba(118, 174, 255, 0.22), transparent 72%), radial-gradient(ellipse 54% 66% at 62% 22%, rgba(250, 194, 90, 0.14), transparent 70%)",
            mixBlendMode: "screen",
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[36%] z-[2]"
        >
          {SKY_LIGHTS.map((light, i) => (
            <span
              key={i}
              className="about-sky-light absolute rounded-full"
              style={{
                left: light.left,
                top: light.top,
                width: `${light.size}px`,
                height: `${light.size}px`,
                backgroundColor: light.gold ? "#ffe9ad" : "#f2f7ff",
                boxShadow: light.gold
                  ? "0 0 7px 1.5px rgba(250, 194, 90, 0.72)"
                  : "0 0 6px 1px rgba(210, 232, 255, 0.62)",
                animationDuration: light.dur,
                animationDelay: light.delay,
              }}
            />
          ))}

          {SKY_GLEAMS.map((g, i) => (
            <svg
              key={`gleam-${i}`}
              viewBox="0 0 24 24"
              fill="currentColor"
              className="about-sky-gleam absolute text-[#fff2cc]"
              style={{
                left: g.left,
                top: g.top,
                width: `${g.size}px`,
                height: `${g.size}px`,
                transform: "translate(-50%, -50%)",
                filter: "drop-shadow(0 0 5px rgba(250, 194, 90, 0.65))",
                animationDuration: g.dur,
                animationDelay: g.delay,
              }}
            >
              <path d="M12 1l1.8 8.2L22 12l-8.2 2.8L12 23l-1.8-8.2L2 12l8.2-2.8L12 1z" />
            </svg>
          ))}
        </div>

        {/* Layer 3: Dancing sky spotlights anchored DIRECTLY behind Burj Khalifa (left: 39.5%) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3]"
          style={{ mixBlendMode: "screen" }}
        >
          {/* Soft backlight halo centered directly behind Burj Khalifa */}
          <span className="about-burj-halo" />
          {/* 4 sweeping bottom-to-top spotlight beams */}
          <span className="about-beam about-beam-1" />
          <span className="about-beam about-beam-2" />
          <span className="about-beam about-beam-3" />
          <span className="about-beam about-beam-4" />
        </div>

        {/* Layer 4: Drifting atmospheric mist behind the city skyline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[16%] h-[44%] z-[4]"
          style={{ mixBlendMode: "screen" }}
        >
          <span className="about-mist about-mist-1" />
          <span className="about-mist about-mist-2" />
          <span className="about-mist about-mist-3" />
        </div>

        {/* Layer 5: Foreground silhouette cutout (Burj Khalifa, Clock Tower & base)
            so spotlights, mist & stars truly sit BEHIND the Burj Khalifa */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            clipPath: SKYLINE_CLIP_POLYGON,
            WebkitClipPath: SKYLINE_CLIP_POLYGON,
          }}
        >
          <Image
            className="w-full h-full block"
            src={resolvedSrc}
            alt=""
            width={400}
            height={400}
            priority
            quality={75}
            style={{
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>

        {/* Layer 6: Seamless 4-side vignette dissolving completely into page #040406 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[7]"
          style={{
            background: `
              linear-gradient(to bottom, #040406 0%, transparent 18%, transparent 74%, #040406 100%),
              linear-gradient(to right, #040406 0%, transparent 18%, transparent 82%, #040406 100%)
            `,
          }}
        />
      </div>

      <style jsx>{`
        .about-scene-mask {
          -webkit-mask-image: radial-gradient(
            ellipse 72% 76% at 50% 50%,
            #000 58%,
            rgba(0, 0, 0, 0.72) 76%,
            transparent 100%
          );
          mask-image: radial-gradient(
            ellipse 72% 76% at 50% 50%,
            #000 58%,
            rgba(0, 0, 0, 0.72) 76%,
            transparent 100%
          );
        }

        /* Soft radial backlight sitting directly behind the Burj Khalifa shaft */
        .about-burj-halo {
          position: absolute;
          left: 39.5%;
          top: 30%;
          width: 44%;
          height: 44%;
          transform: translateX(-50%);
          background: radial-gradient(
            ellipse at center,
            rgba(220, 238, 255, 0.34) 0%,
            rgba(250, 194, 90, 0.16) 42%,
            transparent 74%
          );
          filter: blur(12px);
          animation: haloBreath 6.8s ease-in-out infinite;
        }

        @keyframes haloBreath {
          0%,
          100% {
            opacity: 0.55;
            transform: translateX(-50%) scale(0.96);
          }
          50% {
            opacity: 0.95;
            transform: translateX(-50%) scale(1.06);
          }
        }

        /* ---- Upward Dancing Spotlights Directly Behind Burj Khalifa (~39.5%) ---- */
        .about-beam {
          position: absolute;
          bottom: 38%;
          transform-origin: bottom center;
          border-radius: 999px;
          filter: blur(7px);
          pointer-events: none;
          will-change: transform, opacity;
        }

        .about-beam-1 {
          left: 39%;
          width: 56px;
          height: 62%;
          margin-left: -28px;
          background: linear-gradient(
            to top,
            rgba(255, 224, 150, 0.5) 0%,
            rgba(250, 194, 90, 0.28) 38%,
            rgba(255, 240, 200, 0.08) 72%,
            rgba(255, 240, 200, 0) 100%
          );
          clip-path: polygon(45% 100%, 55% 100%, 100% 0%, 0% 0%);
          animation: beamDance1 7.4s ease-in-out infinite;
        }

        .about-beam-2 {
          left: 40%;
          width: 64px;
          height: 64%;
          margin-left: -32px;
          background: linear-gradient(
            to top,
            rgba(225, 242, 255, 0.52) 0%,
            rgba(180, 218, 255, 0.26) 42%,
            rgba(210, 232, 255, 0.06) 76%,
            rgba(210, 232, 255, 0) 100%
          );
          clip-path: polygon(46% 100%, 54% 100%, 100% 0%, 0% 0%);
          animation: beamDance2 9s ease-in-out infinite -1.8s;
        }

        .about-beam-3 {
          left: 38.2%;
          width: 48px;
          height: 60%;
          margin-left: -24px;
          background: linear-gradient(
            to top,
            rgba(130, 190, 255, 0.44) 0%,
            rgba(130, 190, 255, 0.2) 45%,
            rgba(130, 190, 255, 0) 100%
          );
          clip-path: polygon(45% 100%, 55% 100%, 100% 0%, 0% 0%);
          animation: beamDance3 8.2s ease-in-out infinite -3.2s;
        }

        .about-beam-4 {
          left: 40.8%;
          width: 42px;
          height: 61%;
          margin-left: -21px;
          background: linear-gradient(
            to top,
            rgba(255, 240, 196, 0.46) 0%,
            rgba(250, 194, 90, 0.18) 50%,
            rgba(250, 194, 90, 0) 100%
          );
          clip-path: polygon(46% 100%, 54% 100%, 100% 0%, 0% 0%);
          animation: beamDance4 10.2s ease-in-out infinite -2.2s;
        }

        @keyframes beamDance1 {
          0%,
          100% {
            transform: rotate(-28deg) scaleY(0.96);
            opacity: 0.55;
          }
          38% {
            transform: rotate(-6deg) scaleY(1.06);
            opacity: 0.95;
          }
          70% {
            transform: rotate(16deg) scaleY(1);
            opacity: 0.72;
          }
        }

        @keyframes beamDance2 {
          0%,
          100% {
            transform: rotate(24deg) scaleY(1.04);
            opacity: 0.9;
          }
          46% {
            transform: rotate(-14deg) scaleY(0.94);
            opacity: 0.48;
          }
          78% {
            transform: rotate(6deg) scaleY(1.08);
            opacity: 0.92;
          }
        }

        @keyframes beamDance3 {
          0%,
          100% {
            transform: rotate(-38deg) scaleY(0.92);
            opacity: 0.42;
          }
          50% {
            transform: rotate(-10deg) scaleY(1.08);
            opacity: 0.88;
          }
        }

        @keyframes beamDance4 {
          0%,
          100% {
            transform: rotate(10deg) scaleY(0.95);
            opacity: 0.36;
          }
          42% {
            transform: rotate(34deg) scaleY(1.06);
            opacity: 0.86;
          }
          74% {
            transform: rotate(-2deg) scaleY(1.02);
            opacity: 0.62;
          }
        }

        /* ---- Drifting Mist ---- */
        .about-mist {
          position: absolute;
          border-radius: 50%;
          filter: blur(22px);
          will-change: transform, opacity;
        }

        .about-mist-1 {
          left: -15%;
          bottom: 18%;
          width: 78%;
          height: 55%;
          background: radial-gradient(
            ellipse at center,
            rgba(195, 218, 245, 0.24) 0%,
            rgba(155, 185, 225, 0.09) 52%,
            transparent 76%
          );
          animation: mistDriftA 18s ease-in-out infinite;
        }

        .about-mist-2 {
          right: -12%;
          bottom: 28%;
          width: 72%;
          height: 48%;
          background: radial-gradient(
            ellipse at center,
            rgba(255, 232, 185, 0.16) 0%,
            rgba(190, 210, 235, 0.08) 55%,
            transparent 76%
          );
          animation: mistDriftB 22s ease-in-out infinite -4s;
        }

        .about-mist-3 {
          left: 10%;
          bottom: 4%;
          width: 82%;
          height: 42%;
          background: radial-gradient(
            ellipse at center,
            rgba(215, 230, 250, 0.18) 0%,
            transparent 72%
          );
          animation: mistDriftA 26s ease-in-out infinite reverse;
        }

        @keyframes mistDriftA {
          0%,
          100% {
            transform: translate3d(-6%, 0, 0) scale(1);
            opacity: 0.55;
          }
          50% {
            transform: translate3d(10%, -3%, 0) scale(1.06);
            opacity: 0.9;
          }
        }

        @keyframes mistDriftB {
          0%,
          100% {
            transform: translate3d(8%, 0, 0) scale(1.03);
            opacity: 0.5;
          }
          50% {
            transform: translate3d(-10%, -2%, 0) scale(0.97);
            opacity: 0.85;
          }
        }

        /* ---- Subtle Sky Stars ---- */
        .about-sky-light {
          animation-name: aboutTwinkle;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }

        .about-sky-gleam {
          animation-name: aboutGleam;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }

        @keyframes aboutTwinkle {
          0%,
          100% {
            opacity: 0.22;
            transform: scale(0.75);
          }
          50% {
            opacity: 1;
            transform: scale(1.25);
          }
        }

        @keyframes aboutGleam {
          0%,
          100% {
            opacity: 0.15;
            transform: translate(-50%, -50%) scale(0.6);
          }
          50% {
            opacity: 0.95;
            transform: translate(-50%, -50%) scale(1.1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .about-beam,
          .about-mist,
          .about-burj-halo,
          .about-sky-light,
          .about-sky-gleam {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
