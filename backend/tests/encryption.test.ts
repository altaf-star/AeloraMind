import { encrypt, decrypt, safeDecrypt } from "../src/services/encryption.service";

describe("encryption.service", () => {
  it("round-trips a UTF-8 string", () => {
    const plain = "Hello, world! — Aelora 🌿";
    const token = encrypt(plain);
    expect(token).toMatch(/^[0-9a-f]+:[0-9a-f]+:[0-9a-f]+$/);
    expect(decrypt(token)).toBe(plain);
  });

  it("produces a different ciphertext for the same plaintext (random IV)", () => {
    const a = encrypt("same");
    const b = encrypt("same");
    expect(a).not.toBe(b);
  });

  it("safeDecrypt returns empty string on garbage", () => {
    expect(safeDecrypt("not-a-token")).toBe("");
  });

  it("rejects tampered ciphertext via the GCM auth tag", () => {
    const token = encrypt("secret");
    const [iv, tag, data] = token.split(":");
    const tampered = `${iv}:${tag}:${data.replace(/.$/, (c) => (c === "0" ? "1" : "0"))}`;
    expect(() => decrypt(tampered)).toThrow();
  });
});
