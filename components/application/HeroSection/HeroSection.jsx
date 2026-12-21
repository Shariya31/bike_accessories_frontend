"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Original pixel coordinates for the included 1672 × 941 car image.
const PHOTO = { width: 1672, height: 941 };
const ACCESSORIES = [
  {
    label: "Overview",
    title: "Upgrade your drive.",
    description: "Premium automotive accessories, designed around your car.",
    specs: [],
    x: 836, y: 470, radius: 0,
  },
  {
    label: "Alloy wheels",
    title: "Diamond-cut alloys",
    description: "A sharper stance, down to the last detail.",
    specs: [
      ["Design", "Multi-spoke"],
      ["Finish", "Machined black"],
      ["Fitment", "Verify size & offset"],
    ],
    x: 880, y: 655, radius: 124,
  },
  {
    label: "LED lighting",
    title: "Signature LED lighting",
    description: "A distinctive front-end lighting signature.",
    specs: [
      ["Location", "Front fascia"],
      ["Style", "LED light bar"],
      ["Fitment", "Match vehicle variant"],
    ],
    x: 1159, y: 431, radius: 118,
  },
  {
    label: "Mirror styling",
    title: "Gloss-black mirror styling",
    description: "A coordinated exterior finish.",
    specs: [
      ["Position", "Side mirror"],
      ["Finish", "Gloss black"],
      ["Fitment", "Vehicle-specific"],
    ],
    x: 679, y: 325, radius: 77,
  },
  {
    label: "Exterior trim",
    title: "Sport body trim",
    description: "Subtle accents that define your silhouette.",
    specs: [
      ["Position", "Lower side skirt"],
      ["Style", "Sport accent"],
      ["Fitment", "Confirm model year"],
    ],
    x: 558, y: 636, radius: 133,
  },
];

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

// Camera and highlight geometry in screen pixels; independent of Tailwind.
function getScene(progress, width, height) {
  const phase = clamp(progress, 0, ACCESSORIES.length - 1);
  const a = Math.floor(phase);
  const b = Math.min(a + 1, ACCESSORIES.length - 1);
  const t = smooth(clamp((phase - a) / 0.76, 0, 1));
  const mobile = width < 760;

  const pose = (index) => {
    const point = ACCESSORIES[index];
    const base = mobile
      ? Math.min(width / PHOTO.width, height / PHOTO.height) * 1.05
      : Math.max(width / PHOTO.width, height / PHOTO.height);

    if (index === 0) {
      return {
        scale: base,
        x: width / 2 - point.x * base,
        y: height * (mobile ? 0.43 : 0.51) - point.y * base,
      };
    }

    const scale = Math.max(
      base * 1.18,
      Math.min(
        width * (mobile ? 0.30 : 0.20),
        height * (mobile ? 0.20 : 0.26)
      ) / point.radius
    );

    return {
      scale,
      x: width * (mobile ? 0.5 : 0.69) - point.x * scale,
      y: height * (mobile ? 0.33 : 0.49) - point.y * scale,
    };
  };

  const A = pose(a);
  const B = pose(b);
  const scale = mix(A.scale, B.scale, t);
  const x = mix(A.x, B.x, t);
  const y = mix(A.y, B.y, t);
  const index = t < 0.5 ? a : b;
  const point = ACCESSORIES[index];

  return {
    index, scale, x, y,
    cx: x + point.x * scale,
    cy: y + point.y * scale,
    radius: point.radius * scale,
    opacity: index === 0 ? 0 : Math.min(1, Math.abs(t - 0.5) * 3),
  };
}

function getConnector(scene, card, width) {
  const mobile = width < 760;
  const x1 = mobile ? card.left + card.width / 2 : card.left + card.width;
  const y1 = mobile ? card.top : card.top + card.height / 2;
  const dx = scene.cx - x1;
  const dy = scene.cy - y1;

  return {
    x1, y1,
    length: Math.max(0, Math.hypot(dx, dy) - scene.radius),
    angle: Math.atan2(dy, dx) * 180 / Math.PI,
  };
}

