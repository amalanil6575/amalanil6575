const months = [
  ['April', 30, 22346.80, 713], ['May', 31, 23201.93, 720],
  ['June', 30, 22716.07, 731], ['July', 31, 23658.35, 741],
  ['August', 31, 24508.96, 752], ['September', 30, 24068.38, 756],
  ['October', 31, 25466.70, 758], ['November', 30, 24715.00, 762]
];

function compare(base, end) {
  const baseRate = base[2] / base[1];
  const endRate = end[2] / end[1];
  return {
    calendar: (end[1] - base[1]) * baseRate,
    pace: (endRate - baseRate) * end[1],
    change: end[2] - base[2],
    rateChange: 100 * (endRate / baseRate - 1)
  };
}

function start() {
  const el = id => document.getElementById(id);
  const signed = new Intl.NumberFormat('en-IN', {maximumFractionDigits: 2, signDisplay: 'exceptZero'});
  for (const [index, month] of months.entries()) {
    for (const id of ['from', 'to']) el(id).add(new Option(month[0], index));
    const row = el('source').insertRow();
    for (const value of month) row.insertCell().textContent = value.toLocaleString('en-IN');
  }
  function render() {
    const base = months[el('from').selectedIndex];
    const end = months[el('to').selectedIndex];
    const result = compare(base, end);
    el('summary').textContent = base === end ? 'Same month. Both changes are zero.' :
      'Total payments ' + signed.format(100 * result.change / base[2]) + '%. Payments per day ' + signed.format(result.rateChange) + '%.';
    for (const key of ['calendar', 'pace', 'change']) el(key).textContent = signed.format(result[key]);
    el('explanation').textContent = 'At the ' + base[0] + ' pace of ' + (base[2]/base[1]).toFixed(2) +
      ' million payments per day, a ' + end[1] + '-day month would contain ' +
      (base[2]/base[1]*end[1]).toLocaleString('en-IN',{maximumFractionDigits:2}) + ' million payments.';
  }
  el('from').selectedIndex = 6;
  el('to').selectedIndex = 7;
  for (const id of ['from','to']) el(id).addEventListener('change', render);
  render();
}
if (typeof document !== 'undefined') start();
if (typeof module !== 'undefined') module.exports = {compare, months};
