type InsertResult = { error: { code?: string } | null; status: number };

type BookingOutcome = "saved" | "rejected" | "uncertain" | "cleanup-failed";

// These PostgreSQL statement errors confirm rejection. A missing or
// unexpected response doesn't tell us whether the row has been committed.
const rejectedCodes = new Set(["22003", "22P02", "23502", "23503", "23505", "23514", "42501"]);

export async function insertReceiptBooking(
  receiptPath: string | null,
  insert: () => PromiseLike<InsertResult>,
  remove: (path: string) => PromiseLike<boolean>,
): Promise<BookingOutcome> {
  let response: InsertResult;
  try {
    response = await insert();
  } catch {
    return "uncertain";
  }

  if (!response.error && response.status >= 200 && response.status < 300) return "saved";
  if (
    !response.error?.code ||
    response.status < 400 ||
    response.status >= 500 ||
    !rejectedCodes.has(response.error.code)
  ) {
    return "uncertain";
  }

  if (!receiptPath) return "rejected";
  try {
    return (await remove(receiptPath)) ? "rejected" : "cleanup-failed";
  } catch {
    return "cleanup-failed";
  }
}
