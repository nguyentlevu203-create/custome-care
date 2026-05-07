export function maskPii(input: string): string {
  return input
    .replace(/\b0\d{9,10}\b/g, "[PHONE]")
    .replace(/\b\+84\d{8,10}\b/g, "[PHONE]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[EMAIL]")
    .replace(/\b(?:DH|OD|ORDER|ORD)[-_]?\d{4,}\b/gi, "[ORDER_ID]")
    .replace(/\b\d{8,}\b/g, "[LONG_NUMBER]");
}
