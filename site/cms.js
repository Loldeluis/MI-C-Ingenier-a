const serviceIcons = {
  building: '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M9 39V13l15-7 15 7v26M17 39V25h14v14M6 39h36M18 15h.1M24 15h.1M30 15h.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  construction: '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 40h32M12 40V22l12-9 12 9v18M18 40V28h12v12M8 22l16-12 16 12M18 21h.1M24 21h.1M30 21h.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  clock: '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="16" stroke="currentColor" stroke-width="1.8"/><path d="M24 14v10l7 5M24 4v4M44 24h-4M24 44v-4M4 24h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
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
  if (typeof value !== "string") return fallback;
  const href = value.trim();
  if (href.startsWith("#") || (href.startsWith("/") && !href.startsWith("//")) || /^https?:\/\//i.test(href) || /^mailto:/i.test(href) || /^tel:/i.test(href)) return href;
  return fallback;
}

function safeImage(value, fallback) {
  if (typeof value !== "string") return fallback;
  const image = value.trim();
  if (image.startsWith("/") || image.startsWith("images/") || /^https?:\/\//i.test(image)) return image;
  return fallback;
}

function showCmsStatus(message) {
  const status = document.querySelector("[data-cms-status]");
  if (!status) return;
  status.dataset.state = "error";
  status.textContent = message;
  status.hidden = false;
}

function setText(path, value) {
  if (typeof value !== "string") return;
  document.querySelectorAll(`[data-cms-text="${path}"]`).forEach((element) => {
    element.textContent = value;
  });
}

function setImage(element, value, fallback) {
  const image = safeImage(value, fallback);
  if (!image) return;
  element.src = image;
  if (element.classList.contains("brand-image")) {
    element.hidden = false;
    const wordmark = element.parentElement?.querySelector(".brand-mark");
    if (wordmark) wordmark.hidden = true;
  }
}

function renderNavigation(links) {
  const navigation = document.querySelector("#primary-navigation");
  if (!navigation || !Array.isArray(links)) return;
  const items = links.filter((link) => isRecord(link) && typeof link.label === "string").map((link) => {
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
  if (!grid || !Array.isArray(services)) return;
  const cards = services.map((service, index) => {
    const card = document.createElement("article");
    card.className = "service-card";
    const phase = document.createElement("span");
    phase.className = "card-number";
    phase.textContent = `${String(index + 1).padStart(2, "0")} / ${service.phase || ""}`;
    const icon = document.createElement("div");
    icon.className = "service-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = serviceIcons[service.icon] || serviceIcons.building;
    const title = document.createElement("h3");
    title.textContent = service.name || "";
    const description = document.createElement("p");
    description.textContent = service.description || "";
    const link = document.createElement("a");
    link.href = safeHref(service.cta_href);
    link.append(document.createTextNode(service.cta_label || "Consultar"));
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    link.append(" ", arrow);
    card.append(phase, icon, title, description, link);
    return card;
  });
  if (!cards.length) {
    const empty = document.createElement("p");
    empty.className = "empty-content";
    empty.textContent = "Aún no hay servicios publicados.";
    grid.replaceChildren(empty);
  } else {
    grid.replaceChildren(...cards);
  }
}

function renderProjectFilters(projects, allLabel) {
  const filters = document.querySelector(".project-filters");
  if (!filters || !Array.isArray(projects)) return;
  const categories = new Map();
  projects.forEach((project) => {
    const key = String(project.category_key || "").trim();
    if (key && !categories.has(key)) categories.set(key, String(project.category || key));
  });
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
  const buttons = [all];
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
  if (!grid || !Array.isArray(projects)) return;
  const cards = projects.map((project) => {
    const categoryKey = String(project.category_key || "").trim();
    const card = document.createElement("article");
    card.className = "project-card";
    card.dataset.category = categoryKey;
    const link = document.createElement("a");
    link.className = "project-image";
    link.href = safeHref(project.link_href);
    link.setAttribute("aria-label", `Consultar sobre ${project.name || "este proyecto"}`);
    const image = document.createElement("img");
    image.src = safeImage(project.image_url, fallbackProjectImages[categoryKey] || "images/project-edificacion.svg");
    image.alt = project.image_alt || project.name || "";
    const open = document.createElement("span");
    open.className = "project-open";
    open.setAttribute("aria-hidden", "true");
    open.textContent = "↗";
    const label = document.createElement("span");
    label.className = "project-demo-label";
    label.textContent = project.is_sample ? "PROYECTO DE MUESTRA" : "PROYECTO";
    link.append(image, open, label);
    const details = document.createElement("div");
    details.className = "project-details";
    const category = document.createElement("span");
    category.textContent = String(project.category || "").toUpperCase();
    const title = document.createElement("h3");
    title.textContent = project.name || "";
    const description = document.createElement("p");
    description.textContent = project.description || "";
    details.append(category, title, description);
    card.append(link, details);
    return card;
  });
  if (!cards.length) {
    const empty = document.createElement("p");
    empty.className = "empty-content";
    empty.textContent = "Aún no hay proyectos publicados.";
    grid.replaceChildren(empty);
  } else {
    grid.replaceChildren(...cards);
  }
}

function applySectionVisibility(visibility) {
  if (!isRecord(visibility)) return;
  document.querySelectorAll("[data-cms-section]").forEach((section) => {
    if (typeof visibility[section.dataset.cmsSection] === "boolean") {
      section.classList.toggle("cms-hidden", !visibility[section.dataset.cmsSection]);
    }
  });
}

function applySectionOrder(order) {
  if (!Array.isArray(order)) return;
  const main = document.querySelector("#contenido");
  if (!main) return;
  const sections = new Map([...main.querySelectorAll("[data-cms-section]")].map((section) => [section.dataset.cmsSection, section]));
  const allowed = ["hero", "about", "services", "projects", "cta", "contact"];
  const ordered = [...new Set(order.filter((key) => allowed.includes(key))), ...allowed.filter((key) => !order.includes(key))];
  ordered.forEach((key) => {
    const section = sections.get(key);
    if (section) main.append(section);
  });
}

function applySettings(row, services, projects) {
  if (!isRecord(row)) throw new Error("La configuración publicada no es válida.");
  document.title = row.site_title || document.title;
  const description = document.querySelector('meta[name="description"]');
  if (description && row.site_description) description.content = row.site_description;
  const theme = isRecord(row.theme) ? row.theme : {};
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor && /^#[0-9a-fA-F]{6}$/.test(theme.navy || "")) themeColor.content = theme.navy;
  const colors = { navy: "--navy", navyDeep: "--navy-deep", blue: "--blue", blueLight: "--blue-light", bluePale: "--blue-pale", white: "--white", inkSoft: "--ink-soft", line: "--line" };
  Object.entries(colors).forEach(([field, variable]) => {
    if (/^#[0-9a-fA-F]{6}$/.test(theme[field] || "")) document.documentElement.style.setProperty(variable, theme[field]);
  });
  const fontStacks = { sans: '"Aptos", "Segoe UI", sans-serif', serif: 'Georgia, "Times New Roman", serif', mono: '"Cascadia Code", Consolas, monospace' };
  if (fontStacks[theme.fontStyle]) document.documentElement.style.setProperty("--font", fontStacks[theme.fontStyle]);

  const settings = {
    brand: row.brand,
    hero: row.hero,
    about: row.about,
    servicesSection: row.services_section,
    projectsSection: row.projects_section,
    callToAction: row.call_to_action,
    contact: row.contact,
    footer: row.footer,
  };
  document.querySelectorAll("[data-cms-text]").forEach((element) => {
    const value = getPath(settings, element.dataset.cmsText);
    if (typeof value === "string") element.textContent = value;
  });
  document.querySelectorAll("[data-cms-placeholder]").forEach((element) => {
    const value = getPath(settings, element.dataset.cmsPlaceholder);
    if (typeof value === "string") element.setAttribute("placeholder", value);
  });
  document.querySelectorAll("[data-cms-href]").forEach((element) => {
    const value = getPath(settings, element.dataset.cmsHref);
    if (typeof value === "string") element.href = safeHref(value);
  });
  document.querySelectorAll("[data-cms-image]").forEach((element) => {
    const value = getPath(settings, element.dataset.cmsImage);
    if (element instanceof HTMLImageElement && typeof value === "string") setImage(element, value, element.getAttribute("src"));
  });
  document.querySelectorAll(".brand").forEach((element) => {
    if (isRecord(row.brand)) element.setAttribute("aria-label", `${row.brand.mark || "MI&C"} ${row.brand.subtitle || "INGENIERÍA"}`);
  });
  const contactEmail = document.querySelector("[data-cms-contact-email]");
  if (contactEmail instanceof HTMLAnchorElement && isRecord(row.contact)) {
    const email = row.contact.email;
    if (typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      contactEmail.textContent = email;
      contactEmail.href = `mailto:${encodeURIComponent(email)}`;
      contactEmail.hidden = false;
    }
  }
  const form = document.querySelector(".contact-form");
  if (form && isRecord(row.contact) && typeof row.contact.submissionNotice === "string") form.dataset.submitNotice = row.contact.submissionNotice;

  if (Array.isArray(row.navigation)) renderNavigation(row.navigation);
  renderServices(services);
  renderProjectFilters(projects, isRecord(row.projects_section) ? row.projects_section.allFilterLabel : "Todos");
  renderProjects(projects);
  applySectionVisibility(row.section_visibility);
  applySectionOrder(row.section_order);
}

async function loadPublishedContent() {
  const config = window.MIC_CMS_CONFIG;
  if (!config?.url || !config?.anonKey) {
    showCmsStatus("El CMS aún no está configurado. Se muestra el contenido de ejemplo.");
    return;
  }
  if (!window.supabase?.createClient) {
    showCmsStatus("No se pudo cargar el SDK de Supabase; se conserva el contenido de ejemplo.");
    return;
  }
  try {
    const supabase = window.supabase.createClient(config.url, config.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const [settingsResult, servicesResult, projectsResult] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", "main").limit(1),
      supabase.from("services").select("*").eq("published", true).order("display_order", { ascending: true }),
      supabase.from("projects").select("*").eq("published", true).order("display_order", { ascending: true }),
    ]);
    if (settingsResult.error) throw settingsResult.error;
    if (servicesResult.error) throw servicesResult.error;
    if (projectsResult.error) throw projectsResult.error;
    if (!settingsResult.data?.length) {
      showCmsStatus("No existe la configuración del sitio en Supabase. Se conserva el contenido de ejemplo.");
      return;
    }
    applySettings(settingsResult.data[0], servicesResult.data || [], projectsResult.data || []);
  } catch (error) {
    console.error("No se pudo cargar el contenido publicado desde Supabase.", error);
    showCmsStatus("No se pudo cargar Supabase; se conserva el contenido de ejemplo.");
  }
}

loadPublishedContent();
