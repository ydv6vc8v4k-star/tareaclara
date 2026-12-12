
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("age-form");

  if (!form) return;

  const birthInput = document.getElementById("birth-date");
  const resultBox = document.getElementById("age-result");

  const exactAge = document.getElementById("exact-age");
  const yearsElement = document.getElementById("age-years");
  const monthsElement = document.getElementById("age-months");
  const daysElement = document.getElementById("age-days");
  const totalDaysElement = document.getElementById("total-days");
  const nextBirthdayElement = document.getElementById("next-birthday");
  const daysUntilElement = document.getElementById("days-until-birthday");
  const copyButton = document.getElementById("copy-age-result");

  const numberFormat = new Intl.NumberFormat("es-ES");

  const today = new Date();
  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  birthInput.max = localToday;

  let resultText = "";

  function utcDate(year, month, day) {
    const date = new Date(0);
    date.setUTCFullYear(year, month, day);
    return date;
  }

  function parseDate(value) {
    const parts = value.split("-").map(Number);

    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      return null;
    }

    const [year, month, day] = parts;
    const date = utcDate(year, month - 1, day);

    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return null;
    }

    return date;
  }

  function addMonthsClamped(date, months) {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();
    const day = date.getUTCDate();

    const targetMonthIndex = month + months;
    const targetYear = year + Math.floor(targetMonthIndex / 12);
    const targetMonth = ((targetMonthIndex % 12) + 12) % 12;

    const lastDay = utcDate(targetYear, targetMonth + 1, 0).getUTCDate();

    return utcDate(targetYear, targetMonth, Math.min(day, lastDay));
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    }).format(date);
  }

  function calculateAge(birth, todayDate) {
    let years = todayDate.getUTCFullYear() - birth.getUTCFullYear();

    let anniversary = addMonthsClamped(birth, years * 12);

    if (anniversary > todayDate) {
      years--;
      anniversary = addMonthsClamped(birth, years * 12);
    }

    let months =
      (todayDate.getUTCFullYear() - anniversary.getUTCFullYear()) * 12 +
      todayDate.getUTCMonth() - anniversary.getUTCMonth();

    let monthDate = addMonthsClamped(anniversary, months);

    if (monthDate > todayDate) {
      months--;
      monthDate = addMonthsClamped(anniversary, months);
    }

    const days = Math.round(
      (todayDate.getTime() - monthDate.getTime()) / 86400000
    );

    return { years, months, days };
  }

  function getNextBirthday(birth, todayDate) {
    const birthMonth = birth.getUTCMonth();
    const birthDay = birth.getUTCDate();
    const currentYear = todayDate.getUTCFullYear();

    function birthdayForYear(year) {
      const isLeapBirthday = birthMonth === 1 && birthDay === 29;

      if (isLeapBirthday) {
        const lastFebruaryDay = utcDate(year, 2, 0).getUTCDate();

        return utcDate(year, 1, Math.min(birthDay, lastFebruaryDay));
      }

      return utcDate(year, birthMonth, birthDay);
    }

    let next = birthdayForYear(currentYear);

    if (next < todayDate) {
      next = birthdayForYear(currentYear + 1);
    }

    return next;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!birthInput.value) {
      alert("Selecciona tu fecha de nacimiento.");
      return;
    }

    const birth = parseDate(birthInput.value);
    const todayDate = parseDate(localToday);

    if (!birth || !todayDate || birth > todayDate) {
      alert("Introduce una fecha de nacimiento válida.");
      return;
    }

    const age = calculateAge(birth, todayDate);

    const totalDays = Math.round(
      (todayDate.getTime() - birth.getTime()) / 86400000
    );

    const nextBirthday = getNextBirthday(birth, todayDate);

    const daysUntil = Math.round(
      (nextBirthday.getTime() - todayDate.getTime()) / 86400000
    );

    exactAge.textContent =
      `${age.years} años, ${age.months} meses y ${age.days} días`;

    yearsElement.textContent = numberFormat.format(age.years);
    monthsElement.textContent = numberFormat.format(age.months);
    daysElement.textContent = numberFormat.format(age.days);
    totalDaysElement.textContent = numberFormat.format(totalDays);
    nextBirthdayElement.textContent = formatDate(nextBirthday);
    daysUntilElement.textContent = numberFormat.format(daysUntil);

    resultText = [
      "Resultado de la calculadora de edad",
      `Fecha de nacimiento: ${formatDate(birth)}`,
      `Edad: ${age.years} años, ${age.months} meses y ${age.days} días`,
      `Días vividos: ${numberFormat.format(totalDays)}`,
      `Próximo cumpleaños: ${formatDate(nextBirthday)}`,
      `Días restantes: ${numberFormat.format(daysUntil)}`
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
