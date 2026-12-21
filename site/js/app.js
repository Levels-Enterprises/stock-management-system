// The interactive demo. State lives in this browser only (localStorage), so the
// client can try every flow without an account, a server or real data.
import {
  expiryStatus, daysUntil, onHand, recallMatches, recallOutstanding, variance,
  countNeedsReview, canAuthorise, canSeeStore, lineValueCents, formatZAR, storeSummary, ROLE_RANK,
  todayInSouthAfrica, addDays, countStillMatches,
} from "./logic.js";
import { STORES, DEPARTMENTS, USERS, ROLE_LABEL, seed } from "./demo-data.js";
import { h, clear, downloadCsv } from "./dom.js";

const STORAGE_KEY = "sms-demo-v1";
const USER_KEY = "sms-demo-user";
const today = todayInSouthAfrica();

const STATUS_LABEL = { expired: "Expired", urgent: "Within 3 days", soon: "Within 7 days", ok: "In date" };
const REASON_LABEL = { expired: "Expired", recall: "Recall", damaged: "Damaged" };

let data = load();
let user = USERS.find((u) => u.id === localStorage.getItem(USER_KEY)) || USERS[0];

// Saved state is checked before use: other sites on the same github.io origin
// can write to this browser storage, so anything that does not fit the demo's
// shape is replaced with fresh demo data.
function isValid(saved) {
  if (!saved || saved.version !== 1 || !/^\d{4}-\d{2}-\d{2}$/.test(saved.seededOn)) return false;
  for (const key of ["products", "lines", "removals", "counts", "recalls", "audit"]) {
    if (!Array.isArray(saved[key])) return false;
  }
  const skus = new Set(saved.products.map((p) => p.sku));
  const lineIds = new Set(saved.lines.map((l) => l.id));
  return saved.lines.every((l) => skus.has(l.sku) && Number.isInteger(l.qty) && /^\d{4}-\d{2}-\d{2}$/.test(l.expiry))
    && saved.removals.every((r) => lineIds.has(r.lineId) && Number.isInteger(r.qty))
    && saved.recalls.every((r) => skus.has(r.sku) && Array.isArray(r.batches) && r.batches.every((b) => typeof b === "string"))
    && saved.counts.every((c) => Array.isArray(c.lines)
      && c.lines.every((x) => lineIds.has(x.lineId) && Number.isInteger(x.expected) && Number.isInteger(x.counted)));
}

function load() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    saved = null;
  }
  if (!isValid(saved)) return seed(today);
  // Move expiry dates forward by the days since the demo was first opened, so a
  // returning visitor sees the same near-expiry picture, not a shelf of expired stock.
  const shift = daysUntil(today, saved.seededOn);
  if (shift > 0) {
    for (const line of saved.lines) line.expiry = addDays(line.expiry, shift);
    saved.seededOn = today;
  }
  return saved;
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function log(action, detail, storeId) {
  data.audit.unshift({ at: new Date().toISOString(), userId: user.id, storeId, action, detail });
}

const product = (sku) => data.products.find((p) => p.sku === sku);
const storeName = (id) => (STORES.find((s) => s.id === id) || { name: "All stores" }).name;
const userName = (id) => (USERS.find((u) => u.id === id) || { name: id || "-" }).name;
const visibleStores = () => STORES.filter((s) => canSeeStore(user, s.id));
const visibleLines = () => data.lines.filter((l) => canSeeStore(user, l.storeId));
const lineById = (id) => data.lines.find((l) => l.id === id);
const when = (iso) => new Date(iso).toLocaleString("en-ZA", { dateStyle: "medium", timeStyle: "short" });

function badge(status) {
  return h("span", { class: `badge badge-${status}` }, STATUS_LABEL[status] || status);
}

