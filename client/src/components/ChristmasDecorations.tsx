import { useEffect, useState } from "react";
import { isSnowPublicRoute, isSnowSeason, SNOW_END } from "@shared/seasonalSnow";

/** Static decorations remain visible when visitors pause snow or prefer less motion. */
export function useChristmasDecorations(path: string) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    let timer: number | undefined;
    const update = () => {
      window.clearTimeout(timer);
      const now = Date.now();
      setActive(isSnowPublicRoute(path) && isSnowSeason(now));
      if (isSnowPublicRoute(path) && now < SNOW_END) {
        timer = window.setTimeout(update, Math.min(3_600_000, Math.max(1_000, SNOW_END - now)));
      }
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [path]);
  return active;
}

export function ChristmasLogoHat() {
  return (
    <svg className="apy-christmas-logo-hat" viewBox="0 0 40 34" fill="none" aria-hidden="true" focusable="false">
      <path d="M7 25C8 15 13 7 21 4c7-2 12 3 13 11l-8 1c-1-5-3-6-5-3l-1 12Z" fill="#B52F5A" />
      <path d="M8 25c2-7 5-12 10-16" stroke="#F29CB8" strokeWidth="2" strokeLinecap="round" />
      <rect x="4" y="23" width="24" height="8" rx="4" fill="#FEFAF4" stroke="#EBCDD5" />
      <circle cx="33" cy="17" r="5" fill="#FEFAF4" stroke="#EBCDD5" />
    </svg>
  );
}

export function ChristmasGarland() {
  return (
    <div className="apy-christmas-garland" aria-hidden="true" data-christmas-decoration="garland">
      {Array.from({ length: 24 }, (_, index) => (
        <svg key={index} viewBox="0 0 240 44" width="240" height="44" fill="none" focusable="false">
          <path d="M0 2Q120 30 240 2" stroke="#8D9A86" strokeWidth="1.2" />
          {[{ x: 30, y: 8, color: "#D8B56C" }, { x: 90, y: 15, color: "#E58EAF" }, { x: 150, y: 15, color: "#9CAD91" }, { x: 210, y: 8, color: "#D8B56C" }].map(bulb => (
            <g key={bulb.x}>
              <path d={`M${bulb.x} ${bulb.y - 1}v4`} stroke="#8D9A86" strokeWidth="2" />
              <ellipse cx={bulb.x} cy={bulb.y + 7} rx="3" ry="4.5" fill={bulb.color} />
              <path d={`M${bulb.x - 1} ${bulb.y + 5}v2`} stroke="#FEFAF4" strokeWidth="1" strokeLinecap="round" />
            </g>
          ))}
          {index % 2 === 0 ? (
            <g>
              <path d="M120 16v9" stroke="#BFA574" />
              <rect x="117" y="23" width="6" height="3" rx="1" fill="#BFA574" />
              <circle cx="120" cy="33" r="8" fill="#B52F5A" />
              <path d="M116 28c-2 2-2 4-1 6" stroke="#F29CB8" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <path d="M120 17c-9-8-18-6-20 2 7-2 10 1 11 6l9-8ZM120 17c9-8 18-6 20 2-7-2-10 1-11 6l-9-8Z" fill="#6F896D" />
              <path d="m106 19 12-2m16 2-12-2" stroke="#FEFAF4" strokeWidth="0.7" />
              <circle cx="117" cy="19" r="3" fill="#B52F5A" />
              <circle cx="123" cy="19" r="3" fill="#B52F5A" />
              <circle cx="120" cy="24" r="3" fill="#E58EAF" />
            </g>
          )}
        </svg>
      ))}
    </div>
  );
}
