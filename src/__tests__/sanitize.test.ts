import { sanitizeForPrompt } from "../lib/agents/prompts";

describe("Sanitize Utils", () => {
  it("should strip control characters", () => {
    const input = "Hello\x00\x08 World";
    expect(sanitizeForPrompt(input)).toBe("Hello World");
  });

  it("should strip triple-backtick injections", () => {
    const input = "Tell me about ```javascript alert(1) ``` Tokyo";
    expect(sanitizeForPrompt(input)).toBe("Tell me about javascript alert(1)  Tokyo");
  });

  it("should strip script tags", () => {
    const input = "London <script>alert(1)</script> is cool";
    expect(sanitizeForPrompt(input)).toBe("London  is cool");
  });

  it("should truncate long strings", () => {
    const input = "a".repeat(300);
    expect(sanitizeForPrompt(input).length).toBe(200);
  });
});
