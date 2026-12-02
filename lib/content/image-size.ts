// A JPEG's width and height, read from its header at build time, so
// images get width and height attributes: the browser keeps their space
// while they load and the page doesn't jump about. Returns undefined for
// anything it can't read (the image still shows, just without the
// reserved space).
export function jpegSize(bytes: Uint8Array): { width: number; height: number } | undefined {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return undefined; // not a JPEG
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) return undefined;
    const marker = bytes[offset + 1];
    // Start-of-frame markers (C0–CF, except C4 DHT, C8 JPG and CC DAC)
    // hold the image's size.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return {
        height: (bytes[offset + 5] << 8) | bytes[offset + 6],
        width: (bytes[offset + 7] << 8) | bytes[offset + 8],
      };
    }
    const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
    offset += 2 + length;
  }
  return undefined;
}
