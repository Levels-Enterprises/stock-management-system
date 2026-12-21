// Business rules for the stock management prototype.
// Every function here is pure: it takes data and returns data, touches no page
// and no storage, so the same rules can be tested offline and later moved to
// the server unchanged.

const DAY_MS = 24 * 60 * 60 * 1000;

// Default warning windows, in days. The client confirms these during sign-off.
export const EXPIRY_WINDOWS = Object.freeze({ urgent: 3, soon: 7 });

// Roles in order of authority. A higher number may do what a lower one may.
export const ROLE_RANK = Object.freeze({
  clerk: 1,
  department_manager: 2,
  store_manager: 3,
  head_office: 4,
});

// Dates are handled as calendar days (YYYY-MM-DD) in UTC so that a product
// expiring "today" never flips status because of the time of day or time zone.
function toDay(value) {
  const text = typeof value === "string" ? value.slice(0, 10) : new Date(value).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) throw new Error(`Not a date: ${value}`);
  return Date.parse(`${text}T00:00:00Z`);
}

// Today's calendar date in South Africa, whatever the device's own time zone.
export function todayInSouthAfrica(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(now);
}

export function addDays(day, days) {
  return new Date(toDay(day) + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysUntil(expiry, today) {
  return Math.round((toDay(expiry) - toDay(today)) / DAY_MS);
}

// A product is expired on the day after its expiry date, not on the date itself.
export function expiryStatus(expiry, today, windows = EXPIRY_WINDOWS) {
  const days = daysUntil(expiry, today);
  if (days < 0) return "expired";
  if (days <= windows.urgent) return "urgent";
  if (days <= windows.soon) return "soon";
  return "ok";
}

// Quantity still on the shelf for a stock line once authorised removals are taken off.
// Pending removals do not reduce stock: until a second person authorises them,
// the product is treated as still on the shelf.
export function onHand(line, removals) {
  const removed = removals
    .filter((r) => r.lineId === line.id && r.status === "authorised")
    .reduce((sum, r) => sum + r.qty, 0);
  return Math.max(0, line.qty - removed);
}

// Batch numbers are compared without case or spaces, because the same batch is
// often written "b 100" on a notice and "B100" on a label.
export function normaliseBatch(batch) {
  return batch.replace(/\s+/g, "").toUpperCase();
}

export function recallMatches(recall, lines) {
  const batches = new Set(recall.batches.map(normaliseBatch));
  return lines.filter((l) => l.sku === recall.sku && batches.has(normaliseBatch(l.batch)));
}

// Units of a recalled batch still on the shelf, per store. A recall is closed
// only when every store reaches zero.
export function recallOutstanding(recall, lines, removals) {
  const byStore = {};
  for (const line of recallMatches(recall, lines)) {
    byStore[line.storeId] = (byStore[line.storeId] || 0) + onHand(line, removals);
  }
  return byStore;
}

export function variance(expected, counted) {
  const units = counted - expected;
  const percent = expected === 0 ? (counted === 0 ? 0 : 100) : (units / expected) * 100;
  return { units, percent: Math.round(percent * 10) / 10 };
}

// A count needs a manager's approval when any line is out by more than the
// tolerance. The tolerance is a placeholder until the client sets it.
export function countNeedsReview(countLines, tolerancePercent = 2) {
  return countLines.some((l) => Math.abs(variance(l.expected, l.counted).percent) > tolerancePercent);
}

// A count can only be approved against the stock it was taken from. If the
// expected quantity of any line has changed since, the count is out of date.
export function countStillMatches(countLines, expectedNow) {
  return countLines.every((x) => expectedNow(x.lineId) === x.expected);
}

// Two-person rule (maker-checker): the person who records a removal or count may
// never authorise it, the authoriser must hold at least the required role, and a
// store-level authoriser must belong to the same store.
export function canAuthorise(item, user, requiredRole = "department_manager") {
  if (!item || !user) return { ok: false, reason: "Missing item or user." };
  if (item.status !== "pending") return { ok: false, reason: "Only pending items can be authorised." };
  if (item.recordedBy === user.id) return { ok: false, reason: "You recorded this item, so another person must authorise it." };
  if ((ROLE_RANK[user.role] || 0) < ROLE_RANK[requiredRole]) return { ok: false, reason: "Your role cannot authorise this item." };
  if (user.role !== "head_office" && user.storeId !== item.storeId) return { ok: false, reason: "You can only authorise items in your own store." };
  return { ok: true, reason: "" };
}

export function canSeeStore(user, storeId) {
  return user.role === "head_office" || user.storeId === storeId;
}

export function lineValueCents(line, product, qty = line.qty) {
  return qty * product.unitCostCents;
}

export function formatZAR(cents) {
  const sign = cents < 0 ? "-" : "";
  const rands = Math.abs(cents) / 100;
  return `${sign}R ${rands.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// One summary row per store for the head office view.
export function storeSummary(store, data, today) {
  const products = new Map(data.products.map((p) => [p.sku, p]));
  const lines = data.lines.filter((l) => l.storeId === store.id);
  const row = { storeId: store.id, expired: 0, urgent: 0, soon: 0, atRiskCents: 0, pending: 0, recallUnits: 0 };
  for (const line of lines) {
    const qty = onHand(line, data.removals);
    if (qty === 0) continue;
    const status = expiryStatus(line.expiry, today);
    if (status !== "ok") {
      row[status] += 1;
      row.atRiskCents += lineValueCents(line, products.get(line.sku), qty);
    }
  }
  row.pending =
    data.removals.filter((r) => r.storeId === store.id && r.status === "pending").length +
    data.counts.filter((c) => c.storeId === store.id && c.status === "pending").length;
  for (const recall of data.recalls.filter((r) => r.status === "open")) {
    row.recallUnits += recallOutstanding(recall, data.lines, data.removals)[store.id] || 0;
  }
  return row;
}
