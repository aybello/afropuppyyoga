# APY website architecture

This existing application uses Vite and React with TypeScript, shared source modules, Express and tRPC, and a managed database. Keep the existing dependency versions, route structure, rendering and deployment unchanged. Project source is in client/, server/ and shared/. Existing brand decisions are documented in brand-spec.md.

## Homepage hero photo rotation

Mode: extension. Brand fidelity 10, restrained motion 2, unchanged page density and layout. Preserve the current Fraunces/Plus Jakarta Sans typography, ivory/espresso/pink palette, pill booking actions, and arched portrait area. No new animation dependency.

Keep the current hero image recovery reducer and initial HTML shell unchanged. Add a small React component that layers two deferred authentic guest portraits over that first image. Use a 600ms opacity transition and a 5-second dwell. Additional images use low fetch priority, only mount after the first image has loaded, and cannot become active until their load/decode succeeds. Rotation and image failure state are local to the component. Browser visibility, intersection, hover, focus, reduced-motion and save-data signals gate advancement. A visible pause/resume button provides visitor control.

Keep the existing first-paint preload and high-priority primary photo so the extra photos do not compete with the first image. All marketing and booking content stays outside the rotating layers. Tests cover rendered initial behavior and actual rotation interactions in an isolated local browser without database writes or external submissions.
