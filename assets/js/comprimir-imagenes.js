
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("image-compressor-form");
  const fileInput = document.getElementById("image-file");
  const qualityInput = document.getElementById("image-quality");
  const qualityValue = document.getElementById("quality-value");
  const formatInput = document.getElementById("image-format");
  const maxSideInput = document.getElementById("image-max-side");
  const dimensions = document.getElementById("image-dimensions");

  const resultBox = document.getElementById("image-compressor-result");
  const preview = document.getElementById("compressed-image-preview");
  const originalSizeOutput = document.getElementById("original-image-size");
  const compressedSizeOutput = document.getElementById("compressed-image-size");
  const reductionOutput = document.getElementById("image-reduction");
  const messageOutput = document.getElementById("image-compressor-message");
  const downloadButton = document.getElementById("download-compressed-image");

  if (!form) return;

  const MAX_FILE_SIZE = 15 * 1024 * 1024;

  let job = 0;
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
    job++;
    resultBox.hidden = true;
    compressedBlob = null;

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }

    preview.removeAttribute("src");
  }

  function syncQuality() {
    qualityInput.disabled = formatInput.value === "image/png";
    qualityValue.textContent = qualityInput.value;
  }
  formatInput.addEventListener("change", () => {clearResult();syncQuality();});
  syncQuality();
  maxSideInput.addEventListener("change",clearResult);
  qualityInput.addEventListener("input", () => {
    clearResult();
    qualityValue.textContent = qualityInput.value;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    clearResult();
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

    const currentJob = job;
    const outputFormat = formatInput.value;
    const quality = Number(qualityInput.value) / 100;
    const maxSide=Number(maxSideInput.value);
    const reader = new FileReader();

    reader.onerror = () => {
      alert("No se ha podido leer la imagen.");
    };

    reader.onload = () => {
      if (currentJob !== job) return;
      const image = new Image();

      image.onerror = () => {
        alert("No se ha podido abrir la imagen seleccionada.");
      };

      image.onload = () => {
        if (currentJob !== job) return;
        if (image.naturalWidth * image.naturalHeight > 24000000 || Math.max(image.naturalWidth, image.naturalHeight) > 8192) {
          alert("La imagen supera el límite de 24 megapíxeles u 8192 píxeles por lado.");
          return;
        }
        const canvas = document.createElement("canvas");
        const scale=maxSide>0?Math.min(1,maxSide/Math.max(image.naturalWidth,image.naturalHeight)):1;
        canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
        canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));

        const context = canvas.getContext("2d");

        if (!context) {
          alert("Tu navegador no permite procesar esta imagen.");
          return;
        }

        // Añade un fondo blanco al convertir imágenes transparentes a JPG.
        if (outputFormat === "image/jpeg") {
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
        }

        context.imageSmoothingQuality="high";
        context.drawImage(image,0,0,canvas.width,canvas.height);


        canvas.toBlob((blob) => {
          if (currentJob !== job) return;
          if (!blob || blob.type !== outputFormat) {
            alert("No se ha podido comprimir la imagen.");
            return;
          }

          compressedBlob = blob;

          previewUrl = URL.createObjectURL(blob);
          preview.src = previewUrl;
          dimensions.textContent=`Dimensiones: ${image.naturalWidth} × ${image.naturalHeight} → ${canvas.width} × ${canvas.height} px`;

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

  fileInput.addEventListener("change", clearResult);
  form.addEventListener("reset", () => {
    clearResult();
    setTimeout(syncQuality, 0);
  });

  window.addEventListener("pagehide", clearResult);
});
