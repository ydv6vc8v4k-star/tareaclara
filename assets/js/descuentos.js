
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("discount-form");

  if (!form) return;

  const priceInput = document.getElementById("original-price");
  const discountInput = document.getElementById("discount-percent");
  const resultBox = document.getElementById("discount-result");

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

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const price = Number(priceInput.value);
    const discount = Number(discountInput.value);

    if (
      priceInput.value.trim() === "" ||
      discountInput.value.trim() === "" ||
      !Number.isFinite(price) ||
      !Number.isFinite(discount) ||
      price < 0 ||
      discount < 0 ||
      discount > 100
    ) {
      alert("Introduce un precio válido y un descuento entre 0 y 100.");
      return;
    }

    const saved = price * (discount / 100);
    const finalPrice = price - saved;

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
