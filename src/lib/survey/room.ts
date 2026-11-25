export const ROOM_RE = /^[a-z0-9]{10}$/;

const ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";

export function isRoomId(value: string) {
  return ROOM_RE.test(value);
}

export function makeRoomId() {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join("");
}
