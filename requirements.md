# APY website requirements

## Homepage photo rotation

The homepage’s existing first guest-and-puppy image rotates through the two existing alternates and 51 portrait photos from the supplied batch every 2 seconds with a soft 600ms fade. Exclude landscape photos, including IMG_4492 and IMG_7225. Keep the existing square alternate. Shuffle the alternate order independently on each visit and again after each full cycle. Show each working alternate once before repeating the set. The existing priority photograph remains first to preserve instant first-paint behavior. Keep the existing ivory/pink design, arched image area, copy, layout, reviews, partner strip, and all four booking-related buttons unchanged. This is a bounded extension, not a redesign.

The existing optimized Chow photo remains the first image and retains its initial HTML preload, first-paint shell, finite source recovery and Retry behavior. Additional photos are lightweight, correctly oriented WebP derivatives. Request only one next photo at a time after the first image has loaded and while the hero is onscreen in a visible document. Keep at most the current, outgoing and next alternate mounted. Never replace a visible photo with an unloaded or failed image. Skip failed or timed-out alternates at a paced rate and keep a working photo visible.

Do not show a pause/resume control or add an alternative manual rotation control elsewhere. Pause automatic advancement during hover, keyboard focus, when the document is hidden, and when the photo is offscreen; resume with a fresh 2-second dwell. Respect the visitor’s reduced-motion and data-saving preferences with a static first photo, returning to it and discarding alternate layers if either preference is enabled during rotation. The text and booking buttons never rotate or move.

Preserve all existing public routes, SEO, analytics, booking links, staff workflows, forms, prices, database records, login and permissions. No database changes, real submissions, or notification sends are part of this update. Existing source components and brand-spec.md remain the source of truth for unrelated requirements.
