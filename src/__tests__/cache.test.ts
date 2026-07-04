import { hashInput } from "../lib/cache";

describe("Cache Utils", () => {
  it("should generate a consistent 20-character hex hash", async () => {
    const input = { destination: "Kyoto", vibe: "traditional" };
    const hash1 = await hashInput(input);
    const hash2 = await hashInput(input);
    
    expect(hash1).toEqual(hash2);
    expect(hash1).toHaveLength(20);
    expect(typeof hash1).toBe("string");
  });

  it("should normalize input correctly", async () => {
    const input1 = { destination: "Kyoto", vibe: "Traditional" };
    const input2 = { vibe: "traditional", destination: "kyoto" };
    
    const hash1 = await hashInput(input1);
    const hash2 = await hashInput(input2);
    
    expect(hash1).toEqual(hash2);
  });

  it("should generate different hashes for different inputs", async () => {
    const hash1 = await hashInput({ destination: "Kyoto", vibe: "chill" });
    const hash2 = await hashInput({ destination: "Tokyo", vibe: "chill" });
    expect(hash1).not.toBe(hash2);
  });
});
