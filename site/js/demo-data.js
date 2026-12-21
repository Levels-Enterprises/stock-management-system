// Demonstration data only. Every store, person, product and batch below is made
// up. Expiry dates are set relative to the day the demo is opened, so there is
// always something near expiry to show.
import { addDays } from "./logic.js";

export const STORES = [
  { id: "S01", name: "Branch 01", region: "Gauteng" },
  { id: "S02", name: "Branch 02", region: "Gauteng" },
  { id: "S03", name: "Branch 03", region: "KwaZulu-Natal" },
  { id: "S04", name: "Branch 04", region: "Western Cape" },
];

export const DEPARTMENTS = ["Dairy", "Bakery", "Fresh produce", "Butchery", "Grocery", "Health and beauty"];

export const USERS = [
  { id: "u-ho", name: "Head office analyst", role: "head_office", storeId: null },
  { id: "u-sm1", name: "Store manager, Branch 01", role: "store_manager", storeId: "S01" },
  { id: "u-dm1", name: "Dairy manager, Branch 01", role: "department_manager", storeId: "S01" },
  { id: "u-ck1", name: "Shelf clerk, Branch 01", role: "clerk", storeId: "S01" },
  { id: "u-sm2", name: "Store manager, Branch 02", role: "store_manager", storeId: "S02" },
  { id: "u-ck2", name: "Shelf clerk, Branch 02", role: "clerk", storeId: "S02" },
];

export const ROLE_LABEL = {
  head_office: "Head office",
  store_manager: "Store manager",
  department_manager: "Department manager",
  clerk: "Clerk",
};

const PRODUCTS = [
  { sku: "DAI-MLK-2L", name: "Full cream milk 2 L", department: "Dairy", unitCostCents: 3299 },
  { sku: "DAI-YOG-1K", name: "Plain yoghurt 1 kg", department: "Dairy", unitCostCents: 4199 },
  { sku: "DAI-CHS-900", name: "Cheddar cheese 900 g", department: "Dairy", unitCostCents: 11999 },
  { sku: "BAK-BRD-700", name: "Brown bread 700 g", department: "Bakery", unitCostCents: 1899 },
  { sku: "BAK-RLS-6", name: "Bread rolls, 6 pack", department: "Bakery", unitCostCents: 2499 },
  { sku: "FRP-SPN-1", name: "Spinach bunch", department: "Fresh produce", unitCostCents: 1599 },
  { sku: "FRP-TOM-1K", name: "Tomatoes 1 kg", department: "Fresh produce", unitCostCents: 2899 },
  { sku: "BUT-MNC-500", name: "Beef mince 500 g", department: "Butchery", unitCostCents: 6499 },
  { sku: "BUT-CHK-2K", name: "Chicken portions 2 kg", department: "Butchery", unitCostCents: 10999 },
  { sku: "GRO-PNB-400", name: "Peanut butter 400 g", department: "Grocery", unitCostCents: 3999 },
  { sku: "GRO-BBF-1K", name: "Baby cereal 1 kg", department: "Grocery", unitCostCents: 8999 },
  { sku: "HB-SUN-200", name: "Sunscreen SPF 50, 200 ml", department: "Health and beauty", unitCostCents: 15999 },
];

// [sku, batch, days to expiry, quantity] per store.
const STOCK = {
  S01: [
    ["DAI-MLK-2L", "M2412A", -1, 6], ["DAI-MLK-2L", "M2419C", 2, 24], ["DAI-YOG-1K", "Y8810", 5, 18],
    ["DAI-CHS-900", "C3301", 40, 30], ["BAK-BRD-700", "B1221", 0, 14], ["BAK-RLS-6", "R1220", 1, 9],
    ["FRP-SPN-1", "SP-77", 1, 20], ["FRP-TOM-1K", "TM-31", 6, 35], ["BUT-MNC-500", "MN-552", 3, 16],
    ["BUT-CHK-2K", "CK-908", 9, 22], ["GRO-PNB-400", "PB-4471", 210, 60], ["GRO-BBF-1K", "BF-2207", 120, 25],
    ["HB-SUN-200", "SN-0091", 300, 12], ["BAK-RLS-6", "R1218", -1, 5],
  ],
  S02: [
    ["DAI-MLK-2L", "M2419C", 2, 30], ["DAI-YOG-1K", "Y8811", 7, 10], ["BAK-BRD-700", "B1221", 0, 11],
    ["FRP-TOM-1K", "TM-32", 4, 28], ["BUT-MNC-500", "MN-553", -2, 4], ["BUT-CHK-2K", "CK-908", 9, 15],
    ["GRO-PNB-400", "PB-4471", 210, 44], ["GRO-BBF-1K", "BF-2207", 120, 18],
  ],
  S03: [
    ["DAI-MLK-2L", "M2420A", 4, 40], ["DAI-CHS-900", "C3301", 40, 12], ["BAK-RLS-6", "R1221", 2, 15],
    ["FRP-SPN-1", "SP-78", 0, 8], ["BUT-MNC-500", "MN-554", 6, 20], ["GRO-BBF-1K", "BF-2207", 120, 9],
    ["HB-SUN-200", "SN-0091", 300, 7],
  ],
  S04: [
    ["DAI-MLK-2L", "M2420B", 5, 26], ["DAI-YOG-1K", "Y8810", 5, 6], ["BAK-BRD-700", "B1222", 1, 18],
    ["FRP-TOM-1K", "TM-33", 8, 30], ["BUT-CHK-2K", "CK-911", -1, 3], ["GRO-PNB-400", "PB-4472", 230, 50],
  ],
};

export function seed(today) {
  const lines = [];
  for (const [storeId, rows] of Object.entries(STOCK)) {
    rows.forEach(([sku, batch, days, qty], i) => {
      lines.push({ id: `${storeId}-L${i + 1}`, storeId, sku, batch, expiry: addDays(today, days), qty });
    });
  }
  const now = `${today}T07:30:00Z`;
  return {
    version: 1,
    seededOn: today,
    products: PRODUCTS,
    lines,
    removals: [
      { id: "R-1", lineId: "S01-L1", storeId: "S01", qty: 6, reason: "expired", recordedBy: "u-ck1", recordedAt: now, status: "pending", authorisedBy: null, decidedAt: null },
    ],
    counts: [],
    recalls: [
      {
        id: "RC-1",
        sku: "GRO-BBF-1K",
        batches: ["BF-2207"],
        reason: "Supplier notice: possible foreign object in packaging (demonstration only).",
        issuedBy: "u-ho",
        issuedAt: now,
        status: "open",
      },
    ],
    audit: [
      { at: now, userId: "u-ho", storeId: null, action: "Recall issued", detail: "GRO-BBF-1K batch BF-2207" },
      { at: now, userId: "u-ck1", storeId: "S01", action: "Removal recorded", detail: "6 x DAI-MLK-2L batch M2412A (expired)" },
    ],
  };
}
