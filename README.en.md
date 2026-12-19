# Biblia 6000

[🇪🇸 Español](./README.md) · 🇬🇧 English

A Bible for studying, searching and connecting verses, made for the new generations. Works without internet.

## Download it on your computer (Windows)

1. Go to the [Releases](https://github.com/xavierarpa/bible-6000/releases) page.
2. Download the `.msi` file.
3. Open it and follow the installer steps.
4. Open **Biblia 6000** from the Start menu.

## What can you do?

- **Read** books, chapters and verses, with the number of cross-references for each verse.
- **Search words** in the text, pick several at once, and filter by books, chapters or verses.
- **Explore prophecies, christophanies and typologies**, with their reference texts.
- **See the timeline** and read hermeneutics pages for study.
- **Discover connections** between books with the cross-references map.

## Editions

| Code | Edition | Language |
|---|---|---|
| `bsb` | Berean Standard Bible (BSB) | EN |
| `rv1909` | Reina-Valera 1909 (RV1909) | ES |

Edition labels show the language in parentheses, for example `BSB (EN)` or `RV1909 (ES)`.

## For developers

This section is for those who want to build, modify or regenerate the data. If you only want to use the app, you don't need anything below.

### Requirements

- Node.js 20 or later
- npm

### Installation

```bash
npm install
```

### Usage in the browser

Start the local server (http://127.0.0.1:3000):

```bash
npm run serve
```

Other commands:

```bash
npm run build:data     # regenerates the data in data/generated/
npm run check:prophecies
npm test               # tests with vitest
npm run typecheck      # type checking
```

### Building the desktop app (Tauri)

On Windows this requires Rust (`rustup`) and the Visual Studio C++ tools. Data must be generated first (`npm run build:data`).

```bash
npm run desktop:dev    # opens the app in development mode
npm run desktop:build  # builds the installer in src-tauri/target/release/bundle/
```

The app bundles a Node runtime that serves the interface and API on a free local port, and shuts down when the window closes.

### Project structure

```
src/            TypeScript code: Bible core, data generation and server (serve.ts)
web/            static HTML pages and web/i18n.js (translation and language selector)
data/raw/       source texts (BSB, RV1909, OpenBible)
data/tags/      curated tags (prophecies, typologies) and their English translations in en/
data/generated/ data produced by build:data (not versioned)
```

The curated data in Spanish is the source. English translations live in the `en/` folders and are loaded as a complement.

## Licenses and texts

- The **Reina-Valera 1909** text (public domain, eBible.org) and the **Berean Standard Bible** (dedicated to the public domain) are included for study. Full credits are on the `web/creditos.html` page.
- Cross-reference data comes from [OpenBible.info](https://www.openbible.info/labs/cross-references/) (CC-BY).
- The Reina-Valera 1960 is not included because of licensing restrictions.

## Code license

The code is licensed under the [MIT License](./LICENSE). Bible texts and third-party data keep their own licenses, as noted above.
