const siteQuery = `*[_type == "siteSettings" && _id == "siteSettings"][0]{
  ...,
  "brand": brand{..., "logoUrl": logo.asset->url, "faviconUrl": favicon.asset->url},
  "hero": hero{..., "imageUrl": image.asset->url},
  "services": *[_type == "service" && visible == true] | order(order asc){
    _id, title, phase, description, icon, ctaLabel, ctaHref
  },
  "projects": *[_type == "project" && visible == true] | order(order asc){
    _id, title, category, "categoryKey": categoryKey.current, description,
    "imageUrl": image.asset->url, imageAlt, linkHref, isSample
  }
}`;

const serviceIcons = {
  building:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M9 39V13l15-7 15 7v26M17 39V25h14v14M6 39h36M18 15h.1M24 15h.1M30 15h.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  construction:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 40h32M12 40V22l12-9 12 9v18M18 40V28h12v12M8 22l16-12 16 12M18 21h.1M24 21h.1M30 21h.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  clock:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="16" stroke="currentColor" stroke-width="1.8"/><path d="M24 14v10l7 5M24 4v4M44 24h-4M24 44v-4M4 24h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
};

const fallbackProjectImages = {
  edificacion: "images/project-edificacion.svg",
  industrial: "images/project-industrial.svg",
  diseno: "images/project-diseno.svg",
};

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function getPath(record, path) {
  return path.split(".").reduce((value, part) => value?.[part], record);
}

function safeHref(value, fallback = "#contacto") {
  if (typeof value !== "string") {
    return fallback;
  }

  const href = value.trim();
  if (
    href.startsWith("#") ||
    (href.startsWith("/") && !href.startsWith("//")) ||
    /^https:\/\//i.test(href) ||
    /^mailto:/i.test(href) ||
    /^tel:/i.test(href)
  ) {
    return href;
  }
  return fallback;
}

function safeImage(value, fallback) {
  if (typeof value !== "string") {
    return fallback;
  }

  const image = value.trim();
  if (
    (image.startsWith("/") && !image.startsWith("//")) ||
    image.startsWith("images/") ||
    /^https:\/\/cdn\.sanity\.io\//i.test(image)
  ) {
    return image;
  }
  return fallback;
}

function showCmsStatus(message) {
  const status = document.querySelector("[data-cms-status]");
  if (!status) {
    return;
  }
  status.dataset.state = "error";
  status.textContent = message;
  status.hidden = false;
}

function setText(path, value) {
  if (typeof value !== "string") {
    return;
  }
  document.querySelectorAll(`[data-cms-text="${path}"]`).forEach((element) => {
    element.textContent = value;
  });
}

function setImage(element, value, fallback) {
  const image = safeImage(value, fallback);
  if (!image) {
    return;
  }
  element.src = image;
  if (element.classList.contains("brand-image")) {
    element.hidden = false;
    const wordmark = element.parentElement?.querySelector(".brand-mark");
    if (wordmark) {
      wordmark.hidden = true;
    }
  }
}

function renderNavigation(links) {
  const navigation = document.querySelector("#primary-navigation");
  if (!navigation || !Array.isArray(links)) {
    return;
  }

  const items = links
    .filter((link) => isRecord(link) && typeof link.label === "string")
    .map((link) => {
      const anchor = document.createElement("a");
      anchor.textContent = link.label;
      anchor.href = safeHref(link.href);
      if (link.isButton === true) {
        anchor.className = "button button-small";
        const arrow = document.createElement("span");
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "↗";
        anchor.append(" ", arrow);
      }
      return anchor;
    });

  navigation.replaceChildren(...items);
}

function renderServices(services) {
  const grid = document.querySelector('[data-cms-list="services"]');
  if (!grid || !Array.isArray(services)) {
    return;
  }

  const cards = services.map((service, index) => {
    const card = document.createElement("article");
    card.className = "service-card";

    const phase = document.createElement("span");
    phase.className = "card-number";
    phase.textContent = `${String(index + 1).padStart(2, "0")} / ${service.phase ?? ""}`;

    const icon = document.createElement("div");
    icon.className = "service-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = serviceIcons[service.icon] ?? serviceIcons.building;

    const title = document.createElement("h3");
    title.textContent = service.title ?? "";

    const description = document.createElement("p");
    description.textContent = service.description ?? "";

    const link = document.createElement("a");
    link.href = safeHref(service.ctaHref);
    link.append(document.createTextNode(service.ctaLabel || "Consultar"));
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    link.append(" ", arrow);

    card.append(phase, icon, title, description, link);
    return card;
  });

  if (cards.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-content";
    empty.textContent = "Aún no hay servicios publicados.";
    grid.replaceChildren(empty);
    return;
  }
  grid.replaceChildren(...cards);
}

