import heroStyles from "./resident-hero.module.css";
import EventCalendar from "@/components/EventCalendar";
import JournalNav from "@/components/JournalNav";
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

  <JournalNav/>
  <main id="home">
    <section className={heroStyles.hero} data-testid="resident-hero"><div className={heroStyles.layout}>
      <div className={heroStyles.copy}>
        <p className={heroStyles.date}>{fullToday} · Grand Falls-Windsor</p>
        <h1 className={heroStyles.title}>Our town.<br/><i>Our future.</i></h1>
        <p className={heroStyles.deck}>Find things to do, keep up with local decisions and help shape a more prosperous Grand Falls-Windsor.</p>
        <div className={heroStyles.actions} aria-label="What would you like to do?">
          <a className={`${heroStyles.action} ${heroStyles.primary}`} href="#events">Find things to do <span className={heroStyles.arrow} aria-hidden="true">↓</span></a>
          <a className={heroStyles.action} href="#stories">Catch up on local news <span className={heroStyles.arrow} aria-hidden="true">↓</span></a>
          <a className={heroStyles.action} href="/issues">See decisions affecting us <span className={heroStyles.arrow} aria-hidden="true">↗</span></a>
          <a className={heroStyles.action} href="/our-future">Get involved <span className={heroStyles.arrow} aria-hidden="true">↗</span></a>
        </div>
      </div>
      <figure className={heroStyles.figure}><img className={heroStyles.photo} src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Harmsworth_Hall_2.jpg/1280px-Harmsworth_Hall_2.jpg" alt="Harmsworth Hall, the brick town hall on High Street in Grand Falls-Windsor" width="1280" height="683" loading="eager"/><figcaption className={heroStyles.caption}>Harmsworth Hall · <a href="/credits">Photo credit</a></figcaption></figure>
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
      <div className="resident-inline"><a href="/issues">Follow local decisions ↗</a><a href="/knowledge">Our town in numbers & local research ↗</a></div>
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
