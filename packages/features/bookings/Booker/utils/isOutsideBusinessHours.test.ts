import { describe, expect, it } from "vitest";
import { isOutsideBusinessHours } from "./isOutsideBusinessHours";

describe("isOutsideBusinessHours", () => {
  it("should return false for a slot inside business hours", () => {
    // Thursday 10:00 in Sao Paulo (UTC-3)
    expect(
      isOutsideBusinessHours({
        slotInIso: "2024-02-08T13:00:00.000Z",
        timeZone: "America/Sao_Paulo",
      })
    ).toBe(false);
  });

  it("should return true for a slot before the business day starts", () => {
    // Thursday 06:00 in Sao Paulo
    expect(
      isOutsideBusinessHours({
        slotInIso: "2024-02-08T09:00:00.000Z",
        timeZone: "America/Sao_Paulo",
      })
    ).toBe(true);
  });

  it("should return true for a slot starting at the closing hour", () => {
    // Thursday 18:00 in Sao Paulo
    expect(
      isOutsideBusinessHours({
        slotInIso: "2024-02-08T21:00:00.000Z",
        timeZone: "America/Sao_Paulo",
      })
    ).toBe(true);
  });

  it("should return false for a slot starting just before the closing hour", () => {
    // Thursday 17:45 in Sao Paulo
    expect(
      isOutsideBusinessHours({
        slotInIso: "2024-02-08T20:45:00.000Z",
        timeZone: "America/Sao_Paulo",
      })
    ).toBe(false);
  });

  it("should return true for a slot on a weekend", () => {
    // Saturday 10:00 in Sao Paulo
    expect(
      isOutsideBusinessHours({
        slotInIso: "2024-02-10T13:00:00.000Z",
        timeZone: "America/Sao_Paulo",
      })
    ).toBe(true);
  });

  it("should evaluate the slot in the booker's timezone", () => {
    const slotInIso = "2024-02-08T13:00:00.000Z";

    // Thursday 10:00 in Sao Paulo, but 22:00 in Tokyo
    expect(isOutsideBusinessHours({ slotInIso, timeZone: "America/Sao_Paulo" })).toBe(false);
    expect(isOutsideBusinessHours({ slotInIso, timeZone: "Asia/Tokyo" })).toBe(true);
  });

  it("should respect custom business hours", () => {
    // Saturday 20:00 in Sao Paulo
    expect(
      isOutsideBusinessHours({
        slotInIso: "2024-02-10T23:00:00.000Z",
        timeZone: "America/Sao_Paulo",
        businessHours: { startHour: 9, endHour: 22, weekdays: [0, 1, 2, 3, 4, 5, 6] },
      })
    ).toBe(false);
  });

  it("should return false when there is no slot selected", () => {
    expect(isOutsideBusinessHours({ slotInIso: null, timeZone: "America/Sao_Paulo" })).toBe(false);
  });

  it("should return false for an unparseable slot", () => {
    expect(isOutsideBusinessHours({ slotInIso: "not-a-date", timeZone: "America/Sao_Paulo" })).toBe(false);
  });

  it("should return false for an unknown timezone", () => {
    expect(
      isOutsideBusinessHours({ slotInIso: "2024-02-08T13:00:00.000Z", timeZone: "Not/A_Timezone" })
    ).toBe(false);
  });
});
