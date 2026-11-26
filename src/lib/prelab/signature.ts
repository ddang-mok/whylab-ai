/** Container signatures only, not image decoding, PDF parsing, or circuit extraction. */
export function hasFileSignature(mime: string, bytes: Uint8Array): boolean {
  const starts = (...values: number[]) => values.every((value, i) => bytes[i] === value);
  switch (mime) {
    case "application/pdf": return starts(37, 80, 68, 70, 45);
    case "image/png": return starts(137, 80, 78, 71, 13, 10, 26, 10);
    case "image/jpeg": return starts(255, 216, 255);
    case "image/webp":
      return starts(82, 73, 70, 70) && [87, 69, 66, 80].every((value, i) => bytes[i + 8] === value);
    default: return false;
  }
}
