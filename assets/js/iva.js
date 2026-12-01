
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("iva-form");

  if (!form) return;

  const operationInput = document.getElementById("iva-operation");
  const priceInput = document.getElementById("iva-price");
  const rateInput = document.getElementById("iva-rate");
  const resultBox = document.getElementById("iva-result");

  const finalLabel = document.getElementById("iva-final-label");
  const finalPrice = document.getElementById("iva-final-price");
  const originalPrice = document.getElementById("iva-original-price");
  const percentage = document.getElementById("iva-percentage");
  const ivaAmount = document.getElementById("iva-amount");
  const baseLabel = document.getElementById("iva-base-label");
  const basePrice = document.getElementById("iva-base-price");
  const copyButton = document.getElementById("copy-iva-result");

  const euro = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
  });

  let resultText = "";

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const price = Number(priceInput.value);
    const rate = Number(rateInput.value);
    const operation = operationInput.value;

    if (
      priceInput.value.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0 ||
      ![21, 10, 4].includes(rate)
    ) {
      alert("Introduce un precio válido y selecciona un tipo de IVA.");
      return;
    }

    const factor = 1 + rate / 100;

    let netPrice;
    let tax;
    let grossPrice;

    if (operation === "add") {
      netPrice = price;
      tax = price * rate / 100;
      grossPrice = price + tax;

      finalLabel.textContent = "Precio con IVA";
      baseLabel.textContent = "Precio sin IVA";
    } else {
      grossPrice = price;
      netPrice = price / factor;
      tax = price - netPrice;

      finalLabel.textContent = "Precio sin IVA";
      baseLabel.textContent = "Precio con IVA";
    }

    finalPrice.textContent = euro.format(
      operation === "add" ? grossPrice : netPrice
    );

    originalPrice.textContent = euro.format(price);
    percentage.textContent = `${rate} %`;
    ivaAmount.textContent = euro.format(tax);
    basePrice.textContent = euro.format(
      operation === "add" ? netPrice : grossPrice
    );

    resultText = [
      "Resultado de la calculadora de IVA",
      `Operación: ${operation === "add" ? "Añadir IVA" : "Quitar IVA"}`,
      `Precio introducido: ${euro.format(price)}`,
      `Tipo de IVA: ${rate}%`,
      `Importe del IVA: ${euro.format(tax)}`,
      `Precio sin IVA: ${euro.format(netPrice)}`,
      `Precio con IVA: ${euro.format(grossPrice)}`
    ].join("\n");

    resultBox.hidden = false;
  });

  form.addEventListener("reset", () => {
    resultBox.hidden = true;
    resultText = "";
  });

  copyButton.addEventListener("click", async () => {
    if (!resultText) return;

    try {
      await navigator.clipboard.writeText(resultText);
      copyButton.textContent = "¡Copiado!";

      setTimeout(() => {
        copyButton.textContent = "Copiar resultado";
      }, 1800);
    } catch {
      alert("No se ha podido copiar el resultado.");
    }
  });
});
