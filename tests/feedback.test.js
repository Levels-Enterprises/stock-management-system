// The WhatsApp message is the only way the client's feedback reaches us, so its
// content is tested: every change and note must arrive, and nothing is lost.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { emptyFeedback, feedbackText, whatsappLink, countAnswered, totalQuestions, decisionConflicts } from "../site/js/feedback.js";
import { SECTIONS } from "../site/js/signoff-items.js";

test("an empty form says nothing is answered yet", () => {
  const text = feedbackText(emptyFeedback(), "2026-12-21");
  assert.match(text, /From: \(name not given\), 2026-12-21/);
  assert.match(text, /Decision: \(not chosen yet\)/);
  assert.match(text, /Not answered yet: A1, A2/);
  assert.doesNotMatch(text, /CHANGES NEEDED/);
});

test("changes, page notes, facts and the decision all reach the message", () => {
  const fb = emptyFeedback();
  fb.reviewer = "  Test   Reviewer ";
  fb.decision = "changes";
  fb.answers.A1 = { status: "accept" };
  fb.answers.B3 = { status: "change", note: "Use 5%\nnot 2%" };
  fb.answers.B4 = { status: "change", note: "" };
  fb.notes.push({ page: "pricing.html", text: "Show prices in rands per month" });
  fb.facts.C4 = "2020/000000/07";
  const text = feedbackText(fb, "2026-12-21");
  assert.match(text, /From: Test Reviewer, 2026-12-21/);
  assert.match(text, /Decision: Accepted with the changes listed/);
  assert.match(text, /B3 .*\n {2}Change: Use 5% not 2%/);
  assert.match(text, /B4 .*\n {2}Change: \(no detail given\)/);
  assert.match(text, /- Pricing: Show prices in rands per month/);
  assert.match(text, /- C4 CIPC registration number: 2020\/000000\/07/);
  assert.match(text, /Accepted: A1/);
  assert.equal(countAnswered(fb), 3);
});

test("the WhatsApp link carries the whole message and no phone number", () => {
  const link = whatsappLink("Line one\nR 100 & 50%");
  assert.equal(link, "https://wa.me/?text=Line%20one%0AR%20100%20%26%2050%25");
  assert.equal(decodeURIComponent(link.split("text=")[1]), "Line one\nR 100 & 50%");
});

test("every question in the sign-off document is on the Feedback page, and the reverse", () => {
  const doc = readFileSync(new URL("../docs/CLIENT_SIGN_OFF.md", import.meta.url), "utf8");
  const inDoc = new Set([...doc.matchAll(/^\| ([A-D]\d+) \|/gm)].map((m) => m[1]));
  const inPage = new Set(SECTIONS.flatMap((s) => s.items.map(([id]) => id)));
  assert.deepEqual([...inDoc].sort(), [...inPage].sort());
  assert.equal(totalQuestions(), [...inPage].filter((id) => !id.startsWith("C")).length);
});

test("a note typed but not added still reaches the message; a bare demo prefix does not", () => {
  const fb = emptyFeedback();
  fb.draft = { page: "demo", text: "On the Recalls screen: " };
  assert.doesNotMatch(feedbackText(fb, "2026-12-21"), /NOTES ON PAGES/);
  fb.draft.text = "On the Recalls screen: add the notice number";
  assert.match(feedbackText(fb, "2026-12-21"), /- Working demo: On the Recalls screen: add the notice number/);
});

test("choosing Accepted as it is while asking for changes is flagged", () => {
  const fb = emptyFeedback();
  fb.decision = "accepted";
  assert.equal(decisionConflicts(fb), false);
  fb.answers.B1 = { status: "change", note: "5 days" };
  assert.equal(decisionConflicts(fb), true);
});
