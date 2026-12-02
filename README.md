# VERDANT Landscape Studio

VERDANT is a fictional Melbourne landscaping business and a portfolio demonstration by [PAVANP](https://pavanp.me). All project imagery is illustrative, and the featured landscapes, service coverage, quotation requests and bookings are demonstrations.

## Develop and build

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

The development server runs on port 3000. Run `npm run build` after editing, then refresh the page. Set `PORT` to use another port. For static hosting, run `npm ci` and `npm run build`, then publish the contents of `dist/`. Each page is a real directory index, and asset and navigation URLs work at the domain root or under a path prefix. Serve directory URLs with a trailing slash.

The production output is plain HTML, CSS, JavaScript, WebP and WOFF2. The preview server is only for development and testing. The deployed site has no Node.js runtime, API keys, AI calls, database, paid service or dependency on a Codex environment.

For this repository, publish the contents of `dist/` to the root of the `gh-pages` branch. In GitHub Pages settings, use **Deploy from a branch** with `gh-pages` and `/ (root)`. The build generates `CNAME` from `site.url` and includes `.nojekyll`. Set the repository’s custom domain to `landscaping.pavanp.me` before pointing its DNS CNAME record to `pavan0710-1.github.io`. Enable **Enforce HTTPS** when GitHub makes it available.

## Adapt it for a real customer

| Edit | Location |
| --- | --- |
| Business name, descriptor, brand colours, type family names, contact details, website URL and portfolio credit | `src/site.mjs` |
| Services, process details, project descriptions, service areas, FAQs, garden styles, materials, budget ranges and booking time options | `src/site.mjs` |
| Page titles, descriptions and region-specific search copy | `seo` and the service entries in `src/site.mjs` |
| Feature headlines, studio copy, page layout and logo | `src/pages.mjs` |
| Imagery and favicon | `public/assets/`, with image filenames, crops and alt text in `src/site.mjs` |
| Layout, responsive typography, textures and animation | `public/assets/site.css` |
| Locally hosted fonts | `build.mjs`, `package.json` and the font definitions in `public/assets/site.css` |

1. Replace fictional business details and clearly labelled concepts with approved contact details, service information and licensed photographs of the client’s work. Review the homepage, FAQs, contact copy and project descriptions before setting `site.demo` to `false`. For comparison images, use matching perspectives and crop both images consistently.
2. Set `site.url` to the approved HTTPS origin, including any path prefix. The build then adds canonical URLs, social sharing URLs, a sitemap and its robots.txt reference. Set `site.githubPages` to `false` when publishing to another host. Update page descriptions, image alt text and any regional copy for the new business.
3. Connect real enquiries or appointment requests only if the customer wants them. Update the planner and booking copy and use an approved form or booking service with server-side validation, spam controls, privacy disclosures and actual availability. The current form logic in `public/assets/planner.js` deliberately keeps selections in memory. It generates a downloadable text brief locally and never transmits a request, records a booking or asks for a customer’s email or phone. Setting `site.demo` to `false` does not enable live submissions.
4. Rebuild, test the site and confirm the actual host serves the pages, assets and intended URLs. See the font licences bundled in `dist/assets/`.

## Verify changes

```sh
npm test
```

To test browser interactions, use Python Playwright and Chromium. Start `npm run dev` in a separate terminal, then run the following from the repository root.

```sh
python tests/browser.py
```

Set `CHROMIUM_PATH` if Chromium is elsewhere, or `VERDANT_TEST_URL` if testing on another origin. The suite checks all 18 pages at four viewport widths and exercises menu and FAQ keyboard controls, gallery filters and deep links, comparison behaviour, reduced motion, quotation validation and brief download, and simulated booking.

## Garden Studio and architectural studies

Edit the Garden Studio choices and AUD allowances in `public/assets/garden-data.js`. Area-based allowances cover site preparation, planting, surfaces and care-related design choices. Lighting, water, cooking and entertaining use fixed allowances. A concept range spans 80–125% of the calculated midpoint, rounded to the nearest thousand dollars. These are fictional planning assumptions. Area affects the estimate while the model illustrates the selected layout at a reference scale.

`src/experience.mjs` holds the homepage plates, project case studies and service notes. `public/assets/garden-plan.js` and `src/browser/scene.js` use the same layout coordinates. The 3D study combines instanced architecture with photographic cutout vegetation, local material maps and a woodland panorama. The build bundles Three.js separately and loads it when the viewer enters the viewport. The plan is the initial view for reduced-motion or data-saving preferences and is available when WebGL fails.

The consultation link carries enumerated design choices and area through URL parameters. The receiving form validates them and includes them in the downloadable brief. Activating the link also dispatches a local `verdant:design-brief` event on `document` with schema version 1, studio, demo status, area, selections and an illustrative AUD range. A future PAVANP Studio component can subscribe to this event. Personal discovery answers stay in the browser form.
