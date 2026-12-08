export const shelves = [
  {id:"A1", base:"Pending", left:"Ready", right:"Blocked"},
  {id:"B2", base:"Pending", left:"Ready", right:"Pending"},
  {id:"C3", base:"Pending", left:"Ready", right:"Ready"}
];

export function reconcile({base, left, right}) {
  if (left === right) return {value:left, rule:"Both copies agree"};
  if (left === base) return {value:right, rule:"Only B changed"};
  if (right === base) return {value:left, rule:"Only A changed"};
  return {value:null, rule:"Review required"};
}

export function decision(row, side, reason = "") {
  const result = reconcile(row);
  if (result.value !== null) return {...row, ...result};
  if (!["left", "right"].includes(side) || !reason.trim()) throw Error("Choose a copy and explain why.");
  return {...row, value:row[side], rule:"Coordinator decision", side, reason:reason.trim()};
}
