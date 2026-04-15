export function toIsoString(value: string | number | Date = new Date()): string {
  return new Date(value).toISOString();
}
