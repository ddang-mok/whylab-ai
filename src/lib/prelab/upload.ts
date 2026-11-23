import { MAX_FILE_BYTES, type UploadInput } from "./model";
export function validateUpload(file: UploadInput): Uint8Array {
  const prefix = `data:${file.mime};base64,`;
  if (!file.data.startsWith(prefix)) throw new Error("INVALID_FILE");
  const encoded = file.data.slice(prefix.length);
  if (
    !encoded ||
    encoded.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]*={0,2}$/.test(encoded)
  )
    throw new Error("INVALID_FILE");
  const bytes = Buffer.from(encoded, "base64");
  if (bytes.toString("base64") !== encoded) throw new Error("INVALID_FILE");
  if (bytes.length > MAX_FILE_BYTES) throw new Error("PAYLOAD_TOO_LARGE");
  const starts = (...values: number[]) =>
    values.every((v, i) => bytes[i] === v);
  const valid =
    file.mime === "application/pdf"
      ? bytes.subarray(0, 5).toString() === "%PDF-"
      : file.mime === "image/png"
        ? starts(137, 80, 78, 71, 13, 10, 26, 10)
        : file.mime === "image/jpeg"
          ? starts(255, 216, 255)
          : bytes.subarray(0, 4).toString() === "RIFF" &&
            bytes.subarray(8, 12).toString() === "WEBP";
  if (!valid) throw new Error("INVALID_FILE");
  return bytes;
}