export default function HeroSection({
  imageSrc = "/assets/images/hyundai-creta-black.png",
  collectionHref = "#collection",
}) {
  const selectId = useId();
  const heroRef = useRef(null);
  const photoRef = useRef(null);
  const ringRef = useRef(null);
  const lineRef = useRef(null);
  const calloutRef = useRef(null);
  const cameraRef = useRef({ phase: 0 });
  const activeRef = useRef(0);
  const renderRef = useRef(null);

  const [active, setActive] = useState(0);
  const item = ACCESSORIES[active];

  useLayoutEffect(() => {
    const camera = cameraRef.current;
    camera.phase = 0;

    const render = () => {
      const hero = heroRef.current;
      const photo = photoRef.current;
      const ring = ringRef.current;
      const line = lineRef.current;
      const callout = calloutRef.current;

      if (!hero || !photo || !ring || !line || !callout) return;

      const width = hero.clientWidth;
      const height = hero.clientHeight;
      if (!width || !height) return;

      const scene = getScene(camera.phase, width, height);

      // Only runtime geometry is written to inline styles.
      photo.style.transform =
        `translate3d(${scene.x}px, ${scene.y}px, 0) scale(${scene.scale})`;

      Object.assign(ring.style, {
        left: `${scene.cx}px`,
        top: `${scene.cy}px`,
        width: `${scene.radius * 2}px`,
        height: `${scene.radius * 2}px`,
        opacity: String(scene.opacity),
      });

      const heroBounds = hero.getBoundingClientRect();
      const textBounds = callout.getBoundingClientRect();

      const connector = getConnector(
        scene,
        {
          left: textBounds.left - heroBounds.left,
          top: textBounds.top - heroBounds.top,
          width: textBounds.width,
          height: textBounds.height,
        },
        width
      );

      Object.assign(line.style, {
        left: `${connector.x1}px`,
        top: `${connector.y1}px`,
        width: `${connector.length}px`,
        transform: `rotate(${connector.angle}deg)`,
        opacity: String(scene.opacity),
      });

      callout.style.opacity = String(scene.opacity);
      callout.style.visibility = scene.index === 0 ? "hidden" : "visible";

      // Update React only when the active accessory changes.
      if (activeRef.current !== scene.index) {
        activeRef.current = scene.index;
        setActive(scene.index);
      }
    };

    renderRef.current = render;
    render();

    const observer = new ResizeObserver(render);
    observer.observe(heroRef.current);
    observer.observe(calloutRef.current);

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(camera, {
        phase: ACCESSORIES.length - 1,
        ease: "none",
        onUpdate: render,
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: () => "+=" + Math.round(window.innerHeight * 3.6),
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          onRefresh: render,
        },
      });
    });

    return () => {
      observer.disconnect();
      mm.revert();
      renderRef.current = null;
    };
  }, []);

  // Only shown for users who disabled motion animations.
  const selectAccessory = (index) => {
    cameraRef.current.phase = index;
    renderRef.current?.();
  };

  return (
    <section
      ref={heroRef}
      aria-label="Wheelworks accessory explorer"
      className="relative isolate h-[100svh] min-h-[530px] overflow-hidden bg-[#03050a] text-[#f6f7fa]"
    >
      {/* Full-screen car photograph */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={photoRef}
        src={imageSrc}
        alt="Black Hyundai Creta-inspired SUV in a dark studio"
        width={PHOTO.width}
        height={PHOTO.height}
        fetchPriority="high"
        draggable={false}
        className="pointer-events-none absolute left-0 top-0 block h-[941px] w-[1672px] max-h-none max-w-none origin-top-left select-none brightness-[.88] saturate-[.72] will-change-transform motion-reduce:will-change-auto [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent),linear-gradient(0deg,transparent,#000_5%,#000_95%,transparent)] [mask-composite:intersect]"
      />

      {/* Seamless dark studio vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,#03050a_0%,#03050a44_34%,transparent_59%,#03050a66_100%)] min-[760px]:bg-[linear-gradient(90deg,#03050acc_0%,#03050a77_25%,transparent_58%),linear-gradient(0deg,#03050add_0%,transparent_18%,transparent_81%,#03050a99_100%)]"
      />

      {/* Hero branding (remove this if your navbar already includes a logo) */}
      <div className="absolute left-[5%] top-[clamp(18px,4vh,42px)] text-[clamp(17px,2vw,24px)] font-black italic tracking-[-.065em] min-[760px]:left-[6%]">
        CAR<span className="text-[#91b8ff]">CONCEPT</span>
      </div>

      {/* <span className="absolute right-[5%] top-[clamp(24px,4.6vh,50px)] max-w-[48%] text-right text-[8px] font-semibold tracking-[.1em] text-[#bbc8dd] min-[760px]:right-[6%] min-[760px]:text-[10px] min-[760px]:tracking-[.18em]">
        CRETA N LINE · ACCESSORY EXPLORER
      </span> */}

      {/* Intro — disappears while the camera zooms */}
      <div
        className={`absolute bottom-[10%] left-[5%] z-[2] max-w-[90%] motion-safe:transition-opacity motion-safe:duration-200 min-[760px]:bottom-auto min-[760px]:left-[6%] min-[760px]:top-[30%] min-[760px]:max-w-[min(42%,590px)] ${active === 0 ? "visible opacity-100" : "invisible pointer-events-none opacity-0"}`}
      >
        <h1 className="m-0 text-[clamp(38px,10vw,58px)] font-extrabold leading-[.92] tracking-[-.07em] [text-shadow:0_4px_30px_#0007] min-[760px]:text-[clamp(50px,6.2vw,106px)]">
          Upgrade your <br /> drive.
        </h1>
        <p className="my-3 max-w-[340px] text-[13px] leading-relaxed text-[#bdc8dc] min-[760px]:my-[23px] min-[760px]:text-[clamp(13px,1.2vw,18px)]">
          Discover accessories that make every detail yours.
        </p>
        <Link
          href={collectionHref}
          className="inline-flex items-center gap-7 rounded-[5px] bg-[#eef4ff] px-4 py-[11px] text-[13px] font-bold text-[#101828] transition-colors hover:bg-[#9bc3ff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b2d4ff] min-[760px]:px-[22px] min-[760px]:py-[15px]"
        >
          Explore collection <span aria-hidden="true">↗</span>
        </Link>
      </div>

      {/* Glowing accessory circle */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-[3] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#c2ddff] opacity-0 shadow-[0_0_0_7px_#8abaff22,0_0_25px_#70a7ff80] after:absolute after:-inset-[11px] after:rounded-full after:border after:border-dashed after:border-[#b1d2ff88] after:content-[''] motion-safe:after:animate-[spin_22s_linear_infinite]"
      />

      {/* Connector line between text and actual accessory */}
      <div
        ref={lineRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-[3] h-px origin-left bg-[linear-gradient(90deg,#94bbff40,#94bbff)] opacity-0"
      />

      {/* Minimal text directly over photo — no panel or borders */}
      <aside
        ref={calloutRef}
        aria-hidden={active === 0}
        className="pointer-events-none invisible absolute bottom-[8%] left-[6%] right-[6%] z-[4] opacity-0 [text-shadow:0_2px_12px_#000c] min-[760px]:bottom-auto min-[760px]:left-[7%] min-[760px]:right-auto min-[760px]:top-1/2 min-[760px]:w-[clamp(220px,23vw,320px)] min-[760px]:-translate-y-1/2"
      >
        <div className="text-[10px] font-medium uppercase tracking-[.3em] text-[#93b5e7]">
          {item.label}
        </div>

        <h2 className="my-2.5 text-[22px] font-medium leading-tight tracking-[-.03em] min-[760px]:text-[clamp(20px,2vw,28px)]">
          {item.title}
        </h2>

        <p className="mb-5 text-[11px] font-light leading-[1.7] tracking-[.02em] text-[#b5bfce] min-[760px]:text-xs">
          {item.description}
        </p>

        <dl className="m-0">
          {item.specs.map(([label, value]) => (
            <div key={label} className="flex items-baseline gap-3 py-[5px] text-[11px]">
              <dt className="min-w-[65px] font-normal text-[#8b96a8]">{label}</dt>
              <dd className="m-0 font-medium text-[#e4e9f0]">{value}</dd>
            </div>
          ))}
        </dl>
      </aside>

      {/* Accessible alternative only when the user enables reduced motion. */}
      <div className="absolute left-[6%] top-[76px] z-[5] hidden items-center gap-2 text-[11px] text-[#aebbd0] motion-reduce:flex">
        <label htmlFor={selectId}>Explore accessory</label>
        <select
          id={selectId}
          value={active}
          onChange={(event) => selectAccessory(Number(event.target.value))}
          className="rounded border border-white/25 bg-[#09111d] px-2 py-1 text-[#e4e9f0]"
        >
          {ACCESSORIES.map((part, index) => (
            <option key={part.label} value={index}>{part.label}</option>
          ))}
        </select>
      </div>
    </section>
  );
}
