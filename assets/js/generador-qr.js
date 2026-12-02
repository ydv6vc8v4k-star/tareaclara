
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("qr-form");
  const contentInput = document.getElementById("qr-content");
  const sizeInput = document.getElementById("qr-size");
  const resultBox = document.getElementById("qr-result");
  const errorMessage = document.getElementById("qr-error");
  const output = document.getElementById("qr-output");
  const downloadButton = document.getElementById("qr-download");

  if (!form) return;

  function clearResult() {
    resultBox.hidden = true;
    output.replaceChildren();
    errorMessage.hidden = true;
  }

  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.hidden = false;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearResult();

    const content = contentInput.value.trim();
    const size = Number(sizeInput.value);

    if (!content) {
      showError("Escribe un texto o enlace para generar el código QR.");
      return;
    }

    if (typeof QRCode === "undefined") {
      showError("No se ha podido cargar el generador QR. Comprueba tu conexión a Internet.");
      return;
    }

    try {
      new QRCode(output, {
        text: content,
        width: size,
        height: size,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
      });
    } catch {
      output.replaceChildren();
      showError("No se pudo generar el código QR. Prueba con un texto o enlace más corto.");
      return;
    }

    resultBox.hidden = false;
  });

  downloadButton.addEventListener("click", () => {
    if (resultBox.hidden) return;
    const canvas = output.querySelector("canvas");
    const image = output.querySelector("img");

    let imageUrl = null;

    if (canvas) {
      imageUrl = canvas.toDataURL("image/png");
    } else if (image && image.src) {
      imageUrl = image.src;
    }

    if (!imageUrl) {
      alert("Primero genera un código QR.");
      return;
    }

    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = "codigo-qr-tarea-clara.png";

    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  form.addEventListener("reset", clearResult);
  form.addEventListener("invalid", clearResult, true);
});
