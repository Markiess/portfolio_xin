# Xin Qin | Art Jewellery Portfolio

Open `index.html` directly, or run `python -m http.server 8174 --bind 127.0.0.1` in this folder and visit http://127.0.0.1:8174/. This static site uses local images and fonts. It requires no build or package installation.

## Editing the portfolio

| File or directory | Contents |
| --- | --- |
| `scripts/works.js` | Ordered list of jewellery works. The first work is the initial selection. Each entry includes its title, year, category, materials, description, process, image paths and alternative text. Keep IDs stable for shared links. |
| `assets/images/works/` | Portrait-format photographs for the complete box and its narrow display. The current placeholders are AI-generated illustrations. |
| `scripts/projects.js` | Project descriptions, dates and process sections. A project can supply its own `image` and `alt`, or refer to a work using `workId`. |
| `scripts/profile.js` | Introduction, artist statement, education, experience, portrait, CV and contact details. Set `href` to a real mailto or profile URL to activate a contact link. |
| `index.html` | Masthead, navigation, shelf, detail sheet, metadata and script order. |
| `styles/` | Shared palette, type, responsive layouts and material treatments. |
| `scripts/shelf.js`, `box-renderer.js`, `shelf-labels.js` | Shelf input, 3D transforms and animated captions. |
| `scripts/artwork.js`, `detail.js` | Image binding, sheet transitions and ink reveal. |
| `scripts/pages.js`, `main.js` | Editorial layouts, hash routes, focus and animation scheduling. |

To add a work, copy an existing entry and assign a unique ID, for example `stone-study`. Link a tall front photograph using `image`. Supply a separate `narrowImage` to preserve the jewellery's proportions when the box turns. An optional `detailImage` replaces the front photograph in the detail sheet. Use descriptive `alt` text for the detail photograph. Set `sample: false` once the approved photograph and text are in place. Projects use the same sample flag.

## Navigation

Drag, swipe, scroll or use the arrow controls to browse. Select a neighbouring box to bring it forward, then click or press Enter on the front-facing box for its detail sheet. The work index offers a text-based alternative. Back / Portfolio and Escape return to the selected work. Browser Back and Forward follow route history.

The four primary pages are `#portfolio`, `#about`, `#projects` and `#contact`. Individual works and projects can be shared using `#work/<id>` and `#project/<id>`.
