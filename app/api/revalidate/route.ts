import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { warmPages } from "@/lib/revalidate";

// Refreshes cached pages after changes made outside the admin panel (DB scripts).
// Set REVALIDATE_SECRET in Vercel and .env.local, then run `npm run refresh`.
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get("x-revalidate-secret") !== secret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  revalidatePath("/", "layout");
  await warmPages();
  return NextResponse.json({ ok: true, refreshedAt: new Date().toISOString() });
}
