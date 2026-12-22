import assert from "node:assert/strict";
import test from "node:test";

import {
  assertRequestedStock,
  isInventoryControlEnabled,
} from "../../src/config/inventory.ts";

test("inventory control stays off until explicitly enabled", () => {
  assert.equal(isInventoryControlEnabled(undefined), false);
  assert.equal(isInventoryControlEnabled("false"), false);
  assert.equal(isInventoryControlEnabled("TRUE"), false);
  assert.equal(isInventoryControlEnabled("true"), true);
});

test("allows a quantity within available stock", () => {
  assert.doesNotThrow(() => assertRequestedStock(3, 3, "Chaqueta"));
});

test("rejects a quantity above available stock", () => {
  assert.throws(
    () => assertRequestedStock(4, 3, "Chaqueta"),
    /Solo quedan 3 unidades disponibles de Chaqueta\./
  );
});

test("rejects zero stock as unavailable", () => {
  assert.throws(
    () => assertRequestedStock(1, 0, "Bolso"),
    /Bolso está agotado\./
  );
});

test("rejects invalid quantities and stock values", () => {
  assert.throws(() => assertRequestedStock(0, 2));
  assert.throws(() => assertRequestedStock(1.5, 2));
  assert.throws(() => assertRequestedStock(1, -1));
});
