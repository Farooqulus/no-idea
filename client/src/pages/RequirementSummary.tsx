import { ArrowLeft, ArrowRight, HandCoins, MessageSquare, Sparkles, Users, Handshake, Lightbulb } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import AppShell from "../components/AppShell";
import { loadRequirementBrief } from "../services/requirementBrief";

const summaryFields = [
  ["signal", "Starting signal"],
  ["tension", "Tension"],
  ["people", "People affected"],
  ["outcome", "Desired outcome"],
  ["constraints", "Constraints"],
] as const;

export default function RequirementSummary() {
  const [brief] = useState(() => loadRequirementBrief());
  const userMessages = brief?.conversation.filter((message) => message.role === "user") || [];
  const conversation = brief?.conversation || [];

  if (!brief) {
    return (
      <AppShell>
        <main className="requirement-summary-page">
          <Link href="/requirements/chat" className="back-link"><ArrowLeft size={15} /> Back to the conversation</Link>
          <div className="requirement-summary-empty">
            <span className="requirement-summary-icon"><MessageSquare size={19} /></span>
            <p className="eyebrow"><span className="signal-dot" /> Nothing saved yet</p>
            <h1>Start with a<br /><em>conversation.</em></h1>
            <p>Send at least one message in the requirement chatbot, then use its Export chat menu to carry your brief into the next steps.</p>
            <Link href="/requirements/chat" className="button button-primary">Open the chatbot <ArrowRight size={15} /></Link>
          </div>
        </main>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <main className="requirement-summary-page">
        <Link href="/requirements/chat" className="back-link"><ArrowLeft size={15} /> Back to the conversation</Link>
        <header className="requirement-summary-header">
          <p className="eyebrow"><span className="signal-dot" /> Requirement brief connected</p>
          <h1>Your starting<br /><em>signal, carried forward.</em></h1>
          <p>Your saved brief can now guide skill-based developer discovery and prefill a new idea draft. Only your messages are used as requirement context; placeholder chatbot replies stay in the transcript but are excluded from matching and prefill.</p>
        </header>

        <aside className="requirement-screening-note" aria-label="Novelty screening status">
          <p className="eyebrow"><Sparkles size={12} /> Novelty screening checkpoint</p>
          <p>This local prototype does not yet query the backend idea database or patent/open-source intelligence sources. No uniqueness result has been made; connect those services before treating an idea as screened.</p>
        </aside>

        <section className="requirement-summary-card" aria-label="Saved requirement fields">
          {summaryFields.map(([key, label]) => {
            const value = brief[key];
            if (!value.trim()) return null;
            return <div className="requirement-summary-field" key={key}><span>{label}</span><p>{value}</p></div>;
          })}
          {!summaryFields.some(([key]) => brief[key].trim()) && <p className="requirement-summary-muted">No structured answers have been filled yet. Your first user message and conversation are still available below.</p>}
          <div className="requirement-summary-meta"><MessageSquare size={13} /> {userMessages.length} user-authored {userMessages.length === 1 ? "message" : "messages"} saved</div>
        </section>

        {conversation.length > 0 && (
          <details className="requirement-transcript">
            <summary>Review conversation transcript ({conversation.length} messages)</summary>
            <ol>
              {conversation.map((message, index) => (
                <li key={`${message.createdAt}-${index}`} className={message.role === "user" ? "user" : "assistant"}>
                  <span>{message.role === "user" ? "You" : "Chatbot"}</span>
                  <p>{message.text}</p>
                </li>
              ))}
            </ol>
          </details>
        )}

        <section className="requirement-handoff-actions" aria-label="Choose the next idea outcome">
          <div><p className="eyebrow"><Sparkles size={12} /> Choose what comes next</p><p>Share the signal, find a builder, or continue shaping the idea. Your local saved brief remains available.</p></div>
          <div className="requirement-handoff-buttons">
            <Link href="/ideas/new?mode=market" className="button button-quiet"><HandCoins size={15} /> Post market signal <ArrowRight size={14} /></Link>
            <Link href="/developers?path=freelancer" className="button button-quiet"><Users size={15} /> Find a freelancer <ArrowRight size={14} /></Link>
            <Link href="/developers?path=partnership" className="button button-quiet"><Handshake size={15} /> Explore partnership <ArrowRight size={14} /></Link>
            <Link href="/ideas/new" className="button button-primary"><Lightbulb size={15} /> Start an idea draft <ArrowRight size={14} /></Link>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
