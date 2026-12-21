# APY website architecture

This existing application uses Vite and React with TypeScript, shared source modules, Express and tRPC, and a managed database. Keep the existing dependency versions, route structure, rendering and deployment unchanged. Project source is in client/, server/ and shared/. Existing brand decisions are documented in brand-spec.md.

## Homepage hero photo rotation

Mode: extension. Brand fidelity 10, restrained motion 2, unchanged page density and layout. Preserve the current Fraunces/Plus Jakarta Sans typography, ivory/espresso/pink palette, pill booking actions, and arched portrait area. No new animation dependency.

Keep the current hero image recovery reducer and initial HTML shell unchanged. HeroPhotoRotation layers a bounded window of authentic guest photos over the permanent priority image. The separate heroPhotos manifest contains the two existing alternates and 110 correctly oriented, optimized portrait uploads in public project storage. New batches are checked after EXIF orientation and deduplicated by original and decoded-pixel hashes before upload. The two landscape group photos are excluded; the existing square alternate remains. All retained photos use cover framing. No new controls are added.

Use a 600ms opacity transition and a fresh 2-second dwell once the next candidate has decoded. A Fisher-Yates shuffle runs once after mount and after each full cycle, retaining primary as slide zero. Traverse this stable shuffled order through a shared pure helper, excluding failed entries and the existing Golden fallback duplicate. Every working alternate appears once per cycle. If the new shuffle selects the still-mounted outgoing image, explicitly decode that existing node instead of waiting for another load event. Mount only active, outgoing during fade, and one pending candidate. Do not retain all decoded image elements or request the whole roster. The browser may retain its own image cache.

Only start a lookahead after the primary loads, rotation preferences allow it, and the hero is onscreen in a visible document. Hover and focus pause advancement but allow the one pending lookahead. Hidden/offscreen states pause advancement, new requests and candidate timeouts. A failed/decode-rejected or 10-second timed-out candidate is skipped, with a 2-second cooldown before the next attempt. Timeouts restart their load budget on visibility resume. Guard decode completions against stale or disconnected DOM nodes. Preference changes immediately restore primary and remove alternate layers.

Keep the existing first-paint preload and high-priority primary photo so extra photos do not compete with the first image. All marketing and booking content stays outside rotating layers. Tests cover first render, complete shuffle permutations and independent visits, deterministic full-cycle traversal, bounded requests and layers, two-second timing, 600ms fade, no controls, unchanged booking actions, automatic gates, image failure and recovery, preferences and primary Retry in an isolated local browser without database writes or external submissions.

## Distinct static marketing photos

Mode: targeted content refresh, no redesign. Reuse existing page and section components and existing optimized authentic APY uploads. Static photo selections are small shared leaf data, separate from the 113-photo hero manifest so other routes do not inherit the full roster. Preserve the permanent homepage first-paint/recovery chain and rotation implementation. Photo choices must reflect visible content without inventing location, breed, date or private-event provenance. Existing verified venue/gallery/social media assets remain when their factual meaning matters.

Keep existing image frames and responsive layout classes, with per-image object positioning only where needed for faces and puppies. Synchronize changed priority image sources with route-specific preload and matching page metadata where relevant. Below-fold images remain lazy with stable dimensions. Copy-only guided-movement terminology is kept consistent between React, initial HTML, crawler content and future descriptive quote output without changing booking enums, calculations, database or historical documents.

## Christmas 2026 decoration

SeasonalSnow is a small sibling of the existing Router and also of Home in the separate lean homeBootstrap entry. It does not alter Suspense boundaries or page components, and the homepage still does not import App or staff routes. shared/seasonalSnow defines an explicit public-route allowlist, the single Christmas 2026 date window and a stable bounded set of particle styles. Inline SVG snowflake icons follow existing PublicIcons conventions. A clipped fixed layer animates only transform and opacity; mobile hides half the particles. There is no canvas, third-party snowfall package, new image request or per-frame JavaScript.

A delayed effect checks the season, reduced-motion/data-saving preferences, document visibility and the optional locally saved pause choice. Cleaned-up listeners and a low-frequency date recheck handle changes, route exclusion and expiry. The accessible snow toggle sits bottom-left below navigation/modals, separate from the unchanged hero rotation and all business actions. No database, authentication, server, booking, pricing or SEO changes.
