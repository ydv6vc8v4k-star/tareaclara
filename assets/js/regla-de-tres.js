
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("rule-form");

  if (!form) return;

  const typeInput = document.getElementById("rule-type");
  const inputA = document.getElementById("value-a");
  const inputB = document.getElementById("value-b");
  const inputC = document.getElementById("value-c");

  const resultBox = document.getElementById("rule-result");
  const answerElement = document.getElementById("rule-answer");
  const typeElement = document.getElementById("rule-answer-type");
  const operationElement = document.getElementById("rule-operation");
  const copyButton = document.getElementById("copy-rule-result");

  const numberFormat = new Intl.NumberFormat("es-ES", {
    maximumFractionDigits: 8
  });

  let resultText = "";

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (
      inputA.value.trim() === "" ||
      inputB.value.trim() === "" ||
      inputC.value.trim() === ""
    ) {
      alert("Completa los tres valores.");
      return;
    }

    const a = Number(inputA.value);
    const b = Number(inputB.value);
    const c = Number(inputC.value);

    if (![a, b, c].every(Number.isFinite)) {
      alert("Introduce valores numéricos válidos.");
      return;
    }

    if ((typeInput.value === "direct" && a === 0) || (typeInput.value === "inverse" && c === 0)) {
      alert("No se puede dividir entre cero. Revisa los valores.");
      return;
    }

    let result;
    let operation;
    let ruleName;

    if (typeInput.value === "direct") {
      result = (b * c) / a;
      operation = `(${numberFormat.format(b)} × ${numberFormat.format(c)}) ÷ ${numberFormat.format(a)}`;
      ruleName = "Directa";
    } else {
      result = (a * b) / c;
      operation = `(${numberFormat.format(a)} × ${numberFormat.format(b)}) ÷ ${numberFormat.format(c)}`;
      ruleName = "Inversa";
    }

    if (!Number.isFinite(result)) {
      alert("El resultado no es válido. Comprueba los valores.");
      return;
    }

    answerElement.textContent = numberFormat.format(result);
    typeElement.textContent = ruleName;
    operationElement.textContent = operation;

    resultText = [
      "Resultado de la regla de tres",
      `Tipo: ${ruleName}`,
      `A: ${numberFormat.format(a)}`,
      `B: ${numberFormat.format(b)}`,
      `C: ${numberFormat.format(c)}`,
      `Operación: ${operation}`,
      `Resultado X: ${numberFormat.format(result)}`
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
