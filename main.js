
document.addEventListener("DOMContentLoaded", () => {
  // Año automático del pie de página
  const year = document.getElementById("currentYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Buscador de herramientas
  const searchInput = document.getElementById("globalSearch");
  const toolCards = document.querySelectorAll(".tool-card");
  const emptyMessage = document.getElementById("emptyMessage");

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const search = searchInput.value
        .toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

      let visibleCards = 0;

      toolCards.forEach(card => {
        const content = (
          card.innerText + " " + (card.dataset.search || "")
        )
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");

        const matches = content.includes(search);

        card.hidden = !matches;

        if (matches) visibleCards++;
      });

      if (emptyMessage) {
        emptyMessage.hidden = visibleCards !== 0;
      }
    });
  }
});
