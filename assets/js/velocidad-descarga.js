
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("download-form");
  const fileSizeInput = document.getElementById("file-size");
  const fileUnitInput = document.getElementById("file-unit");
  const speedInput = document.getElementById("internet-speed");
  const speedUnitInput = document.getElementById("speed-unit");

  const resultBox = document.getElementById("download-result");
  const timeOutput = document.getElementById("download-time");
  const detailsOutput = document.getElementById("download-details");
  const copyButton = document.getElementById("download-copy");

  if (!form) return;

  let lastResult = "";

  function formatNumber(value) {
    return new Intl.NumberFormat("es-ES", {
      maximumFractionDigits: 2
    }).format(value);
  }

  function formatDuration(seconds) {
    if (!Number.isFinite(seconds)) return "Tiempo no disponible";

    if (seconds < 1) {
      return "Menos de 1 segundo";
    }

    const totalSeconds = Math.ceil(seconds);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const remainingSeconds = totalSeconds % 60;

    const parts = [];

    if (days) parts.push(`${days} ${days === 1 ? "día" : "días"}`);
    if (hours) parts.push(`${hours} ${hours === 1 ? "hora" : "horas"}`);
    if (minutes) parts.push(`${minutes} ${minutes === 1 ? "minuto" : "minutos"}`);

    if (remainingSeconds || parts.length === 0) {
      parts.push(`${remainingSeconds} ${remainingSeconds === 1 ? "segundo" : "segundos"}`);
    }

    return parts.join(", ");
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const fileSize = Number(fileSizeInput.value);
    const speed = Number(speedInput.value);

    if (
      fileSizeInput.value.trim() === "" ||
      speedInput.value.trim() === "" ||
      !Number.isFinite(fileSize) ||
      !Number.isFinite(speed) ||
      fileSize <= 0 ||
      speed <= 0
    ) {
      alert("Introduce un tamaño de archivo y una velocidad superiores a cero.");
      return;
    }

    // Conversión de tamaños a bytes usando múltiplos decimales.
    const fileMultipliers = {
      KB: 1000,
      MB: 1000000,
      GB: 1000000000,
      TB: 1000000000000
    };

    // Conversión de velocidades a bits por segundo.
    const speedMultipliers = {
      Kbps: 1000,
      Mbps: 1000000,
      Gbps: 1000000000,
      MBps: 8000000
    };

    const fileBytes = fileSize * fileMultipliers[fileUnitInput.value];
    const speedBitsPerSecond = speed * speedMultipliers[speedUnitInput.value];

    const fileBits = fileBytes * 8;
    const timeSeconds = fileBits / speedBitsPerSecond;

    const formattedTime = formatDuration(timeSeconds);

    timeOutput.textContent = formattedTime;

    detailsOutput.textContent =
      `Archivo de ${formatNumber(fileSize)} ${fileUnitInput.value} ` +
      `con una conexión de ${formatNumber(speed)} ${speedUnitInput.value}.`;

    lastResult =
      `Calculadora de tiempo de descarga - Tarea Clara\n` +
      `Tamaño del archivo: ${formatNumber(fileSize)} ${fileUnitInput.value}\n` +
      `Velocidad de conexión: ${formatNumber(speed)} ${speedUnitInput.value}\n` +
      `Tiempo estimado: ${formattedTime}\n\n` +
      `Estimación teórica. La descarga real puede tardar más por las condiciones de la red.`;

    resultBox.hidden = false;
  });

  copyButton.addEventListener("click", async () => {
    if (!lastResult) return;

    try {
      await navigator.clipboard.writeText(lastResult);
      copyButton.textContent = "¡Copiado!";

      setTimeout(() => {
        copyButton.textContent = "Copiar resultado";
      }, 2000);
    } catch {
      copyButton.textContent = "No se pudo copiar";
    }
  });

  form.addEventListener("reset", () => {
    resultBox.hidden = true;
    lastResult = "";
  });
});
