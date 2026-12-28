import { z } from "zod";

const line = (max: number) => z.string().trim().max(max).refine((s) => !/[\r\n]/.test(s), "Use a single line.");

/** One schema for the form and the server. */
export const contactSchema = z.object({
  kind: line(80).min(1, "Choose what you want to create."),
  services: z.array(line(80)).min(1, "Choose at least one, even if it is a guess.").max(8),
  budget: line(60).min(1, "Choose a range. Not sure yet is a fine answer."),
  timeline: line(60).min(1, "Choose a timeline."),
  name: line(120).min(2, "Tell us what to call you."),
  email: z.string().trim().max(200).pipe(z.email("That address does not look complete.")),
  company: line(160).optional().default(""),
  message: z.string().trim().max(4000, "Keep it under 4,000 characters.").optional().default(""),
});
export type ContactInput = z.input<typeof contactSchema>;
export type Contact = z.output<typeof contactSchema>;

/** Fields a person never sees or never fills. */
export const trapSchema = z.object({ website: z.string().max(500).optional().default(""), elapsed: z.number().optional().default(0) });
export const MIN_FILL_MS = 3000;

export function looksAutomated(raw: unknown) {
  const t = trapSchema.safeParse(raw);
  return !t.success || t.data.website !== "" || t.data.elapsed < MIN_FILL_MS;
}

export function toText(c: Contact) {
  return [`Wants: ${c.kind}`, `Services: ${c.services.join(", ")}`, `Budget: ${c.budget}`, `Timeline: ${c.timeline}`, "", `Name: ${c.name}`, `Email: ${c.email}`, `Company: ${c.company || "not given"}`, "", c.message || "No message."].join("\n");
}
