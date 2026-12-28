import { NextResponse, type NextRequest } from "next/server";
import { contactSchema, looksAutomated } from "@/lib/contact";
import { deliver } from "@/lib/deliver";
import { createLimiter } from "@/lib/rate-limit";

export const runtime = "nodejs";
const TEN_MIN = 600_000;
const perVisitor = createLimiter({ limit: 5, windowMs: TEN_MIN });
const everyone = createLimiter({ limit: 60, windowMs: TEN_MIN }); // a ceiling when addresses are faked

const fail = (status: number, error: string, extra: object = {}, headers?: HeadersInit) => NextResponse.json({ ok: false, error, ...extra }, { status, headers });

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin"), host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let foreign = false;
  try { foreign = !!origin && new URL(origin).host !== host; } catch { foreign = true; }
  if (foreign) return fail(403, "This form only accepts messages from our own site.");
  if (!req.headers.get("content-type")?.includes("application/json")) return fail(415, "Send JSON.");

  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const gate = [perVisitor(ip), everyone("all")].find((g) => !g.ok);
  if (gate) return fail(429, "That is a lot of messages in a short time. Please try again in a few minutes.", {}, { "Retry-After": String(gate.retryAfter) });

  const text = await req.text();
  if (text.length > 20_000) return fail(413, "That message is too long.");
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return fail(400, "We could not read that request."); }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0] ?? "form")] ??= i.message;
    return fail(422, "Some answers need another look.", { fields });
  }
  // Bots get the same answer as people, and nothing is delivered.
  if (looksAutomated(raw)) return NextResponse.json({ ok: true });

  try {
    await deliver(parsed.data);
  } catch (e) {
    console.error("[contact]", e instanceof Error ? e.message : e);
    return fail(503, "We could not send this just now.");
  }
  return NextResponse.json({ ok: true });
}
