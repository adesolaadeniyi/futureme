import {test} from "node:test";
import assert from "node:assert/strict";
import {defaults, kinds, simulate, validate} from "../lib/model.ts";

test("career includes four unpaid months and upfront training without double counting", () => {
  const x = {current: 60000, target: 120000, gap: 4, training: 5000, tax: 20, growth: 0};
  const result = simulate("career", x, 1);
  assert.deepEqual(result.points[4], {month: 4, baseline: 16000, alternative: -5000});
  assert.equal(result.difference, 11000);
  assert.equal(result.crossover, 10);
});

test("move applies expense inflation at month 13 and tracks the first catch-up", () => {
  const result = simulate("move", {current: 5000, target: 5500, spend: 4500, newSpend: 4750, upfront: 1000, inflation: 10}, 2);
  assert.equal(result.crossover, 4);
  assert.deepEqual(result.points[12], {month: 12, baseline: 6000, alternative: 8000});
  assert.ok(Math.abs(result.points[13].alternative - 8275) < 1e-8);
});

test("renting invests initial buyer costs and buying includes mortgage payoff and sale costs", () => {
  const x = {...defaults("housing"), rent: 2000, price: 120000, down: 0, rate: 0, term: 1, ownership: 0,
    close: 0, sell: 10, appreciation: 0, rentGrowth: 0, return: 0};
  const {points} = simulate("housing", x, 2);
  assert.deepEqual(points[0], {month: 0, baseline: 0, alternative: -12000});
  assert.deepEqual(points[12], {month: 12, baseline: 96000, alternative: 108000});
  assert.deepEqual(points[13], {month: 13, baseline: 96000, alternative: 110000});
});

test("housing handles a cash purchase and compound opportunity cost", () => {
  const x = {...defaults("housing"), price: 100000, down: 100, close: 5, sell: 0, rent: 100,
    ownership: 100, appreciation: 0, return: 10, rentGrowth: 0};
  assert.ok(Math.abs(simulate("housing", x, 1).difference - (100000 - 115500)) < 1e-8);
});

test("neutral scenarios and invalid inputs are handled", () => {
  const x = {...defaults("career"), target: 85000, gap: 0, training: 0};
  assert.equal(simulate("career", x, 3).difference, 0);
  assert.equal(simulate("career", x, 3).crossover, null);
  assert.ok(validate("career", {...x, gap: 1.25}, 5));
  assert.ok(validate("career", {...x, current: NaN}, 5));
  assert.ok(validate("career", {...x, current: "12"}, 5));
  assert.ok(validate("career", x, 31));
  for (const kind of kinds) {
    const result = simulate(kind, defaults(kind), 30);
    assert.equal(result.points.length, 361);
    assert.ok(result.points.every(p => Number.isFinite(p.baseline) && Number.isFinite(p.alternative)));
  }
});
