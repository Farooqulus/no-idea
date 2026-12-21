export type MarketIdea = {
  id: string;
  title: string;
  summary: string;
  domain: string;
  stage: string;
  ask: string;
  signal: string;
  tags: string[];
  owner: string;
  updated: string;
};

export type AcquireIdeaResult =
  | { ok: true; acquiredIds: string[] }
  | { ok: false; error: "storage-unavailable" };

const ACQUIRED_KEY = "noidea-acquired-ideas";
const USER_MARKET_IDEAS_KEY = "noidea-user-market-ideas";

const ideas: MarketIdea[] = [
  {
    id: "market-repair-circles",
    title: "Neighborhood repair circles",
    summary: "A lightweight way for neighbors to share tools, skills, and time around the repairs that keep getting deferred.",
    domain: "Civic life",
    stage: "Requirement brief ready",
    ask: "₹48,000",
    signal: "Strong local utility",
    tags: ["community", "circular economy", "mobile"],
    owner: "A. Rahman",
    updated: "12m ago",
  },
  {
    id: "market-slow-learning",
    title: "Slow learning rooms",
    summary: "A calm study format for people who learn better through small cohorts, shared notes, and fewer notifications.",
    domain: "Education",
    stage: "Problem validated",
    ask: "₹72,000",
    signal: "High retention potential",
    tags: ["education", "focus", "cohorts"],
    owner: "N. Iyer",
    updated: "2h ago",
  },
  {
    id: "market-climate-pantry",
    title: "The climate pantry",
    summary: "Turn household food waste into a visible neighborhood signal and make the next meal easier to plan.",
    domain: "Climate",
    stage: "Early signal",
    ask: "₹35,000",
    signal: "Fresh category",
    tags: ["climate", "food", "behavior"],
    owner: "M. Joseph",
    updated: "Yesterday",
  },
];

export function listMarketIdeas(): MarketIdea[] {
  return [...loadUserMarketIdeas().reverse(), ...ideas];
}

function loadUserMarketIdeas(): MarketIdea[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(USER_MARKET_IDEAS_KEY) || "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is MarketIdea => Boolean(
      item && typeof item === "object"
      && typeof item.id === "string" && typeof item.title === "string"
      && typeof item.summary === "string" && typeof item.domain === "string"
      && typeof item.stage === "string" && typeof item.ask === "string"
      && typeof item.signal === "string" && Array.isArray(item.tags)
      && typeof item.owner === "string" && typeof item.updated === "string",
    ));
  } catch {
    return [];
  }
}

export function publishMarketIdea(draft: { title: string; description: string; problem: string; targetUsers: string; domain: string }): boolean {
  if (!draft.title.trim() || !draft.description.trim()) return false;
  const summary = [draft.description.trim(), draft.problem.trim() && `Tension: ${draft.problem.trim()}`, draft.targetUsers.trim() && `For: ${draft.targetUsers.trim()}`]
    .filter((part): part is string => typeof part === "string" && part.length > 0)
    .join(" ")
    .slice(0, 400);
  const tags = Array.from(new Set([draft.domain, ...draft.title.split(/\s+/).slice(0, 2)]
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => tag.length > 0))).slice(0, 3);
  const listing: MarketIdea = {
    id: `market-user-${Date.now()}`,
    title: draft.title.trim(),
    summary,
    domain: draft.domain.trim() || "Unspecified",
    stage: "Novelty screening pending",
    ask: "Price on request",
    signal: "Local demo listing · backend review pending",
    tags: tags.length ? tags : ["new idea"],
    owner: "You",
    updated: "Just now",
  };

  try {
    const next = [...loadUserMarketIdeas(), listing];
    localStorage.setItem(USER_MARKET_IDEAS_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function loadAcquiredIdeaIds(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(ACQUIRED_KEY) || "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function acquireIdea(id: string): AcquireIdeaResult {
  const next = Array.from(new Set([...loadAcquiredIdeaIds(), id]));
  try {
    localStorage.setItem(ACQUIRED_KEY, JSON.stringify(next));
    return { ok: true, acquiredIds: next };
  } catch {
    return { ok: false, error: "storage-unavailable" };
  }
}
