# Karim Haddad | Personal Portfolio & CV

An independent bilingual portfolio for professionals, featuring selected work, keyboard-accessible project dialogs, biography, timelines, skills, contact links, and a local PDF CV. Karim and the three sample projects are fictional. Sample contact fields are blank.

## Start locally

Use Node.js 22 or newer in this folder.

```sh
npm ci
npm run dev
npm run validate
npm test
npm run lint
npm run build
npm run preview
```

The project uses React, JSX, Vite, Tailwind CSS, Lucide React, and native browser APIs. Use the Vite preset on your static host, build with `npm run build`, and publish `dist/`. The site has one page with anchors and needs no route rewrites or environment variables. Set crawler-visible metadata in `index.html` for each deployment.

| Path | Purpose |
| --- | --- |
| `src/data/` and `src/locales/` | Reusable content, settings, theme and interface translations |
| `src/App.jsx`, `src/components/` and `src/index.css` | Midnight template implementation |
| `src/utils/` | Content rules, schema validation and `motion.js` (scroll reveals, header state, active section) |
| `public/` | Local WebP photos, PDF CV, favicon and licensed fonts |
| `scripts/` and `tests/` | Build-time asset validation and Node tests |

## Design and motion

Midnight & Lime keeps the charcoal, paper and lime palette from `src/data/theme.json`. The page has a staged hero entrance, a lime skills band that scrolls sideways, numbered project rows that reveal on scroll, a timeline line that draws as you scroll, and a full-screen mobile menu. All motion uses CSS transforms and opacity only. It is switched off for visitors who ask for reduced motion: the `motion` class is then never added to `<html>`, so every section shows in its final state and the skills appear as a plain list.

A future visual template can consume the same versioned JSON files. Each customer copy keeps its own content, media, and language preference key. See [Customization Guide](CUSTOMIZATION_GUIDE.md) and [Data Structure](DATA_STRUCTURE.md).
