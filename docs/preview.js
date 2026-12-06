const retry = document.querySelector("#retry");
const percent = document.querySelector("#percent");
const spend = document.querySelector("#spend");
const monthlyRequests = 100000;
const costPerAttempt = 0.002;
function renderCost() {
  const share = retry.valueAsNumber / 100;
  percent.textContent = retry.value + "%";
  spend.textContent = "$" + (monthlyRequests * share * costPerAttempt).toFixed(0);
}
retry.disabled = false;
retry.addEventListener("input", renderCost);
renderCost();
