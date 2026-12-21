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
  return ideas;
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
