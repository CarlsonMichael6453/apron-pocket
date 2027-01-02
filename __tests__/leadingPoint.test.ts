import { parseDurationInput } from "../src/calc/hours";
import { parseMoney, parsePercent } from "../src/calc/money";
import { parsePayStub } from "../src/calc/payStub";

describe("amounts typed with a leading point", () => {
  test("money reads .50 and ,50 as fifty cents", () => {
    expect(parseMoney(".50")).toEqual({ status: "ok", cents: 50 });
    expect(parseMoney(".5")).toEqual({ status: "ok", cents: 50 });
    expect(parseMoney(",50")).toEqual({ status: "ok", cents: 50 });
    expect(parseMoney("$.75")).toEqual({ status: "ok", cents: 75 });
    expect(parseMoney(".05")).toEqual({ status: "ok", cents: 5 });
    expect(parseMoney("0.50")).toEqual({ status: "ok", cents: 50 });
  });

  test("money still refuses what is not an amount", () => {
    expect(parseMoney(".")).toEqual({ status: "invalid" });
    expect(parseMoney(",")).toEqual({ status: "invalid" });
    expect(parseMoney(".505")).toEqual({ status: "invalid" });
    expect(parseMoney("..5")).toEqual({ status: "invalid" });
    expect(parseMoney(".5.")).toEqual({ status: "invalid" });
    expect(parseMoney("-.50")).toEqual({ status: "negative" });
    expect(parseMoney("")).toEqual({ status: "blank" });
  });

  test("amounts that already worked are read the same", () => {
    expect(parseMoney("12.50")).toEqual({ status: "ok", cents: 1250 });
    expect(parseMoney("12,50")).toEqual({ status: "ok", cents: 1250 });
    expect(parseMoney("1,234.56")).toEqual({ status: "ok", cents: 123456 });
    expect(parseMoney("1.234,56")).toEqual({ status: "ok", cents: 123456 });
    expect(parseMoney("1,234")).toEqual({ status: "ok", cents: 123400 });
    expect(parseMoney("$ 40")).toEqual({ status: "ok", cents: 4000 });
  });

  test("a percent reads .5 as half a percent", () => {
    expect(parsePercent(".5")).toEqual({ status: "ok", basisPoints: 50 });
    expect(parsePercent(",5")).toEqual({ status: "ok", basisPoints: 50 });
    expect(parsePercent(".25%")).toEqual({ status: "ok", basisPoints: 25 });
    expect(parsePercent("2.5")).toEqual({ status: "ok", basisPoints: 250 });
    expect(parsePercent(".")).toEqual({ status: "invalid" });
    expect(parsePercent(".555")).toEqual({ status: "invalid" });
    expect(parsePercent("-.5")).toEqual({ status: "negative" });
  });

  test("hours read .5 as half an hour", () => {
    expect(parseDurationInput(".5", "")).toEqual({ ok: true, minutes: 30 });
    expect(parseDurationInput(",5", "")).toEqual({ ok: true, minutes: 30 });
    expect(parseDurationInput(".25", "")).toEqual({ ok: true, minutes: 15 });
    expect(parseDurationInput("6.5", "")).toEqual({ ok: true, minutes: 390 });
    expect(parseDurationInput(".", "")).toEqual({ ok: false, problem: "invalid" });
    expect(parseDurationInput(".0", "")).toEqual({ ok: false, problem: "zero" });
    // A decimal in hours still cannot be combined with minutes.
    expect(parseDurationInput(".5", "15")).toEqual({ ok: false, problem: "both" });
  });

  test("a pay stub line whose amount starts with a point keeps its cents", () => {
    expect(parsePayStub("Cash Tips .75").cashTipsCents).toBe(75);
    expect(parsePayStub("Cash Tips 12,50").cashTipsCents).toBe(1250);
  });
});
