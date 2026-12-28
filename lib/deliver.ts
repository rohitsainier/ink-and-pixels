import { appendFile, mkdir } from "node:fs/promises";
import { toText, type Contact } from "./contact";

/**
 * Sends an inquiry on. Secrets live in server environment variables only.
 *   RESEND_API_KEY + CONTACT_TO + CONTACT_FROM   email through Resend
 *   CONTACT_WEBHOOK_URL                          JSON to Slack, n8n, Make, a CRM...
 * With neither, development writes to .data/inquiries.jsonl and production refuses,
 * so a visitor is never told "sent" when nothing was.
 */
export async function deliver(c: Contact) {
  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM, CONTACT_WEBHOOK_URL, NODE_ENV, CONTACT_LOG_TO_FILE } = process.env;
  const jobs: Promise<void>[] = [];
  const post = async (url: string, body: unknown, headers: Record<string, string> = {}) => {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`Delivery failed with status ${r.status}`);
  };
  if (RESEND_API_KEY && CONTACT_TO && CONTACT_FROM)
    jobs.push(post("https://api.resend.com/emails", { from: CONTACT_FROM, to: [CONTACT_TO], reply_to: c.email, subject: `New project: ${c.kind} (${c.name})`, text: toText(c) }, { Authorization: `Bearer ${RESEND_API_KEY}` }));
  if (CONTACT_WEBHOOK_URL) jobs.push(post(CONTACT_WEBHOOK_URL, { ...c, text: toText(c), receivedAt: new Date().toISOString() }));

  if (jobs.length === 0) {
    if (NODE_ENV === "production" && CONTACT_LOG_TO_FILE !== "1") throw new Error("No delivery channel configured");
    await mkdir(".data", { recursive: true });
    await appendFile(".data/inquiries.jsonl", JSON.stringify({ ...c, receivedAt: new Date().toISOString() }) + "\n");
    return;
  }
  // One working channel is enough; report the others.
  const done = await Promise.allSettled(jobs);
  const failed = done.filter((d) => d.status === "rejected");
  failed.forEach((f) => console.error("[contact]", (f as PromiseRejectedResult).reason?.message));
  if (failed.length === done.length) throw new Error("Every delivery channel failed");
}
