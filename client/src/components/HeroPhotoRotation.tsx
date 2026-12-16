import { useEffect, useRef, useState, type ReactNode } from "react";
import { createHeroPhotoOrder, nextHeroPhoto } from "@shared/heroRotation";
import { EXTRA_HERO_PHOTOS } from "./heroPhotos";

export { EXTRA_HERO_PHOTOS } from "./heroPhotos";
export const HERO_ROTATION_INTERVAL = 2000;
export const HERO_FADE_DURATION = 600;
export const HERO_PHOTO_LOAD_TIMEOUT = 10_000;

type Connection = EventTarget & { saveData?: boolean };

/** The existing priority image and its recovery chain stay in Hero, below these layers. */
export default function HeroPhotoRotation({ children, className, primaryReady, primaryIsGolden }: {
  children: ReactNode;
  className: string;
  primaryReady: boolean;
  primaryIsGolden: boolean;
}) {
  const container = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<number, HTMLImageElement>());
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [pending, setPending] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<number[]>([]);
  const [cooldown, setCooldown] = useState(false);
  const [order, setOrder] = useState<number[]>([]);
  const current = useRef({ enabled, pending });
  current.current = { enabled, pending };

  useEffect(() => {
    setOrder(createHeroPhotoOrder(EXTRA_HERO_PHOTOS.length));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const updatePreference = () => {
      const allowRotation = !motion.matches && !connection?.saveData;
      current.current.enabled = allowRotation;
      setEnabled(allowRotation);
      if (!allowRotation) {
        current.current.pending = null;
        setActive(0);
        setPrevious(null);
        setPending(null);
        setReady(false);
        setCooldown(false);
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
      current.current.enabled = false;
      motion.removeEventListener("change", updatePreference);
      connection?.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", updateVisibility);
      observer?.disconnect();
    };
  }, []);

  const canLoad = primaryReady && enabled && visible && inView;
  // Only one lookahead, never a preload/decode of the entire photo collection.
  useEffect(() => {
    if (!canLoad || cooldown || pending !== null || order.length === 0) return;
    const next = nextHeroPhoto(active, EXTRA_HERO_PHOTOS.length, failed, primaryIsGolden, order);
    if (next !== null) {
      setPending(next);
      setReady(next === 0); // The permanent primary is already loaded.
    }
  }, [canLoad, cooldown, pending, active, failed, primaryIsGolden, order]);

  const canRotate = canLoad && !hovered && !focused && pending !== null && ready;
  // Loading and every automatic pause end with a fresh two-second dwell.
  useEffect(() => {
    if (!canRotate || pending === null) return;
    const timer = window.setTimeout(() => {
      setPrevious(active);
      setActive(pending);
      if (pending === 0) setOrder(createHeroPhotoOrder(EXTRA_HERO_PHOTOS.length));
      setPending(null);
      setReady(false);
    }, HERO_ROTATION_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [canRotate, active, pending]);

  useEffect(() => {
    if (previous === null) return;
    const timer = window.setTimeout(() => setPrevious(null), HERO_FADE_DURATION);
    return () => window.clearTimeout(timer);
  }, [active, previous]);

  useEffect(() => {
    if (!canLoad || !cooldown) return;
    const timer = window.setTimeout(() => setCooldown(false), HERO_ROTATION_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [canLoad, cooldown]);

  function photoFailed(index: number, image: HTMLImageElement) {
    if (!current.current.enabled || current.current.pending !== index || nodes.current.get(index) !== image || !image.isConnected) return;
    current.current.pending = null;
    setFailed(values => values.includes(index) ? values : [...values, index]);
    setPending(null);
    setReady(false);
    setCooldown(true);
  }

  // A stalled candidate cannot freeze the whole collection. Timeouts are suspended
  // while hidden/offscreen, with a fresh load budget when the hero returns.
  useEffect(() => {
    if (!canLoad || pending === null || pending === 0 || ready) return;
    // A new shuffle can choose the still-mounted outgoing image after primary.
    // Its load event already fired, so decode that existing node explicitly.
    const existing = nodes.current.get(pending);
    if (existing?.complete && existing.naturalWidth > 0) void photoLoaded(existing, pending);
    const timer = window.setTimeout(() => {
      const image = nodes.current.get(pending);
      if (image) photoFailed(pending, image);
    }, HERO_PHOTO_LOAD_TIMEOUT);
    return () => window.clearTimeout(timer);
  }, [canLoad, pending, ready]);

  async function photoLoaded(image: HTMLImageElement, index: number) {
    try {
      await image.decode();
      if (current.current.enabled && current.current.pending === index && nodes.current.get(index) === image && image.isConnected && image.naturalWidth > 0) {
        setReady(true);
      }
    } catch {
      photoFailed(index, image);
    }
  }

  const layers = primaryReady && enabled
    ? Array.from(new Set([active, previous, pending])).filter((index): index is number => index !== null && index > 0)
    : [];

  return (
    <div ref={container} className={className} role="group" aria-label="APY guest photos" aria-live="off"
      data-hero-photo={active} data-hero-pending={pending ?? undefined} data-hero-ready={ready}
      onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="absolute inset-0" aria-hidden={active !== 0}>{children}</div>
      {layers.map(index => {
        const photo = EXTRA_HERO_PHOTOS[index - 1];
        return <img key={photo.src} ref={node => { if (node) nodes.current.set(index, node); else nodes.current.delete(index); }}
          src={photo.src} alt={active === index ? photo.alt : ""}
          aria-hidden={active !== index} width={photo.width} height={photo.height}
          loading="eager" decoding="async" fetchPriority="low"
          onLoad={event => { void photoLoaded(event.currentTarget, index); }}
          onError={event => photoFailed(index, event.currentTarget)}
          className="absolute inset-0 h-full w-full object-center pointer-events-none"
          style={{ objectFit: photo.fit ?? "cover", objectPosition: photo.position ?? "50% 50%", backgroundColor: "#FDE9EF",
            opacity: active === index || (active !== 0 && previous === index) ? 1 : 0,
            zIndex: active === index ? 2 : 1,
            transition: enabled ? `opacity ${HERO_FADE_DURATION}ms ease-in-out` : "none" }} />;
      })}
    </div>
  );
}
