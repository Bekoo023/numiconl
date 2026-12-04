function parseEuro(value: string): number | null {
  const clean = value.trim();
  const match = clean.match(/^(-?)(?:(\d+)(?:[,.](\d{1,2}))?|[,.](\d{1,2}))$/);
  if (!match) return null;

  const [, sign, euros = "0", fractional, fractionalOnly] = match;
  const cents = (fractional ?? fractionalOnly ?? "").padEnd(2, "0");
  const number = Number(`${sign}${euros}.${cents}`);
  const normalizedEuros = euros.replace(/^0+(?=\d)/, "");
  if (!Number.isSafeInteger(Math.round(number * 100))) return null;
  const [serializedEuros, serializedCents = ""] = String(Math.abs(number)).split(".");
  if (serializedEuros !== normalizedEuros || serializedCents.padEnd(2, "0") !== cents) return null;
  return number === 0 ? 0 : number;
}

type ReceiptAmounts =
  | { ok: true; amount: number; vat: number }
  | { ok: false; field: "amount" | "vat"; message: string };

export function validateReceiptAmounts(amountInput: string, vatInput: string): ReceiptAmounts {
  const amount = parseEuro(amountInput);
  if (amount === null) {
    return {
      ok: false,
      field: "amount",
      message: amountInput.trim()
        ? "Vul een geldig bedrag in, bijvoorbeeld 27,45."
        : "Vul het bedrag in.",
    };
  }

  const vat = vatInput.trim() ? parseEuro(vatInput) : 0;
  if (vat === null) {
    return { ok: false, field: "vat", message: "Vul een geldig btw-bedrag in, bijvoorbeeld 2,31, of laat dit veld leeg." };
  }

  return { ok: true, amount, vat };
}
