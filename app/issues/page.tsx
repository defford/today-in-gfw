import type { Metadata } from "next";
import Link from "next/link";
import JournalNav from "@/components/JournalNav";
import { civicIssues, issueActionIsActive, issueDate, gfwLocalDate } from "@/lib/civic-issues";

export const metadata: Metadata = {
  title: "Issues we're following | Today in GFW",
  description: "Follow public decisions, proposals and developments affecting Grand Falls-Windsor, from first notice to documented outcome.",
  alternates: { canonical: "/issues" },
};
export const dynamic = "force-dynamic";

export default function CivicIssuesPage() {
  const today = gfwLocalDate();
  return <><JournalNav active="issues"/><main className="issue-page">
    <section className="issue-intro">
      <div className="wrap">
        
        <h1>Local <em>decisions.</em></h1>
        <p>See what's changing in our town, how it could affect you and where you can have a say.</p>
        
      </div>
    </section>
    <section className="issue-archive">
      <div className="wrap">
        
        <div className="issue-card-grid">
        {civicIssues.map(issue => <article className="issue-list-card" key={issue.slug}>
          <div className="issue-list-meta"><span>{issue.theme}</span><span>{issue.location}</span></div>
          <span className="issue-stage-label">{issue.status}</span>
          <h3><Link href={`/issues/${issue.slug}`}>{issue.title}</Link></h3>
          <p>{issue.summary}</p>

          {issueActionIsActive(issue,today) && issue.action &&
            <div className="issue-action-indicator"><strong>Have your say</strong><span>{issue.action.title} · through {issueDate(issue.action.until)}</span></div>}
          <div className="issue-list-footer"><span>Checked {issueDate(issue.lastChecked)}</span><Link href={`/issues/${issue.slug}`}>Read more ↗</Link></div>
        </article>)}
        </div>
      </div>
    </section>
    <section className="issue-method"><div className="wrap resident-inline"><Link href="/knowledge">Explore housing, jobs and community life ↗</Link><Link href="/faq#events">How we report local decisions</Link></div></section>
  </main></>;
}
