import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { GET as getCatalog } from "@/app/api/catalog/route";
import { GET as getHealth } from "@/app/api/health/route";

async function filesUnder(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const absolute = path.join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(absolute) : [absolute];
  }));
  return nested.flat();
}

describe("public surface", () => {
  it("returns no unpublished catalog records or internal status metadata", async () => {
    const response = await getCatalog();
    const body = await response.text();
    expect(JSON.parse(body)).toEqual({ products: [] });
    expect(body).not.toMatch(/NEEDS_REVIEW|missing_fields|review_flags|price_status/i);
  });

  it("keeps health output operational and non-technical", async () => {
    const response = getHealth();
    expect(await response.json()).toEqual({ status: "ok" });
  });

  it("contains no internal documents, dumps, or credentials in public assets", async () => {
    const publicRoot = path.resolve("public");
    const files = await filesUnder(publicRoot);
    const relative = files.map((file) => path.relative(publicRoot, file));
    expect(relative).not.toContain("media/review/README.md");
    expect(relative.filter((file) => /\.(?:md|csv|env|pem|key|p12|pfx|bak|dump)$/i.test(file))).toEqual([]);

    for (const file of files.filter((candidate) => /\.(?:txt|json|js|css|html)$/i.test(candidate))) {
      const content = await readFile(file, "utf8");
      expect(content).not.toMatch(/HANDOFF_|THREAT_MODEL|MISSING_DATA|PRIVATE_KEY|DATABASE_URL|C:\\Users\\/i);
    }
  });
});
