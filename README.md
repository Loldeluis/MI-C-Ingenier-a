# MI&C Ingeniería

Sitio público estático en GitHub Pages con un panel de administración protegido por Sanity Studio.

## Arquitectura

- `site/` contiene la página pública, sus estilos y recursos estáticos.
- La página obtiene únicamente contenido publicado del dataset público de Sanity.
- `studio/` define los formularios y la vista del sitio en Sanity Studio; usuarios y roles se administran en Sanity Manage.
- GitHub Actions publica la web y, cuando se configura el proyecto de Sanity, construye el panel en `/admin/`.
- El navegador no contiene tokens de escritura. El acceso de edición requiere una cuenta autorizada en Sanity.

El contenido del dataset será público porque lo consume el sitio. No guardes allí secretos, datos de clientes ni contenido privado.

## Configuración inicial de Sanity

1. Crea un proyecto y un dataset `production` público en [Sanity Manage](https://www.sanity.io/manage); el sitio estático necesita acceso de lectura público.
2. En **API → CORS origins**, agrega `https://loldeluis.github.io` y habilita **Allow credentials** para que el panel autenticado funcione.
3. En GitHub, abre **Settings → Secrets and variables → Actions → Variables** y crea `SANITY_STUDIO_PROJECT_ID` con el Project ID de Sanity. Opcionalmente, define `SANITY_STUDIO_DATASET`; por defecto es `production`.
4. Publica un cambio de código en `main` para iniciar el workflow. El panel quedará disponible en `https://loldeluis.github.io/MI-C-Ingenier-a/admin/`.
5. Invita en Sanity Manage únicamente a las personas que deban editar el contenido.

El Project ID y el nombre del dataset son identificadores públicos, no tokens. No guardes claves ni tokens en GitHub Pages ni en `site/cms-config.js`.

Si `SANITY_STUDIO_PROJECT_ID` aún no está configurado, el workflow conserva una página con instrucciones en `/admin/` y el sitio continúa mostrando su contenido de ejemplo.

## Contenido inicial y desarrollo local

Desde PowerShell:

```powershell
Copy-Item studio\.env.example studio\.env
```

Usa Node.js 24, completa `SANITY_STUDIO_PROJECT_ID` en `studio/.env`, inicia sesión desde `studio/` y ejecuta:

```powershell
Set-Location studio
npm ci
node .\node_modules\sanity\bin\sanity login
npm run seed
npm run dev
```

El comando `seed` importa al dataset `production` los textos y fichas demostrativas definidos en `initial-data.ndjson`. Si configuraste otro dataset, impórtalos con `node .\node_modules\sanity\bin\sanity dataset import .\initial-data.ndjson NOMBRE_DATASET`. Las imágenes permanecen como ilustraciones locales hasta que se sustituyan desde el panel.

Para activar la lectura pública en el sitio, agrega el origen de GitHub Pages en CORS y configura el Project ID en las variables de GitHub Actions. Tras publicar una ficha en Sanity, recarga el sitio para ver los cambios. La vista previa del Studio muestra el contenido publicado; la página estática no puede consultar borradores privados sin un backend.

## Edición disponible

En **Página y diseño** se editan el título, descripción SEO, logotipo, navegación, paleta, tipografía, portada, textos, etiquetas, contacto y pie de página. También se puede ocultar o reordenar secciones.

Las secciones **Servicios** y **Proyectos** permiten crear, editar, ordenar, ocultar y eliminar fichas, además de subir imágenes. Publicar una ficha en Sanity hace que el sitio público la consuma.

El formulario de contacto sigue siendo una demostración y no envía mensajes. Conéctalo a un proveedor antes de recibir solicitudes reales.

## Publicación

El workflow [publish-pages.yml](.github/workflows/publish-pages.yml) publica el contenido de `site/` al hacer push a `main`. Comprueba el resultado en **Actions**. La URL pública es `https://loldeluis.github.io/MI-C-Ingenier-a/`.

## Estructura

```text
site/
  admin/         Panel Sanity generado al configurar el Project ID
  images/        Ilustraciones y favicon locales
  cms.js         Lectura de contenido publicado desde Sanity
  index.html     Página estática con el diseño público
  script.js      Menú, filtros y estado del formulario demostrativo
  styles.css     Diseño y paleta
studio/
  schema.ts      Modelo editable de sitio, servicios y proyectos
  sanity.config.ts  Configuración del panel y la vista previa
  sanity.cli.ts  Configuración de comandos del Studio
  initial-data.ndjson  Contenido de demostración para importar
```
