import fs from "node:fs";
import path from "node:path";
import { eventsManifest } from "./manifest";

describe("Events module contract tests", () => {
  it("declares valid manifest metadata", () => {
    expect(eventsManifest.id).toBe("events");
    expect(eventsManifest.basePath).toBe("/api/events");
    expect(eventsManifest.featureFlag).toBe("ENABLE_EVENTS_MODULE");
    expect(eventsManifest.dependsOn.length).toBeGreaterThan(0);
    expect(Array.isArray(eventsManifest.emits)).toBe(true);
    expect(Array.isArray(eventsManifest.listensTo)).toBe(true);
  });

  it("enforces module boundary rules (no direct cross-module imports)", () => {
    const files = fs
      .readdirSync(__dirname)
      .filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"));

    const forbidden = [
      /from\s+["']\.\.\/notifications/,
      /from\s+["']\.\.\/communities/,
      /from\s+["']\.\.\/auth/,
    ];

    for (const file of files) {
      const content = fs.readFileSync(path.join(__dirname, file), "utf8");
      for (const rule of forbidden) {
        expect(rule.test(content)).toBe(false);
      }
    }
  });
});
