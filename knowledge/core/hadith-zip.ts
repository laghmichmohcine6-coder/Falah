import { inflateRawSync } from 'node:zlib';
import { MAX_BYTES, requireCondition, sha256, decodeUtf8 } from './safety.ts';

export function zipCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++)
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Narrow reader for the verified official single-SQLite ZIP distribution.
// No filesystem extraction, ZIP64, encryption, links, descriptors or executable entries.
export function inspectHadithZip(bytes: Buffer) {
  const valid = (condition: unknown) =>
    requireCondition(condition, 'HADITH_ZIP_UNSAFE_OR_UNSUPPORTED');
  valid(bytes.length >= 22 && bytes.length <= MAX_BYTES);
  const span = (offset: number, length: number) => {
    valid(
      Number.isSafeInteger(offset) &&
        offset >= 0 &&
        length >= 0 &&
        offset + length <= bytes.length,
    );
  };
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--)
    if (
      bytes.readUInt32LE(i) === 0x06054b50 &&
      i + 22 + bytes.readUInt16LE(i + 20) === bytes.length
    ) {
      end = i;
      break;
    }
  valid(end >= 0);
  valid(bytes.readUInt16LE(end + 4) === 0 && bytes.readUInt16LE(end + 6) === 0);
  valid(
    bytes.readUInt16LE(end + 8) === 1 && bytes.readUInt16LE(end + 10) === 1,
  );
  const centralSize = bytes.readUInt32LE(end + 12),
    central = bytes.readUInt32LE(end + 16);
  span(central, 46);
  valid(
    central + centralSize === end && bytes.readUInt32LE(central) === 0x02014b50,
  );
  const flags = bytes.readUInt16LE(central + 8),
    method = bytes.readUInt16LE(central + 10);
  const crc = bytes.readUInt32LE(central + 16),
    compressedSize = bytes.readUInt32LE(central + 20),
    size = bytes.readUInt32LE(central + 24);
  const nameLength = bytes.readUInt16LE(central + 28),
    extraLength = bytes.readUInt16LE(central + 30),
    commentLength = bytes.readUInt16LE(central + 32);
  valid(46 + nameLength + extraLength + commentLength === centralSize);
  valid(
    bytes.readUInt16LE(central + 34) === 0 &&
      bytes.readUInt32LE(central + 42) === 0,
  );
  const mode = bytes.readUInt32LE(central + 38) >>> 16;
  valid((mode & 0xf000) === 0 || (mode & 0xf000) === 0x8000);
  valid((flags === 0 || flags === 0x800) && (method === 0 || method === 8));
  valid(
    size >= 100 &&
      size <= MAX_BYTES &&
      compressedSize > 0 &&
      size <= compressedSize * 200,
  );
  span(central + 46, nameLength + extraLength + commentLength);
  const nameBytes = bytes.subarray(central + 46, central + 46 + nameLength);
  const filename = decodeUtf8(nameBytes);
  valid(/^[A-Za-z0-9][A-Za-z0-9._-]*\.(sqlite|sqlite3|db)$/.test(filename));
  const checkExtra = (offset: number, length: number) => {
    const limit = offset + length;
    while (offset < limit) {
      valid(offset + 4 <= limit);
      const tag = bytes.readUInt16LE(offset),
        count = bytes.readUInt16LE(offset + 2);
      valid(tag !== 1 && offset + 4 + count <= limit);
      offset += 4 + count;
    }
  };
  checkExtra(central + 46 + nameLength, extraLength);
  span(0, 30);
  valid(bytes.readUInt32LE(0) === 0x04034b50);
  valid(
    bytes.readUInt16LE(6) === flags &&
      bytes.readUInt16LE(8) === method &&
      bytes.readUInt32LE(14) === crc &&
      bytes.readUInt32LE(18) === compressedSize &&
      bytes.readUInt32LE(22) === size,
  );
  const localName = bytes.readUInt16LE(26),
    localExtra = bytes.readUInt16LE(28);
  span(30, localName + localExtra);
  valid(
    localName === nameLength &&
      bytes.subarray(30, 30 + localName).equals(nameBytes),
  );
  checkExtra(30 + localName, localExtra);
  const dataOffset = 30 + localName + localExtra;
  valid(dataOffset + compressedSize === central);
  const compressed = bytes.subarray(dataOffset, central);
  let data: Buffer;
  try {
    if (method === 8) {
      const result = inflateRawSync(compressed, {
        maxOutputLength: size,
        info: true,
      }) as unknown as { buffer: Buffer; engine: { bytesWritten: number } };
      valid(result.engine.bytesWritten === compressedSize);
      data = result.buffer;
    } else data = Buffer.from(compressed);
  } catch {
    requireCondition(false, 'HADITH_ZIP_DECOMPRESSION_FAILED');
  }
  valid(data!.length === size && zipCrc32(data!) === crc);
  valid(data!.subarray(0, 16).equals(Buffer.from('SQLite format 3\0')));
  return {
    filename,
    byteLength: size,
    sha256: sha256(data!),
    compressedSize,
    crc32: crc.toString(16).padStart(8, '0'),
    data: data!,
  };
}
