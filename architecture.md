# APY website architecture

This existing application uses Vite and React with TypeScript, shared source modules, Express and tRPC, and a managed database. Keep the existing dependency versions, route structure, rendering and deployment unchanged. Project source is in client/, server/ and shared/. Existing brand decisions are documented in brand-spec.md.

## Homepage hero photo rotation

Mode: extension. Brand fidelity 10, restrained motion 2, unchanged page density and layout. Preserve the current Fraunces/Plus Jakarta Sans typography, ivory/espresso/pink palette, pill booking actions, and arched portrait area. No new animation dependency.

Keep the current hero image recovery reducer and initial HTML shell unchanged. HeroPhotoRotation layers a bounded window of authentic guest photos over the permanent priority image. The separate heroPhotos manifest contains the two existing alternates and 51 correctly oriented, optimized portrait uploads in public project storage. The two landscape group photos are excluded; the existing square alternate remains. All retained photos use cover framing. No new controls are added.

Use a 600ms opacity transition and a fresh 2-second dwell once the next candidate has decoded. A Fisher-Yates shuffle runs once after mount and after each full cycle, retaining primary as slide zero. Traverse this stable shuffled order through a shared pure helper, excluding failed entries and the existing Golden fallback duplicate. Every working alternate appears once per cycle. If the new shuffle selects the still-mounted outgoing image, explicitly decode that existing node instead of waiting for another load event. Mount only active, outgoing during fade, and one pending candidate. Do not retain all decoded image elements or request the whole roster. The browser may retain its own image cache.

Only start a lookahead after the primary loads, rotation preferences allow it, and the hero is onscreen in a visible document. Hover and focus pause advancement but allow the one pending lookahead. Hidden/offscreen states pause advancement, new requests and candidate timeouts. A failed/decode-rejected or 10-second timed-out candidate is skipped, with a 2-second cooldown before the next attempt. Timeouts restart their load budget on visibility resume. Guard decode completions against stale or disconnected DOM nodes. Preference changes immediately restore primary and remove alternate layers.

Keep the existing first-paint preload and high-priority primary photo so extra photos do not compete with the first image. All marketing and booking content stays outside rotating layers. Tests cover first render, complete shuffle permutations and independent visits, deterministic full-cycle traversal, bounded requests and layers, two-second timing, 600ms fade, no controls, unchanged booking actions, automatic gates, image failure and recovery, preferences and primary Retry in an isolated local browser without database writes or external submissions.
