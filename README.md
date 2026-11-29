# MI&C Ingeniería

Boceto de sitio web estático para presentar los servicios y proyectos de MI&C Ingeniería.

## Vista previa local

Abre `site/index.html` en un navegador. El sitio no requiere instalación de dependencias ni un servidor de aplicación.

## Publicación en GitHub Pages

El workflow [publish-pages.yml](.github/workflows/publish-pages.yml) publica el contenido de `site/` cuando hay cambios en `main`.

1. En GitHub, abre **Settings → Pages** y selecciona **GitHub Actions** como fuente de publicación.
2. Sube los cambios a la rama `main`.
3. Revisa el workflow **Publish static site to GitHub Pages** en la pestaña **Actions**.
4. Cuando termine, el sitio estará en `https://loldeluis.github.io/MI-C-Ingenier-a/`.

## Antes de usarlo como sitio oficial

- Los servicios, títulos y descripciones son textos de muestra. Confirma los servicios reales de la empresa.
- Las imágenes son ilustraciones conceptuales. Sustitúyelas por fotos de proyectos reales y autorizadas.
- El formulario es sólo visual y no envía información. Conéctalo a un correo o CRM antes de aceptar solicitudes.
- Actualiza la descripción y los metadatos de `site/index.html` cuando se definan los datos oficiales.

## Estructura

```text
site/
  images/       Ilustraciones y favicon locales
  index.html    Página estática accesible y adaptable a móviles
  script.js     Menú móvil, filtros de proyectos y formulario de demostración
  styles.css    Diseño y paleta azul
```
