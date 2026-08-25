import type { Dayjs } from "@calcom/dayjs";
import dayjs from "@calcom/dayjs";

export type BusinessHours = {
  /** First hour (0-23) of the business day. A slot starting before it is outside business hours. */
  startHour: number;
  /** Closing hour (0-23) of the business day. A slot starting at or after it is outside business hours. */
  endHour: number;
  /** Days considered business days, as dayjs day numbers (0 = Sunday, 6 = Saturday). */
  weekdays: number[];
};

export const DEFAULT_BUSINESS_HOURS: BusinessHours = {
  startHour: 8,
  endHour: 18,
  weekdays: [1, 2, 3, 4, 5],
};

function _getSlotInTimeZone(slotInIso: string, timeZone: string): Dayjs | null {
  try {
    const slot = dayjs(slotInIso).tz(timeZone);
    return slot.isValid() ? slot : null;
  } catch {
    // dayjs throws on a timezone the runtime doesn't know about
    return null;
  }
}

/**
 * Checks whether a time slot starts outside of business hours, as seen from the booker's timezone.
 * The slot remains bookable, this is only used to warn the booker about an unusual time.
 * It should never give a false positive, false negatives are fine.
 * @returns boolean - true if the slot is outside business hours, false otherwise or when it can't be determined.
 */
export const isOutsideBusinessHours = ({
  slotInIso,
  timeZone,
  businessHours = DEFAULT_BUSINESS_HOURS,
}: {
  slotInIso: string | null | undefined;
  timeZone: string;
  businessHours?: BusinessHours;
}) => {
  if (!slotInIso) return false;

  const slot = _getSlotInTimeZone(slotInIso, timeZone);
  // An unknown timezone or an unparseable slot would make the check meaningless, so we don't warn at all
  if (!slot) return false;

  if (!businessHours.weekdays.includes(slot.day())) return true;

  return slot.hour() < businessHours.startHour || slot.hour() >= businessHours.endHour;
};
