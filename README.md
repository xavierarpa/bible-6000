# Biblia 6000

🇪🇸 Español · [🇬🇧 English](./README.en.md)

Proyecto en TypeScript que organiza la Biblia en datos consultables por código (libros, capítulos, versículos, palabras, referencias cruzadas y etiquetas temáticas) y los muestra en una web estática servida localmente. La interfaz está disponible en español e inglés.

## Qué incluye

- **Lectura:** libros, capítulos y versículos, con el número de referencias cruzadas de cada versículo.
- **Busca palabras:** búsqueda de palabras en el texto, selección de varias palabras a la vez y filtro por libros, capítulos o versículos.
- **Profecías, cristofanías, tipologías:** listados curados con sus textos de referencia.
- **Línea de tiempo** y **hermenéutica** como páginas de estudio.
- **Referencias cruzadas:** mapa de conexiones entre libros, a partir de datos de OpenBible.

## Ediciones

| Código | Edición | Idioma |
|---|---|---|
| `bsb` | Berean Standard Bible (BSB) | EN |
| `rv1909` | Reina-Valera 1909 (RV1909) | ES |

Las etiquetas de edición se muestran con el idioma entre paréntesis, por ejemplo `BSB (EN)` o `RV1909 (ES)`.

## Requisitos

- Node.js 20 o superior
- npm

## Instalación

```bash
npm install
```

## Uso

Arrancar el servidor local (http://127.0.0.1:3000):

```bash
npm run serve
```

Otros comandos:

```bash
npm run build:data     # regenera los datos en data/generated/
npm run check:prophecies
npm test               # pruebas con vitest
npm run typecheck      # comprobación de tipos
```

## Aplicación de escritorio (Tauri)

Requiere Rust (`rustup`) y las herramientas de C++ de Visual Studio en Windows. Los datos deben estar generados antes (`npm run build:data`).

```bash
npm run desktop:dev    # abre la app en modo desarrollo
npm run desktop:build  # genera el instalador en src-tauri/target/release/bundle/
```

La app incluye un runtime de Node que sirve la interfaz y la API en un puerto local libre; se cierra al cerrar la ventana.

## Estructura

```
src/            código TypeScript: núcleo bíblico, generación de datos y servidor (serve.ts)
web/            páginas HTML estáticas y web/i18n.js (traducción y selector de idioma)
data/raw/       textos fuente (BSB, RV1909, OpenBible)
data/tags/      etiquetas curadas (profecías, tipologías) y sus traducciones en en/
data/generated/ datos generados por build:data (no se versiona)
```

Los datos curados en español son la fuente. Las traducciones al inglés están en las carpetas `en/` y se cargan como complemento.

## Licencias y textos

- El texto de la **Reina-Valera 1909** (dominio público, eBible.org) y de la **Berean Standard Bible** (dedicada al dominio público) se incluyen para estudio. Los créditos completos están en la página `web/creditos.html`.
- Los datos de referencias cruzadas proceden de [OpenBible.info](https://www.openbible.info/labs/cross-references/).
- La Reina-Valera 1960 no está incluida por restricciones de licencia.

## Licencia del código

El código está bajo la [licencia MIT](./LICENSE). Los textos bíblicos y los datos de terceros conservan sus propias licencias, indicadas arriba.