function renderProjectFilters(projects, allLabel) {
  const filters = document.querySelector(".project-filters");
  if (!filters || !Array.isArray(projects)) {
    return;
  }

  const categories = new Map();
  projects.forEach((project) => {
    const key = String(project.categoryKey || project.category || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "");
    if (key && !categories.has(key)) {
      categories.set(key, String(project.category || key));
    }
  });

  const buttons = [];
  const all = document.createElement("button");
  all.className = "filter-button is-active";
  all.type = "button";
  all.dataset.filter = "todos";
  all.setAttribute("aria-pressed", "true");
  all.append(document.createTextNode(allLabel || "Todos"));
  const count = document.createElement("span");
  count.dataset.projectCount = "";
  count.textContent = String(projects.length).padStart(2, "0");
  all.append(" ", count);
  buttons.push(all);

  categories.forEach((label, key) => {
    const button = document.createElement("button");
    button.className = "filter-button";
    button.type = "button";
    button.dataset.filter = key;
    button.setAttribute("aria-pressed", "false");
    button.textContent = label;
    buttons.push(button);
  });

  filters.replaceChildren(...buttons);
}

function renderProjects(projects) {
  const grid = document.querySelector('[data-cms-list="projects"]');
  if (!grid || !Array.isArray(projects)) {
    return;
  }

  const cards = projects.map((project) => {
    const categoryKey = String(project.categoryKey || project.category || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "");
    const imageFallback = fallbackProjectImages[categoryKey] ?? "images/project-edificacion.svg";
    const card = document.createElement("article");
    card.className = "project-card";
    card.dataset.category = categoryKey;
    const link = document.createElement("a");
    link.className = "project-image";
    link.href = safeHref(project.linkHref);
    link.setAttribute("aria-label", `Consultar sobre ${project.title || "este proyecto"}`);
    const image = document.createElement("img");
    image.src = safeImage(project.imageUrl, imageFallback);
    image.alt = project.imageAlt || project.title || "";
    const open = document.createElement("span");
    open.className = "project-open";
    open.setAttribute("aria-hidden", "true");
    open.textContent = "↗";
    const label = document.createElement("span");
    label.className = "project-demo-label";
    label.textContent = project.isSample ? "PROYECTO DE MUESTRA" : "PROYECTO";
    link.append(image, open, label);

    const details = document.createElement("div");
    details.className = "project-details";
    const category = document.createElement("span");
    category.append(document.createTextNode(String(project.category || "").toUpperCase()));
    const title = document.createElement("h3");
    title.textContent = project.title ?? "";
    const description = document.createElement("p");
    description.textContent = project.description ?? "";
    details.append(category, title, description);
    card.append(link, details);
    return card;
  });

  if (cards.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-content";
    empty.textContent = "Aún no hay proyectos publicados.";
    grid.replaceChildren(empty);
    return;
  }
  grid.replaceChildren(...cards);
}

function applySectionVisibility(visibility) {
  if (!isRecord(visibility)) {
    return;
  }
  document.querySelectorAll("[data-cms-section]").forEach((section) => {
    const visible = visibility[section.dataset.cmsSection];
    if (typeof visible === "boolean") {
      section.classList.toggle("cms-hidden", !visible);
    }
  });
}

function applySectionOrder(order) {
  if (!Array.isArray(order)) {
    return;
  }

  const main = document.querySelector("#contenido");
  if (!main) {
    return;
  }
  const sections = new Map(
    [...main.querySelectorAll("[data-cms-section]")].map((section) => [
      section.dataset.cmsSection,
      section,
    ]),
  );
  const allowedSections = ["hero", "about", "services", "projects", "cta", "contact"];
  const orderedSections = [
    ...new Set(order.filter((key) => allowedSections.includes(key))),
    ...allowedSections.filter((key) => !order.includes(key)),
  ];
  orderedSections.forEach((key) => {
    const section = sections.get(key);
    if (section) {
      main.append(section);
      sections.delete(key);
    }
  });
}

