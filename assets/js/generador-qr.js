
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("qr-form");
  const contentInput = document.getElementById("qr-content");
  const sizeInput = document.getElementById("qr-size");
  const resultBox = document.getElementById("qr-result");
  const output = document.getElementById("qr-output");
  const downloadButton = document.getElementById("qr-download");

  if (!form) return;

  let currentSize = 300;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const content = contentInput.value.trim();
    currentSize = Number(sizeInput.value);

    if (!content) {
      alert("Escribe un texto o enlace para generar el código QR.");
      return;
    }

    if (typeof QRCode === "undefined") {
      alert("No se ha podido cargar el generador QR. Comprueba tu conexión a Internet.");
      return;
    }

    output.innerHTML = "";

    new QRCode(output, {
      text: content,
      width: currentSize,
      height: currentSize,
      colorDark: "#000000",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.H
    });

    resultBox.hidden = false;
  });

  downloadButton.addEventListener("click", () => {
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

  form.addEventListener("reset", () => {
    resultBox.hidden = true;
    output.innerHTML = "";
  });
});
