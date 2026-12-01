
document.addEventListener("DOMContentLoaded", () => {
  // Actualizar automáticamente el año del pie de página
  const currentYear = new Date().getFullYear();

  document.querySelectorAll("#currentYear, .current-year").forEach(element => {
    element.textContent = currentYear;
  });

  // Búsqueda de herramientas en la página principal
  const searchInput = document.getElementById("globalSearch");
  const toolCards = document.querySelectorAll(".tool-card[data-search]");
  const emptyMessage = document.getElementById("emptyMessage");

  if (searchInput && toolCards.length > 0) {
    searchInput.addEventListener("input", () => {
      const searchTerm = searchInput.value
        .trim()
        .toLocaleLowerCase("es");

      let visibleCards = 0;

      toolCards.forEach(card => {
        const searchableText = (
          card.dataset.search + " " + card.textContent
        ).toLocaleLowerCase("es");

        const matches = searchableText.includes(searchTerm);

        card.hidden = !matches;

        if (matches) {
          visibleCards++;
        }
      });

      if (emptyMessage) {
        emptyMessage.hidden = visibleCards !== 0;
      }
    });
  }
});
