const root = document.documentElement;
const themeToggle = document.querySelector("[data-theme-toggle]");

if (themeToggle) {
  const meta = document.querySelector('meta[name="theme-color"]');
  const sync = () => {
    const light = root.dataset.theme === "light";
    themeToggle.setAttribute("aria-pressed", String(light));
    themeToggle.setAttribute("aria-label", light ? "切换到深色模式" : "切换到浅色模式");
    if (meta) meta.setAttribute("content", light ? "#e9e4d8" : "#0a0a0b");
  };
  sync();
  themeToggle.addEventListener("click", () => {
    const light = root.dataset.theme !== "light";
    if (light) root.dataset.theme = "light";
    else delete root.dataset.theme;
    try {
      localStorage.setItem("nc-theme", light ? "light" : "dark");
    } catch {
      /* storage may be blocked */
    }
    sync();
  });
}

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

const search = document.querySelector("[data-search-input]");

if (search) {
  const entries = [...document.querySelectorAll(".logrow[data-search]")];
  const empty = document.querySelector("[data-search-empty]");
  const count = document.querySelector("[data-search-count]");

  const apply = () => {
    const q = search.value.trim().toLowerCase();
    let hits = 0;
    entries.forEach((row) => {
      const hit = !q || row.dataset.search.includes(q);
      row.hidden = !hit;
      if (hit) hits += 1;
    });
    if (empty) empty.hidden = hits > 0;
    if (count) count.textContent = String(hits).padStart(2, "0");
  };

  search.addEventListener("input", apply);
  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    if (
      event.key === "/" &&
      tag !== "INPUT" &&
      tag !== "TEXTAREA" &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey
    ) {
      event.preventDefault();
      search.focus();
    }
  });
  apply();
}