function applySettings(settings) {
  if (
    !isRecord(settings) ||
    typeof settings.siteTitle !== "string" ||
    typeof settings.siteDescription !== "string" ||
    !isRecord(settings.brand) ||
    typeof settings.brand.mark !== "string" ||
    typeof settings.brand.subtitle !== "string" ||
    !isRecord(settings.theme) ||
    !isRecord(settings.hero) ||
    !isRecord(settings.about) ||
    !isRecord(settings.servicesSection) ||
    !isRecord(settings.projectsSection) ||
    !isRecord(settings.callToAction) ||
    !isRecord(settings.contact) ||
    !isRecord(settings.footer) ||
    !isRecord(settings.sectionVisibility) ||
    !Array.isArray(settings.navigation) ||
    !Array.isArray(settings.sectionOrder) ||
    !Array.isArray(settings.services) ||
    !Array.isArray(settings.projects) ||
    settings.services.some((service) => !isRecord(service) || typeof service.title !== "string") ||
    settings.projects.some((project) => !isRecord(project) || typeof project.title !== "string")
  ) {
    throw new Error("La configuración publicada no tiene todos los campos requeridos.");
  }

  document.title = settings.siteTitle || document.title;
  const description = document.querySelector('meta[name="description"]');
  if (description && settings.siteDescription) {
    description.content = settings.siteDescription;
  }
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor && /^#[0-9a-fA-F]{6}$/.test(settings.theme.navy || "")) {
    themeColor.content = settings.theme.navy;
  }
  const colors = {
    navy: "--navy",
    navyDeep: "--navy-deep",
    blue: "--blue",
    blueLight: "--blue-light",
    bluePale: "--blue-pale",
    white: "--white",
    inkSoft: "--ink-soft",
    line: "--line",
  };
  Object.entries(colors).forEach(([field, variable]) => {
    const value = settings.theme[field];
    if (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value)) {
      document.documentElement.style.setProperty(variable, value);
    }
  });
  const fontStacks = {
    sans: '"Aptos", "Segoe UI", sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    mono: '"Cascadia Code", Consolas, monospace',
  };
  const font = fontStacks[settings.theme.fontStyle];
  if (font) {
    document.documentElement.style.setProperty("--font", font);
  }

  document.querySelectorAll("[data-cms-text]").forEach((element) => {
    const value = getPath(settings, element.dataset.cmsText);
    if (typeof value === "string") {
      element.textContent = value;
    }
  });
  document.querySelectorAll(".brand").forEach((element) => {
    const suffix = element.classList.contains("brand-footer")
      ? ", volver al inicio"
      : ", inicio";
    element.setAttribute("aria-label", `${settings.brand.mark} ${settings.brand.subtitle}${suffix}`);
  });
  document.querySelectorAll("[data-cms-placeholder]").forEach((element) => {
    const value = getPath(settings, element.dataset.cmsPlaceholder);
    if (typeof value === "string") {
      element.setAttribute("placeholder", value);
    }
  });
  document.querySelectorAll("[data-cms-href]").forEach((element) => {
    const value = getPath(settings, element.dataset.cmsHref);
    if (typeof value === "string") {
      element.href = safeHref(value);
    }
  });
  document.querySelectorAll("[data-cms-image]").forEach((element) => {
    const value = getPath(settings, element.dataset.cmsImage);
    const fallback = element.getAttribute("src");
    if (element instanceof HTMLImageElement && value) {
      setImage(element, value, fallback);
      const alt = getPath(settings, element.dataset.cmsAlt);
      if (typeof alt === "string") {
        element.alt = alt;
      }
    }
  });

  if (settings.brand.faviconUrl) {
    const favicon = document.querySelector("#site-favicon");
    if (favicon) {
      favicon.href = safeImage(settings.brand.faviconUrl, favicon.href);
    }
  }
  const contactEmail = document.querySelector("[data-cms-contact-email]");
  if (contactEmail instanceof HTMLAnchorElement) {
    const email = settings.contact.email;
    if (typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      contactEmail.textContent = email;
      contactEmail.href = `mailto:${encodeURIComponent(email)}`;
      contactEmail.hidden = false;
    }
  }
  const form = document.querySelector(".contact-form");
  if (form && typeof settings.contact?.submissionNotice === "string") {
    form.dataset.submitNotice = settings.contact.submissionNotice;
  }

  renderNavigation(settings.navigation);
  renderServices(settings.services);
  renderProjectFilters(settings.projects, settings.projectsSection?.allFilterLabel);
  renderProjects(settings.projects);
  applySectionVisibility(settings.sectionVisibility);
  applySectionOrder(settings.sectionOrder);
}

async function loadPublishedContent() {
  const config = window.MIC_CMS_CONFIG;
  if (!config?.projectId) {
    showCmsStatus("El CMS aún no está configurado. Se muestra el contenido de ejemplo.");
    return;
  }
  if (!/^[a-z0-9]{8}$/i.test(config.projectId) || !/^[a-z0-9_-]+$/i.test(config.dataset || "")) {
    showCmsStatus("La configuración pública del CMS no es válida.");
    return;
  }

  const endpoint = new URL(
    `https://${config.projectId}.api.sanity.io/v2025-02-19/data/query/${encodeURIComponent(config.dataset)}`,
  );
  endpoint.searchParams.set("query", siteQuery);
  endpoint.searchParams.set("perspective", "published");

  try {
    const response = await fetch(endpoint, { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Sanity respondió con HTTP ${response.status}.`);
    }
    const payload = await response.json();
    if (!payload.result) {
      showCmsStatus("No existe la configuración del sitio en el CMS. Créala desde el panel de administración.");
      return;
    }
    applySettings(payload.result);
  } catch (error) {
    console.error("No se pudo cargar el contenido publicado desde Sanity.", error);
    showCmsStatus("No se pudo cargar el CMS; se conserva el contenido de ejemplo. Revisa el proyecto y sus permisos CORS.");
  }
}

loadPublishedContent();
