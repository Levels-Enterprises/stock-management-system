// Tests for the rules that protect customers and money: expiry dates, recalls,
// stock counts and the two-person authorisation rule.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  expiryStatus,
  daysUntil,
  onHand,
  recallOutstanding,
  variance,
  countNeedsReview,
  canAuthorise,
  canSeeStore,
  formatZAR,
  todayInSouthAfrica,
  countStillMatches,
} from "../site/js/logic.js";
import { csvCell } from "../site/js/dom.js";

test("a product is still sellable on its expiry date and expired the day after", () => {
  assert.equal(expiryStatus("2026-12-21", "2026-12-21"), "urgent");
  assert.equal(expiryStatus("2026-12-20", "2026-12-21"), "expired");
});

test("expiry windows: urgent within 3 days, soon within 7, otherwise ok", () => {
  assert.equal(expiryStatus("2026-12-24", "2026-12-21"), "urgent");
  assert.equal(expiryStatus("2026-12-25", "2026-12-21"), "soon");
  assert.equal(expiryStatus("2026-12-28", "2026-12-21"), "soon");
  assert.equal(expiryStatus("2026-12-29", "2026-12-21"), "ok");
});

test("days are counted as calendar days, ignoring the time of day", () => {
  assert.equal(daysUntil("2026-12-22", "2026-12-21T23:59:00Z"), 1);
  assert.throws(() => daysUntil("not a date", "2026-12-21"));
});

test("only authorised removals reduce stock on hand", () => {
  const line = { id: "L1", qty: 10 };
  const removals = [
    { lineId: "L1", qty: 4, status: "authorised" },
    { lineId: "L1", qty: 3, status: "pending" },
    { lineId: "L1", qty: 2, status: "rejected" },
  ];
  assert.equal(onHand(line, removals), 6);
  assert.equal(onHand(line, [{ lineId: "L1", qty: 99, status: "authorised" }]), 0);
});

test("a recall counts only the named batches, per store, until removal is authorised", () => {
  const recall = { sku: "MILK1L", batches: ["b- 100 "] };
  const lines = [
    { id: "A", storeId: "S1", sku: "MILK1L", batch: "B-100", qty: 12 },
    { id: "B", storeId: "S2", sku: "MILK1L", batch: "B-100", qty: 5 },
    { id: "C", storeId: "S1", sku: "MILK1L", batch: "B-200", qty: 40 },
    { id: "D", storeId: "S1", sku: "BREAD", batch: "B-100", qty: 7 },
  ];
  const removals = [
    { lineId: "A", qty: 12, status: "authorised" },
    { lineId: "B", qty: 5, status: "pending" },
  ];
  assert.deepEqual(recallOutstanding(recall, lines, removals), { S1: 0, S2: 5 });
});

test("count variance in units and percent, including an empty expected quantity", () => {
  assert.deepEqual(variance(50, 47), { units: -3, percent: -6 });
  assert.deepEqual(variance(0, 0), { units: 0, percent: 0 });
  assert.deepEqual(variance(0, 2), { units: 2, percent: 100 });
  assert.equal(countNeedsReview([{ expected: 100, counted: 99 }]), false);
  assert.equal(countNeedsReview([{ expected: 100, counted: 97 }]), true);
});

test("two-person rule: the recorder can never authorise their own entry", () => {
  const item = { status: "pending", recordedBy: "u-mgr", storeId: "S1" };
  const manager = { id: "u-mgr", role: "store_manager", storeId: "S1" };
  assert.equal(canAuthorise(item, manager).ok, false);
});

test("two-person rule: role and store are both checked", () => {
  const item = { status: "pending", recordedBy: "u-clerk", storeId: "S1" };
  assert.equal(canAuthorise(item, { id: "u-2", role: "clerk", storeId: "S1" }).ok, false);
  assert.equal(canAuthorise(item, { id: "u-3", role: "department_manager", storeId: "S2" }).ok, false);
  assert.equal(canAuthorise(item, { id: "u-4", role: "department_manager", storeId: "S1" }).ok, true);
  assert.equal(canAuthorise(item, { id: "u-5", role: "head_office", storeId: null }).ok, true);
  assert.equal(canAuthorise({ ...item, status: "authorised" }, { id: "u-4", role: "store_manager", storeId: "S1" }).ok, false);
});

test("store staff see only their own store; head office sees all", () => {
  assert.equal(canSeeStore({ role: "clerk", storeId: "S1" }, "S2"), false);
  assert.equal(canSeeStore({ role: "head_office", storeId: null }, "S2"), true);
});

test("money is held in cents and shown in rands", () => {
  assert.equal(formatZAR(123456).replace(/\s/g, " "), "R 1 234,56".replace(/\s/g, " "));
});

test("today is the South African calendar date, not the UTC one", () => {
  // 23:30 UTC on 21 December is 01:30 on 22 December in South Africa.
  assert.equal(todayInSouthAfrica(new Date("2026-12-21T23:30:00Z")), "2026-12-22");
  assert.equal(todayInSouthAfrica(new Date("2026-12-21T21:59:00Z")), "2026-12-21");
});

test("exported CSV cells cannot carry a spreadsheet formula", () => {
  assert.equal(csvCell("=HYPERLINK(1)"), "'=HYPERLINK(1)");
  assert.equal(csvCell("@SUM(A1)"), "'@SUM(A1)");
  assert.equal(csvCell('say "hi", then\r\nleave'), '"say ""hi"", then\r\nleave"');
  assert.equal(csvCell(12), "12");
});

test("a count cannot be approved once the stock it was taken from has changed", () => {
  const lines = [{ lineId: "A", expected: 10, counted: 8 }];
  assert.equal(countStillMatches(lines, () => 10), true);
  assert.equal(countStillMatches(lines, () => 7), false);
});
