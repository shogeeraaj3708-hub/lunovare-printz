# Lunovaré Printz website

React, TypeScript, Vite, Tailwind CSS, Three.js (React Three Fiber + Drei) and GSAP. Static site, hosted free on GitHub Pages.

## Before going live

| What | Where |
| --- | --- |
| WhatsApp number | `src/data/site.ts`, `whatsappNumber` (digits only, e.g. `60123456789`) |
| Instagram and other links | `src/data/site.ts`, `socials` |
| Portfolio photos | put files in `public/images/`, then edit `src/data/gallery.ts` |
| Fabric close-up photos | `src/data/content.ts`, `materials` |
| Wording of each section | `src/data/content.ts` and the files in `src/sections/` |

Until the WhatsApp number is set, the buttons open WhatsApp but ask the visitor to choose a contact.

## Commands

```
npm install              install libraries (first time only)
npm run dev              local site at http://localhost:5173
npm run build            type-check and build into dist/
npm run preview:pages    test dist/ under a sub-path, like GitHub Pages
npm run model            regenerate the placeholder jersey
```

## Publishing to GitHub Pages

1. Create an empty repository on GitHub.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Push this folder to the `main` branch. `.github/workflows/deploy.yml` builds and publishes it.

Every later push to `main` updates the live site. Asset paths are relative, so any repository name or a custom domain works without changes. GitHub Pages is static hosting: customer accounts, databases or order management would need a separate backend.

## Replacing the jersey

`public/models/jersey.glb` is a **temporary placeholder** made by `scripts/build-jersey.mjs`, which sews a flat pattern and drapes it with a cloth simulation. To use a professional garment, supply a GLB with:

- two meshes named `Jersey` (body and sleeves) and `Collar`
- metres as units, centred on the origin, front facing +Z, about 0.8 m tall
- UVs for `Jersey` laid out as a flat pattern: front panel in the left half of the texture, back panel (seen from behind) in the right half, at a scale of 1.8 m x 0.9 m for the whole texture
- vertex colours for shading (plain white is fine)
- ideally under 3 MB and 60,000 triangles, without Draco compression

Artwork positions are in `src/three/artwork.ts` if the new pattern differs.

## Concept images

Gallery items marked "Concept render" and the customisation images are renders of the 3D jersey, not photographs. They are made by a development-only page: run `npm run dev`, then open `/studio.html?save&shot=work-01,work-02` (about five at a time). Shots are listed in `src/three/studio.tsx`.
