import { billDueOn, billsDueInPeriod, describeBillDue, leftAfterBills, type BudgetBill } from "../src/calc/budget";
import { addDays, daysInMonth, weekRange } from "../src/calc/dates";

function monthly(dueDay: number, amountCents = 90000): BudgetBill {
  return { id: `day-${dueDay}`, name: `Day ${dueDay}`, amountCents, frequency: "monthly", dueDay, dueMonth: null, sinking: false };
}

function yearly(dueMonth: number, dueDay: number): BudgetBill {
  return { id: `y-${dueMonth}-${dueDay}`, name: "Yearly", amountCents: 24000, frequency: "yearly", dueDay, dueMonth, sinking: false };
}

/** Every date in a year on which the bill comes due. */
function dueDates(bill: BudgetBill, year: number): string[] {
  const hits: string[] = [];
  let day = `${year}-01-01`;
  while (day.startsWith(String(year))) {
    if (billDueOn(bill, day)) hits.push(day);
    day = addDays(day, 1);
  }
  return hits;
}

describe("days in a month", () => {
  test("knows 30-day months and leap years", () => {
    expect(daysInMonth(2027, 1)).toBe(31);
    expect(daysInMonth(2027, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2100, 2)).toBe(28);
    expect(daysInMonth(2000, 2)).toBe(29);
    expect(daysInMonth(2027, 4)).toBe(30);
    expect(daysInMonth(2027, 12)).toBe(31);
  });
});

describe("bills due late in the month", () => {
  test("a bill on the 31st comes due on the last day of a shorter month", () => {
    const rent = monthly(31);
    expect(dueDates(rent, 2027)).toEqual([
      "2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30", "2027-05-31", "2027-06-30",
      "2027-07-31", "2027-08-31", "2027-09-30", "2027-10-31", "2027-11-30", "2027-12-31",
    ]);
  });

  test("a bill on the 30th is only moved in February", () => {
    expect(dueDates(monthly(30), 2027)).toEqual([
      "2027-01-30", "2027-02-28", "2027-03-30", "2027-04-30", "2027-05-30", "2027-06-30",
      "2027-07-30", "2027-08-30", "2027-09-30", "2027-10-30", "2027-11-30", "2027-12-30",
    ]);
  });

  test("a bill on the 29th lands on Feb 28, or Feb 29 in a leap year", () => {
    expect(dueDates(monthly(29), 2027)[1]).toBe("2027-02-28");
    expect(dueDates(monthly(29), 2028)[1]).toBe("2028-02-29");
    expect(dueDates(monthly(31), 2028)[1]).toBe("2028-02-29");
  });

  test("every monthly bill comes due exactly once in every month", () => {
    for (const year of [2026, 2027, 2028]) {
      for (let dueDay = 1; dueDay <= 31; dueDay += 1) {
        const months = dueDates(monthly(dueDay), year).map((iso) => iso.slice(0, 7));
        expect(months).toHaveLength(12);
        expect(new Set(months).size).toBe(12);
      }
    }
  });

  test("days 1 to 28 are untouched", () => {
    for (let dueDay = 1; dueDay <= 28; dueDay += 1) {
      for (const iso of dueDates(monthly(dueDay), 2027)) expect(Number(iso.slice(8))).toBe(dueDay);
    }
  });

  test("in a 31-day month the bill is not counted a day early", () => {
    expect(billDueOn(monthly(31), "2027-01-30")).toBe(false);
    expect(billDueOn(monthly(31), "2027-01-31")).toBe(true);
    expect(billDueOn(monthly(30), "2027-02-27")).toBe(false);
  });

  test("the week that holds April 30 subtracts rent due on the 31st", () => {
    const rent = monthly(31, 90000);
    const week = weekRange("2027-04-28", 3);
    expect(week).toEqual({ start: "2027-04-28", end: "2027-05-04" });
    const due = billsDueInPeriod([rent], week.start, week.end);
    expect(due).toEqual([rent]);
    const billCents = due.reduce((sum, bill) => sum + bill.amountCents, 0);
    expect(leftAfterBills(120000, billCents)).toBe(30000);
    // The week before and the week after do not count it again.
    expect(billsDueInPeriod([rent], "2027-04-21", "2027-04-27")).toEqual([]);
    expect(billsDueInPeriod([rent], "2027-05-05", "2027-05-11")).toEqual([]);
  });

  test("February's last week counts bills on the 29th, 30th and 31st once each", () => {
    const bills = [monthly(28), monthly(29), monthly(30), monthly(31)];
    const due = billsDueInPeriod(bills, "2027-02-24", "2027-03-02");
    expect(due.map((bill) => bill.dueDay)).toEqual([28, 29, 30, 31]);
    // A period that runs past Feb 28 and into the 29th of March still lists each bill once.
    expect(billsDueInPeriod(bills, "2027-02-28", "2027-03-31")).toHaveLength(4);
  });
});

describe("yearly bills", () => {
  test("a bill on Feb 29 comes due every year", () => {
    const bill = yearly(2, 29);
    expect(dueDates(bill, 2027)).toEqual(["2027-02-28"]);
    expect(dueDates(bill, 2028)).toEqual(["2028-02-29"]);
    expect(dueDates(bill, 2029)).toEqual(["2029-02-28"]);
  });

  test("an ordinary yearly date is unchanged", () => {
    expect(dueDates(yearly(6, 15), 2027)).toEqual(["2027-06-15"]);
    expect(dueDates(yearly(12, 31), 2027)).toEqual(["2027-12-31"]);
  });

  test("a saved date that does not exist, like April 31, uses the month's last day", () => {
    expect(dueDates(yearly(4, 31), 2027)).toEqual(["2027-04-30"]);
    expect(dueDates(yearly(2, 30), 2028)).toEqual(["2028-02-29"]);
  });
});

describe("weekly bills", () => {
  test("still come due on their weekday", () => {
    const phone: BudgetBill = { id: "phone", name: "Phone", amountCents: 4000, frequency: "weekly", dueDay: 5, dueMonth: null, sinking: false };
    expect(billDueOn(phone, "2027-04-30")).toBe(true);
    expect(billDueOn(phone, "2027-04-29")).toBe(false);
  });
});

describe("how a due day is described", () => {
  test("says what happens in a shorter month", () => {
    expect(describeBillDue(monthly(12))).toBe("monthly on day 12");
    expect(describeBillDue(monthly(28))).toBe("monthly on day 28");
    expect(describeBillDue(monthly(31))).toBe("monthly on day 31, or the last day of a shorter month");
    expect(describeBillDue(monthly(29))).toBe("monthly on day 29, or the last day of a shorter month");
  });

  test("names the month of a yearly bill", () => {
    expect(describeBillDue(yearly(6, 15))).toBe("yearly on Jun 15");
    expect(describeBillDue(yearly(2, 29))).toBe("yearly on Feb 29, or Feb 28 in other years");
    expect(describeBillDue(yearly(4, 31))).toBe("yearly on Apr 30");
  });

  test("names the weekday of a weekly bill", () => {
    const phone: BudgetBill = { id: "phone", name: "Phone", amountCents: 4000, frequency: "weekly", dueDay: 5, dueMonth: null, sinking: false };
    expect(describeBillDue(phone)).toBe("weekly on Fri");
  });
});
