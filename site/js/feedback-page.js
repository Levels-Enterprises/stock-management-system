// The Feedback page: the review sheet as a form the client fills in on a phone,
// kept in this browser until they send it on WhatsApp.
import { SECTIONS, PAGES, DECISIONS } from "./signoff-items.js";
import {
  emptyFeedback, feedbackText, whatsappLink, countAnswered, totalQuestions, WHATSAPP_SAFE_LENGTH,
  noteHasContent, decisionConflicts,
} from "./feedback.js";
import { todayInSouthAfrica } from "./logic.js";
import { h, clear } from "./dom.js";

const KEY = "sms-feedback-v1";
const today = todayInSouthAfrica();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    const isText = (v) => typeof v === "string";
    const ok = saved && isText(saved.reviewer) && isText(saved.decision)
      && saved.answers && typeof saved.answers === "object"
      && Object.values(saved.answers).every((a) => a && typeof a === "object" && (a.note === undefined || isText(a.note)))
      && saved.facts && typeof saved.facts === "object" && Object.values(saved.facts).every(isText)
      && Array.isArray(saved.notes) && saved.notes.every((n) => n && isText(n.page) && isText(n.text))
      && saved.draft && isText(saved.draft.page) && isText(saved.draft.text);
    if (ok) return saved;
  } catch {
    // Unreadable saved feedback is replaced with an empty form.
  }
  return emptyFeedback();
}

let fb = load();
const save = () => {
  localStorage.setItem(KEY, JSON.stringify(fb));
  updateSummary();
};

function reviewItem(id, text) {
  const current = fb.answers[id] || {};
  const note = h("textarea", { rows: 2, maxlength: 600, placeholder: "What should change?", "aria-label": `Change needed for ${id}`, hidden: current.status !== "change" });
  note.value = current.note || "";
  note.addEventListener("input", () => { fb.answers[id] = { ...fb.answers[id], note: note.value }; save(); });
  const radio = (value, label) => {
    const input = h("input", { type: "radio", name: `q-${id}`, value, checked: current.status === value });
    input.addEventListener("change", () => {
      fb.answers[id] = { ...fb.answers[id], status: value };
      note.hidden = value !== "change";
      if (value === "change") note.focus();
      save();
    });
    return h("label", { class: `choice choice-${value}` }, input, label);
  };
  return h("fieldset", { class: "fb-item" },
    h("legend", {}, h("span", { class: "fb-id" }, id), text),
    h("div", { class: "choices" }, radio("accept", "Accept"), radio("change", "Needs a change")),
    note);
}

function factItem(id, text) {
  const input = h("textarea", { rows: 2, maxlength: 600, "aria-label": text });
  input.value = fb.facts[id] || "";
  input.addEventListener("input", () => { fb.facts[id] = input.value; save(); });
  return h("div", { class: "fb-item" }, h("label", {}, h("span", { class: "fb-id" }, id), text), input);
}

function notesSection() {
  const from = new URLSearchParams(location.search).get("from");
  const page = h("select", { "aria-label": "Page" }, PAGES.map(([p, label]) => h("option", { value: p, selected: p === from }, label)));
  const text = h("textarea", { rows: 3, maxlength: 1000, placeholder: "What would you like changed on this page?", "aria-label": "Your note" });
  text.value = fb.draft.text;
  if (!from && fb.draft.page) page.value = fb.draft.page;
  const saveDraft = () => { fb.draft = { page: page.value, text: text.value }; save(); };
  text.addEventListener("input", saveDraft);
  page.addEventListener("change", saveDraft);
  const list = h("ul", { class: "fb-notes" });
  const drawList = () => {
    clear(list);
    fb.notes.forEach((n, i) => {
      const remove = h("button", { type: "button", class: "btn btn-small btn-ghost" }, "Remove");
      remove.addEventListener("click", () => { fb.notes.splice(i, 1); save(); drawList(); });
      list.append(h("li", {}, h("strong", {}, `${(PAGES.find(([p]) => p === n.page) || [n.page, n.page])[1]}: `), n.text, " ", remove));
    });
  };
  const add = h("button", { type: "submit", class: "btn" }, "Add note");
  const form = h("form", { class: "fb-note-form" }, page, text, add);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!noteHasContent(text.value)) return text.focus();
    fb.notes.push({ page: page.value, text: text.value.trim() });
    text.value = "";
    fb.draft = { page: page.value, text: "" };
    save();
    drawList();
  });
  drawList();
  // From the demo, start the note with the screen the client was looking at.
  const screen = new URLSearchParams(location.search).get("screen");
  if (from === "demo" && /^[A-Za-z ]{3,30}$/.test(screen || "") && !noteHasContent(text.value)) {
    text.value = `On the ${screen} screen: `;
    saveDraft();
  }
  if (from) setTimeout(() => text.focus(), 0);
  return h("section", { class: "card", id: "notes" },
    h("h2", {}, "Notes on any page"),
    h("p", { class: "muted" }, "Anything else you want changed, on any page or in the demo. Add as many notes as you like."),
    form, list);
}

