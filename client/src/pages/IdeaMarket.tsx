import { ArrowRight, Check, Filter, HandCoins, Lightbulb, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import AppShell from "../components/AppShell";
import { acquireIdea, listMarketIdeas, loadAcquiredIdeaIds, MarketIdea } from "../services/marketplace";

type MarketNotice = { kind: "success" | "error"; message: string };

function MarketCard({
  idea,
  acquired,
  onAcquire,
}: {
  idea: MarketIdea;
  acquired: boolean;
  onAcquire: (id: string) => void;
}) {
  return (
    <article className="market-card">
      <div className="market-card-top">
        <span className="market-orbit"><Lightbulb size={17} /></span>
        <div><p className="eyebrow">{idea.domain} · {idea.updated}</p><h2>{idea.title}</h2></div>
        <span className="market-stage">{idea.stage}</span>
      </div>
      <p className="market-summary">{idea.summary}</p>
      <div className="market-tags">{idea.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div>
      <div className="market-card-bottom">
        <div><span className="market-owner">Signal by {idea.owner}</span><strong>{idea.ask}</strong><small>asking point · {idea.signal}</small></div>
        <button
          className={`button ${acquired ? "button-acquired" : "button-primary"}`}
          onClick={() => onAcquire(idea.id)}
          disabled={acquired}
        >
          {acquired ? <><Check size={15} /> In your orbit</> : <><HandCoins size={15} /> Acquire idea</>}
        </button>
      </div>
    </article>
  );
}

export default function IdeaMarket() {
  const [query, setQuery] = useState("");
  const [acquired, setAcquired] = useState<string[]>(() => loadAcquiredIdeaIds());
  const [notice, setNotice] = useState<MarketNotice | null>(null);
  const ideas = useMemo(
    () => listMarketIdeas().filter((idea) =>
      `${idea.title} ${idea.summary} ${idea.domain} ${idea.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase()),
    ),
    [query],
  );

  const handleAcquire = (id: string) => {
    const result = acquireIdea(id);
    if (!result.ok) {
      setNotice({
        kind: "error",
        message: "The idea wasn't saved. Browser storage may be full or unavailable; free up space and try again.",
      });
      return;
    }

    setAcquired(result.acquiredIds);
    setNotice({
      kind: "success",
      message: "The signal is saved locally. Connect a payment backend before treating this as a real purchase.",
    });
  };

  return (
    <AppShell>
      <div className="market-page">
        <header className="market-header">
          <div>
            <p className="eyebrow"><span className="signal-dot" /> Community / idea market</p>
            <h1>Ideas looking<br /><em>for a builder.</em></h1>
            <p>Each card is an early signal from an ideator. Read the tension, follow the context, and decide what you want to bring into your orbit.</p>
          </div>
          <div className="market-header-actions">
            <Link href="/mode-select" className="text-link">Change path <ArrowRight size={14} /></Link>
            <Link href="/ideas/new?mode=market" className="button button-quiet"><Sparkles size={15} /> Share a signal</Link>
          </div>
        </header>
        <p className="market-local-note" role="note">Your posts are saved in this browser for the demo. Backend community publishing, idea/patent screening, and real sale payments are not connected.</p>
        <div className="market-toolbar">
          <label className="market-search">
            <Search size={15} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search ideas, domains, or tags"
              aria-label="Search idea market"
            />
          </label>
          <button className="market-filter"><Filter size={14} /> Latest signals</button>
        </div>
        {notice && (
          <div className={`market-notice ${notice.kind}`} role={notice.kind === "error" ? "alert" : "status"} aria-live="polite">
            {notice.kind === "success" ? <Check size={15} /> : <span aria-hidden="true">!</span>}
            {notice.message}
          </div>
        )}
        <section className="market-feed" aria-label="Ideas available to acquire">
          {ideas.length ? (
            ideas.map((idea) => (
              <MarketCard key={idea.id} idea={idea} acquired={acquired.includes(idea.id)} onAcquire={handleAcquire} />
            ))
          ) : (
            <div className="market-empty">
              <Lightbulb size={25} />
              <h2>No nearby signal yet.</h2>
              <p>Try another search or return to the requirement room to shape something new.</p>
              <Link href="/requirements/chat" className="text-link">Enter the room <ArrowRight size={15} /></Link>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
