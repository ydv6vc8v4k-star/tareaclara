
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("image-converter-form");
  const fileInput = document.getElementById("convert-image-file");
  const formatInput = document.getElementById("convert-image-format");
  const qualityInput = document.getElementById("convert-image-quality");
  const qualityValue = document.getElementById("convert-quality-value");

  const result = document.getElementById("image-converter-result");
  const preview = document.getElementById("converted-image-preview");
  const sourceFormat = document.getElementById("source-image-format");
  const targetFormat = document.getElementById("target-image-format");
  const finalSize = document.getElementById("converted-image-size");
  const message = document.getElementById("image-converter-message");
  const downloadButton = document.getElementById("download-converted-image");

  const MAX_SIZE = 15 * 1024 * 1024;
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

  let job = 0;
  let convertedBlob = null;
  let previewUrl = null;
  let downloadUrl = null;
  let downloadName = "imagen-convertida";

  function revokeUrls() {
    job++;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);

    previewUrl = null;
    downloadUrl = null;
    convertedBlob = null;
  }

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + " bytes";
    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(1) + " KB";
    }
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function formatName(type) {
    const formats = {
      "image/jpeg": "JPG",
      "image/png": "PNG",
      "image/webp": "WebP"
    };

    return formats[type] || "Desconocido";
  }

  function showError(text) {
    result.hidden = false;
    result.querySelector("h2").textContent = "No se pudo convertir";
    message.textContent = text;
    preview.hidden = true;
    downloadButton.hidden = true;
  }

  qualityInput.addEventListener("input", () => {
    revokeUrls();
    result.hidden = true;
    qualityValue.textContent = qualityInput.value;
  });

  fileInput.addEventListener("change", () => {
    revokeUrls();
    result.hidden = true;
  });

  formatInput.addEventListener("change", () => {
    revokeUrls();
    result.hidden = true;
    const isPng = formatInput.value === "image/png";
    qualityInput.disabled = isPng;
    qualityInput.style.opacity = isPng ? "0.5" : "1";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const file = fileInput.files[0];

    if (!file) {
      showError("Selecciona una imagen antes de continuar.");
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      showError("El formato no es compatible. Selecciona JPG, PNG o WebP.");
      return;
    }

    if (file.size > MAX_SIZE) {
      showError("La imagen supera el límite de 15 MB.");
      return;
    }

    if (file.size === 0) {
      showError("El archivo seleccionado está vacío.");
      return;
    }

    const targetType = formatInput.value;
    const quality = Number(qualityInput.value) / 100;

    revokeUrls();
    result.hidden = true;

    const currentJob = job;
    const imageUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(imageUrl);
      if (currentJob !== job) return;

      try {
        if (image.naturalWidth * image.naturalHeight > 24000000 || Math.max(image.naturalWidth, image.naturalHeight) > 8192) {
          showError("La imagen supera el límite de 24 megapíxeles u 8192 píxeles por lado.");
          return;
        }
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        const context = canvas.getContext("2d");

        if (!context) {
          showError("Tu navegador no permite procesar esta imagen.");
          return;
        }

        // JPG no admite transparencia: se utiliza fondo blanco.
        if (targetType === "image/jpeg") {
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
        }

        context.drawImage(image, 0, 0);

        canvas.toBlob((blob) => {
          if (currentJob !== job) return;
          if (!blob) {
            showError("No se pudo generar la imagen. Prueba con otro archivo.");
            return;
          }

          // Comprueba que el navegador haya generado el formato solicitado.
          if (blob.type !== targetType) {
            showError("Tu navegador no admite el formato de destino seleccionado.");
            return;
          }

          convertedBlob = blob;
          previewUrl = URL.createObjectURL(blob);
          downloadUrl = URL.createObjectURL(blob);

          const extension = {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp"
          }[targetType];

          const originalName = file.name.replace(/\.[^.]+$/, "");
          downloadName = originalName + "-convertida." + extension;

          preview.src = previewUrl;
          preview.alt = "Vista previa de la imagen convertida";
          preview.hidden = false;

          sourceFormat.textContent = formatName(file.type);
          targetFormat.textContent = formatName(blob.type);
          finalSize.textContent = formatSize(blob.size);

          message.textContent =
            "Conversión completada correctamente. Tu imagen está lista para descargar.";

          result.querySelector("h2").textContent = "Imagen convertida";
          result.hidden = false;
          downloadButton.hidden = false;

          canvas.width = 0;
          canvas.height = 0;
        }, targetType, targetType === "image/png" ? undefined : quality);

      } catch (error) {
        showError("Se ha producido un error al procesar la imagen.");
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      if (currentJob !== job) return;
      showError("No se ha podido abrir la imagen. Comprueba que el archivo sea válido.");
    };

    image.src = imageUrl;
  });

  downloadButton.addEventListener("click", () => {
    if (!convertedBlob || !downloadUrl) return;

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = downloadName;

    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  form.addEventListener("reset", () => {
    revokeUrls();

    result.hidden = true;
    preview.removeAttribute("src");
    preview.hidden = false;
    downloadButton.hidden = false;

    qualityValue.textContent = "90";
    qualityInput.disabled = false;
    qualityInput.style.opacity = "1";
  });

  window.addEventListener("pagehide", revokeUrls);
});
