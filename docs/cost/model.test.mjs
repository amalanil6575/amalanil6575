import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate, defaults} from './model.mjs';
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8);
test('default workload has independently derived costs and break-even', () => {
  const r = calculate(defaults);
  near(r.inputCost,.624); near(r.outputCost,.768); near(r.inference,139.2); near(r.balance,510.8);
  assert.equal(r.breakEven,33);
});
test('full cache reprices input only', () => {
  const r = calculate({...defaults,cache:100});
  near(r.inputCost,.192); near(r.outputCost,.768);
});
test('unprofitable per-seat economics cannot cover fixed costs', () => {
  assert.equal(calculate({...defaults,price:0}).breakEven,null);
});
test('zero seats still incurs overhead and zero overhead breaks even at zero seats', () => {
  near(calculate({...defaults,seats:0}).balance,-250);
  assert.equal(calculate({...defaults,overhead:0,price:0}).breakEven,0);
});
test('rejects invalid and absent inputs', () => {
  for (const change of [{price:-1},{price:Infinity},{input:NaN},{cache:101},{seats:1.1},{calls:undefined}]) assert.throws(() => calculate({...defaults,...change}),RangeError);
});
