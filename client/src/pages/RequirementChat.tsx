import { ArrowLeft, ArrowRight, Check, CircleHelp, LoaderCircle, Send, Sparkles } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { Link } from "wouter";
import AppShell from "../components/AppShell";

type Prompt = { label: string; question: string; hint: string };
type Message = { from: "rover" | "you"; text: string };

const prompts: Prompt[] = [
  { label: "The signal", question: "What keeps returning to your mind?", hint: "A frustration, observation, or strange connection is enough." },
  { label: "The tension", question: "What feels broken, missing, or harder than it should be?", hint: "Rover will look for the problem underneath the first solution." },
  { label: "The people", question: "Who would feel the difference first?", hint: "Name a person, team, community, or context." },
  { label: "The outcome", question: "What should be different if this existed?", hint: "Describe the first useful change, not the complete product." },
  { label: "The constraints", question: "What must the first version respect?", hint: "Time, trust, access, budget, or a technical boundary all count." },
];

export default function RequirementChat() {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>([
    { from: "rover", text: "I’ll ask a few smaller questions. You can answer in fragments; I’ll hold the thread." },
  ]);
  const [complete, setComplete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveWarning, setSaveWarning] = useState("");
  const prompt = prompts[step];
  const brief = useMemo(
    () => ({
      signal: answers[0],
      tension: answers[1],
      people: answers[2],
      outcome: answers[3],
      constraints: answers[4],
    }),
    [answers],
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!answer.trim() || saving) return;

    const finalAnswer = answer.trim();
    const nextAnswers = [...answers, finalAnswer];
    setMessages((current) => [...current, { from: "you", text: finalAnswer }]);
    setAnswer("");

    if (step === prompts.length - 1) {
      setSaving(true);
      window.setTimeout(() => {
        try {
          localStorage.setItem(
            "noidea-requirement-brief",
            JSON.stringify({ ...brief, constraints: finalAnswer, generatedAt: new Date().toISOString() }),
          );
          setSaveWarning("");
        } catch {
          setSaveWarning(
            "Your brief is ready, but this browser couldn't save it. Copy the details below before leaving this page.",
          );
        } finally {
          setAnswers(nextAnswers);
          setComplete(true);
          setSaving(false);
        }
      }, 450);
      return;
    }

    setAnswers(nextAnswers);
    window.setTimeout(() => {
      setMessages((current) => [...current, { from: "rover", text: prompts[step + 1].question }]);
    }, 180);
    setStep((current) => current + 1);
  };

  if (complete) {
    return (
      <AppShell>
        <div className="brief-page pixel-brief-page">
          <p className="eyebrow"><span className="signal-dot" /> Requirement elicitation complete / SIGNAL LOCKED</p>
          <h1>The shape is<br /><em>visible now.</em></h1>
          <p className="brief-lede">This is a working brief, not a verdict. Use it to start a better conversation with the developers who can make the first version real.</p>
          {saveWarning && <p className="brief-lede" role="alert">{saveWarning}</p>}
          <section className="brief-card">
            <div className="brief-card-head">
              <span className="rover-mini"><Sparkles size={14} /></span>
              <div><p className="eyebrow">Rover synthesis / v0.1</p><h2>What we heard</h2></div>
              <Check className="brief-check" size={18} />
            </div>
            <dl>
              {Object.entries({
                signal: brief.signal,
                tension: brief.tension,
                people: brief.people,
                outcome: brief.outcome,
                constraints: brief.constraints,
              }).map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value || "Not yet defined"}</dd></div>
              ))}
            </dl>
          </section>
          <div className="brief-actions">
            <Link href="/developers" className="button button-primary">Find matching developers <ArrowRight size={16} /></Link>
            <Link href="/ideas/new" className="text-link">Save as a structured idea <ArrowRight size={15} /></Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="chat-page pixel-chat-page">
        <header className="chat-header">
          <Link href="/mode-select" className="back-link"><ArrowLeft size={15} /> Change path</Link>
          <div className="chat-status"><span className="context-pulse" /> Requirement room · {String(step + 1).padStart(2, "0")} / {String(prompts.length).padStart(2, "0")}</div>
        </header>
        <div className="chat-layout">
          <section className="chat-intro">
            <p className="eyebrow"><Sparkles size={13} /> Rover / requirement elicitation</p>
            <h1>Let’s find the<br /><em>buildable shape.</em></h1>
            <p>Before you look for a freelancer, give the idea enough context to be understood by another person.</p>
            <div className="chat-rail">
              {prompts.map((item, index) => (
                <div key={item.label} className={index === step ? "active" : index < step ? "done" : ""}>
                  <span>{index < step ? <Check size={12} /> : String(index + 1).padStart(2, "0")}</span>
                  <div><b>{item.label}</b><small>{index < step ? "Captured" : index === step ? "Listening" : "Upcoming"}</small></div>
                </div>
              ))}
            </div>
          </section>
          <section className="chat-room" aria-live="polite">
            <div className="chat-messages">
              {messages.map((message, index) => (
                <div key={`${message.from}-${index}`} className={`chat-message ${message.from}`}>
                  <span className="chat-avatar">{message.from === "rover" ? "✦" : "you"}</span>
                  <p>{message.text}</p>
                </div>
              ))}
              <div className="chat-question">
                <span className="eyebrow">{prompt.label}</span>
                <h2>{prompt.question}</h2>
                <p>{prompt.hint}</p>
              </div>
            </div>
            <form className="chat-composer" onSubmit={submit}>
              <textarea
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                placeholder="Write it as it is in your head…"
                rows={3}
                aria-label={prompt.question}
                autoFocus
              />
              <button className="button button-primary" type="submit" disabled={!answer.trim() || saving}>
                {saving ? <LoaderCircle className="spin" size={15} /> : <Send size={15} />}
                {saving ? "Generating…" : step === prompts.length - 1 ? "Generate brief" : "Continue"}
              </button>
              <div className="chat-helper"><CircleHelp size={13} /> You can always revise the brief later.</div>
            </form>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
