import { MONTH_LONG } from "./dates";
import { longestMonth, type BillFrequency } from "./budget";

/**
 * Lines that must read differently in a browser and in the phone apps, and the checks on a
 * bill's due day. Pure, so each version is tested. Pass Platform.OS.
 */

/** Where the records are kept, in the user's words. */
export function recordsPlace(platform: string): string {
  return platform === "web" ? "this browser" : "this phone";
}

/** The notice after a budget change could not be saved. Only a browser has other tabs. */
export function budgetSaveFailedMessage(platform: string): string {
  const check = "Check the latest budget and available storage, then try again.";
  return platform === "web"
    ? `${check} Another tab may have changed these records.`
    : `${check} If it keeps happening, close Apron Pocket and open it again.`;
}

/** Everything Delete everything removes, so nothing goes without being named. */
export function deleteEverythingSummary(platform: string, counts: { profiles: number; shifts: number } | null): string {
  const profiles = counts ? `${counts.profiles} ${counts.profiles === 1 ? "profile" : "profiles"}` : "… profiles";
  const shifts = counts ? `${counts.shifts} ${counts.shifts === 1 ? "shift" : "shifts"}` : "… shifts";
  return `This removes ${profiles} and ${shifts} from ${recordsPlace(platform)}, along with every role, savings goal, pay stub and saved stub photo, and every budget: bills, envelopes, spending, cash, buffer and tax jar settings. Apron Pocket does not have a copy.`;
}

/** Why a bill's due day cannot be saved, or null when it can. */
export function billDateProblem(frequency: BillFrequency, dueDay: number, dueMonth: number | null): string | null {
  if (frequency === "weekly") return null;
  if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) return "Enter a day from 1 to 31.";
  if (frequency === "monthly") return null;
  if (dueMonth == null || !Number.isInteger(dueMonth) || dueMonth < 1 || dueMonth > 12) return "Enter a month from 1 to 12.";
  const longest = longestMonth(dueMonth);
  if (dueDay > longest) return `${MONTH_LONG[dueMonth - 1]} has ${longest} days. Enter a day from 1 to ${longest}.`;
  return null;
}

/** The note under the day field once the typed day is one that some months do not have. */
export function billDayHint(frequency: BillFrequency, dueDay: number, dueMonth: number | null): string | undefined {
  if (frequency === "monthly" && dueDay >= 29 && dueDay <= 31) return "In a shorter month this bill counts on the month’s last day.";
  if (frequency === "yearly" && dueMonth === 2 && dueDay === 29) return "In a year without Feb 29 this bill counts on Feb 28.";
  return undefined;
}
