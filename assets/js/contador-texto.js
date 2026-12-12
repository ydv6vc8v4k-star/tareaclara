
document.addEventListener("DOMContentLoaded", () => {
  const textInput = document.getElementById("text-input");

  if (!textInput) return;

  const wordCount = document.getElementById("word-count");
  const charCount = document.getElementById("char-count");
  const charNoSpaces = document.getElementById("char-no-spaces");
  const sentenceCount = document.getElementById("sentence-count");
  const paragraphCount = document.getElementById("paragraph-count");
  const readingTime = document.getElementById("reading-time");
  const clearButton = document.getElementById("clear-text");

  const numberFormat = new Intl.NumberFormat("es-ES");

  function updateStatistics() {
    const text = textInput.value;
    const trimmedText = text.trim();

    const words = trimmedText
      ? trimmedText.split(/\s+/u).length
      : 0;

    const characters = [...text].length;
    const charactersWithoutSpaces = [...text.replace(/\s/gu, "")].length;

    const sentences = trimmedText
      ? (trimmedText.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/gu) || [])
          .filter(sentence => sentence.trim().length > 0).length
      : 0;

    const paragraphs = trimmedText
      ? trimmedText.split(/\n\s*\n/u)
          .filter(paragraph => paragraph.trim().length > 0).length
      : 0;

    const minutes = words / 200;

    let timeText = "0 min";

    if (words > 0) {
      if (minutes < 1) {
        timeText = "Menos de 1 min";
      } else {
        const roundedMinutes = Math.ceil(minutes);
        timeText = `${numberFormat.format(roundedMinutes)} min`;
      }
    }

    wordCount.textContent = numberFormat.format(words);
    charCount.textContent = numberFormat.format(characters);
    charNoSpaces.textContent = numberFormat.format(charactersWithoutSpaces);
    sentenceCount.textContent = numberFormat.format(sentences);
    paragraphCount.textContent = numberFormat.format(paragraphs);
    readingTime.textContent = timeText;
  }

  textInput.addEventListener("input", updateStatistics);

  clearButton.addEventListener("click", () => {
    textInput.value = "";
    updateStatistics();
    textInput.focus();
  });

  updateStatistics();
});
