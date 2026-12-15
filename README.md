# Cultural CV — Charlotte Smit

Run `npm install`, then `npm run dev`. Open the URL printed by Vite. `npm run build` creates `dist` for deployment.

## Edit content
In `src/projects.js`, replace descriptions and image paths. Each project currently has six abstract SVG placeholders, not actual project photographs. Put your own JPG/PNG/WebP files in the corresponding `public/images` folders and update the paths (including extensions). Change contact details in the same file; the email is an assumed placeholder to verify.

## Art direction
`src/style.css` controls layout, typography, thumbnail dimensions and background. The actual filter colours are in `Filters` in `src/main.jsx` (RGB arrays for paper and both inks); update these together with CSS when changing the palette. The filter uses a binary luminance threshold at 50%; source photographs with midtone contrast or existing grain work best. No animation or transition dependencies.

Desktop: first image of each row is highlighted initially; clicking selects one image globally. Hover temporarily highlights another image and outlines the row title. Mobile: all thumbnails orange, one accordion open at a time. Desktop page does not scroll; long descriptions can scroll inside the detail panel to avoid clipping. Mobile page scrolls normally.