const summary = h("p", { class: "fb-progress", "aria-live": "polite" });
const sendLink = h("a", { class: "btn btn-whatsapp", target: "_blank", rel: "noopener" }, "Send my feedback on WhatsApp");
const tooLong = h("p", { class: "muted", hidden: true }, "Your feedback is long, so WhatsApp may not open it directly. Use Copy, then paste it into the chat.");
const conflict = h("p", { class: "fb-warning", hidden: true }, "You chose \"Accepted as it is\" but asked for changes above. Did you mean \"Accepted with the changes listed\"?");
const preview = h("pre", { class: "fb-preview", hidden: true });

function updateSummary() {
  const text = feedbackText(fb, today);
  summary.textContent = `${countAnswered(fb)} of ${totalQuestions()} questions answered, ${fb.notes.length} page note${fb.notes.length === 1 ? "" : "s"}.`;
  sendLink.href = whatsappLink(text);
  tooLong.hidden = text.length <= WHATSAPP_SAFE_LENGTH;
  conflict.hidden = !decisionConflicts(fb);
  if (!preview.hidden) preview.textContent = text;
}

function sendSection() {
  const name = h("input", { type: "text", maxlength: 100, autocomplete: "name", "aria-label": "Your name" });
  name.value = fb.reviewer;
  name.addEventListener("input", () => { fb.reviewer = name.value; save(); });
  const decision = h("div", { class: "choices choices-stack" }, DECISIONS.map(([value, label]) => {
    const input = h("input", { type: "radio", name: "decision", value, checked: fb.decision === value });
    input.addEventListener("change", () => { fb.decision = value; save(); });
    return h("label", { class: "choice" }, input, label);
  }));
  const copy = h("button", { type: "button", class: "btn btn-ghost" }, "Copy feedback");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(feedbackText(fb, today));
      copy.textContent = "Copied";
    } catch {
      preview.textContent = feedbackText(fb, today);
      preview.hidden = false;
      copy.textContent = "Copy failed: select the message below and copy it";
    }
    setTimeout(() => { copy.textContent = "Copy feedback"; }, 2500);
  });
  const show = h("button", { type: "button", class: "btn btn-small btn-ghost" }, "Show the message");
  show.addEventListener("click", () => { preview.textContent = feedbackText(fb, today); preview.hidden = !preview.hidden; });
  const clearAll = h("button", { type: "button", class: "btn btn-small btn-ghost" }, "Start again");
  clearAll.addEventListener("click", () => {
    if (!confirm("Clear all your answers on this phone or computer?")) return;
    fb = emptyFeedback();
    localStorage.removeItem(KEY);
    location.reload();
  });
  return h("section", { class: "card fb-send", id: "send" },
    h("h2", {}, "Your decision and sending"),
    h("label", { class: "fb-label" }, "Your name"), name,
    h("p", { class: "fb-label" }, "Overall decision"), decision,
    conflict,
    summary,
    h("div", { class: "hero-actions" }, sendLink, copy),
    tooLong,
    h("p", { class: "muted" }, "WhatsApp opens with your feedback typed in. Choose the chat to send it to, then press send. Your answers stay saved on this device until you clear them, so you can come back and finish later."),
    h("div", { class: "btn-row" }, show, clearAll),
    preview);
}

function build() {
  const root = document.getElementById("feedback-root");
  root.append(notesSection());
  for (const section of SECTIONS) {
    root.append(h("section", { class: "card" },
      h("h2", {}, `${section.id}. ${section.title}`),
      section.intro ? h("p", { class: "muted" }, section.intro) : null,
      section.items.map(([id, text]) => (section.kind === "fact" ? factItem(id, text) : reviewItem(id, text)))));
  }
  root.append(sendSection());
  updateSummary();
}

build();
