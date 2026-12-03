import { createHash, createHmac, randomBytes } from "node:crypto";

export function communityConfigured() {
  return Boolean(process.env.GFW_SUPABASE_URL && process.env.GFW_SUPABASE_SERVICE_ROLE_KEY && (process.env.GFW_RATE_SECRET?.length ?? 0) >= 32);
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
export async function database(path: string, method = "GET", data?: unknown) {
  if (!communityConfigured()) throw new Error("Database unavailable");
  const url = new URL(process.env.GFW_SUPABASE_URL!);
  if (url.protocol !== "https:") throw new Error("Invalid database URL");
  const key = process.env.GFW_SUPABASE_SERVICE_ROLE_KEY!;
  const res = await fetch(new URL("/rest/v1/" + path,url), {
    method, cache: "no-store",
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", Prefer: method === "DELETE" ? "return=representation" : "return=minimal" },
    body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error("Database request failed");
  return res.status === 204 ? null : res.json();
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
