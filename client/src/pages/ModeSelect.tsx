import { ArrowRight, Bot, HandCoins, Lightbulb, Users, WandSparkles } from "lucide-react";
import { Link } from "wouter";
import AppShell from "../components/AppShell";

export default function ModeSelect() {
  const role = localStorage.getItem("noidea-role") || "ideator";
  const ideator = role !== "developer";

  return (
    <AppShell>
      <div className="mode-page">
        <p className="eyebrow"><span className="signal-dot" /> Coordinates confirmed · {ideator ? "ideator" : "developer"}</p>
        <h1>Pick a direction<br /><em>for the signal.</em></h1>
        <p className="mode-lede">{ideator ? "Share an idea publicly, or capture its requirements in the custom chat and continue toward a freelancer or partnership." : "Start with the ideas already looking for a builder, then follow the signal toward the people who can make it real."}</p>
        <div className="mode-grid">
          {ideator ? <>
            <Link href="/idea-market" className="mode-card mode-card-warm">
              <span className="mode-icon"><HandCoins size={21} /></span><span className="eyebrow">Idea seller</span>
              <h2>Put the idea<br /><em>in the open.</em></h2>
              <p>Write a short public signal, set an asking point, and let developers discover what is worth building.</p>
              <span className="mode-card-link">Explore the market <ArrowRight size={15} /></span>
            </Link>
            <Link href="/requirements/chat" className="mode-card mode-card-cool">
              <span className="mode-icon"><Bot size={21} /></span><span className="eyebrow">Requirement path</span>
              <h2>Shape the brief<br /><em>with your idea.</em></h2>
              <p>Use the custom requirement chat, export your saved conversation, then review developer matches or prepare an idea draft.</p>
              <span className="mode-card-link">Enter the requirement room <ArrowRight size={15} /></span>
            </Link>
          </> : <>
            <Link href="/idea-market" className="mode-card mode-card-warm">
              <span className="mode-icon"><Lightbulb size={21} /></span><span className="eyebrow">Builder field</span>
              <h2>Find an idea<br /><em>with a pulse.</em></h2>
              <p>Browse early signals with enough context to decide whether you want to acquire or collaborate.</p>
              <span className="mode-card-link">Browse idea signals <ArrowRight size={15} /></span>
            </Link>
            <Link href="/developers" className="mode-card mode-card-cool">
              <span className="mode-icon"><Users size={21} /></span><span className="eyebrow">People field</span>
              <h2>Meet the right<br /><em>constellation.</em></h2>
              <p>Explore skills, availability, and match signals across the NO IDEA developer network.</p>
              <span className="mode-card-link">Open developer discovery <ArrowRight size={15} /></span>
            </Link>
          </>}
        </div>
        <Link href="/dashboard" className="mode-skip"><WandSparkles size={14} /> Skip to the innovation pipeline</Link>
      </div>
    </AppShell>
  );
}
