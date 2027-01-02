import { billDateProblem, billDayHint, budgetSaveFailedMessage, deleteEverythingSummary, recordsPlace } from "../src/calc/wording";

const fs = require("fs") as { readFileSync: (file: string, encoding: "utf8") => string };

describe("wording that depends on where the app runs", () => {
  test("records live in a browser on the web and on a phone in the apps", () => {
    expect(recordsPlace("web")).toBe("this browser");
    expect(recordsPlace("ios")).toBe("this phone");
    expect(recordsPlace("android")).toBe("this phone");
  });

  test("only the web copy blames another tab for a failed budget save", () => {
    expect(budgetSaveFailedMessage("web")).toContain("Another tab may have changed these records.");
    for (const phone of ["ios", "android"]) {
      expect(budgetSaveFailedMessage(phone)).not.toMatch(/tab|browser/i);
      expect(budgetSaveFailedMessage(phone)).toContain("close Apron Pocket and open it again");
    }
  });

  test("Delete everything names all that goes, and the right place", () => {
    const web = deleteEverythingSummary("web", { profiles: 1, shifts: 2 });
    expect(web).toContain("1 profile and 2 shifts from this browser");
    expect(web).not.toContain("phone");
    const phone = deleteEverythingSummary("ios", { profiles: 2, shifts: 1 });
    expect(phone).toContain("2 profiles and 1 shift from this phone");
    for (const text of [web, phone]) {
      for (const word of ["role", "savings goal", "pay stub", "photo", "bills", "envelopes", "spending", "cash", "tax jar"]) {
        expect(text).toContain(word);
      }
      expect(text).toContain("Apron Pocket does not have a copy.");
    }
    expect(deleteEverythingSummary("web", null)).toContain("… profiles and … shifts");
  });

  test("the screens read these lines, not their own copies", () => {
    const budget = fs.readFileSync("app/(tabs)/budget.tsx", "utf8");
    expect(budget).toContain("budgetSaveFailedMessage(Platform.OS)");
    expect(budget).not.toContain("Another tab");
    const remove = fs.readFileSync("app/data/delete.tsx", "utf8");
    expect(remove).toContain("deleteEverythingSummary(Platform.OS, counts)");
    expect(remove).not.toContain("this phone");
  });
});

describe("a bill's due day", () => {
  test("weekly bills have no day of the month to check", () => {
    expect(billDateProblem("weekly", NaN, null)).toBeNull();
  });

  test("a monthly bill takes any day from 1 to 31", () => {
    expect(billDateProblem("monthly", 1, null)).toBeNull();
    expect(billDateProblem("monthly", 31, null)).toBeNull();
    expect(billDateProblem("monthly", 0, null)).toBe("Enter a day from 1 to 31.");
    expect(billDateProblem("monthly", 32, null)).toBe("Enter a day from 1 to 31.");
    expect(billDateProblem("monthly", NaN, null)).toBe("Enter a day from 1 to 31.");
  });

  test("a yearly bill needs a month, and a day that month can have", () => {
    expect(billDateProblem("yearly", 15, NaN)).toBe("Enter a month from 1 to 12.");
    expect(billDateProblem("yearly", 15, 13)).toBe("Enter a month from 1 to 12.");
    expect(billDateProblem("yearly", 15, null)).toBe("Enter a month from 1 to 12.");
    expect(billDateProblem("yearly", 29, 2)).toBeNull();
    expect(billDateProblem("yearly", 30, 2)).toBe("February has 29 days. Enter a day from 1 to 29.");
    expect(billDateProblem("yearly", 31, 4)).toBe("April has 30 days. Enter a day from 1 to 30.");
    expect(billDateProblem("yearly", 31, 12)).toBeNull();
  });

  test("the day field says what happens in a shorter month", () => {
    expect(billDayHint("monthly", 28, null)).toBeUndefined();
    expect(billDayHint("monthly", 29, null)).toBe("In a shorter month this bill counts on the month’s last day.");
    expect(billDayHint("monthly", 31, null)).toBe("In a shorter month this bill counts on the month’s last day.");
    expect(billDayHint("monthly", NaN, null)).toBeUndefined();
    expect(billDayHint("yearly", 29, 2)).toBe("In a year without Feb 29 this bill counts on Feb 28.");
    expect(billDayHint("yearly", 31, 12)).toBeUndefined();
    expect(billDayHint("weekly", 5, null)).toBeUndefined();
  });
});
