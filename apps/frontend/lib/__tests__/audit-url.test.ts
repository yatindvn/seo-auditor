import { describe, expect, it } from "vitest";

import { normalizeAuditUrl } from "@/lib/audit-url";

describe("normalizeAuditUrl", () => {
  it.each([
    ["example.com", "https://example.com"],
    ["  example.com/blog  ", "https://example.com/blog"],
    ["http://example.com", "http://example.com"],
    ["https://shop.example.co.uk/a?b=1", "https://shop.example.co.uk/a?b=1"],
    ["HTTPS://Example.com", "https://example.com"],
    ["localhost:3000", "https://localhost:3000"],
  ])("accepts %s", (input, expected) => {
    expect(normalizeAuditUrl(input)).toBe(expected);
  });

  it.each(["", "   ", "not a url", "example", "ftp://example.com", "javascript:alert(1)", "http://", "exa mple.com"])(
    "rejects %j", (input) => {
      expect(normalizeAuditUrl(input)).toBeNull();
    });
});
