
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("discount-form");

  if (!form) return;

  const priceInput = document.getElementById("original-price");
  const discountInput = document.getElementById("discount-percent");
  const resultBox = document.getElementById("discount-result");
  const errorMessage = document.getElementById("discount-error");
  const exampleButton = document.getElementById("discount-example");

  const finalPriceElement = document.getElementById("final-price");
  const originalElement = document.getElementById("result-original");
  const discountElement = document.getElementById("result-discount");
  const savedElement = document.getElementById("money-saved");
  const copyButton = document.getElementById("copy-discount-result");

  const euro = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
  });

  let resultText = "";

  function clearResult() {
    resultBox.hidden = true;
    errorMessage.hidden = true;
    resultText = "";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearResult();

    const price = Number(priceInput.value);
    const discount = Number(discountInput.value);
    const priceCents = Math.round(price * 100);

    if (
      priceInput.value.trim() === "" ||
      discountInput.value.trim() === "" ||
      !Number.isFinite(price) ||
      !Number.isFinite(discount) ||
      !Number.isSafeInteger(priceCents) ||
      price < 0 ||
      discount < 0 ||
      discount > 100
    ) {
      errorMessage.textContent = "Introduce un precio válido y un descuento entre 0 y 100.";
      errorMessage.hidden = false;
      return;
    }

    // Redondear el ahorro al céntimo y restarlo del precio original.
    const discountUnits = BigInt(Math.round(discount * 100));
    const savedCents = Number((BigInt(priceCents) * discountUnits + 5000n) / 10000n);
    const saved = savedCents / 100;
    const finalPrice = (priceCents - savedCents) / 100;

    finalPriceElement.textContent = euro.format(finalPrice);
    originalElement.textContent = euro.format(price);
    discountElement.textContent = `${discount.toLocaleString("es-ES")}%`;
    savedElement.textContent = euro.format(saved);

    resultText = [
      "Resultado de la calculadora de descuentos",
      `Precio original: ${euro.format(price)}`,
      `Descuento: ${discount}%`,
      `Dinero ahorrado: ${euro.format(saved)}`,
      `Precio final: ${euro.format(finalPrice)}`
    ].join("\n");

    resultBox.hidden = false;
  });

  form.addEventListener("reset", clearResult);
  form.addEventListener("invalid", clearResult, true);

  exampleButton.addEventListener("click", () => {
    priceInput.value = "80";
    discountInput.value = "25";
    form.requestSubmit();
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
