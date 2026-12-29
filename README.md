# Full-stack developer portfolio

A single-page React and TypeScript portfolio built with Vite. GSAP animates the hero and Three.js renders the stars, planet, and orbits. The illustration and text remain visible without WebGL. Visitors can pause the motion, and the site respects reduced-motion preferences.

## Run locally

Use Node.js 22.12+ and run `npm ci`, then `npm run dev`. Open the local URL printed by Vite.

Run `npm run build` to type-check and build the static site in `dist/`. Run `npm run preview` to preview that build.

## Personalize the preview

Edit [src/content.ts](src/content.ts) before publishing.

- Replace Alex Morgan, the sample email, availability, introduction, and bio with your own details.
- Put your headshot in `public/` and set `portrait` to its path, such as `/portrait.webp`.
- Replace Pulse and Tandem with real projects. For each one, set `image` to your screenshot path, `url` to the live site, and `repository` to its public source if available. Omit a link to hide it. With no image, the `preview` field selects the built-in analytics or board mockup.
- Update the skills list as needed.

Contact opens a mail app or copies the address. This site has no backend. See [ARTWORK.md](ARTWORK.md) for the hero artwork prompts.
