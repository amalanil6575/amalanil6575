import {calculate, defaults, presets} from './model.mjs';
const node = id => document.getElementById(id);
const groups = {
  business: {seats:'Paying seats', price:'Monthly price / seat ($)', overhead:'Monthly fixed costs ($)'},
  usage: {calls:'Monthly requests / seat', input:'Input tokens / request', output:'Output tokens / request', cache:'Cached input share (%)'},
  rates: {inputRate:'Input ($ / million)', cachedRate:'Cached input ($ / million)', outputRate:'Output ($ / million)'}
};
for (const [group, fields] of Object.entries(groups)) {
  for (const [id, title] of Object.entries(fields)) {
    const label = document.createElement('label');
    label.textContent = title;
    const input = document.createElement('input');
    Object.assign(input, {id, type:'number', required:true, min:0, max:id === 'cache' ? 100 : 1e9, step:id === 'seats' ? 1 : 'any', defaultValue:defaults[id]});
    label.append(input);
    node(group).append(label);
  }
}
const money = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD',maximumFractionDigits:2});
const dollars = v => money.format(v);
function render() {
  const values = Object.fromEntries(Object.keys(defaults).map(key => [key,node(key).valueAsNumber]));
  node('ledger').replaceChildren();
  node('sensitivity').replaceChildren();
  if (!node('form').checkValidity()) {
    node('error').textContent = 'Check the highlighted inputs. Use nonnegative values and a cache share from 0 to 100%.';
    for (const id of ['balance','perSeat','breakEven']) node(id).textContent = '—';
    return;
  }
  node('error').textContent = '';
  const result = calculate(values);
  node('balance').textContent = dollars(result.balance);
  node('perSeat').textContent = dollars(result.perSeat);
  node('breakEven').textContent = result.breakEven === null ? 'Unreachable' : result.breakEven.toLocaleString('en-US');
  for (const [label, amount] of [['Subscription revenue',result.revenue],['Input inference',-result.inputCost*values.seats],['Output inference',-result.outputCost*values.seats],['Fixed costs',-values.overhead]]) {
    const line = document.createElement('div');
    const name = document.createElement('dt');
    const value = document.createElement('dd');
    name.textContent = label;
    value.textContent = dollars(amount || 0);
    line.append(name,value);
    node('ledger').append(line);
  }
  for (const scale of [0.5,1,2]) {
    const inference = result.inference * scale;
    const row = node('sensitivity').insertRow();
    for (const value of [scale+'×', dollars(inference), dollars(result.revenue - inference - values.overhead)]) row.insertCell().textContent = value;
  }
}
node('form').addEventListener('input', event => {
  if (event.target.id in groups.rates) node('preset').value = 'custom';
  if (event.target.id === 'preset' && presets[event.target.value]) {
    Object.keys(groups.rates).forEach((key, i) => node(key).value = presets[event.target.value][i]);
  }
  render();
});
node('form').addEventListener('reset', () => setTimeout(render, 0));
render();
