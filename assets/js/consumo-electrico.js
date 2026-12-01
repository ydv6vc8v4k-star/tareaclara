
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("electricity-form");

  const nameInput = document.getElementById("appliance-name");
  const powerInput = document.getElementById("appliance-power");
  const hoursInput = document.getElementById("daily-hours");
  const daysInput = document.getElementById("days-used");
  const priceInput = document.getElementById("electricity-price");

  const resultBox = document.getElementById("electricity-result");
  const dailyConsumptionOutput = document.getElementById("daily-consumption");
  const monthlyConsumptionOutput = document.getElementById("monthly-consumption");
  const dailyCostOutput = document.getElementById("daily-cost");
  const monthlyCostOutput = document.getElementById("monthly-cost");
  const annualConsumptionOutput = document.getElementById("annual-consumption");
  const annualCostOutput = document.getElementById("annual-cost");
  const descriptionOutput = document.getElementById("electricity-description");
  const copyButton = document.getElementById("electricity-copy");

  if (!form) return;

  let lastResult = "";

  function formatNumber(value) {
    return new Intl.NumberFormat("es-ES", {
      maximumFractionDigits: 2
    }).format(value);
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR"
    }).format(value);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = nameInput.value.trim() || "El aparato";
    const power = Number(powerInput.value);
    const hours = Number(hoursInput.value);
    const days = Number(daysInput.value);
    const price = Number(priceInput.value);

    if (
      powerInput.value.trim() === "" ||
      hoursInput.value.trim() === "" ||
      daysInput.value.trim() === "" ||
      priceInput.value.trim() === "" ||
      !Number.isFinite(power) ||
      !Number.isFinite(hours) ||
      !Number.isFinite(days) ||
      !Number.isFinite(price) ||
      power <= 0 ||
      hours < 0 ||
      hours > 24 ||
      days < 0 ||
      days > 31 ||
      price < 0
    ) {
      alert("Comprueba los datos introducidos. Revisa la potencia, las horas, los días y el precio.");
      return;
    }

    const dailyConsumption = (power * hours) / 1000;
    const monthlyConsumption = dailyConsumption * days;
    const annualConsumption = monthlyConsumption * 12;

    const dailyCost = dailyConsumption * price;
    const monthlyCost = monthlyConsumption * price;
    const annualCost = annualConsumption * price;

    dailyConsumptionOutput.textContent = `${formatNumber(dailyConsumption)} kWh`;
    monthlyConsumptionOutput.textContent = `${formatNumber(monthlyConsumption)} kWh`;
    dailyCostOutput.textContent = formatCurrency(dailyCost);
    monthlyCostOutput.textContent = formatCurrency(monthlyCost);
    annualConsumptionOutput.textContent = `${formatNumber(annualConsumption)} kWh`;
    annualCostOutput.textContent = formatCurrency(annualCost);

    descriptionOutput.textContent =
      `${name} consume aproximadamente ${formatNumber(monthlyConsumption)} kWh al mes, ` +
      `con un coste estimado de ${formatCurrency(monthlyCost)}.`;

    lastResult =
      `Calculadora de consumo eléctrico - Tarea Clara\n` +
      `Aparato: ${name}\n` +
      `Potencia: ${formatNumber(power)} W\n` +
      `Uso diario: ${formatNumber(hours)} horas\n` +
      `Días de uso al mes: ${formatNumber(days)}\n` +
      `Precio eléctrico: ${formatNumber(price)} €/kWh\n\n` +
      `Consumo diario: ${formatNumber(dailyConsumption)} kWh\n` +
      `Consumo mensual: ${formatNumber(monthlyConsumption)} kWh\n` +
      `Consumo anual: ${formatNumber(annualConsumption)} kWh\n` +
      `Coste diario: ${formatCurrency(dailyCost)}\n` +
      `Coste mensual: ${formatCurrency(monthlyCost)}\n` +
      `Coste anual: ${formatCurrency(annualCost)}\n\n` +
      `Estimaciones orientativas, sin impuestos ni otros conceptos de la factura.`;

    resultBox.hidden = false;
  });

  copyButton.addEventListener("click", async () => {
    if (!lastResult) return;

    try {
      await navigator.clipboard.writeText(lastResult);
      copyButton.textContent = "¡Copiado!";

      setTimeout(() => {
        copyButton.textContent = "Copiar resultados";
      }, 2000);
    } catch {
      copyButton.textContent = "No se pudo copiar";
    }
  });

  form.addEventListener("reset", () => {
    resultBox.hidden = true;
    lastResult = "";
  });
});
