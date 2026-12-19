# Biblia 6000

🇪🇸 Español · [🇬🇧 English](./README.en.md)

Una Biblia para estudiar, buscar y conectar versículos, pensada para las nuevas generaciones. Funciona sin internet.

## Descárgala en tu computadora (Windows)

1. Ve a la página de [Releases](https://github.com/xavierarpa/bible-6000/releases).
2. Descarga el archivo `.msi`.
3. Ábrelo y sigue los pasos del instalador.
4. Abre **Biblia 6000** desde el menú inicio.

## ¿Qué puedes hacer?

- **Leer** libros, capítulos y versículos, con el número de referencias cruzadas de cada versículo.
- **Buscar palabras** en el texto, elegir varias a la vez y filtrar por libros, capítulos o versículos.
- **Explorar profecías, cristofanías y tipologías**, con sus textos de referencia.
- **Ver la línea de tiempo** y leer páginas de hermenéutica para estudiar.
- **Descubrir conexiones** entre libros con el mapa de referencias cruzadas.

## Ediciones

| Código | Edición | Idioma |
|---|---|---|
| `bsb` | Berean Standard Bible (BSB) | EN |
| `rv1909` | Reina-Valera 1909 (RV1909) | ES |

Las etiquetas de edición se muestran con el idioma entre paréntesis, por ejemplo `BSB (EN)` o `RV1909 (ES)`.

## Para programadores

Esta sección es para quienes quieren compilar, modificar o regenerar los datos. Si solo quieres usar la app, no necesitas nada de lo que sigue.

### Requisitos

- Node.js 20 o superior
- npm

### Instalación

```bash
npm install
```

### Uso en el navegador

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

### Compilar la aplicación de escritorio (Tauri)

Requiere Rust (`rustup`) y las herramientas de C++ de Visual Studio en Windows. Los datos deben estar generados antes (`npm run build:data`).

```bash
npm run desktop:dev    # abre la app en modo desarrollo
npm run desktop:build  # genera el instalador en src-tauri/target/release/bundle/
```

La app incluye un runtime de Node que sirve la interfaz y la API en un puerto local libre; se cierra al cerrar la ventana.

### Estructura del proyecto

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
