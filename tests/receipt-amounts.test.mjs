import assert from "node:assert/strict";
import test from "node:test";
import { validateReceiptAmounts } from "../utils/receipt-amounts.ts";

test("accepts comma and point decimals and preserves signed values", () => {
  assert.deepEqual(validateReceiptAmounts(" 27,45 ", "2.31"), { ok: true, amount: 27.45, vat: 2.31 });
  assert.deepEqual(validateReceiptAmounts("-27.45", "-2,31"), { ok: true, amount: -27.45, vat: -2.31 });
  assert.deepEqual(validateReceiptAmounts(",50", ".05"), { ok: true, amount: 0.5, vat: 0.05 });
});

test("accepts an explicit zero and treats blank VAT as zero", () => {
  assert.deepEqual(validateReceiptAmounts("0", " "), { ok: true, amount: 0, vat: 0 });
});

test("requires an amount", () => {
  assert.deepEqual(validateReceiptAmounts(" ", "2.31"), { ok: false, field: "amount", message: "Vul het bedrag in." });
});

test("rejects malformed, ambiguous or unsafe amounts and VAT before save", () => {
  for (const input of ["abc", "١٢", "1.234,56", "20,123", "€ 20", "2e3", "Infinity", "0x20", "90071992547409,91", "9".repeat(40)]) {
    assert.equal(validateReceiptAmounts(input, "0").field, "amount", input);
    assert.equal(validateReceiptAmounts("25", input).field, "vat", input);
  }
});
