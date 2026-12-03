import topicData from "@/data/knowledge-topics.json";
import findingData from "@/data/community-findings.json";
import { articles } from "@/lib/perspectives";
import { civicIssues } from "@/lib/civic-issues";

export type KnowledgeTopic = {
  slug: string; title: string; question: string; intro: string; household: string;
  essays: string[]; issues: string[]; questions: string[];
};
export type CommunityFinding = {
  id: string; topic: string; title: string; published: string; updated: string;
  summary: string; methodology: string; limitations: string;
  commonGround: string[]; differences: string[]; questions: string[];
  nextSteps: string[]; sources: {label:string;url:string}[];
  revisions: {date:string;note:string}[];
};
export const topics = (topicData as {schemaVersion:number;topics:KnowledgeTopic[]}).topics;
export const findings = (findingData as {schemaVersion:number;findings:CommunityFinding[]}).findings;
export const topicBySlug = (slug:string) => topics.find(t=>t.slug===slug);
export function topicEvidence(t: KnowledgeTopic) {
  return {
    essays: articles.filter(a=>t.essays.includes(a.slug)),
    issues: civicIssues.filter(i=>t.issues.includes(i.slug)),
    findings: findings.filter(f=>f.topic===t.slug).sort((a,b)=>b.updated.localeCompare(a.updated))
  };
}
export const topicDate = (date:string) => new Intl.DateTimeFormat("en-CA",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(date+"T12:00:00Z"));
