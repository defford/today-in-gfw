import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { communitySql } from "@/lib/community-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const actual = Buffer.from(req.headers.get("authorization") || "");
  const expected = Buffer.from("Bearer " + (secret || ""));
  if (!secret || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return NextResponse.json({error:"Unauthorized"},{status:401,headers:{"Cache-Control":"no-store"}});
  }
  try {
    const sql = communitySql();
    const [[contributions],[limits]] = await sql.transaction([
      sql`with removed as (delete from public.community_contributions where created_at < now() - interval '180 days' returning id) select count(*)::int as count from removed`,
      sql`with removed as (delete from public.community_rate_limits where window_start < now() - interval '7 days' returning bucket) select count(*)::int as count from removed`
    ]);
    return NextResponse.json({ok:true,contributionsRemoved:contributions.count,rateRecordsRemoved:limits.count},{headers:{"Cache-Control":"no-store"}});
  } catch {
    return NextResponse.json({error:"Retention failed"},{status:503,headers:{"Cache-Control":"no-store"}});
  }
}
