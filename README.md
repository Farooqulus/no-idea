# NO IDEA

NO IDEA is a progressive innovation workspace for moving from an unfinished thought to a collaborative, potentially buildable project. The current frontend prototype supports idea capture, contextual Rover guidance, developer discovery, collaboration requests, agreements, notifications, and shared workspaces.

> Every breakthrough starts as an idea. NO IDEA helps users give that idea enough structure, context, and collaboration to move forward.

## Current implementation

The application is a React and TypeScript frontend running on Vite. It uses Wouter for client-side routing, Tailwind CSS and project-specific CSS tokens for styling, Lucide for icons, and browser storage for mock persistence. The project is integration-ready, but the current services use local mock data rather than a production backend.

The implemented experience includes the following progression:

```text
Landing
  → Authentication
  → Dashboard
  → Idea creation
  → Developer discovery
  → Collaboration request
  → Agreement
  → Shared workspace
```

The workspace then exposes project requirements, team context, messages, tasks, files, agreement details, and progress.

## Getting started

### Requirements

Use Node.js 22 or a compatible modern Node.js release. The repository uses `pnpm` for dependency management.

### Install dependencies

```bash
pnpm install
```

### Run the development server

```bash
pnpm dev
```

The Vite development server is configured to listen on the host interface. Open the URL printed by Vite in a browser.

### Validate the project

Run the TypeScript check and production build before submitting changes:

```bash
pnpm check
pnpm build
```

The build creates the static frontend output and bundles the existing server entrypoint. Frontend feature work should remain inside `client/`; the `server/` directory is a compatibility entrypoint and is not part of the product feature layer.

## Agreement and collaboration workflow

The agreement flow prevents users from entering a shared workspace before the collaboration relationship and initial scope are clear. It is deliberately presented as a product workflow rather than as a legal attestation. The interface does not make legal-validity claims.

### 1. Collaboration request

A user begins from a developer profile and selects **Request collaboration**. The request service records the selected developer and moves the request to `pending`.

The profile displays the request state directly. A pending request shows **Cancel request**, allowing the sender to withdraw it. A cancelled request can be sent again.

The supported request states are:

| State | Meaning | Available user action |
| --- | --- | --- |
| `idle` | No active request exists for the developer. | Send a request. |
| `pending` | The request is awaiting a response. | Cancel the request. |
| `accepted` | The developer accepted the collaboration invitation. | Review the agreement. |
| `rejected` | The developer declined the request. | Revise the idea or send a new request. |
| `cancelled` | The sender withdrew the request. | Send the request again. |

The current prototype exposes response controls in the agreement entry point so both sides of the workflow can be previewed without a backend. In a production integration, those response actions would be performed by the invited collaborator through an authenticated request inbox.

### 2. Request response

The Agreements page checks the collaboration request before showing agreement terms.

If no request exists, the page directs the user back to developer discovery. If the request is pending, the page presents a response preview with **Accept request** and **Reject request** actions. If the request is rejected, the workspace remains closed and the user can return to discovery. Only an accepted request can proceed to agreement terms.

### 3. Agreement steps

After the request is accepted, the agreement uses three progressive steps:

1. **Understand** explains that the relationship is a collaboration rather than a handoff. It identifies the ideator and collaborating developer.
2. **Scope** defines the project, the first commitment, and what remains open for later discussion.
3. **Confirm** presents the participants, terms version, and status. The user must explicitly acknowledge the scope before saving the agreement.

The save action supports loading and error feedback. A successful save persists the accepted state and unlocks workspace access.

### 4. Workspace gate

The shared workspace checks the agreement state before rendering its content. Users without an accepted agreement see an access-paused screen with a direct route to the agreement workflow. Users with an accepted agreement can enter the workspace.

This client-side gate is a user-experience control only. A future backend must enforce authorization independently and must not treat the browser state as a security boundary.

## Shared workspace

The workspace is organized around the project rather than generic dashboard statistics. Its tabs are:

