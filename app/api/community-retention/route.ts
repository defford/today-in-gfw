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
    const [result] = await sql`with contributions as (delete from public.community_contributions where created_at < now() - interval '180 days' returning id), limits as (delete from public.community_rate_limits where window_start < now() - interval '7 days' returning bucket)
    insert into public.community_retention_health as h(singleton,last_success_at,contributions_removed,rate_records_removed)
    values (true,now(),(select count(*)::int from contributions),(select count(*)::int from limits))
    on conflict(singleton) do update set last_success_at=excluded.last_success_at,contributions_removed=excluded.contributions_removed,rate_records_removed=excluded.rate_records_removed
    returning contributions_removed,rate_records_removed`;
    return NextResponse.json({ok:true,contributionsRemoved:result.contributions_removed,rateRecordsRemoved:result.rate_records_removed},{headers:{"Cache-Control":"no-store"}});
  } catch {
    return NextResponse.json({error:"Retention failed"},{status:503,headers:{"Cache-Control":"no-store"}});
  }
}
