const chips = [...document.querySelectorAll("[data-filter]")];
const rows = [...document.querySelectorAll(".work")];
const groups = [...document.querySelectorAll("[data-family-group]")];

if (chips.length) {
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      rows.forEach((row) => {
        const show =
          filter === "ALL" ||
          (filter === "NPM" ? Number(row.dataset.npm) > 0 : row.dataset.family === filter);
        row.hidden = !show;
      });
      groups.forEach((group) => {
        group.hidden = ![...group.querySelectorAll(".work")].some((row) => !row.hidden);
      });
    });
  });
}
