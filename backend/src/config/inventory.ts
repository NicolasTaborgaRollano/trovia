/**
 * Inventory control stays disabled until real stock values have been loaded.
 * Enable it in the backend process environment only after that data is ready.
 */
export function isInventoryControlEnabled(
  configuredValue = process.env.INVENTORY_CONTROL_ENABLED
): boolean {
  return configuredValue === "true";
}

export class InventoryAvailabilityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InventoryAvailabilityError";
  }
}

export function assertRequestedStock(
  quantity: number,
  stock: number,
  productName = "El producto"
): void {
  if (
    !Number.isSafeInteger(quantity) ||
    quantity <= 0 ||
    !Number.isSafeInteger(stock) ||
    stock < 0
  ) {
    throw new InventoryAvailabilityError(
      "La cantidad o el inventario del producto no son válidos."
    );
  }

  if (quantity > stock) {
    if (stock === 0) {
      throw new InventoryAvailabilityError(`${productName} está agotado.`);
    }

    throw new InventoryAvailabilityError(
      `Solo quedan ${stock} unidades disponibles de ${productName}.`
    );
  }
}
