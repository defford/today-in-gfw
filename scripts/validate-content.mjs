/**
 * Read-only editorial data checks. These are structural guardrails, not a
 * substitute for verifying facts, sources, licenses or editorial judgment.
 */
import { readFileSync } from 'node:fs';

const load = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;
const isISODate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
const isSourceURL = (value) => {
  if (!nonempty(value)) return false;
  try { const u = new URL(value); return u.protocol === 'https:' && Boolean(u.hostname); } catch { return false; }
};
const unique = (values, label) => check(values.length === new Set(values).size, `${label} must be unique`);

const journal = load('data/perspectives.json');
const stories = load('data/stories.json');
const registry = load('data/events.json');
const venueMap = load('data/event-venue-map.json');
const civic = load('data/civic-issues.json');

check(Array.isArray(journal.posts), 'perspectives.posts must be an array');
const posts = Array.isArray(journal.posts) ? journal.posts : [];
unique(posts.map(p => p.slug), 'Journal slugs');
const slugs = new Set(posts.map(p => p.slug));
for (const p of posts) {
  const id = `Essay ${p.slug ?? '(missing slug)'}`;
  check(typeof p.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug), `${id}: invalid slug`);
  for (const key of ['title', 'dek', 'thesis', 'category']) check(nonempty(p[key]), `${id}: missing ${key}`);
  check(isISODate(p.date) && isISODate(p.updated), `${id}: invalid publication/update date`);
  if (isISODate(p.date) && isISODate(p.updated)) check(p.updated >= p.date, `${id}: update before publication`);
  check(Array.isArray(p.sections) && p.sections.length > 0, `${id}: no narrative sections`);
  for (const section of p.sections ?? []) {
    check(nonempty(section.heading), `${id}: missing section heading`);
    check(Array.isArray(section.body) && section.body.every(nonempty), `${id}: invalid section body`);
  }
  check(Array.isArray(p.sources) && p.sources.length >= 2, `${id}: fewer than two public sources`);
  for (const source of p.sources ?? []) check(nonempty(source.label) && isSourceURL(source.url), `${id}: invalid source attribution or URL`);
  for (const slug of p.related ?? []) check(slugs.has(slug) && slug !== p.slug, `${id}: broken related-essay reference ${slug}`);
  check(Array.isArray(p.log) && p.log.some(l => l.date === p.updated && nonempty(l.note)), `${id}: updated date needs a log entry`);
}

check(Array.isArray(stories.stories), 'stories.stories must be an array');
const news = Array.isArray(stories.stories) ? stories.stories : [];
unique(news.map(s => s.id), 'Story IDs');
for (const s of news) {
  check(nonempty(s.id) && nonempty(s.title) && nonempty(s.summary), `Story ${s.id}: missing text`);
  check(isISODate(s.date) && isISODate(s.updated), `Story ${s.id}: invalid date`);
  check(nonempty(s.source) && isSourceURL(s.sourceUrl), `Story ${s.id}: missing source`);
  if (s.action !== undefined) {
    check(nonempty(s.action.text) && nonempty(s.action.deadlineLabel), `Story ${s.id}: incomplete civic action`);
    check(isISODate(s.action.until), `Story ${s.id}: invalid civic action expiration`);
  }
}


check(civic.schemaVersion === 1 && isISODate(civic.edition), 'Civic tracker: invalid schema version or edition date');
check(Array.isArray(civic.issues), 'Civic tracker issues must be an array');
const cases = Array.isArray(civic.issues) ? civic.issues : [];
unique(cases.map(item => item.slug), 'Civic tracker slugs');
for (const item of cases) {
  const id = `Civic case ${item.slug ?? '(missing slug)'}`;
  check(typeof item.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug), `${id}: invalid slug`);
  for (const key of ['title', 'theme', 'location', 'status', 'summary', 'whyItMatters', 'nextToWatch']) {
    check(nonempty(item[key]), `${id}: missing ${key}`);
  }
  check(isISODate(item.lastChecked) && isISODate(item.nextCheck), `${id}: invalid source or next-review date`);
  check(Array.isArray(item.stages) && item.stages.length >= 2 && item.stages.every(nonempty), `${id}: invalid process steps`);
  check(Number.isInteger(item.currentStage) && item.currentStage >= 0 && item.currentStage < item.stages?.length, `${id}: invalid current step`);
  check(Array.isArray(item.known) && item.known.length > 0 && item.known.every(nonempty), `${id}: missing documented facts`);
  check(Array.isArray(item.openQuestions) && item.openQuestions.length > 0 && item.openQuestions.every(nonempty), `${id}: missing open questions`);
  check(Array.isArray(item.sources) && item.sources.length > 0, `${id}: requires a public source`);
  const sourceUrls = new Set((item.sources ?? []).map(source => source.url));
  for (const source of item.sources ?? []) {
    check(nonempty(source.label) && isSourceURL(source.url) && isISODate(source.checked), `${id}: invalid source details`);
  }
  check(Array.isArray(item.milestones) && item.milestones.length > 0, `${id}: requires dated milestones`);
  const milestoneIds = (item.milestones ?? []).map(m => `${m.date}|${m.label}`);
  unique(milestoneIds, `${id} milestone IDs`);
  for (const milestone of item.milestones ?? []) {
    check(isISODate(milestone.date) && nonempty(milestone.label) && nonempty(milestone.detail), `${id}: invalid milestone`);
    check(['scheduled','occurred'].includes(milestone.state), `${id}: invalid milestone verification state`);
    check(sourceUrls.has(milestone.sourceUrl), `${id}: milestone needs a cited source`);
  }
  check(Array.isArray(item.revisions) && item.revisions.length > 0, `${id}: missing revision history`);
  for (const change of item.revisions ?? []) {
    check(isISODate(change.date) && change.date <= item.lastChecked, `${id}: invalid revision date`);
    check(['initial','update','correction'].includes(change.kind) && nonempty(change.note), `${id}: incomplete revision entry`);
  }
  if (item.action) {
    check(nonempty(item.action.title) && nonempty(item.action.details) && isISODate(item.action.until), `${id}: invalid civic participation action`);
    check(sourceUrls.has(item.action.url), `${id}: action needs a cited primary source`);
  }
}

