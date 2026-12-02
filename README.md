# MI&C Ingeniería

Sitio público estático alojado en GitHub Pages con un panel administrativo propio basado en Supabase.

## Arquitectura

```text
site/
  index.html       Página pública
  cms.js           Lectura pública de Supabase
  cms-config.js    Configuración pública generada por GitHub Actions
  admin/           Panel administrativo estático
  images/          Imágenes locales de respaldo
supabase/
  migrations/      Esquema PostgreSQL y políticas RLS
  seed.sql         Contenido inicial reproducible
.github/workflows/ Publicación a GitHub Pages
```

La clave pública de Supabase puede quedar visible en el navegador. Nunca agregues `service_role`, secretos, contraseñas o tokens privados a `site/cms-config.js`, GitHub Pages, Actions variables o este repositorio.

## Crear el proyecto Supabase

1. Crea un proyecto en Supabase.
2. Desde **SQL Editor**, ejecuta `supabase/migrations/001_initial.sql`.
3. Ejecuta `supabase/seed.sql` para cargar el contenido demostrativo.
4. Agrega `https://loldeluis.github.io` a **Authentication → URL Configuration** como URL permitida.
5. Crea el bucket `mic-site-images` como público si la migración no lo creó.

## Crear el primer administrador

La aplicación no ofrece registro público.

1. En **Authentication → Users**, crea el usuario autorizado con correo y contraseña.
2. Ejecuta en SQL Editor, sustituyendo el UUID real:

```sql
insert into public.admin_profiles (user_id, role, display_name)
values ('00000000-0000-0000-0000-000000000000', 'admin', 'Administrador');
```

No uses contraseñas inseguras ni las guardes en el repositorio.

## Variables públicas

En GitHub Actions, abre **Settings → Secrets and variables → Actions → Variables** y crea:

- `SUPABASE_URL`: la API del proyecto, por ejemplo `https://<project-ref>.supabase.co`; no la URL `/dashboard/project/...`.
- `SUPABASE_ANON_KEY`: clave publishable o anon pública de Supabase.

El workflow no despliega si falta alguna de estas variables. El sitio público y el panel cargan el SDK oficial `@supabase/supabase-js` desde jsDelivr.

Consulta `.env.example` como referencia local. No incluyas claves privadas.

Para una prueba local, reemplaza temporalmente el contenido de `site/cms-config.js`:

```js
window.MIC_CMS_CONFIG = {
  url: "https://tu-proyecto.supabase.co",
  anonKey: "TU_CLAVE_PUBLICA",
};
```

Ejecuta un servidor estático desde la raíz:

```powershell
python -m http.server 8080 --directory site
```

Abre:

- `http://localhost:8080/`
- `http://localhost:8080/admin/`

## Base de datos

Las tablas principales son:

- `site_settings`: configuración general y textos.
- `services`: servicios publicados o borradores.
- `projects`: proyectos publicados o borradores.
- `admin_profiles`: roles y usuarios autorizados.

Las políticas RLS permiten lectura pública de registros publicados y requieren una entrada en `admin_profiles` con rol `admin` o `editor` para modificar contenido.

Las funciones y políticas usan `auth.uid()` en la base de datos. Ocultar botones o rutas en JavaScript no sustituye RLS.

## Storage

El bucket público `mic-site-images` guarda imágenes del sitio. Los visitantes pueden leer sus objetos. Las escrituras están limitadas a usuarios autenticados incluidos en `admin_profiles`.

Desde el panel puedes seleccionar una imagen antes de guardarla. También puedes almacenar una ruta pública existente como respaldo.

## GitHub Pages

El workflow publica el directorio `site/` al hacer push a `main`.

El sitio debe conservar la subruta:

- `https://loldeluis.github.io/MI-C-Ingenier-a/`
- `https://loldeluis.github.io/MI-C-Ingenier-a/admin/`

Las variables públicas deben configurarse antes del despliegue. Si no están configuradas, el sitio conserva su contenido HTML local como respaldo.

## Uso del panel

- **Dashboard:** totales y estado de conexión.
- **Página y diseño:** título SEO, descripción, marca, navegación y orden/visibilidad de secciones mediante JSON.
- **Servicios:** crear, editar, publicar, ordenar y eliminar servicios.
- **Proyectos:** crear, editar, publicar, ordenar y eliminar proyectos.
- **Storage:** subir y reemplazar imágenes desde formularios.

Las eliminaciones requieren confirmación. Los borradores no aparecen en las consultas públicas.

## Seguridad operativa

- No habilites registro público.
- Crea usuarios solo desde Authentication.
- Otorga roles únicamente desde SQL Editor o una operación administrativa restringida.
- Revisa las políticas RLS después de cualquier cambio de esquema.
- No conviertas el frontend en responsable de validar permisos; las políticas son la barrera real.

## Solución de problemas

- **El sitio conserva el contenido de ejemplo:** revisa `SUPABASE_URL`, `SUPABASE_ANON_KEY`, las políticas RLS y que exista `site_settings.id = 'main'`.
- **No inicia sesión:** confirma el usuario en Authentication y agrega el dominio de GitHub Pages como URL permitida.
- **Cuenta sin permisos:** agrega el UUID del usuario a `admin_profiles`.
- **No suben imágenes:** confirma que el bucket existe, es público para lectura y que las políticas Storage permiten al perfil administrador.
- **El panel carga bajo una ruta incorrecta:** conserva enlaces relativos y no uses rutas absolutas al dominio raíz.
