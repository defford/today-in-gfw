import { createHash, createHmac, randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";

export function communityConfigured() {
  return Boolean(process.env.DATABASE_URL && (process.env.GFW_RATE_SECRET?.length ?? 0) >= 32);
}
export function submissionsOpen() {
  return communityConfigured() && process.env.GFW_PARTICIPATION_OPEN === "true";
}
export const newReceipt = () => randomBytes(32).toString("hex");
export const receiptHash = (token: string) => createHash("sha256").update(token).digest("hex");
export function rateBucket(req: Request) {
  // Vercel overwrites this header; local/untrusted hosts use one shared bucket.
  const ip = process.env.VERCEL === "1" ? req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() : undefined;
  return createHmac("sha256", process.env.GFW_RATE_SECRET!).update(ip || "shared").digest("hex");
}
export function communitySql() {
  if (!process.env.DATABASE_URL) throw new Error("Database unavailable");
  return neon(process.env.DATABASE_URL, { fetchOptions: { signal: AbortSignal.timeout(10000) } });
}
export async function readBody(req: Request): Promise<Record<string, unknown>> {
  if (!req.headers.get("content-type")?.startsWith("application/json") || !req.body) throw new Error("Invalid request");
  const reader = req.body.getReader();
  let size = 0;
  const decoder = new TextDecoder();
  let body = "";
  while (true) {
    const {value,done} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 12000) { await reader.cancel(); throw new Error("Too large"); }
    body += decoder.decode(value,{stream:true});
  }
  body += decoder.decode();
  const result: unknown = JSON.parse(body);
  if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("Invalid request");
  return result as Record<string,unknown>;
}
