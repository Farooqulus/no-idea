import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useRequireAuth } from "../App";
import { appendRequirementChatMessage } from "../services/requirementBrief";

type ChatBridgeMessage = { type: "noidea-requirement-chat-message"; role: "user" | "assistant"; text: string };
type HandoffMessage = { type: "noidea-requirement-handoff" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isChatBridgeMessage(value: unknown): value is ChatBridgeMessage {
  if (!isRecord(value)) return false;
  return value.type === "noidea-requirement-chat-message"
    && (value.role === "user" || value.role === "assistant")
    && typeof value.text === "string"
    && value.text.trim().length > 0;
}

function isHandoffMessage(value: unknown): value is HandoffMessage {
  return isRecord(value) && value.type === "noidea-requirement-handoff";
}

export default function RequirementChat() {
  const ready = useRequireAuth();
  const chatbotFrame = useRef<HTMLIFrameElement>(null);
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!ready) return;

    const receiveChatMessage = (event: MessageEvent<unknown>) => {
      if (event.origin !== window.location.origin || event.source !== chatbotFrame.current?.contentWindow) return;
      if (isHandoffMessage(event.data)) {
        navigate("/requirements/summary");
        return;
      }
      if (!isChatBridgeMessage(event.data)) return;
      appendRequirementChatMessage(event.data.role, event.data.text);
    };

    window.addEventListener("message", receiveChatMessage);
    return () => window.removeEventListener("message", receiveChatMessage);
  }, [navigate, ready]);

  if (!ready) return <div className="loading-screen"><span className="signal-dot" /> Finding your field…</div>;

  return (
    <iframe
      ref={chatbotFrame}
      title="No Idea requirement elicitation chatbot"
      src="/noidea-requirement-chat.html"
      style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", border: 0, zIndex: 1000 }}
      allow="microphone"
    />
  );
}
