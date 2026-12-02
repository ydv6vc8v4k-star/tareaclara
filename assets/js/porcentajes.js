
document.addEventListener("DOMContentLoaded", () => {
  // Elementos de la primera calculadora
  const percentageInput = document.getElementById("percentage");
  const amountInput = document.getElementById("amount");
  const calculateButton = document.getElementById("calculate");
  const resultBox = document.getElementById("resultBox");
  const resultElement = document.getElementById("result");
  const operationElement = document.getElementById("operation");
  const errorMessage = document.getElementById("errorMessage");
  const copyButton = document.getElementById("copyResult");

  // Elementos de la segunda calculadora
  const partInput = document.getElementById("part");
  const totalInput = document.getElementById("total");
  const calculateRatioButton = document.getElementById("calculateRatio");
  const ratioResultBox = document.getElementById("ratioResultBox");
  const ratioResult = document.getElementById("ratioResult");
  const ratioError = document.getElementById("ratioError");
  const copyRatioButton = document.getElementById("copyRatio");
  const changeForm = document.getElementById("change-form");
  const changeInitial = document.getElementById("change-initial");
  const changeFinal = document.getElementById("change-final");
  const changeBox = document.getElementById("change-result-box");
  const changeDirection = document.getElementById("change-direction");
  const changeResult = document.getElementById("change-result");
  const changeOperation = document.getElementById("change-operation");
  const changeError = document.getElementById("change-error");
  const copyChange = document.getElementById("copy-change");

  const numberFormat = new Intl.NumberFormat("es-ES", {
    maximumFractionDigits: 8
  });

  function showError(element, message) {
    element.textContent = message;
    element.hidden = false;
  }

  function clearError(element) {
    element.textContent = "";
    element.hidden = true;
  }

  function readNumber(input) {
    const value = input.value.trim().replace(",", ".");

    if (value === "") return null;

    const number = Number(value);

    return Number.isFinite(number) ? number : null;
  }

  // CALCULADORA 1: porcentaje de una cantidad
  calculateButton.addEventListener("click", () => {
    clearError(errorMessage);
    resultBox.hidden = true;

    const percentage = readNumber(percentageInput);
    const amount = readNumber(amountInput);

    if (percentage === null || amount === null) {
      showError(errorMessage, "Introduce un porcentaje y una cantidad válidos.");
      return;
    }

    const calculated = (percentage * amount) / 100;

    if (!Number.isFinite(calculated)) {
      showError(errorMessage, "El resultado es demasiado grande para calcularlo.");
      return;
    }

    resultElement.textContent = numberFormat.format(calculated);
    operationElement.textContent =
      `${numberFormat.format(percentage)}% de ${numberFormat.format(amount)} = ${numberFormat.format(calculated)}`;

    resultBox.hidden = false;
  });

  // CALCULADORA 2: porcentaje que representa una cantidad
  calculateRatioButton.addEventListener("click", () => {
    clearError(ratioError);
    ratioResultBox.hidden = true;

    const part = readNumber(partInput);
    const total = readNumber(totalInput);

    if (part === null || total === null) {
      showError(ratioError, "Introduce las dos cantidades correctamente.");
      return;
    }

    if (total === 0) {
      showError(ratioError, "La cantidad total no puede ser cero.");
      return;
    }

    const calculated = (part / total) * 100;

    if (!Number.isFinite(calculated)) {
      showError(ratioError, "No se ha podido calcular el resultado.");
      return;
    }

    ratioResult.textContent = `${numberFormat.format(calculated)}%`;
    ratioResultBox.hidden = false;
  });

  changeForm.addEventListener("submit", event => {
    event.preventDefault();
    clearError(changeError);
    changeBox.hidden = true;

    const initial = readNumber(changeInitial);
    const final = readNumber(changeFinal);
    if (initial === null || initial <= 0 || final === null) {
      showError(changeError, "Introduce un valor inicial mayor que cero y un valor final válido.");
      return;
    }

    const change = ((final - initial) / initial) * 100;
    if (!Number.isFinite(change)) {
      showError(changeError, "El resultado es demasiado grande para calcularlo.");
      return;
    }

    changeDirection.textContent = change > 0 ? "Subida" : change < 0 ? "Bajada" : "Sin cambios";
    changeResult.textContent = `${change > 0 ? "+" : ""}${numberFormat.format(change)} %`;
    changeOperation.textContent = `De ${numberFormat.format(initial)} a ${numberFormat.format(final)}`;
    changeBox.hidden = false;
  });

  changeForm.addEventListener("invalid", () => {
    clearError(changeError);
    changeBox.hidden = true;
  }, true);

  // COPIAR RESULTADO
  async function copyText(text, button) {
    const originalText = button.textContent;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temporaryInput = document.createElement("textarea");
        temporaryInput.value = text;
        temporaryInput.style.position = "fixed";
        temporaryInput.style.opacity = "0";
        document.body.appendChild(temporaryInput);
        temporaryInput.select();

        const copied = document.execCommand("copy");
        temporaryInput.remove();

        if (!copied) throw new Error("No se pudo copiar");
      }

      button.textContent = "¡Copiado!";
      setTimeout(() => {
        button.textContent = originalText;
      }, 1800);
    } catch (error) {
      button.textContent = "No se pudo copiar";
      setTimeout(() => {
        button.textContent = originalText;
      }, 1800);
    }
  }

  copyButton.addEventListener("click", () => {
    copyText(resultElement.textContent, copyButton);
  });

  copyRatioButton.addEventListener("click", () => {
    copyText(ratioResult.textContent, copyRatioButton);
  });

  copyChange.addEventListener("click", () => {
    copyText(changeResult.textContent, copyChange);
  });

  // Permitir calcular pulsando Enter
  [percentageInput, amountInput].forEach(input => {
    input.addEventListener("keydown", event => {
      if (event.key === "Enter") calculateButton.click();
    });
  });

  [partInput, totalInput].forEach(input => {
    input.addEventListener("keydown", event => {
      if (event.key === "Enter") calculateRatioButton.click();
    });
  });
});
