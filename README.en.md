# Biblia 6000

[🇪🇸 Español](./README.md) · 🇬🇧 English

A TypeScript project that organizes the Bible into data you can query from code (books, chapters, verses, words, cross-references and thematic tags) and displays it in a static web app served locally. The interface is available in Spanish and English.

## What it includes

- **Reading:** books, chapters and verses, with the number of cross-references for each verse.
- **Word search:** search for words in the text, select several words at once, and filter by books, chapters or verses.
- **Prophecies, christophanies, typologies:** curated lists with their reference texts.
- **Timeline** and **hermeneutics** as study pages.
- **Cross-references:** a map of connections between books, based on OpenBible data.

## Editions

| Code | Edition | Language |
|---|---|---|
| `bsb` | Berean Standard Bible (BSB) | EN |
| `rv1909` | Reina-Valera 1909 (RV1909) | ES |

Edition labels show the language in parentheses, for example `BSB (EN)` or `RV1909 (ES)`.

## Requirements

- Node.js 20 or later
- npm

## Installation

```bash
npm install
```

## Usage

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

## Desktop app (Tauri)

On Windows this requires Rust (`rustup`) and the Visual Studio C++ tools. Data must be generated first (`npm run build:data`).

```bash
npm run desktop:dev    # opens the app in development mode
npm run desktop:build  # builds the installer in src-tauri/target/release/bundle/
```

The app bundles a Node runtime that serves the interface and API on a free local port, and shuts down when the window closes.

## Structure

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
