import { ArrowDown, ArrowUpRight, Menu, Pause, Play, Radio, ScanLine, X } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import ParticleSocialFooter from "../components/ParticleSocialFooter";

const PixelSpaceScene3D = lazy(() => import("../components/PixelSpaceScene3D"));

const chapters = [
  ["01", "CAPTURE", "Turn the first thought into a signal."],
  ["02", "DECODE", "Rover asks the questions underneath it."],
  ["03", "MATCH", "Find a builder orbiting the same problem."],
  ["04", "LAUNCH", "Move from signal to something real."],
];

export default function Home() {
  const [, navigate] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [motionPaused, setMotionPaused] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setMotionPaused(preference.matches);
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const closeMobileMenuAndRestoreFocus = () => {
    if (!menuOpen) return;
    setMenuOpen(false);
    menuToggleRef.current?.focus();
  };

  return (
    <div className={`pixel-site-shell ${motionPaused ? "motion-paused" : ""}`}>
      <a className="pixel-skip-link" href="#main-content">Skip to main content</a>
      <header className={`pixel-nav ${scrolled ? "is-scrolled" : ""}`}>
        <Link href="/" className="pixel-wordmark" aria-label="NO IDEA home">
          <span className="pixel-wordmark-mark">✦</span>
          <span>NO IDEA</span>
          <small>FIELD_01</small>
        </Link>
        <nav id="pixel-primary-navigation" className={menuOpen ? "pixel-nav-links open" : "pixel-nav-links"} aria-label="Primary navigation">
          <a href="#signal" onClick={closeMobileMenuAndRestoreFocus}>Signal</a>
          <a href="#protocol" onClick={closeMobileMenuAndRestoreFocus}>Protocol</a>
          <a href="#routes" onClick={closeMobileMenuAndRestoreFocus}>Routes</a>
          <Link href="/login" className="pixel-nav-login">ENTER FIELD <ArrowUpRight size={14} /></Link>
        </nav>
        <button className="pixel-motion-toggle" onClick={() => setMotionPaused((paused) => !paused)} aria-label={motionPaused ? "Resume decorative motion" : "Pause decorative motion"} aria-pressed={motionPaused}>
          {motionPaused ? <Play size={14} /> : <Pause size={14} />}<span>{motionPaused ? "RESUME" : "PAUSE"}</span>
        </button>
        <button ref={menuToggleRef} className="pixel-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="pixel-primary-navigation">
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      <main id="main-content">
      <section id="signal" className="pixel-hero">
        <div className="pixel-star-layer" aria-hidden="true" />
        <div className="pixel-hero-copy">
          <p className="pixel-kicker"><span className="pixel-live-dot" /> INCOMING SIGNAL / 001</p>
          <h1>NO IDEA -<br /><span>IDEA TO</span><br />REALITY</h1>
          <p className="pixel-hero-lede">NO IDEA catches the thought before it has a name, gives it shape, and puts it in orbit with the people who can build it.</p>
          <div className="pixel-hero-actions">
            <Link href="/login?role=ideator" className="pixel-button pixel-button-cyan">TRANSMIT AN IDEA <ArrowUpRight size={15} /></Link>
            <Link href="/login?role=developer" className="pixel-button pixel-button-ghost">I BUILD SIGNALS <ArrowUpRight size={15} /></Link>
          </div>
          <div className="pixel-readout"><span>LAT 19.0760</span><span>LONG 72.8777</span><span>ROVER LINKED</span></div>
        </div>
        <div className="pixel-hero-art">
          <div className="pixel-art-frame">
            <div className="pixel-scene pixel-scene-hero" aria-hidden="true">
              <Suspense fallback={<div className="pixel-scene-fallback" />}><PixelSpaceScene3D variant="hero" paused={motionPaused} /></Suspense>
            </div>
          </div>
          <div className="pixel-art-label label-top-right"><Radio size={13} /> SHIP / SIGNAL CARRIER</div>
          <div className="pixel-art-label label-bottom-left"><span className="pixel-live-dot" /> LIVE ORBITAL FIELD</div>
          <button className="pixel-art-hotspot hotspot-ship" onClick={() => navigate("/login?role=ideator")} aria-label="Enter as an ideator"><span>IDEATOR</span></button>
          <button className="pixel-art-hotspot hotspot-planet" onClick={() => navigate("/login?role=developer")} aria-label="Enter as a developer"><span>DEVELOPER</span></button>
        </div>
        <div className="pixel-hero-bottom"><span>NO IDEA / 2026</span><a href="#protocol">SCROLL TO DECODE <ArrowDown size={13} /></a><span>STATUS: OPEN</span></div>
      </section>

      <section id="protocol" className="pixel-protocol">
        <div className="pixel-section-head"><p className="pixel-kicker">THE SIGNAL PROTOCOL</p><h2>From static<br /><span>to orbit.</span></h2><p>Every meaningful build begins as a fragment. We make the fragment legible without taking the agency away from the person who saw it first.</p></div>
        <div className="pixel-protocol-art" role="img" aria-label="Animated 3D spiral galaxy with a glowing target core and incoming beam, labeled Target / Buildable Shape">
          <div className="pixel-scene pixel-scene-target" aria-hidden="true">
            <Suspense fallback={<div className="pixel-scene-fallback" />}><PixelSpaceScene3D variant="target" paused={motionPaused} /></Suspense>
          </div>
          <div className="pixel-crosshair" /><span className="pixel-coordinate">TARGET / BUILDABLE SHAPE</span>
        </div>
        <div className="pixel-chapter-list">{chapters.map(([num, title, desc], i) => <div className={`pixel-chapter ${i === 0 ? "active" : ""}`} key={num}><span>{num}</span><div className="pixel-chapter-line"><i style={{ width: `${30 + i * 19}%` }} /></div><div><b>{title}</b><p>{desc}</p></div><ScanLine size={15} /></div>)}</div>
      </section>

      <section id="routes" className="pixel-routes">
        <div className="pixel-routes-copy"><p className="pixel-kicker">CHOOSE YOUR ORBIT</p><h2>Two ways<br /><span>forward.</span></h2><p>Sell a signal to someone ready to build it, or enter the requirement room and find the right collaborator.</p></div>
        <div className="pixel-route-grid">
          <Link href="/login?role=ideator" className="pixel-route-card pixel-route-ideator">
            <div className="pixel-card-image" aria-hidden="true"><div className="pixel-scene"><Suspense fallback={<div className="pixel-scene-fallback" />}><PixelSpaceScene3D variant="planet" paused={motionPaused} /></Suspense></div></div>
            <span className="pixel-card-code">01 / IDEATOR</span><h3>Shape the<br /><em>unknown.</em></h3><p>Give the idea a requirement brief, find a freelancer, or publish it to the builder market.</p><span className="pixel-card-link">ENTER IDEATOR ORBIT <ArrowUpRight size={14} /></span>
          </Link>
          <Link href="/login?role=developer" className="pixel-route-card pixel-route-developer">
            <div className="pixel-card-image" aria-hidden="true"><div className="pixel-scene"><Suspense fallback={<div className="pixel-scene-fallback" />}><PixelSpaceScene3D variant="galaxy" paused={motionPaused} /></Suspense></div></div>
            <span className="pixel-card-code">02 / DEVELOPER</span><h3>Catch a<br /><em>signal.</em></h3><p>Browse early ideas, acquire a signal locally, and bring your own capabilities into orbit.</p><span className="pixel-card-link">ENTER BUILDER ORBIT <ArrowUpRight size={14} /></span>
          </Link>
        </div>
      </section>

      <ParticleSocialFooter paused={motionPaused} />
      </main>
      <footer className="pixel-footer"><Link href="/" className="pixel-wordmark"><span className="pixel-wordmark-mark">✦</span><span>NO IDEA</span></Link><span>MAKE THE FIRST MOVE.</span><span>STATUS: OPEN TO SIGNALS</span></footer>
    </div>
  );
}
