import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { proxy } from "@/proxy";

describe("request security policy", () => {
  it("creates a per-request nonce and restrictive CSP", () => {
    const response = proxy(new NextRequest("https://shop.example.test/catalog"));
    const policy = response.headers.get("content-security-policy");

    expect(policy).toContain("default-src 'self'");
    expect(policy).toMatch(/script-src 'self' 'nonce-[^']+'/);
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).not.toContain("Access-Control-Allow-Origin");
  });
});
