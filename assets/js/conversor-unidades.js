
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("unit-converter-form");
  const categoryInput = document.getElementById("unit-category");
  const valueInput = document.getElementById("unit-value");
  const fromInput = document.getElementById("unit-from");
  const toInput = document.getElementById("unit-to");
  const resultBox = document.getElementById("unit-result");
  const resultOutput = document.getElementById("unit-result-value");
  const copyButton = document.getElementById("unit-copy");

  if (!form) return;

  const units = {
    length: [
      { value: "km", label: "Kilómetros (km)", factor: 1000 },
      { value: "m", label: "Metros (m)", factor: 1 },
      { value: "cm", label: "Centímetros (cm)", factor: 0.01 },
      { value: "mm", label: "Milímetros (mm)", factor: 0.001 },
      { value: "mile", label: "Millas (mi)", factor: 1609.344 },
      { value: "yard", label: "Yardas (yd)", factor: 0.9144 },
      { value: "foot", label: "Pies (ft)", factor: 0.3048 },
      { value: "inch", label: "Pulgadas (in)", factor: 0.0254 }
    ],

    weight: [
      { value: "ton", label: "Toneladas (t)", factor: 1000 },
      { value: "kg", label: "Kilogramos (kg)", factor: 1 },
      { value: "g", label: "Gramos (g)", factor: 0.001 },
      { value: "mg", label: "Miligramos (mg)", factor: 0.000001 },
      { value: "lb", label: "Libras (lb)", factor: 0.45359237 }
    ],

    temperature: [
      { value: "c", label: "Celsius (°C)" },
      { value: "f", label: "Fahrenheit (°F)" },
      { value: "k", label: "Kelvin (K)" }
    ],

    volume: [
      { value: "l", label: "Litros (L)", factor: 1 },
      { value: "ml", label: "Mililitros (ml)", factor: 0.001 },
      { value: "m3", label: "Metros cúbicos (m³)", factor: 1000 },
      { value: "gal", label: "Galones estadounidenses (gal)", factor: 3.785411784 }
    ]
  };

  const minimumTemperature = { c: -273.15, f: -459.67, k: 0 };
  let lastResult = "";

  function populateUnits() {
    const category = categoryInput.value;
    const availableUnits = units[category];

    fromInput.innerHTML = "";
    toInput.innerHTML = "";

    availableUnits.forEach((unit) => {
      const fromOption = new Option(unit.label, unit.value);
      const toOption = new Option(unit.label, unit.value);

      fromInput.add(fromOption);
      toInput.add(toOption);
    });

    if (availableUnits.length > 1) {
      toInput.selectedIndex = 1;
    }

    resultBox.hidden = true;
    lastResult = "";
  }

  function convertTemperature(value, from, to) {
    let celsius;

    if (from === "c") {
      celsius = value;
    } else if (from === "f") {
      celsius = (value - 32) * 5 / 9;
    } else {
      celsius = value - 273.15;
    }

    if (to === "c") return celsius;
    if (to === "f") return (celsius * 9 / 5) + 32;
    return celsius + 273.15;
  }

  function formatNumber(number) {
    return new Intl.NumberFormat("es-ES", {
      maximumFractionDigits: 10
    }).format(number);
  }

  categoryInput.addEventListener("change", populateUnits);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const value = Number(valueInput.value);
    const category = categoryInput.value;
    const from = fromInput.value;
    const to = toInput.value;

    if (valueInput.value.trim() === "" || !Number.isFinite(value)) {
      alert("Introduce una cantidad válida.");
      return;
    }

    if (category === "temperature" && value < minimumTemperature[from]) {
      resultBox.hidden = true;
      lastResult = "";
      alert("La temperatura no puede ser inferior al cero absoluto.");
      return;
    }

    let result;

    if (category === "temperature") {
      result = value === minimumTemperature[from]
        ? minimumTemperature[to]
        : convertTemperature(value, from, to);
    } else {
      const fromUnit = units[category].find(unit => unit.value === from);
      const toUnit = units[category].find(unit => unit.value === to);

      result = (value * fromUnit.factor) / toUnit.factor;
    }

    if (!Number.isFinite(result)) {
      alert("No se ha podido realizar la conversión.");
      return;
    }

    const fromLabel = fromInput.options[fromInput.selectedIndex].text;
    const toLabel = toInput.options[toInput.selectedIndex].text;

    const formattedResult = formatNumber(result);

    resultOutput.textContent = `${formattedResult} (${toLabel})`;
    lastResult = `${formatNumber(value)} (${fromLabel}) = ${formattedResult} (${toLabel})`;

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

    setTimeout(populateUnits, 0);
  });

  populateUnits();
});
