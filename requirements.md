# NO IDEA frontend update requirements

## Product direction

NO IDEA captures unfinished thoughts, turns them into requirement elicitation, compares them with nearby ideas and intelligence signals, and helps an ideator either sell the idea or find a developer/freelancer to build it.

## Entry and roles

- The public landing page must feel like an interactive space/pixel field rather than a static marketing page.
- Login must support two first-class roles: Ideator and Developer.
- An ideator must be able to choose between selling an idea and developing an idea with a freelancer.
- A developer must be able to discover ideas available for purchase and browse matching developers/collaborators.
- Existing authenticated routes, local persistence, agreement gating, and app shell remain intact.

## Idea seller path

- Show an authenticated idea-market feed with distinct idea cards and enough context for a developer to evaluate the opportunity.
- Include a clear purchase/acquire interaction with local confirmation state; do not imply a real payment has been processed.
- Keep the market data behind a typed service-shaped module so it can move to a backend later.

## Freelancer / requirement elicitation path

- Provide a conversational requirement-elicitation flow after ideator path selection.
- Ask progressive questions about the idea, problem, users, outcome, and constraints.
- Show a generated requirement brief and a next action leading to developer matching.
- Keep the existing progressive idea creation flow available and compatible with the new path.

## Immersive interaction

- Add a Three.js / React Three Fiber scene to the landing hero with orbiting planets representing Ideator, Developer, Rover, and Community.
- Planets respond to pointer hover and are keyboard reachable through accessible HTML hot-spots.
- Clicking a planet navigates to the corresponding route or role entry point.
- Add subtle page entry/exit motion while respecting `prefers-reduced-motion`.
- Add a particle footer whose particle field coalesces into different social glyph-like shapes on hover/focus for X, LinkedIn, and Medium.
- Provide a readable fallback if WebGL is unavailable or motion is reduced.

## Responsive and reliability

- Preserve the existing mobile navigation, responsive authenticated shell, touch-friendly controls, and keyboard focus styles.
- New cards and controls need hover, active, focus-visible, and disabled feedback.
- Route metadata must be served from `/manus-routes.json`.
- TypeScript and production builds must remain clean.

## Out of scope for this frontend pass

- Real authentication, payments, patent databases, external intelligence APIs, backend matching, or real social publishing.
- Existing local mock persistence remains the source of truth until backend services are connected.
