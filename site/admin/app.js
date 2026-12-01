const app = document.querySelector("#app");
const toast = document.querySelector("#toast");
const confirmDialog = document.querySelector("#confirm-dialog");
const config = window.MIC_CMS_CONFIG || {};

let supabaseClient;
let currentUser;
let profile;
let currentView = "dashboard";
let services = [];
let projects = [];

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { toast.hidden = true; }, 4000);
}

function isConfigured() {
  return Boolean(config.url && config.anonKey);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  })[character]);
}

async function confirmAction(message) {
  document.querySelector("#confirm-message").textContent = message;
  confirmDialog.showModal();
  return new Promise((resolve) => {
    confirmDialog.onclose = () => resolve(confirmDialog.returnValue === "confirm");
  });
}

function renderLogin(error = "") {
  app.innerHTML = `
    <section class="login-shell">
      <form class="login-card" id="login-form">
        <p class="brand-label">MI&amp;C INGENIERÍA · ADMINISTRACIÓN</p>
        <h1>Iniciar sesión</h1>
        <p>Accede al panel de contenidos.</p>
        <div class="field">
          <label for="email">Correo electrónico</label>
          <input id="email" name="email" type="email" autocomplete="username" required>
        </div>
        <div class="field">
          <label for="password">Contraseña</label>
          <input id="password" name="password" type="password" autocomplete="current-password" required>
        </div>
        <p class="error">${escapeHtml(error)}</p>
        <button class="button-primary" type="submit">Entrar</button>
      </form>
    </section>`;

  document.querySelector("#login-form").onsubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const button = event.currentTarget.querySelector("button");
    button.disabled = true;
    button.textContent = "Verificando...";
    const { error: loginError } = await supabaseClient.auth.signInWithPassword({
      email: form.get("email"),
      password: form.get("password"),
    });
    button.disabled = false;
    button.textContent = "Entrar";
    if (loginError) renderLogin("Correo o contraseña incorrectos.");
  };
}

function renderShell() {
  app.innerHTML = `
    <div class="admin-shell">
      <aside class="sidebar">
        <div class="sidebar-brand">MI&amp;C <strong>ADMINISTRACIÓN</strong></div>
        <nav>
          <button class="nav-button ${currentView === "dashboard" ? "active" : ""}" data-view="dashboard">Dashboard</button>
          <button class="nav-button ${currentView === "settings" ? "active" : ""}" data-view="settings">Página y diseño</button>
          <button class="nav-button ${currentView === "services" ? "active" : ""}" data-view="services">Servicios</button>
          <button class="nav-button ${currentView === "projects" ? "active" : ""}" data-view="projects">Proyectos</button>
        </nav>
        <div class="sidebar-footer">
          <p>${escapeHtml(currentUser.email)}</p>
          <button class="button-secondary" id="logout-button" type="button">Cerrar sesión</button>
        </div>
      </aside>
      <main class="admin-main" id="admin-content"></main>
    </div>`;

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      currentView = button.dataset.view;
      renderShell();
      loadView();
    });
  });
  document.querySelector("#logout-button").addEventListener("click", async () => {
    await supabaseClient.auth.signOut();
  });
}

async function loadCollections() {
  const [servicesResult, projectsResult] = await Promise.all([
    supabaseClient.from("services").select("*").order("display_order"),
    supabaseClient.from("projects").select("*").order("display_order"),
  ]);
  if (servicesResult.error) throw servicesResult.error;
  if (projectsResult.error) throw projectsResult.error;
  services = servicesResult.data || [];
  projects = projectsResult.data || [];
}

