import { useEffect, useState, type CSSProperties } from "react";
import { useLocation } from "wouter";
import { SnowflakeIcon } from "./PublicIcons";
import { isSnowPublicRoute, isSnowSeason, SNOW_END, SNOWFLAKES, SNOW_PREFERENCE_KEY } from "@shared/seasonalSnow";

type DataConnection = EventTarget & { saveData?: boolean };
type SnowStatus = { eligible: boolean; paused: boolean; hidden: boolean };

export function SnowfallScene({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="apy-snow-scene" aria-hidden="true" data-seasonal-snow="" data-hidden={hidden}>
      {SNOWFLAKES.map((flake, index) => (
        <span key={index} className="apy-snowflake" style={{
          left: flake.left, width: flake.size, height: flake.size,
          animationDuration: flake.duration, animationDelay: flake.delay,
          "--snow-drift": flake.drift,
        } as CSSProperties}>
          <SnowflakeIcon size={20} strokeWidth={1.5} aria-hidden />
        </span>
      ))}
    </div>
  );
}

export default function SeasonalSnow() {
  const [path] = useLocation();
  const publicPage = isSnowPublicRoute(path);
  const [status, setStatus] = useState<SnowStatus>({ eligible: false, paused: false, hidden: false });

  useEffect(() => {
    if (!publicPage) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: DataConnection }).connection;
    let timer: number;
    const update = () => {
      window.clearTimeout(timer);
      const now = Date.now();
      let paused: boolean | undefined;
      try { paused = localStorage.getItem(SNOW_PREFERENCE_KEY) === "true"; } catch { /* Storage is optional. */ }
      setStatus(current => ({
        eligible: isSnowSeason(now) && !motion.matches && !connection?.saveData,
        paused: paused ?? current.paused, hidden: document.hidden,
      }));
      // Recheck an open tab, including exactly at expiry. No animation frame loop.
      timer = window.setTimeout(update, Math.min(3_600_000, Math.max(1_000, SNOW_END - now)));
      if (now >= SNOW_END) window.clearTimeout(timer);
    };
    const storageChanged = (event: StorageEvent) => {
      if (event.key === SNOW_PREFERENCE_KEY || event.key === null) update();
    };
    // Decoration never competes with the initial page/priority photo render.
    timer = window.setTimeout(update, 1_000);
    motion.addEventListener("change", update);
    connection?.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("storage", storageChanged);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener("change", update);
      connection?.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("storage", storageChanged);
    };
  }, [publicPage]);

  if (!publicPage || !status.eligible) return null;
  const toggle = () => {
    const paused = !status.paused;
    try { localStorage.setItem(SNOW_PREFERENCE_KEY, String(paused)); } catch { /* Still works for this visit. */ }
    setStatus(current => ({ ...current, paused }));
  };
  return (
    <div className="apy-seasonal-snow">
      {!status.paused && <SnowfallScene hidden={status.hidden} />}
      <button type="button" className="apy-snow-toggle" onClick={toggle}
        aria-label={status.paused ? "Show Christmas snow" : "Pause Christmas snow"} aria-pressed={!status.paused}>
        <SnowflakeIcon size={16} aria-hidden />
        <span>{status.paused ? "Show snow" : "Pause snow"}</span>
      </button>
    </div>
  );
}
