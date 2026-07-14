import { z } from "zod";

const unitsSchema = z.number().int().nonnegative().safe();

export type InventorySnapshot = Readonly<{
  onHand: number;
  reserved: number;
  version: number;
}>;

export function availableUnits(snapshot: InventorySnapshot): number {
  return unitsSchema.parse(snapshot.onHand) - unitsSchema.parse(snapshot.reserved);
}

export function reserveInventory(
  snapshot: InventorySnapshot,
  quantity: number,
  expectedVersion: number,
): InventorySnapshot {
  const units = z.number().int().positive().safe().parse(quantity);
  if (snapshot.version !== expectedVersion) throw new Error("INVENTORY_VERSION_CONFLICT");
  if (availableUnits(snapshot) < units) throw new Error("INSUFFICIENT_STOCK");
  return { ...snapshot, reserved: snapshot.reserved + units, version: snapshot.version + 1 };
}

export function releaseInventory(
  snapshot: InventorySnapshot,
  quantity: number,
  expectedVersion: number,
): InventorySnapshot {
  const units = z.number().int().positive().safe().parse(quantity);
  if (snapshot.version !== expectedVersion) throw new Error("INVENTORY_VERSION_CONFLICT");
  if (snapshot.reserved < units) throw new Error("RESERVATION_UNDERFLOW");
  return { ...snapshot, reserved: snapshot.reserved - units, version: snapshot.version + 1 };
}

export function consumeReservation(
  snapshot: InventorySnapshot,
  quantity: number,
  expectedVersion: number,
): InventorySnapshot {
  const units = z.number().int().positive().safe().parse(quantity);
  if (snapshot.version !== expectedVersion) throw new Error("INVENTORY_VERSION_CONFLICT");
  if (snapshot.reserved < units || snapshot.onHand < units) throw new Error("RESERVATION_UNDERFLOW");
  return {
    ...snapshot,
    onHand: snapshot.onHand - units,
    reserved: snapshot.reserved - units,
    version: snapshot.version + 1,
  };
}