function table(headers, rows, emptyText = "Nothing to show.") {
  if (rows.length === 0) return h("p", { class: "empty" }, emptyText);
  return h("div", { class: "table-wrap" },
    h("table", {},
      h("thead", {}, h("tr", {}, headers.map((x) => h("th", { scope: "col" }, x)))),
      h("tbody", {}, rows.map((r) => h("tr", {}, r.map((c) => h("td", {}, c)))))));
}

function section(title, intro, ...body) {
  return h("section", { class: "panel" }, h("h2", {}, title), intro ? h("p", { class: "lead" }, intro) : null, ...body);
}

function tile(label, value, tone = "") {
  return h("div", { class: `tile ${tone}` }, h("span", { class: "tile-value" }, value), h("span", { class: "tile-label" }, label));
}

// ---------- Removals (expired, recalled or damaged stock leaving the shelf) ----------

// Units that can still be recorded: on the shelf, less what is already waiting
// for authorisation, so two removals can never claim the same units.
function removable(line) {
  return onHand(line, data.removals) - pendingFor(line);
}

function removalForm(line, reason) {
  const max = removable(line);
  const qty = h("input", { type: "number", min: 1, max, value: max, required: true, "aria-label": "Quantity to remove" });
  const label = reason === "damaged" ? "Record damaged" : "Record removal";
  const form = h("form", { class: "inline-form" }, qty, h("button", { type: "submit", class: "btn btn-small" }, label));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const n = Number.parseInt(qty.value, 10);
    if (!Number.isInteger(n) || n < 1 || n > max) return toast(`Enter a whole number from 1 to ${max}.`);
    data.removals.push({
      id: `R-${Date.now()}`, lineId: line.id, storeId: line.storeId, qty: n, reason,
      recordedBy: user.id, recordedAt: new Date().toISOString(), status: "pending", authorisedBy: null, decidedAt: null,
    });
    log("Removal recorded", `${n} x ${line.sku} batch ${line.batch} (${REASON_LABEL[reason]})`, line.storeId);
    save();
    toast("Removal recorded. A second person must now authorise it.");
    render();
  });
  return form;
}

// An accepted count becomes the system quantity: the difference is booked
// against the stock line, and the count keeps its variance for reporting.
function applyCount(count) {
  for (const x of count.lines) {
    const line = lineById(x.lineId);
    if (line) line.qty = Math.max(0, line.qty + (x.counted - x.expected));
  }
}

function pendingFor(line) {
  return data.removals.filter((r) => r.lineId === line.id && r.status === "pending").reduce((s, r) => s + r.qty, 0);
}

// ---------- Views ----------