| Tab | Purpose |
| --- | --- |
| Overview | Current milestone, task completion, next action, project pulse, and latest conversation. |
| Requirements | Approved and open requirements, owners, statuses, and related idea signals. |
| Team | Collaborator identity, role, project involvement, and presence. |
| Messages | Project communication with message timestamps and a composer. |
| Tasks | Execution tasks with ownership, due dates, priority, and completion state. |
| Files | Shared file metadata and file entry points. |
| Agreement | Accepted terms, participants, scope, and terms version. |
| Progress | MVP milestone progression from idea through understanding, structure, and build. |

The current task model supports completion toggling. The UI is structured so richer states such as `TODO`, `IN PROGRESS`, `REVIEW`, and `DONE` can be added without changing the workspace layout.

## Dedicated services

The service layer keeps UI components independent from backend implementation details. Each service exposes typed functions that can later be replaced with API calls without requiring a major page rewrite.

### Requirements service

**File:** `client/src/services/requirements.ts`

The requirements service owns the requirement model and persistence behavior. It provides:

- `getRequirements()` for loading project requirements.
- `saveRequirement(requirement)` for creating or replacing a requirement.
- `updateRequirementStatus(id, status)` for changing a requirement status.
- `validateRequirementTitle(title)` for basic client-side validation.

Requirements use the `Approved`, `In review`, and `Open` status values. The workspace Requirements tab renders loading, empty, and populated states, and displays the source and owner for each requirement.

The service currently reads and writes `localStorage` under the `noidea-requirements` key. A backend implementation can preserve the same interface while replacing that storage layer with authenticated API calls.

### Similarity service

**File:** `client/src/services/similarity.ts`

The similarity service exposes model-agnostic related-idea results through `getSimilarIdeas(ideaId?)`. The UI receives a list of `SimilarIdea` records containing an identifier, title, insight, domain, and similarity value.

The frontend does not calculate embeddings, cosine similarity, or vector search. Those operations belong to a future backend or model service. The Requirements tab presents related ideas as informative signals, not as rejection criteria.

### Notifications service

**File:** `client/src/services/notifications.ts`

The notifications service provides:

- `getNotifications()` for loading notification records.
- `markNotificationRead(id)` for updating one notification.
- `markAllNotificationsRead()` for clearing unread state.
- `getUnreadNotificationCount()` for badge and navigation integrations.

Notifications have a typed kind, title, detail, timestamp label, and `read` state. The Notifications page supports loading, empty, unread, read, and mark-all-read states.

The prototype persists notification state under `noidea-notifications`. A production service can replace this with a notification API or a real-time subscription while retaining the same UI contract.

### Rover service

**File:** `client/src/services/rover.ts`

Rover is designed as a replaceable contextual intelligence interface rather than a generic chatbot. The service defines:

- `RoverContext` for page, stage, idea, and requirement context.
- `RoverReply` for a response, next action, and optional related signal.
- `askRover(context, message)` for contextual question handling.
- `getRoverSuggestions(context)` for context-sensitive prompts.

`RoverPanel` calls the service asynchronously and renders loading and response states. Suggestions change depending on whether the user has an active idea. A response may identify a tension, recommend a next action, or surface a related signal.

The current implementation uses deterministic mock responses. Future integrations can route `askRover` to an LLM or orchestration service without embedding model-specific code in the component.

## Other service abstractions

The project also includes the following existing service modules:

- `client/src/services/ideas.ts` manages idea drafts, validation, saving, and the saved idea record.
- `client/src/services/collaboration.ts` provides developer profiles, workspace tasks, files, and messages.
- `client/src/services/requests.ts` manages collaboration request states.
- `client/src/services/agreements.ts` manages agreement state and acceptance.

These modules are intentionally lightweight. They provide the contracts needed by the current prototype and can be migrated to API-backed implementations later.

## Routes

The primary routes are defined in `client/src/App.tsx`:

