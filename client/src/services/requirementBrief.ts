import type { Developer } from "./collaboration";
import type { IdeaDraft } from "./ideas";

export const REQUIREMENT_BRIEF_KEY = "noidea-requirement-brief";
export type RequirementChatRole = "user" | "assistant";
export type RequirementChatMessage = { role: RequirementChatRole; text: string; createdAt: string };
export type RequirementBrief = {
  signal: string;
  tension: string;
  people: string;
  outcome: string;
  constraints: string;
  conversation: RequirementChatMessage[];
  source?: string;
  generatedAt?: string;
};

const emptyBrief = (): RequirementBrief => ({
  signal: "",
  tension: "",
  people: "",
  outcome: "",
  constraints: "",
  conversation: [],
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isChatMessage(value: unknown): value is RequirementChatMessage {
  if (!isRecord(value)) return false;
  return (value.role === "user" || value.role === "assistant")
    && typeof value.text === "string"
    && value.text.trim().length > 0
    && typeof value.createdAt === "string";
}

function readStoredObject(): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(REQUIREMENT_BRIEF_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return isRecord(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function normalizeBrief(value: Record<string, unknown>): RequirementBrief {
  const brief = emptyBrief();
  for (const field of ["signal", "tension", "people", "outcome", "constraints"] as const) {
    if (typeof value[field] === "string") brief[field] = value[field] as string;
  }
  brief.conversation = Array.isArray(value.conversation) ? value.conversation.filter(isChatMessage) : [];
  if (typeof value.source === "string") brief.source = value.source;
  if (typeof value.generatedAt === "string") brief.generatedAt = value.generatedAt;
  return brief;
}

export function loadRequirementBrief(): RequirementBrief | null {
  const brief = normalizeBrief(readStoredObject());
  const hasContent = [brief.signal, brief.tension, brief.people, brief.outcome, brief.constraints]
    .some((value) => value.trim().length > 0)
    || brief.conversation.some((message) => message.role === "user");
  return hasContent ? brief : null;
}

export function appendRequirementChatMessage(role: RequirementChatRole, text: string): RequirementBrief | null {
  const cleanText = text.trim();
  if (!cleanText) return loadRequirementBrief();

  const previous = normalizeBrief(readStoredObject());
  const message: RequirementChatMessage = { role, text: cleanText, createdAt: new Date().toISOString() };
  const brief: RequirementBrief = {
    ...previous,
    signal: previous.signal.trim() || (role === "user" ? cleanText : ""),
    conversation: [...previous.conversation, message],
    source: "custom-chatbot",
    generatedAt: message.createdAt,
  };

  try {
    localStorage.setItem(REQUIREMENT_BRIEF_KEY, JSON.stringify(brief));
    return brief;
  } catch {
    return null;
  }
}

export function getRequirementContextText(brief: RequirementBrief): string {
  const values = [
    brief.signal,
    brief.tension,
    brief.people,
    brief.outcome,
    brief.constraints,
    ...brief.conversation.filter((message) => message.role === "user").map((message) => message.text),
  ].map((value) => value.trim()).filter((value) => value.length > 0);
  return Array.from(new Set(values)).join("\n");
}

const developerSkillAliases: Record<string, string[]> = {
  React: ["react"],
  TypeScript: ["typescript"],
  "Systems thinking": ["systems", "systems thinking"],
  Python: ["python"],
  "Data products": ["data", "analytics", "dataset"],
  Research: ["research", "interview", "user study"],
  "Next.js": ["next js", "nextjs"],
  "AI tooling": ["ai", "artificial intelligence", "machine learning", "chatbot", "llm"],
  "UX prototyping": ["ux", "prototype", "wireframe", "user experience"],
  "React Native": ["react native", "mobile app", "mobile", "android", "ios"],
  "Offline-first": ["offline", "low connectivity", "poor connection"],
  Product: ["product", "mvp", "requirements", "first version"],
};

function normalizeWords(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

export function getDeveloperBriefSkillMatches(developer: Developer, brief: RequirementBrief): string[] {
  const context = ` ${normalizeWords(getRequirementContextText(brief))} `;
  if (!context.trim()) return [];

  return developer.skills.filter((skill) => {
    const aliases = developerSkillAliases[skill] || [skill];
    return aliases.some((alias) => {
      const normalizedAlias = normalizeWords(alias);
      return normalizedAlias.length > 0 && context.includes(` ${normalizedAlias} `);
    });
  });
}

export function prefillIdeaDraft(draft: IdeaDraft, brief: RequirementBrief | null): IdeaDraft {
  if (!brief) return draft;

  const userNotes = brief.conversation
    .filter((message) => message.role === "user")
    .map((message) => message.text)
    .filter((text, index) => !(index === 0 && text === brief.signal));
  const details = [
    brief.signal && `Signal: ${brief.signal}`,
    brief.tension && `Tension: ${brief.tension}`,
    brief.people && `People: ${brief.people}`,
    brief.outcome && `Desired outcome: ${brief.outcome}`,
    brief.constraints && `Constraints: ${brief.constraints}`,
    userNotes.length > 0 && `Conversation notes:\n${userNotes.map((note) => `• ${note}`).join("\n")}`,
  ].filter((line): line is string => typeof line === "string" && line.length > 0);

  return {
    ...draft,
    description: draft.description.trim() ? draft.description : details.join("\n\n"),
    problem: draft.problem.trim() ? draft.problem : brief.tension,
    targetUsers: draft.targetUsers.trim() ? draft.targetUsers : brief.people,
  };
}