const views = {
  dashboard() {
    const rows = visibleStores().map((s) => storeSummary(s, data, today));
    const sum = (k) => rows.reduce((t, r) => t + r[k], 0);
    const priority = visibleLines()
      .map((l) => ({ l, qty: onHand(l, data.removals), status: expiryStatus(l.expiry, today) }))
      .filter((x) => x.qty > 0 && x.status !== "ok" && x.status !== "soon")
      .sort((a, b) => daysUntil(a.l.expiry, today) - daysUntil(b.l.expiry, today));
    return [
      section("Today at a glance", `${user.role === "head_office" ? "All branches" : storeName(user.storeId)}, ${today}.`,
        h("div", { class: "tiles" },
          tile("Expired lines on shelf", sum("expired"), sum("expired") ? "tone-bad" : ""),
          tile("Expiring within 3 days", sum("urgent"), "tone-warn"),
          tile("Expiring within 7 days", sum("soon")),
          tile("Stock value at risk", formatZAR(sum("atRiskCents"))),
          tile("Waiting for authorisation", sum("pending"), sum("pending") ? "tone-warn" : ""),
          tile("Recalled units still on shelf", sum("recallUnits"), sum("recallUnits") ? "tone-bad" : ""))),
      section("Priority list", "Expired and urgent stock still on the shelf, oldest first.",
        table(["Store", "Product", "Batch", "Expiry", "Status", "On shelf", "Pending removal"],
          priority.map(({ l, qty, status }) => [storeName(l.storeId), product(l.sku).name, l.batch, l.expiry, badge(status), qty, pendingFor(l) || "-"]),
          "No expired or urgent stock. Well done.")),
    ];
  },

  expiry() {
    const dept = h("select", { "aria-label": "Department" }, h("option", { value: "" }, "All departments"), DEPARTMENTS.map((d) => h("option", { value: d }, d)));
    const status = h("select", { "aria-label": "Status" }, h("option", { value: "" }, "All statuses"), Object.entries(STATUS_LABEL).map(([k, v]) => h("option", { value: k }, v)));
    const out = h("div");
    const draw = () => {
      const rows = visibleLines()
        .map((l) => ({ l, p: product(l.sku), qty: onHand(l, data.removals), st: expiryStatus(l.expiry, today) }))
        .filter((x) => x.qty > 0 && (!dept.value || x.p.department === dept.value) && (!status.value || x.st === status.value))
        .sort((a, b) => daysUntil(a.l.expiry, today) - daysUntil(b.l.expiry, today));
      clear(out).append(table(
        ["Store", "Department", "Product", "Batch", "Expiry", "Days", "Status", "On shelf", "Value", "Action"],
        rows.map(({ l, p, qty, st }) => [
          storeName(l.storeId), p.department, p.name, l.batch, l.expiry, daysUntil(l.expiry, today), badge(st), qty,
          formatZAR(lineValueCents(l, p, qty)),
          user.role !== "head_office" && removable(l) > 0 ? removalForm(l, st === "expired" ? "expired" : "damaged") : pendingFor(l) ? `${pendingFor(l)} pending` : "-",
        ])));
    };
    dept.addEventListener("change", draw);
    status.addEventListener("change", draw);
    draw();
    return [section("Expiry tracking", "Every batch on the shelf with its expiry date. Store staff record expired or damaged stock taken off the shelf here; a removal only counts once a second person authorises it.",
      h("div", { class: "filters" }, dept, status), out)];
  },

  recalls() {
    const parts = [];
    if (user.role === "head_office") {
      const sku = h("select", { required: true, "aria-label": "Product" }, data.products.map((p) => h("option", { value: p.sku }, `${p.name} (${p.sku})`)));
      const batches = h("input", { required: true, maxlength: 120, placeholder: "Batch numbers, separated by commas", "aria-label": "Batch numbers" });
      const reason = h("input", { required: true, maxlength: 200, placeholder: "Reason, as given by the supplier or regulator", "aria-label": "Reason" });
      const form = h("form", { class: "stack-form" }, sku, batches, reason, h("button", { type: "submit", class: "btn" }, "Issue recall to all stores"));
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const list = batches.value.split(",").map((b) => b.trim()).filter(Boolean);
        if (list.length === 0 || !reason.value.trim()) return toast("Give at least one batch number and a reason.");
        data.recalls.unshift({ id: `RC-${Date.now()}`, sku: sku.value, batches: list, reason: reason.value.trim(), issuedBy: user.id, issuedAt: new Date().toISOString(), status: "open" });
        log("Recall issued", `${sku.value} batch ${list.join(", ")}`, null);
        save();
        toast("Recall issued. Every store holding these batches now sees it.");
        render();
      });
      parts.push(section("Issue a recall", "Head office names the product and batches. The system finds every store holding them.", form));
    }
    for (const recall of data.recalls) {
      const outstanding = recallOutstanding(recall, data.lines, data.removals);
      const total = Object.values(outstanding).reduce((a, b) => a + b, 0);
      const mine = recallMatches(recall, data.lines).filter((l) => canSeeStore(user, l.storeId));
      const close = recall.status === "open" && total === 0 && user.role === "head_office"
        ? h("button", { class: "btn btn-small", onclick: () => { recall.status = "closed"; log("Recall closed", recall.sku, null); save(); render(); } }, "Close recall")
        : null;
      parts.push(section(`${product(recall.sku).name}: batch ${recall.batches.join(", ")}`,
        `${recall.reason} Issued ${when(recall.issuedAt)} by ${userName(recall.issuedBy)}. Status: ${recall.status}. Units still on shelves: ${total}.`,
        table(["Store", "Batch", "On shelf", "Pending removal", "Action"],
          mine.map((l) => {
            const qty = onHand(l, data.removals);
            return [storeName(l.storeId), l.batch, qty, pendingFor(l) || "-",
              removable(l) > 0 && user.role !== "head_office" ? removalForm(l, "recall") : qty === 0 ? "Removed" : "-"];
          }), "No affected stock in your view."), close));
    }
    return parts;
  },

  verify() {
    if (user.role === "head_office") return [section("Stock verification", "Counts are done in store. Head office sees the results under Approvals and Reports.")];
    const dept = h("select", { "aria-label": "Department" }, DEPARTMENTS.map((d) => h("option", { value: d }, d)));
    const out = h("div");
    const draw = () => {
      // Stock waiting for removal authorisation is already off the shelf, so it is not expected in the count.
      const lines = visibleLines().filter((l) => product(l.sku).department === dept.value && removable(l) > 0);
      const inputs = lines.map((l) => h("input", { type: "number", min: 0, required: true, "aria-label": `Counted ${l.sku} ${l.batch}` }));
      const form = h("form", {}, table(["Product", "Batch", "System quantity", "Counted"],
        lines.map((l, i) => [product(l.sku).name, l.batch, removable(l), inputs[i]]), "No stock in this department."),
      lines.length ? h("button", { type: "submit", class: "btn" }, "Submit count") : null);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const countLines = lines.map((l, i) => ({ lineId: l.id, expected: removable(l), counted: Number.parseInt(inputs[i].value, 10) }));
        if (countLines.some((c) => !Number.isInteger(c.counted) || c.counted < 0)) return toast("Enter a whole number for every line.");
        const review = countNeedsReview(countLines);
        const count = { id: `C-${Date.now()}`, storeId: user.storeId, department: dept.value, lines: countLines, recordedBy: user.id, recordedAt: new Date().toISOString(), status: review ? "pending" : "accepted", authorisedBy: null, decidedAt: null };
        data.counts.unshift(count);
        if (!review) applyCount(count);
        log("Stock count submitted", `${dept.value}, ${countLines.length} lines${review ? ", variance above tolerance" : ""}`, user.storeId);
        save();
        toast(review ? "Count submitted. The variance is above tolerance, so a manager must review it." : "Count submitted and accepted: within tolerance.");
        render();
      });
      clear(out).append(form);
    };
    dept.addEventListener("change", draw);
    draw();
    return [section("Stock verification", "Count what is physically on the shelf. Differences of more than 2% (a placeholder the client sets) go to a manager for review.",
      h("div", { class: "filters" }, dept), out)];
  },

  approvals() {
    const decide = (item, kind, approve) => {
      const check = canAuthorise(item, user);
      if (!check.ok) return toast(check.reason);
      if (approve && kind === "count" && !countStillMatches(item.lines, (id) => removable(lineById(id)))) {
        return toast("Stock has changed since this count was taken. Reject it and ask for a recount.");
      }
      item.status = approve ? (kind === "count" ? "accepted" : "authorised") : "rejected";
      if (approve && kind === "count") applyCount(item);
      item.authorisedBy = user.id;
      item.decidedAt = new Date().toISOString();
      log(`${kind === "count" ? "Count" : "Removal"} ${approve ? "authorised" : "rejected"}`, item.id, item.storeId);
      save();
      render();
    };
    const buttons = (item, kind) => {
      const check = canAuthorise(item, user);
      return check.ok
        ? h("span", { class: "btn-row" },
          h("button", { class: "btn btn-small", onclick: () => decide(item, kind, true) }, "Authorise"),
          h("button", { class: "btn btn-small btn-ghost", onclick: () => decide(item, kind, false) }, "Reject"))
        : h("span", { class: "muted" }, check.reason);
    };
    const removals = data.removals.filter((r) => r.status === "pending" && canSeeStore(user, r.storeId));
    const counts = data.counts.filter((c) => c.status === "pending" && canSeeStore(user, c.storeId));
    return [
      section("Removals waiting for authorisation", "The two-person rule: whoever records a removal cannot authorise it.",
        table(["Store", "Product", "Batch", "Quantity", "Reason", "Recorded by", "When", "Decision"],
          removals.map((r) => { const l = lineById(r.lineId); return [storeName(r.storeId), product(l.sku).name, l.batch, r.qty, REASON_LABEL[r.reason], userName(r.recordedBy), when(r.recordedAt), buttons(r, "removal")]; }),
          "Nothing is waiting.")),
      section("Counts waiting for review", "Counts with a variance above tolerance.",
        table(["Store", "Department", "Largest variance", "Counted by", "When", "Decision"],
          counts.map((c) => {
            const worst = c.lines.map((x) => variance(x.expected, x.counted)).sort((a, b) => Math.abs(b.percent) - Math.abs(a.percent))[0];
            return [storeName(c.storeId), c.department, `${worst.units} units (${worst.percent}%)`, userName(c.recordedBy), when(c.recordedAt), buttons(c, "count")];
          }), "Nothing is waiting.")),
    ];
  },

  activity() {
    // Head office entries (recalls) concern every store, so everyone sees them.
    const rows = data.audit.filter((a) => a.storeId === null || canSeeStore(user, a.storeId));
    return [section("Activity log", "Every check, removal, count, authorisation and recall, with who did it and when. In production no one can edit or delete entries; in this demo, Reset demo clears them.",
      table(["When", "Who", "Role", "Store", "Action", "Detail"],
        rows.map((a) => { const u = USERS.find((x) => x.id === a.userId); return [when(a.at), userName(a.userId), ROLE_LABEL[u?.role] || "-", storeName(a.storeId), a.action, a.detail]; })))];
  },

  reports() {
    const stores = visibleStores();
    const byDept = DEPARTMENTS.map((d) => {
      let cents = 0;
      for (const l of visibleLines()) {
        const p = product(l.sku);
        const qty = onHand(l, data.removals);
        if (p.department === d && qty > 0 && expiryStatus(l.expiry, today) !== "ok") cents += lineValueCents(l, p, qty);
      }
      return [d, cents];
    });
    const max = Math.max(1, ...byDept.map(([, c]) => c));
    const written = data.removals.filter((r) => r.status === "authorised" && canSeeStore(user, r.storeId));
    const writtenRows = Object.entries(REASON_LABEL).map(([k, label]) => {
      const cents = written.filter((r) => r.reason === k).reduce((s, r) => { const l = lineById(r.lineId); return s + lineValueCents(l, product(l.sku), r.qty); }, 0);
      return [label, formatZAR(cents)];
    });
    const exportCsv = () => downloadCsv(`stock-at-risk-${today}.csv`, [
      ["Store", "Department", "SKU", "Product", "Batch", "Expiry", "Status", "On shelf", "Value (ZAR)"],
      ...visibleLines().filter((l) => onHand(l, data.removals) > 0).map((l) => {
        const p = product(l.sku); const qty = onHand(l, data.removals);
        return [storeName(l.storeId), p.department, l.sku, p.name, l.batch, l.expiry, STATUS_LABEL[expiryStatus(l.expiry, today)], qty, (lineValueCents(l, p, qty) / 100).toFixed(2)];
      })]);
    return [
      section("Value at risk by department", `Stock expiring within 7 days or already expired, across ${stores.length === 1 ? stores[0].name : `${stores.length} stores`}.`,
        h("div", { class: "bars" }, byDept.map(([d, c]) =>
          h("div", { class: "bar-row" }, h("span", { class: "bar-label" }, d),
            h("span", { class: "bar-track" }, barFill(c / max)),
            h("span", { class: "bar-value" }, formatZAR(c)))))),
      section("Stock written off (authorised removals)", "Value of stock removed from shelves, by reason.", table(["Reason", "Value"], writtenRows)),
      section("Stock count variances", "Accepted counts and the difference each found.",
        table(["Store", "Department", "Counted by", "When", "Lines", "Units over or under"],
          data.counts.filter((c) => c.status === "accepted" && canSeeStore(user, c.storeId)).map((c) => [
            storeName(c.storeId), c.department, userName(c.recordedBy), when(c.recordedAt), c.lines.length,
            c.lines.reduce((t, x) => t + (x.counted - x.expected), 0)]),
          "No accepted counts yet.")),
      section("Export", "Download the stock list for a spreadsheet.", h("button", { class: "btn", onclick: exportCsv }, "Download CSV (comma-separated values) file")),
    ];
  },

  stores() {
    if (user.role !== "head_office") return [section("Multi-store monitoring", "Only head office can compare branches. Switch to the head office role at the top of the page to see this view.")];
    return [section("Multi-store monitoring", "Every branch side by side, so head office sees where to act first.",
      table(["Store", "Region", "Expired lines", "Within 3 days", "Within 7 days", "Value at risk", "Waiting for authorisation", "Recalled units on shelf"],
        STORES.map((s) => { const r = storeSummary(s, data, today); return [s.name, s.region, r.expired, r.urgent, r.soon, formatZAR(r.atRiskCents), r.pending, r.recallUnits]; })))];
  },
};

