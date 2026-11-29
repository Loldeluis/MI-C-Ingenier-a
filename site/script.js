const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

menuToggle?.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  const menuLabel = menuToggle.querySelector(".sr-only");
  if (menuLabel) {
    menuLabel.textContent = isExpanded ? "Abrir menú" : "Cerrar menú";
  }
  navigation?.classList.toggle("is-open", !isExpanded);
});

navigation?.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || !event.target.closest("a")) {
    return;
  }

  menuToggle?.setAttribute("aria-expanded", "false");
  const menuLabel = menuToggle?.querySelector(".sr-only");
  if (menuLabel) {
    menuLabel.textContent = "Abrir menú";
  }
  navigation.classList.remove("is-open");
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const button = event.target.closest(".filter-button");
  if (!(button instanceof HTMLButtonElement)) {
    return;
  }

  const filter = button.dataset.filter;

  document.querySelectorAll(".filter-button").forEach((filterButton) => {
    const isActive = filterButton === button;
    filterButton.classList.toggle("is-active", isActive);
    filterButton.setAttribute("aria-pressed", String(isActive));
  });

  document.querySelectorAll(".project-card").forEach((card) => {
    card.hidden = filter !== "todos" && card.dataset.category !== filter;
  });
});

const contactForm = document.querySelector(".contact-form");
contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const notice = contactForm.querySelector(".form-notice");
  if (notice) {
    notice.textContent =
      contactForm.dataset.submitNotice ??
      "Este formulario aún no está conectado a un servicio de envío.";
  }
});

const year = document.querySelector("#current-year");
if (year) {
  year.textContent = String(new Date().getFullYear());
}
