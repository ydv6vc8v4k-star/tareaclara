
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("image-compressor-form");
  const fileInput = document.getElementById("image-file");
  const qualityInput = document.getElementById("image-quality");
  const qualityValue = document.getElementById("quality-value");
  const formatInput = document.getElementById("image-format");

  const resultBox = document.getElementById("image-compressor-result");
  const preview = document.getElementById("compressed-image-preview");
  const originalSizeOutput = document.getElementById("original-image-size");
  const compressedSizeOutput = document.getElementById("compressed-image-size");
  const reductionOutput = document.getElementById("image-reduction");
  const messageOutput = document.getElementById("image-compressor-message");
  const downloadButton = document.getElementById("download-compressed-image");

  if (!form) return;

  const MAX_FILE_SIZE = 15 * 1024 * 1024;

  let compressedBlob = null;
  let previewUrl = null;
  let downloadName = "imagen-comprimida.webp";

  function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} bytes`;
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function clearResult() {
    resultBox.hidden = true;
    compressedBlob = null;

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }

    preview.removeAttribute("src");
  }

  qualityInput.addEventListener("input", () => {
    qualityValue.textContent = qualityInput.value;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const file = fileInput.files[0];

    if (!file) {
      alert("Selecciona una imagen antes de continuar.");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("El formato seleccionado no es compatible.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      alert("La imagen supera el límite de 15 MB.");
      return;
    }

    if (file.size === 0) {
      alert("El archivo está vacío.");
      return;
    }

    clearResult();

    const reader = new FileReader();

    reader.onerror = () => {
      alert("No se ha podido leer la imagen.");
    };

    reader.onload = () => {
      const image = new Image();

      image.onerror = () => {
        alert("No se ha podido abrir la imagen seleccionada.");
      };

      image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        const context = canvas.getContext("2d");

        if (!context) {
          alert("Tu navegador no permite procesar esta imagen.");
          return;
        }

        // Añade un fondo blanco al convertir imágenes transparentes a JPG.
        if (formatInput.value === "image/jpeg") {
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
        }

        context.drawImage(image, 0, 0);

        const quality = Number(qualityInput.value) / 100;
        const outputFormat = formatInput.value;

        canvas.toBlob((blob) => {
          if (!blob) {
            alert("No se ha podido comprimir la imagen.");
            return;
          }

          compressedBlob = blob;

          previewUrl = URL.createObjectURL(blob);
          preview.src = previewUrl;

          originalSizeOutput.textContent = formatSize(file.size);
          compressedSizeOutput.textContent = formatSize(blob.size);

          const reduction = ((file.size - blob.size) / file.size) * 100;

          reductionOutput.textContent = reduction >= 0
            ? `${reduction.toFixed(2)}%`
            : `Aumento del ${Math.abs(reduction).toFixed(2)}%`;

          messageOutput.textContent = reduction > 0
            ? `Has reducido el peso de la imagen en ${reduction.toFixed(2)}%.`
            : "El archivo resultante ocupa más que el original. Prueba otro formato o una calidad diferente.";

          const extension = {
            "image/webp": "webp",
            "image/jpeg": "jpg",
            "image/png": "png"
          }[outputFormat];

          const originalName = file.name.replace(/\.[^/.]+$/, "");
          downloadName = `${originalName}-comprimida.${extension}`;

          resultBox.hidden = false;
        }, outputFormat, outputFormat === "image/png" ? undefined : quality);
      };

      image.src = reader.result;
    };

    reader.readAsDataURL(file);
  });

  downloadButton.addEventListener("click", () => {
    if (!compressedBlob) return;

    const url = URL.createObjectURL(compressedBlob);
    const link = document.createElement("a");

    link.href = url;
    link.download = downloadName;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  form.addEventListener("reset", () => {
    clearResult();
    qualityValue.textContent = "75";
  });

  window.addEventListener("pagehide", clearResult);
});
