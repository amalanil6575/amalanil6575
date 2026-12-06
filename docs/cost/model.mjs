export const presets = {
  mini: [0.4, 0.1, 1.6],
  nano: [0.1, 0.025, 0.4],
  full: [2, 0.5, 8]
};
export const defaults = {
  seats: 100, price: 9, calls: 800, input: 2400, output: 600, cache: 25,
  overhead: 250, inputRate: 0.4, cachedRate: 0.1, outputRate: 1.6
};
export function calculate(values) {
  for (const key of Object.keys(defaults)) {
    const n = values[key];
    if (!Number.isFinite(n) || n < 0 || n > 1e9) throw new RangeError(key);
  }
  if (values.cache > 100 || !Number.isInteger(values.seats)) throw new RangeError('seats or cache');
  const {seats, price, calls, input, output, cache, overhead, inputRate, cachedRate, outputRate} = values;
  const cached = cache / 100;
  const inputCost = calls * input * ((1 - cached) * inputRate + cached * cachedRate) / 1e6;
  const outputCost = calls * output * outputRate / 1e6;
  const perSeat = inputCost + outputCost;
  const contribution = price - perSeat;
  const breakEven = overhead === 0 ? 0 : contribution > 0 ? Math.ceil(overhead / contribution) : null;
  return {inputCost, outputCost, perSeat, contribution, breakEven, inference: perSeat * seats,
    revenue: seats * price, balance: contribution * seats - overhead};
}