| Route | Page |
| --- | --- |
| `/` | Public landing page. |
| `/login` | Mock authentication flow. |
| `/dashboard` | Innovation pipeline and current project overview. |
| `/ideas` | My Ideas library. |
| `/ideas/new` | Progressive idea creation flow. |
| `/developers` | Developer discovery with search, filters, and sorting. |
| `/developers/:id` | Developer profile and collaboration request actions. |
| `/agreements` | Request response and agreement workflow. |
| `/workspaces` | Agreement-gated shared workspace. |
| `/notifications` | Notification list and read-state management. |
| `/rover` | Contextual Rover workspace. |

Several secondary navigation routes remain presentation placeholders and can be connected to service-backed pages as the product expands.

## Local mock persistence

The prototype uses browser `localStorage` so the main workflows can be demonstrated without a backend. Relevant keys include:

| Key | Data |
| --- | --- |
| `noidea-session` | Mock authenticated session. |
| `noidea-draft` | In-progress idea draft. |
| `noidea-ideas` | Saved idea record. |
| `noidea-collaboration-request` | Current collaboration request state. |
| `noidea-agreement` | Agreement state and acceptance metadata. |
| `noidea-requirements` | Workspace requirements. |
| `noidea-notifications` | Notification records and read state. |
| `noidea-workspace-tasks` | Workspace tasks and completion state. |

This persistence is suitable for demos and local development only. It is not a replacement for server-side authentication, authorization, validation, or durable project storage.

## Backend integration plan

The current service interfaces are designed to support an eventual API client. A production integration should centralize the following concerns rather than scattering `fetch` calls across components:

- API base URL and environment configuration.
- Authentication headers and expired-session handling.
- JSON parsing and consistent response errors.
- Request timeout and retry policy.
- Server-side validation and authorization.
- Real-time updates for collaboration requests, notifications, messages, and presence.

The frontend should remain model-agnostic for Rover, semantic similarity, requirement extraction, and developer recommendations. Backend services can implement embeddings, vector search, language models, or other systems behind the existing service interfaces.

## Security considerations

The browser is not a security authority. Client-side agreement gates and request states exist to guide the interface, but the backend must validate the current user, project membership, agreement status, and authorization for every protected operation.

Do not commit API keys, access tokens, or other secrets. Do not place credentials in `localStorage` in a production authentication design. Uploaded files require client-side type and size checks for usability, but the backend must perform authoritative validation and storage controls.

## Project structure

```text
client/
  src/
    components/       Shared UI and Rover panel
    contexts/         Theme and application contexts
    pages/            Route-level screens
    services/         Typed mock and integration-ready service contracts
    hooks/            Reusable React hooks
    lib/              Shared utilities
    App.tsx           Application routes
    index.css         Design tokens and application styling
  public/             Small public configuration files only
server/               Static compatibility server entrypoint
shared/               Shared compatibility constants
```

## Design and accessibility principles

NO IDEA uses a dark editorial interface with restrained amber, green, and ice accents. Typography, spacing, borders, motion, and focus states are defined in the application stylesheet rather than duplicated per page.

Core content is rendered as semantic HTML and remains available without WebGL or other experimental visual systems. Interactive controls use visible focus behavior, readable labels, keyboard-reachable buttons, and responsive layouts. Future animated or 3D surfaces should respect reduced-motion preferences and provide an equivalent non-WebGL interface.

## Limitations of the current prototype

The current implementation is a frontend prototype. It does not provide production authentication, server-side authorization, durable multi-user collaboration, real-time messaging, real file uploads, backend semantic search, or production AI responses. The service modules establish the boundaries needed for those integrations, but the current data remains local and mock-driven.

## References

[1]: https://react.dev/ "React documentation"
[2]: https://www.typescriptlang.org/docs/ "TypeScript documentation"
[3]: https://vite.dev/guide/ "Vite guide"
[4]: https://tailwindcss.com/docs "Tailwind CSS documentation"
[5]: https://github.com/molefrog/wouter "Wouter repository"
