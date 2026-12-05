import assert from "node:assert/strict";
import test from "node:test";
import { insertReceiptBooking } from "../utils/receipt-booking.ts";

test("confirmed rejection removes its upload; a retry leaves one booking and one attached file", async () => {
  const files = new Set(["user/unrelated.pdf", "user/failed.pdf"]);
  const bookings = [];
  const remove = async (path) => files.delete(path);

  const first = await insertReceiptBooking("user/failed.pdf",
    async () => ({ status: 409, error: { code: "23505" } }), remove);
  assert.equal(first, "rejected");
  assert.deepEqual([...files], ["user/unrelated.pdf"]);

  files.add("user/retry.pdf");
  const second = await insertReceiptBooking("user/retry.pdf", async () => {
    bookings.push("user/retry.pdf");
    return { status: 201, error: null };
  }, remove);
  assert.equal(second, "saved");
  assert.deepEqual(bookings, ["user/retry.pdf"]);
  assert.deepEqual([...files], ["user/unrelated.pdf", "user/retry.pdf"]);
});

test("unknown, server or lost responses never remove a potentially attached receipt", async () => {
  const remove = async () => assert.fail("must not delete");
  for (const result of [
    { status: 0, error: { code: "" } },
    { status: 503, error: { code: "23505" } },
    { status: 409, error: { code: "PGRST999" } },
  ]) {
    assert.equal(await insertReceiptBooking("user/file.pdf", async () => result, remove), "uncertain");
  }
  assert.equal(await insertReceiptBooking("user/file.pdf", async () => {
    throw new TypeError("response lost after commit");
  }, remove), "uncertain");
});

test("rejection without a file does not touch storage", async () => {
  assert.equal(await insertReceiptBooking(null,
    async () => ({ status: 403, error: { code: "42501" } }),
    async () => assert.fail("no file to remove")), "rejected");
});

test("an unconfirmed deletion is not reported as cleaned up", async () => {
  const reject = async () => ({ status: 400, error: { code: "23514" } });
  assert.equal(await insertReceiptBooking("user/file.pdf", reject, async () => false), "cleanup-failed");
  assert.equal(await insertReceiptBooking("user/file.pdf", reject, async () => {
    throw new Error("storage unavailable");
  }), "cleanup-failed");
});
