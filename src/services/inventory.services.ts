import { TRANSACTIONS_API } from "../modules/inventory/api";

export type TransactionMode = "receive" | "consume";

export interface InventoryTransactionInput {
  itemId: string | number;
  quantity: string | number;
  transactionDate: string;
  supplier?: string;
  reference?: string;
  notes?: string;
  department?: string;
  purpose?: string;
}

const toParams = (input: InventoryTransactionInput, mode: TransactionMode) => {
  const params = new URLSearchParams({
    item_id: String(input.itemId),
    quantity: String(input.quantity),
    transaction_date: input.transactionDate,
    notes: input.notes || "",
  });

  if (mode === "receive") {
    params.set("supplier", input.supplier || "");
    params.set("reference", input.reference || "");
    return params;
  }

  params.set("department", input.department || input.reference || "");
  params.set("purpose", input.purpose || input.department || input.reference || "");
  return params;
};

export const inventoryService = {
  receive: (input: InventoryTransactionInput) =>
    `${TRANSACTIONS_API}/receive?${toParams(input, "receive").toString()}`,
  consume: (input: InventoryTransactionInput) =>
    `${TRANSACTIONS_API}/consume?${toParams(input, "consume").toString()}`,
};

