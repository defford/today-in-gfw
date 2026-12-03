import { NextResponse } from "next/server";
import { prompts, validReceipt } from "@/lib/community";
import { communityConfigured, submissionsOpen, newReceipt, receiptHash, communitySql, rateBucket, readBody } from "@/lib/community-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
function reply(body: object, status = 200) {
  return NextResponse.json(body,{status,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
}

export async function POST(req: Request) {
  // Reject cross-origin browser requests; all operations require JSON.
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin) return reply({error:"Invalid origin."},403);
  let body: Record<string,unknown>;
  try { body = await readBody(req); } catch { return reply({error:"Invalid request."},400); }
  if (!communityConfigured()) return reply({error:"Participation is not available yet."},503);
  try {
    const sql = communitySql();
    if (body.action === "submit") {
      if (!submissionsOpen()) return reply({error:"Contributions are not open yet."},503);
      if (body.adultConfirmed !== true) return reply({error:"The initial participation period is limited to adults aged 19 and older. Please confirm your eligibility."},400);
      if (body.consent !== true || body.website || !prompts.some(p => p.id === body.prompt) || typeof body.response !== "string") return reply({error:"Please select a question, provide your response and confirm the privacy notice."},400);
      const response = body.response.trim();
      if (response.length < 10 || response.length > 1500) return reply({error:"Please use 10–1500 characters."},400);
      const token = newReceipt();
      const [{accepted}] = await sql`select public.community_submit(${receiptHash(token)}, ${String(body.prompt)}, ${response}, ${rateBucket(req)}) as accepted`;
      if (accepted !== true) return reply({error:"Submission limit reached. Please try again later."},429);
      return reply({receipt:token},201);
    }
    if (body.action !== "status" && body.action !== "withdraw") return reply({error:"Invalid action."},400);
    if (!validReceipt(body.receipt)) return reply({error:"Enter the complete receipt code."},400);
    const hash = receiptHash(body.receipt);
    if (body.action === "withdraw") {
      const removed = await sql`delete from public.community_contributions where receipt_hash=${hash} returning id`;
      return Array.isArray(removed) && removed.length === 1 ? reply({withdrawn:true}) : reply({error:"Receipt not found."},404);
    }
    const rows = await sql`select status, feedback, updated_at from public.community_contributions where receipt_hash=${hash}`;
    if (!Array.isArray(rows) || rows.length !== 1) return reply({error:"Receipt not found."},404);
    const {status,feedback,updated_at} = rows[0];
    return reply({status,feedback,updated_at});
  } catch {
    return reply({error:"We could not complete your request. Please try again later."},503);
  }
}
