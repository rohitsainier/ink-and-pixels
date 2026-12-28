import assert from "node:assert/strict";
import { test } from "node:test";
import { contactSchema, looksAutomated, toText } from "../lib/contact.ts";
import { createLimiter } from "../lib/rate-limit.ts";

const good = { kind: "A website", services: ["Software"], budget: "Not sure yet", timeline: "Flexible", name: "Asha", email: "asha@example.com" };

test("accepts a complete brief and fills optional fields", () => {
  const r = contactSchema.parse(good);
  assert.equal(r.company, ""); assert.equal(r.message, "");
  assert.match(toText(r), /Wants: A website/);
});
test("rejects missing and malformed answers", () => {
  for (const bad of [{ email: "nope" }, { services: [] }, { name: "" }, { kind: "" }, { name: "Asha\nBcc: x@y.z" }, { message: "x".repeat(4001) }])
    assert.equal(contactSchema.safeParse({ ...good, ...bad }).success, false, JSON.stringify(bad).slice(0, 60));
});
test("spots a filled trap or an instant submit", () => {
  assert.equal(looksAutomated({ website: "", elapsed: 9000 }), false);
  assert.equal(looksAutomated({ website: "http://spam", elapsed: 9000 }), true);
  assert.equal(looksAutomated({ website: "", elapsed: 200 }), true);
  assert.equal(looksAutomated({}), true);
});
test("limits by key and frees up after the window", () => {
  const hit = createLimiter({ limit: 2, windowMs: 1000 });
  assert.ok(hit("a", 0).ok); assert.ok(hit("a", 10).ok);
  assert.deepEqual(hit("a", 20), { ok: false, retryAfter: 1 });
  assert.ok(hit("b", 20).ok); assert.ok(hit("a", 1005).ok);
});
