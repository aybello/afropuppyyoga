# APY website requirements

## Homepage photo rotation

The homepage’s existing first guest-and-puppy image rotates between three authentic APY photos every 2 seconds with a soft 600ms fade. Keep the existing ivory/pink design, arched image area, copy, layout, reviews, partner strip, and all four booking-related buttons unchanged. This is a bounded extension, not a redesign.

The existing optimized Chow photo remains the first image and retains its initial HTML preload, first-paint shell, finite source recovery and Retry behavior. Only load the two additional lightweight portraits after the first image has loaded. Never replace a visible photo with an unloaded or failed image. Keep a working photo visible if another fails.

Do not show a pause/resume control or add an alternative manual rotation control elsewhere. Pause automatic advancement during hover, keyboard focus, when the document is hidden, and when the photo is offscreen; resume with a fresh 2-second dwell. Respect the visitor’s reduced-motion and data-saving preferences with a static first photo, returning to it if either preference is enabled during rotation. The text and booking buttons never rotate or move.

Preserve all existing public routes, SEO, analytics, booking links, staff workflows, forms, prices, database records, login and permissions. No database changes, real submissions, or notification sends are part of this update. Existing source components and brand-spec.md remain the source of truth for unrelated requirements.
