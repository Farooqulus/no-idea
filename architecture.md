# NO IDEA architecture and design

## Design movement

**Pixel observatory / editorial sci-fi**: the quiet editorial typography and restrained paper/amber palette of the existing NO IDEA field are expanded with a low-resolution cosmic interface language inspired by the supplied pixel-space reference.

## Core principles

1. **A thought is a moving signal.** Motion is slow, orbital, and purposeful rather than decorative.
2. **The system reveals pathways.** Role selection, seller discovery, and freelancer matching are expressed as portals and constellations.
3. **Human-scale clarity inside atmosphere.** Dark space, grain, and particles frame direct copy and accessible HTML controls.
4. **Progressive commitment.** Hover previews, role cards, chat questions, and acquire confirmations make the next commitment explicit.

## Color philosophy

The ink background keeps attention on the idea. Paper text provides editorial clarity; amber marks agency and the moment an idea becomes actionable; ice blue marks discovery and network signals; green marks a settled or accepted state.

## Layout paradigm

The landing page is a field rather than a centered marketing grid: copy anchors one side while an orbiting interactive universe occupies the other. Authenticated pages continue using the existing rail-and-canvas product shell. New market and elicitation screens use stacked signal cards and a conversation spine instead of generic statistics.

## Signature elements

- Orbit lines and clickable planets for role/action navigation.
- Pixel-particle glyphs that change shape around social links.
- Mono labels, signal dots, and brief status language that make the interface feel instrumented.

## Interaction and animation

Pointer position gently tilts the universe. Planet hover increases emissive glow and reveals an adjacent label; click transitions into the corresponding flow. The page wrapper uses a short opacity/translate transition. The particle footer continuously relaxes toward a shape target and returns to a swirl when the pointer leaves. All motion stops or becomes near-static under `prefers-reduced-motion`.

## Typography system

Manrope carries body and interface copy. DM Mono carries telemetry labels. DM Serif Display provides the human/editorial emphasis for idea language.

## Brand essence

**NO IDEA is the quiet operating field for unfinished thoughts, helping ideators and builders move from signal to shared work.** Personality: observant, cinematic, constructive.

## Brand voice

Headlines are direct and slightly poetic: “Pick a direction for the signal.” CTA language is action-oriented but low-pressure: “Enter the requirement room” and “Acquire the idea.”

## Wordmark and signature color

The existing `◌ NO IDEA` wordmark remains the identity anchor. Ownable color: signal amber `#d7a262`, used sparingly for agency, live nodes, and active portals.

## Technical architecture

- React + Wouter remain the application and routing layer.
- Three.js + React Three Fiber + Drei provide the landing `IdeaUniverse` scene with a fallback node panel.
- Canvas 2D powers the footer particle field to keep the social glyph effect lightweight and resilient on mobile.
- `marketplace.ts` contains typed local mock data and acquisition persistence for future API replacement.
- Existing `ideas.ts`, `requirements.ts`, `similarity.ts`, `notifications.ts`, `requests.ts`, `agreements.ts`, and `rover.ts` remain unchanged and continue to own their local workflows.
- `PageTransition` is a presentation wrapper only; it does not own navigation or business state.
