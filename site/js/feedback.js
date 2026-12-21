// Turns the client's answers on the Feedback page into one plain-text message
// for WhatsApp. Pure functions only, so the message format is tested offline.
import { SECTIONS, PAGES, DECISIONS } from "./signoff-items.js";

const clean = (text) => String(text ?? "").replace(/\s+/g, " ").trim();

// WhatsApp opens a share link up to a few thousand characters reliably; longer
// messages are copied and pasted instead.
export const WHATSAPP_SAFE_LENGTH = 3500;

export function emptyFeedback() {
  return { reviewer: "", answers: {}, facts: {}, notes: [], draft: { page: "index.html", text: "" }, decision: "" };
}

// The prefix the demo puts in a new note ("On the Recalls screen: ") is not a
// note on its own.
export function noteHasContent(text) {
  return clean(String(text ?? "").replace(/^On the [A-Za-z ]+ screen:/, "")) !== "";
}

// A note typed but not yet added still goes in the message, so nothing the
// reviewer wrote is lost if they press Send straight away.
export function allNotes(fb) {
  const notes = fb.notes.filter((n) => noteHasContent(n.text));
  if (fb.draft && noteHasContent(fb.draft.text)) notes.push(fb.draft);
  return notes;
}

// Choosing "Accepted as it is" while asking for changes is almost always a slip.
export function decisionConflicts(fb) {
  return fb.decision === "accepted" && Object.values(fb.answers).some((a) => a?.status === "change");
}

const pageName = (id) => (PAGES.find(([p]) => p === id) || [id, id])[1];

export function feedbackText(fb, today) {
  const out = ["Feedback on the Retail Stock Management prototype"];
  out.push(`From: ${clean(fb.reviewer) || "(name not given)"}, ${today}`);
  const decision = DECISIONS.find(([k]) => k === fb.decision);
  out.push(`Decision: ${decision ? decision[1] : "(not chosen yet)"}`);

  const changes = [];
  const accepted = [];
  const unanswered = [];
  for (const section of SECTIONS.filter((s) => s.kind === "review")) {
    for (const [id, text] of section.items) {
      const a = fb.answers[id];
      if (a?.status === "change") changes.push(`- ${id} ${text}\n  Change: ${clean(a.note) || "(no detail given)"}`);
      else if (a?.status === "accept") accepted.push(id);
      else unanswered.push(id);
    }
  }
  if (changes.length) out.push("", "CHANGES NEEDED", ...changes);

  const notes = allNotes(fb);
  if (notes.length) out.push("", "NOTES ON PAGES", ...notes.map((n) => `- ${pageName(n.page)}: ${clean(n.text)}`));

  const facts = SECTIONS.find((s) => s.kind === "fact").items
    .filter(([id]) => clean(fb.facts[id]))
    .map(([id, text]) => `- ${id} ${text}: ${clean(fb.facts[id])}`);
  if (facts.length) out.push("", "COMPANY FACTS", ...facts);

  if (accepted.length) out.push("", `Accepted: ${accepted.join(", ")}`);
  if (unanswered.length) out.push(`Not answered yet: ${unanswered.join(", ")}`);
  return out.join("\n");
}

// wa.me with no phone number lets the sender choose the chat to send it to,
// so no phone number needs to be published on the site.
export function whatsappLink(text) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function countAnswered(fb) {
  return SECTIONS.filter((s) => s.kind === "review")
    .flatMap((s) => s.items)
    .filter(([id]) => fb.answers[id]?.status).length;
}

export function totalQuestions() {
  return SECTIONS.filter((s) => s.kind === "review").reduce((n, s) => n + s.items.length, 0);
}
