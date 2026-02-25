import * as XLSX from "xlsx";

export type ConsolidatedInventoryRow = {
  product: string;
  quantity: number;
  transactionType: "INWARD" | "OUTWARD";
  date: string;
  reference: string;
  party: string;
};

const normalizeTxnType = (value: unknown): "INWARD" | "OUTWARD" => {
  const raw = String(value ?? "").trim().toUpperCase();
  if (raw.includes("OUT") || raw.includes("CONSUM")) return "OUTWARD";
  return "INWARD";
};

const parseQty = (value: unknown): number => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, n) : 0;
};

const parseDate = (value: unknown): string => {
  if (value == null || value === "") {
    return new Date().toISOString().split("T")[0];
  }

  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (parsed) {
      const d = new Date(parsed.y, parsed.m - 1, parsed.d);
      return d.toISOString().split("T")[0];
    }
  }

  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) {
    return new Date().toISOString().split("T")[0];
  }
  return d.toISOString().split("T")[0];
};

const getFirst = (row: Record<string, unknown>, keys: string[]): unknown => {
  for (const key of keys) {
    if (row[key] != null && String(row[key]).trim() !== "") return row[key];
  }
  return "";
};

export async function parseConsolidatedInventoryFile(
  file: File
): Promise<ConsolidatedInventoryRow[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) return [];

  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    raw: true,
    defval: "",
  });

  return rows
    .map((row) => {
      const product = String(
        getFirst(row, ["product", "Product", "item_name", "Item Name", "item", "Item"])
      ).trim();
      const quantity = parseQty(
        getFirst(row, ["quantity", "Quantity", "qty", "Qty", "received_stock", "consumed_stock"])
      );
      const transactionType = normalizeTxnType(
        getFirst(row, [
          "transactionType",
          "Transaction Type",
          "type",
          "Type",
          "transaction_type",
          "Direction",
        ])
      );
      const date = parseDate(getFirst(row, ["date", "Date", "transaction_date", "Transaction Date"]));
      const reference = String(getFirst(row, ["reference", "Reference", "ref", "Ref"])).trim();
      const party = String(getFirst(row, ["party", "Party", "supplier", "Supplier"])).trim();

      return {
        product,
        quantity,
        transactionType,
        date,
        reference,
        party,
      };
    })
    .filter((row) => row.product && row.quantity > 0);
}
