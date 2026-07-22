export interface PlacementSlotState {
  expectedToken: string
  filled: boolean
}

export function findPointTargetSlot(slots: PlacementSlotState[]) {
  const index = slots.findIndex((slot) => !slot.filled)
  return index >= 0 ? index : null
}

export function canPlaceTile(
  tileLabel: string,
  targetSlotIndex: number,
  slots: PlacementSlotState[],
) {
  const slot = slots[targetSlotIndex]
  return Boolean(slot && !slot.filled && slot.expectedToken === tileLabel)
}

export function isPlacementComplete(slots: PlacementSlotState[]) {
  return slots.length > 0 && slots.every((slot) => slot.filled)
}
