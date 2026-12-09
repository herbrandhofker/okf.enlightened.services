---
type: Reference
title: Vendored Browser Assets
description: Pinned local copies of Mermaid, Cytoscape and Marked used by the course UI.
tags: [assets, vendor, performance, security]
---

# Vendored browser assets

These files are served locally so the course does not depend on third-party
CDNs at runtime.

| File | Version | Source | License |
| :--- | :--- | :--- | :--- |
| `cytoscape.min.js` | 3.29.2 | https://unpkg.com/cytoscape@3.29.2/dist/cytoscape.min.js | MIT |
| `marked.umd.js` | 18.4.1 | https://cdn.jsdelivr.net/npm/marked@18.4.1/lib/marked.umd.js | MIT |
| `mermaid.min.js` | 11.17.2 | https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.min.js | MIT |

Mermaid is used only by the build-time renderer (`references/scripts/render_mermaid.mjs`); the other files are loaded by the browser. Update a file by replacing it with the same build from the pinned version above.