check(Array.isArray(registry.events), 'events.events must be an array');
const events = Array.isArray(registry.events) ? registry.events : [];
check(venueMap.schemaVersion === 1 && venueMap.venues && typeof venueMap.venues === 'object' && !Array.isArray(venueMap.venues), 'Venue map: invalid schema');
unique(events.map(e => e.id), 'Event IDs');
for (const e of events) {
  check(nonempty(e.id) && nonempty(e.title) && nonempty(e.town), `Event ${e.id}: missing identifying text`);
  check(e.town === 'Grand Falls-Windsor', `Event ${e.id}: only Grand Falls-Windsor events are public`);
  check(nonempty(e.venue), `Event ${e.id}: missing venue`);
  const classification = venueMap.venues?.[e.venue];
  check(classification?.town === 'Grand Falls-Windsor' && nonempty(classification?.basis), `Event ${e.id}: venue has no exact documented Grand Falls-Windsor classification`);
  check(Array.isArray(e.dates) && e.dates.every(isISODate), `Event ${e.id}: invalid event dates`);
  check(e.multiday === null || (isISODate(e.multiday?.start) && isISODate(e.multiday?.end) && e.multiday.start <= e.multiday.end), `Event ${e.id}: invalid multi-day range`);
  check(e.weekday === null || (Number.isInteger(e.weekday) && e.weekday >= 0 && e.weekday <= 6), `Event ${e.id}: invalid weekday`);
  check(Boolean(e.dates?.length) || Boolean(e.multiday) || Number.isInteger(e.weekday), `Event ${e.id}: undated and not recurring`);
  if (e.sourceUrl !== null) check(isSourceURL(e.sourceUrl), `Event ${e.id}: invalid source URL`);
}


/** Public-facing editorial copy is strictly scoped to Grand Falls-Windsor.
 * The underlying event registry intentionally retains surrounding communities. */
