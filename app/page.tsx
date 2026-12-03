import EventCalendar from "@/components/EventCalendar";
import MobileMenu from "@/components/MobileMenu";
import Stories from "@/components/Stories";
import CivicActions from "@/components/CivicActions";
import { submissionsOpen } from "@/lib/community-server";
import storiesData from "@/data/stories.json";
import eventsData from "@/data/events.json";

// Server-render the local calendar date to avoid client/server hydration differences.
export const dynamic = "force-dynamic";
function gfwToday() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/St_Johns", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const p = Object.fromEntries(parts.map(item => [item.type, item.value]));
  return `${p.year}-${p.month}-${p.day}`;
}
export default function Page() {
  const today = gfwToday();
  const open = submissionsOpen();
  const fullToday = new Intl.DateTimeFormat("en-CA", {timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric"}).format(new Date(`${today}T12:00:00Z`));
  return <>

  <header className="header"><div className="wrap nav">
    <a className="brand" href="/" aria-label="Today in GFW home"><img className="brand-emblem" src="/assets/river-mark.svg" alt="" width="42" height="42"/><span className="brand-lockup"><span className="brand-word">TODAY <em>IN</em> GFW<span className="brand-period">.</span></span><span className="brand-subline">OUR TOWN · OUR FUTURE</span></span></a>
    <nav className="nav-links" aria-label="Main navigation"><a href="#events">What's on</a><a href="#stories">Local news</a><a href="/issues">Local decisions</a><a href="/our-future">Get involved</a><a href="/faq">FAQ</a></nav>
    <MobileMenu />
  </div></header>
  <main id="home">
    <section className="hero resident-hero"><div className="wrap hero-layout">
      <div className="hero-main">
        <p className="hero-label">{fullToday} · GRAND FALLS-WINDSOR</p>
        <h1>Our town.<br/><i>Our future.</i></h1>
        <p className="hero-deck">Find things to do, keep up with local decisions and help shape a more prosperous Grand Falls-Windsor.</p>
        <div className="resident-quicklinks" aria-label="What would you like to do?">
          <a className="btn btn-cream" href="#events">Find things to do <span aria-hidden="true">↓</span></a>
          <a className="hero-text-link" href="#stories">Catch up on local news <span aria-hidden="true">↓</span></a>
          <a className="hero-text-link" href="/issues">See decisions affecting us <span aria-hidden="true">↗</span></a>
          <a className="hero-text-link" href="/our-future">Get involved <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      <figure className="resident-landmark"><img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Harmsworth_Hall_2.jpg/1280px-Harmsworth_Hall_2.jpg" alt="Harmsworth Hall, the brick town hall on High Street in Grand Falls-Windsor" width="1280" height="683" loading="eager"/><figcaption>Harmsworth Hall · <a href="/credits">Photo credit</a></figcaption></figure>
    </div></section>
    <CivicActions stories={storiesData.stories} today={today} />
    <section id="events" className="section events-section resident-section"><div className="wrap">
      <div className="section-title-row event-heading"><h2>What's <em>on.</em></h2></div>
      <EventCalendar events={eventsData.events.filter((event) => event.town === "Grand Falls-Windsor")} asOf={eventsData.asOf} today={today} />
      <div className="resident-inline"><a href="https://www.facebook.com/groups/1465414595688357/" target="_blank" rel="noopener noreferrer">Share an event ↗</a><a href="/faq#events">About event listings</a></div>
    </div></section>
    <section id="stories" className="section stories-section resident-section"><div className="wrap">
      <div className="section-title-row"><h2>Local <em>news.</em></h2></div>
      <Stories stories={storiesData.stories.filter((story) => !("expiresOn" in story) || String(story.expiresOn) >= today)} />
      <div className="resident-inline"><a href="/issues">Follow local decisions ↗</a><a href="/knowledge">Explore what matters to our town ↗</a></div>
    </div></section>
    <section className="movement-home resident-initiative" id="community"><div className="wrap">
      <h2>Have a say in our future.</h2><p>What makes you proud to call Grand Falls-Windsor home?</p>
      <p>{open ? "Share your perspective in a few sentences." : "Our first community conversation is coming soon."}</p>
      <a className="btn btn-outline" href="/our-future#contribute">{open ? "Share your perspective" : "Learn more"} ↗</a>
    </div></section>
  </main>
  <footer className="footer" id="about"><div className="wrap footer-inner"><div className="footer-brand"><img src="/assets/river-mark.svg" alt="" width="40" height="40"/><div>TODAY <em>IN</em> GFW<span>.</span><small>For the place we call home.</small></div></div><div className="footer-links"><a href="/faq">About & FAQ</a><a href="/participation-privacy">Privacy</a><a href="/charter">Our values</a><a href="/bigger-picture">The Bigger Picture</a><a href="/credits">Credits</a><a href="mailto:hello@todayingfw.ca">Contact</a></div><div className="footer-end">Independent community initiative<br/><span>Not affiliated with the Town of Grand Falls-Windsor.</span></div></div></footer>
  </>;
}
