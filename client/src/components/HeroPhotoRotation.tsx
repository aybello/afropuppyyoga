import { useEffect, useRef, useState, type ReactNode } from "react";

export const HERO_ROTATION_INTERVAL = 5000;
export const HERO_FADE_DURATION = 600;
export const EXTRA_HERO_PHOTOS = [
  { src: "/manus-storage/public/apy-hero-golden_eaf800cc.webp", alt: "Smiling guest holding a Golden Retriever puppy at AfroPuppyYoga", width: 937, height: 1250 },
  { src: "/manus-storage/public/apy-hero-two-goldens_2bfa8fb5.webp", alt: "Guest cuddling two Golden Retriever puppies at AfroPuppyYoga", width: 1000, height: 1000 },
] as const;

type Connection = EventTarget & { saveData?: boolean };

/** The existing priority image and its recovery chain stay in Hero, below these layers. */
export default function HeroPhotoRotation({ children, className, primaryReady, primaryIsGolden }: {
  children: ReactNode;
  className: string;
  primaryReady: boolean;
  primaryIsGolden: boolean;
}) {
  const container = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [ready, setReady] = useState<number[]>([]);
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);

  useEffect(() => {
    mounted.current = true;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const updatePreference = () => {
      const allowRotation = !motion.matches && !connection?.saveData;
      setEnabled(allowRotation);
      if (!allowRotation) {
        setActive(0);
        setPrevious(null);
      }
    };
    const updateVisibility = () => setVisible(document.visibilityState === "visible");
    updatePreference();
    updateVisibility();
    motion.addEventListener("change", updatePreference);
    connection?.addEventListener("change", updatePreference);
    document.addEventListener("visibilitychange", updateVisibility);
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 },
    );
    if (observer && container.current) observer.observe(container.current);
    else setInView(true);
    return () => {
      mounted.current = false;
      motion.removeEventListener("change", updatePreference);
      connection?.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", updateVisibility);
      observer?.disconnect();
    };
  }, []);

  const slides = [0, ...ready.filter(index => !(primaryIsGolden && index === 1))];
  const canRotate = primaryReady && enabled && visible && inView && !paused && !hovered && !focused && slides.length > 1;
  // A fresh dwell after resume prevents an immediate or catch-up transition.
  useEffect(() => {
    if (!canRotate) return;
    const timer = window.setTimeout(() => {
      const next = slides[(slides.indexOf(active) + 1) % slides.length];
      setPrevious(active);
      setActive(next);
    }, HERO_ROTATION_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [canRotate, active, ready, primaryIsGolden]);

  useEffect(() => {
    if (previous === null) return;
    const timer = window.setTimeout(() => setPrevious(null), HERO_FADE_DURATION);
    return () => window.clearTimeout(timer);
  }, [active, previous]);

  async function photoLoaded(image: HTMLImageElement, index: number) {
    try {
      await image.decode();
      if (mounted.current && image.naturalWidth > 0) {
        setReady(current => current.includes(index) ? current : [...current, index].sort());
      }
    } catch {
      // A failed alternate never replaces the working photograph.
    }
  }

  return (
    <div ref={container} className={className} role="group" aria-label="APY guest photos" aria-live="off"
      data-hero-photo={active}
      onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="absolute inset-0" aria-hidden={active !== 0}>{children}</div>
      {primaryReady && (enabled || ready.length > 0) && EXTRA_HERO_PHOTOS.map((photo, offset) => {
        const index = offset + 1;
        if (primaryIsGolden && index === 1) return null;
        return <img key={photo.src} src={photo.src} alt={active === index ? photo.alt : ""}
          aria-hidden={active !== index} width={photo.width} height={photo.height}
          loading="eager" decoding="async" fetchPriority="low"
          onLoad={event => { void photoLoaded(event.currentTarget, index); }}
          className="absolute inset-0 h-full w-full object-cover object-center pointer-events-none"
          style={{ opacity: active === index || (active !== 0 && previous === index) ? 1 : 0,
            zIndex: active === index ? 2 : 1,
            transition: enabled ? `opacity ${HERO_FADE_DURATION}ms ease-in-out` : "none" }} />;
      })}
      {primaryReady && enabled && slides.length > 1 && <button type="button"
        onClick={() => setPaused(value => !value)}
        aria-label={paused ? "Resume photo rotation" : "Pause photo rotation"}
        aria-pressed={paused}
        className="absolute bottom-3 right-3 z-10 min-h-11 min-w-11 rounded-full border border-[#EBCDD5] bg-[#FEFAF4] px-4 py-2 font-body text-xs font-semibold text-[#34221D] hover:bg-[#FDE9EF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B83F67]">
        {paused ? "Resume photos" : "Pause photos"}
      </button>}
    </div>
  );
}
