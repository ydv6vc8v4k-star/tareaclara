
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("date-difference-form");
  const startInput = document.getElementById("start-date");
  const endInput = document.getElementById("end-date");
  const includeEndInput = document.getElementById("include-end-date");

  const resultBox = document.getElementById("date-difference-result");
  const daysOutput = document.getElementById("difference-days");
  const weeksOutput = document.getElementById("difference-weeks");
  const monthsOutput = document.getElementById("difference-months");
  const yearsOutput = document.getElementById("difference-years");
  const descriptionOutput = document.getElementById("date-range-description");
  const copyButton = document.getElementById("copy-date-result");

  if (!form) return;

  let lastResult = "";

  function parseDate(value) {
    if (!value) return null;

    const parts = value.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;

    const [year, month, day] = parts;
    const date = new Date(0);
    date.setUTCFullYear(year, month - 1, day);

    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return null;
    }

    return date;
  }

  function formatDate(date) {
    return date.toLocaleDateString("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    });
  }

  function calculateDifference(start, end) {
    const millisecondsPerDay = 86400000;
    let difference = Math.round(
      (end.getTime() - start.getTime()) / millisecondsPerDay
    );

    if (includeEndInput.checked) {
      difference += 1;
    }

    return difference;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const firstDate = parseDate(startInput.value);
    const secondDate = parseDate(endInput.value);

    if (!firstDate || !secondDate) {
      alert("Selecciona dos fechas válidas.");
      return;
    }

    const earlierDate = firstDate <= secondDate ? firstDate : secondDate;
    const laterDate = firstDate <= secondDate ? secondDate : firstDate;

    const days = calculateDifference(earlierDate, laterDate);

    const weeks = Math.floor(days / 7);
    const remainingDays = days % 7;
    const months = Math.floor(days / 30.4375);
    const years = Math.floor(days / 365.2425);

    daysOutput.textContent = `${days} ${days === 1 ? "día" : "días"}`;
    weeksOutput.textContent = `${weeks} ${weeks === 1 ? "semana" : "semanas"} y ${remainingDays} ${remainingDays === 1 ? "día" : "días"}`;
    monthsOutput.textContent = `${months}`;
    yearsOutput.textContent = `${years}`;

    const inclusionText = includeEndInput.checked
      ? "incluyendo el día final"
      : "sin incluir el día final";

    const orderText = firstDate > secondDate
      ? " Las fechas se han ordenado automáticamente para realizar el cálculo."
      : "";

    descriptionOutput.textContent =
      `Desde el ${formatDate(earlierDate)} hasta el ${formatDate(laterDate)}, ${inclusionText}.${orderText}`;

    lastResult =
      `Diferencia entre fechas: ${days} días.\n` +
      `Semanas completas: ${weeks} semanas y ${remainingDays} días.\n` +
      `Meses aproximados: ${months}.\n` +
      `Años aproximados: ${years}.\n` +
      `Periodo: ${formatDate(earlierDate)} - ${formatDate(laterDate)}.`;

    resultBox.hidden = false;
  });

  form.addEventListener("reset", () => {
    resultBox.hidden = true;
    lastResult = "";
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
});
