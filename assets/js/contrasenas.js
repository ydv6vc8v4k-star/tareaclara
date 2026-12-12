
document.addEventListener("DOMContentLoaded", () => {
  const lengthInput = document.getElementById("password-length");
  const lengthValue = document.getElementById("password-length-value");

  const uppercaseInput = document.getElementById("include-uppercase");
  const lowercaseInput = document.getElementById("include-lowercase");
  const numbersInput = document.getElementById("include-numbers");
  const symbolsInput = document.getElementById("include-symbols");
  const excludeSimilarInput = document.getElementById("exclude-similar");

  const generateButton = document.getElementById("generate-password");
  const passwordOutput = document.getElementById("generated-password");
  const copyButton = document.getElementById("copy-password");

  const strengthLabel = document.getElementById("password-strength-label");
  const feedback = document.getElementById("password-feedback");

  const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
  const NUMBERS = "0123456789";
  const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.?/";

  const SIMILAR = "O0Il1";

  let currentPassword = "";

  function randomIndex(max) {
    if (!Number.isInteger(max) || max <= 0) {
      throw new Error("Límite aleatorio no válido.");
    }

    const range = 0x100000000;
    const limit = Math.floor(range / max) * max;
    const randomValues = new Uint32Array(1);

    do {
      crypto.getRandomValues(randomValues);
    } while (randomValues[0] >= limit);

    return randomValues[0] % max;
  }

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1);
      [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
  }

  function getCharacterSets() {
    const sets = [];

    if (uppercaseInput.checked) sets.push(UPPERCASE);
    if (lowercaseInput.checked) sets.push(LOWERCASE);
    if (numbersInput.checked) sets.push(NUMBERS);
    if (symbolsInput.checked) sets.push(SYMBOLS);

    if (excludeSimilarInput.checked) {
      return sets.map(set =>
        [...set].filter(character => !SIMILAR.includes(character)).join("")
      ).filter(set => set.length > 0);
    }

    return sets;
  }

  function generatePassword() {
    const length = Number(lengthInput.value);
    const sets = getCharacterSets();

    if (sets.length === 0) {
      alert("Selecciona al menos un tipo de carácter.");
      return;
    }

    if (!Number.isInteger(length) || length < 8 || length > 64) {
      alert("Selecciona una longitud entre 8 y 64 caracteres.");
      return;
    }

    if (length < sets.length) {
      alert("Aumenta la longitud para incluir todos los tipos de caracteres seleccionados.");
      return;
    }

    if (!window.crypto || !window.crypto.getRandomValues) {
      alert("Tu navegador no permite generar contraseñas seguras en este entorno.");
      return;
    }

    const allCharacters = sets.join("");
    const passwordCharacters = [];

    // Garantiza al menos un carácter de cada grupo seleccionado.
    sets.forEach(set => {
      passwordCharacters.push(set[randomIndex(set.length)]);
    });

    // Completa el resto de la contraseña.
    while (passwordCharacters.length < length) {
      passwordCharacters.push(
        allCharacters[randomIndex(allCharacters.length)]
      );
    }

    const password = shuffle(passwordCharacters).join("");

    currentPassword = password;
    passwordOutput.value = password;

    updateStrength(password, sets, allCharacters.length);
  }

  function updateStrength(password, sets, poolSize) {
    const length = password.length;

    // Estimación orientativa de entropía, no una auditoría de seguridad.
    const entropy = length * Math.log2(poolSize);

    let level;
    let message;

    if (entropy < 50) {
      level = "Baja";
      message = "Prueba con una contraseña más larga y más tipos de caracteres.";
    } else if (entropy < 70) {
      level = "Media";
      message = "Es una buena base, pero puedes mejorarla aumentando su longitud.";
    } else if (entropy < 100) {
      level = "Alta";
      message = "La contraseña tiene una combinación y longitud recomendables.";
    } else {
      level = "Muy alta";
      message = "La contraseña tiene una longitud y variedad excelentes.";
    }

    strengthLabel.textContent = level;
    feedback.textContent = message;
  }

  function resetStrength() {
    currentPassword = "";
    passwordOutput.value = "";
    strengthLabel.textContent = "Sin generar";
    feedback.textContent = "Genera una contraseña para ver su nivel de seguridad.";
  }

  lengthInput.addEventListener("input", () => {
    lengthValue.textContent = lengthInput.value;
    resetStrength();
  });

  [
    uppercaseInput,
    lowercaseInput,
    numbersInput,
    symbolsInput,
    excludeSimilarInput
  ].forEach(input => {
    input.addEventListener("change", resetStrength);
  });

  generateButton.addEventListener("click", generatePassword);

  copyButton.addEventListener("click", async () => {
    if (!currentPassword) {
      alert("Primero genera una contraseña.");
      return;
    }

    try {
      await navigator.clipboard.writeText(currentPassword);

      copyButton.textContent = "¡Copiada!";

      setTimeout(() => {
        copyButton.textContent = "Copiar";
      }, 1800);
    } catch {
      passwordOutput.select();
      alert("No se ha podido copiar automáticamente. Selecciona y copia la contraseña.");
    }
  });

  // Genera una primera contraseña al abrir la herramienta.
  generatePassword();
});
