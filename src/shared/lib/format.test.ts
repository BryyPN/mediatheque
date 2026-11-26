import { describe, expect, test } from "vitest";
import { addDays, daysUntil, formatDate, formatDueIn, toIsoDate } from "./format";

const today = new Date(2026, 10, 26, 15, 0); // 26 novembre 2026, heure locale

describe("format", () => {
  test("formatDate", () => {
    expect(formatDate("2026-12-09")).toBe("9 décembre 2026");
  });

  test("daysUntil", () => {
    expect(daysUntil("2026-12-10", today)).toBe(14);
    expect(daysUntil("2026-11-21", today)).toBe(-5);
    expect(daysUntil("2026-11-26", today)).toBe(0);
  });

  test("formatDueIn", () => {
    expect(formatDueIn("2026-11-27", today)).toBe("demain");
    expect(formatDueIn("2026-12-10", today)).toBe("dans 14 jours");
    expect(formatDueIn("2026-11-23", today)).toBe("il y a 3 jours");
  });

  test("addDays ne modifie pas sa date", () => {
    const start = new Date(2026, 10, 26);
    const result = addDays(start, 21);
    expect(start.getDate()).toBe(26);
    expect(result).not.toBe(start);
    expect(toIsoDate(result)).toBe("2026-12-17");
  });

  test("toIsoDate à 0 h 30 reste le même jour", () => {
    expect(toIsoDate(new Date(2026, 0, 1, 0, 30))).toBe("2026-01-01");
  });
});