// Set through the style object, not a style attribute, so the content security
// policy can forbid inline styles.
function barFill(share) {
  const el = h("span", { class: "bar-fill" });
  el.style.width = `${Math.round(share * 100)}%`;
  return el;
}

const NAV = [
  ["dashboard", "Overview"], ["expiry", "Expiry"], ["recalls", "Recalls"], ["verify", "Stock count"],
  ["approvals", "Approvals"], ["activity", "Activity log"], ["reports", "Reports"], ["stores", "All stores"],
];

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.hidden = true; }, 4000);
}

function render() {
  const route = (location.hash.slice(1) || "dashboard");
  const view = Object.hasOwn(views, route) ? route : "dashboard";
  const nav = clear(document.getElementById("app-nav"));
  for (const [id, label] of NAV) {
    if (id === "stores" && ROLE_RANK[user.role] < ROLE_RANK.head_office) continue;
    nav.append(h("a", { href: `#${id}`, "aria-current": id === view ? "page" : null }, label));
  }
  const suggest = document.getElementById("suggest-change");
  const screenLabel = NAV.find(([id]) => id === view)[1];
  if (suggest) suggest.href = `../feedback.html?from=demo&screen=${encodeURIComponent(screenLabel)}#notes`;
  const main = clear(document.getElementById("app-main"));
  main.append(...views[view]());
  main.focus({ preventScroll: true });
}

function setupHeader() {
  const select = document.getElementById("user-select");
  for (const u of USERS) select.append(h("option", { value: u.id, selected: u.id === user.id }, `${u.name} (${ROLE_LABEL[u.role]})`));
  select.addEventListener("change", () => {
    user = USERS.find((u) => u.id === select.value);
    localStorage.setItem(USER_KEY, user.id);
    log("Signed in (demo)", ROLE_LABEL[user.role], user.storeId);
    save();
    render();
  });
  document.getElementById("reset-demo").addEventListener("click", () => {
    if (!confirm("Reset the demo to its starting data? Your changes in this browser will be lost.")) return;
    data = seed(today);
    save();
    render();
    toast("Demo reset.");
  });
}

save();
setupHeader();
window.addEventListener("hashchange", render);
render();
