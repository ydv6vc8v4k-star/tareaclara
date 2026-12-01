
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("random-text-form");
  const typeInput = document.getElementById("text-type");
  const quantityInput = document.getElementById("text-quantity");
  const languageInput = document.getElementById("text-language");

  const resultBox = document.getElementById("random-text-result");
  const output = document.getElementById("random-text-output");
  const copyButton = document.getElementById("random-text-copy");
  const regenerateButton = document.getElementById("random-text-regenerate");

  if (!form) return;

  let lastGeneratedText = "";

  const vocabulary = {
    es: {
      subjects: ["La tecnología", "El aprendizaje", "La naturaleza", "La creatividad", "La experiencia", "El conocimiento", "La comunicación", "La innovación", "El trabajo", "La imaginación"],
      verbs: ["permite descubrir", "ayuda a comprender", "facilita desarrollar", "puede mejorar", "ofrece nuevas formas de", "contribuye a crear", "invita a explorar", "hace posible construir"],
      objects: ["nuevas oportunidades", "soluciones prácticas", "ideas diferentes", "mejores resultados", "proyectos interesantes", "hábitos positivos", "experiencias útiles", "un futuro mejor"],
      endings: ["en el día a día.", "de manera sencilla.", "con esfuerzo y dedicación.", "en cualquier momento.", "para todas las personas.", "paso a paso."],
      words: ["camino", "ventana", "proyecto", "sonrisa", "montaña", "libro", "estrella", "viaje", "energía", "idea", "futuro", "amistad", "descubrimiento", "aventura", "naturaleza", "objetivo", "crecimiento", "equilibrio", "creatividad", "esperanza"]
    },
    en: {
      subjects: ["Technology", "Learning", "Nature", "Creativity", "Experience", "Knowledge", "Communication", "Innovation", "Work", "Imagination"],
      verbs: ["helps us discover", "makes it easier to understand", "allows us to develop", "can improve", "offers new ways to create", "contributes to building", "encourages us to explore", "makes it possible to create"],
      objects: ["new opportunities", "practical solutions", "different ideas", "better results", "interesting projects", "positive habits", "useful experiences", "a better future"],
      endings: ["every single day.", "in a simple way.", "with effort and dedication.", "at any moment.", "for everyone.", "step by step."],
      words: ["journey", "window", "project", "smile", "mountain", "book", "star", "travel", "energy", "idea", "future", "friendship", "discovery", "adventure", "nature", "goal", "growth", "balance", "creativity", "hope"]
    }
  };

  function randomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
  }

  function generateSentence(data) {
    const subject = randomItem(data.subjects);
    const verb = randomItem(data.verbs);
    const object = randomItem(data.objects);
    const ending = randomItem(data.endings);

    return `${subject} ${verb} ${object} ${ending}`;
  }

  function generateParagraph(data) {
    const sentenceCount = Math.floor(Math.random() * 3) + 3;
    const sentences = [];

    for (let i = 0; i < sentenceCount; i++) {
      sentences.push(generateSentence(data));
    }

    return sentences.join(" ");
  }

  function generateWords(data, quantity) {
    const selectedWords = [];

    for (let i = 0; i < quantity; i++) {
      selectedWords.push(randomItem(data.words));
    }

    return selectedWords.join(", ");
  }

  function generateText() {
    const type = typeInput.value;
    const quantity = Number(quantityInput.value);
    const language = languageInput.value;
    const data = vocabulary[language];

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      alert("Selecciona una cantidad entre 1 y 20.");
      return;
    }

    let generated = [];

    if (type === "sentences") {
      for (let i = 0; i < quantity; i++) {
        generated.push(generateSentence(data));
      }
    } else if (type === "paragraphs") {
      for (let i = 0; i < quantity; i++) {
        generated.push(generateParagraph(data));
      }
    } else if (type === "words") {
      generated.push(generateWords(data, quantity));
    }

    lastGeneratedText = generated.join("\n\n");

    output.textContent = lastGeneratedText;
    resultBox.hidden = false;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    generateText();
  });

  regenerateButton.addEventListener("click", generateText);

  copyButton.addEventListener("click", async () => {
    if (!lastGeneratedText) return;

    try {
      await navigator.clipboard.writeText(lastGeneratedText);
      copyButton.textContent = "¡Copiado!";

      setTimeout(() => {
        copyButton.textContent = "Copiar texto";
      }, 2000);
    } catch {
      copyButton.textContent = "No se pudo copiar";
    }
  });

  form.addEventListener("reset", () => {
    resultBox.hidden = true;
    output.textContent = "";
    lastGeneratedText = "";
  });
});
