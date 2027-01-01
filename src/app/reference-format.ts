export function compactReference(value: string, maxLength = 24) {
  if (value.length <= maxLength) return value;
  return value.slice(0, 12) + '…' + value.slice(-8);
}