function renderDashboard() {
  const publishedServices = services.filter((item) => item.published).length;
  const publishedProjects = projects.filter((item) => item.published).length;
  document.querySelector("#admin-content").innerHTML = `
    <header class="admin-header">
      <h1>Dashboard</h1>
      <a class="button-secondary" href="../" target="_blank" rel="noreferrer">Ver sitio público</a>
    </header>
    <section class="stats">
      <article class="stat"><span>Servicios</span><strong>${services.length}</strong></article>
      <article class="stat"><span>Servicios publicados</span><strong>${publishedServices}</strong></article>
      <article class="stat"><span>Proyectos</span><strong>${projects.length}</strong></article>
      <article class="stat"><span>Proyectos publicados</span><strong>${publishedProjects}</strong></article>
    </section>
    <section class="panel">
      <h2>Estado de conexión</h2>
      <p>Conectado a Supabase como <strong>${profile.role}</strong>.</p>
      <button class="button-primary" style="width:auto" id="reload-data" type="button">Actualizar datos</button>
    </section>`;
  document.querySelector("#reload-data").addEventListener("click", async () => {
    await loadCollections();
    renderDashboard();
    showToast("Datos actualizados.");
  });
}

function collectionTable(type) {
  const isServices = type === "services";
  const rows = isServices ? services : projects;
  document.querySelector("#admin-content").innerHTML = `
    <header class="admin-header">
      <h1>${isServices ? "Servicios" : "Proyectos"}</h1>
    </header>
    <section class="panel">
      <div class="toolbar">
        <p>${rows.length} elementos</p>
        <button class="button-primary" style="width:auto" id="create-item" type="button">Crear ${isServices ? "servicio" : "proyecto"}</button>
      </div>
      ${rows.length ? `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nombre</th><th>Categoría</th><th>Orden</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              ${rows.map((row) => `
                <tr>
                  <td>${escapeHtml(isServices ? row.name : row.name)}</td>
                  <td>${escapeHtml(row.category || "—")}</td>
                  <td>${row.display_order}</td>
                  <td><span class="status ${row.published ? "published" : "draft"}">${row.published ? "Publicado" : "Borrador"}</span></td>
                  <td><div class="row-actions">
                    <button type="button" data-edit="${row.id}">Editar</button>
                    <button type="button" data-delete="${row.id}">Eliminar</button>
                  </div></td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>` : `<p class="empty">No hay ${isServices ? "servicios" : "proyectos"} todavía.</p>`}
    </section>`;

  document.querySelector("#create-item").addEventListener("click", () => renderItemForm(type));
  document.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () => {
      const row = rows.find((item) => item.id === button.dataset.edit);
      renderItemForm(type, row);
    });
  });
  document.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", async () => {
      const row = rows.find((item) => item.id === button.dataset.delete);
      if (!await confirmAction(`¿Eliminar ${row?.name || "este elemento"}?`)) return;
      const { error } = await supabaseClient.from(type).delete().eq("id", row.id);
      if (error) return showToast(error.message);
      await loadCollections();
      collectionTable(type);
      showToast("Elemento eliminado.");
    });
  });
}

function slugify(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function renderItemForm(type, row = null) {
  const isServices = type === "services";
  document.querySelector("#admin-content").innerHTML = `
    <header class="admin-header"><h1>${row ? "Editar" : "Crear"} ${isServices ? "servicio" : "proyecto"}</h1></header>
    <section class="panel">
      <form id="item-form">
        <div class="form-grid">
          <div class="field"><label for="name">Nombre</label><input id="name" name="name" value="${escapeHtml(row?.name || "")}" required></div>
          <div class="field"><label for="slug">Slug</label><input id="slug" name="slug" value="${escapeHtml(row?.slug || "")}" required></div>
          <div class="field"><label for="category">Categoría</label><input id="category" name="category" value="${escapeHtml(row?.category || "")}"></div>
          <div class="field"><label for="display_order">Orden</label><input id="display_order" name="display_order" type="number" value="${row?.display_order ?? 0}" required></div>
          ${isServices ? `
            <div class="field"><label for="phase">Fase</label><input id="phase" name="phase" value="${escapeHtml(row?.phase || "")}"></div>
            <div class="field"><label for="icon">Icono</label><select id="icon" name="icon"><option value="building" ${row?.icon === "building" ? "selected" : ""}>Edificio</option><option value="construction" ${row?.icon === "construction" ? "selected" : ""}>Construcción</option><option value="clock" ${row?.icon === "clock" ? "selected" : ""}>Reloj</option></select></div>
            <div class="field"><label for="cta_label">Texto del enlace</label><input id="cta_label" name="cta_label" value="${escapeHtml(row?.cta_label || "Consultar")}"></div>
            <div class="field"><label for="cta_href">Destino del enlace</label><input id="cta_href" name="cta_href" value="${escapeHtml(row?.cta_href || "#contacto")}"></div>` : `
            <div class="field"><label for="category_key">Clave de filtro</label><input id="category_key" name="category_key" value="${escapeHtml(row?.category_key || "")}"></div>
            <div class="field"><label for="link_href">Destino</label><input id="link_href" name="link_href" value="${escapeHtml(row?.link_href || "#contacto")}"></div>
            <div class="field"><label for="project_date">Fecha</label><input id="project_date" name="project_date" type="date" value="${row?.project_date || ""}"></div>
            <div class="field"><label for="location">Ubicación</label><input id="location" name="location" value="${escapeHtml(row?.location || "")}"></div>
            <div class="field"><label for="image_alt">Descripción de imagen</label><input id="image_alt" name="image_alt" value="${escapeHtml(row?.image_alt || "")}"></div>
            <div class="field"><label><input type="checkbox" name="is_sample" ${row?.is_sample !== false ? "checked" : ""}> Proyecto de muestra</label></div>`}
          <div class="field full"><label for="description">Descripción</label><textarea id="description" name="description">${escapeHtml(row?.description || "")}</textarea></div>
          <div class="field full"><label for="image_url">Imagen o ruta</label><input id="image_url" name="image_url" value="${escapeHtml(row?.image_url || "")}" placeholder="images/proyecto.svg"><input id="image_file" type="file" accept="image/*"><img id="image_preview" class="preview" alt="Vista previa" ${row?.image_url ? `src="${escapeHtml(row.image_url)}"` : "hidden"}></div>
          <div class="field full"><label><input type="checkbox" name="published" ${row?.published !== false ? "checked" : ""}> Publicado</label></div>
        </div>
        <div class="row-actions">
          <button class="button-secondary" type="button" id="cancel-edit">Cancelar</button>
          <button class="button-primary" style="width:auto" type="submit">Guardar</button>
        </div>
      </form>
    </section>`;

  const nameInput = document.querySelector("#name");
  const slugInput = document.querySelector("#slug");
  if (!row) nameInput.addEventListener("input", () => { slugInput.value = slugify(nameInput.value); });
  const fileInput = document.querySelector("#image_file");
  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const preview = document.querySelector("#image_preview");
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
  });
  document.querySelector("#cancel-edit").addEventListener("click", () => collectionTable(type));
  document.querySelector("#item-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get("name").trim(),
      slug: form.get("slug").trim(),
      description: form.get("description").trim(),
      category: form.get("category")?.trim() || null,
      display_order: Number(form.get("display_order")),
      published: form.has("published"),
      image_url: form.get("image_url").trim() || null,
    };
    if (isServices) {
      Object.assign(payload, { phase: form.get("phase")?.trim() || null, icon: form.get("icon"), cta_label: form.get("cta_label")?.trim() || "Consultar", cta_href: form.get("cta_href")?.trim() || "#contacto" });
    } else {
      Object.assign(payload, {
        category_key: form.get("category_key")?.trim() || null,
        link_href: form.get("link_href")?.trim() || "#contacto",
        project_date: form.get("project_date") || null,
        location: form.get("location")?.trim() || null,
        image_alt: form.get("image_alt")?.trim() || null,
        is_sample: form.has("is_sample"),
      });
    }
    const file = fileInput.files?.[0];
    if (file) {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${type}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
      const upload = await supabaseClient.storage.from("mic-site-images").upload(path, file, { upsert: false });
      if (upload.error) return showToast(upload.error.message);
      payload.image_url = supabaseClient.storage.from("mic-site-images").getPublicUrl(path).data.publicUrl;
      document.querySelector("#image_preview").src = payload.image_url;
    }
    const query = row
      ? supabaseClient.from(type).update(payload).eq("id", row.id)
      : supabaseClient.from(type).insert(payload);
    const { error } = await query;
    if (error) return showToast(error.message);
    await loadCollections();
    collectionTable(type);
    showToast(row ? "Cambios guardados." : "Elemento creado.");
  });
}

async function renderSettings() {
  const { data, error } = await supabaseClient.from("site_settings").select("*").eq("id", "main").maybeSingle();
  if (error) return showToast(error.message);
  const settings = data || {};
  document.querySelector("#admin-content").innerHTML = `
    <header class="admin-header"><h1>Página y diseño</h1></header>
    <section class="panel">
      <form id="settings-form">
        <div class="form-grid">
          <div class="field"><label for="site_title">Título SEO</label><input id="site_title" name="site_title" value="${escapeHtml(settings.site_title || "")}" required></div>
          <div class="field"><label for="site_description">Descripción SEO</label><textarea id="site_description" name="site_description">${escapeHtml(settings.site_description || "")}</textarea></div>
          <div class="field full"><label for="brand_mark">Marca corta</label><input id="brand_mark" name="brand_mark" value="${escapeHtml(settings.brand?.mark || "MI&C")}"></div>
          <div class="field full"><label for="navigation">Navegación JSON</label><textarea id="navigation" name="navigation">${escapeHtml(JSON.stringify(settings.navigation || [], null, 2))}</textarea></div>
          <div class="field full"><label for="section_visibility">Visibilidad de secciones JSON</label><textarea id="section_visibility" name="section_visibility">${escapeHtml(JSON.stringify(settings.section_visibility || {}, null, 2))}</textarea></div>
          <div class="field full"><label for="section_order">Orden de secciones JSON</label><textarea id="section_order" name="section_order">${escapeHtml(JSON.stringify(settings.section_order || [], null, 2))}</textarea></div>
        </div>
        <button class="button-primary" style="width:auto" type="submit">Guardar configuración</button>
      </form>
    </section>`;
  document.querySelector("#settings-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    let navigation, visibility, order;
    try {
      navigation = JSON.parse(form.get("navigation"));
      visibility = JSON.parse(form.get("section_visibility"));
      order = JSON.parse(form.get("section_order"));
    } catch {
      return showToast("Los campos JSON tienen formato inválido.");
    }
    const brand = { ...(settings.brand || {}), mark: form.get("brand_mark").trim() };
    const payload = { id: "main", site_title: form.get("site_title").trim(), site_description: form.get("site_description").trim(), brand, navigation, section_visibility: visibility, section_order: order };
    const { error } = await supabaseClient.from("site_settings").upsert(payload);
    if (error) return showToast(error.message);
    showToast("Configuración guardada.");
  });
}

async function loadView() {
  const content = document.querySelector("#admin-content");
  if (!content) return;
  content.innerHTML = "<p>Cargando…</p>";
  try {
    await loadCollections();
    if (currentView === "dashboard") renderDashboard();
    if (currentView === "services") collectionTable("services");
    if (currentView === "projects") collectionTable("projects");
    if (currentView === "settings") await renderSettings();
  } catch (error) {
    content.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`;
  }
}

async function initialize() {
  if (!isConfigured()) {
    app.innerHTML = `<section class="login-shell"><div class="login-card"><p class="brand-label">MI&amp;C INGENIERÍA</p><h1>Configuración pendiente</h1><p>Define las variables públicas de Supabase en GitHub Actions o <code>site/cms-config.js</code>.</p></div></section>`;
    return;
  }
  supabaseClient = supabase.createClient(config.url, config.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  const sessionResult = await supabaseClient.auth.getSession();
  const applySession = async (session) => {
    if (!session?.user) {
      currentUser = null;
      profile = null;
      renderLogin();
      return;
    }
    currentUser = session.user;
    const { data, error } = await supabaseClient.from("admin_profiles").select("role,display_name").eq("user_id", currentUser.id).maybeSingle();
    if (error || !data) {
      await supabaseClient.auth.signOut();
      renderLogin("Tu cuenta no tiene permisos administrativos.");
      return;
    }
    profile = data;
    renderShell();
    await loadView();
  };
  await applySession(sessionResult.data.session);
  supabaseClient.auth.onAuthStateChange((_event, session) => {
    setTimeout(() => { void applySession(session); }, 0);
  });
}

initialize();