const publicPaths = [
  'app/page.tsx', 'components/EventCalendar.tsx', 'app/bigger-picture/page.tsx',
  'app/layout.tsx', 'app/credits/page.tsx', 'app/issues/page.tsx', 'app/issues/[slug]/page.tsx',
  'data/civic-issues.json', 'data/stories.json', 'data/perspectives.json'
];
const outsideTown = /Bishop['’]s Falls|Botwood|Norris Arm|Gander/i;
for (const path of publicPaths) {
  const content = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  check(!outsideTown.test(content), `${path}: references a town outside Grand Falls-Windsor`);
}
// Present-day public-facing copy must never split Grand Falls-Windsor into two place names.
// The historical essay is deliberately exempt when it explicitly addresses pre-1991 events.
const contemporaryPaths = [
  'app/page.tsx', 'components/JournalNav.tsx', 'app/layout.tsx',
  'app/credits/page.tsx', 'app/bigger-picture/page.tsx', 'app/issues/page.tsx',
  'app/issues/[slug]/page.tsx', 'data/civic-issues.json', 'data/stories.json'
];
// Preserve the official landmark name Grand Falls House and the official name of Windsor Pentecostal Church; neither describes a separate municipality.
const historicalPlaceName = /\bGrand Falls\b(?!-Windsor| House\b)|(?<!Grand Falls-)(?<!grand-falls-)\bWindsor\b(?! Pentecostal Church\b)/i;
for (const path of contemporaryPaths) {
  const copy = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  check(!historicalPlaceName.test(copy), `${path}: use Grand Falls-Windsor, not a separate present-day town name`);
}
for (const essay of posts) {
  if (essay.slug !== 'two-towns-one-future') {
    check(!historicalPlaceName.test(JSON.stringify(essay)), `Essay ${essay.slug}: separate-town name outside explicitly historical essay`);
  } else {
    check(/BEFORE THE 1991 AMALGAMATION/.test(essay.eyebrow ?? ''), 'Historical essay requires a clear pre-1991 frame');
  }
}
const homepage = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
const calendar = readFileSync(new URL('../components/EventCalendar.tsx', import.meta.url), 'utf8');
check(homepage.includes('eventsData.events.filter((event) => event.town === "Grand Falls-Windsor")'), 'Homepage must pass only GFW events to the public calendar');
check(calendar.includes('events.filter(e => e.town === "Grand Falls-Windsor")'), 'Calendar must not display events outside GFW');

// P2: public knowledge references and reviewed community synthesis.
const knowledge = load('data/knowledge-topics.json');
const synthesis = load('data/community-findings.json');
check(knowledge.schemaVersion === 1 && Array.isArray(knowledge.topics), 'Knowledge: invalid schema');
check(synthesis.schemaVersion === 1 && Array.isArray(synthesis.findings), 'Community findings: invalid schema');
const topics = Array.isArray(knowledge.topics) ? knowledge.topics : [];
const findings = Array.isArray(synthesis.findings) ? synthesis.findings : [];
const issueSlugs = new Set(cases.map(c => c.slug));
const topicSlugs = new Set(topics.map(t => t.slug));
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const textList = (v) => Array.isArray(v) && v.every(nonempty);
unique(topics.map(t => t.slug), 'Knowledge topic slugs');
for (const t of topics) {
  const id = 'Topic ' + t.slug;
  check(typeof t.slug === 'string' && slugPattern.test(t.slug), id + ': invalid slug');
  for (const k of ['title','question','intro','household']) check(nonempty(t[k]), id + ': missing ' + k);
  check(Array.isArray(t.essays) && t.essays.every(s => slugs.has(s)), id + ': unknown essay');
  check(Array.isArray(t.issues) && t.issues.every(s => issueSlugs.has(s)), id + ': unknown case');
  check(textList(t.questions) && t.questions.length > 0, id + ': requires open questions');
  unique(t.essays ?? [], id + ' essay links');
  unique(t.issues ?? [], id + ' case links');
  check((t.essays?.length ?? 0) + (t.issues?.length ?? 0) > 0, id + ': needs a source-linked record');
}
for (const a of posts) check(topics.some(t => t.essays?.includes(a.slug)), 'Unmapped essay: ' + a.slug);
for (const i of cases) check(topics.some(t => t.issues?.includes(i.slug)), 'Unmapped civic case: ' + i.slug);
unique(findings.map(f => f.id), 'Community finding IDs');
const findingFields = new Set(['id','topic','title','published','updated','summary','methodology','limitations','commonGround','differences','questions','nextSteps','sources','revisions']);
for (const f of findings) {
  const id = 'Finding ' + f.id;
  check(Object.keys(f).every(k => findingFields.has(k)), id + ': unexpected field; raw contribution data is prohibited');
  check(typeof f.id === 'string' && slugPattern.test(f.id), id + ': invalid ID');
  check(topicSlugs.has(f.topic), id + ': unknown topic');
  for (const k of ['title','summary','methodology','limitations']) check(nonempty(f[k]), id + ': missing ' + k);
  check(isISODate(f.published) && isISODate(f.updated) && f.updated >= f.published, id + ': invalid dates');
  for (const k of ['commonGround','differences','questions','nextSteps']) check(textList(f[k]), id + ': invalid ' + k);
  check(Array.isArray(f.sources) && f.sources.every(s => nonempty(s.label) && isSourceURL(s.url)), id + ': invalid sources');
  check(Array.isArray(f.revisions) && f.revisions.length > 0 && f.revisions.every(r => isISODate(r.date) && r.date >= f.published && r.date <= f.updated && nonempty(r.note)) && f.revisions.some(r => r.date === f.updated), id + ': incomplete revision history');
}
console.log('Knowledge structure: ' + topics.length + ' topics, ' + findings.length + ' reviewed community findings (privacy and factual review still required).');

if (errors.length) {
  console.error(`Editorial content validation failed (${errors.length}):\n` + errors.map(e => ` - ${e}`).join('\n'));
  process.exit(1);
}
console.log(`Content structure validated: ${posts.length} essays, ${news.length} stories, ${events.length} events, ${cases.length} civic cases.`);
console.log('Note: human/editorial fact checking and source rights checks remain mandatory.');
